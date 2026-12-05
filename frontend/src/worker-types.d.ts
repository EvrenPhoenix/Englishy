// The own-key runner (lib/own-key-runner.ts) runs the Worker's AI route code in the browser. worker/env.ts names two
// Cloudflare Workers types for bindings the browser never has; here they are opaque so the frontend type check passes.
type DurableObjectId = { readonly __durableObjectId: never };
type Fetcher = { fetch(input: RequestInfo, init?: RequestInit): Promise<Response> };
