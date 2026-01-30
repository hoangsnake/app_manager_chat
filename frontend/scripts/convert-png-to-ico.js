#!/usr/bin/env node

/**
 * Script to convert PNG to ICO using png2icons package (secure alternative to to-ico)
 * 
 * Usage: node scripts/convert-png-to-ico.js
 */

const fs = require('fs');
const path = require('path');
const png2icons = require('png2icons');

// Get paths
const resourcesDir = path.join(__dirname, '../resources');
const buildDir = path.join(__dirname, '../build');
const sourcePng = path.join(resourcesDir, 'icon.png');
const targetIco = path.join(buildDir, 'icon.ico');

// Ensure build directory exists
if (!fs.existsSync(buildDir)) {
  fs.mkdirSync(buildDir, { recursive: true });
}

// Check if source exists
if (!fs.existsSync(sourcePng)) {
  console.error(`❌ Error: Source icon not found at ${sourcePng}`);
  process.exit(1);
}

function convertPngToIco() {
  try {
    console.log('🔄 Converting PNG to ICO...\n');
    
    // Read PNG file
    const pngBuffer = fs.readFileSync(sourcePng);
    
    // Convert PNG to ICO using png2icons (BMP format, no compression)
    const icoBuffer = png2icons.createICO(pngBuffer, png2icons.BMP, 0);
    
    if (!icoBuffer) {
      throw new Error('Failed to create ICO buffer');
    }
    
    // Save ICO file
    fs.writeFileSync(targetIco, icoBuffer);
    
    const stats = fs.statSync(targetIco);
    const fileSizeKB = (stats.size / 1024).toFixed(2);
    
    console.log(`✅ Successfully converted to build/icon.ico (${fileSizeKB} KB)`);
    console.log('   The ICO file is now ready for Windows builds.\n');
    
  } catch (error) {
    console.error(`❌ Error converting PNG to ICO: ${error.message}`);
    console.error(error.stack);
    process.exit(1);
  }
}

convertPngToIco();

