# LLM Chat Completion — Complete Reference

## Models

| Model ID | Base | Context Window | Best For |
|---|---|---|---|
| `qwen3.5-35b-a3b-gguf-q4km` | Qwen 3.5 | **128K tokens** | Deep reasoning, long-form content |
| `qwen3-30b-a3b-gptq-int4` | Qwen 3.0 | 32K tokens | Fast chat, prompt engineering |

---

## Standard Chat Completion

```javascript
const response = await sogni.projects.chatCompletion({
  model: 'qwen3.5-35b-a3b-gguf-q4km',
  messages: [
    { role: 'system', content: 'You are a creative director.' },
    { role: 'user', content: 'Suggest 5 cinematic scenes for a cyberpunk film.' }
  ],
  max_tokens: 4096,
  temperature: 0.7,
  top_p: 0.95
});

console.log(response.choices[0].message.content);
```

---

## Streaming (Token-by-Token)

```javascript
const stream = await sogni.projects.chatCompletionStream({
  model: 'qwen3.5-35b-a3b-gguf-q4km',
  messages: [{ role: 'user', content: 'Tell me a long story.' }],
  stream: true
});

for await (const chunk of stream) {
  const delta = chunk.choices[0].delta.content || '';
  process.stdout.write(delta);
}
```

> Always use `stream: true` for user-facing chat apps. Sogni's decentralized architecture is optimized for real-time token delivery.

---

## Thinking Mode (Chain-of-Thought Reasoning)

Enable the model to output its internal reasoning before the final answer:

```javascript
const response = await sogni.projects.chatCompletion({
  model: 'qwen3.5-35b-a3b-gguf-q4km',
  messages: [...],
  think: true
});
```

- Thinking content is wrapped in `<think>...</think>` tags
- Use for complex tasks: prompt engineering, code generation, multi-step planning
- The model "plans" its output before committing

---

## Multi-Turn Conversations

Maintain context by appending assistant responses back into the messages array:

```javascript
const messages = [
  { role: 'system', content: 'You are an AI assistant.' },
  { role: 'user', content: 'Who won the world series in 2024?' }
];

// Round 1
const turn1 = await sogni.projects.chatCompletion({
  model: 'qwen3.5-35b-a3b-gguf-q4km',
  messages,
  max_tokens: 1024
});
messages.push(turn1.choices[0].message);

// Round 2
messages.push({ role: 'user', content: 'Who was the MVP?' });
const turn2 = await sogni.projects.chatCompletion({
  model: 'qwen3.5-35b-a3b-gguf-q4km',
  messages,
  max_tokens: 1024
});
```

---

## Context Window Management

- **Input tokens** = system prompt + history + current user prompt
- **Output tokens** = controlled by `max_tokens`
- If combined total exceeds model limit (128K for Qwen 3.5), you get `finish_reason: 'length'`
- **Strategy**: Implement sliding-window truncation for long conversations — keep system prompt, last N turns

---

## OpenAI Drop-In Compatibility

Use the standard `openai` npm package pointed at Sogni:

```javascript
import OpenAI from 'openai';

const client = new OpenAI({
  apiKey: 'YOUR_SOGNI_API_KEY',
  baseURL: 'https://api.sogni.ai/v1'
});

const chatCompletion = await client.chat.completions.create({
  messages: [{ role: 'user', content: 'Hello Sogni!' }],
  model: 'qwen3.5-35b-a3b-gguf-q4km'
});
```

This works with existing **LangChain**, **LlamaIndex**, and **Vercel AI SDK** codebases.

---

## Sogni Advantages over Standard OpenAI API

1. **Decentralized identity**: Auth via Sogni App ID + Base Wallet (not centralized corp key)
2. **Multi-model concurrency**: Thousands of workers = hundreds of simultaneous completions without restrictive rate limits
3. **Native thinking mode**: First-class Chain-of-Thought reasoning support
4. **Cost efficiency**: Decentralized marketplace pricing

---

## Parameter Reference

| Parameter | Type | Default | Description |
|---|---|---|---|
| `model` | string | — | Model ID (required) |
| `messages` | array | — | Conversation history (required) |
| `max_tokens` | number | — | Maximum output tokens |
| `temperature` | number | 1.0 | Randomness (0.0–2.0) |
| `top_p` | number | 1.0 | Nucleus sampling |
| `stream` | boolean | false | Enable streaming |
| `think` | boolean | false | Enable thinking/reasoning mode |
| `stop` | string[] | — | Stop sequences |
| `presence_penalty` | number | 0 | Repetition control |
| `tools` | array | — | Tool/function definitions |
| `tool_choice` | string | — | `'auto'`, `'none'`, or specific tool |
