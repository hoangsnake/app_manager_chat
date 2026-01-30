#!/usr/bin/env node

/**
 * Script to sync icon from resources/icon.png to build folder
 * For Windows: Requires build/icon.ico (NSIS installer needs ICO file)
 * This script copies PNG and checks if ICO needs updating
 * 
 * Usage: node scripts/convert-icon.js
 */

const fs = require('fs');
const path = require('path');

const RESOURCES_DIR = path.join(__dirname, '../resources');
const BUILD_DIR = path.join(__dirname, '../build');
const SOURCE_ICON = path.join(RESOURCES_DIR, 'icon.png');
const BUILD_PNG = path.join(BUILD_DIR, 'icon.png');
const BUILD_ICO = path.join(BUILD_DIR, 'icon.ico');

// Ensure build directory exists
if (!fs.existsSync(BUILD_DIR)) {
  fs.mkdirSync(BUILD_DIR, { recursive: true });
}

// Check if source icon exists
if (!fs.existsSync(SOURCE_ICON)) {
  console.error(`❌ Error: Source icon not found at ${SOURCE_ICON}`);
  console.log('💡 Please add icon.png to the resources folder');
  process.exit(1);
}

console.log('🔄 Syncing icon files...\n');

try {
  // 1. Copy PNG to build directory (for Linux and macOS)
  fs.copyFileSync(SOURCE_ICON, BUILD_PNG);
  const stats = fs.statSync(SOURCE_ICON);
  const fileSizeKB = (stats.size / 1024).toFixed(2);
  console.log(`✅ Copied icon.png to build/icon.png (${fileSizeKB} KB)`);
  
  // 2. Check if ICO file exists and needs updating
  if (!fs.existsSync(BUILD_ICO)) {
    console.error('\n❌ ERROR: build/icon.ico does not exist!');
    console.error('   NSIS installer requires a real ICO file, not PNG.');
    console.error('\n💡 Solution:');
    console.error('   1. Convert resources/icon.png to ICO format');
    console.error('   2. Save it as build/icon.ico');
    console.error('   3. You can use online tools like:');
    console.error('      - https://convertio.co/png-ico/');
    console.error('      - https://www.icoconverter.com/');
    console.error('      - Or use ImageMagick: magick convert icon.png icon.ico');
    console.error('\n   Recommended ICO sizes: 16x16, 32x32, 48x48, 256x256');
    process.exit(1);
  }
  
  // Check if ICO is older than source PNG (might need update)
  const sourceStats = fs.statSync(SOURCE_ICON);
  const icoStats = fs.statSync(BUILD_ICO);
  
  if (sourceStats.mtime > icoStats.mtime) {
    console.warn('\n⚠️  WARNING: resources/icon.png is newer than build/icon.ico');
    console.warn('   The ICO file might be outdated.');
    console.warn('\n💡 To update the ICO file, run:');
    console.warn('   npm run icon:convert');
    console.warn('   Or manually convert resources/icon.png to build/icon.ico\n');
  } else {
    console.log('✅ build/icon.ico exists and is up-to-date');
  }
  
  console.log('\n✅ Icon sync complete!');
  console.log('📝 Files ready:');
  console.log('   - build/icon.png (Linux, macOS source)');
  console.log('   - build/icon.ico (Windows/NSIS)');
  console.log('   - build/icon.icns (macOS - will be created by electron-builder)\n');
  
} catch (error) {
  console.error(`❌ Error syncing icon: ${error.message}`);
  process.exit(1);
}

