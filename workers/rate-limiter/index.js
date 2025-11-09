/**
 * Cloudflare Worker: Rate Limiter
 * Protect backend API from abuse with IP-based rate limiting
 */

const RATE_LIMIT = 100; // requests per window
const WINDOW_SECONDS = 60; // 1 minute window

/**
 * Main worker handler
 */
export default {
  async fetch(request, env) {
    // Get client IP
    const clientIP = request.headers.get('CF-Connecting-IP') || 
                     request.headers.get('X-Forwarded-For') || 
                     'unknown';

    // Rate limit key
    const rateLimitKey = `ratelimit:${clientIP}`;

    try {
      // Check current count
      let currentCount = 0;
      
      if (env.RATE_LIMIT_KV) {
        const countStr = await env.RATE_LIMIT_KV.get(rateLimitKey);
        currentCount = countStr ? parseInt(countStr) : 0;
      }

      // Check if rate limit exceeded
      if (currentCount >= RATE_LIMIT) {
        return new Response(JSON.stringify({
          error: 'Rate limit exceeded',
          message: `Maximum ${RATE_LIMIT} requests per ${WINDOW_SECONDS} seconds`,
          retry_after: WINDOW_SECONDS
        }), {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'Retry-After': String(WINDOW_SECONDS),
            'X-RateLimit-Limit': String(RATE_LIMIT),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': String(Date.now() + (WINDOW_SECONDS * 1000)),
          }
        });
      }

      // Increment counter
      if (env.RATE_LIMIT_KV) {
        const newCount = currentCount + 1;
        await env.RATE_LIMIT_KV.put(rateLimitKey, String(newCount), {
          expirationTtl: WINDOW_SECONDS
        });

        // Add rate limit headers to request
        const url = new URL(request.url);
        const backendURL = env.BACKEND_URL || 'http://localhost:8000';
        const targetURL = new URL(url.pathname + url.search, backendURL);

        // Forward request to backend
        const modifiedRequest = new Request(targetURL, {
          method: request.method,
          headers: request.headers,
          body: request.body,
        });

        const response = await fetch(modifiedRequest);

        // Clone response and add rate limit headers
        const newHeaders = new Headers(response.headers);
        newHeaders.set('X-RateLimit-Limit', String(RATE_LIMIT));
        newHeaders.set('X-RateLimit-Remaining', String(RATE_LIMIT - newCount));
        newHeaders.set('X-RateLimit-Reset', String(Date.now() + (WINDOW_SECONDS * 1000)));

        return new Response(response.body, {
          status: response.status,
          statusText: response.statusText,
          headers: newHeaders,
        });
      }

      // If KV not available, forward without rate limiting
      const url = new URL(request.url);
      const backendURL = env.BACKEND_URL || 'http://localhost:8000';
      const targetURL = new URL(url.pathname + url.search, backendURL);

      return fetch(new Request(targetURL, {
        method: request.method,
        headers: request.headers,
        body: request.body,
      }));

    } catch (error) {
      return new Response(JSON.stringify({
        error: 'Internal server error',
        message: error.message
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  }
};

