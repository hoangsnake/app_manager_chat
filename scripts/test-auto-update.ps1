# PowerShell Script để Test Auto Update Flow
# Usage: .\scripts\test-auto-update.ps1

param(
    [string]$Version1 = "1.0.0",
    [string]$Version2 = "1.0.1",
    [string]$Platform = "windows"
)

$ErrorActionPreference = "Stop"

Write-Host "🧪 Auto Update Test Script" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Colors
function Write-Step { param($msg) Write-Host "📋 $msg" -ForegroundColor Yellow }
function Write-Success { param($msg) Write-Host "✅ $msg" -ForegroundColor Green }
function Write-Error { param($msg) Write-Host "❌ $msg" -ForegroundColor Red }
function Write-Info { param($msg) Write-Host "ℹ️  $msg" -ForegroundColor Blue }

# Check if Docker containers are running
function Test-DockerContainers {
    Write-Step "Checking Docker containers..."
    
    $containers = docker compose ps --format json | ConvertFrom-Json
    
    $required = @("autoupdate-postgres", "autoupdate-minio", "autoupdate-pgadmin")
    $running = $containers | Where-Object { $_.State -eq "running" } | ForEach-Object { $_.Name }
    
    foreach ($req in $required) {
        if ($running -contains $req) {
            Write-Success "$req is running"
        } else {
            Write-Error "$req is not running"
            Write-Info "Starting Docker containers..."
            docker compose up -d
            Start-Sleep -Seconds 5
        }
    }
}

# Check if backend is running
function Test-Backend {
    Write-Step "Checking backend server..."
    
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:3000" -Method GET -TimeoutSec 5 -UseBasicParsing
        Write-Success "Backend is running on http://localhost:3000"
        return $true
    } catch {
        Write-Error "Backend is not running on http://localhost:3000"
        Write-Info "Please start backend: cd backend && npm run start:dev"
        return $false
    }
}

# Build frontend
function Build-Frontend {
    param([string]$Version)
    
    Write-Step "Building frontend version $Version..."
    
    # Update version in app.config.ts
    $configPath = "frontend\src\main\config\app.config.ts"
    if (Test-Path $configPath) {
        $content = Get-Content $configPath -Raw
        $content = $content -replace "APP_VERSION: '[\d.]+'", "APP_VERSION: '$Version'"
        Set-Content -Path $configPath -Value $content -NoNewline
        Write-Success "Updated version to $Version in app.config.ts"
    }
    
    Push-Location frontend
    
    try {
        Write-Info "Running npm run build..."
        npm run build
        if ($LASTEXITCODE -ne 0) {
            throw "Build failed"
        }
        
        Write-Info "Running npm run dist:win..."
        npm run dist:win
        if ($LASTEXITCODE -ne 0) {
            throw "Dist failed"
        }
        
        Write-Success "Frontend built successfully"
    } finally {
        Pop-Location
    }
}

# Upload version
function Upload-Version {
    param(
        [string]$Version,
        [string]$ReleaseNotes
    )
    
    Write-Step "Uploading version $Version..."
    
    $installerPath = "frontend\dist\ElectronAutoUpdateApp-Setup-$Version.exe"
    
    if (-not (Test-Path $installerPath)) {
        Write-Error "Installer not found: $installerPath"
        return $false
    }
    
    Push-Location backend
    
    try {
        $command = "npm run upload -- --file `"$((Get-Item $installerPath).FullName)`" --version $Version --platform $Platform --release-notes `"$ReleaseNotes`""
        Write-Info "Running: $command"
        
        Invoke-Expression $command
        
        if ($LASTEXITCODE -eq 0) {
            Write-Success "Version $Version uploaded successfully"
            return $true
        } else {
            Write-Error "Upload failed"
            return $false
        }
    } finally {
        Pop-Location
    }
}

# Test API
function Test-API {
    param([string]$Version)
    
    Write-Step "Testing API with version $Version..."
    
    Push-Location backend
    
    try {
        Write-Info "Testing checkUpdate API..."
        npm run test-api:check -- --version $Version --platform $Platform
        
        if ($LASTEXITCODE -eq 0) {
            Write-Success "API test passed"
            return $true
        } else {
            Write-Error "API test failed"
            return $false
        }
    } finally {
        Pop-Location
    }
}

# Main flow
Write-Host "Starting Auto Update Test..." -ForegroundColor Cyan
Write-Host ""

# Step 1: Check Docker
Test-DockerContainers
Write-Host ""

# Step 2: Check Backend
if (-not (Test-Backend)) {
    Write-Error "Please start backend first!"
    exit 1
}
Write-Host ""

# Step 3: Build Version 1
Write-Host "=== Building Version $Version1 ===" -ForegroundColor Cyan
Build-Frontend -Version $Version1
Write-Host ""

# Step 4: Upload Version 1
Write-Host "=== Uploading Version $Version1 ===" -ForegroundColor Cyan
if (-not (Upload-Version -Version $Version1 -ReleaseNotes "Initial release - Version $Version1")) {
    Write-Error "Failed to upload version $Version1"
    exit 1
}
Write-Host ""

# Step 5: Test API with Version 1
Write-Host "=== Testing API with Version $Version1 ===" -ForegroundColor Cyan
Test-API -Version $Version1
Write-Host ""

# Step 6: Build Version 2
Write-Host "=== Building Version $Version2 ===" -ForegroundColor Cyan
Build-Frontend -Version $Version2
Write-Host ""

# Step 7: Upload Version 2
Write-Host "=== Uploading Version $Version2 ===" -ForegroundColor Cyan
if (-not (Upload-Version -Version $Version2 -ReleaseNotes "Bug fixes and improvements - Version $Version2")) {
    Write-Error "Failed to upload version $Version2"
    exit 1
}
Write-Host ""

# Step 8: Test API with Version 1 (should find update)
Write-Host "=== Testing API: Version $Version1 should find update $Version2 ===" -ForegroundColor Cyan
Test-API -Version $Version1
Write-Host ""

# Step 9: Test API with Version 2 (should be latest)
Write-Host "=== Testing API: Version $Version2 should be latest ===" -ForegroundColor Cyan
Test-API -Version $Version2
Write-Host ""

# Summary
Write-Host "================================" -ForegroundColor Cyan
Write-Host "✅ Test Setup Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Install app version $Version1:" -ForegroundColor White
Write-Host "   frontend\dist\ElectronAutoUpdateApp-Setup-$Version1.exe" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Open the app and check for updates" -ForegroundColor White
Write-Host ""
Write-Host "3. You should see update notification for version $Version2" -ForegroundColor White
Write-Host ""
Write-Host "4. Download and install the update" -ForegroundColor White
Write-Host ""
Write-Host "5. Verify app is now running version $Version2" -ForegroundColor White
Write-Host ""
