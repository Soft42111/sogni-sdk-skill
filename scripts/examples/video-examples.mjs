/**
 * Sogni SDK — Video Generation Examples
 * 
 * Demonstrates all video generation patterns:
 * - WAN 2.2 Text-to-Video (lightx2v for speed)
 * - WAN 2.2 Image-to-Video
 * - LTX-2.3 Text-to-Video (precise frames)
 * - LTX-2.3 Keyframe Control (first + last frame)
 * - TeaCache optimization
 * 
 * Usage: node scripts/examples/video-examples.mjs
 * Requires: SOGNI_API_KEY in .env, network: 'fast'
 */

import { SogniClient } from '@sogni-ai/sogni-client';
import fs from 'fs';

const sogni = await SogniClient.createInstance({
  appId: process.env.SOGNI_APP_ID || 'sogni-skill-demo',
  apiKey: process.env.SOGNI_API_KEY,
  network: 'fast'   // REQUIRED for video — will fail on 'relaxed'
});

console.log('✅ Connected to Sogni Supernet (fast network)\n');

// ─────────────────────────────────────────────
// Example 1: WAN 2.2 — Text-to-Video (Speed)
// ─────────────────────────────────────────────
async function wanTextToVideo() {
  console.log('🎬 Example 1: WAN 2.2 — Text-to-Video (lightx2v)');

  const project = await sogni.projects.create({
    type: 'video',
    modelId: 'wan_v2.2-14b-fp8_t2v_lightx2v',
    positivePrompt: 'A roaring ocean wave crashing against volcanic rocks, slow motion, cinematic 4k',
    negativePrompt: 'shaking, flickering, morphing, blurry, static',
    duration: 5,              // 5 seconds
    fps: 32,                  // Post-render interpolation: 16 internal → 32 output
    width: 768,               // Must be divisible by 16
    height: 512,              // Must be divisible by 16
    steps: 4,                 // lightx2v: 4–8 steps
    teacacheThreshold: 0.3    // 30–40% speed boost with near-zero quality loss
  });

  project.on('progress', (pct) => process.stdout.write(`\r  Progress: ${pct}%`));
  const urls = await project.waitForCompletion();
  console.log(`\n  ✅ Video: ${urls[0]}\n`);
  return urls;
}

// ─────────────────────────────────────────────
// Example 2: WAN 2.2 — Image-to-Video
// ─────────────────────────────────────────────
async function wanImageToVideo(imagePath) {
  console.log('🎬 Example 2: WAN 2.2 — Image-to-Video');

  if (!imagePath || !fs.existsSync(imagePath)) {
    console.log('  ⚠️  Skipped — provide an image path as argument\n');
    return;
  }

  const imageBuffer = fs.readFileSync(imagePath);

  const project = await sogni.projects.create({
    type: 'video',
    modelId: 'wan_v2.2-14b-fp8_i2v',
    referenceImage: imageBuffer,
    positivePrompt: 'Gentle wind blowing through hair, cinematic lighting, photorealistic',
    negativePrompt: 'shaking, flickering, morphing',
    duration: 3,
    fps: 16,           // No interpolation — raw 16fps
    steps: 25,
    shift: 5.0         // Motion intensity (1.0–8.0)
  });

  project.on('progress', (pct) => process.stdout.write(`\r  Progress: ${pct}%`));
  const urls = await project.waitForCompletion();
  console.log(`\n  ✅ Video: ${urls[0]}\n`);
  return urls;
}

// ─────────────────────────────────────────────
// Example 3: LTX-2.3 — Text-to-Video (Precise)
// ─────────────────────────────────────────────
async function ltxTextToVideo() {
  console.log('🎬 Example 3: LTX-2.3 — Text-to-Video (Precise Frames)');

  const project = await sogni.projects.create({
    type: 'video',
    modelId: 'ltx23-22b-fp8_t2v_dev',
    positivePrompt: 'An astronaut floating in deep space, Earth in the background, hyper-realistic, cinematic',
    negativePrompt: 'low quality, blurry, static',
    duration: 5,
    fps: 24,                           // Actual 24 unique frames per second
    steps: 25,
    sizePreset: 'landscape_720p'       // 1280x720
    // Note: Frame count will auto-snap to (n*8)+1 pattern
  });

  project.on('progress', (pct) => process.stdout.write(`\r  Progress: ${pct}%`));
  const urls = await project.waitForCompletion();
  console.log(`\n  ✅ Video: ${urls[0]}\n`);
  return urls;
}

// ─────────────────────────────────────────────
// Example 4: LTX-2.3 — Keyframe Control (Loop)
// ─────────────────────────────────────────────
async function ltxKeyframeVideo(startImagePath, endImagePath) {
  console.log('🎬 Example 4: LTX-2.3 — Keyframe Control');

  if (!startImagePath || !endImagePath) {
    console.log('  ⚠️  Skipped — provide start and end image paths\n');
    return;
  }

  const startBuffer = fs.readFileSync(startImagePath);
  const endBuffer = fs.readFileSync(endImagePath);

  const project = await sogni.projects.create({
    type: 'video',
    modelId: 'ltx23-22b-fp8_i2v_dev',
    referenceImage: startBuffer,         // Frame 0
    referenceImageEnd: endBuffer,        // Frame N
    firstFrameStrength: 0.6,             // 0.9 = subtle movement, 0.4 = creative freedom
    lastFrameStrength: 0.6,
    positivePrompt: 'Smooth transition between two scenes, cinematic',
    duration: 5,
    fps: 24,
    steps: 25
  });

  project.on('progress', (pct) => process.stdout.write(`\r  Progress: ${pct}%`));
  const urls = await project.waitForCompletion();
  console.log(`\n  ✅ Video: ${urls[0]}\n`);
  return urls;
}

// ─────────────────────────────────────────────
// Run examples
// ─────────────────────────────────────────────
try {
  await wanTextToVideo();
  await wanImageToVideo(process.argv[2]);
  await ltxTextToVideo();
  await ltxKeyframeVideo(process.argv[3], process.argv[4]);
  console.log('🏁 All video examples complete!');
} catch (error) {
  console.error(`\n❌ Error: [${error.code}] ${error.message}`);
  if (error.code === 402) console.log('   → Top up your SPARK or SOGNI balance');
  if (error.code === 400) console.log('   → Check dimensions (must be divisible by 16 for WAN)');
}
