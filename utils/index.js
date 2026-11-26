import {
  fetchPublicJson,
  publicGatewayUrl
} from "../chunk-VJ7T6LPW.js";

// src/utils/amounts.ts
var AMOUNT_PATTERN = /^(-?)(\d+)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/;
function toRaw(amount, decimals) {
  const text = String(amount);
  const match = AMOUNT_PATTERN.exec(text);
  if (!match) {
    throw new TypeError(`toRaw: invalid amount string ${JSON.stringify(text)}`);
  }
  const [, sign, wholeDigits, fracDigits = "", expText] = match;
  const digits = wholeDigits + fracDigits;
  const pointPos = wholeDigits.length + (expText ? Number(expText) : 0);
  let normWhole;
  let normFrac;
  if (pointPos <= 0) {
    normWhole = "0";
    normFrac = "0".repeat(-pointPos) + digits;
  } else if (pointPos >= digits.length) {
    normWhole = digits + "0".repeat(pointPos - digits.length);
    normFrac = "";
  } else {
    normWhole = digits.slice(0, pointPos);
    normFrac = digits.slice(pointPos);
  }
  const truncatedFrac = normFrac.slice(0, decimals);
  const paddedFrac = truncatedFrac.padEnd(decimals, "0");
  const magnitude = BigInt(normWhole + paddedFrac);
  return sign === "-" ? -magnitude : magnitude;
}
function fromRaw(raw, decimals) {
  const value = typeof raw === "bigint" ? raw : BigInt(raw);
  const sign = value < 0n ? "-" : "";
  const magnitude = value < 0n ? -value : value;
  const divisor = 10n ** BigInt(decimals);
  const whole = magnitude / divisor;
  const remainder = magnitude % divisor;
  if (remainder === 0n) {
    return `${sign}${whole.toString()}`;
  }
  const fracDigits = remainder.toString().padStart(decimals, "0").replace(/0+$/, "");
  return `${sign}${whole.toString()}.${fracDigits}`;
}

// src/utils/rateLimit.ts
var RateLimitExceeded = class extends Error {
  constructor(message) {
    super(message);
    this.name = "RateLimitExceeded";
  }
};
var DEFAULT_MAX_KEYS = 1e4;
var SlidingWindowLimiter = class {
  maxRequestsValue;
  windowSecondsValue;
  maxKeysValue;
  now;
  buckets = /* @__PURE__ */ new Map();
  constructor(maxRequests, windowSeconds, maxKeys = DEFAULT_MAX_KEYS, now = () => performance.now() / 1e3) {
    if (maxRequests <= 0) {
      throw new Error("max_requests must be > 0");
    }
    if (windowSeconds <= 0) {
      throw new Error("window_seconds must be > 0");
    }
    if (maxKeys <= 0) {
      throw new Error("max_keys must be > 0");
    }
    this.maxRequestsValue = maxRequests;
    this.windowSecondsValue = windowSeconds;
    this.maxKeysValue = maxKeys;
    this.now = now;
  }
  get maxRequests() {
    return this.maxRequestsValue;
  }
  get windowSeconds() {
    return this.windowSecondsValue;
  }
  get maxKeys() {
    return this.maxKeysValue;
  }
  /** Record a hit for `key`, or throw {@link RateLimitExceeded} if its window is full. */
  check(key) {
    const now = this.now();
    let bucket = this.buckets.get(key);
    if (bucket !== void 0) {
      this.buckets.delete(key);
      this.buckets.set(key, bucket);
    } else {
      bucket = [];
      this.buckets.set(key, bucket);
      if (this.buckets.size > this.maxKeysValue) {
        const oldestKey = this.buckets.keys().next().value;
        if (oldestKey !== void 0) {
          this.buckets.delete(oldestKey);
        }
      }
    }
    const cutoff = now - this.windowSecondsValue;
    while (bucket.length > 0 && bucket[0] <= cutoff) {
      bucket.shift();
    }
    if (bucket.length >= this.maxRequestsValue) {
      throw new RateLimitExceeded("Too many requests");
    }
    bucket.push(now);
  }
};
export {
  RateLimitExceeded,
  SlidingWindowLimiter,
  fetchPublicJson,
  fromRaw,
  publicGatewayUrl,
  toRaw
};
