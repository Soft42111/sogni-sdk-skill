# Tool Calling & Function Calling — Complete Reference

## The Tool Calling Loop

1. **User asks** a question (e.g., "Create an image of a cat")
2. **App sends message** with a `tools` array (function definitions)
3. **LLM returns** a `tool_calls` request instead of text content
4. **App executes** the tool locally
5. **App sends result** back to LLM as `role: 'tool'` message
6. **LLM provides** final natural language answer

---

## Defining Tools (JSON Schema)

```javascript
const tools = [
  {
    type: 'function',
    function: {
      name: 'get_account_details',
      description: 'Get the current user balance and wallet info from the Sogni Supernet',
      parameters: {
        type: 'object',
        properties: {},
        required: []
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'generate_image',
      description: 'Generates a cinematic image using the Sogni Supernet. Use this when the user asks for an image, picture, or visual.',
      parameters: {
        type: 'object',
        properties: {
          prompt: { type: 'string', description: 'Detailed image description' },
          style: { type: 'string', description: 'Visual style (e.g., cyberpunk, photorealistic)' },
          model: { type: 'string', enum: ['flux1-schnell-fp8', 'z_image_turbo_bf16', 'z_image_bf16'] },
          width: { type: 'number', description: 'Image width in pixels' },
          height: { type: 'number', description: 'Image height in pixels' }
        },
        required: ['prompt']
      }
    }
  }
];
```

---

## Sending a Tool-Enabled Request

```javascript
const response = await sogni.projects.chatCompletion({
  model: 'qwen3.5-35b-a3b-gguf-q4km',
  messages: [{ role: 'user', content: 'Do I have enough tokens for a video?' }],
  tools,
  tool_choice: 'auto'   // Let the model decide when to call tools
});
```

---

## Handling Tool Call Responses

```javascript
const message = response.choices[0].message;

if (message.tool_calls) {
  for (const toolCall of message.tool_calls) {
    const args = JSON.parse(toolCall.function.arguments);
    
    // Execute locally
    let result;
    if (toolCall.function.name === 'get_account_details') {
      const user = await sogni.account.me();
      result = JSON.stringify(user.balance);
    } else if (toolCall.function.name === 'generate_image') {
      const project = await sogni.projects.create({
        type: 'image',
        modelId: args.model || 'flux1-schnell-fp8',
        positivePrompt: args.prompt,
        steps: 4,
        guidance: 1.0
      });
      const urls = await project.waitForCompletion();
      result = JSON.stringify({ imageUrl: urls[0] });
    }

    // Feed result back to LLM
    messages.push(message);
    messages.push({
      role: 'tool',
      tool_call_id: toolCall.id,
      content: result
    });
  }

  // Get final natural language response
  const finalResponse = await sogni.projects.chatCompletion({
    model: 'qwen3.5-35b-a3b-gguf-q4km',
    messages,
    tools
  });
}
```

---

## Auto-Execute Mode

For simpler workflows, the SDK can handle the tool execution loop:

```javascript
const response = await sogni.projects.chatCompletion({
  messages,
  tools,
  autoExecuteTools: true   // SDK handles the loop automatically
});
```

> **LIMITATION**: `autoExecuteTools` is generally **incompatible with `stream: true`**. For streaming + tool calls, manage the loop manually.

---

## Sogni Platform Tools (Built-In)

Enable Sogni's pre-built creative tools with a single flag:

```javascript
const response = await sogni.projects.chatCompletion({
  messages: [{ role: 'user', content: 'Create a 5-second video of an astronaut in space' }],
  sogni_tools: true   // Enables generate_image, generate_video, generate_audio
});
```

The LLM will auto-detect creative intent and select the appropriate tool.

### Available Platform Tools
- **`generate_image`**: Creates images via Flux, SD, Z-Image
- **`generate_video`**: Orchestrates WAN or LTX video pipelines
- **`generate_audio`**: Triggers ACE-Step music engine

---

## Reasoning + Tools (Best Quality)

Combine **Thinking Mode** with tool calling for the best results:

```javascript
const response = await sogni.projects.chatCompletion({
  messages: [{ role: 'user', content: 'Create a dramatic sunset landscape image' }],
  tools: imageTools,
  think: true   // Model "thinks" through prompt engineering before tool call
});
```

**Flow**: User Prompt → LLM Thinking → Parameter Optimization → Tool Call → Sogni Generation

---

## Schema Best Practices

1. **Explicit descriptions**: Model only knows what a tool does from the `description`. Be hyper-specific
2. **Use `enum`**: If a parameter only accepts specific values, use enums to prevent hallucinated arguments
3. **Tool output loop**: Always send results back as `role: 'tool'` so the LLM can summarize for the user
4. **Manual for media**: Creative generation takes time — handle manually with progress UI, not auto-execute
