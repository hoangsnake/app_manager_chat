#!/usr/bin/env node

/**
 * Script to sync version between package.json and app.config.ts
 * Usage: node scripts/sync-version.js [version]
 * Example: node scripts/sync-version.js 1.0.1
 */

const fs = require('fs');
const path = require('path');

const PACKAGE_JSON_PATH = path.join(__dirname, '../package.json');
const APP_CONFIG_PATH = path.join(__dirname, '../src/main/config/app.config.ts');

function updatePackageJson(version) {
  const packageJson = JSON.parse(fs.readFileSync(PACKAGE_JSON_PATH, 'utf8'));
  packageJson.version = version;
  fs.writeFileSync(PACKAGE_JSON_PATH, JSON.stringify(packageJson, null, 2) + '\n');
  console.log(`✅ Updated package.json version to ${version}`);
}

function updateAppConfig(version) {
  let content = fs.readFileSync(APP_CONFIG_PATH, 'utf8');
  content = content.replace(/APP_VERSION: '[\d.]+'/, `APP_VERSION: '${version}'`);
  fs.writeFileSync(APP_CONFIG_PATH, content);
  console.log(`✅ Updated app.config.ts version to ${version}`);
}

function main() {
  const version = process.argv[2];
  
  if (!version) {
    console.error('❌ Error: Version is required');
    console.log('Usage: node scripts/sync-version.js [version]');
    console.log('Example: node scripts/sync-version.js 1.0.1');
    process.exit(1);
  }

  // Validate version format (basic check)
  if (!/^\d+\.\d+\.\d+$/.test(version)) {
    console.error('❌ Error: Invalid version format. Use semantic versioning (e.g., 1.0.1)');
    process.exit(1);
  }

  console.log(`🔄 Syncing version to ${version}...\n`);
  
  updatePackageJson(version);
  updateAppConfig(version);
  
  console.log(`\n✅ Version synced successfully to ${version}!`);
  console.log('📦 Next steps:');
  console.log('   1. npm run build');
  console.log('   2. npm run dist:win');
}

main();
