#!/usr/bin/env node
/**
 * Sogni SDK Diagnostic Script
 * 
 * Validates your Sogni SDK environment:
 * - Checks Node.js version
 * - Validates API key
 * - Tests WebSocket connectivity
 * - Reports available balance
 * 
 * Usage: node scripts/diagnose.js
 */

async function diagnose() {
  console.log('🔍 Sogni SDK Diagnostics');
  console.log('========================\n');

  // 1. Node.js version check
  const nodeVersion = process.versions.node;
  const [major] = nodeVersion.split('.').map(Number);
  if (major >= 18) {
    console.log(`✅ Node.js v${nodeVersion} (>= 18 required)`);
  } else {
    console.log(`❌ Node.js v${nodeVersion} — UPGRADE REQUIRED (v18+)`);
    process.exit(1);
  }

  // 2. SDK installation check
  try {
    require.resolve('@sogni-ai/sogni-client');
    console.log('✅ @sogni-ai/sogni-client is installed');
  } catch {
    console.log('❌ @sogni-ai/sogni-client is NOT installed');
    console.log('   Run: npm install @sogni-ai/sogni-client');
    process.exit(1);
  }

  // 3. Environment check
  const apiKey = process.env.SOGNI_API_KEY;
  const appId = process.env.SOGNI_APP_ID;
  
  if (!apiKey) {
    console.log('⚠️  SOGNI_API_KEY not set in environment');
    console.log('   Set it in your .env file or environment variables');
  } else {
    console.log(`✅ SOGNI_API_KEY is set (${apiKey.substring(0, 8)}...)`);
  }

  if (!appId) {
    console.log('⚠️  SOGNI_APP_ID not set (will use default)');
  } else {
    console.log(`✅ SOGNI_APP_ID: ${appId}`);
  }

  // 4. Connectivity test
  if (apiKey) {
    console.log('\n🌐 Testing Supernet connectivity...');
    try {
      const { SogniClient } = require('@sogni-ai/sogni-client');
      const sogni = await SogniClient.createInstance({
        appId: appId || 'diagnostic-test',
        apiKey,
        network: 'fast'
      });

      console.log('✅ WebSocket connected to Supernet');

      const user = await sogni.account.me();
      console.log(`✅ Authenticated as: ${user.username || 'API Key User'}`);
      console.log(`💰 SPARK Balance: ${user.balance?.spark ?? 'N/A'}`);
      console.log(`💰 SOGNI Balance: ${user.balance?.sogni ?? 'N/A'}`);

      // Cleanup
      await sogni.disconnect?.();
    } catch (error) {
      console.log(`❌ Connection failed: ${error.message}`);
      if (error.code === 401) {
        console.log('   → Invalid API key. Check your SOGNI_API_KEY.');
      }
    }
  }

  console.log('\n🏁 Diagnostics complete');
}

diagnose().catch(console.error);
