/**
 * Sogni SDK — Audio/Music Generation Examples
 * 
 * Demonstrates all audio generation patterns:
 * - Instrumental track (Turbo)
 * - Vocal track with lyrics (SFT)
 * - Multi-take variations
 * - Advanced composition controls
 * 
 * Usage: node scripts/examples/audio-examples.mjs
 * Requires: SOGNI_API_KEY in .env
 */

import { SogniClient } from '@sogni-ai/sogni-client';

const sogni = await SogniClient.createInstance({
  appId: process.env.SOGNI_APP_ID || 'sogni-skill-demo',
  apiKey: process.env.SOGNI_API_KEY,
  network: 'fast'
});

console.log('✅ Connected to Sogni Supernet\n');

// ─────────────────────────────────────────────
// Example 1: Instrumental Track (Turbo)
// ─────────────────────────────────────────────
async function instrumentalTrack() {
  console.log('🎵 Example 1: Instrumental Track (Turbo — fastest)');
  
  const project = await sogni.projects.create({
    type: 'audio',
    modelId: 'ace_step_1.5_turbo',
    positivePrompt: 'High-energy synthwave track with 80s drum machines, analog synths, and soaring leads',
    duration: 30,              // 30 seconds
    bpm: 128,                  // 30–300 BPM
    keyscale: 'A minor',
    timesignature: '4',        // 4/4 time
    steps: 8,                  // 4–16 range
    outputFormat: 'mp3'
  });

  project.on('progress', (pct) => process.stdout.write(`\r  Progress: ${pct}%`));
  const urls = await project.waitForCompletion();
  console.log(`\n  ✅ Audio: ${urls[0]}\n`);
  return urls;
}

// ─────────────────────────────────────────────
// Example 2: Vocal Track with Lyrics (SFT)
// ─────────────────────────────────────────────
async function vocalTrack() {
  console.log('🎤 Example 2: Vocal Track with Lyrics (SFT — best vocals)');
  
  const project = await sogni.projects.create({
    type: 'audio',
    modelId: 'ace_step_1.5_sft',
    positivePrompt: 'Indie folk ballad with warm acoustic guitar, gentle percussion, and intimate vocals',
    duration: 60,
    bpm: 85,
    keyscale: 'G major',
    timesignature: '4',
    steps: 12,
    lyrics: `[Verse 1]
Walking through the morning light
Shadows dancing left and right
Every step on frozen ground
Echoes make the only sound

[Chorus]
We are the dreamers of the dawn
Carrying the fire on and on
Through the dark and through the rain
We will find our way again

[Verse 2]
Stars above like scattered seeds
Planted in the fields of dreams
Growing tall against the night
Reaching for the fading light`,
    language: 'en',
    outputFormat: 'wav'        // Lossless for post-production
  });

  project.on('progress', (pct) => process.stdout.write(`\r  Progress: ${pct}%`));
  const urls = await project.waitForCompletion();
  console.log(`\n  ✅ Audio: ${urls[0]}\n`);
  return urls;
}

// ─────────────────────────────────────────────
// Example 3: Multi-Take Variations
// ─────────────────────────────────────────────
async function multiTake() {
  console.log('🎼 Example 3: Multi-Take Variations (3 unique versions)');
  
  const project = await sogni.projects.create({
    type: 'audio',
    modelId: 'ace_step_1.5_turbo',
    positivePrompt: 'Lo-fi hip hop beat with jazzy piano chords and vinyl crackle',
    duration: 30,
    bpm: 75,
    keyscale: 'D minor',
    timesignature: '4',
    steps: 8,
    numberOfMedia: 3,          // 3 unique variations to choose from
    outputFormat: 'mp3'
  });

  project.on('jobCompleted', (job) => {
    console.log(`  ✅ Take ${job.id}: ${job.resultUrl}`);
  });

  const urls = await project.waitForCompletion();
  console.log(`  🎵 ${urls.length} takes complete — listen and pick the best!\n`);
  return urls;
}

// ─────────────────────────────────────────────
// Example 4: Advanced Controls
// ─────────────────────────────────────────────
async function advancedComposition() {
  console.log('🎹 Example 4: Advanced Composition Controls');
  
  const project = await sogni.projects.create({
    type: 'audio',
    modelId: 'ace_step_1.5_turbo',
    positivePrompt: 'Experimental electronic ambient piece with evolving textures and granular synthesis',
    duration: 45,
    bpm: 90,
    keyscale: 'F# minor',
    timesignature: '4',
    steps: 12,
    composerMode: true,        // Secondary AI pass for arrangement optimization
    creativity: 1.5,           // High creativity (0.0–2.0) — experimental
    promptStrength: 3.5,       // Strong adherence to prompt (0.0–10.0)
    outputFormat: 'flac'       // Lossless compression
  });

  project.on('progress', (pct) => process.stdout.write(`\r  Progress: ${pct}%`));
  const urls = await project.waitForCompletion();
  console.log(`\n  ✅ Audio: ${urls[0]}\n`);
  return urls;
}

// ─────────────────────────────────────────────
// Run examples
// ─────────────────────────────────────────────
try {
  await instrumentalTrack();
  await vocalTrack();
  await multiTake();
  await advancedComposition();
  console.log('🏁 All audio examples complete!');
} catch (error) {
  console.error(`\n❌ Error: [${error.code}] ${error.message}`);
  if (error.code === 402) console.log('   → Top up your SPARK or SOGNI balance');
}
