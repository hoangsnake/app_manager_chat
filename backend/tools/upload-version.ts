#!/usr/bin/env ts-node

/**
 * CLI Tool to upload new version to Auto Update Server
 * 
 * Usage:
 *   npm run upload -- --file path/to/installer.exe --version 1.0.1 --platform windows
 *   npm run upload -- --file path/to/installer.dmg --version 1.0.1 --platform macos --mandatory
 */

import FormData from 'form-data';
import * as fs from 'fs';
import * as path from 'path';
import axios from 'axios';

interface UploadOptions {
  file: string;
  version: string;
  platform: 'windows' | 'macos' | 'linux';
  mandatory?: boolean;
  releaseNotes?: string;
  serverUrl?: string;
}

function parseArgs(): UploadOptions | null {
  const args = process.argv.slice(2);
  const options: Partial<UploadOptions> = {
    mandatory: false,
    releaseNotes: '',
    serverUrl: 'http://localhost:3000',
  };

  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--file':
        options.file = args[++i];
        break;
      case '--version':
        options.version = args[++i];
        break;
      case '--platform':
        options.platform = args[++i] as any;
        break;
      case '--mandatory':
        options.mandatory = true;
        break;
      case '--release-notes':
        options.releaseNotes = args[++i];
        break;
      case '--server':
        options.serverUrl = args[++i];
        break;
      case '--help':
        printHelp();
        return null;
      default:
        console.error(`Unknown option: ${args[i]}`);
        printHelp();
        return null;
    }
  }

  // Validate required fields
  if (!options.file || !options.version || !options.platform) {
    console.error('Error: --file, --version, and --platform are required');
    printHelp();
    return null;
  }

  return options as UploadOptions;
}

function printHelp(): void {
  console.log(`
Usage: npm run upload -- [options]

Options:
  --file <path>              Path to the installer file (required)
  --version <version>        Semantic version (e.g., 1.0.1) (required)
  --platform <platform>      Platform: windows, macos, or linux (required)
  --mandatory                Mark this update as mandatory (optional)
  --release-notes <notes>    Release notes for this version (optional)
  --server <url>             Server URL (default: http://localhost:3000)
  --help                     Show this help message

Examples:
  npm run upload -- --file dist/MyApp-Setup-1.0.1.exe --version 1.0.1 --platform windows
  npm run upload -- --file dist/MyApp-1.0.1.dmg --version 1.0.1 --platform macos --mandatory
  npm run upload -- --file dist/MyApp-1.0.1.AppImage --version 1.0.1 --platform linux --release-notes "Bug fixes"
  `);
}

async function uploadVersion(options: UploadOptions): Promise<void> {
  console.log('📦 Uploading version to Auto Update Server...\n');
  console.log(`File:          ${options.file}`);
  console.log(`Version:       ${options.version}`);
  console.log(`Platform:      ${options.platform}`);
  console.log(`Mandatory:     ${options.mandatory ? 'Yes' : 'No'}`);
  console.log(`Release Notes: ${options.releaseNotes || 'None'}`);
  console.log(`Server:        ${options.serverUrl}\n`);

  // Check if file exists
  if (!fs.existsSync(options.file)) {
    throw new Error(`File not found: ${options.file}`);
  }

  // Get file info
  const fileStats = fs.statSync(options.file);
  const fileSizeMB = (fileStats.size / (1024 * 1024)).toFixed(2);
  console.log(`File size:     ${fileSizeMB} MB\n`);

  // Create form data
  const form = new FormData();
  form.append('file', fs.createReadStream(options.file));
  form.append('version', options.version);
  form.append('platform', options.platform);
  form.append('isMandatory', options.mandatory ? 'true' : 'false');
  form.append('releaseNotes', options.releaseNotes || '');

  try {
    console.log('⏳ Uploading... Please wait...');

    // Get API key from environment (optional trong dev mode)
    const apiKey = process.env.API_KEY;
    const headers: Record<string, string> = {
      ...form.getHeaders(),
    };
    
    // Chỉ thêm API key nếu có
    if (apiKey) {
      headers['X-API-Key'] = apiKey;
      console.log(`Using API key: ${apiKey.substring(0, 8)}...`);
    } else {
      console.log('⚠️ No API_KEY env var - will work in dev mode only');
    }

    const response = await axios.post(
      `${options.serverUrl}/api/update/upload`,
      form,
      {
        headers,
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total,
            );
            process.stdout.write(`\rProgress: ${percentCompleted}%`);
          }
        },
      },
    );

    console.log('\n\n✅ Version uploaded successfully!\n');
    console.log('Response:', JSON.stringify(response.data, null, 2));
  } catch (error: any) {
    console.error('\n\n❌ Upload failed!\n');
    
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Error:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.error('Error:', error.message);
    }
    
    throw error;
  }
}

async function main(): Promise<void> {
  const options = parseArgs();
  
  if (!options) {
    process.exit(1);
  }

  try {
    await uploadVersion(options);
    process.exit(0);
  } catch (error) {
    process.exit(1);
  }
}

main();

