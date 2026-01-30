import axios from 'axios';
import { app, dialog, BrowserWindow } from 'electron';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import { APP_CONFIG } from '../../config/app.config';

export interface UpdateInfo {
  hasUpdate: boolean;
  currentVersion: string;
  latestVersion?: {
    version: string;
    downloadUrl: string;
    checksum: string;
    isMandatory: boolean;
    releaseNotes: string;
    fileSize: number;
  };
  isMandatory?: boolean;
}

export interface UpdateStatus {
  checking: boolean;
  downloading: boolean;
  downloaded: boolean;
  error?: string;
  progress?: number;
}

export class UpdateService {
  private updateInfo: UpdateInfo | null = null;
  private status: UpdateStatus = {
    checking: false,
    downloading: false,
    downloaded: false,
  };
  private downloadedFilePath: string | null = null;
  private progressCallback: ((progress: number) => void) | null = null;
  private updateAvailableCallback: ((updateInfo: UpdateInfo) => void) | null = null;
  private updateCheckInterval: NodeJS.Timeout | null = null; // Store interval ID to clear it

  constructor() {
    console.log('UpdateService initialized');
  }

  // Set callback để emit progress events
  setProgressCallback(callback: (progress: number) => void): void {
    this.progressCallback = callback;
  }

  // Set callback để emit update available events
  setUpdateAvailableCallback(callback: (updateInfo: UpdateInfo) => void): void {
    this.updateAvailableCallback = callback;
  }

  async checkForUpdates(): Promise<UpdateInfo> {
    console.log('Checking for updates...');
    this.status.checking = true;
    this.status.error = undefined;

    try {
      const response = await axios.post(
        `${APP_CONFIG.UPDATE_SERVER_URL}/api/update/check`,
        {
          currentVersion: APP_CONFIG.APP_VERSION,
          platform: APP_CONFIG.PLATFORM,
        },
        {
          timeout: 10000,
        }
      );

      this.updateInfo = response.data;
      console.log('Update check result:', this.updateInfo);

      // Ensure we always return a valid UpdateInfo (not null)
      if (!this.updateInfo) {
        return {
          hasUpdate: false,
          currentVersion: APP_CONFIG.APP_VERSION,
        };
      }

      // Emit event khi có update available
      if (this.updateInfo.hasUpdate && this.updateAvailableCallback) {
        this.updateAvailableCallback(this.updateInfo);
      }

      return this.updateInfo;
    } catch (error: any) {
      console.error('Error checking for updates:', error);
      
      // Provide user-friendly error messages
      let errorMessage = 'Không thể kiểm tra cập nhật';
      
      if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
        errorMessage = 'Không thể kết nối đến server cập nhật. Vui lòng kiểm tra kết nối mạng hoặc đảm bảo backend server đang chạy.';
      } else if (error.code === 'ETIMEDOUT' || error.message?.includes('timeout')) {
        errorMessage = 'Hết thời gian chờ kết nối. Vui lòng thử lại sau.';
      } else if (error.response) {
        // Server responded with error status
        errorMessage = `Lỗi từ server: ${error.response.status} ${error.response.statusText}`;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      this.status.error = errorMessage;
      
      // Create a more informative error object
      const friendlyError = new Error(errorMessage);
      (friendlyError as any).originalError = error;
      (friendlyError as any).code = error.code;
      
      throw friendlyError;
    } finally {
      this.status.checking = false;
    }
  }

  async downloadUpdate(): Promise<boolean> {
    if (!this.updateInfo?.hasUpdate || !this.updateInfo.latestVersion) {
      throw new Error('No update available to download');
    }

    console.log('Downloading update...');
    this.status.downloading = true;
    this.status.downloaded = false;
    this.status.progress = 0;
    this.status.error = undefined;

    try {
      const { downloadUrl, checksum } = this.updateInfo.latestVersion;
      const version = this.updateInfo.latestVersion.version;
      const fileName = `ElectronAutoUpdateApp-Setup-${version}.exe`;
      const downloadPath = path.join(app.getPath('temp'), fileName);

      // Try to delete old file if exists, but handle EBUSY error gracefully
      if (fs.existsSync(downloadPath)) {
        console.log('Old update file exists, attempting to delete...');
        try {
          // Try to delete with retry mechanism
          let retries = 3;
          let deleted = false;
          
          while (retries > 0 && !deleted) {
            try {
              fs.unlinkSync(downloadPath);
              deleted = true;
              console.log('Old update file deleted successfully');
            } catch (unlinkError: any) {
              if (unlinkError.code === 'EBUSY' || unlinkError.code === 'EPERM') {
                console.log(`File is locked, retrying... (${retries} retries left)`);
                retries--;
                // Wait a bit before retry
                await new Promise(resolve => setTimeout(resolve, 500));
              } else {
                throw unlinkError;
              }
            }
          }
          
          // If still can't delete, rename it instead
          if (!deleted) {
            const backupPath = `${downloadPath}.old.${Date.now()}`;
            console.log(`Cannot delete file, renaming to: ${backupPath}`);
            try {
              fs.renameSync(downloadPath, backupPath);
              console.log('Old file renamed successfully');
            } catch (renameError: any) {
              console.warn('Cannot rename old file either, will try to overwrite:', renameError.message);
              // Continue anyway - will try to overwrite
            }
          }
        } catch (deleteError: any) {
          // If we can't delete, try to rename or just continue
          console.warn('Error deleting old file, will try to overwrite:', deleteError.message);
          try {
            const backupPath = `${downloadPath}.old.${Date.now()}`;
            fs.renameSync(downloadPath, backupPath);
            console.log('Old file renamed to backup');
          } catch (renameError: any) {
            console.warn('Cannot rename either, continuing with download:', renameError.message);
          }
        }
      }

      console.log(`Downloading to: ${downloadPath}`);

      // Download file with progress
      const response = await axios.get(downloadUrl, {
        responseType: 'stream',
        onDownloadProgress: (progressEvent) => {
          if (progressEvent.total) {
            this.status.progress = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            console.log(`Download progress: ${this.status.progress}%`);
            
            // Emit progress event nếu có callback
            if (this.progressCallback) {
              this.progressCallback(this.status.progress);
            }
          }
        },
      });

      // Save to file
      const writer = fs.createWriteStream(downloadPath);
      response.data.pipe(writer);

      await new Promise<void>((resolve, reject) => {
        writer.on('finish', resolve);
        writer.on('error', reject);
      });

      // Verify checksum
      const fileChecksum = await this.calculateChecksum(downloadPath);
      if (fileChecksum !== checksum) {
        fs.unlinkSync(downloadPath);
        throw new Error('Checksum verification failed');
      }

      console.log('Update downloaded and verified successfully');
      this.downloadedFilePath = downloadPath;
      this.status.downloaded = true;

      return true;
    } catch (error: any) {
      console.error('Error downloading update:', error.message);
      this.status.error = error.message;
      throw error;
    } finally {
      this.status.downloading = false;
    }
  }

  installAndRestart(): void {
    if (!this.downloadedFilePath || !this.status.downloaded) {
      throw new Error('No update downloaded');
    }

    const installerPath = this.downloadedFilePath;
    
    // Verify file exists before installing
    if (!fs.existsSync(installerPath)) {
      console.error(`Installer file not found: ${installerPath}`);
      dialog.showErrorBox(
        'Installation Error',
        `Update file not found: ${installerPath}\nPlease download the update again.`
      );
      return;
    }

    console.log(`Installer path: ${installerPath}`);
    console.log(`File exists: ${fs.existsSync(installerPath)}`);
    console.log(`File size: ${fs.statSync(installerPath).size} bytes`);
    console.log('Installing update and restarting...');

    // Show confirmation dialog
    const response = dialog.showMessageBoxSync({
      type: 'info',
      title: 'Install Update',
      message: 'The update will be installed and the application will restart.',
      buttons: ['Install Now', 'Cancel'],
      defaultId: 0,
    });

    if (response === 0) {
      try {
        console.log('Preparing to install update...');
        console.log(`Installer path: ${installerPath}`);
        
        const isWindows = process.platform === 'win32';
        
        if (isWindows) {
          // On Windows, create a helper batch script that will:
          // 1. Wait for app to close completely
          // 2. Launch installer after app is closed
          this.createWindowsInstallerScript(installerPath);
        } else {
          // For non-Windows, use spawn directly
          const { spawn } = require('child_process');
          
          const installerProcess = spawn(installerPath, [], {
            detached: true,
            stdio: 'ignore',
            shell: false,
          });
          
          installerProcess.unref();
          
          if (installerProcess.pid) {
            console.log(`✅ Installer launched successfully with PID: ${installerProcess.pid}`);
          }
        }

        // Stop auto update check to prevent interval from keeping process alive
        this.stopAutoUpdateCheck();
        
        // Close all windows first
        console.log('Closing all windows...');
        BrowserWindow.getAllWindows().forEach((window: BrowserWindow) => {
          if (!window.isDestroyed()) {
            window.destroy();
          }
        });

        // Wait a moment to ensure windows are closed and file locks released
        setTimeout(() => {
          console.log('Quitting app...');
          // Force quit app - the helper script will force kill all processes and launch installer
          app.exit(0);
        }, 500); // Wait 500ms for windows to close

      } catch (error: any) {
        console.error('Error preparing installer:', error);
        dialog.showErrorBox(
          'Installation Error',
          `Failed to prepare update: ${error.message}\n\nPlease install manually from: ${installerPath}`
        );
      }
    }
  }

  private createWindowsInstallerScript(installerPath: string): void {
    try {
      // Create a batch script that will:
      // 1. Force kill all app processes
      // 2. Wait for processes to close
      // 3. Launch installer after app is closed
      const scriptPath = path.join(app.getPath('temp'), 'launch-installer.bat');
      const appName = APP_CONFIG.APP_NAME;
      const appExe = `${appName}.exe`;
      
      // Escape paths for batch file
      const escapedInstallerPath = installerPath.replace(/%/g, '%%').replace(/"/g, '""');
      
      // Batch script content (silent - no window):
      // 1. Force kill all app processes
      // 2. Wait for processes to close (check every 1 second, max 30 seconds)
      // 3. Launch installer after app is closed
      const scriptContent = `@echo off
if not "%1"=="hide" goto begin
start /min "" %0 hide %*
exit
:begin
taskkill /F /IM "${appExe}" >nul 2>&1
timeout /t 1 /nobreak >nul

set /a count=0
:wait_loop
tasklist /FI "IMAGENAME eq ${appExe}" 2>NUL | find /I /N "${appExe}">NUL
if "%ERRORLEVEL%"=="0" (
  taskkill /F /IM "${appExe}" >nul 2>&1
  timeout /t 1 /nobreak >nul
  set /a count+=1
  if %count% LSS 30 (
    goto wait_loop
  )
)
timeout /t 2 /nobreak >nul
start "" "${escapedInstallerPath}"
timeout /t 1 /nobreak >nul
del "%~f0"
`;
      
      // Write script to temp file
      fs.writeFileSync(scriptPath, scriptContent, 'utf8');
      console.log(`Created installer helper script: ${scriptPath}`);
      
      // Create a VBScript wrapper to run batch script completely hidden
      const vbScriptPath = path.join(app.getPath('temp'), 'launch-installer.vbs');
      const vbScriptContent = `Set WshShell = CreateObject("WScript.Shell")
WshShell.Run chr(34) & "${scriptPath.replace(/\\/g, '\\\\')}" & chr(34), 0, False
Set WshShell = Nothing
`;
      
      fs.writeFileSync(vbScriptPath, vbScriptContent, 'utf8');
      console.log(`Created VBScript wrapper: ${vbScriptPath}`);
      
      // Launch the VBScript which will run batch script hidden
      const { spawn } = require('child_process');
      const scriptProcess = spawn('wscript.exe', [vbScriptPath], {
        detached: true,
        stdio: 'ignore',
        windowsHide: true,
      });
      
      scriptProcess.unref();
      console.log('✅ Installer helper script launched (hidden)');
      
    } catch (error: any) {
      console.error('❌ Error creating installer script:', error);
      // Fallback: try to launch installer directly (may fail if app is still running)
      this.launchInstallerDirect(installerPath);
    }
  }

  private launchInstallerDirect(installerPath: string): void {
    try {
      const { exec } = require('child_process');
      const escapedPath = installerPath.replace(/"/g, '""');
      const command = `start "" "${escapedPath}"`;
      
      console.log(`Launching installer directly: ${command}`);
      
      const execProcess = exec(command, {
        detached: true,
        stdio: 'ignore',
        windowsHide: false,
      });
      
      execProcess.unref();
      console.log('✅ Installer launched directly');
      
    } catch (error: any) {
      console.error('❌ Failed to launch installer:', error);
      dialog.showErrorBox(
        'Installation Error',
        `Failed to launch installer: ${error.message}\n\nPlease install manually from: ${installerPath}`
      );
    }
  }

  getUpdateStatus(): UpdateStatus {
    return { ...this.status };
  }

  getUpdateInfo(): UpdateInfo | null {
    return this.updateInfo;
  }

  private async calculateChecksum(filePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const hash = crypto.createHash('sha256');
      const stream = fs.createReadStream(filePath);

      stream.on('data', (data) => hash.update(data));
      stream.on('end', () => resolve(hash.digest('hex')));
      stream.on('error', reject);
    });
  }

  // Auto check for updates periodically
  startAutoUpdateCheck(): void {
    console.log('Starting auto update check...');
    
    // Check immediately
    this.checkForUpdates().catch((error) => {
      console.error('Auto update check failed:', error);
    });

    // Check periodically - store interval ID so we can clear it
    this.updateCheckInterval = setInterval(() => {
      this.checkForUpdates().catch((error) => {
        console.error('Auto update check failed:', error);
      });
    }, APP_CONFIG.UPDATE_CHECK_INTERVAL);
  }

  // Stop auto update check (cleanup)
  stopAutoUpdateCheck(): void {
    if (this.updateCheckInterval) {
      clearInterval(this.updateCheckInterval);
      this.updateCheckInterval = null;
      console.log('Auto update check stopped');
    }
  }
}

