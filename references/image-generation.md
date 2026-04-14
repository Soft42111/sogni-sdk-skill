# Image Generation — Complete Reference

## Model Landscape

| Model ID | Architecture | Best Use Case | Steps | Guidance |
|---|---|---|---|---|
| `flux1-schnell-fp8` | Flux | High-fidelity photorealism | 4–8 | 1.0–1.5 |
| `z_image_turbo_bf16` | Z-Image | Absolute speed, UI assets | 8–12 | 1.0–1.5 |
| `z_image_bf16` | Z-Image | High quality, creative | 20–30 | 7.0–9.0 |
| `qwen_image_edit_2511_fp8` | Qwen VLM | Multi-image merge / edit | 20–35 | 7.0–9.0 |
| `coreml-cyberrealistic_v70` | SD 1.5 | Fine-tuned photorealism | 20–40 | 7.0–9.0 |

> **CRITICAL**: Turbo/distilled models (`flux1-schnell`, `z_image_turbo`) MUST use `guidance: 1.0–1.5`. Higher values break the image. Standard models use `guidance: 7.0–9.0`.

> **CRITICAL**: Too many steps on a distilled/turbo model creates "deep fried" artifacts and wastes tokens.

---

## Basic Generation

```javascript
const project = await sogni.projects.create({
  type: 'image',
  modelId: 'flux1-schnell-fp8',
  positivePrompt: 'A futuristic skyscraper surrounded by neon foliage, hyper-detailed, 8k',
  negativePrompt: 'blurry, distorted, low quality, humans',
  stylePrompt: 'cyberpunk anime',       // Injected into prompt context
  numberOfMedia: 4,                      // Generate 4 images (2x2 grid)
  steps: 4,
  guidance: 1.0,
  outputFormat: 'jpg'                    // 'png' (lossless) or 'jpg' (optimized)
});

const imageUrls = await project.waitForCompletion();
```

---

## Size Presets & Custom Dimensions

### Built-in Presets (Model-Optimized)
- `square`: 512×512
- `square_hd`: 1024×1024 (Flux standard)
- `portrait_mobile`: 768×1344
- `landscape_widescreen`: 1344×768

### Custom Dimensions
```javascript
{
  sizePreset: 'custom',
  width: 1920,
  height: 1080
}
```

---

## ControlNet (Spatial Constraints)

ControlNet adds structural constraints to generation using reference images:

| Type | Input | Use Case |
|---|---|---|
| `canny` | Edge map | Maintaining precise structural outlines |
| `depth` | Depth map | Preserving 3D composition |
| `openpose` | Bone layout | Defining specific human pose |
| `scribble` | Rough sketch | Turning a doodle into a masterpiece |
| `instrp2p` | Context image | Editing ("make the person look older") |

### Implementation

```javascript
const project = await sogni.projects.create({
  type: 'image',
  modelId: 'coreml-cyberrealistic_v70_768',
  positivePrompt: 'A knight in glowing armor',
  controlNet: {
    name: 'openpose',
    image: myPoseBuffer,      // File, Blob, or Buffer
    strength: 0.85,           // 1.0 = full control, 0.0 = prompt only
    mode: 'balanced',         // 'prompt_priority' or 'cn_priority'
    guidanceStart: 0,         // Start applying at step 0
    guidanceEnd: 0.8          // Stop applying at 80% of steps
  }
});
```

---

## Image-to-Image (Variations & Restyling)

```javascript
{
  startingImage: sourceImageBuffer,
  startingImageStrength: 0.5
  // 0.1 = almost ignored (high variation)
  // 0.9 = barely changed (low variation)
}
```

---

## Qwen Image Edit (Multi-Image Merge)

The `qwen_image_edit_2511_fp8` model uses a VLM (Vision Language Model) to understand and modify images based on natural language instructions. It can merge multiple source images, apply contextual edits, and perform visual reasoning.

---

## Sampler Reference

| Sampler | Speed | Quality | Best For |
|---|---|---|---|
| Euler | Fast | Good | Quick iterations |
| DPM++ 2M Karras | Medium | Excellent | Production renders |
| DDIM | Fast | Good | Deterministic results |

---

## Parameter Cheatsheet

| Parameter | Type | Description |
|---|---|---|
| `type` | `'image'` | Required |
| `modelId` | string | Model identifier (see table) |
| `positivePrompt` | string | What to generate |
| `negativePrompt` | string | What to avoid |
| `stylePrompt` | string | Style injection |
| `numberOfMedia` | number | How many images (1–4) |
| `steps` | number | Inference steps (model-dependent) |
| `guidance` | number | CFG scale (prompt adherence) |
| `outputFormat` | `'jpg'` \| `'png'` | Output format |
| `sizePreset` | string | Dimension preset |
| `width` / `height` | number | Custom dimensions |
| `seed` | number | Reproducibility seed |
| `startingImage` | Buffer | Source for img2img |
| `startingImageStrength` | number | img2img influence (0.0–1.0) |
| `controlNet` | object | ControlNet configuration |
