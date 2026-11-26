"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/erc8004/index.ts
var erc8004_exports = {};
__export(erc8004_exports, {
  AgentEndpoint: () => AgentEndpoint,
  AgentURIGenerator: () => AgentURIGenerator,
  BUILT_WITH_KEY: () => BUILT_WITH_KEY,
  ContractInterface: () => ContractInterface,
  ERC8004Agent: () => ERC8004Agent,
  ERC8004_ENV_PREFIX: () => ERC8004_ENV_PREFIX,
  getBuiltWithValue: () => getBuiltWithValue,
  getErc8004Config: () => getErc8004Config
});
module.exports = __toCommonJS(erc8004_exports);

// src/erc8004/agent.ts
var import_viem9 = require("viem");

// src/constants.ts
var SCAN_API_URL = "https://www.8004scan.io/api/v1";

// src/core/paymaster.ts
var import_viem2 = require("viem");

// src/errors.ts
var BNBAgentError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "BNBAgentError";
  }
};
var TransactionPendingError = class extends BNBAgentError {
  constructor(txHash, timeoutSeconds, message) {
    super(
      message || `Transaction ${txHash} not confirmed within ${timeoutSeconds}s; reconcile this hash before any rebroadcast.`
    );
    this.txHash = txHash;
    this.timeoutSeconds = timeoutSeconds;
    this.name = "TransactionPendingError";
  }
  txHash;
  timeoutSeconds;
  /**
   * Where in the relay-observability state machine this timeout sits:
   * `"public_tx_pending"` (default — wait, do not re-send the nonce) or
   * `"receipt_timeout_but_tx_visible"` (a relay hash the RPC has seen but
   * that never mined within the timeout — likely stuck in the mempool;
   * escalate rather than retry).
   */
  relayStatus = "public_tx_pending";
};
var RelaySubmissionUnverifiedError = class extends BNBAgentError {
  constructor(txHash, timeoutSeconds, message) {
    super(
      message || `Relay returned transaction ${txHash}, but the chain RPC never observed it within ${timeoutSeconds}s. This matches a known MegaFuel relay failure mode (a hash is returned but the tx is never broadcast, seen most often on testnet). To bypass sponsorship and self-pay gas, set BNBAGENT_USE_PAYMASTER=0 or pass resolveNetwork a NetworkConfig with usePaymaster: false.`
    );
    this.txHash = txHash;
    this.timeoutSeconds = timeoutSeconds;
    this.name = "RelaySubmissionUnverifiedError";
  }
  txHash;
  timeoutSeconds;
  relayStatus = "relay_submission_unverified";
  /**
   * Verdict of the multi-RPC secondary confirmation that ran before this
   * error was acted on: `"confirmed-unseen"` (fallback RPCs corroborate),
   * `"inconclusive"` (the quorum was unavailable or conflicting), or
   * `"not-checked"`.
   * Assigned by the executor after the error is raised by the receipt wait.
   */
  secondaryRpcResult = "not-checked";
};
var RelayRejectedError = class extends BNBAgentError {
  constructor(reason, definite, options) {
    super(
      definite ? `Relay rejected the sponsored transaction: ${reason}. No nonce was consumed; the transaction can be safely retried or self-paid.` : `Relay submission failed before acknowledgment: ${reason}. It is unknown whether the relay accepted the transaction \u2014 do not blindly resubmit; verify wallet nonce state first.`
    );
    this.reason = reason;
    this.definite = definite;
    this.name = "RelayRejectedError";
    this.rpcErrorCode = options?.rpcErrorCode;
    if (options?.cause !== void 0) {
      this.cause = options.cause;
    }
  }
  reason;
  definite;
  relayStatus = "relay_rejected";
  rpcErrorCode;
};
var ERC8004PartialRegistrationError = class extends BNBAgentError {
  constructor(agentId, agentUri, cause, txHash = null, retryable = true) {
    let msg = `agent registered (agent_id=${agentId}) but agent_uri/registrations completion failed: ${cause}.`;
    msg += retryable ? " Retry setAgentURI / `bag erc8004 update-endpoint`." : " Reconcile the relay transaction before retrying setAgentURI / `bag erc8004 update-endpoint`.";
    if (txHash) {
      msg += ` pending tx_hash=${txHash}`;
    }
    super(msg);
    this.agentId = agentId;
    this.agentUri = agentUri;
    this.cause = cause;
    this.txHash = txHash;
    this.retryable = retryable;
    this.name = "ERC8004PartialRegistrationError";
  }
  agentId;
  agentUri;
  cause;
  txHash;
  retryable;
};

// src/core/rpcError.ts
var import_viem = require("viem");
function rpcErrorReason(error) {
  const seen = /* @__PURE__ */ new Set();
  let reason = "";
  let current = error;
  while (current && typeof current === "object" && !seen.has(current)) {
    seen.add(current);
    const value = current;
    const text = typeof value.details === "string" ? value.details : value.message;
    if (typeof text === "string") {
      reason = text.split(/\n\s*\n|\n(?:URL|Request body|Details):/u)[0] ?? "";
    }
    current = value.cause;
  }
  return reason.toLowerCase();
}
function isAmbiguousBroadcast(error) {
  if (isRateLimited(error)) return true;
  const reason = rpcErrorReason(error);
  return /already known|known transaction|replacement transaction underpriced|\b429\b|too many requests|timeout|timed out|connection|network/iu.test(
    reason
  );
}
function isRateLimited(error) {
  const seen = /* @__PURE__ */ new Set();
  let current = error;
  while (current && typeof current === "object" && !seen.has(current)) {
    seen.add(current);
    const value = current;
    if (value.status === 429) return true;
    current = value.cause;
  }
  return /\b429\b|too many requests/iu.test(rpcErrorReason(error));
}

// src/core/paymaster.ts
var RPC_TIMEOUT_MS = 3e4;
var PaymasterRequestError = class extends Error {
  constructor(message, kind, code) {
    super(message);
    this.kind = kind;
    this.code = code;
    this.name = "PaymasterRequestError";
  }
  kind;
  code;
};
function toHex(value, defaultValue = "0x0") {
  if (value === null || value === void 0) {
    return defaultValue;
  }
  if (typeof value === "bigint" || typeof value === "number") {
    return (0, import_viem2.numberToHex)(value);
  }
  if (value instanceof Uint8Array) {
    return value.length > 0 ? (0, import_viem2.bytesToHex)(value) : defaultValue;
  }
  if (typeof value === "string") {
    if (value.startsWith("0x")) {
      return value;
    }
    return value.length > 0 ? `0x${value}` : defaultValue;
  }
  return defaultValue;
}
function toAddressHex(address, defaultValue = "0x0") {
  if (!address) {
    return defaultValue;
  }
  try {
    return (0, import_viem2.getAddress)(address);
  } catch (error) {
    console.warn(
      `Invalid address '${address}', using default '${defaultValue}': ${error}`
    );
    return defaultValue;
  }
}
var Paymaster = class {
  /**
   * The paymaster endpoint. Public (mirrors Python's `paymaster_url`):
   * self-broadcasting wallets forward it to their own broadcast machinery
   * (e.g. twak's `--paymaster-url`) instead of sending through this client.
   */
  paymasterUrl;
  debug;
  /**
   * @param paymasterUrl - URL of the paymaster service.
   * @param debug - Enable verbose debug logging (default: false).
   */
  constructor(paymasterUrl, debug = false) {
    this.paymasterUrl = paymasterUrl;
    this.debug = debug;
    if (this.debug) {
      console.debug(`Initialized Paymaster with URL: ${paymasterUrl}`);
    }
  }
  /**
   * POST a JSON-RPC 2.0 request to the paymaster service.
   *
   * Throws on a non-2xx HTTP response, on a network/transport error (the
   * underlying `fetch` rejection propagates unchanged), and when the
   * response body carries a JSON-RPC `error` object.
   */
  async makeRpcRequest(method, params, options) {
    const requestId = options?.requestId ?? 1;
    const payload = {
      jsonrpc: "2.0",
      id: requestId,
      method,
      params
    };
    const mergedHeaders = {
      ...options?.headers ?? {}
    };
    if (!("Content-Type" in mergedHeaders)) {
      mergedHeaders["Content-Type"] = "application/json";
    }
    if (this.debug) {
      console.debug(`Making RPC request: ${method} to ${this.paymasterUrl}`);
    }
    let response;
    try {
      response = await fetch(this.paymasterUrl, {
        method: "POST",
        headers: mergedHeaders,
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(RPC_TIMEOUT_MS)
      });
    } catch (error) {
      console.error(`Failed to make RPC request: ${error}`);
      throw error;
    }
    if (!response.ok) {
      throw new PaymasterRequestError(
        `HTTP error ${response.status}${response.statusText ? `: ${response.statusText}` : ""}`,
        "http",
        response.status
      );
    }
    const result = await response.json();
    if (result.error) {
      const errorMsg = result.error.message ?? "Unknown error";
      const errorCode = result.error.code ?? -1;
      console.error(`RPC error [${errorCode}]: ${errorMsg}`);
      if (result.error.data) {
        console.error(`Error data: ${JSON.stringify(result.error.data)}`);
      }
      throw new PaymasterRequestError(
        `RPC error [${errorCode}]: ${errorMsg}`,
        "rpc",
        errorCode
      );
    }
    return result;
  }
  /**
   * Get the transaction count (nonce) for an address.
   *
   * @param address - Ethereum address (0x prefix optional; checksummed
   * before sending).
   * @param block - Block number or tag (default: "latest").
   */
  async ethGetTransactionCount(address, block = "latest") {
    const prefixed = address.startsWith("0x") ? address : `0x${address}`;
    const checksummed = (0, import_viem2.getAddress)(prefixed);
    const result = await this.makeRpcRequest("eth_getTransactionCount", [
      checksummed,
      block
    ]);
    const nonceHex = result.result;
    if (nonceHex === void 0 || nonceHex === null) {
      throw new Error(
        "Failed to get transaction count: missing 'result' field"
      );
    }
    const nonce = Number.parseInt(nonceHex, 16);
    if (this.debug) {
      console.debug(`Transaction count for ${checksummed}: ${nonce}`);
    }
    return nonce;
  }
  /**
   * Send a signed raw transaction to the paymaster service.
   *
   * @param signedTransaction - Signed transaction hex string (0x prefix
   * optional).
   * @param txOptions - Extra values forwarded as HTTP headers on the
   * request (e.g. a sponsorship API key).
   * @returns The transaction hash.
   */
  async ethSendRawTransaction(signedTransaction, txOptions) {
    const prefixed = signedTransaction.startsWith("0x") ? signedTransaction : `0x${signedTransaction}`;
    let result;
    try {
      result = await this.makeRpcRequest("eth_sendRawTransaction", [prefixed], {
        headers: txOptions
      });
    } catch (error) {
      if (error instanceof PaymasterRequestError && error.kind === "rpc") {
        const ambiguous = /already known|known transaction|nonce too low/iu.test(
          rpcErrorReason(error)
        );
        throw new RelayRejectedError(error.message, !ambiguous, {
          rpcErrorCode: error.code,
          cause: error
        });
      }
      throw new RelayRejectedError(
        error instanceof Error ? error.message : String(error),
        false,
        { cause: error }
      );
    }
    const txHash = result.result;
    if (txHash === void 0 || txHash === null) {
      throw new RelayRejectedError(
        "Failed to send raw transaction: missing 'result' field",
        false
      );
    }
    return txHash;
  }
  /**
   * Check whether a transaction is sponsorable by the paymaster.
   *
   * Unlike the other RPC methods, a missing `result` field is not an
   * error here — it is logged and treated as "not sponsorable" (`false`).
   * A JSON-RPC `error` object still throws (via `makeRpcRequest`).
   */
  async isSponsorable(tx) {
    const toHexAddr = toAddressHex(tx.to);
    const fromHexAddr = toAddressHex(tx.from);
    const valueHex = toHex(tx.value ?? 0);
    const dataHex = toHex(tx.data ?? "");
    const gasHex = toHex(tx.gas ?? 0);
    if (this.debug) {
      console.debug(
        `Checking if transaction is sponsorable: ${toHexAddr}, ${fromHexAddr}, ${valueHex}, ${dataHex}, ${gasHex}`
      );
    }
    const result = await this.makeRpcRequest("pm_isSponsorable", [
      {
        to: toHexAddr,
        from: fromHexAddr,
        value: valueHex,
        data: dataHex,
        gas: gasHex
      }
    ]);
    const sponsorship = result.result;
    if (sponsorship === void 0 || sponsorship === null) {
      console.error("Invalid response: missing 'result' field");
      return false;
    }
    return sponsorship.sponsorable ?? false;
  }
};

// src/core/txSender.ts
var import_viem5 = require("viem");

// src/core/nonceManager.ts
var import_viem3 = require("viem");
var NONCE_ERROR_PATTERNS = [
  "nonce too low",
  "already known",
  "replacement transaction underpriced"
];
var AsyncMutex = class {
  tail = Promise.resolve();
  run(fn) {
    const result = this.tail.then(fn, fn);
    this.tail = result.then(
      () => void 0,
      () => void 0
    );
    return result;
  }
};
var NonceManager = class _NonceManager {
  static instances = /* @__PURE__ */ new Map();
  client;
  account;
  mutex = new AsyncMutex();
  nonce = null;
  constructor(client, account) {
    this.client = client;
    this.account = account;
  }
  /**
   * Get or create a NonceManager singleton for this account + RPC endpoint.
   *
   * Two client instances sharing the same wallet and RPC will automatically
   * share the same NonceManager.
   */
  static forAccount(client, account) {
    const checksummed = (0, import_viem3.getAddress)(account);
    const rpcUrl = getRpcUrl(client);
    const key = `${rpcUrl}:${checksummed}`;
    let instance = _NonceManager.instances.get(key);
    if (!instance) {
      instance = new _NonceManager(client, checksummed);
      _NonceManager.instances.set(key, instance);
    }
    return instance;
  }
  /** Clear all singleton instances. For testing only. */
  static _clearAll() {
    _NonceManager.instances.clear();
  }
  /**
   * Get the next nonce to use.
   *
   * The first call seeds from chain ("pending"). Subsequent calls increment
   * locally without RPC. Safe under concurrency — concurrent callers each
   * get a unique nonce.
   */
  async getNonce() {
    return this.mutex.run(async () => {
      if (this.nonce === null) {
        this.nonce = await this.client.getTransactionCount({
          address: this.account,
          blockTag: "pending"
        });
      }
      const nonce = this.nonce;
      this.nonce += 1;
      return nonce;
    });
  }
  /**
   * Re-sync after a nonce-too-low rejection. Already-known and underpriced
   * responses must instead be reconciled using the original transaction hash.
   *
   * @param error - The error raised by broadcasting the transaction.
   * @param usedNonce - The nonce that was used in the failed transaction
   * (kept for logging/debugging parity with the Python implementation).
   * @returns True for a nonce-too-low rejection that allows a retry.
   */
  async handleError(error, usedNonce) {
    void usedNonce;
    const errorStr = String(error).toLowerCase();
    if (errorStr.includes("already known") || errorStr.includes("replacement transaction underpriced")) {
      return false;
    }
    if (!NONCE_ERROR_PATTERNS.some((pattern) => errorStr.includes(pattern))) {
      return false;
    }
    await this.mutex.run(async () => {
      this.nonce = await this.client.getTransactionCount({
        address: this.account,
        blockTag: "pending"
      });
    });
    return true;
  }
  /**
   * Force re-sync from chain on the next `getNonce()` call.
   *
   * Useful after submitting transactions outside this manager.
   *
   * The null-write is enqueued on the same mutex as `getNonce()` /
   * `handleError()` (fire-and-forget — this method stays synchronous) so it
   * is FIFO-ordered: if a seed or resync is already in flight, the reset is
   * applied only after that operation completes, and any `getNonce()` call
   * made after `reset()` returns is queued behind the reset and is
   * guaranteed to observe the cleared cache. This prevents an in-flight
   * seed from clobbering a reset that raced ahead of it.
   */
  reset() {
    void this.mutex.run(async () => {
      this.nonce = null;
    });
  }
};
function getRpcUrl(client) {
  return client.transport?.url ?? String(client.uid);
}

// src/networks/addresses.ts
var import_viem4 = require("viem");
var BSC_MAINNET_CHAIN_ID = 56;
var BSC_TESTNET_CHAIN_ID = 97;
var RAW = {
  [BSC_TESTNET_CHAIN_ID]: {
    paymentToken: "0xc70B8741B8B07A6d61E54fd4B20f22Fa648E5565",
    treasury: "0x1001b2C085345f388778A975648aA50bcfd0D134",
    commerceProxy: "0xa206c0517b6371c6638cd9e4a42cc9f02a33b0de",
    commerceImpl: "0x153783ddbdf5233c591965f04644b1df2d1a7815",
    routerProxy: "0xd7d36d66d2f1b608a0f943f722d27e3744f66f25",
    routerImpl: "0x40c0254610d92f1eb9c2d7d5d2114bc4c99d935e",
    policy: "0xd6a4217588f6b1f5657a92a3e94e6422ad771cea"
  },
  [BSC_MAINNET_CHAIN_ID]: {
    paymentToken: "0xcE24439F2D9C6a2289F741120FE202248B666666",
    treasury: "0x000000000000000000000000000000000000dEaD",
    commerceProxy: "0xea4daa3100a767e86fded867729ae7446476eba6",
    commerceImpl: "0xd5f9b570c96b5d67702d508c0bfb8b3b09209787",
    routerProxy: "0x51895229e12f9876011789b04f8698af06ccd6da",
    routerImpl: "0xf0cf8f47e5c035f16247ff16e9f367e477ee5007",
    policy: "0x9c01845705b3078aa2e8cff7520a6376fd766de5"
  }
};
function build() {
  const out = {};
  for (const [chainIdStr, raw] of Object.entries(RAW)) {
    const chainId = Number(chainIdStr);
    const checksummed = Object.fromEntries(
      Object.entries(raw).map(([field, addr]) => [
        field,
        (0, import_viem4.getAddress)(addr)
      ])
    );
    out[chainId] = Object.freeze(checksummed);
  }
  return Object.freeze(out);
}
var BNB_CHAIN_ADDRESSES = build();

// src/core/envUtil.ts
function getEnv(key, defaultValue, prefix = "") {
  const fullKey = `${prefix}${key}`;
  const value = process.env[fullKey];
  if (value === void 0 || value === "") {
    return defaultValue;
  }
  return value;
}

// src/core/txConfig.ts
var MAX_RETRIES = 5;
var RETRY_BASE_DELAY = 1;
var MIN_GAS_PRICE_WEI = 100000000n;
var MIN_GAS_PRICE_WEI_PER_CHAIN = {
  [BSC_MAINNET_CHAIN_ID]: 100000000n,
  // 0.1 Gwei
  [BSC_TESTNET_CHAIN_ID]: 1000000000n
  // 1 Gwei — above the testnet validator cutoff
};
var DEFAULT_GAS_FALLBACK = 2000000n;
var DEFAULT_RECEIPT_TIMEOUT = 300;
var DEFAULT_RELAY_UNSEEN_TIMEOUT = 30;
var minGasPriceOverride = null;
var receiptTimeoutOverride = null;
var relayUnseenTimeoutOverride = null;
function minGasPriceWei(chainId) {
  if (minGasPriceOverride !== null) {
    return minGasPriceOverride;
  }
  const raw = getEnv("BNBAGENT_MIN_GAS_PRICE_WEI");
  if (raw !== void 0) {
    const parsed = parseBigIntStrict(raw);
    if (parsed !== null) {
      return parsed;
    }
    console.warn(
      `Ignoring invalid BNBAGENT_MIN_GAS_PRICE_WEI=${JSON.stringify(raw)}`
    );
  }
  return MIN_GAS_PRICE_WEI_PER_CHAIN[chainId] ?? MIN_GAS_PRICE_WEI;
}
function getDefaultReceiptTimeout() {
  if (receiptTimeoutOverride !== null) {
    return receiptTimeoutOverride;
  }
  const raw = getEnv("BNBAGENT_RECEIPT_TIMEOUT");
  if (raw !== void 0) {
    const parsed = parseIntStrict(raw);
    if (parsed !== null) {
      return parsed;
    }
    console.warn(
      `Ignoring invalid BNBAGENT_RECEIPT_TIMEOUT=${JSON.stringify(raw)}`
    );
  }
  return DEFAULT_RECEIPT_TIMEOUT;
}
function getRelayUnseenTimeout() {
  if (relayUnseenTimeoutOverride !== null) {
    return relayUnseenTimeoutOverride;
  }
  const raw = getEnv("BNBAGENT_RELAY_UNSEEN_TIMEOUT");
  if (raw !== void 0) {
    const parsed = parseIntStrict(raw);
    if (parsed !== null && parsed >= 0) {
      return parsed;
    }
    console.warn(
      `Ignoring invalid BNBAGENT_RELAY_UNSEEN_TIMEOUT=${JSON.stringify(raw)}`
    );
  }
  return DEFAULT_RELAY_UNSEEN_TIMEOUT;
}
function parseBigIntStrict(raw) {
  const trimmed = raw.trim();
  if (!/^-?\d+$/.test(trimmed)) {
    return null;
  }
  try {
    return BigInt(trimmed);
  } catch {
    return null;
  }
}
function parseIntStrict(raw) {
  const trimmed = raw.trim();
  if (!/^-?\d+$/.test(trimmed)) {
    return null;
  }
  const n = Number(trimmed);
  return Number.isSafeInteger(n) ? n : null;
}

// src/core/txSender.ts
var PREFLIGHT_TIMEOUT_MS = 1e4;
var RECEIPT_POLL_INTERVAL_MS = 250;
var ReceiptWaitTimeout = class extends Error {
  constructor(transactionSeen, waitedSeconds) {
    super();
    this.transactionSeen = transactionSeen;
    this.waitedSeconds = waitedSeconds;
  }
  transactionSeen;
  waitedSeconds;
};
async function preflightCall(client, params) {
  return new Promise((resolve) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve({ kind: "timeout" });
      }
    }, PREFLIGHT_TIMEOUT_MS);
    client.call({
      account: params.account,
      to: params.to,
      data: params.data,
      value: params.value,
      gas: params.gas
    }).then(
      () => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve({ kind: "ok" });
        }
      },
      (error) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve({ kind: "error", error });
        }
      }
    );
  });
}
async function estimateGasLimit(client, params, opts) {
  const logPrefix = opts?.logPrefix ?? "[txSender]";
  if (params.skipPreflight) {
    return DEFAULT_GAS_FALLBACK;
  }
  try {
    const estimate = await client.estimateGas({
      account: params.account,
      to: params.to,
      data: params.data,
      value: params.value,
      prepare: false
    });
    return estimate * 12n / 10n;
  } catch (error) {
    if (isOpaqueRevert(error)) {
      console.warn(
        `${logPrefix} Gas estimation unavailable (opaque revert); falling back to gas=${DEFAULT_GAS_FALLBACK}`
      );
      return DEFAULT_GAS_FALLBACK;
    }
    if (describeError(error).toLowerCase().includes("revert")) {
      throw new Error(`Transaction would revert: ${describeError(error)}`, {
        cause: error
      });
    }
    console.warn(
      `${logPrefix} Gas estimation unavailable (${describeError(error)}); falling back to gas=${DEFAULT_GAS_FALLBACK}`
    );
    return DEFAULT_GAS_FALLBACK;
  }
}
async function waitForReceipt(client, hash, timeoutSeconds, opts = {}) {
  return new Promise((resolve, reject) => {
    let settled = false;
    let transactionSeen = false;
    let transactionPresenceTimer;
    let unseenAbortTimer;
    const clearAuxTimers = () => {
      if (transactionPresenceTimer) {
        clearTimeout(transactionPresenceTimer);
      }
      if (unseenAbortTimer) {
        clearTimeout(unseenAbortTimer);
      }
    };
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        clearAuxTimers();
        reject(new ReceiptWaitTimeout(transactionSeen, timeoutSeconds));
      }
    }, timeoutSeconds * 1e3);
    const scheduleNextReceiptPoll = () => {
      if (!settled) {
        setTimeout(poll, RECEIPT_POLL_INTERVAL_MS);
      }
    };
    const scheduleNextTransactionPresencePoll = () => {
      if (!settled && !transactionSeen) {
        transactionPresenceTimer = setTimeout(
          pollTransactionPresence,
          RECEIPT_POLL_INTERVAL_MS * 4
        );
      }
    };
    const pollTransactionPresence = () => {
      if (settled || transactionSeen) {
        return;
      }
      client.getTransaction({ hash }).then(
        () => {
          if (!settled) {
            transactionSeen = true;
            if (unseenAbortTimer) {
              clearTimeout(unseenAbortTimer);
            }
          }
        },
        () => {
          scheduleNextTransactionPresencePoll();
        }
      );
    };
    const poll = () => {
      if (settled) {
        return;
      }
      client.getTransactionReceipt({ hash }).then(
        (receipt) => {
          if (settled) {
            return;
          }
          settled = true;
          clearTimeout(timer);
          clearAuxTimers();
          resolve(receipt);
        },
        () => {
          scheduleNextReceiptPoll();
        }
      );
    };
    poll();
    if (opts.trackTransactionPresence) {
      pollTransactionPresence();
      const abortSeconds = opts.unseenAbortSeconds;
      if (abortSeconds !== void 0 && abortSeconds > 0 && abortSeconds < timeoutSeconds) {
        unseenAbortTimer = setTimeout(() => {
          if (!settled && !transactionSeen) {
            settled = true;
            clearTimeout(timer);
            if (transactionPresenceTimer) {
              clearTimeout(transactionPresenceTimer);
            }
            reject(new ReceiptWaitTimeout(false, abortSeconds));
          }
        }, abortSeconds * 1e3);
      }
    }
  });
}
async function waitForReceiptAndInterpret(client, hash, timeoutSeconds, opts = {}) {
  let receipt;
  try {
    receipt = await waitForReceipt(client, hash, timeoutSeconds, {
      trackTransactionPresence: opts.requireTransactionSeen,
      unseenAbortSeconds: opts.requireTransactionSeen ? opts.unseenAbortSeconds ?? getRelayUnseenTimeout() : void 0
    });
  } catch (error) {
    if (error instanceof ReceiptWaitTimeout) {
      if (opts.requireTransactionSeen && !error.transactionSeen) {
        throw new RelaySubmissionUnverifiedError(hash, error.waitedSeconds);
      }
      const pending = new TransactionPendingError(hash, timeoutSeconds);
      if (opts.requireTransactionSeen && error.transactionSeen) {
        pending.relayStatus = "receipt_timeout_but_tx_visible";
      }
      throw pending;
    }
    throw error;
  }
  if (receipt.status === "reverted") {
    throw new Error(
      `Transaction reverted on-chain: ${receipt.transactionHash}`
    );
  }
  return {
    transactionHash: receipt.transactionHash,
    status: receipt.status === "success" ? 1 : 0,
    receipt
  };
}
async function sendSelfPayTx(params) {
  const {
    client,
    walletProvider,
    to,
    data,
    value,
    gas,
    skipPreflight = false,
    logPrefix = "[txSender]"
  } = params;
  const account = walletProvider.address;
  let chainId = null;
  let floorWei;
  try {
    chainId = await client.getChainId();
    floorWei = minGasPriceWei(chainId);
  } catch {
    floorWei = MIN_GAS_PRICE_WEI;
  }
  const nonceMgr = NonceManager.forAccount(
    client,
    account
  );
  let lastError;
  let txHash;
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    const nonce = await nonceMgr.getNonce();
    try {
      let gasPrice;
      try {
        const networkGasPrice = await client.getGasPrice();
        gasPrice = maxBigint(networkGasPrice * 12n / 10n, floorWei);
      } catch {
        gasPrice = floorWei;
      }
      if (!skipPreflight) {
        const preflight = await preflightCall(client, {
          account,
          to,
          data,
          value,
          gas
        });
        if (preflight.kind === "timeout") {
          console.warn(
            `${logPrefix} Pre-flight eth_call timed out, proceeding anyway`
          );
        } else if (preflight.kind === "error") {
          if (isOpaqueRevert(preflight.error)) {
            console.warn(
              `${logPrefix} Pre-flight returned opaque 0x revert, proceeding to on-chain tx`
            );
          } else {
            throw new Error(
              `Transaction would revert: ${describeError(preflight.error)}`,
              { cause: preflight.error }
            );
          }
        }
      }
      const txChainId = chainId ?? await client.getChainId();
      const tx = {
        from: account,
        to,
        data,
        value,
        gas,
        gasPrice,
        nonce,
        chainId: txChainId
      };
      const signed = await walletProvider.signTransaction(tx);
      const localHash = (0, import_viem5.keccak256)(signed.rawTransaction);
      try {
        txHash = await client.sendRawTransaction({
          serializedTransaction: signed.rawTransaction
        });
      } catch (error) {
        if (!isAmbiguousBroadcast(error)) {
          throw error;
        }
        txHash = localHash;
      }
      break;
    } catch (error) {
      if (error instanceof TransactionPendingError) {
        throw error;
      }
      lastError = error;
      if (await nonceMgr.handleError(error, nonce) && attempt < MAX_RETRIES - 1) {
        console.warn(
          `${logPrefix} Nonce error, retry ${attempt + 1}/${MAX_RETRIES}`
        );
        continue;
      }
      if (isRateLimitError(error) && attempt < MAX_RETRIES - 1) {
        const delaySeconds = RETRY_BASE_DELAY * 2 ** attempt;
        console.warn(
          `${logPrefix} Rate limited, retry ${attempt + 1}/${MAX_RETRIES} in ${delaySeconds.toFixed(1)}s`
        );
        nonceMgr.reset();
        await sleep(delaySeconds * 1e3);
        continue;
      }
      nonceMgr.reset();
      throw error;
    }
  }
  if (!txHash) {
    throw lastError;
  }
  const timeoutSeconds = params.receiptTimeoutSeconds ?? getDefaultReceiptTimeout();
  return waitForReceiptAndInterpret(client, txHash, timeoutSeconds);
}
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
function maxBigint(a, b) {
  return a > b ? a : b;
}
function isRateLimitError(error) {
  return isRateLimited(error);
}
function describeError(error) {
  if (error instanceof Error) {
    const own = error.message;
    const causeText = error.cause !== void 0 ? describeError(error.cause) : "";
    return causeText && causeText !== own ? `${own}: ${causeText}` : own;
  }
  return String(error);
}
function isOpaqueRevert(error) {
  let current = error;
  const seen = /* @__PURE__ */ new Set();
  while (current && typeof current === "object" && !seen.has(current)) {
    seen.add(current);
    const data = current.data;
    if (data === "0x") {
      return true;
    }
    current = current.cause;
  }
  const text = describeError(error).trim();
  return text.includes("'0x'") || /,\s*'0x'\)$/.test(text) || text === "0x";
}

// src/utils/publicHttp.ts
var import_promises = require("dns/promises");
var http = __toESM(require("http"), 1);
var https = __toESM(require("https"), 1);
var import_node_net = require("net");
var import_node_perf_hooks = require("perf_hooks");
var BLOCKED_HOSTNAMES = /* @__PURE__ */ new Set([
  "metadata.google.internal",
  "metadata.goog",
  "169.254.169.254"
]);
var MAX_AGENT_URI_BYTES = 1 * 1024 * 1024;
var DNS_TIMEOUT_MS = 5e3;
var HTTP_TIMEOUT_MS = 1e4;
var cachedBlockList = null;
var pendingDns = 0;
async function resolveHost(host) {
  if ((0, import_node_net.isIP)(host)) return [{ address: host, family: (0, import_node_net.isIP)(host) }];
  if (pendingDns >= 16) throw new Error("Public DNS resolver is busy");
  pendingDns++;
  try {
    return await (0, import_promises.lookup)(host, { all: true });
  } finally {
    pendingDns--;
  }
}
function getBlockList() {
  if (cachedBlockList) {
    return cachedBlockList;
  }
  const bl = new import_node_net.BlockList();
  bl.addSubnet("10.0.0.0", 8, "ipv4");
  bl.addSubnet("172.16.0.0", 12, "ipv4");
  bl.addSubnet("192.168.0.0", 16, "ipv4");
  bl.addSubnet("127.0.0.0", 8, "ipv4");
  bl.addSubnet("169.254.0.0", 16, "ipv4");
  bl.addSubnet("100.64.0.0", 10, "ipv4");
  bl.addSubnet("0.0.0.0", 8, "ipv4");
  bl.addSubnet("240.0.0.0", 4, "ipv4");
  bl.addAddress("255.255.255.255", "ipv4");
  bl.addSubnet("192.0.0.0", 24, "ipv4");
  bl.addSubnet("192.0.2.0", 24, "ipv4");
  bl.addSubnet("198.18.0.0", 15, "ipv4");
  bl.addSubnet("198.51.100.0", 24, "ipv4");
  bl.addSubnet("203.0.113.0", 24, "ipv4");
  bl.addAddress("::1", "ipv6");
  bl.addSubnet("fc00::", 7, "ipv6");
  bl.addSubnet("fe80::", 10, "ipv6");
  bl.addSubnet("224.0.0.0", 4, "ipv4");
  bl.addSubnet("192.88.99.0", 24, "ipv4");
  bl.addSubnet("2001::", 23, "ipv6");
  bl.addSubnet("2001:db8::", 32, "ipv6");
  bl.addSubnet("2002::", 16, "ipv6");
  bl.addSubnet("3fff::", 20, "ipv6");
  cachedBlockList = bl;
  return bl;
}
function unmapIpv4(address) {
  const match = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(address);
  return match ? match[1] : address;
}
function isBlockedIp(ip) {
  if (ip.includes("%") || !(0, import_node_net.isIP)(ip)) return true;
  const unmapped = unmapIpv4(ip);
  const type = unmapped.includes(":") ? "ipv6" : "ipv4";
  if (unmapped === "169.254.169.254") {
    return true;
  }
  if (type === "ipv6") {
    const allowed = new import_node_net.BlockList();
    allowed.addSubnet("2000::", 3, "ipv6");
    allowed.addSubnet("::ffff:0:0", 96, "ipv6");
    if (!allowed.check(unmapped, "ipv6")) return true;
  }
  return getBlockList().check(unmapped, type);
}
function fetchViaResolvedIp(params) {
  const {
    isHttps,
    resolvedIp,
    port,
    path,
    hostname,
    hostHeader,
    maxBytes,
    timeoutMs
  } = params;
  return new Promise((resolve) => {
    let settled = false;
    const finish = (value) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve(value);
      }
    };
    const mod = isHttps ? https : http;
    const req = mod.request(
      {
        host: resolvedIp,
        port,
        path: path || "/",
        method: "GET",
        headers: { Host: hostHeader, "Accept-Encoding": "identity" },
        timeout: timeoutMs,
        agent: false,
        // Connect to the DNS-resolved IP (preventing a rebind between the
        // check and the request) while still presenting the original
        // hostname for TLS server-name/cert-hostname validation.
        ...isHttps ? { servername: hostname } : {}
      },
      (res) => {
        const status = res.statusCode ?? 0;
        if (status < 200 || status >= 300) {
          res.destroy();
          finish(null);
          return;
        }
        if ((res.headers["content-encoding"] ?? "identity") !== "identity") {
          res.destroy();
          finish(null);
          return;
        }
        const contentLength = res.headers["content-length"];
        if (contentLength && (!/^\d+$/.test(contentLength) || Number(contentLength) > maxBytes)) {
          res.destroy();
          finish(null);
          return;
        }
        const chunks = [];
        let total = 0;
        res.on("data", (chunk) => {
          if (settled) return;
          total += chunk.length;
          if (total > maxBytes) {
            res.destroy();
            finish(null);
            return;
          }
          chunks.push(chunk);
        });
        res.on("end", () => finish(Buffer.concat(chunks)));
        res.on("error", () => finish(null));
        res.on("aborted", () => finish(null));
        res.on("close", () => finish(null));
      }
    );
    req.on("timeout", () => {
      req.destroy();
      finish(null);
    });
    req.on("error", () => finish(null));
    const timer = setTimeout(() => {
      req.destroy();
      finish(null);
    }, timeoutMs);
    req.end();
  });
}
async function fetchPublicJson(agentUri, opts = {}) {
  const maxBytes = opts.maxBytes ?? MAX_AGENT_URI_BYTES;
  const timeoutMs = opts.timeoutMs ?? HTTP_TIMEOUT_MS;
  if (!Number.isSafeInteger(maxBytes) || maxBytes <= 0 || !Number.isFinite(timeoutMs) || timeoutMs <= 0)
    return null;
  const deadline = import_node_perf_hooks.performance.now() + timeoutMs;
  if (agentUri.length > 4096 || Array.from(agentUri).some(
    (c) => c.charCodeAt(0) <= 32 || c.charCodeAt(0) === 127 || c === "\\"
  ))
    return null;
  let parsed;
  try {
    parsed = new URL(agentUri);
  } catch {
    return null;
  }
  if (!["http:", "https:"].includes(parsed.protocol) || parsed.username || parsed.password || parsed.port === "0")
    return null;
  const hostname = parsed.hostname.replace(/^\[|\]$/g, "").replace(/\.$/, "");
  if (!hostname) {
    return null;
  }
  if (BLOCKED_HOSTNAMES.has(hostname.toLowerCase())) {
    return null;
  }
  let resolvedIp;
  let dnsTimer;
  try {
    const timeout = new Promise((_, reject) => {
      dnsTimer = setTimeout(
        () => reject(new Error("dns lookup timed out")),
        Math.min(DNS_TIMEOUT_MS, timeoutMs)
      );
    });
    const results = await Promise.race([resolveHost(hostname), timeout]);
    if (results.length === 0 || results.some((r) => isBlockedIp(r.address))) {
      return null;
    }
    resolvedIp = results[0].address;
  } catch {
    return null;
  } finally {
    clearTimeout(dnsTimer);
  }
  const isHttps = parsed.protocol === "https:";
  const port = parsed.port ? Number(parsed.port) : isHttps ? 443 : 80;
  const hostHeader = parsed.host;
  if (import_node_perf_hooks.performance.now() >= deadline) return null;
  try {
    const body = await fetchViaResolvedIp({
      isHttps,
      resolvedIp,
      port,
      path: `${parsed.pathname}${parsed.search}`,
      hostname,
      hostHeader,
      maxBytes,
      timeoutMs: deadline - import_node_perf_hooks.performance.now()
    });
    if (body === null) {
      return null;
    }
    const data = JSON.parse(body.toString("utf-8"));
    return data !== null && typeof data === "object" && !Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}

// src/core/canonicalJson.ts
var import_viem6 = require("viem");
function sortValue(v) {
  if (Array.isArray(v)) return v.map(sortValue);
  if (v !== null && typeof v === "object") {
    const out = {};
    for (const k of Object.keys(v).sort()) {
      out[k] = sortValue(v[k]);
    }
    return out;
  }
  if (typeof v === "number" && !Number.isFinite(v)) {
    throw new TypeError(
      `canonicalJson: non-finite numbers are not allowed (got ${v})`
    );
  }
  return v;
}
function canonicalJson(value) {
  return JSON.stringify(sortValue(value)).replace(
    /[\u007f-\uffff]/g,
    (ch) => `\\u${ch.charCodeAt(0).toString(16).padStart(4, "0")}`
  );
}
function keccakOfText(text) {
  return (0, import_viem6.keccak256)((0, import_viem6.toBytes)(text));
}
function keccakOfCanonicalJson(value) {
  return keccakOfText(canonicalJson(value));
}

// src/erc8004/agentUri.ts
var DATA_URI_PREFIX = "data:application/json;base64,";
function endpointToDict(endpoint) {
  const maybeToDict = endpoint.toDict;
  if (typeof maybeToDict === "function") {
    return endpoint.toDict();
  }
  if (endpoint && typeof endpoint === "object") {
    return endpoint;
  }
  throw new TypeError(
    `Expected AgentEndpoint or object, got ${typeof endpoint}`
  );
}
var AgentURIGenerator = {
  /**
   * Generate an EIP-8004 compliant agent registration file.
   *
   * `registrations` is populated only when `agentId`, `identityRegistry` and
   * `chainId` are ALL present; otherwise it is an empty array.
   */
  generateRegistrationFile(opts) {
    const {
      name,
      description,
      endpoints,
      image = null,
      agentId = null,
      identityRegistry = null,
      chainId = null,
      supportedTrust = null
    } = opts;
    if (!name || !description) {
      throw new Error("name and description are required");
    }
    if (!endpoints || endpoints.length === 0) {
      throw new Error(
        "endpoints is required and must contain at least one endpoint"
      );
    }
    const endpointDicts = endpoints.map(endpointToDict);
    const registrations = [];
    if (agentId !== null && agentId !== void 0 && identityRegistry && chainId !== null && chainId !== void 0) {
      registrations.push({
        // Coerce bigint → number so the registration file stays
        // canonicalJson-serializable (JSON.stringify throws on bigint).
        agentId: typeof agentId === "bigint" ? Number(agentId) : agentId,
        agentRegistry: `eip155:${chainId}:${identityRegistry}`
      });
    }
    const registrationFile = {
      type: "https://eips.ethereum.org/EIPS/eip-8004#registration-v1",
      name,
      description,
      image: image || "",
      services: endpointDicts,
      registrations
    };
    if (supportedTrust && supportedTrust.length > 0) {
      registrationFile.supportedTrust = supportedTrust;
    }
    return registrationFile;
  },
  /**
   * Calculate the hash of a registration file: keccak256 of its canonical
   * JSON serialization (byte-identical to Python's
   * `json.dumps(x, sort_keys=True, separators=(",", ":"))`).
   */
  calculateFileHash(registrationFile) {
    return keccakOfCanonicalJson(registrationFile);
  },
  /**
   * Generate the agent URI for an agent registration.
   *
   * Always returns a base64 data URI (`data:application/json;base64,...`).
   */
  generateAgentUri(opts) {
    const registrationFile = AgentURIGenerator.generateRegistrationFile(opts);
    const base64Str = AgentURIGenerator.encodeRegistrationFileToBase64(registrationFile);
    return `${DATA_URI_PREFIX}${base64Str}`;
  },
  /**
   * Encode a registration file to a base64 string of its canonical JSON
   * serialization. NOT a plain `JSON.stringify` — this must be
   * byte-identical to the Python SDK's encoding for cross-SDK
   * interoperability.
   */
  encodeRegistrationFileToBase64(registrationFile) {
    return Buffer.from(canonicalJson(registrationFile), "utf-8").toString(
      "base64"
    );
  },
  /**
   * Decode a base64 string (with or without the `data:` URI prefix) back to
   * a registration file object.
   */
  decodeRegistrationFileFromBase64(base64Str) {
    const stripped = base64Str.startsWith(DATA_URI_PREFIX) ? base64Str.slice(DATA_URI_PREFIX.length) : base64Str;
    const json = Buffer.from(stripped, "base64").toString("utf-8");
    return JSON.parse(json);
  }
};

// src/config.ts
var NETWORKS = {
  "bsc-testnet": {
    name: "bsc-testnet",
    chainId: 97,
    rpcUrl: "https://data-seed-prebsc-2-s2.binance.org:8545",
    paymasterUrl: "https://bsc-megafuel-testnet.nodereal.io",
    // Sponsored by default: gasless UX is the paymaster's purpose (0-tBNB
    // onboarding). The MegaFuel testnet relay can be flaky (BUG-022/029);
    // that is handled by the executor's self-pay fallback, relay broadcast
    // verification (RelaySubmissionUnverifiedError), and the
    // BNBAGENT_USE_PAYMASTER=0 escape hatch — NOT by flipping this default.
    usePaymaster: true,
    registryContract: "0x8004A818BFB912233c491871b3d84c89A494BD9e",
    commerceContract: "0xa206c0517b6371c6638cd9e4a42cc9f02a33b0de",
    routerContract: "0xd7d36d66d2f1b608a0f943f722d27e3744f66f25",
    policyContract: "0xd6a4217588f6b1f5657a92a3e94e6422ad771cea"
  },
  "bsc-mainnet": {
    name: "bsc-mainnet",
    chainId: 56,
    rpcUrl: "https://bsc-dataseed.binance.org",
    paymasterUrl: "https://bsc-megafuel.nodereal.io/",
    usePaymaster: true,
    registryContract: "0x8004A169FB4a3325136EB29fA0ceB6D2e539a432",
    commerceContract: "0xea4daa3100a767e86fded867729ae7446476eba6",
    routerContract: "0x51895229e12f9876011789b04f8698af06ccd6da",
    policyContract: "0x9c01845705b3078aa2e8cff7520a6376fd766de5"
  }
};
function resolveNetwork(network = "bsc-testnet") {
  if (typeof network !== "string") {
    return network;
  }
  const nc = NETWORKS[network];
  if (nc === void 0) {
    throw new Error(`Unknown network: ${network}`);
  }
  const perNetworkKey = `RPC_URL_${nc.name.toUpperCase().replace(/-/g, "_")}`;
  const rpcOverride = getEnv(perNetworkKey) ?? getEnv("RPC_URL");
  const envPaymaster = paymasterEnvOverride();
  if (rpcOverride) {
    const usePaymaster = envPaymaster ?? (isLocalRpcUrl(rpcOverride) ? false : nc.usePaymaster);
    return { ...nc, rpcUrl: rpcOverride, usePaymaster };
  }
  if (envPaymaster !== void 0 && envPaymaster !== nc.usePaymaster) {
    return { ...nc, usePaymaster: envPaymaster };
  }
  return nc;
}
function paymasterEnvOverride() {
  const raw = getEnv("BNBAGENT_USE_PAYMASTER");
  if (raw === void 0) return void 0;
  if (raw === "1") return true;
  if (raw === "0") return false;
  console.warn(
    `[resolveNetwork] ignoring BNBAGENT_USE_PAYMASTER='${raw}' \u2014 expected '0' or '1'.`
  );
  return void 0;
}
function isLocalRpcUrl(url) {
  let host;
  try {
    host = new URL(url).hostname;
  } catch {
    return false;
  }
  return host === "localhost" || host === "127.0.0.1" || host === "[::1]" || host === "::1";
}

// package.json
var package_default = {
  name: "@bnbagent/sdk",
  version: "0.6.1",
  description: "TypeScript SDK for building on-chain AI agents on BNB Chain (ERC-8004 identity, ERC-8183 agentic commerce, x402 payments).",
  license: "MIT",
  repository: {
    type: "git",
    url: "https://github.com/bnb-chain/bnbagent-sdk.git",
    directory: "typescript"
  },
  type: "module",
  packageManager: "pnpm@10.24.0",
  engines: {
    node: ">=20"
  },
  publishConfig: {
    access: "public"
  },
  files: [
    "dist"
  ],
  main: "./dist/index.cjs",
  module: "./dist/index.js",
  types: "./dist/index.d.ts",
  exports: {
    ".": {
      types: "./dist/index.d.ts",
      import: "./dist/index.js",
      require: "./dist/index.cjs"
    },
    "./erc8004": {
      types: "./dist/erc8004/index.d.ts",
      import: "./dist/erc8004/index.js",
      require: "./dist/erc8004/index.cjs"
    },
    "./erc8183": {
      types: "./dist/erc8183/index.d.ts",
      import: "./dist/erc8183/index.js",
      require: "./dist/erc8183/index.cjs"
    },
    "./x402": {
      types: "./dist/x402/index.d.ts",
      import: "./dist/x402/index.js",
      require: "./dist/x402/index.cjs"
    },
    "./storage": {
      types: "./dist/storage/index.d.ts",
      import: "./dist/storage/index.js",
      require: "./dist/storage/index.cjs"
    },
    "./wallets": {
      types: "./dist/wallets/index.d.ts",
      import: "./dist/wallets/index.js",
      require: "./dist/wallets/index.cjs"
    },
    "./signing": {
      types: "./dist/signing/index.d.ts",
      import: "./dist/signing/index.js",
      require: "./dist/signing/index.cjs"
    },
    "./networks": {
      types: "./dist/networks/index.d.ts",
      import: "./dist/networks/index.js",
      require: "./dist/networks/index.cjs"
    },
    "./utils": {
      types: "./dist/utils/index.d.ts",
      import: "./dist/utils/index.js",
      require: "./dist/utils/index.cjs"
    }
  },
  scripts: {
    codegen: "node scripts/abi-codegen.mjs",
    build: "tsup",
    test: "vitest run",
    lint: "biome check src tests",
    typecheck: "tsc --noEmit",
    "typecheck:examples": "tsc --noEmit -p examples",
    check: "pnpm run typecheck && pnpm run lint && pnpm run test && pnpm run build",
    "example:x402": "tsx examples/x402/buyerDemo.ts",
    "example:security": "tsx examples/security/e2e.ts",
    "example:agent-server": "tsx examples/agent-server/src/service.ts",
    "example:a2a-server": "tsx examples/a2a-agent/src/server.ts",
    "example:a2a-buyer": "tsx examples/a2a-agent/scripts/buyer.ts",
    "smoke:testnet": "tsx examples/smoke/readonly.ts",
    "e2e:altana": "tsx examples/altana/e2e.ts",
    "e2e:turnkey": "tsx examples/turnkey/e2e.ts"
  },
  dependencies: {
    "@noble/ciphers": "^1.0.0",
    "@noble/hashes": "^1.4.0",
    dotenv: "^16.4.0",
    viem: "^2.24.2"
  },
  devDependencies: {
    "@altananetwork/sdk": "0.7.1",
    "@biomejs/biome": "^1.8.0",
    "@turnkey/sdk-server": "8.1.0",
    "@turnkey/viem": "0.14.34",
    "@types/node": "^20.0.0",
    tsup: "^8.0.0",
    tsx: "^4.23.0",
    typescript: "^5.5.0",
    vitest: "^2.0.0"
  },
  peerDependencies: {
    "@altananetwork/sdk": "0.7.1",
    "@turnkey/sdk-server": ">=7.0.0 <9.0.0",
    "@turnkey/viem": ">=0.14.32 <0.15.0"
  },
  peerDependenciesMeta: {
    "@altananetwork/sdk": {
      optional: true
    },
    "@turnkey/sdk-server": {
      optional: true
    },
    "@turnkey/viem": {
      optional: true
    }
  },
  pnpm: {
    onlyBuiltDependencies: [
      "@biomejs/biome",
      "esbuild"
    ]
  }
};

// src/version.ts
var SDK_VERSION = package_default.version;

// src/erc8004/constants.ts
var ERC8004_ENV_PREFIX = "ERC8004_";
function getErc8004Config(network = "bsc-testnet") {
  const nc = resolveNetwork(network);
  const registryOverride = getEnv(
    "REGISTRY_ADDRESS",
    void 0,
    ERC8004_ENV_PREFIX
  );
  return {
    name: nc.name,
    chainId: nc.chainId,
    rpcUrl: nc.rpcUrl,
    paymasterUrl: nc.paymasterUrl || "",
    paymaster: nc.usePaymaster,
    registryContract: registryOverride || nc.registryContract
  };
}
var BUILT_WITH_KEY = "built_with";
var BUILT_WITH_URL = "https://github.com/bnb-chain/bnbagent-sdk";
function getBuiltWithValue() {
  return `${BUILT_WITH_URL}#v${SDK_VERSION}`;
}

// src/erc8004/contract.ts
var import_viem8 = require("viem");

// src/abis/identityRegistry.ts
var identityRegistryAbi = [
  {
    "inputs": [],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "target",
        "type": "address"
      }
    ],
    "name": "AddressEmptyCode",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ECDSAInvalidSignature",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "length",
        "type": "uint256"
      }
    ],
    "name": "ECDSAInvalidSignatureLength",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "bytes32",
        "name": "s",
        "type": "bytes32"
      }
    ],
    "name": "ECDSAInvalidSignatureS",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "implementation",
        "type": "address"
      }
    ],
    "name": "ERC1967InvalidImplementation",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ERC1967NonPayable",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "sender",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "owner",
        "type": "address"
      }
    ],
    "name": "ERC721IncorrectOwner",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "operator",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "ERC721InsufficientApproval",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "approver",
        "type": "address"
      }
    ],
    "name": "ERC721InvalidApprover",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "operator",
        "type": "address"
      }
    ],
    "name": "ERC721InvalidOperator",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "owner",
        "type": "address"
      }
    ],
    "name": "ERC721InvalidOwner",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "receiver",
        "type": "address"
      }
    ],
    "name": "ERC721InvalidReceiver",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "sender",
        "type": "address"
      }
    ],
    "name": "ERC721InvalidSender",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "ERC721NonexistentToken",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "FailedCall",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "InvalidInitialization",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotInitializing",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "owner",
        "type": "address"
      }
    ],
    "name": "OwnableInvalidOwner",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "account",
        "type": "address"
      }
    ],
    "name": "OwnableUnauthorizedAccount",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "UUPSUnauthorizedCallContext",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "bytes32",
        "name": "slot",
        "type": "bytes32"
      }
    ],
    "name": "UUPSUnsupportedProxiableUUID",
    "type": "error"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "owner",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "approved",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "Approval",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "owner",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "operator",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "bool",
        "name": "approved",
        "type": "bool"
      }
    ],
    "name": "ApprovalForAll",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "_fromTokenId",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "_toTokenId",
        "type": "uint256"
      }
    ],
    "name": "BatchMetadataUpdate",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [],
    "name": "EIP712DomainChanged",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": false,
        "internalType": "uint64",
        "name": "version",
        "type": "uint64"
      }
    ],
    "name": "Initialized",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "agentId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "string",
        "name": "indexedMetadataKey",
        "type": "string"
      },
      {
        "indexed": false,
        "internalType": "string",
        "name": "metadataKey",
        "type": "string"
      },
      {
        "indexed": false,
        "internalType": "bytes",
        "name": "metadataValue",
        "type": "bytes"
      }
    ],
    "name": "MetadataSet",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "_tokenId",
        "type": "uint256"
      }
    ],
    "name": "MetadataUpdate",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "previousOwner",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "newOwner",
        "type": "address"
      }
    ],
    "name": "OwnershipTransferred",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "agentId",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "string",
        "name": "agentURI",
        "type": "string"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "owner",
        "type": "address"
      }
    ],
    "name": "Registered",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "from",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "to",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "Transfer",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "agentId",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "string",
        "name": "newURI",
        "type": "string"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "updatedBy",
        "type": "address"
      }
    ],
    "name": "URIUpdated",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "implementation",
        "type": "address"
      }
    ],
    "name": "Upgraded",
    "type": "event"
  },
  {
    "inputs": [],
    "name": "UPGRADE_INTERFACE_VERSION",
    "outputs": [
      {
        "internalType": "string",
        "name": "",
        "type": "string"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "to",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "approve",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "owner",
        "type": "address"
      }
    ],
    "name": "balanceOf",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "eip712Domain",
    "outputs": [
      {
        "internalType": "bytes1",
        "name": "fields",
        "type": "bytes1"
      },
      {
        "internalType": "string",
        "name": "name",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "version",
        "type": "string"
      },
      {
        "internalType": "uint256",
        "name": "chainId",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "verifyingContract",
        "type": "address"
      },
      {
        "internalType": "bytes32",
        "name": "salt",
        "type": "bytes32"
      },
      {
        "internalType": "uint256[]",
        "name": "extensions",
        "type": "uint256[]"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "agentId",
        "type": "uint256"
      }
    ],
    "name": "getAgentWallet",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "getApproved",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "agentId",
        "type": "uint256"
      },
      {
        "internalType": "string",
        "name": "metadataKey",
        "type": "string"
      }
    ],
    "name": "getMetadata",
    "outputs": [
      {
        "internalType": "bytes",
        "name": "",
        "type": "bytes"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getVersion",
    "outputs": [
      {
        "internalType": "string",
        "name": "",
        "type": "string"
      }
    ],
    "stateMutability": "pure",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "initialize",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "owner",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "operator",
        "type": "address"
      }
    ],
    "name": "isApprovedForAll",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "name",
    "outputs": [
      {
        "internalType": "string",
        "name": "",
        "type": "string"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "owner",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "ownerOf",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "proxiableUUID",
    "outputs": [
      {
        "internalType": "bytes32",
        "name": "",
        "type": "bytes32"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "register",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "agentId",
        "type": "uint256"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "agentURI",
        "type": "string"
      },
      {
        "components": [
          {
            "internalType": "string",
            "name": "metadataKey",
            "type": "string"
          },
          {
            "internalType": "bytes",
            "name": "metadataValue",
            "type": "bytes"
          }
        ],
        "internalType": "struct IdentityRegistryUpgradeable.MetadataEntry[]",
        "name": "metadata",
        "type": "tuple[]"
      }
    ],
    "name": "register",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "agentId",
        "type": "uint256"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "agentURI",
        "type": "string"
      }
    ],
    "name": "register",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "agentId",
        "type": "uint256"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "renounceOwnership",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "from",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "to",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "safeTransferFrom",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "from",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "to",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      },
      {
        "internalType": "bytes",
        "name": "data",
        "type": "bytes"
      }
    ],
    "name": "safeTransferFrom",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "agentId",
        "type": "uint256"
      },
      {
        "internalType": "string",
        "name": "newURI",
        "type": "string"
      }
    ],
    "name": "setAgentURI",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "agentId",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "newWallet",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "deadline",
        "type": "uint256"
      },
      {
        "internalType": "bytes",
        "name": "signature",
        "type": "bytes"
      }
    ],
    "name": "setAgentWallet",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "operator",
        "type": "address"
      },
      {
        "internalType": "bool",
        "name": "approved",
        "type": "bool"
      }
    ],
    "name": "setApprovalForAll",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "agentId",
        "type": "uint256"
      },
      {
        "internalType": "string",
        "name": "metadataKey",
        "type": "string"
      },
      {
        "internalType": "bytes",
        "name": "metadataValue",
        "type": "bytes"
      }
    ],
    "name": "setMetadata",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "bytes4",
        "name": "interfaceId",
        "type": "bytes4"
      }
    ],
    "name": "supportsInterface",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "symbol",
    "outputs": [
      {
        "internalType": "string",
        "name": "",
        "type": "string"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "tokenURI",
    "outputs": [
      {
        "internalType": "string",
        "name": "",
        "type": "string"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "from",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "to",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "transferFrom",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "newOwner",
        "type": "address"
      }
    ],
    "name": "transferOwnership",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "agentId",
        "type": "uint256"
      }
    ],
    "name": "unsetAgentWallet",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "newImplementation",
        "type": "address"
      },
      {
        "internalType": "bytes",
        "name": "data",
        "type": "bytes"
      }
    ],
    "name": "upgradeToAndCall",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  }
];

// src/core/contractBase.ts
var import_viem7 = require("viem");
var READ_ONLY_MESSAGE = "wallet_provider is required for write operations (client is read-only)";
var ContractBase = class {
  address;
  client;
  abi;
  walletProvider;
  paymaster;
  receiptTimeout;
  intentExecutor = null;
  constructor(opts) {
    this.address = opts.address;
    this.client = opts.client;
    this.abi = opts.abi;
    this.walletProvider = opts.walletProvider ?? null;
    this.paymaster = opts.paymaster ?? null;
    this.receiptTimeout = opts.receiptTimeout ?? null;
  }
  /**
   * Call a read function with retry on rate limit (`429`/"too many
   * requests"); any other error propagates immediately.
   */
  async callWithRetry(fn) {
    let lastError;
    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error;
        if (isRateLimitError(error) && attempt < MAX_RETRIES - 1) {
          await sleep(RETRY_BASE_DELAY * 2 ** attempt * 1e3);
          continue;
        }
        throw error;
      }
    }
    throw lastError;
  }
  /**
   * Run an {@link Intent} through the wallet's executor.
   *
   * This is the write path for clients migrated to the intent seam: the
   * wallet decides how the intent executes (a pure signer wraps itself in a
   * local build/sign/broadcast executor; a self-broadcasting wallet runs the
   * semantic operation itself). The executor is built lazily and cached for
   * the lifetime of this instance.
   */
  async executeIntent(intent) {
    if (!this.walletProvider) {
      throw new Error(READ_ONLY_MESSAGE);
    }
    if (!this.intentExecutor) {
      this.intentExecutor = this.walletProvider.makeExecutor({
        client: this.client,
        paymaster: this.paymaster,
        receiptTimeout: this.receiptTimeout
      });
    }
    return this.intentExecutor.execute(intent);
  }
  /**
   * Build, sign, and send a transaction with nonce management and retry.
   *
   * `gas` undefined (default) estimates the limit on-chain with a 20%
   * buffer; pass an explicit `gas` to skip estimation entirely. Delegates to
   * `./txSender.js`'s shared self-pay core once the ABI-specific calldata
   * and gas limit are resolved.
   */
  async sendTx(req) {
    const walletProvider = this.walletProvider;
    if (!walletProvider) {
      throw new Error(READ_ONLY_MESSAGE);
    }
    const value = req.value ?? 0n;
    const skipPreflight = req.skipPreflight ?? false;
    const account = walletProvider.address;
    const data = (0, import_viem7.encodeFunctionData)({
      abi: this.abi,
      functionName: req.functionName,
      args: req.args
    });
    const gas = req.gas ?? await estimateGasLimit(
      this.client,
      { account, to: this.address, data, value, skipPreflight },
      { logPrefix: "[ContractBase]" }
    );
    return sendSelfPayTx({
      client: this.client,
      walletProvider,
      to: this.address,
      data,
      value,
      gas,
      skipPreflight,
      logPrefix: "[ContractBase]"
    });
  }
  /**
   * Thin wrapper over `publicClient.getLogs` scoped to this contract's
   * address, resolving `eventName` against the ABI and forwarding an
   * optional indexed-argument filter.
   */
  async readEvents(opts) {
    const eventAbi = (0, import_viem7.getAbiItem)({ abi: this.abi, name: opts.eventName });
    if (!eventAbi || eventAbi.type !== "event") {
      throw new Error(
        `readEvents: no event named "${opts.eventName}" on this contract's ABI`
      );
    }
    const logs = await this.client.getLogs({
      address: this.address,
      event: eventAbi,
      args: opts.args,
      fromBlock: opts.fromBlock,
      toBlock: opts.toBlock ?? "latest"
    });
    return logs.map((log) => {
      const decoded = log;
      return {
        eventName: decoded.eventName ?? opts.eventName,
        args: decoded.args ?? {},
        address: decoded.address,
        blockNumber: decoded.blockNumber,
        blockHash: decoded.blockHash,
        transactionHash: decoded.transactionHash,
        logIndex: decoded.logIndex,
        removed: decoded.removed
      };
    });
  }
};

// src/wallets/intents.ts
var ERC8004_REGISTER = "erc8004.register";
var ERC8004_SET_METADATA = "erc8004.set_metadata";
var ERC8004_SET_AGENT_URI = "erc8004.set_agent_uri";

// src/erc8004/contract.ts
var ContractInterface = class extends ContractBase {
  constructor(opts) {
    super({
      client: opts.client,
      address: (0, import_viem8.getAddress)(opts.contractAddress),
      abi: identityRegistryAbi,
      walletProvider: opts.walletProvider ?? null,
      paymaster: opts.paymaster ?? null,
      receiptTimeout: opts.receiptTimeout ?? null
    });
  }
  /**
   * Auto-inject a `built_with` metadata entry identifying this SDK unless
   * the caller already supplied one.
   */
  injectBuiltWith(metadata) {
    const items = metadata ? [...metadata] : [];
    if (!items.some((entry) => entry.key === BUILT_WITH_KEY)) {
      items.push({ key: BUILT_WITH_KEY, value: getBuiltWithValue() });
    }
    return items;
  }
  /**
   * Try to recover the `agentId` assigned by a `register` call from the
   * `Registered` event in the transaction's logs. Returns `null` if no log
   * decodes as `Registered`.
   *
   * Filters by `log.address` and re-checks `decoded.eventName` for the same
   * reason `CommerceClient.parseJobCreatedId` does: viem's `decodeEventLog`
   * is not bound to a contract instance (unlike web3.py's
   * `process_receipt`), so without the address filter a same-topic0 log
   * emitted by an UNRELATED contract in the same receipt (e.g. a bundled
   * multicall or AA-paymaster relay) could be decoded and its `agentId`
   * returned — silently binding the agent to the wrong on-chain token id.
   */
  parseRegisteredAgentId(logs) {
    const address = this.address.toLowerCase();
    for (const log of logs) {
      if (log.address.toLowerCase() !== address) {
        continue;
      }
      try {
        const decoded = (0, import_viem8.decodeEventLog)({
          abi: identityRegistryAbi,
          eventName: "Registered",
          data: log.data,
          topics: log.topics
        });
        if (decoded.eventName !== "Registered") {
          continue;
        }
        const agentId = decoded.args.agentId;
        if (agentId !== void 0) {
          return Number(agentId);
        }
      } catch {
      }
    }
    return null;
  }
  /** Register a new agent on-chain. */
  async registerAgent(agentUri, metadata) {
    try {
      const fullMetadata = this.injectBuiltWith(metadata);
      const metadataBytes = fullMetadata.map((entry) => ({
        metadataKey: entry.key,
        metadataValue: (0, import_viem8.toHex)((0, import_viem8.toBytes)(entry.value))
      }));
      const intent = {
        name: ERC8004_REGISTER,
        kwargs: { agentUri, metadata: fullMetadata },
        call: {
          address: this.address,
          abi: this.abi,
          functionName: "register",
          args: [agentUri, metadataBytes]
        },
        description: "registration"
      };
      const result = await this.executeIntent(intent);
      let agentId = result.agentId ?? null;
      if (agentId == null && result.receipt?.logs?.length) {
        agentId = this.parseRegisteredAgentId(result.receipt.logs);
      }
      return {
        success: true,
        transactionHash: result.transactionHash,
        agentId,
        receipt: result.receipt
      };
    } catch (error) {
      if (error instanceof TransactionPendingError || error instanceof RelaySubmissionUnverifiedError) {
        throw error;
      }
      throw new Error(`Agent registration failed: ${describeError(error)}`, {
        cause: error
      });
    }
  }
  /** Get information about an agent. */
  async getAgentInfo(agentId) {
    try {
      const id = BigInt(agentId);
      const agentWallet = await this.callWithRetry(
        () => this.client.readContract({
          address: this.address,
          abi: identityRegistryAbi,
          functionName: "getAgentWallet",
          args: [id]
        })
      );
      const owner = await this.callWithRetry(
        () => this.client.readContract({
          address: this.address,
          abi: identityRegistryAbi,
          functionName: "ownerOf",
          args: [id]
        })
      );
      const agentURI = await this.callWithRetry(
        () => this.client.readContract({
          address: this.address,
          abi: identityRegistryAbi,
          functionName: "tokenURI",
          args: [id]
        })
      );
      return {
        agentId,
        agentAddress: agentWallet,
        agentWallet,
        owner,
        agentURI
      };
    } catch (error) {
      throw new Error(`Failed to get agent info: ${describeError(error)}`, {
        cause: error
      });
    }
  }
  /** Get metadata for an agent, decoded from bytes to a UTF-8 string. */
  async getMetadata(agentId, key) {
    try {
      const valueHex = await this.callWithRetry(
        () => this.client.readContract({
          address: this.address,
          abi: identityRegistryAbi,
          functionName: "getMetadata",
          args: [BigInt(agentId), key]
        })
      );
      return (0, import_viem8.hexToString)(valueHex);
    } catch (error) {
      throw new Error(`Failed to get metadata: ${describeError(error)}`, {
        cause: error
      });
    }
  }
  /** Set metadata for an agent (must be owner or operator). */
  async setMetadata(agentId, key, value) {
    try {
      const valueBytes = (0, import_viem8.toHex)((0, import_viem8.toBytes)(value));
      const intent = {
        name: ERC8004_SET_METADATA,
        kwargs: { agentId, key, value },
        call: {
          address: this.address,
          abi: this.abi,
          functionName: "setMetadata",
          args: [BigInt(agentId), key, valueBytes]
        },
        description: "set metadata"
      };
      const result = await this.executeIntent(intent);
      return {
        success: true,
        transactionHash: result.transactionHash,
        receipt: result.receipt
      };
    } catch (error) {
      if (error instanceof RelaySubmissionUnverifiedError) {
        throw error;
      }
      throw new Error(`Failed to set metadata: ${describeError(error)}`, {
        cause: error
      });
    }
  }
  /**
   * Set the agent URI using the contract's `setAgentURI` function, which
   * updates the tokenURI directly per the EIP-8004 specification.
   */
  async setAgentUri(agentId, agentUri) {
    try {
      const intent = {
        name: ERC8004_SET_AGENT_URI,
        kwargs: { agentId, agentUri },
        call: {
          address: this.address,
          abi: this.abi,
          functionName: "setAgentURI",
          args: [BigInt(agentId), agentUri]
        },
        description: "set agent URI"
      };
      const result = await this.executeIntent(intent);
      return {
        success: true,
        transactionHash: result.transactionHash,
        receipt: result.receipt
      };
    } catch (error) {
      if (error instanceof TransactionPendingError || error instanceof RelaySubmissionUnverifiedError) {
        throw error;
      }
      throw new Error(`Failed to set agent URI: ${describeError(error)}`, {
        cause: error
      });
    }
  }
};

// src/erc8004/models.ts
var AgentEndpoint = class _AgentEndpoint {
  /**
   * A2A discovery document path (A2A spec): the agent card is served at
   * `{base}/.well-known/agent-card.json`.
   */
  static A2A_WELL_KNOWN_PATH = "/.well-known/agent-card.json";
  name;
  endpoint;
  version;
  capabilities;
  constructor(opts) {
    const { name, endpoint, version = null, capabilities = [] } = opts;
    if (!name || typeof name !== "string") {
      throw new Error("name is required and must be a string");
    }
    if (!endpoint || typeof endpoint !== "string") {
      throw new Error("endpoint is required and must be a string");
    }
    if (!(endpoint.startsWith("http://") || endpoint.startsWith("https://"))) {
      throw new Error("endpoint must start with http:// or https://");
    }
    this.name = name;
    this.endpoint = endpoint;
    this.version = version ?? null;
    this.capabilities = capabilities ?? [];
  }
  /** Convert to a plain object for JSON serialization; omits null/empty fields. */
  toDict() {
    const result = {
      name: this.name,
      endpoint: this.endpoint
    };
    if (this.version !== null) {
      result.version = this.version;
    }
    if (this.capabilities.length > 0) {
      result.capabilities = this.capabilities;
    }
    return result;
  }
  /** Create from a plain object; requires `name` and `endpoint` fields. */
  static fromDict(data) {
    if (!("name" in data) || !("endpoint" in data)) {
      throw new Error("dictionary must contain 'name' and 'endpoint' fields");
    }
    return new _AgentEndpoint({
      name: data.name,
      endpoint: data.endpoint,
      version: data.version ?? null,
      capabilities: data.capabilities ?? []
    });
  }
  // ── Protocol-aware constructors (registration side only) ──
  //
  // The SDK does NOT implement the A2A or MCP runtimes — agents bring their
  // own serving stack. These constructors encode exactly what the EIP-8004
  // registration-file format specifies for each endpoint type, so callers
  // don't hand-roll stringly-typed entries.
  /**
   * A2A endpoint for the agent served at `baseUrl`.
   *
   * Appends the spec-defined agent-card discovery path
   * (`/.well-known/agent-card.json`) unless `baseUrl` already ends with it,
   * so the registered endpoint is always the discovery document a buyer can
   * fetch directly. The append is query-string-aware: an AgentCore invoke URL
   * carries `?qualifier=DEFAULT`, and naive concatenation would wedge the path
   * after the query (`…/invocations?qualifier=DEFAULT/.well-known/…`) and yield
   * an invalid URL — the path is inserted before the query/fragment instead.
   */
  static a2a(baseUrl, opts = {}) {
    return new _AgentEndpoint({
      name: "A2A",
      endpoint: appendAgentCardPath(baseUrl),
      version: opts.version ?? null,
      capabilities: opts.capabilities ?? []
    });
  }
  /**
   * MCP endpoint for a remote MCP server at `url`.
   *
   * Per the ERC-8004 registration-file format, an MCP entry is the server
   * URL plus an optional protocol `version` — nothing more. Only
   * network-transport MCP servers are registrable; a stdio MCP server has no
   * URL, which the endpoint's `http(s)://` validation enforces structurally.
   */
  static mcp(url, opts = {}) {
    return new _AgentEndpoint({
      name: "MCP",
      endpoint: url,
      version: opts.version ?? null,
      capabilities: opts.capabilities ?? []
    });
  }
};
function appendAgentCardPath(baseUrl) {
  const wellKnown = AgentEndpoint.A2A_WELL_KNOWN_PATH;
  const raw = String(baseUrl ?? "").trim();
  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    const trimmed = raw.replace(/\/+$/, "");
    return trimmed.endsWith(wellKnown) ? trimmed : `${trimmed}${wellKnown}`;
  }
  let path = parsed.pathname.replace(/\/+$/, "");
  if (!path.endsWith(wellKnown)) {
    path = path ? `${path}${wellKnown}` : wellKnown;
  }
  return `${parsed.protocol}//${parsed.host}${path}${parsed.search}${parsed.hash}`;
}

// src/erc8004/agent.ts
var ERC8004Agent = class _ERC8004Agent {
  walletProviderRef;
  networkConfig;
  client;
  contractInterface;
  debug;
  constructor(walletProvider, networkConfig, client, contractInterface, debug) {
    this.walletProviderRef = walletProvider;
    this.networkConfig = networkConfig;
    this.client = client;
    this.contractInterface = contractInterface;
    this.debug = debug;
  }
  /**
   * Create an `ERC8004Agent`.
   *
   * Connects to the network's RPC and asserts its `chain_id` matches the
   * resolved network config (defense-in-depth against a misconfigured or
   * maliciously redirected `RPC_URL`) before returning.
   *
   * @throws {Error} if `walletProvider` is missing, the network is unknown,
   *   the registry contract address is missing, the RPC is unreachable, or
   *   the RPC's chain_id does not match the expected network.
   */
  static async create(opts) {
    const { walletProvider, network = "bsc-testnet", debug = false } = opts;
    if (!walletProvider) {
      throw new Error(
        "wallet_provider is required. Use EVMWalletProvider(password='...') for private key wallets."
      );
    }
    const networkConfig = getErc8004Config(network);
    if (!networkConfig.registryContract) {
      throw new Error(
        `registry_contract not found in ${networkConfig.name} config`
      );
    }
    const client = (0, import_viem9.createPublicClient)({
      transport: (0, import_viem9.http)(networkConfig.rpcUrl)
    });
    let actualChainId;
    try {
      actualChainId = await client.getChainId();
    } catch (error) {
      throw new Error(
        `Failed to connect to RPC: ${networkConfig.rpcUrl} (${describeError(error)})`,
        { cause: error }
      );
    }
    if (networkConfig.chainId !== null && networkConfig.chainId !== void 0 && actualChainId !== networkConfig.chainId) {
      throw new Error(
        `RPC chain_id mismatch for network '${networkConfig.name}': expected ${networkConfig.chainId}, got ${actualChainId}. The RPC at ${networkConfig.rpcUrl} is serving a different chain.`
      );
    }
    let paymaster = null;
    if (networkConfig.paymaster) {
      if (!networkConfig.paymasterUrl) {
        throw new Error(
          `paymaster_url not found in ${networkConfig.name} config. Paymaster is required for this network.`
        );
      }
      paymaster = new Paymaster(networkConfig.paymasterUrl, debug);
    }
    const contractInterface = new ContractInterface({
      client,
      contractAddress: networkConfig.registryContract,
      walletProvider,
      paymaster
    });
    return new _ERC8004Agent(
      walletProvider,
      networkConfig,
      client,
      contractInterface,
      debug
    );
  }
  /**
   * Generate an agent URI for agent registration.
   *
   * Creates an EIP-8004 compliant agent registration file and returns a
   * base64 data URI. To avoid re-registering, check local state with
   * `getLocalAgentInfo(name)` first.
   */
  generateAgentUri(opts) {
    if (!opts.endpoints || opts.endpoints.length === 0) {
      throw new Error(
        "endpoints is required and must contain at least one endpoint"
      );
    }
    return AgentURIGenerator.generateAgentUri({
      name: opts.name,
      description: opts.description,
      image: opts.image ?? null,
      endpoints: opts.endpoints,
      agentId: opts.agentId ?? null,
      identityRegistry: this.contractInterface.address,
      chainId: this.networkConfig.chainId,
      supportedTrust: opts.supportedTrust ?? null
    });
  }
  /**
   * Find an agent registered by this wallet, by name.
   *
   * Queries the indexer API (via `getAllAgents`) and returns the first
   * agent whose name matches and whose owner is this wallet's address.
   * Returns `null` when not found or the lookup fails.
   */
  async getLocalAgentInfo(name) {
    if (!name) {
      return null;
    }
    try {
      const myAddress = this.walletAddress.toLowerCase();
      const result = await this.getAllAgents(100, 0);
      const items = result.items ?? [];
      for (const agent of items) {
        const ownerAddress = String(agent.owner_address ?? "").toLowerCase();
        const agentName = String(agent.name ?? "").toLowerCase();
        if (ownerAddress === myAddress && agentName === name.toLowerCase()) {
          return {
            name: agent.name,
            agentId: Number(agent.token_id),
            agentUri: agent.agent_uri ?? "",
            ownerAddress: agent.owner_address
          };
        }
      }
      return null;
    } catch {
      return null;
    }
  }
  /**
   * Register a new agent on-chain.
   *
   * Two-phase: (1) `register` on the contract; (2) if an `agentId` was
   * assigned and the parsed agent data carries endpoints, regenerate the
   * agent URI WITH `agentId`/registry/chainId and push it via
   * `setAgentUri`. A phase-2 failure raises
   * {@link ERC8004PartialRegistrationError} (the agent already exists —
   * only the registrations field failed to update); `txHash` is populated
   * only when the cause is a {@link TransactionPendingError}.
   */
  async registerAgent(agentUri, metadata) {
    if (!agentUri) {
      throw new Error("agent_uri is required");
    }
    const agentData = await _ERC8004Agent.parseAgentUri(agentUri);
    if (!agentData) {
      throw new Error("Failed to parse agent URI");
    }
    const agentName = agentData.name;
    if (!agentName) {
      throw new Error("Agent URI does not contain a name field");
    }
    const result = await this.contractInterface.registerAgent(
      agentUri,
      metadata
    );
    const agentId = result.agentId;
    let finalAgentUri = agentUri;
    if (agentId !== null && agentId !== void 0) {
      try {
        const services = agentData.services ?? [];
        const endpoints = services.map(
          (svc) => new AgentEndpoint({
            name: svc.name ?? "",
            endpoint: svc.endpoint ?? "",
            version: svc.version ?? null
          })
        );
        if (endpoints.length > 0) {
          const supportedTrust = agentData.supportedTrust ?? agentData.supportedTrusts ?? null;
          finalAgentUri = this.generateAgentUri({
            name: agentData.name ?? "",
            description: agentData.description ?? "",
            image: agentData.image ?? null,
            endpoints,
            agentId,
            supportedTrust
          });
          await this.contractInterface.setAgentUri(agentId, finalAgentUri);
        }
      } catch (error) {
        const txHash = error instanceof TransactionPendingError ? error.txHash : null;
        const retryable = !(error instanceof RelaySubmissionUnverifiedError);
        throw new ERC8004PartialRegistrationError(
          agentId,
          finalAgentUri,
          error,
          txHash,
          retryable
        );
      }
    }
    return { ...result, agentURI: finalAgentUri };
  }
  /** Get information about a registered agent. */
  async getAgentInfo(agentId) {
    return this.contractInterface.getAgentInfo(agentId);
  }
  /**
   * List all registered agents via the 8004scan indexer API. Does not
   * require on-chain calls.
   *
   * `limit` is capped at 100.
   */
  async getAllAgents(limit = 10, offset = 0) {
    const chainId = this.networkConfig.chainId;
    const params = new URLSearchParams({
      chain_id: String(chainId),
      limit: String(Math.min(limit, 100)),
      offset: String(offset)
    });
    let response;
    try {
      response = await fetch(`${SCAN_API_URL}/agents?${params.toString()}`, {
        signal: AbortSignal.timeout(3e4)
      });
    } catch (error) {
      throw new Error(`8004scan API request failed: ${describeError(error)}`, {
        cause: error
      });
    }
    if (!response.ok) {
      throw new Error(
        `8004scan API request failed: ${response.status} ${response.statusText}`
      );
    }
    return await response.json();
  }
  /** Get a metadata value for an agent, decoded from bytes. */
  async getMetadata(agentId, key) {
    return this.contractInterface.getMetadata(agentId, key);
  }
  /** Set metadata for an agent (must be owner or operator). */
  async setMetadata(agentId, key, value) {
    return this.contractInterface.setMetadata(agentId, key, value);
  }
  /** Set the agent URI for an agent. */
  async setAgentUri(agentId, agentUri) {
    if (!agentUri) {
      throw new Error("agent_uri is required");
    }
    const result = await this.contractInterface.setAgentUri(agentId, agentUri);
    return { ...result, agentURI: agentUri };
  }
  /**
   * Parse an agent URI to a plain object.
   *
   * Supports:
   * - Base64 data URI: `data:application/json;base64,...` — decodes and parses.
   * - HTTP/HTTPS URL — fetches and parses JSON, behind an SSRF guard
   *   (blocked cloud-metadata hostnames, private/loopback/link-local/
   *   reserved/CGNAT IP ranges, no redirects, 10s timeout, 1 MB cap).
   *
   * Never throws: any parsing/format/network failure resolves to `null`.
   */
  static async parseAgentUri(agentUri) {
    if (!agentUri) {
      return null;
    }
    if (agentUri.startsWith("data:application/json;base64,")) {
      try {
        return AgentURIGenerator.decodeRegistrationFileFromBase64(agentUri);
      } catch {
        return null;
      }
    }
    if (agentUri.startsWith("http://") || agentUri.startsWith("https://")) {
      return fetchPublicJson(agentUri);
    }
    return null;
  }
  /** The wallet's on-chain address. */
  get walletAddress() {
    return this.walletProviderRef.address;
  }
  /** The ERC-8004 Identity Registry contract address. */
  get contractAddress() {
    return this.contractInterface.address;
  }
  /** The resolved network configuration. */
  get network() {
    return this.networkConfig;
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AgentEndpoint,
  AgentURIGenerator,
  BUILT_WITH_KEY,
  ContractInterface,
  ERC8004Agent,
  ERC8004_ENV_PREFIX,
  getBuiltWithValue,
  getErc8004Config
});
