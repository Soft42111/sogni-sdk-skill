---
name: sogni-sdk
description: >
  Use this skill whenever the user wants to build AI-powered applications using the Sogni SDK
  (@sogni-ai/sogni-client). This includes generating images (Flux, SD 1.5, Z-Image, Qwen Edit),
  creating videos (WAN 2.2, LTX-2.3), composing music/audio (ACE-Step 1.5), running LLM chat
  completions (Qwen 3.5, OpenAI-compatible), implementing tool calling / function calling,
  or connecting to the Sogni decentralized AI Supernet via WebSocket. Make sure to use this
  skill whenever the user mentions Sogni, Supernet, decentralized AI, $SPARK tokens, $SOGNI tokens,
  or any of the supported model families. Do NOT use this skill for general web development
  unrelated to the Sogni platform.
version: 1.0.0
author: Basit
tags:
  - ai
  - sdk
  - image-generation
  - video-generation
  - audio-generation
  - llm
  - chat
  - decentralized
  - depin
  - sogni
  - supernet
  - openai-compatible
  - tool-calling
  - multimodal
---

# Sogni SDK — Decentralized Multimodal AI Integration

Build production-grade applications powered by the **Sogni Supernet** — a decentralized network of GPU workers that provides image synthesis, video generation, music composition, and LLM chat completions through a single unified SDK.

> **Package**: `@sogni-ai/sogni-client`
> **Runtime**: Node.js 18+ / Modern browsers
> **Protocol**: Real-time WebSocket (not REST)

---

## Quick Reference: When to Use What

| User Intent | SDK Method | Model Family | Reference |
|---|---|---|---|
| Generate images | `sogni.projects.create({ type: 'image' })` | Flux, Z-Image, SD 1.5, Qwen Edit | [image-generation.md](./references/image-generation.md) |
| Generate videos | `sogni.projects.create({ type: 'video' })` | WAN 2.2, LTX-2.3 | [video-generation.md](./references/video-generation.md) |
| Compose music | `sogni.projects.create({ type: 'audio' })` | ACE-Step 1.5 | [audio-generation.md](./references/audio-generation.md) |
| Chat / LLM | `sogni.projects.chatCompletion()` | Qwen 3.5 (128K ctx) | [llm-chat.md](./references/llm-chat.md) |
| Tool calling | `chatCompletion({ tools, tool_choice })` | Qwen 3.5 | [tool-calling.md](./references/tool-calling.md) |
| Auth & accounts | `SogniClient.createInstance()` | — | [auth-setup.md](./references/auth-setup.md) |

---

## Installation & Initialization

```bash
npm install @sogni-ai/sogni-client
```

### API Key Auth (Recommended)

```javascript
import { SogniClient } from '@sogni-ai/sogni-client';

const sogni = await SogniClient.createInstance({
  appId: 'my-unique-app-id',    // Unique per application (UUID recommended)
  apiKey: 'YOUR_SOGNI_API_KEY',  // Keep in .env, never commit
  network: 'fast'                // 'fast' (NVIDIA) or 'relaxed' (Apple Silicon)
});
```

### Username/Password Auth

```javascript
const sogni = await SogniClient.createInstance({ appId: 'my-app-id' });
await sogni.account.login('username', 'password');
```

---

## Core Workflow: The Project → Job Pattern

Every generation follows this lifecycle:

1. **Create a Project** → `sogni.projects.create(params)`
2. **Listen for events** → `project.on('progress', cb)` / `project.on('completed', cb)`
3. **Await completion** → `const urls = await project.waitForCompletion()`
4. **Download results** → URLs are transient (24h expiry), cache locally

### Event Bus

| Event | Description |
|---|---|
| `progress` | Percentage 0–100 of total project completion |
| `jobCompleted` | Individual job within a multi-output project finished |
| `completed` | ALL jobs finished successfully |
| `failed` | Project or critical job failed |

---

## Network Selection Rules

| Feature | `'fast'` (NVIDIA GPUs) | `'relaxed'` (Apple Silicon) |
|---|---|---|
| Speed | High performance | Cost-efficient |
| Image | ✅ | ✅ |
| Video | ✅ **Required** | ❌ Not supported |
| LLM | ✅ | ✅ |
| Cost | Premium | Economical |

> **Rule**: Always use `network: 'fast'` when generating video or using Turbo models.

---

## Image Generation (Quick Start)

```javascript
const project = await sogni.projects.create({
  type: 'image',
  modelId: 'flux1-schnell-fp8',
  positivePrompt: 'A futuristic cityscape, neon lights, hyper-detailed, 8k',
  negativePrompt: 'blurry, distorted, low quality',
  numberOfMedia: 4,
  steps: 4,
  guidance: 1.0,
  outputFormat: 'jpg'
});

const imageUrls = await project.waitForCompletion();
```

### Model Selection Guide

| Model | Steps | Best For |
|---|---|---|
| `flux1-schnell-fp8` | 4–8 | High-fidelity photorealism |
| `z_image_turbo_bf16` | 8–12 | Absolute speed, UI assets |
| `z_image_bf16` | 20–30 | High quality, creative work |
| `qwen_image_edit_2511_fp8` | 20–35 | Multi-image merge / editing |
| `coreml-cyberrealistic_v70` | 20–40 | Fine-tuned photorealism |

> **Critical**: Turbo/distilled models use `guidance: 1.0–1.5`. Standard models use `guidance: 7.0–9.0`. Higher guidance on turbo models creates artifacts.

For ControlNet, img2img, size presets, and advanced parameters → read [image-generation.md](./references/image-generation.md)

---

## Video Generation (Quick Start)

### WAN 2.2 (High-motion, interpolated)

```javascript
const project = await sogni.projects.create({
  type: 'video',
  modelId: 'wan_v2.2-14b-fp8_t2v_lightx2v',
  positivePrompt: 'Ocean wave in slow motion, 4k cinematic',
  duration: 5,
  fps: 32,       // Post-render interpolation (16 internal → 32 output)
  width: 768,    // Must be divisible by 16
  height: 512
});
```

### LTX-2.3 (Precise temporal, no interpolation)

```javascript
const project = await sogni.projects.create({
  type: 'video',
  modelId: 'ltx23-22b-fp8_t2v_dev',
  positivePrompt: 'Astronaut floating in space, hyper-realistic',
  duration: 5,
  fps: 24         // Actual 24 unique frames per second
});
```

> **WAN dimensions** must be divisible by 16. **LTX frame count** must follow `(n * 8) + 1`.

For i2v, s2v, animate-move, animate-replace, keyframes, ControlNet → read [video-generation.md](./references/video-generation.md)

---

## Audio/Music Generation (Quick Start)

```javascript
const project = await sogni.projects.create({
  type: 'audio',
  modelId: 'ace_step_1.5_turbo',
  positivePrompt: 'High-energy synthwave track with 80s drum machines',
  duration: 60,
  bpm: 120,
  keyscale: 'C# major',
  timesignature: '4',
  steps: 8,
  lyrics: '[Verse 1]\nNeon lights reflect...\n[Chorus]\nLost in the Supernet',
  language: 'en',
  outputFormat: 'mp3'
});
```

For model variants, composition controls, vocal stability → read [audio-generation.md](./references/audio-generation.md)

---

## LLM Chat Completion (Quick Start)

```javascript
// Standard (blocking)
const response = await sogni.projects.chatCompletion({
  model: 'qwen3.5-35b-a3b-gguf-q4km',
  messages: [
    { role: 'system', content: 'You are a creative director.' },
    { role: 'user', content: 'Suggest 5 cinematic scenes.' }
  ],
  max_tokens: 4096,
  temperature: 0.7
});

// Streaming
const stream = await sogni.projects.chatCompletionStream({
  model: 'qwen3.5-35b-a3b-gguf-q4km',
  messages: [{ role: 'user', content: 'Tell me a story.' }],
  stream: true
});

for await (const chunk of stream) {
  process.stdout.write(chunk.choices[0].delta.content || '');
}
```

> **OpenAI drop-in**: You can also use `new OpenAI({ baseURL: 'https://api.sogni.ai/v1', apiKey: 'YOUR_KEY' })` with the standard `openai` npm package.

For thinking mode, multi-turn, tool calling, context management → read [llm-chat.md](./references/llm-chat.md)

---

## Error Handling Checklist

| Code | Meaning | Action |
|---|---|---|
| `401` | Unauthorized | Re-init with valid apiKey |
| `402` | Insufficient credits | Prompt user to top up SPARK/SOGNI |
| `429` | Rate limited | Exponential backoff (30–60s) |
| `500` | Worker failure | Retry once on `fast` network |
| `NSFW` | Content filtered | `job.resultUrl` will be `null` — show safety message |

```javascript
// Always check for NSFW filtering
if (job.completed && !job.resultUrl) {
  showSafetyToast("Content was filtered for safety.");
}
```

For full error catalog and retry strategies → read [error-handling.md](./references/error-handling.md)

---

## Cost Optimization Rules

1. **Images**: Cost ∝ `Width × Height × Steps × ModelMultiplier`
2. **Videos**: Cost ∝ `Width × Height × FrameCount × Steps × TemporalMultiplier`
3. **Use TeaCache** for WAN video: set `teacacheThreshold: 0.3` for 30–40% speed boost
4. **Use `jpg`** output for real-time apps (0.5–1MB vs 5MB+ for PNG)
5. **Prefetch models**: `sogni.projects.waitForModels()` to avoid loading glitches
6. **Check balance before generation**:

```javascript
const balance = await sogni.account.getBalance();
if (balance.spark < minThreshold) triggerTopUpUI();
```

---

## Decision Tree: Which Model Should I Use?

```
User wants to generate...
├─ IMAGE
│  ├─ Fast, photorealistic? → flux1-schnell-fp8 (4 steps)
│  ├─ Fastest possible? → z_image_turbo_bf16 (8 steps)
│  ├─ Creative, high quality? → z_image_bf16 (25 steps)
│  ├─ Edit existing image? → qwen_image_edit_2511_fp8
│  └─ Legacy photorealism? → coreml-cyberrealistic_v70
├─ VIDEO
│  ├─ High-motion, cinematic?
│  │  ├─ Fast preview? → wan_v2.2-14b-fp8_t2v_lightx2v
│  │  └─ Final quality? → wan_v2.2-14b-fp8_t2v
│  ├─ Precise frame control?
│  │  ├─ Fast? → ltx23-22b-fp8_t2v_distilled
│  │  └─ Max quality? → ltx23-22b-fp8_t2v_dev
│  └─ Style transfer (v2v)? → ltx2-19b-fp8_v2v_distilled
├─ AUDIO
│  ├─ Instrumental/upbeat? → ace_step_1.5_turbo
│  └─ Vocals/ballads? → ace_step_1.5_sft
└─ CHAT / LLM
   ├─ Deep reasoning (128K ctx)? → qwen3.5-35b-a3b-gguf-q4km
   └─ Fast chat? → qwen3-30b-a3b-gptq-int4
```

---

## Security Best Practices

1. **Never commit API keys** — use `.env` files
2. **Unique `appId`** per application (the Supernet uses this for rate limits)
3. **Download results immediately** — URLs expire after 24 hours
4. **Wallet credentials** are tied to a Base L2 blockchain wallet — treat like a seed phrase

---

## Reference Documents

For deep technical details, read files in the `references/` directory:

- [auth-setup.md](./references/auth-setup.md) — Authentication, registration, dual-token economy
- [image-generation.md](./references/image-generation.md) — ControlNet, img2img, size presets, samplers
- [video-generation.md](./references/video-generation.md) — WAN/LTX workflows, keyframes, TeaCache
- [audio-generation.md](./references/audio-generation.md) — ACE-Step, lyrics, composition controls
- [llm-chat.md](./references/llm-chat.md) — Streaming, thinking mode, OpenAI compat, context window
- [tool-calling.md](./references/tool-calling.md) — Function calling schemas, platform tools
- [error-handling.md](./references/error-handling.md) — Full error catalog, retry patterns, NSFW handling
- [architecture.md](./references/architecture.md) — WebSocket lifecycle, multi-tab sync, COOP/COEP
