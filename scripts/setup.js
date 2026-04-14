#!/usr/bin/env node
/**
 * Sogni SDK Quick Setup Script
 * 
 * Initializes a new project with @sogni-ai/sogni-client,
 * creates a .env file template, and scaffolds a basic example.
 * 
 * Usage: node scripts/setup.js
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ENV_TEMPLATE = `# Sogni SDK Configuration
SOGNI_API_KEY=your_api_key_here
SOGNI_APP_ID=your-unique-app-id
SOGNI_NETWORK=fast
`;

const EXAMPLE_CODE = `import { SogniClient } from '@sogni-ai/sogni-client';

// Initialize the Sogni client
const sogni = await SogniClient.createInstance({
  appId: process.env.SOGNI_APP_ID || 'my-app-id',
  apiKey: process.env.SOGNI_API_KEY,
  network: process.env.SOGNI_NETWORK || 'fast'
});

console.log('✅ Connected to Sogni Supernet');

// Check balance
const user = await sogni.account.me();
console.log('💰 SPARK Balance:', user.balance.spark);
console.log('💰 SOGNI Balance:', user.balance.sogni);

// Generate an image
const project = await sogni.projects.create({
  type: 'image',
  modelId: 'flux1-schnell-fp8',
  positivePrompt: 'A futuristic cityscape at sunset, neon lights, hyper-detailed, 8k',
  negativePrompt: 'blurry, distorted, low quality',
  numberOfMedia: 1,
  steps: 4,
  guidance: 1.0,
  outputFormat: 'jpg'
});

project.on('progress', (pct) => process.stdout.write(\`\\rProgress: \${pct}%\`));

const urls = await project.waitForCompletion();
console.log('\\n🎨 Image URL:', urls[0]);
console.log('⚠️  URL expires in 24 hours — download if you need to keep it.');
`;

function main() {
  console.log('🚀 Sogni SDK Setup');
  console.log('==================\n');

  // Check if package.json exists
  if (!fs.existsSync('package.json')) {
    console.log('📦 No package.json found. Initializing...');
    execSync('npm init -y', { stdio: 'inherit' });
  }

  // Install SDK
  console.log('\n📦 Installing @sogni-ai/sogni-client...');
  execSync('npm install @sogni-ai/sogni-client', { stdio: 'inherit' });

  // Create .env
  if (!fs.existsSync('.env')) {
    fs.writeFileSync('.env', ENV_TEMPLATE);
    console.log('📝 Created .env template');
  } else {
    console.log('📝 .env already exists, skipping');
  }

  // Add .env to .gitignore
  const gitignorePath = '.gitignore';
  if (fs.existsSync(gitignorePath)) {
    const content = fs.readFileSync(gitignorePath, 'utf8');
    if (!content.includes('.env')) {
      fs.appendFileSync(gitignorePath, '\n.env\n');
      console.log('📝 Added .env to .gitignore');
    }
  } else {
    fs.writeFileSync(gitignorePath, 'node_modules/\n.env\n');
    console.log('📝 Created .gitignore');
  }

  // Create example file
  const exampleDir = 'examples';
  if (!fs.existsSync(exampleDir)) {
    fs.mkdirSync(exampleDir);
  }
  fs.writeFileSync(path.join(exampleDir, 'quickstart.mjs'), EXAMPLE_CODE);
  console.log('📝 Created examples/quickstart.mjs');

  console.log('\n✅ Setup complete!');
  console.log('\nNext steps:');
  console.log('  1. Edit .env with your API key');
  console.log('  2. Run: node examples/quickstart.mjs');
}

main();
