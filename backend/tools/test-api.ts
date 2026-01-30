import axios from 'axios';
import { Command } from 'commander';

const program = new Command();

const API_BASE_URL = process.env.API_URL || 'http://localhost:3000';

interface CheckUpdateParams {
  version: string;
  platform: string;
}

interface PubListParams {
  platform?: string;
  limit?: number;
  offset?: number;
}

async function testCheckUpdate(params: CheckUpdateParams) {
  console.log('\n🔍 Testing checkUpdate API...\n');
  console.log('Request:', {
    url: `${API_BASE_URL}/api/update/check`,
    body: {
      currentVersion: params.version,
      platform: params.platform,
    },
  });

  try {
    const response = await axios.post(
      `${API_BASE_URL}/api/update/check`,
      {
        currentVersion: params.version,
        platform: params.platform,
      },
      {
        timeout: 10000,
      }
    );

    console.log('\n✅ Response Status:', response.status);
    console.log('\n📦 Response Data:');
    console.log(JSON.stringify(response.data, null, 2));

    if (response.data.hasUpdate) {
      console.log('\n🎉 Update Available!');
      console.log(`  - Current Version: ${response.data.currentVersion}`);
      console.log(`  - Latest Version: ${response.data.latestVersion?.version}`);
      console.log(`  - Mandatory: ${response.data.latestVersion?.isMandatory ? 'Yes' : 'No'}`);
      console.log(`  - File Size: ${(response.data.latestVersion?.fileSize / 1024 / 1024).toFixed(2)} MB`);
      console.log(`  - Release Notes: ${response.data.latestVersion?.releaseNotes}`);
    } else {
      console.log('\n✅ No updates available. You are on the latest version!');
    }
  } catch (error: any) {
    console.error('\n❌ Error:', error.message);
    if (error.response) {
      console.error('Response Status:', error.response.status);
      console.error('Response Data:', JSON.stringify(error.response.data, null, 2));
    }
    process.exit(1);
  }
}

async function testPubList(params: PubListParams) {
  console.log('\n📋 Testing pubList API...\n');

  const queryParams = new URLSearchParams();
  if (params.platform) queryParams.append('platform', params.platform);
  if (params.limit) queryParams.append('limit', params.limit.toString());
  if (params.offset) queryParams.append('offset', params.offset.toString());

  const url = `${API_BASE_URL}/api/update/publist?${queryParams.toString()}`;

  console.log('Request:', { url });

  try {
    const response = await axios.get(url, {
      timeout: 10000,
    });

    console.log('\n✅ Response Status:', response.status);
    console.log('\n📦 Response Data:');
    console.log(JSON.stringify(response.data, null, 2));

    if (response.data.versions && response.data.versions.length > 0) {
      console.log(`\n📊 Found ${response.data.total} version(s):\n`);
      response.data.versions.forEach((version: any, index: number) => {
        console.log(`${index + 1}. Version ${version.version} (${version.platform})`);
        console.log(`   - File Size: ${(version.fileSize / 1024 / 1024).toFixed(2)} MB`);
        console.log(`   - Mandatory: ${version.isMandatory ? 'Yes' : 'No'}`);
        console.log(`   - Created: ${new Date(version.createdAt).toLocaleString()}`);
        console.log(`   - Release Notes: ${version.releaseNotes || 'N/A'}`);
        console.log('');
      });
    } else {
      console.log('\n📭 No versions found.');
    }
  } catch (error: any) {
    console.error('\n❌ Error:', error.message);
    if (error.response) {
      console.error('Response Status:', error.response.status);
      console.error('Response Data:', JSON.stringify(error.response.data, null, 2));
    }
    process.exit(1);
  }
}

// Configure CLI
program
  .name('test-api')
  .description('CLI tool to test Auto Update APIs')
  .version('1.0.0');

// Check Update Command
program
  .command('check-update')
  .description('Test checkUpdate API')
  .requiredOption('-v, --version <version>', 'Current version (e.g., 1.0.0)')
  .option('-p, --platform <platform>', 'Platform (windows, macos, linux)', 'windows')
  .action(async (options) => {
    await testCheckUpdate({
      version: options.version,
      platform: options.platform,
    });
  });

// Pub List Command
program
  .command('publist')
  .description('Test pubList API')
  .option('-p, --platform <platform>', 'Filter by platform (windows, macos, linux)')
  .option('-l, --limit <number>', 'Limit number of results', '10')
  .option('-o, --offset <number>', 'Offset for pagination', '0')
  .action(async (options) => {
    await testPubList({
      platform: options.platform,
      limit: options.limit ? parseInt(options.limit) : undefined,
      offset: options.offset ? parseInt(options.offset) : undefined,
    });
  });

// Test All Command
program
  .command('test-all')
  .description('Run all API tests')
  .option('-v, --version <version>', 'Current version for check-update test', '1.0.0')
  .option('-p, --platform <platform>', 'Platform', 'windows')
  .action(async (options) => {
    console.log('🧪 Running all API tests...\n');
    console.log('═'.repeat(60));

    // Test 1: PubList
    await testPubList({
      platform: options.platform,
      limit: 5,
      offset: 0,
    });

    console.log('\n' + '═'.repeat(60));

    // Test 2: CheckUpdate
    await testCheckUpdate({
      version: options.version,
      platform: options.platform,
    });

    console.log('\n' + '═'.repeat(60));
    console.log('\n✅ All tests completed!\n');
  });

// Parse CLI arguments
program.parse(process.argv);

// Show help if no command provided
if (!process.argv.slice(2).length) {
  program.outputHelp();
}
