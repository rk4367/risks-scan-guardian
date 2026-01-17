#!/usr/bin/env node

/**
 * Setup script to copy Supabase credentials from .env to extension/config.js
 * 
 * Usage: node scripts/setup-extension-config.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function readEnvFile() {
  const envPath = path.join(__dirname, '..', '.env');
  
  if (!fs.existsSync(envPath)) {
    log('❌ .env file not found!', 'red');
    log('   Please create a .env file in the project root with:', 'yellow');
    log('   VITE_SUPABASE_URL=your-url', 'yellow');
    log('   VITE_SUPABASE_PUBLISHABLE_KEY=your-key', 'yellow');
    return null;
  }

  const envContent = fs.readFileSync(envPath, 'utf8');
  const envVars = {};
  
  envContent.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const [key, ...valueParts] = trimmed.split('=');
      if (key && valueParts.length > 0) {
        envVars[key.trim()] = valueParts.join('=').trim();
      }
    }
  });

  return envVars;
}

function updateExtensionConfig(envVars) {
  const configPath = path.join(__dirname, '..', 'extension', 'config.js');
  
  if (!fs.existsSync(configPath)) {
    log('❌ extension/config.js not found!', 'red');
    return false;
  }

  let configContent = fs.readFileSync(configPath, 'utf8');

  // Get values from .env
  const supabaseUrl = envVars.VITE_SUPABASE_URL;
  const supabaseKey = envVars.VITE_SUPABASE_PUBLISHABLE_KEY;
  const appUrl = envVars.VITE_APP_URL || 'http://localhost:8080';

  if (!supabaseUrl || !supabaseKey) {
    log('❌ Missing required environment variables!', 'red');
    log('   Required in .env:', 'yellow');
    log('   - VITE_SUPABASE_URL', 'yellow');
    log('   - VITE_SUPABASE_PUBLISHABLE_KEY', 'yellow');
    return false;
  }

  // Update SUPABASE_URL - remove any existing quotes first
  configContent = configContent.replace(
    /const SUPABASE_URL = ['"](.*?)['"];/,
    `const SUPABASE_URL = '${supabaseUrl.replace(/^["']|["']$/g, '')}';`
  );

  // Update SUPABASE_ANON_KEY - remove any existing quotes first
  configContent = configContent.replace(
    /const SUPABASE_ANON_KEY = ['"](.*?)['"];/,
    `const SUPABASE_ANON_KEY = '${supabaseKey.replace(/^["']|["']$/g, '')}';`
  );

  // Update APP_URL
  configContent = configContent.replace(
    /const APP_URL = ['"](.*?)['"];/,
    `const APP_URL = '${appUrl}';`
  );

  // Write updated config
  fs.writeFileSync(configPath, configContent, 'utf8');
  
  return true;
}

// Main execution
log('\n🔧 RiskScan Guardian - Extension Config Setup\n', 'cyan');

const envVars = readEnvFile();
if (!envVars) {
  process.exit(1);
}

log('✅ Found .env file', 'green');
log(`   SUPABASE_URL: ${envVars.VITE_SUPABASE_URL ? '✓' : '✗'}`, envVars.VITE_SUPABASE_URL ? 'green' : 'red');
log(`   SUPABASE_KEY: ${envVars.VITE_SUPABASE_PUBLISHABLE_KEY ? '✓' : '✗'}`, envVars.VITE_SUPABASE_PUBLISHABLE_KEY ? 'green' : 'red');

if (updateExtensionConfig(envVars)) {
  log('\n✅ Successfully updated extension/config.js!', 'green');
  log('\n📝 Next steps:', 'cyan');
  log('   1. Reload the extension in Chrome (chrome://extensions/)', 'yellow');
  log('   2. Test the extension on any website', 'yellow');
  log('   3. The extension should now work correctly!\n', 'yellow');
} else {
  log('\n❌ Failed to update extension/config.js', 'red');
  process.exit(1);
}
