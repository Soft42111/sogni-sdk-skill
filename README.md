# Sogni SDK Skill

> Decentralized Multimodal AI Integration — Image, Video, Audio, and LLM via the Sogni Supernet.

## Skill: Sogni SDK Integration

## Description
This skill enables AI coding agents to build production-grade applications powered by the **Sogni Supernet** — a decentralized network of GPU workers providing image synthesis (Flux, SD 1.5, Z-Image, Qwen Edit), video generation (WAN 2.2, LTX-2.3), music composition (ACE-Step 1.5), and LLM chat completions (Qwen 3.5, OpenAI-compatible) through the `@sogni-ai/sogni-client` SDK.

---

## Inputs
```json
{
  "apiKey": "string - Sogni API key for authentication (keep in .env)",
  "appId": "string - Unique application identifier (UUID recommended)",
  "network": "string - 'fast' (NVIDIA GPUs) or 'relaxed' (Apple Silicon)",
  "type": "string - Project type: 'image', 'video', or 'audio'",
  "modelId": "string - Model identifier (e.g., 'flux1-schnell-fp8')",
  "positivePrompt": "string - What to generate",
  "negativePrompt": "string - What to avoid in generation",
  "messages": "array - Chat message history (for LLM completions)",
  "tools": "array - Tool/function definitions (for function calling)"
}
```

---

## Outputs
```json
{
  "imageUrls": "string[] - Array of generated image URLs (24h expiry)",
  "videoUrl": "string - Generated video URL (24h expiry)",
  "audioUrl": "string - Generated audio/music URL (24h expiry)",
  "chatResponse": "object - OpenAI-compatible chat completion response",
  "streamChunks": "AsyncIterable - Token-by-token streaming response",
  "toolCalls": "array - Function call requests from the LLM",
  "balance": "object - { spark: number, sogni: number }"
}
```

---

## Capabilities
- Generate high-fidelity images using Flux, Z-Image, SD 1.5, and Qwen Edit models
- Create videos via WAN 2.2 (t2v, i2v, s2v, animate-move, animate-replace) and LTX-2.3 (with keyframe control)
- Compose music with lyrics, BPM, key/scale control via ACE-Step 1.5
- Run OpenAI-compatible chat completions with Qwen 3.5 (128K context)
- Enable LLM tool calling / function calling with custom JSON schemas
- Implement Sogni Platform Tools for AI-driven media generation
- Apply ControlNet constraints (canny, depth, openpose, scribble) to images
- Perform image-to-image variations and video-to-video style transfers
- Stream LLM responses token-by-token for real-time UI updates
- Manage user accounts, wallets, and dual-token ($SPARK / $SOGNI) balances
- Handle NSFW content filtering gracefully
- Optimize costs with TeaCache, model prefetching, and format selection

---

## Limitations
- Video generation requires `network: 'fast'` — will not work on `'relaxed'`
- Result URLs expire after 24 hours — must download/cache locally
- WAN dimensions must be divisible by 16
- LTX frame count must follow `(n × 8) + 1` pattern
- Turbo/distilled models require low guidance (1.0–1.5) — higher values create artifacts
- Direct account registration requires a Cloudflare Turnstile token
- Audio vocals are most stable in English, Chinese, and Japanese
- `autoExecuteTools` is incompatible with streaming (`stream: true`)
- Maximum audio duration is 600 seconds (10 minutes)
- Context window limit: 128K tokens for Qwen 3.5, 32K for Qwen 3.0

---

## Usage
1. Install the SDK: `npm install @sogni-ai/sogni-client`
2. Initialize with your API key: `SogniClient.createInstance({ appId, apiKey, network })`
3. Create a project: `sogni.projects.create({ type, modelId, positivePrompt, ... })`
4. Listen for events: `project.on('progress', cb)` / `project.on('completed', cb)`
5. Await results: `const urls = await project.waitForCompletion()`
6. For chat: `sogni.projects.chatCompletion({ model, messages, ... })`
7. For streaming: `sogni.projects.chatCompletionStream({ stream: true, ... })`
8. Download results before 24h expiry

---

## Example
```json
{
  "input": {
    "type": "image",
    "modelId": "flux1-schnell-fp8",
    "positivePrompt": "A futuristic cityscape at sunset, neon lights, 8k",
    "negativePrompt": "blurry, distorted",
    "steps": 4,
    "guidance": 1.0,
    "outputFormat": "jpg"
  },
  "output": {
    "imageUrls": ["https://cdn.sogni.ai/results/abc123.jpg"],
    "status": "completed",
    "cost": "~1x base rate (1024x1024, 4 steps)"
  }
}
```

---

## Dependencies
- `@sogni-ai/sogni-client` — The unified Sogni SDK (npm package)
- Node.js v18.0.0 or higher
- Modern browser (Chrome, Edge, Safari, Firefox) for browser deployments
- Internet connectivity (WebSocket to Sogni Supernet gateway)
- Valid Sogni API key or account credentials
- $SPARK or $SOGNI token balance for inference

---

## Notes
- The SDK uses a persistent **WebSocket connection** (not REST) for real-time updates
- It implements a **singleton pattern** — only one instance per browser context
- **Multi-tab sync** is built-in via BroadcastChannel (Leader-Follower pattern)
- The SDK is **100% OpenAI-compatible** — drop-in replacement via `baseURL: 'https://api.sogni.ai/v1'`
- TeaCache optimization (`teacacheThreshold: 0.3`) can speed up WAN video by 30–40%
- All generated content is **encrypted on the worker device** before upload
- The SDK pre-validates parameters locally before sending to the network
- Decentralized architecture means worker failures are normal — implement retry strategies
- Developed by [Basit](https://basitresume.xyz) for the Sogni AI ecosystem
