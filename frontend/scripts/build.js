#!/usr/bin/env node

/**
 * Build script for Electron app
 * Handles native addon compilation and app packaging
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const platform = process.platform;
const args = process.argv.slice(2);

console.log('🚀 Starting build process...\n');

// Step 0: Sync icon from resources to build folder
console.log('0️⃣ Syncing icon files...');
try {
  execSync('node scripts/convert-icon.js', { stdio: 'inherit' });
  console.log('✅ Icon synced successfully\n');
} catch (error) {
  console.warn('⚠️ Icon sync failed (non-critical), continuing...\n');
}

// Step 1: Type checking
console.log('1️⃣ Running TypeScript type check...');
try {
  execSync('npm run typecheck', { stdio: 'inherit' });
  console.log('✅ Type check passed\n');
} catch (error) {
  console.error('❌ Type check failed');
  process.exit(1);
}

// Step 2: Build main and renderer
console.log('2️⃣ Building Electron app...');
try {
  execSync('electron-vite build', { stdio: 'inherit' });
  console.log('✅ Electron app built successfully\n');
} catch (error) {
  console.error('❌ Build failed');
  process.exit(1);
}

// Step 3: Build native addon (Windows only)
if (platform === 'win32') {
  console.log('3️⃣ Building native C++ addon...');
  try {
    const nativeBindingsPath = path.join(__dirname, '../native/bindings');
    if (fs.existsSync(nativeBindingsPath)) {
      process.chdir(nativeBindingsPath);
      execSync('node-gyp rebuild', { stdio: 'inherit' });
      console.log('✅ Native addon built successfully\n');
    } else {
      console.log('⚠️ Native bindings directory not found, skipping...\n');
    }
  } catch (error) {
    console.warn('⚠️ Native addon build failed (non-critical)\n');
  }
}

// Step 4: Package application
if (args.includes('--dist')) {
  console.log('4️⃣ Packaging application...');
  try {
    let distCommand = 'electron-builder';
    
    if (args.includes('--win')) {
      distCommand += ' --win';
    } else if (args.includes('--mac')) {
      distCommand += ' --mac';
    } else if (args.includes('--linux')) {
      distCommand += ' --linux';
    }
    
    execSync(distCommand, { stdio: 'inherit' });
    console.log('✅ Application packaged successfully\n');
  } catch (error) {
    console.error('❌ Packaging failed');
    process.exit(1);
  }
}

console.log('🎉 Build completed successfully!');

