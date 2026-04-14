# Audio/Music Generation — Complete Reference

## Model Selection

| Model ID | Profile | Best For |
|---|---|---|
| `ace_step_1.5_turbo` | Turbo | Fast generation; upbeat instrumentals, high-energy tracks |
| `ace_step_1.5_sft` | SFT (Finetuned) | Superior lyrics adherence, vocal stability; ballads, folk, complex narratives |

---

## Basic Audio Generation

```javascript
const project = await sogni.projects.create({
  type: 'audio',
  modelId: 'ace_step_1.5_turbo',
  positivePrompt: 'A high-energy synthwave track with 80s drum machines and soaring leads',
  duration: 60,            // 10–600 seconds (10 minutes max)
  bpm: 120,                // 30–300 BPM
  keyscale: 'C# major',
  timesignature: '4',      // 4/4 time
  steps: 8                 // 4–16 range
});

const audioUrls = await project.waitForCompletion();
```

---

## Lyrics & Vocals

```javascript
{
  lyrics: `[Verse 1]\nNeon lights reflect the rain\nEchoes of a digital pain\n\n[Chorus]\nLost in the Supernet\nA rhythm we won't forget`,
  language: 'en'
}
```

### Lyrics Guidelines
- **Use structure tags**: `[Verse 1]`, `[Chorus]`, `[Bridge]`, `[Outro]`
- **Language**: Specify ISO two-letter code. Supports 50+ languages
- **Length**: Lyrics must fit within requested `duration`. A 30s track cannot accommodate 10 verses
- **Best vocal languages**: English (`en`), Chinese (`zh`), Japanese (`ja`)

---

## Advanced Composition Controls

| Parameter | Range | Default | Effect |
|---|---|---|---|
| `composerMode` | boolean | `true` | Runs secondary AI pass to optimize arrangement and mastering |
| `creativity` | 0.0–2.0 | 0.85 | Melody unpredictability. 0.4 = conservative. 1.5 = experimental |
| `promptStrength` | 0.0–10.0 | 2.0 | How strictly AI adheres to prompt. Increase to 3.5 for detailed prompts |

---

## Output Formats

| Format | Use Case |
|---|---|
| `mp3` | Web streaming, quick previews (default) |
| `wav` | Uncompressed, post-production / DAW integration |
| `flac` | Lossless compression |

---

## Multi-Take Generation

Generate multiple variations simultaneously for subjective selection:

```javascript
const project = await sogni.projects.create({
  // ...params
  numberOfMedia: 3    // 3 unique versions of the same prompt
});
```

---

## Known Constraints

1. Vocals are most stable in English, Chinese, and Japanese
2. Long tracks (5+ min) consume significant SPARK tokens and take several minutes
3. Lyrics must be proportional to duration
4. Audio generation requires the `fast` network for best results

---

## Parameter Cheatsheet

| Parameter | Type | Required | Description |
|---|---|---|---|
| `type` | `'audio'` | ✅ | Fixed |
| `modelId` | string | ✅ | `ace_step_1.5_turbo` or `ace_step_1.5_sft` |
| `positivePrompt` | string | ✅ | Musical style / instrument description |
| `duration` | number | ✅ | Length in seconds (10–600) |
| `bpm` | number | ✅ | Beats per minute (30–300) |
| `keyscale` | string | ✅ | Musical key (e.g., `'C# major'`, `'A minor'`) |
| `timesignature` | string | ✅ | Time signature (e.g., `'4'` for 4/4) |
| `steps` | number | ✅ | Inference steps (4–16) |
| `lyrics` | string | ❌ | Lyrical content with structure tags |
| `language` | string | ❌ | ISO language code (required if lyrics provided) |
| `outputFormat` | string | ❌ | `'mp3'`, `'wav'`, or `'flac'` |
| `numberOfMedia` | number | ❌ | Number of parallel variations |
| `composerMode` | boolean | ❌ | Enable arrangement optimization |
| `creativity` | number | ❌ | Temperature for melody generation |
| `promptStrength` | number | ❌ | Prompt adherence strength |
| `seed` | number | ❌ | Reproducibility seed |
