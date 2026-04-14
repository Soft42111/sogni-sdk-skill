# Authentication & Account Setup

## Installation

```bash
npm install @sogni-ai/sogni-client
```

**Requirements**: Node.js v18+, modern browsers (Chrome, Edge, Safari, Firefox). TypeScript types are built-in.

---

## Authentication Strategies

### 1. API Key (Recommended for backends, CLI, agents)

```javascript
import { SogniClient } from '@sogni-ai/sogni-client';

const sogni = await SogniClient.createInstance({
  appId: 'my-unique-app-id',   // Use a UUID — unique per application
  apiKey: 'YOUR_SOGNI_API_KEY',
  network: 'fast'              // Default network tier
});
// Client is now connected and authenticated via WebSocket
```

### 2. Username & Password (For browser "Studio" apps)

```javascript
const sogni = await SogniClient.createInstance({ appId: 'my-app-id' });
await sogni.account.login('jane_doe', 'my_secure_password');
```

### 3. Direct Registration (Programmatic signup)

Requires a **Cloudflare Turnstile** token from your frontend widget:

```javascript
const sogni = await SogniClient.createInstance({ appId: 'my-app-id' });

const result = await sogni.account.register({
  username: 'new_explorer_2026',
  email: 'user@example.com',
  password: 'secure_password_123',
  turnstileToken: 'XXXX.YYYY.ZZZZ' // From Turnstile widget
});

console.log('Account Created:', result.username);
console.log('Base Wallet Address:', result.walletAddress);
// User is now registered AND automatically logged in
```

**Error codes**: `409` = username/email exists. `400` = invalid Turnstile token or weak password.

---

## The Dual-Token Economy

### $SPARK Tokens (Mainstream)
- Purchased via credit card / Apple Pay
- Used for all standard rendering and chat tasks
- Predictable pricing, no crypto exposure

### $SOGNI Tokens (Native Utility)
- ERC-20 on Base L2 blockchain
- Earned by providing GPU power or purchased on DEXs
- Used for decentralized governance and ecosystem rewards

### Checking Balances

```javascript
const user = await sogni.account.me();
console.log('Spark:', user.balance.spark);
console.log('SOGNI:', user.balance.sogni);
```

---

## Network Selection

| Feature | `'fast'` | `'relaxed'` |
|---|---|---|
| Hardware | NVIDIA GPUs (RTX 3090/4090, A100/H100) | Apple Silicon (Macs) |
| Speed | Instant / High perf | Deferred / Cost-efficient |
| Cost | Premium | Economical |
| Video | ✅ Required | ❌ Unsupported |
| Image | ✅ | ✅ |
| LLM | ✅ | ✅ |

> Always use `network: 'fast'` for video generation or Turbo models. Can be overridden per-project.

---

## Security Checklist

1. Keep API keys in `.env` files — never commit to repos
2. Use a unique `appId` per application (Supernet uses it for rate limits)
3. Every Sogni account is tied to a **Base Wallet** — treat credentials like a hardware wallet seed
4. Result URLs are transient (24h) — download/cache locally for permanent storage
