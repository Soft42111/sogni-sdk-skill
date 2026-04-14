/**
 * Sogni SDK — Chat & Tool Calling Examples
 * 
 * Demonstrates all LLM patterns:
 * - Basic chat completion
 * - Streaming response
 * - Thinking mode (Chain-of-Thought)
 * - Multi-turn conversation
 * - Tool calling (function calling)
 * - Creative Assistant (LLM → Image generation)
 * - OpenAI drop-in compatibility
 * 
 * Usage: node scripts/examples/chat-examples.mjs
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
// Example 1: Basic Chat Completion
// ─────────────────────────────────────────────
async function basicChat() {
  console.log('🧠 Example 1: Basic Chat Completion');
  
  const response = await sogni.projects.chatCompletion({
    model: 'qwen3.5-35b-a3b-gguf-q4km',
    messages: [
      { role: 'system', content: 'You are a creative director for a visual effects studio.' },
      { role: 'user', content: 'Suggest 3 cinematic scenes for a cyberpunk film set in 2077.' }
    ],
    max_tokens: 2048,
    temperature: 0.7,
    top_p: 0.95
  });

  console.log(`  📝 Response:\n  ${response.choices[0].message.content.substring(0, 300)}...\n`);
  return response;
}

// ─────────────────────────────────────────────
// Example 2: Streaming Response
// ─────────────────────────────────────────────
async function streamingChat() {
  console.log('⚡ Example 2: Streaming Response');
  console.log('  📝 Output: ');
  
  const stream = await sogni.projects.chatCompletionStream({
    model: 'qwen3.5-35b-a3b-gguf-q4km',
    messages: [
      { role: 'user', content: 'Write a haiku about decentralized AI.' }
    ],
    stream: true,
    max_tokens: 256
  });

  let fullResponse = '';
  for await (const chunk of stream) {
    const delta = chunk.choices[0].delta.content || '';
    process.stdout.write(delta);
    fullResponse += delta;
  }
  console.log('\n');
  return fullResponse;
}

// ─────────────────────────────────────────────
// Example 3: Thinking Mode (CoT Reasoning)
// ─────────────────────────────────────────────
async function thinkingMode() {
  console.log('💭 Example 3: Thinking Mode (Chain-of-Thought)');
  
  const response = await sogni.projects.chatCompletion({
    model: 'qwen3.5-35b-a3b-gguf-q4km',
    messages: [
      { role: 'user', content: 'What is the optimal set of parameters to generate a cinematic sunset video using the Sogni SDK? Consider model selection, steps, FPS, TeaCache, and dimensions.' }
    ],
    think: true,             // Enable reasoning — output includes <think>...</think> tags
    max_tokens: 4096,
    temperature: 0.5
  });

  const content = response.choices[0].message.content;
  console.log(`  📝 Response (${content.length} chars):\n  ${content.substring(0, 500)}...\n`);
  return response;
}

// ─────────────────────────────────────────────
// Example 4: Multi-Turn Conversation
// ─────────────────────────────────────────────
async function multiTurn() {
  console.log('🔄 Example 4: Multi-Turn Conversation');
  
  const messages = [
    { role: 'system', content: 'You are an AI assistant that helps with the Sogni SDK.' },
    { role: 'user', content: 'What models are available for image generation?' }
  ];

  // Turn 1
  const turn1 = await sogni.projects.chatCompletion({
    model: 'qwen3.5-35b-a3b-gguf-q4km',
    messages,
    max_tokens: 1024
  });
  console.log(`  Turn 1: ${turn1.choices[0].message.content.substring(0, 150)}...`);
  messages.push(turn1.choices[0].message);

  // Turn 2 — follow-up question
  messages.push({ role: 'user', content: 'Which one is the fastest?' });
  const turn2 = await sogni.projects.chatCompletion({
    model: 'qwen3.5-35b-a3b-gguf-q4km',
    messages,
    max_tokens: 1024
  });
  console.log(`  Turn 2: ${turn2.choices[0].message.content.substring(0, 150)}...\n`);
  return turn2;
}

// ─────────────────────────────────────────────
// Example 5: Tool Calling (Function Calling)
// ─────────────────────────────────────────────
async function toolCalling() {
  console.log('🔧 Example 5: Tool Calling (Function Calling)');
  
  const tools = [
    {
      type: 'function',
      function: {
        name: 'get_account_balance',
        description: 'Get the current SPARK and SOGNI token balance for the account',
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
        description: 'Generate a high-quality image using the Sogni Supernet. Use when user asks for a picture, image, or visual.',
        parameters: {
          type: 'object',
          properties: {
            prompt: { type: 'string', description: 'Detailed image description' },
            style: { type: 'string', description: 'Art style (e.g., cyberpunk, photorealistic, anime)' },
            model: { 
              type: 'string', 
              enum: ['flux1-schnell-fp8', 'z_image_turbo_bf16', 'z_image_bf16'],
              description: 'Image model to use'
            }
          },
          required: ['prompt']
        }
      }
    }
  ];

  const messages = [
    { role: 'user', content: 'What is my current balance? And can you create an image of a dragon?' }
  ];

  const response = await sogni.projects.chatCompletion({
    model: 'qwen3.5-35b-a3b-gguf-q4km',
    messages,
    tools,
    tool_choice: 'auto'
  });

  const message = response.choices[0].message;
  
  if (message.tool_calls) {
    console.log(`  🔧 LLM requested ${message.tool_calls.length} tool call(s):`);
    
    for (const call of message.tool_calls) {
      const args = JSON.parse(call.function.arguments);
      console.log(`    → ${call.function.name}(${JSON.stringify(args)})`);
      
      // Execute locally
      let result;
      if (call.function.name === 'get_account_balance') {
        const user = await sogni.account.me();
        result = JSON.stringify({ spark: user.balance?.spark, sogni: user.balance?.sogni });
      } else if (call.function.name === 'generate_image') {
        // For demo, we'll just acknowledge — in production you'd call sogni.projects.create()
        result = JSON.stringify({ status: 'queued', prompt: args.prompt });
      }
      console.log(`    ← Result: ${result}`);

      // Feed result back
      messages.push(message);
      messages.push({ role: 'tool', tool_call_id: call.id, content: result });
    }

    // Get final natural language response
    const finalResponse = await sogni.projects.chatCompletion({
      model: 'qwen3.5-35b-a3b-gguf-q4km',
      messages,
      tools
    });
    console.log(`  📝 Final: ${finalResponse.choices[0].message.content.substring(0, 200)}...\n`);
  } else {
    console.log(`  📝 Direct response (no tool calls): ${message.content.substring(0, 200)}...\n`);
  }
}

// ─────────────────────────────────────────────
// Run all examples
// ─────────────────────────────────────────────
try {
  await basicChat();
  await streamingChat();
  await thinkingMode();
  await multiTurn();
  await toolCalling();
  console.log('🏁 All chat examples complete!');
} catch (error) {
  console.error(`\n❌ Error: [${error.code}] ${error.message}`);
  if (error.code === 401) console.log('   → Check your SOGNI_API_KEY');
}
