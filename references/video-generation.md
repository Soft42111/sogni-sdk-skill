# Video Generation — Complete Reference

## Two Video Families

### WAN 2.2 — High-Motion, Interpolated
- Generates at **16 FPS internally**, then post-render interpolation to target FPS
- 5 specialized workflows: t2v, i2v, s2v, animate-move, animate-replace
- Dimensions **must be divisible by 16**
- Frame count = `(Duration × 16) + 1` (FPS setting does NOT affect internal frame count)

### LTX-2.3 — Precise Temporal, No Interpolation
- Generates **actual unique frames** at requested FPS (no fake frames)
- Frame count must follow `(n × 8) + 1` pattern: 1, 9, 17, 25, ..., 81, 121, etc.
- SDK auto-snaps duration/fps to nearest valid frame count
- Supports first-frame AND last-frame keyframe control

---

## WAN 2.2 Models

| Model | Tier | Steps | Notes |
|---|---|---|---|
| `wan_v2.2-14b-fp8_t2v_lightx2v` | Speed | 4–8 | Fast inference, consistent motion |
| `wan_v2.2-14b-fp8_t2v` | Quality | 20–50 | Maximum detail, cinematic finals |
| `wan_v2.2-14b-fp8_i2v` | Quality | 20–50 | Image-to-Video |
| `wan_v2.2-14b-fp8_i2v_lightx2v` | Speed | 4–8 | Fast image animation |

---

## WAN Workflows

### 1. Text-to-Video (t2v)
```javascript
const project = await sogni.projects.create({
  type: 'video',
  modelId: 'wan_v2.2-14b-fp8_t2v_lightx2v',
  positivePrompt: 'A roaring ocean wave in slow motion, 4k cinematic',
  negativePrompt: 'shaking, flickering, morphing',
  duration: 5,
  fps: 32,       // Smoothed to 32fps via interpolation
  width: 768,    // Must be divisible by 16
  height: 512
});
```

### 2. Image-to-Video (i2v)
```javascript
{
  type: 'video',
  modelId: 'wan_v2.2-14b-fp8_i2v',
  referenceImage: imageBuffer,     // REQUIRED
  positivePrompt: 'Gentle wind blowing through hair',
  duration: 5,
  fps: 16
}
```
**Tip**: High-contrast images with clear focal points yield the most dramatic motion.

### 3. Sound-to-Video (s2v)
```javascript
{
  type: 'video',
  modelId: 'wan_v2.2-14b-fp8_s2v',
  referenceImage: faceBuffer,     // Subject's face/body
  referenceAudio: audioBuffer,    // Guide audio track
  positivePrompt: 'Person singing passionately',
  duration: 5
}
```
**Use case**: Lip syncing and reactive character animation.

### 4. Animate-Move (Motion Transfer)
```javascript
{
  type: 'video',
  referenceImage: newSubject,       // The new subject
  referenceVideo: motionSource,     // Source of motion
  positivePrompt: 'A dancer performing ballet'
}
```
Extracts the motion envelope from the reference video and applies it to the static subject.

### 5. Animate-Replace (Subject Swap)
Replaces a character in a scene while keeping the camera path and background identical.

---

## WAN Advanced Hyperparameters

| Parameter | Range | Default | Effect |
|---|---|---|---|
| `shift` | 1.0–8.0 | ~5.0 | Motion intensity / fluidity. Higher = more explosive movement but risk of structural warping |
| `teacacheThreshold` | 0.0–1.0 | 0.0 | Skips redundant frame computations. **Set to 0.3 for 30–40% speed boost** with near-zero quality loss |

---

## LTX-2.3 Models

| Model | Tier | Steps | Use Case |
|---|---|---|---|
| `ltx23-22b-fp8_t2v_dev` | Developer | 20–50 | Maximum precision, stability |
| `ltx23-22b-fp8_t2v_distilled` | Distilled | 8 | Rapid generation |
| `ltx23-22b-fp8_i2v_dev` | Developer | 20–50 | Image-to-video, high quality |
| `ltx23-22b-fp8_i2v_distilled` | Distilled | 8 | Image-to-video, fast |

---

## LTX Keyframe Control

LTX-2.3 supports **first-frame** and **last-frame** keyframes for perfect loops or scene transitions:

```javascript
const project = await sogni.projects.create({
  type: 'video',
  modelId: 'ltx23-22b-fp8_i2v_dev',
  referenceImage: startBuffer,       // Frame 0
  referenceImageEnd: endBuffer,      // Frame N
  firstFrameStrength: 0.6,           // Adherence to start image
  lastFrameStrength: 0.6,            // Adherence to end image
  duration: 5,
  fps: 24
});
```

**Strength calibration**:
- Higher (0.9): Subtle ambient movement (wind, breathing)
- Lower (0.4): Creative freedom to morph between states

---

## LTX Video-to-Video + ControlNet (LTX-2 only)

```javascript
const project = await sogni.projects.create({
  type: 'video',
  modelId: 'ltx2-19b-fp8_v2v_distilled',
  referenceVideo: sourceVideoBuffer,
  controlNet: {
    name: 'depth',        // 'canny', 'depth', or 'pose'
    strength: 0.65
  }
});
```

---

## Video Dimension Presets

- `landscape_720p`: 1280×720
- `landscape_standard`: 1024×576
- `square_standard`: 768×768

---

## Best Practices

1. **WAN**: Start with `lightx2v` for iteration, switch to full quality model for final export
2. **WAN negatives**: Use temporal-specific negatives: `shaking, flickering, morphing`
3. **LTX**: Use standard video presets rather than custom dimensions
4. **TeaCache**: Always set `teacacheThreshold: 0.3` for WAN unless pixel-perfect quality is needed
5. **Network**: Video REQUIRES `network: 'fast'` — will fail on `'relaxed'`
