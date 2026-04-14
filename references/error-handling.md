# Error Handling & Resilience — Complete Reference

## Error Structure

Every Sogni SDK error includes a numerical `code`, `message`, and `traceId`:

```javascript
try {
  await project.waitForCompletion();
} catch (error) {
  console.log('Error Code:', error.code);
  console.log('Error Message:', error.message);
  console.log('Trace ID:', error.traceId);  // Include in support tickets
}
```

---

## Full Error Code Catalog

### Account & Balance Errors

| Code | Message | Resolution |
|---|---|---|
| `401` | Unauthorized | Re-initialize SDK with valid `apiKey` |
| `402` | Insufficient Credits | Prompt user to top up SPARK or SOGNI balance |
| `4053` | Free Spark Restricted | Model is premium — user must use paid SPARK balance |
| `4054` | Premium Spark Required | Model requires premium-tier tokens |

### Rate & Concurrency Limits

| Code | Message | Resolution |
|---|---|---|
| `429` | Too Many Requests | Supernet is rate-limiting your `appId`. Implement exponential backoff (30–60s) |
| `4005` | Concurrent Job Limit | Too many active jobs. Wait for one to finish before starting another |

### Network & Infrastructure

| Code | Message | Resolution |
|---|---|---|
| `500` | Supernet Node Error | A decentralized worker failed. Retry once on `fast` network |
| `503` | Network Unavailable | Supernet orchestrator is temporarily down. Check status.sogni.ai |

### Validation & Safety

| Code | Message | Resolution |
|---|---|---|
| `400` | Validation Failed | Check parameters (e.g., WAN dimensions must be divisible by 16) |
| `NSFW` | Content Filtered | Job completes but `resultUrl` is `null` — show safety message |

---

## NSFW Filtration Handling

Sogni implements strict safety protocols. When flagged:
- The SDK does **NOT** throw an error (prevents breaking loops)
- The `Project` signals `completed`
- `Job.resultUrl` will be `null` or empty string
- Display a safety message, not a broken image

```javascript
if (job.completed && !job.resultUrl) {
  showSafetyToast("Your result was filtered according to our safety guidelines.");
}
```

---

## Recommended Retry Strategy

Because Sogni is decentralized, a job failure often means a *specific worker* had an issue — not that the model is broken.

### Implementation

```javascript
async function robustGenerate(params, maxRetries = 3) {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const project = await sogni.projects.create(params);
      return await project.waitForCompletion();
    } catch (error) {
      if (error.code === 402) throw error; // Don't retry balance errors
      if (error.code === 401) throw error; // Don't retry auth errors
      
      if (attempt < maxRetries - 1) {
        const backoffMs = Math.pow(2, attempt) * 500;
        console.log(`Retrying in ${backoffMs}ms (attempt ${attempt + 1}/${maxRetries})`);
        await new Promise(r => setTimeout(r, backoffMs));
        
        // Switch to fast network on retry for better hardware
        if (params.network === 'relaxed') {
          params = { ...params, network: 'fast' };
        }
      }
    }
  }
  throw new Error('Max retries exceeded');
}
```

### Retry Logic Summary

1. **Catch error**: Detect code `500` or timeout
2. **Exponential backoff**: Wait `2^retryCount × 500ms`
3. **Switch network**: If first attempt was `relaxed`, retry on `fast`
4. **Max retries**: Stop after 3 attempts and notify user

---

## Circuit Breaker Pattern

For high-throughput applications, implement a circuit breaker:

```javascript
class SogniCircuitBreaker {
  constructor(failureThreshold = 5, resetTimeMs = 60000) {
    this.failures = 0;
    this.threshold = failureThreshold;
    this.resetTime = resetTimeMs;
    this.state = 'CLOSED'; // CLOSED = normal, OPEN = blocking, HALF_OPEN = testing
  }

  async execute(fn) {
    if (this.state === 'OPEN') {
      throw new Error('Circuit breaker is OPEN — Supernet may be down');
    }

    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  onSuccess() {
    this.failures = 0;
    this.state = 'CLOSED';
  }

  onFailure() {
    this.failures++;
    if (this.failures >= this.threshold) {
      this.state = 'OPEN';
      setTimeout(() => { this.state = 'HALF_OPEN'; }, this.resetTime);
    }
  }
}
```

---

## Support

For unrecognized errors, include your `traceId` in a support ticket:
- **GitHub**: [github.com/Sogni-AI/sogni-client/issues](https://github.com/Sogni-AI/sogni-client/issues)
- **Status**: [status.sogni.ai](https://status.sogni.ai)
