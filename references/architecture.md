# Architecture & Internals — Complete Reference

## The Three-Tier Hierarchy

### 1. Protocol Layer (Supernet)
The decentralized orchestrator managing job distribution, worker health, and result verification. Routes requests to the most suitable worker based on network speed selection.

### 2. SDK Layer (`@sogni-ai/sogni-client`)
Your primary interface — a sophisticated bridge handling:
- WebSocket state management (persistent, real-time)
- Reactive entities (Project/Job lifecycle)
- Authentication (API keys, wallet credentials)

### 3. Execution Layer (Workers)
The actual hardware performing inference:
- ⚡ **Fast Network**: NVIDIA GPUs (RTX 3090/4090, A100/H100) — high-res video, rapid synthesis
- 🍏 **Relaxed Network**: Apple Silicon (Macs) — cost-effective image generation

---

## WebSocket Lifecycle

The SDK maintains a **stateful WebSocket connection** (not REST). This provides real-time updates without polling.

### Connection Flow
1. **Handshake**: `SogniClient.createInstance()` connects to Supernet gateway
   - Capability negotiation (versioning, features)
   - Auto-auth via `apiKey` injection into connection headers
   - Session state restoration on reconnect
2. **Heartbeat**: Sub-5 second heartbeat keeps connection alive through firewalls/proxies
3. **Reconnect**: If heartbeat fails → logarithmic backoff circuit breaker

---

## Reactive Entities

### Project Lifecycle
```
create() → CREATED → PENDING → IN_PROGRESS → COMPLETED/FAILED
```

- **Creation**: `sogni.projects.create(params)` initializes the project
- **Validation**: SDK pre-validates parameters locally before network send
- **Orchestration**: Single Project can manage multiple Jobs (e.g., 4 images)

### Job Lifecycle
- `CREATED` — Registered, not yet assigned to worker
- `PENDING` — In the Supernet queue
- `IN_PROGRESS` — Worker accepted and computing inference
- `COMPLETED` — Results encrypted, uploaded, 24-hour URL generated
- `FAILED` — Error (NSFW filter, worker timeout, credit exhaustion)

### Event Bus (TypedEventEmitter)
| Event | Entity | Payload |
|---|---|---|
| `connected` | Client | WebSocket fully authenticated |
| `progress` | Project | Percentage 0–100 |
| `jobCompleted` | Project | Individual job finished |
| `completed` | Project | ALL jobs finished |
| `failed` | Project | Error details |

---

## Security & Encryption

1. **Worker Encryption**: Media encrypted on the worker device using session-specific key
2. **Secure Upload**: Encrypted blob sent to Sogni storage
3. **Timed Access**: Result URLs are transient (24 hours) — download/cache locally

---

## Multi-Tab Synchronization

The SDK handles multiple browser tabs using a **Leader-Follower** pattern:
- **Leader Tab**: Maintains the primary WebSocket connection
- **Follower Tabs**: Communicate via `BroadcastChannel` (Cross-Tab Sync)
- Reduces redundant traffic and token usage

### Rules
- Only initialize `SogniClient` once per user session
- Use a React Context Provider or Vue composable to share the instance
- The SDK handles leader election automatically

---

## COOP/COEP Headers (Performance)

For maximum performance (especially video), serve your app with:

```http
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

This enables **SharedArrayBuffer** support, which the SDK uses to optimize binary data handling from WebSocket chunks. Eliminates small "stutters" when receiving large binary payloads.

---

## Singleton Pattern

The SDK enforces browser-level singleton management:
- Only one active `SogniClient` instance per browser context
- Prevents duplicate WebSocket connections and race conditions
- Use `SogniClient.createInstance()` (not `new SogniClient()`)

---

## Auto-Reconnect Logic

When the WebSocket connection drops:
1. SDK detects via missed heartbeat
2. Initiates **logarithmic backoff**: delays increase logarithmically
3. Attempts session state restoration on each reconnect
4. After configurable threshold, opens the **circuit breaker** (stops retrying)
5. Fires `disconnected` event for your UI to display connectivity status
