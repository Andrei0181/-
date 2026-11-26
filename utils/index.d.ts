/**
 * Token amount conversion between human-readable and raw on-chain units.
 *
 * The SDK's protocol clients work in raw integer units (wei-style, `10**decimals`).
 * These helpers convert at the boundary where humans (or configs) speak decimal
 * amounts. `bigint`-based on purpose — `number` arithmetic corrupts 18-decimal
 * amounts the moment a fraction is involved (`1.1 * 10**18` is already wrong
 * in floating point). Parsing the decimal string directly and doing the
 * scaling with `bigint` math keeps the conversion exact, matching Python's
 * `Decimal`-based implementation.
 */
/**
 * Convert a human-readable amount (e.g. `"1.5"`) to raw on-chain units.
 *
 * Excess fractional digits beyond `decimals` are truncated (not rounded),
 * matching Python's `int()` truncation semantics.
 *
 * Accepts scientific notation (`"1e-7"`, `"2.5e3"`), matching Python's
 * `Decimal(str(amount))` — `String(1e-7) === "1e-7"` and
 * `String(1e21) === "1e+21"`, so number inputs can surface exponential
 * form even though the caller never wrote one. The exponent is folded in
 * by shifting the decimal point with pure string/bigint arithmetic; no
 * floating-point math is involved anywhere in this function.
 */
declare function toRaw(amount: string | number | bigint, decimals: number): bigint;
/**
 * Convert raw on-chain units to a human-readable decimal string.
 *
 * Always plain decimal notation (never scientific), with trailing
 * fractional zeros trimmed and a bare `"0"` for zero.
 */
declare function fromRaw(raw: bigint | number, decimals: number): string;

/**
 * SSRF-guarded fetch + JSON-parse of an `http(s)://` agent URI.
 *
 * Resolves the hostname, rejects blocked hostnames/IP ranges, then issues
 * the request against the resolved IP (not the hostname) to close the
 * DNS-rebinding window between check and use. Any failure returns `null`.
 */
declare function fetchPublicJson(agentUri: string, opts?: {
    maxBytes?: number;
    timeoutMs?: number;
}): Promise<Record<string, unknown> | null>;
declare function publicGatewayUrl(url: string, gateway: string): string;

/**
 * In-memory sliding-window rate limiter for public agent endpoints.
 *
 * A public `/negotiate`-style endpoint signs negotiation hashes with the
 * provider's wallet on every accepted request. Without throttling, any caller
 * can drive arbitrary signing work and accumulate signed quotes; this limiter
 * caps the per-IP rate to bound that abuse without breaking marketplace
 * discovery.
 *
 * The limiter is transport-agnostic: it throws {@link RateLimitExceeded},
 * and the serving layer (HTTP route, MCP tool, A2A handler, ...) converts
 * that into its own protocol's rejection (e.g. HTTP 429).
 *
 * Trade-offs (intentional, single-replica scope):
 * - In-memory state: counters are not shared across replicas. Multi-replica
 *   deployments effectively get N x the per-replica limit; that is acceptable
 *   while horizontal scaling itself raises the cost of an attack.
 * - Memory growth is hard-capped by `maxKeys`; least-recently-used keys
 *   are evicted once the cap is exceeded. This prevents an IPv6 address-cycling
 *   attack from growing the limiter's memory without bound.
 */
/** Injectable limiter contract for process-local or shared backends. */
interface RateLimiter {
    /** Record a hit for `key`, or throw {@link RateLimitExceeded}. */
    check(key: string): void | Promise<void>;
}
/**
 * Thrown by {@link SlidingWindowLimiter.check} when a key's window is full.
 *
 * Transport-agnostic on purpose — the serving layer maps it to its own
 * rejection (HTTP 429, MCP error, ...). Deliberately NOT a {@link
 * BNBAgentError}: this is a generic utility error outside the SDK's
 * protocol error hierarchy.
 */
declare class RateLimitExceeded extends Error {
    constructor(message?: string);
}
/**
 * Per-key sliding-window rate limiter with LRU key eviction.
 *
 * Allows up to `maxRequests` events per `windowSeconds` for any given key.
 * Throws {@link RateLimitExceeded} once the budget is exhausted. The number
 * of tracked keys is hard-capped at `maxKeys`; once exceeded, the
 * least-recently-used key is evicted to reclaim memory.
 */
declare class SlidingWindowLimiter implements RateLimiter {
    private readonly maxRequestsValue;
    private readonly windowSecondsValue;
    private readonly maxKeysValue;
    private readonly now;
    private readonly buckets;
    constructor(maxRequests: number, windowSeconds: number, maxKeys?: number, now?: () => number);
    get maxRequests(): number;
    get windowSeconds(): number;
    get maxKeys(): number;
    /** Record a hit for `key`, or throw {@link RateLimitExceeded} if its window is full. */
    check(key: string): void;
}

export { RateLimitExceeded, type RateLimiter, SlidingWindowLimiter, fetchPublicJson, fromRaw, publicGatewayUrl, toRaw };
