/**
 * Sogni SDK — Image Generation Examples
 * 
 * Demonstrates all image generation patterns:
 * - Basic Flux generation
 * - Z-Image Turbo (fastest)
 * - ControlNet (OpenPose)
 * - Image-to-Image variations
 * - Multi-image batch
 * 
 * Usage: node scripts/examples/image-examples.mjs
 * Requires: SOGNI_API_KEY in .env
 */

import { SogniClient } from '@sogni-ai/sogni-client';
import fs from 'fs';

const sogni = await SogniClient.createInstance({
  appId: process.env.SOGNI_APP_ID || 'sogni-skill-demo',
  apiKey: process.env.SOGNI_API_KEY,
  network: 'fast'
});

console.log('✅ Connected to Sogni Supernet\n');

// ─────────────────────────────────────────────
// Example 1: Basic Flux Image
// ─────────────────────────────────────────────
async function basicFluxImage() {
  console.log('🎨 Example 1: Basic Flux Image');
  
  const project = await sogni.projects.create({
    type: 'image',
    modelId: 'flux1-schnell-fp8',
    positivePrompt: 'A futuristic skyscraper surrounded by neon foliage, hyper-detailed, 8k',
    negativePrompt: 'blurry, distorted, low quality, humans',
    stylePrompt: 'cyberpunk anime',
    numberOfMedia: 1,
    steps: 4,          // Flux-Schnell is distilled — 4 steps is optimal
    guidance: 1.0,     // CRITICAL: Turbo models must use 1.0–1.5
    outputFormat: 'jpg',
    sizePreset: 'square_hd'  // 1024x1024
  });

  project.on('progress', (pct) => process.stdout.write(`\r  Progress: ${pct}%`));
  const urls = await project.waitForCompletion();
  console.log(`\n  ✅ Result: ${urls[0]}\n`);
  return urls;
}

// ─────────────────────────────────────────────
// Example 2: Z-Image Turbo (Fastest)
// ─────────────────────────────────────────────
async function turboImage() {
  console.log('⚡ Example 2: Z-Image Turbo (Fastest Generation)');
  
  const project = await sogni.projects.create({
    type: 'image',
    modelId: 'z_image_turbo_bf16',
    positivePrompt: 'Clean UI mockup of a mobile banking app, minimal design',
    negativePrompt: 'blurry, cluttered, text errors',
    numberOfMedia: 1,
    steps: 8,
    guidance: 1.0,
    outputFormat: 'jpg'
  });

  project.on('progress', (pct) => process.stdout.write(`\r  Progress: ${pct}%`));
  const urls = await project.waitForCompletion();
  console.log(`\n  ✅ Result: ${urls[0]}\n`);
  return urls;
}

// ─────────────────────────────────────────────
// Example 3: Multi-Image Batch (4 variations)
// ─────────────────────────────────────────────
async function batchImages() {
  console.log('🎭 Example 3: Multi-Image Batch (4 variations)');
  
  const project = await sogni.projects.create({
    type: 'image',
    modelId: 'flux1-schnell-fp8',
    positivePrompt: 'Portrait of a warrior queen, golden crown, dramatic lighting',
    negativePrompt: 'blurry, deformed',
    numberOfMedia: 4,     // Generate 4 unique variations
    steps: 4,
    guidance: 1.0,
    outputFormat: 'jpg'
  });

  project.on('jobCompleted', (job) => {
    console.log(`  ✅ Job ${job.id} completed: ${job.resultUrl}`);
  });

  const urls = await project.waitForCompletion();
  console.log(`  🎨 All ${urls.length} images complete\n`);
  return urls;
}

// ─────────────────────────────────────────────
// Example 4: ControlNet (OpenPose)
// ─────────────────────────────────────────────
async function controlNetImage(poseImagePath) {
  console.log('🦴 Example 4: ControlNet (OpenPose)');
  
  if (!poseImagePath || !fs.existsSync(poseImagePath)) {
    console.log('  ⚠️  Skipped — provide a pose image path as argument\n');
    return;
  }

  const poseBuffer = fs.readFileSync(poseImagePath);
  
  const project = await sogni.projects.create({
    type: 'image',
    modelId: 'coreml-cyberrealistic_v70_768',
    positivePrompt: 'A knight in glowing golden armor, epic fantasy scene',
    negativePrompt: 'blurry, distorted, low quality',
    controlNet: {
      name: 'openpose',
      image: poseBuffer,
      strength: 0.85,
      mode: 'balanced',
      guidanceStart: 0,
      guidanceEnd: 0.8
    },
    steps: 25,
    guidance: 7.5,
    outputFormat: 'png'
  });

  project.on('progress', (pct) => process.stdout.write(`\r  Progress: ${pct}%`));
  const urls = await project.waitForCompletion();
  console.log(`\n  ✅ Result: ${urls[0]}\n`);
  return urls;
}

// ─────────────────────────────────────────────
// Run all examples
// ─────────────────────────────────────────────
try {
  await basicFluxImage();
  await turboImage();
  await batchImages();
  await controlNetImage(process.argv[2]);
  console.log('🏁 All image examples complete!');
} catch (error) {
  console.error(`\n❌ Error: [${error.code}] ${error.message}`);
  if (error.code === 402) console.log('   → Top up your SPARK or SOGNI balance');
}
