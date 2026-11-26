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

// src/index.ts
var index_exports = {};
__export(index_exports, {
  ABILoadError: () => ABILoadError,
  AgentEndpoint: () => AgentEndpoint,
  AltanaWalletProvider: () => AltanaWalletProvider,
  BNBAgentError: () => BNBAgentError,
  ConfigurationError: () => ConfigurationError,
  ContractError: () => ContractError,
  ERC8004Agent: () => ERC8004Agent,
  ERC8004PartialRegistrationError: () => ERC8004PartialRegistrationError,
  ERC8183Client: () => ERC8183Client,
  EVMWalletProvider: () => EVMWalletProvider,
  JobError: () => JobError,
  JobPaymentTokenMismatchError: () => JobPaymentTokenMismatchError,
  JobStatus: () => JobStatus,
  NETWORKS: () => NETWORKS,
  NegotiationError: () => NegotiationError,
  NetworkError: () => NetworkError,
  NonceManager: () => NonceManager,
  Paymaster: () => Paymaster,
  PolicyViolation: () => PolicyViolation,
  RelayFallbackFailedError: () => RelayFallbackFailedError,
  RelayRejectedError: () => RelayRejectedError,
  RelaySubmissionUnverifiedError: () => RelaySubmissionUnverifiedError,
  RpcRangeLimitError: () => RpcRangeLimitError,
  SCAN_API_URL: () => SCAN_API_URL,
  SigningPolicy: () => SigningPolicy,
  StorageError: () => StorageError,
  TWAKProvider: () => TWAKProvider,
  TransactionPendingError: () => TransactionPendingError,
  TurnkeyWalletProvider: () => TurnkeyWalletProvider,
  Verdict: () => Verdict,
  WalletProvider: () => WalletProvider,
  X402Signer: () => X402Signer,
  confirmTxUnseen: () => confirmTxUnseen,
  getDefaultReceiptTimeout: () => getDefaultReceiptTimeout,
  getRelayUnseenTimeout: () => getRelayUnseenTimeout,
  loadEnv: () => loadEnv,
  minGasPriceWei: () => minGasPriceWei,
  resolveFallbackRpcUrls: () => resolveFallbackRpcUrls,
  resolveNetwork: () => resolveNetwork,
  setDefaultReceiptTimeout: () => setDefaultReceiptTimeout,
  setMinGasPriceWei: () => setMinGasPriceWei,
  setRelayUnseenTimeout: () => setRelayUnseenTimeout
});
module.exports = __toCommonJS(index_exports);

// src/core/envUtil.ts
function getEnv(key, defaultValue, prefix = "") {
  const fullKey = `${prefix}${key}`;
  const value = process.env[fullKey];
  if (value === void 0 || value === "") {
    return defaultValue;
  }
  return value;
}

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

// src/errors.ts
var BNBAgentError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "BNBAgentError";
  }
};
var ContractError = class extends BNBAgentError {
  constructor(message) {
    super(message);
    this.name = "ContractError";
  }
};
var StorageError = class extends BNBAgentError {
  constructor(message) {
    super(message);
    this.name = "StorageError";
  }
};
var ConfigurationError = class extends BNBAgentError {
  constructor(message) {
    super(message);
    this.name = "ConfigurationError";
  }
};
var ABILoadError = class extends BNBAgentError {
  constructor(message) {
    super(message);
    this.name = "ABILoadError";
  }
};
var NetworkError = class extends BNBAgentError {
  constructor(message) {
    super(message);
    this.name = "NetworkError";
  }
};
var RpcRangeLimitError = class extends NetworkError {
  constructor(message) {
    super(message);
    this.name = "RpcRangeLimitError";
  }
};
var JobError = class extends BNBAgentError {
  constructor(message) {
    super(message);
    this.name = "JobError";
  }
};
var JobPaymentTokenMismatchError = class extends JobError {
  constructor(jobId, expectedToken, actualToken) {
    super(
      `job ${jobId} payment token mismatch: expected ${expectedToken}, got ${actualToken}`
    );
    this.jobId = jobId;
    this.expectedToken = expectedToken;
    this.actualToken = actualToken;
    this.name = "JobPaymentTokenMismatchError";
  }
  jobId;
  expectedToken;
  actualToken;
};
var NegotiationError = class extends BNBAgentError {
  constructor(message) {
    super(message);
    this.name = "NegotiationError";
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
var RelayFallbackFailedError = class extends RelaySubmissionUnverifiedError {
  constructor(txHash, timeoutSeconds, fallbackReason, options) {
    super(
      txHash,
      timeoutSeconds,
      `Relay returned transaction ${txHash} but never broadcast it, and the self-pay fallback could not be sent: ${fallbackReason}. Fund the wallet (tBNB faucet on testnet) and retry, or wait for the relay to recover.`
    );
    this.fallbackReason = fallbackReason;
    this.name = "RelayFallbackFailedError";
    if (options?.cause !== void 0) {
      this.cause = options.cause;
    }
  }
  fallbackReason;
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

// src/networks/addresses.ts
var import_viem = require("viem");
var BSC_MAINNET_CHAIN_ID = 56;
var BSC_TESTNET_CHAIN_ID = 97;
var PAYMENT_TOKEN_EIP712_NAME = "United Stables";
var PAYMENT_TOKEN_EIP712_VERSION = "1";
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
        (0, import_viem.getAddress)(addr)
      ])
    );
    out[chainId] = Object.freeze(checksummed);
  }
  return Object.freeze(out);
}
var BNB_CHAIN_ADDRESSES = build();

// src/core/relayVerifier.ts
var RELAY_VERIFIER_ENDPOINT_TIMEOUT_MS = 3e3;
var RELAY_VERIFIER_QUORUM = 2;
var FALLBACK_RPC_URLS = {
  [BSC_TESTNET_CHAIN_ID]: [
    "https://bsc-testnet-rpc.publicnode.com",
    "https://data-seed-prebsc-1-s1.bnbchain.org:8545",
    "https://data-seed-prebsc-2-s1.bnbchain.org:8545"
  ],
  [BSC_MAINNET_CHAIN_ID]: [
    "https://bsc-rpc.publicnode.com",
    "https://bsc-dataseed1.bnbchain.org",
    "https://bsc-dataseed2.bnbchain.org"
  ]
};
function resolveFallbackRpcUrls(opts) {
  let urls;
  if (opts.fallbackRpcUrls && opts.fallbackRpcUrls.length > 0) {
    urls = opts.fallbackRpcUrls;
  } else {
    const raw = getEnv("BNBAGENT_FALLBACK_RPC_URLS");
    if (raw !== void 0 && raw.trim() !== "") {
      urls = raw.split(",");
    } else {
      urls = FALLBACK_RPC_URLS[opts.chainId] ?? [];
    }
  }
  const primary = rpcOrigin(opts.primaryRpcUrl);
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const entry of urls) {
    const trimmed = entry.trim();
    if (trimmed === "") {
      continue;
    }
    const key = rpcOrigin(trimmed);
    if (key === null) {
      continue;
    }
    if (key === primary || seen.has(key)) {
      continue;
    }
    seen.add(key);
    out.push(trimmed);
  }
  return out;
}
async function confirmTxUnseen(hash, opts) {
  const urls = resolveFallbackRpcUrls(opts);
  if (urls.length === 0) {
    return "inconclusive";
  }
  const probe = opts.probe ?? fetchTxPresence;
  const timeoutMs = opts.perEndpointTimeoutMs ?? RELAY_VERIFIER_ENDPOINT_TIMEOUT_MS;
  const results = await Promise.all(
    urls.map(async (url) => {
      try {
        return await probe(url, hash, timeoutMs);
      } catch {
        return "error";
      }
    })
  );
  const seenCount = results.filter((result) => result === "seen").length;
  const unseenCount = results.filter((result) => result === "unseen").length;
  if (seenCount > 0 && unseenCount > 0) {
    return "inconclusive";
  }
  if (seenCount >= RELAY_VERIFIER_QUORUM) {
    return "seen";
  }
  if (unseenCount >= RELAY_VERIFIER_QUORUM) {
    return "confirmed-unseen";
  }
  return "inconclusive";
}
async function fetchTxPresence(rpcUrl, hash, timeoutMs) {
  try {
    const response = await fetch(rpcUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "eth_getTransactionByHash",
        params: [hash]
      }),
      signal: AbortSignal.timeout(timeoutMs)
    });
    if (!response.ok) {
      return "error";
    }
    const payload = await response.json();
    if (payload.error !== void 0 && payload.error !== null) {
      return "error";
    }
    if (payload.result === null) {
      return "unseen";
    }
    if (typeof payload.result !== "object" || payload.result === void 0 || payload.result === null) {
      return "error";
    }
    const returnedHash = payload.result.hash;
    return typeof returnedHash === "string" && returnedHash.toLowerCase() === hash.toLowerCase() ? "seen" : "error";
  } catch {
    return "error";
  }
}
function rpcOrigin(url) {
  if (!url) return null;
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed.origin.toLowerCase();
  } catch {
    return null;
  }
}

// src/erc8004/agent.ts
var import_viem9 = require("viem");

// src/constants.ts
var SCAN_API_URL = "https://www.8004scan.io/api/v1";

// src/core/paymaster.ts
var import_viem3 = require("viem");

// src/core/rpcError.ts
var import_viem2 = require("viem");
function rpcErrorReason(error) {
  const seen = /* @__PURE__ */ new Set();
  let reason = "";
  let current = error;
  while (current && typeof current === "object" && !seen.has(current)) {
    seen.add(current);
    const value = current;
    const text2 = typeof value.details === "string" ? value.details : value.message;
    if (typeof text2 === "string") {
      reason = text2.split(/\n\s*\n|\n(?:URL|Request body|Details):/u)[0] ?? "";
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
    return (0, import_viem3.numberToHex)(value);
  }
  if (value instanceof Uint8Array) {
    return value.length > 0 ? (0, import_viem3.bytesToHex)(value) : defaultValue;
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
    return (0, import_viem3.getAddress)(address);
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
      const errorCode2 = result.error.code ?? -1;
      console.error(`RPC error [${errorCode2}]: ${errorMsg}`);
      if (result.error.data) {
        console.error(`Error data: ${JSON.stringify(result.error.data)}`);
      }
      throw new PaymasterRequestError(
        `RPC error [${errorCode2}]: ${errorMsg}`,
        "rpc",
        errorCode2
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
    const checksummed = (0, import_viem3.getAddress)(prefixed);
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
var import_viem4 = require("viem");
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
    const checksummed = (0, import_viem4.getAddress)(account);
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
function setMinGasPriceWei(wei) {
  if (wei <= 0n) {
    throw new Error("min gas price must be positive");
  }
  minGasPriceOverride = wei;
}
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
function setDefaultReceiptTimeout(seconds) {
  if (seconds <= 0) {
    throw new Error("receipt timeout must be positive");
  }
  receiptTimeoutOverride = Math.trunc(seconds);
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
function setRelayUnseenTimeout(seconds) {
  if (seconds < 0) {
    throw new Error("relay unseen timeout must be >= 0");
  }
  relayUnseenTimeoutOverride = Math.trunc(seconds);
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
function isInsufficientFundsError(error) {
  return describeError(error).toLowerCase().includes("insufficient funds");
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
  const text2 = describeError(error).trim();
  return text2.includes("'0x'") || /,\s*'0x'\)$/.test(text2) || text2 === "0x";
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
function keccakOfText(text2) {
  return (0, import_viem6.keccak256)((0, import_viem6.toBytes)(text2));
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
var ERC8183_CREATE_JOB = "erc8183.create_job";
var ERC8183_CREATE_JOB_WITH_TOKEN = "erc8183.create_job_with_token";
var ERC8183_SET_PROVIDER = "erc8183.set_provider";
var ERC8183_SET_BUDGET = "erc8183.set_budget";
var ERC8183_FUND = "erc8183.fund";
var ERC8183_SUBMIT = "erc8183.submit";
var ERC8183_COMPLETE = "erc8183.complete";
var ERC8183_REJECT = "erc8183.reject";
var ERC8183_CLAIM_REFUND = "erc8183.claim_refund";
var ERC8183_REGISTER_JOB = "erc8183.register_job";
var ERC8183_SETTLE = "erc8183.settle";
var ERC8183_MARK_EXPIRED = "erc8183.mark_expired";
var ERC8183_DISPUTE = "erc8183.dispute";
var ERC8183_VOTE_REJECT = "erc8183.vote_reject";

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

// src/wallets/capabilities.ts
var SIGN_MESSAGE = "sign.message";
var SIGN_TRANSACTION = "sign.transaction";
var SIGN_TYPED_DATA = "sign.typed_data";
var CALLS_ARBITRARY = "calls.arbitrary";
var BROADCAST_SELF = "broadcast.self";
var INTENTS_ERC8004 = "intents.erc8004";
var INTENTS_ERC8183 = "intents.erc8183";
var X402_PAY = "x402.pay";
var PAYMASTER_SPONSOR = "paymaster.sponsor";

// src/wallets/errors.ts
var UnsupportedWalletOperation = class extends Error {
  constructor(capabilityOrOperation, opts) {
    let message = capabilityOrOperation;
    if (opts?.reason) {
      message = `${capabilityOrOperation}: ${opts.reason}.`;
    }
    if (opts?.alternative) {
      message += ` Alternative: ${opts.alternative}.`;
    }
    if (opts?.ref) {
      message += ` (ref: ${opts.ref})`;
    }
    super(message);
    this.name = "UnsupportedWalletOperation";
  }
};
var WalletIdentityMismatch = class extends Error {
  expected;
  actual;
  constructor(opts) {
    super(
      `wallet identity mismatch: expected ${opts.expected} but the wallet reports ${opts.actual}. The key material backing this wallet is not the pinned identity \u2014 most often a stale or wrong secret-bundle version (e.g. the TWAK_WALLET_JSON entry) was materialized. Refusing to operate under a drifted on-chain identity.`
    );
    this.name = "WalletIdentityMismatch";
    this.expected = opts.expected;
    this.actual = opts.actual;
  }
};

// src/wallets/localExecutor.ts
var import_viem10 = require("viem");
var USER_AGENT_HEADERS = { UserAgent: "bnbagent/v1.0.0" };
var LocalExecutor = class {
  client;
  walletProvider;
  paymaster;
  receiptTimeout;
  relayUnseenTimeout;
  selfPayFallback;
  fallbackRpcUrls;
  confirmTxUnseen;
  constructor(opts) {
    this.client = opts.client;
    this.walletProvider = opts.walletProvider;
    this.paymaster = opts.paymaster ?? null;
    this.receiptTimeout = opts.receiptTimeout ?? null;
    this.relayUnseenTimeout = opts.relayUnseenTimeout ?? null;
    this.selfPayFallback = opts.selfPayFallback ?? true;
    this.fallbackRpcUrls = opts.fallbackRpcUrls ?? null;
    this.confirmTxUnseen = opts.confirmTxUnseen ?? confirmTxUnseen;
  }
  /** Execute an intent's mechanical `call`. */
  async execute(intent) {
    const call = intent.call;
    if (!call) {
      const label = intent.name ?? intent.description ?? "None";
      throw new Error(
        `LocalExecutor requires Intent.call (a web3 ContractFunction); got None for intent '${label}'`
      );
    }
    const description = intent.description ?? intent.name ?? "transaction";
    const account = this.walletProvider.address;
    const to = call.address;
    const value = intent.value ?? 0n;
    const data = (0, import_viem10.encodeFunctionData)({
      abi: call.abi,
      functionName: call.functionName,
      args: call.args
    });
    const gas = intent.gas ?? await estimateGasLimit(
      this.client,
      { account, to, data, value, skipPreflight: false },
      { logPrefix: "[LocalExecutor]" }
    );
    if (this.paymaster) {
      let sponsored;
      try {
        sponsored = await this.trySponsored({
          paymaster: this.paymaster,
          account,
          to,
          data,
          value,
          gas,
          description
        });
      } catch (error) {
        if (error instanceof RelayRejectedError && error.definite) {
          console.warn(
            `[LocalExecutor] relay rejected ${description} (${error.reason}); self-paying`
          );
          sponsored = null;
        } else {
          throw error;
        }
      }
      if (sponsored) {
        const timeoutSeconds = this.receiptTimeout ?? getDefaultReceiptTimeout();
        try {
          return await waitForReceiptAndInterpret(
            this.client,
            sponsored.hash,
            timeoutSeconds,
            {
              requireTransactionSeen: true,
              unseenAbortSeconds: this.relayUnseenTimeout ?? void 0
            }
          );
        } catch (error) {
          if (error instanceof RelaySubmissionUnverifiedError && this.selfPayFallback) {
            const verdict = await this.secondaryConfirmation(
              sponsored.hash,
              sponsored.tx.chainId
            );
            if (verdict === "seen") {
              console.warn(
                `[LocalExecutor] primary RPC never saw relay tx ${sponsored.hash}, but the fallback RPC quorum can see it; waiting out the receipt instead of self-paying.`
              );
              return await waitForReceiptAndInterpret(
                this.client,
                sponsored.hash,
                timeoutSeconds
              );
            }
            error.secondaryRpcResult = verdict;
            if (verdict === "inconclusive") {
              console.warn(
                `[LocalExecutor] fallback RPC quorum could not determine whether relay tx ${sponsored.hash} is visible; refusing the self-pay fallback to avoid an unverified second broadcast.`
              );
              throw error;
            }
            return await this.selfPayAfterUnverifiedRelay(
              sponsored,
              error,
              timeoutSeconds,
              description
            );
          }
          throw error;
        }
      }
    }
    return sendSelfPayTx({
      client: this.client,
      walletProvider: this.walletProvider,
      to,
      data,
      value,
      gas,
      receiptTimeoutSeconds: this.receiptTimeout ?? void 0,
      logPrefix: "[LocalExecutor]"
    });
  }
  /**
   * Attempt a paymaster-sponsored broadcast.
   *
   * Returns the tracked tx hash plus the (pre-zero-gasPrice) signed request on
   * success, or `null` when the tx is not sponsorable or the paymaster is
   * unreachable — the caller then falls back to self-pay. The request is
   * returned so that, if the relay accepts the hash but never broadcasts it,
   * the caller can re-sign the SAME nonce/payload as a self-paid transaction.
   * A genuine pre-flight revert propagates (self-pay could not fix it either).
   * The sponsored *send* itself is never retried into a self-pay fallback, to
   * avoid any double-broadcast risk once submitted.
   */
  async trySponsored(params) {
    const { paymaster, account, to, data, value, gas, description } = params;
    let nonce;
    try {
      nonce = await paymaster.ethGetTransactionCount(account, "pending");
    } catch (error) {
      console.warn(
        `[LocalExecutor] paymaster nonce fetch failed for ${description} (${describeError(error)}); self-paying`
      );
      return null;
    }
    const chainId = await this.client.getChainId();
    let gasPrice;
    try {
      const networkGasPrice = await this.client.getGasPrice();
      gasPrice = maxBigint(networkGasPrice, minGasPriceWei(chainId));
    } catch {
      gasPrice = minGasPriceWei(chainId);
    }
    const tx = {
      from: account,
      to,
      data,
      value,
      gas,
      gasPrice,
      nonce,
      chainId
    };
    const preflight = await preflightCall(this.client, {
      account,
      to,
      data,
      value,
      gas
    });
    if (preflight.kind === "timeout") {
      console.warn(
        `[LocalExecutor] Pre-flight eth_call timed out for ${description}, proceeding`
      );
    } else if (preflight.kind === "error") {
      if (isOpaqueRevert(preflight.error)) {
        console.warn(
          `[LocalExecutor] Pre-flight returned opaque 0x revert for ${description}, proceeding`
        );
      } else {
        throw new Error(
          `Transaction would revert: ${describeError(preflight.error)}`
        );
      }
    }
    let sponsorable;
    try {
      sponsorable = await paymaster.isSponsorable({
        to,
        from: account,
        value,
        data,
        gas
      });
    } catch (error) {
      console.warn(
        `[LocalExecutor] isSponsorable check failed for ${description} (${describeError(error)}); self-paying`
      );
      return null;
    }
    if (!sponsorable) {
      console.info(
        `[LocalExecutor] ${description} is not sponsorable on this network; self-paying gas`
      );
      return null;
    }
    const sponsoredTx = {
      ...tx,
      gasPrice: 0n
    };
    const signed = await this.walletProvider.signTransaction(sponsoredTx);
    const signedTxHash = (0, import_viem10.keccak256)(normalizeHash(signed.rawTransaction));
    let rawHash;
    try {
      rawHash = await paymaster.ethSendRawTransaction(signed.rawTransaction, {
        ...USER_AGENT_HEADERS
      });
    } catch (error) {
      if (error instanceof RelayRejectedError && !error.definite) {
        return { hash: signedTxHash, tx };
      }
      throw error;
    }
    const relayHash = normalizeHash(rawHash);
    if (relayHash.toLowerCase() !== signedTxHash.toLowerCase()) {
      console.warn(
        `[LocalExecutor] paymaster returned tx hash ${relayHash}, which does not match the signed transaction hash ${signedTxHash}; tracking the signed hash`
      );
      return { hash: signedTxHash, tx };
    }
    return { hash: relayHash, tx };
  }
  /**
   * Recover from a sponsored broadcast the relay accepted but never put
   * on-chain: re-sign the SAME nonce as a self-paid transaction and broadcast
   * it directly. Same nonce is the safety property — at most one of the relay
   * tx and the self-pay tx can ever land, so this can never double-execute.
   *
   * Races are handled at three points: a final re-check before re-signing, a
   * re-check if the direct broadcast hits a nonce conflict (the relay tx
   * surfaced late), and a re-check if the self-pay tx stays pending (the relay
   * tx won). A wallet with no gas surfaces as {@link RelayFallbackFailedError}.
   */
  async selfPayAfterUnverifiedRelay(sponsored, relayError, timeoutSeconds, description) {
    const { hash: relayHash, tx } = sponsored;
    const account = this.walletProvider.address;
    const alreadyLanded = await this.relayTxOutcome(relayHash, timeoutSeconds);
    if (alreadyLanded) {
      return alreadyLanded;
    }
    console.warn(
      `[LocalExecutor] MegaFuel relay accepted ${description} (tx ${relayHash}) but the chain RPC never saw it within ${relayError.timeoutSeconds}s; re-signing nonce ${tx.nonce} as a SELF-PAID transaction \u2014 gas will be charged to ${account}.`
    );
    let gasPrice;
    try {
      const networkGasPrice = await this.client.getGasPrice();
      gasPrice = maxBigint(
        networkGasPrice * 12n / 10n,
        minGasPriceWei(tx.chainId)
      );
    } catch {
      gasPrice = minGasPriceWei(tx.chainId);
    }
    const signed = await this.walletProvider.signTransaction({
      ...tx,
      gasPrice
    });
    let selfPayHash;
    try {
      selfPayHash = await this.client.sendRawTransaction({
        serializedTransaction: signed.rawTransaction
      });
    } catch (error) {
      if (isInsufficientFundsError(error)) {
        throw new RelayFallbackFailedError(
          relayHash,
          relayError.timeoutSeconds,
          `wallet ${account} has insufficient BNB for gas`,
          { cause: error }
        );
      }
      if (isNonceError(error)) {
        const raced = await this.relayTxOutcome(relayHash, timeoutSeconds);
        if (raced) {
          return raced;
        }
        throw relayError;
      }
      throw new RelayFallbackFailedError(
        relayHash,
        relayError.timeoutSeconds,
        describeError(error),
        { cause: error }
      );
    }
    NonceManager.forAccount(
      this.client,
      account
    ).reset();
    try {
      return await waitForReceiptAndInterpret(
        this.client,
        selfPayHash,
        timeoutSeconds
      );
    } catch (error) {
      if (error instanceof TransactionPendingError) {
        const raced = await this.relayTxOutcome(relayHash, timeoutSeconds);
        if (raced) {
          return raced;
        }
      }
      throw error;
    }
  }
  /**
   * Run the multi-RPC secondary confirmation for an unverified relay hash.
   * Never throws — a verifier failure degrades to `"inconclusive"` so the
   * self-pay safety net cannot be disabled by third-party RPC downtime.
   */
  async secondaryConfirmation(hash, chainId) {
    const transport = this.client.transport;
    try {
      return await this.confirmTxUnseen(hash, {
        chainId,
        primaryRpcUrl: typeof transport?.url === "string" ? transport.url : void 0,
        fallbackRpcUrls: this.fallbackRpcUrls
      });
    } catch {
      return "inconclusive";
    }
  }
  /**
   * Single-shot check of whether `relayHash` actually made it on-chain:
   * returns its {@link TxResult} if a receipt exists, or waits out the receipt
   * if the tx is at least visible in the mempool. Returns `null` when the tx
   * is neither mined nor seen. A reverted receipt throws.
   */
  async relayTxOutcome(relayHash, timeoutSeconds) {
    let receipt;
    try {
      receipt = await this.client.getTransactionReceipt({ hash: relayHash });
    } catch {
      receipt = null;
    }
    if (receipt) {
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
    let seen = false;
    try {
      await this.client.getTransaction({ hash: relayHash });
      seen = true;
    } catch {
      seen = false;
    }
    if (seen) {
      return await waitForReceiptAndInterpret(
        this.client,
        relayHash,
        timeoutSeconds
      );
    }
    return null;
  }
};
function isNonceError(error) {
  const text2 = describeError(error).toLowerCase();
  return NONCE_ERROR_PATTERNS.some((pattern) => text2.includes(pattern));
}
function normalizeHash(hash) {
  return hash.startsWith("0x") ? hash : `0x${hash}`;
}

// src/wallets/walletProvider.ts
var SIGN_METHOD_CAPABILITIES = [
  [SIGN_MESSAGE, "signMessage"],
  [SIGN_TRANSACTION, "signTransaction"],
  [SIGN_TYPED_DATA, "signTypedData"]
];
var WalletProvider = class _WalletProvider {
  /**
   * Stable, lowercase identifier for this provider kind (`"evm"`, `"twak"`,
   * `"mpc"`, ...). Used by the wallet factory to select an implementation
   * and by {@link describe} for uniform introspection. Concrete providers
   * override it; third-party subclasses keep the default.
   *
   * Studio config uses `"evm-local"` for {@link EVMWalletProvider}
   * (`kind === "evm"`). Route gates that accept a kind string must treat
   * those two as the same local keystore wallet.
   */
  static kind = "custom";
  /**
   * Whether this wallet owns the ERC-8183 funding allowance lifecycle.
   * `false` for pure signers — the SDK manages the allowance and sends a
   * separate `approve` before `fund`. A self-broadcasting backend sets this
   * to `true` so the SDK skips its own allowance top-up; the backend may
   * bundle approval or require a trusted admin to pre-provision it.
   */
  fundBundlesApproval = false;
  /**
   * Non-`sign.*` capabilities this provider declares (execution- and
   * service-side bits like `calls.arbitrary` or `broadcast.self`). Concrete
   * providers set this; `sign.*` values are never listed here — they are
   * auto-derived by {@link capabilities}.
   */
  extraCapabilities = /* @__PURE__ */ new Set();
  /** Instance accessor mirroring the constructor's static `kind`. */
  get kind() {
    return this.constructor.kind;
  }
  /**
   * Human-readable description of *where this wallet's key lives*.
   *
   * There is no single shared key store across providers — each owns its
   * own custody (the SDK keystore directory, an external CLI's keychain, a
   * remote MPC enclave, ...). This property gives a uniform way to answer
   * "where is my key?" without unifying the underlying storage. Returns
   * `null` when the location is unknown or not applicable.
   */
  get keyLocation() {
    return null;
  }
  /**
   * Whether durable key material already backs this provider.
   *
   * Defaults to `true` (a constructed provider is assumed usable).
   * Providers with an on-disk or external store override this to report
   * whether the wallet has actually been created and persisted, so callers
   * can implement a uniform "get-or-create" flow. Implementations MUST NOT
   * throw — they return `false` when existence cannot be confirmed.
   */
  exists() {
    return true;
  }
  /**
   * The set of capability strings this wallet supports.
   *
   * Values come from `./capabilities` (an open set — third parties may add
   * vendor-namespaced strings; consumers ignore unknown values and treat
   * absence as unsupported).
   *
   * `sign.*` values are **auto-derived from method overrides**: a provider
   * that implements `signMessage` / `signTransaction` / `signTypedData`
   * declares the matching capability by that override alone, so declaration
   * cannot drift from behavior. Corollary (the don't-override-to-raise
   * discipline): never override a `sign*` method just to raise — the base
   * default already raises a descriptive {@link UnsupportedWalletOperation},
   * and an override-to-raise would falsely claim the capability. Everything
   * else comes from the provider's `extraCapabilities`.
   */
  capabilities() {
    const derived = /* @__PURE__ */ new Set();
    for (const [capability, method] of SIGN_METHOD_CAPABILITIES) {
      if (this[method] !== _WalletProvider.prototype[method]) {
        derived.add(capability);
      }
    }
    for (const extra of this.extraCapabilities) {
      derived.add(extra);
    }
    return derived;
  }
  /** Whether `capability` is in {@link capabilities} (membership test). */
  supports(capability) {
    return this.capabilities().has(capability);
  }
  /**
   * Return a uniform, non-sensitive summary of this wallet.
   *
   * Never includes private key material.
   */
  describe() {
    let address;
    try {
      address = this.address;
    } catch {
      address = null;
    }
    return {
      kind: this.kind,
      address,
      keyLocation: this.keyLocation,
      exists: this.exists(),
      capabilities: [...this.capabilities()].sort()
    };
  }
  /**
   * Return the {@link IntentExecutor} that runs operations for this wallet.
   *
   * This makes execution polymorphic, so callers never special-case wallet
   * kinds. The default wraps this signer in a `LocalExecutor` that builds,
   * signs and broadcasts via the provided `context` — the path every
   * pure-signing wallet (EVM, hardware, ...) shares.
   *
   * A self-broadcasting wallet (one that owns the broadcast step, e.g. a
   * CLI-backed backend) overrides this to return itself.
   *
   * The default requires the `sign.transaction` capability and throws
   * {@link UnsupportedWalletOperation} at this construction point — before
   * any intent runs — when it is absent.
   */
  makeExecutor(context) {
    if (!this.supports(SIGN_TRANSACTION)) {
      throw new UnsupportedWalletOperation(SIGN_TRANSACTION, {
        reason: "the default executor signs transactions locally",
        alternative: "self-broadcasting wallets must override makeExecutor() to return their own IntentExecutor"
      });
    }
    return new LocalExecutor({
      client: context.client,
      walletProvider: this,
      paymaster: context.paymaster ?? null,
      receiptTimeout: context.receiptTimeout ?? null,
      relayUnseenTimeout: context.relayUnseenTimeout ?? null,
      fallbackRpcUrls: context.fallbackRpcUrls ?? null
    });
  }
  /**
   * Return the x402 payer for this wallet.
   *
   * The default is a **capability gate**, not dead code — the same pattern
   * as the `sign*` defaults: wallets without a payment backend get a
   * descriptive refusal at composition time, and a delegated backend (e.g.
   * twak) overrides this to return its own payer. `payerKwargs` are
   * forwarded verbatim to the payer constructor, so payer-specific options
   * never freeze this signature.
   */
  makeX402Payer(payerKwargs) {
    void payerKwargs;
    throw new UnsupportedWalletOperation(X402_PAY, {
      reason: `the '${this.kind}' wallet has no x402 payment backend in the SDK yet`,
      alternative: "wallets with sign.typed_data can use X402Signer directly today; a local payer that upgrades this default is planned"
    });
  }
  /**
   * Sign a transaction.
   *
   * The default throws {@link UnsupportedWalletOperation}; implementing this
   * method declares the `sign.transaction` capability.
   */
  async signTransaction(tx) {
    void tx;
    throw new UnsupportedWalletOperation(SIGN_TRANSACTION, {
      reason: `the '${this.kind}' wallet does not implement raw-transaction signing`,
      alternative: "use a wallet whose capabilities() include 'sign.transaction', or route high-level operations through the wallet's own executor (makeExecutor() / execute(Intent(...)))"
    });
  }
  /**
   * Sign a message using EIP-191 personal sign.
   *
   * The default throws {@link UnsupportedWalletOperation}; implementing this
   * method declares the `sign.message` capability.
   *
   * `messageHash` on the returned {@link SignatureResult} is the **EIP-191
   * personal-sign digest** (`keccak256("\x19Ethereum Signed Message:\n" ||
   * len || message)`) — not interchangeable with the digest returned by
   * `signTypedData`.
   */
  async signMessage(message) {
    void message;
    throw new UnsupportedWalletOperation(SIGN_MESSAGE, {
      reason: `the '${this.kind}' wallet does not implement EIP-191 personal-sign`,
      alternative: "use a wallet whose capabilities() include 'sign.message'"
    });
  }
  /**
   * Sign typed structured data per EIP-712.
   *
   * The default throws {@link UnsupportedWalletOperation}; implementing this
   * method declares the `sign.typed_data` capability.
   *
   * Used for protocols requiring signed structured payloads — EIP-3009
   * transferWithAuthorization (x402 micropay), ERC-8183 negotiate quotes,
   * permit2, etc. The signing key never leaves the wallet implementation.
   *
   * `messageHash` on the returned {@link SignatureResult} is the **EIP-712
   * typed-data digest** (`keccak256("\x19\x01" || domainSeparator ||
   * hashStruct(message))`) — not the EIP-191 digest returned by
   * `signMessage`. This is the value that on-chain `ecrecover` will use
   * against this signature.
   */
  async signTypedData(domain, types, message) {
    void domain;
    void types;
    void message;
    throw new UnsupportedWalletOperation(SIGN_TYPED_DATA, {
      reason: `the '${this.kind}' wallet does not implement EIP-712 typed-data signing`,
      alternative: "use a wallet whose capabilities() include 'sign.typed_data', or a delegated flow that signs internally (e.g. the x402 payer path for payments)"
    });
  }
};

// src/wallets/evmWalletProvider.ts
var import_node_fs = require("fs");
var import_node_os = require("os");
var import_node_path = require("path");
var import_utils2 = require("@noble/hashes/utils");
var import_viem15 = require("viem");
var import_accounts2 = require("viem/accounts");

// src/signing/checks.ts
var import_viem13 = require("viem");

// src/utils/errorMessages.ts
var MAX_VALUE_LENGTH = 64;
function describeValue(value) {
  if (value === null || value === void 0) return "None";
  if (typeof value === "object") {
    return Array.isArray(value) ? "[Array]" : "[Object]";
  }
  if (typeof value === "function") return "[Function]";
  if (typeof value === "symbol") return "[Symbol]";
  const text2 = String(value);
  const shown = text2.length > MAX_VALUE_LENGTH ? `${text2.slice(0, MAX_VALUE_LENGTH)}\u2026(${text2.length} chars)` : text2;
  if (typeof value !== "string") return shown;
  return JSON.stringify(shown).replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}
function summarizeParserError(error) {
  return new Error(
    describeValue(error instanceof Error ? error.message : error)
  );
}

// src/signing/errors.ts
var PolicyViolation = class extends Error {
  reason;
  primaryType;
  chainId;
  verifyingContract;
  constructor(reason, opts = {}) {
    const parts = [reason];
    if (opts.primaryType) {
      parts.push(`primary_type=${opts.primaryType}`);
    }
    if (opts.chainId !== void 0) {
      parts.push(`chain_id=${opts.chainId}`);
    }
    if (opts.verifyingContract) {
      parts.push(`verifyingContract=${opts.verifyingContract}`);
    }
    super(parts.join("; "));
    this.name = "PolicyViolation";
    this.reason = reason;
    this.primaryType = opts.primaryType;
    this.chainId = opts.chainId;
    this.verifyingContract = opts.verifyingContract;
  }
};

// src/signing/policy.ts
var import_viem12 = require("viem");

// src/networks/assets.ts
var import_viem11 = require("viem");
var AssetId = Object.freeze({
  U: "U",
  TEST_U: "TEST_U",
  USD1: "USD1",
  BINANCE_PEG_USDC: "BINANCE_PEG_USDC",
  BINANCE_PEG_USDT: "BINANCE_PEG_USDT",
  TEST_USDC: "TEST_USDC",
  TEST_USDT: "TEST_USDT"
});
var PaymentAssetUnavailableError = class extends Error {
  chainId;
  assetId;
  constructor(chainId, assetId) {
    super(`AssetId ${assetId} is unavailable on chain_id=${chainId}`);
    this.name = "PaymentAssetUnavailableError";
    this.chainId = chainId;
    this.assetId = assetId;
  }
};
var CANONICAL_IDS = new Set(Object.values(AssetId));
function parseAssetId(value) {
  if (!CANONICAL_IDS.has(value)) {
    throw new Error(`unknown canonical AssetId: ${JSON.stringify(value)}`);
  }
  return value;
}
var AssetCatalog = class {
  #metadataByKey = /* @__PURE__ */ new Map();
  #metadataByAddress = /* @__PURE__ */ new Map();
  #activeByKey = /* @__PURE__ */ new Map();
  #activeByAddress = /* @__PURE__ */ new Map();
  #activeB402ByKey = /* @__PURE__ */ new Map();
  #activeB402ByAddress = /* @__PURE__ */ new Map();
  #activeByChain = /* @__PURE__ */ new Map();
  #metadataChains = /* @__PURE__ */ new Set();
  constructor(assets) {
    const mutableActiveByChain = /* @__PURE__ */ new Map();
    for (const input of assets) {
      const assetId = parseAssetId(input.assetId);
      const key = `${input.chainId}:${assetId}`;
      if (this.#metadataByKey.has(key)) {
        throw new Error(
          `duplicate catalog key: chain_id=${input.chainId}, asset_id=${assetId}`
        );
      }
      const address = (0, import_viem11.getAddress)(input.address);
      if (address !== input.address) {
        throw new Error(`catalog address is not checksummed: ${input.address}`);
      }
      const availability = input.availability ?? "active";
      validateAvailability(input, availability, address);
      const b402Kinds = validateB402Metadata(input);
      const b402Address = (0, import_viem11.getAddress)(input.b402Address ?? address);
      if (b402Address !== (input.b402Address ?? address)) {
        throw new Error(
          `catalog B402 address is not checksummed: ${input.b402Address ?? address}`
        );
      }
      const b402Decimals = input.b402Decimals ?? input.decimals;
      if (!Number.isInteger(b402Decimals) || b402Decimals < 0) {
        throw new Error("catalog B402 decimals must be a non-negative integer");
      }
      const addressKey = `${input.chainId}:${address.toLowerCase()}`;
      if (this.#metadataByAddress.has(addressKey)) {
        throw new Error(
          `duplicate catalog address: chain_id=${input.chainId}, address=${address}`
        );
      }
      const asset = Object.freeze({
        ...input,
        assetId,
        address,
        b402Address,
        b402Decimals,
        availability,
        b402Methods: Object.freeze([...input.b402Methods]),
        b402Kinds: Object.freeze(
          b402Kinds.map((kind) => Object.freeze({ ...kind }))
        ),
        eip3009Domain: input.eip3009Domain === null ? null : Object.freeze({ ...input.eip3009Domain })
      });
      this.#metadataByKey.set(key, asset);
      this.#metadataByAddress.set(addressKey, asset);
      this.#metadataChains.add(asset.chainId);
      if (asset.availability === "active") {
        if (b402Address.toLowerCase() === ZERO_ADDRESS) {
          throw new Error("active B402 asset cannot use zero address");
        }
        const b402AddressKey = `${asset.chainId}:${b402Address.toLowerCase()}`;
        if (this.#activeB402ByAddress.has(b402AddressKey)) {
          throw new Error(
            `duplicate catalog B402 address: chain_id=${asset.chainId}, address=${b402Address}`
          );
        }
        const b402Asset = Object.freeze({
          ...asset,
          address: b402Address,
          decimals: b402Decimals
        });
        this.#activeByKey.set(key, asset);
        this.#activeByAddress.set(addressKey, asset);
        this.#activeB402ByKey.set(key, b402Asset);
        this.#activeB402ByAddress.set(b402AddressKey, b402Asset);
        const chainAssets = mutableActiveByChain.get(asset.chainId) ?? [];
        chainAssets.push(asset);
        mutableActiveByChain.set(asset.chainId, chainAssets);
      }
    }
    for (const chainId of this.#metadataChains) {
      this.#activeByChain.set(
        chainId,
        Object.freeze([...mutableActiveByChain.get(chainId) ?? []])
      );
    }
    Object.freeze(this);
  }
  #requireChain(chainId) {
    if (!this.#metadataChains.has(chainId)) {
      throw new Error(`no asset catalog registered for chain_id=${chainId}`);
    }
  }
  get(chainId, assetId) {
    const asset = this.getMetadata(chainId, assetId);
    if (asset.availability === "placeholder") {
      throw new PaymentAssetUnavailableError(chainId, asset.assetId);
    }
    const activeAsset = this.#activeByKey.get(`${chainId}:${asset.assetId}`);
    if (activeAsset === void 0) {
      throw new Error(
        `AssetId ${asset.assetId} is not available on chain_id=${chainId}`
      );
    }
    return activeAsset;
  }
  getMetadata(chainId, assetId) {
    this.#requireChain(chainId);
    const canonical = parseAssetId(assetId);
    const asset = this.#metadataByKey.get(`${chainId}:${canonical}`);
    if (asset === void 0) {
      throw new Error(
        `AssetId ${canonical} is not available on chain_id=${chainId}`
      );
    }
    return asset;
  }
  byAddress(chainId, inputAddress) {
    this.#requireChain(chainId);
    let address;
    try {
      address = (0, import_viem11.getAddress)(inputAddress);
    } catch (error) {
      throw new Error(
        `asset address ${JSON.stringify(inputAddress)} is not registered on chain_id=${chainId}`,
        { cause: error }
      );
    }
    const asset = this.#activeByAddress.get(
      `${chainId}:${address.toLowerCase()}`
    );
    if (asset === void 0) {
      throw new Error(
        `asset address ${JSON.stringify(inputAddress)} is not registered on chain_id=${chainId}`
      );
    }
    return asset;
  }
  getB402(chainId, assetId) {
    const asset = this.get(chainId, assetId);
    const b402Asset = this.#activeB402ByKey.get(`${chainId}:${asset.assetId}`);
    if (b402Asset === void 0) {
      throw new Error(
        `AssetId ${asset.assetId} is not available on B402 chain_id=${chainId}`
      );
    }
    return b402Asset;
  }
  byB402Address(chainId, inputAddress) {
    this.#requireChain(chainId);
    let address;
    try {
      address = (0, import_viem11.getAddress)(inputAddress);
    } catch (error) {
      throw new Error(
        `B402 asset address ${JSON.stringify(inputAddress)} is not registered on chain_id=${chainId}`,
        { cause: error }
      );
    }
    const asset = this.#activeB402ByAddress.get(
      `${chainId}:${address.toLowerCase()}`
    );
    if (asset === void 0) {
      throw new Error(
        `B402 asset address ${JSON.stringify(inputAddress)} is not registered on chain_id=${chainId}`
      );
    }
    return asset;
  }
  list(chainId) {
    this.#requireChain(chainId);
    const assets = this.#activeByChain.get(chainId);
    if (assets === void 0) {
      throw new Error(`no asset catalog registered for chain_id=${chainId}`);
    }
    return assets;
  }
};
var ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";
function validateAvailability(input, availability, address) {
  if (availability !== "active" && availability !== "placeholder") {
    throw new Error("unknown payment asset availability");
  }
  if (availability === "active") {
    if (address.toLowerCase() === ZERO_ADDRESS) {
      throw new Error("active asset cannot use zero address");
    }
    return;
  }
  if (address.toLowerCase() !== ZERO_ADDRESS) {
    throw new Error("placeholder asset must use zero address");
  }
  if (input.b402Methods.length > 0 || (input.b402Kinds?.length ?? 0) > 0) {
    throw new Error("placeholder asset cannot declare B402 methods");
  }
  if (input.eip3009Domain !== null) {
    throw new Error("placeholder asset cannot declare an EIP-3009 domain");
  }
  if (input.isDefault) {
    throw new Error("placeholder asset cannot be the default asset");
  }
}
var B402_TRANSFER_METHODS = /* @__PURE__ */ new Set([
  "eip3009",
  "permit2-exact"
]);
function validateB402Metadata(input) {
  const methods = input.b402Methods;
  if (new Set(methods).size !== methods.length) {
    throw new Error("duplicate B402 method in asset catalog");
  }
  if (methods.some((method) => !B402_TRANSFER_METHODS.has(method))) {
    throw new Error("unknown B402 method in asset catalog");
  }
  const kinds = input.b402Kinds ?? [];
  const kindMethods = kinds.map((kind) => kind.method);
  if (new Set(kindMethods).size !== kindMethods.length) {
    throw new Error("duplicate B402 kind identity in asset catalog");
  }
  if (kindMethods.some((method) => !B402_TRANSFER_METHODS.has(method))) {
    throw new Error("unknown B402 kind method in asset catalog");
  }
  if (kinds.some((kind) => kind.name.length === 0 || kind.version.length === 0)) {
    throw new Error("B402 kind name and version must be non-empty");
  }
  const missing = methods.find((method) => !kindMethods.includes(method));
  if (missing !== void 0) {
    throw new Error(`missing B402 kind identity for method=${missing}`);
  }
  const extra = kindMethods.find((method) => !methods.includes(method));
  if (extra !== void 0) {
    throw new Error(`extra B402 kind identity for method=${extra}`);
  }
  const eip3009Kind = kinds.find((kind) => kind.method === "eip3009");
  if (eip3009Kind === void 0) {
    if (input.eip3009Domain !== null) {
      throw new Error("EIP-3009 domain requires an eip3009 B402 method");
    }
  } else if (input.eip3009Domain === null || eip3009Kind.name !== input.eip3009Domain.name || eip3009Kind.version !== input.eip3009Domain.version) {
    throw new Error("EIP-3009 kind must match eip3009Domain exactly");
  }
  return kinds;
}
var EIP3009_DOMAIN = Object.freeze({
  name: PAYMENT_TOKEN_EIP712_NAME,
  version: PAYMENT_TOKEN_EIP712_VERSION
});
var TESTNET_U_EIP3009_DOMAIN = Object.freeze({
  name: "U",
  version: "1"
});
var ASSET_CATALOG = new AssetCatalog([
  {
    chainId: BSC_MAINNET_CHAIN_ID,
    assetId: AssetId.U,
    symbol: "U",
    address: "0xcE24439F2D9C6a2289F741120FE202248B666666",
    decimals: 18,
    b402Methods: ["eip3009", "permit2-exact"],
    b402Kinds: [
      { method: "eip3009", name: "United Stables", version: "1" },
      { method: "permit2-exact", name: "United Stables", version: "1" }
    ],
    eip3009Domain: EIP3009_DOMAIN,
    isDefault: true
  },
  {
    chainId: BSC_MAINNET_CHAIN_ID,
    assetId: AssetId.USD1,
    symbol: "USD1",
    address: "0x8d0D000Ee44948FC98c9B98A4FA4921476f08B0d",
    decimals: 18,
    availability: "active",
    b402Methods: ["eip3009"],
    b402Kinds: [
      {
        method: "eip3009",
        name: "World Liberty Financial USD",
        version: "1"
      }
    ],
    eip3009Domain: { name: "World Liberty Financial USD", version: "1" },
    isDefault: false
  },
  {
    chainId: BSC_MAINNET_CHAIN_ID,
    assetId: AssetId.BINANCE_PEG_USDC,
    symbol: "USDC",
    address: "0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d",
    decimals: 18,
    b402Methods: ["permit2-exact"],
    b402Kinds: [{ method: "permit2-exact", name: "USD Coin", version: "1" }],
    eip3009Domain: null,
    isDefault: false
  },
  {
    chainId: BSC_MAINNET_CHAIN_ID,
    assetId: AssetId.BINANCE_PEG_USDT,
    symbol: "USDT",
    address: "0x55d398326f99059fF775485246999027B3197955",
    decimals: 18,
    b402Methods: ["permit2-exact"],
    b402Kinds: [{ method: "permit2-exact", name: "Tether USD", version: "1" }],
    eip3009Domain: null,
    isDefault: false
  },
  {
    chainId: BSC_TESTNET_CHAIN_ID,
    assetId: AssetId.TEST_U,
    symbol: "U",
    address: "0xc70B8741B8B07A6d61E54fd4B20f22Fa648E5565",
    decimals: 18,
    b402Address: "0x330949Aed7d00FCe0558C64ED6FeC9792616cC39",
    b402Decimals: 6,
    b402Methods: ["eip3009"],
    b402Kinds: [{ method: "eip3009", name: "U", version: "1" }],
    eip3009Domain: TESTNET_U_EIP3009_DOMAIN,
    isDefault: true
  },
  {
    chainId: BSC_TESTNET_CHAIN_ID,
    assetId: AssetId.TEST_USDC,
    symbol: "USDC",
    address: "0x64544969ed7EBf5f083679233325356EbE738930",
    decimals: 18,
    b402Address: "0xEC1C60D64a06896Df296438c12edD14E974FDE47",
    b402Decimals: 6,
    b402Methods: ["permit2-exact"],
    b402Kinds: [{ method: "permit2-exact", name: "USD Coin", version: "1" }],
    eip3009Domain: null,
    isDefault: false
  },
  {
    chainId: BSC_TESTNET_CHAIN_ID,
    assetId: AssetId.TEST_USDT,
    symbol: "USDT",
    address: "0x337610d27c682E347C9cD60BD4b3b107C9d34dDd",
    decimals: 18,
    b402Methods: ["permit2-exact"],
    b402Kinds: [{ method: "permit2-exact", name: "USDT Token", version: "1" }],
    eip3009Domain: null,
    isDefault: false
  }
]);
var ALIASES = Object.freeze({
  [BSC_MAINNET_CHAIN_ID]: Object.freeze({
    U: AssetId.U,
    USD1: AssetId.USD1,
    USDC: AssetId.BINANCE_PEG_USDC,
    USDT: AssetId.BINANCE_PEG_USDT
  }),
  [BSC_TESTNET_CHAIN_ID]: Object.freeze({
    U: AssetId.TEST_U,
    USDC: AssetId.TEST_USDC,
    USDT: AssetId.TEST_USDT
  })
});
function getAsset(chainId, assetId) {
  return ASSET_CATALOG.get(chainId, assetId);
}
function getAssetByAddress(chainId, address) {
  return ASSET_CATALOG.byAddress(chainId, address);
}
function getB402Asset(chainId, assetId) {
  return ASSET_CATALOG.getB402(chainId, assetId);
}
function getB402AssetByAddress(chainId, address) {
  return ASSET_CATALOG.byB402Address(chainId, address);
}
function listAssets(chainId) {
  return ASSET_CATALOG.list(chainId);
}
function knownEip3009PaymentTokens() {
  return new Set(
    [BSC_MAINNET_CHAIN_ID, BSC_TESTNET_CHAIN_ID].flatMap(
      (chainId) => listAssets(chainId).filter(
        (asset) => asset.eip3009Domain !== null && asset.b402Methods.includes("eip3009")
      ).map(
        (asset) => `${chainId}:${getB402Asset(chainId, asset.assetId).address}`
      )
    )
  );
}

// src/signing/policy.ts
var EIP3009_TYPES = /* @__PURE__ */ new Set([
  "TransferWithAuthorization",
  "ReceiveWithAuthorization"
]);
var EIP3009_CANONICAL_FIELDS = [
  ["from", "address"],
  ["to", "address"],
  ["value", "uint256"],
  ["validAfter", "uint256"],
  ["validBefore", "uint256"],
  ["nonce", "bytes32"]
];
var PERMIT_UNBOUNDED_TYPES = /* @__PURE__ */ new Set([
  "Permit",
  // EIP-2612 — long-lived allowance to a spender
  "PermitSingle",
  // Permit2 AllowanceTransfer — long-lived allowance
  "PermitBatch"
  // Permit2 AllowanceTransfer (batch)
]);
function unionSets(a, b) {
  const out = new Set(a);
  for (const item of b) out.add(item);
  return out;
}
function domainKey(chainId, address) {
  return `${chainId}:${(0, import_viem12.getAddress)(address)}`;
}
function domainPairsToKeys(pairs) {
  const out = /* @__PURE__ */ new Set();
  for (const [chainId, address] of pairs) out.add(domainKey(chainId, address));
  return out;
}
function parseDomainKey(key) {
  const idx = key.indexOf(":");
  return [Number(key.slice(0, idx)), key.slice(idx + 1)];
}
function sortDomainPairs(pairs) {
  return [...pairs].sort(
    (a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0)
  );
}
var SigningPolicy = class _SigningPolicy {
  // Backing storage is private so nothing outside this class can hold a
  // reference to the live Set — `Object.freeze(this)` alone does not stop
  // `set.add(...)` from mutating a Set exposed as a public field (freezing
  // an object doesn't freeze the collection it points to). The public
  // getters below hand out a fresh copy on every read instead, so a caller
  // that casts past `ReadonlySet<string>` only ever mutates a throwaway
  // copy, never the policy's own state.
  #domainAllowlist;
  #primaryTypeAllowlist;
  #primaryTypeDenylist;
  #validityRequiredPrimaryTypes;
  /** `(chainId, checksumAddress)` pairs allowed as the EIP-712 `verifyingContract`, keyed as `"chainId:checksumAddress"`. */
  get domainAllowlist() {
    return new Set(this.#domainAllowlist);
  }
  /** EIP-712 primary type names accepted. */
  get primaryTypeAllowlist() {
    return new Set(this.#primaryTypeAllowlist);
  }
  /** Names refused unconditionally; takes precedence over the allowlist. */
  get primaryTypeDenylist() {
    return new Set(this.#primaryTypeDenylist);
  }
  /** Primary types that MUST carry valid `validBefore` / `validAfter` fields. */
  get validityRequiredPrimaryTypes() {
    return new Set(this.#validityRequiredPrimaryTypes);
  }
  /** Upper bound on `validBefore - validAfter`. Defaults to 600s (10 min). */
  maxValidityWindowSeconds;
  /** Upper bound on `validBefore - now`. Defaults to 900s (15 min). */
  maxFutureValiditySeconds;
  /** Bypass {@link domainAllowlist}. Must be set explicitly; default `false`. */
  allowUnknownDomain;
  /** Environment values (case-insensitive) that block `permissive()` construction unless `allowInProduction` is passed. */
  static PRODUCTION_ENV_MARKERS = /* @__PURE__ */ new Set([
    "prod",
    "production",
    "live",
    "mainnet-prod"
  ]);
  static assertUnknownDomainAllowed(source, allowInProduction) {
    const envRaw = process.env.ENV || process.env.ENVIRONMENT || "";
    const env = envRaw.trim().toLowerCase();
    if (_SigningPolicy.PRODUCTION_ENV_MARKERS.has(env) && !allowInProduction) {
      const markers = [..._SigningPolicy.PRODUCTION_ENV_MARKERS].sort();
      throw new Error(
        `${source} refused: ENV=${JSON.stringify(envRaw)} indicates production (matches [${markers.join(", ")}]). Pass allowInProduction=true if this is intentional (e.g. break-glass).`
      );
    }
    return envRaw;
  }
  constructor(fields = {}) {
    this.#domainAllowlist = new Set(fields.domainAllowlist ?? []);
    this.#primaryTypeAllowlist = new Set(fields.primaryTypeAllowlist ?? []);
    this.#primaryTypeDenylist = new Set(fields.primaryTypeDenylist ?? []);
    this.#validityRequiredPrimaryTypes = new Set(
      fields.validityRequiredPrimaryTypes ?? []
    );
    this.maxValidityWindowSeconds = fields.maxValidityWindowSeconds ?? 600;
    this.maxFutureValiditySeconds = fields.maxFutureValiditySeconds ?? 900;
    this.allowUnknownDomain = fields.allowUnknownDomain ?? false;
    Object.freeze(this);
  }
  // ── Factory presets ──────────────────────────────────────────────────
  /**
   * Recommended fail-closed default for direct-SDK callers.
   *
   * Defaults are deliberately narrow:
   * - domain: only active catalog assets verified for EIP-3009;
   * - allowlist: only EIP-3009 `TransferWithAuthorization` and
   *   `ReceiveWithAuthorization` — the well-understood single-use
   *   authorisation pattern x402 uses;
   * - denylist: every unbounded Permit variant (ERC-2612 / Permit2
   *   AllowanceTransfer);
   * - validity: required for the allowlisted EIP-3009 types, capped at
   *   600s window / 900s future.
   *
   * Permit2 SignatureTransfer types are intentionally **not** allowlisted
   * by default; extend the policy if you need them.
   */
  static strictDefault() {
    return new _SigningPolicy({
      domainAllowlist: knownEip3009PaymentTokens(),
      primaryTypeAllowlist: EIP3009_TYPES,
      primaryTypeDenylist: PERMIT_UNBOUNDED_TYPES,
      validityRequiredPrimaryTypes: EIP3009_TYPES,
      maxValidityWindowSeconds: 600,
      maxFutureValiditySeconds: 900,
      allowUnknownDomain: false
    });
  }
  /**
   * Testing-only escape: `allowUnknownDomain=true` and empty deny/allow sets.
   *
   * Refuses to construct when `ENV` or `ENVIRONMENT` env vars indicate a
   * production-class environment (case-insensitive match against
   * {@link PRODUCTION_ENV_MARKERS}). Pass `allowInProduction: true` for
   * break-glass scenarios where you understand the consequences.
   *
   * Always `console.warn`s on construction (even outside production) so the
   * bypass shows up in audit grep. Never use this in agent-reachable code
   * paths.
   *
   * @throws {Error} When env indicates production and `allowInProduction` is
   *   not set.
   */
  static permissive(opts = {}) {
    const allowInProduction = opts.allowInProduction ?? false;
    const envRaw = _SigningPolicy.assertUnknownDomainAllowed(
      "SigningPolicy.permissive()",
      allowInProduction
    );
    console.warn(
      `SigningPolicy.permissive() in use \u2014 POLICY DISABLED. This bypasses ALL signing guards; only acceptable in tests. (env=${JSON.stringify(envRaw)}, allowInProduction=${allowInProduction})`
    );
    return new _SigningPolicy({
      domainAllowlist: [],
      primaryTypeAllowlist: [],
      primaryTypeDenylist: [],
      validityRequiredPrimaryTypes: [],
      allowUnknownDomain: true
    });
  }
  // ── Composition ──────────────────────────────────────────────────────
  /**
   * Return a new policy with extended/overridden fields.
   *
   * Set-like arguments are *unioned* with the current value (additive).
   * Scalar arguments replace the current value when provided.
   */
  extend(opts = {}) {
    return new _SigningPolicy({
      domainAllowlist: opts.domainAllowlist !== void 0 ? unionSets(
        this.domainAllowlist,
        domainPairsToKeys(opts.domainAllowlist)
      ) : this.domainAllowlist,
      primaryTypeAllowlist: opts.primaryTypeAllowlist !== void 0 ? unionSets(this.primaryTypeAllowlist, opts.primaryTypeAllowlist) : this.primaryTypeAllowlist,
      primaryTypeDenylist: opts.primaryTypeDenylist !== void 0 ? unionSets(this.primaryTypeDenylist, opts.primaryTypeDenylist) : this.primaryTypeDenylist,
      validityRequiredPrimaryTypes: opts.validityRequiredPrimaryTypes !== void 0 ? unionSets(
        this.validityRequiredPrimaryTypes,
        opts.validityRequiredPrimaryTypes
      ) : this.validityRequiredPrimaryTypes,
      maxValidityWindowSeconds: opts.maxValidityWindowSeconds ?? this.maxValidityWindowSeconds,
      maxFutureValiditySeconds: opts.maxFutureValiditySeconds ?? this.maxFutureValiditySeconds,
      allowUnknownDomain: opts.allowUnknownDomain ?? this.allowUnknownDomain
    });
  }
  // ── Serialization ────────────────────────────────────────────────────
  /**
   * Serialise to a plain object suitable for JSON round-trips.
   *
   * Sets become sorted arrays for deterministic output; domain entries
   * become `[chainId, address]` pairs. Round-trips via {@link fromDict}.
   */
  toDict() {
    const domainPairs = sortDomainPairs(
      [...this.domainAllowlist].map(parseDomainKey)
    );
    return {
      domainAllowlist: domainPairs.map(([chainId, address]) => [
        chainId,
        address
      ]),
      primaryTypeAllowlist: [...this.primaryTypeAllowlist].sort(),
      primaryTypeDenylist: [...this.primaryTypeDenylist].sort(),
      validityRequiredPrimaryTypes: [
        ...this.validityRequiredPrimaryTypes
      ].sort(),
      maxValidityWindowSeconds: this.maxValidityWindowSeconds,
      maxFutureValiditySeconds: this.maxFutureValiditySeconds,
      allowUnknownDomain: this.allowUnknownDomain
    };
  }
  /**
   * Reconstruct a SigningPolicy from its {@link toDict} output.
   *
   * Missing keys fall back to the constructor defaults (empty sets / 600s
   * window / 900s future / `false` unknown-domain).
   *
   * @throws {Error} On malformed entries (e.g. a domain entry that is not a
   *   two-element array), or on a chainId / maxValidityWindowSeconds /
   *   maxFutureValiditySeconds that isn't strictly integer-coercible (e.g.
   *   hex "0x38" or exponent "1e2" strings) — mirrors Python's `int()`.
   */
  static fromDict(d, opts = {}) {
    const rawAllowUnknown = Object.hasOwn(d, "allowUnknownDomain") ? d.allowUnknownDomain : false;
    if (typeof rawAllowUnknown !== "boolean") {
      throw new Error("allowUnknownDomain must be a boolean");
    }
    if (rawAllowUnknown) {
      const allowInProduction = opts.allowInProduction ?? false;
      const envRaw = _SigningPolicy.assertUnknownDomainAllowed(
        "SigningPolicy.fromDict()",
        allowInProduction
      );
      console.warn(
        `SigningPolicy.fromDict() loaded allowUnknownDomain=true \u2014 POLICY DOMAIN ALLOWLIST DISABLED. (env=${JSON.stringify(envRaw)}, allowInProduction=${allowInProduction})`
      );
    }
    const rawDomains = d.domainAllowlist ?? [];
    const domainKeys = /* @__PURE__ */ new Set();
    rawDomains.forEach((entry, i) => {
      if (!Array.isArray(entry) || entry.length !== 2) {
        throw new Error(
          `domain_allowlist[${i}] must be a [chain_id, address] pair, got ${JSON.stringify(entry)}`
        );
      }
      const [chainIdRaw, addressRaw] = entry;
      domainKeys.add(domainKey(toIntStrict(chainIdRaw), String(addressRaw)));
    });
    return new _SigningPolicy({
      domainAllowlist: domainKeys,
      primaryTypeAllowlist: d.primaryTypeAllowlist ?? [],
      primaryTypeDenylist: d.primaryTypeDenylist ?? [],
      validityRequiredPrimaryTypes: d.validityRequiredPrimaryTypes ?? [],
      maxValidityWindowSeconds: toIntStrict(d.maxValidityWindowSeconds ?? 600),
      maxFutureValiditySeconds: toIntStrict(d.maxFutureValiditySeconds ?? 900),
      allowUnknownDomain: rawAllowUnknown
    });
  }
  // ── Human-readable output ────────────────────────────────────────────
  /** Multi-line operator-friendly summary; safe for logs + CLI output. */
  toString() {
    const domainPairs = sortDomainPairs(
      [...this.domainAllowlist].map(parseDomainKey)
    );
    const n = domainPairs.length;
    const lines = [
      "SigningPolicy(",
      `  domainAllowlist (${n} ${n === 1 ? "entry" : "entries"}):`
    ];
    for (const [chainId, address] of domainPairs) {
      lines.push(`    - chainId=${chainId} verifyingContract=${address}`);
    }
    if (n === 0) lines.push("    (none)");
    const allow = [...this.primaryTypeAllowlist].sort();
    lines.push(
      `  primaryTypeAllowlist=${allow.length ? JSON.stringify(allow) : "(any)"}`
    );
    const deny = [...this.primaryTypeDenylist].sort();
    lines.push(
      `  primaryTypeDenylist=${deny.length ? JSON.stringify(deny) : "(none)"}`
    );
    const required = [...this.validityRequiredPrimaryTypes].sort();
    lines.push(
      `  validity: window<=${this.maxValidityWindowSeconds}s, future<=${this.maxFutureValiditySeconds}s, requiredFor=${required.length ? JSON.stringify(required) : "(none)"}`
    );
    lines.push(`  allowUnknownDomain=${this.allowUnknownDomain}`);
    lines.push(")");
    return lines.join("\n");
  }
};

// src/signing/checks.ts
var EIP712_DOMAIN_TYPE_NAME = "EIP712Domain";
var MAX_SCHEMA_STRUCTS = 256;
var MAX_SCHEMA_FIELDS = 4096;
var MAX_SCHEMA_DEPTH = 64;
var MAX_SCHEMA_IDENTIFIER_LENGTH = 256;
var MAX_NAMES_IN_ERROR = 8;
var IDENTIFIER_RE = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
var TYPE_REFERENCE_RE = /^([A-Za-z_$][A-Za-z0-9_$]*)((?:\[(?:[1-9][0-9]*)?\])*)$/;
var SIZED_ATOMIC_RE = /^(bytes|u?int)([1-9][0-9]*)$/;
function isAtomicType(type) {
  if (type === "address" || type === "bool" || type === "string" || type === "bytes") {
    return true;
  }
  const m = SIZED_ATOMIC_RE.exec(type);
  if (!m) return false;
  const size2 = Number(m[2]);
  return m[1] === "bytes" ? size2 <= 32 : size2 % 8 === 0 && size2 <= 256;
}
function describeNames(names) {
  const shown = names.slice(0, MAX_NAMES_IN_ERROR).map(describeValue);
  const rest = names.length - shown.length;
  return rest > 0 ? `[${shown.join(", ")}, \u2026(+${rest} more)]` : `[${shown.join(", ")}]`;
}
function collectStructEdges(types, nonDomain) {
  const names = new Set(nonDomain);
  const edges = /* @__PURE__ */ new Map();
  let fieldCount = 0;
  for (const name of nonDomain) {
    if (name.length > MAX_SCHEMA_IDENTIFIER_LENGTH || !IDENTIFIER_RE.test(name)) {
      throw new PolicyViolation(
        `EIP-712 struct name ${describeValue(name)} is not a valid identifier`
      );
    }
    if (isAtomicType(name)) {
      throw new PolicyViolation(
        `EIP-712 struct name ${describeValue(name)} shadows an atomic type`
      );
    }
    const fields = types[name];
    if (!Array.isArray(fields)) {
      throw new PolicyViolation(
        `types[${describeValue(name)}] must be an array of field descriptors, got ${describeValue(fields)}`
      );
    }
    fieldCount += fields.length;
    if (fieldCount > MAX_SCHEMA_FIELDS) {
      throw new PolicyViolation(
        `EIP-712 schema exceeds ${MAX_SCHEMA_FIELDS} fields`
      );
    }
    const children = [];
    const seen = /* @__PURE__ */ new Set();
    for (const field of fields) {
      if (typeof field !== "object" || field === null) {
        throw new PolicyViolation(
          `EIP-712 struct ${describeValue(name)} has a non-object field descriptor: ${describeValue(field)}`
        );
      }
      const fieldName = field.name;
      const fieldType = field.type;
      if (typeof fieldName !== "string" || fieldName.length > MAX_SCHEMA_IDENTIFIER_LENGTH || !IDENTIFIER_RE.test(fieldName)) {
        throw new PolicyViolation(
          `EIP-712 struct ${describeValue(name)} has a field whose name is not a valid identifier: ${describeValue(fieldName)}`
        );
      }
      if (seen.has(fieldName)) {
        throw new PolicyViolation(
          `EIP-712 struct ${describeValue(name)} declares field ${describeValue(fieldName)} twice`
        );
      }
      seen.add(fieldName);
      if (typeof fieldType !== "string" || fieldType.length > MAX_SCHEMA_IDENTIFIER_LENGTH) {
        throw new PolicyViolation(
          `EIP-712 field ${name}.${fieldName} has an invalid type: ${describeValue(fieldType)}`
        );
      }
      const match = TYPE_REFERENCE_RE.exec(fieldType);
      if (!match) {
        throw new PolicyViolation(
          `EIP-712 field ${name}.${fieldName} has a malformed type reference: ${describeValue(fieldType)}`
        );
      }
      const base = match[1];
      if (names.has(base)) {
        children.push(base);
      } else if (!isAtomicType(base)) {
        throw new PolicyViolation(
          `EIP-712 field ${name}.${fieldName} references unknown type ${describeValue(base)}`
        );
      }
    }
    edges.set(name, children);
  }
  return edges;
}
function inferPrimaryType(types) {
  const nonDomain = Object.keys(types).filter(
    (k) => k !== EIP712_DOMAIN_TYPE_NAME
  );
  if (nonDomain.length === 0) {
    throw new PolicyViolation(
      "EIP-712 types contains no non-EIP712Domain struct"
    );
  }
  if (nonDomain.length > MAX_SCHEMA_STRUCTS) {
    throw new PolicyViolation(
      `EIP-712 schema exceeds ${MAX_SCHEMA_STRUCTS} structs`
    );
  }
  const edges = collectStructEdges(types, nonDomain);
  const referenced = /* @__PURE__ */ new Set();
  for (const children of edges.values()) {
    for (const child of children) referenced.add(child);
  }
  const roots = nonDomain.filter((name) => !referenced.has(name));
  if (roots.length === 0) {
    throw new PolicyViolation(
      "EIP-712 types contains a cyclic dependency (every struct is referenced by another)"
    );
  }
  if (roots.length > 1) {
    throw new PolicyViolation(
      `EIP-712 types contains multiple non-EIP712Domain structs without a unique primary type: ${describeNames(roots)}`
    );
  }
  const root = roots[0];
  const visiting = /* @__PURE__ */ new Set();
  const visited = /* @__PURE__ */ new Set();
  const heights = /* @__PURE__ */ new Map();
  const visit = (name, depth) => {
    if (depth > MAX_SCHEMA_DEPTH) {
      throw new PolicyViolation(
        `EIP-712 nested schema exceeds depth ${MAX_SCHEMA_DEPTH}`
      );
    }
    if (visiting.has(name)) {
      throw new PolicyViolation("EIP-712 types contains a cyclic dependency");
    }
    if (visited.has(name)) {
      const height2 = heights.get(name);
      if (depth + height2 - 1 > MAX_SCHEMA_DEPTH) {
        throw new PolicyViolation(
          `EIP-712 nested schema exceeds depth ${MAX_SCHEMA_DEPTH}`
        );
      }
      return height2;
    }
    visiting.add(name);
    let height = 1;
    for (const child of edges.get(name) ?? []) {
      height = Math.max(height, 1 + visit(child, depth + 1));
    }
    visiting.delete(name);
    visited.add(name);
    heights.set(name, height);
    return height;
  };
  visit(root, 1);
  if (visited.size !== nonDomain.length) {
    throw new PolicyViolation("EIP-712 types contains disconnected structs");
  }
  return root;
}
function checksumOrNone(addr) {
  if (typeof addr !== "string") return void 0;
  try {
    return (0, import_viem13.getAddress)(addr);
  } catch {
    return void 0;
  }
}
function toIntStrict(value) {
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error(`${value} is not finite`);
    return Math.trunc(value);
  }
  if (typeof value === "bigint") return Number(value);
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!/^[+-]?\d+$/.test(trimmed)) {
      throw new Error(`invalid literal for int(): ${describeValue(value)}`);
    }
    return Math.trunc(Number(trimmed));
  }
  throw new Error(`${describeValue(value)} is not int-coercible`);
}
function check(policy, domain, types, message, opts = {}) {
  const primaryType = inferPrimaryType(types);
  if (domain.chainId === void 0 || domain.chainId === null) {
    throw new PolicyViolation(
      "EIP-712 domain missing chainId \u2014 refusing to sign",
      {
        primaryType
      }
    );
  }
  if (domain.verifyingContract === void 0 || domain.verifyingContract === null) {
    throw new PolicyViolation(
      "EIP-712 domain missing verifyingContract \u2014 refusing to sign",
      {
        primaryType
      }
    );
  }
  let chainId;
  try {
    chainId = toIntStrict(domain.chainId);
  } catch {
    throw new PolicyViolation(
      `EIP-712 domain chainId is not integer-coercible: ${describeValue(domain.chainId)}`,
      { primaryType }
    );
  }
  const verifying = checksumOrNone(domain.verifyingContract);
  if (verifying === void 0) {
    throw new PolicyViolation(
      `EIP-712 domain verifyingContract is not a valid address: ${describeValue(domain.verifyingContract)}`,
      { primaryType, chainId }
    );
  }
  if (policy.primaryTypeDenylist.has(primaryType)) {
    throw new PolicyViolation(
      `primary type '${primaryType}' is denylisted (unbounded allowance type \u2014 unsafe for agent signing)`,
      { primaryType, chainId, verifyingContract: verifying }
    );
  }
  if (policy.primaryTypeAllowlist.size > 0 && !policy.primaryTypeAllowlist.has(primaryType)) {
    throw new PolicyViolation(
      `primary type '${primaryType}' not in allowlist (extend SigningPolicy to opt in)`,
      { primaryType, chainId, verifyingContract: verifying }
    );
  }
  if (!policy.allowUnknownDomain) {
    const key = `${chainId}:${verifying}`;
    if (!policy.domainAllowlist.has(key)) {
      throw new PolicyViolation(
        `domain (chain_id=${chainId}, verifyingContract=${verifying}) not in allowlist; extend SigningPolicy if intentional`,
        { primaryType, chainId, verifyingContract: verifying }
      );
    }
  }
  checkFieldShape(types, primaryType, chainId, verifying);
  if (policy.validityRequiredPrimaryTypes.has(primaryType)) {
    checkValidity(policy, primaryType, message, chainId, verifying, opts.now);
  }
  return primaryType;
}
function checkFieldShape(types, primaryType, chainId, verifying) {
  if (!EIP3009_TYPES.has(primaryType)) return;
  const fields = types[primaryType];
  if (!Array.isArray(fields)) {
    throw new PolicyViolation(
      `types['${primaryType}'] must be an array of field descriptors, got ${describeValue(fields)}`,
      { primaryType, chainId, verifyingContract: verifying }
    );
  }
  const describe = (pairs) => pairs.map(([n, t]) => `${String(n)} ${String(t)}`).join(", ");
  const actual = fields.map(
    (f) => typeof f === "object" && f !== null ? [
      f.name,
      f.type
    ] : [void 0, void 0]
  );
  const matches = actual.length === EIP3009_CANONICAL_FIELDS.length && actual.every(
    ([n, t], i) => n === EIP3009_CANONICAL_FIELDS[i]?.[0] && t === EIP3009_CANONICAL_FIELDS[i]?.[1]
  );
  if (!matches) {
    throw new PolicyViolation(
      `types['${primaryType}'] does not match the canonical EIP-3009 field shape \u2014 refusing to sign a struct whose encoding differs from the on-chain type. expected (${describe(EIP3009_CANONICAL_FIELDS)}), got (${describe(actual)})`,
      { primaryType, chainId, verifyingContract: verifying }
    );
  }
}
function checkValidity(policy, primaryType, message, chainId, verifying, now) {
  if (!("validBefore" in message) || !("validAfter" in message)) {
    throw new PolicyViolation(
      `primary type '${primaryType}' requires validBefore + validAfter in message; refusing to sign open-ended authorization`,
      { primaryType, chainId, verifyingContract: verifying }
    );
  }
  let validBefore;
  let validAfter;
  try {
    validBefore = toIntStrict(message.validBefore);
    validAfter = toIntStrict(message.validAfter);
  } catch (e) {
    throw new PolicyViolation(
      `validBefore / validAfter not integer-coercible: ${e.message}`,
      { primaryType, chainId, verifyingContract: verifying }
    );
  }
  if (validBefore <= validAfter) {
    throw new PolicyViolation(
      `validBefore (${validBefore}) must be > validAfter (${validAfter})`,
      {
        primaryType,
        chainId,
        verifyingContract: verifying
      }
    );
  }
  const window = validBefore - validAfter;
  if (window > policy.maxValidityWindowSeconds) {
    throw new PolicyViolation(
      `validity window ${window}s exceeds max ${policy.maxValidityWindowSeconds}s`,
      { primaryType, chainId, verifyingContract: verifying }
    );
  }
  const current = now !== void 0 ? Math.trunc(now) : Math.trunc(Date.now() / 1e3);
  if (validBefore <= current) {
    throw new PolicyViolation(
      `validBefore (${validBefore}) is already expired (current=${current})`,
      { primaryType, chainId, verifyingContract: verifying }
    );
  }
  const future = validBefore - current;
  if (future > policy.maxFutureValiditySeconds) {
    throw new PolicyViolation(
      `validBefore ${validBefore} is ${future}s in the future, exceeds max ${policy.maxFutureValiditySeconds}s`,
      { primaryType, chainId, verifyingContract: verifying }
    );
  }
}

// src/wallets/keystore.ts
var import_aes = require("@noble/ciphers/aes");
var import_pbkdf2 = require("@noble/hashes/pbkdf2");
var import_scrypt = require("@noble/hashes/scrypt");
var import_sha2 = require("@noble/hashes/sha2");
var import_utils = require("@noble/hashes/utils");
var import_viem14 = require("viem");
var import_accounts = require("viem/accounts");
function passwordBytes(password) {
  return new TextEncoder().encode(password);
}
var SCRYPT_N = 262144;
var SCRYPT_R = 8;
var SCRYPT_P = 1;
var SCRYPT_P_MAX = 32;
var DK_LEN = 32;
var MAX_PBKDF2_ITERATIONS = 1e6;
var MIN_SALT_BYTES = 16;
var MAX_SALT_BYTES = 64;
function randomUuidV4() {
  const bytes = (0, import_utils.randomBytes)(16);
  bytes[6] = bytes[6] & 15 | 64;
  bytes[8] = bytes[8] & 63 | 128;
  const hex = (0, import_utils.bytesToHex)(bytes);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
function assertIntegerInRange(value, name, min, max) {
  if (!Number.isSafeInteger(value) || value < min) {
    throw new Error(`${name} must be an integer >= ${min}`);
  }
  if (value > max) {
    throw new Error(`${name} exceeds supported maximum ${max}`);
  }
}
function assertHexBytes(value, name, minBytes, maxBytes = minBytes) {
  if (typeof value !== "string" || value.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(value)) {
    throw new Error(`${name} must be hexadecimal`);
  }
  const bytes = value.length / 2;
  if (bytes < minBytes || bytes > maxBytes) {
    const expected = minBytes === maxBytes ? `${minBytes} bytes` : `${minBytes}-${maxBytes} bytes`;
    throw new Error(`${name} must be ${expected}`);
  }
}
function validateKeystoreForDecrypt(keystore) {
  if (keystore?.version !== 3) {
    throw new Error(
      `unsupported keystore version: ${String(keystore?.version)}`
    );
  }
  const c = keystore.crypto;
  if (!c || typeof c !== "object") {
    throw new Error("keystore crypto section is required");
  }
  if (c.cipher !== "aes-128-ctr") {
    throw new Error(`unsupported keystore cipher: ${String(c.cipher)}`);
  }
  assertHexBytes(c.cipherparams?.iv, "crypto.cipherparams.iv", 16);
  assertHexBytes(c.ciphertext, "crypto.ciphertext", 32);
  assertHexBytes(c.mac, "crypto.mac", 32);
  const params = c.kdfparams;
  if (!params || typeof params !== "object") {
    throw new Error("crypto.kdfparams is required");
  }
  assertIntegerInRange(params.dklen, "crypto.kdfparams.dklen", DK_LEN, DK_LEN);
  assertHexBytes(
    params.salt,
    "crypto.kdfparams.salt",
    MIN_SALT_BYTES,
    MAX_SALT_BYTES
  );
  if (c.kdf === "scrypt") {
    const scryptParams = params;
    const n = scryptParams.n ?? scryptParams.N;
    assertIntegerInRange(n, "scrypt n", 2, SCRYPT_N);
    if ((n & n - 1) !== 0) {
      throw new Error("scrypt n must be a power of two");
    }
    assertIntegerInRange(scryptParams.r, "scrypt r", 1, SCRYPT_R);
    assertIntegerInRange(scryptParams.p, "scrypt p", 1, SCRYPT_P_MAX);
    return;
  }
  if (c.kdf === "pbkdf2") {
    const pbkdf2Params = params;
    if (pbkdf2Params.prf !== "hmac-sha256") {
      throw new Error(`unsupported pbkdf2 prf: ${String(pbkdf2Params.prf)}`);
    }
    assertIntegerInRange(pbkdf2Params.c, "pbkdf2 c", 1, MAX_PBKDF2_ITERATIONS);
    return;
  }
  throw new Error(`unsupported kdf: ${String(c.kdf)}`);
}
function deriveKey(password, kdf, kdfparams) {
  const pwBytes = passwordBytes(password);
  const salt = (0, import_utils.hexToBytes)(kdfparams.salt);
  if (kdf === "scrypt") {
    const p = kdfparams;
    const n = p.n ?? p.N;
    if (n === void 0) {
      throw new Error("scrypt kdfparams missing n/N");
    }
    return (0, import_scrypt.scrypt)(pwBytes, salt, {
      N: n,
      r: p.r,
      p: p.p,
      dkLen: p.dklen
    });
  }
  if (kdf === "pbkdf2") {
    const p = kdfparams;
    if (p.prf !== "hmac-sha256") {
      throw new Error(`unsupported pbkdf2 prf: ${p.prf}`);
    }
    return (0, import_pbkdf2.pbkdf2)(import_sha2.sha256, pwBytes, salt, { c: p.c, dkLen: p.dklen });
  }
  throw new Error(`unsupported kdf: ${kdf}`);
}
function computeMac(dk, ciphertext) {
  const macInput = new Uint8Array(16 + ciphertext.length);
  macInput.set(dk.slice(16, 32), 0);
  macInput.set(ciphertext, 16);
  return (0, import_viem14.keccak256)(macInput).slice(2);
}
function encryptKeystoreV3(privateKey, password) {
  const salt = (0, import_utils.randomBytes)(16);
  const dk = (0, import_scrypt.scrypt)(passwordBytes(password), salt, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
    dkLen: DK_LEN
  });
  const encryptionKey = dk.slice(0, 16);
  const iv = (0, import_utils.randomBytes)(16);
  const ciphertext = (0, import_aes.ctr)(encryptionKey, iv).encrypt(privateKey);
  const mac = computeMac(dk, ciphertext);
  const account = (0, import_accounts.privateKeyToAccount)(
    `0x${(0, import_utils.bytesToHex)(privateKey)}`
  );
  return {
    version: 3,
    id: randomUuidV4(),
    address: account.address.slice(2),
    crypto: {
      cipher: "aes-128-ctr",
      cipherparams: { iv: (0, import_utils.bytesToHex)(iv) },
      ciphertext: (0, import_utils.bytesToHex)(ciphertext),
      kdf: "scrypt",
      kdfparams: {
        dklen: DK_LEN,
        n: SCRYPT_N,
        r: SCRYPT_R,
        p: SCRYPT_P,
        salt: (0, import_utils.bytesToHex)(salt)
      },
      mac
    }
  };
}
function decryptKeystoreV3(keystore, password) {
  validateKeystoreForDecrypt(keystore);
  const { crypto: c } = keystore;
  const dk = deriveKey(password, c.kdf, c.kdfparams);
  const ciphertext = (0, import_utils.hexToBytes)(c.ciphertext);
  const computedMac = computeMac(dk, ciphertext);
  if (computedMac.toLowerCase() !== c.mac.toLowerCase()) {
    throw new Error(
      "Failed to decrypt keystore (wrong password?): MAC mismatch"
    );
  }
  const encryptionKey = dk.slice(0, 16);
  const iv = (0, import_utils.hexToBytes)(c.cipherparams.iv);
  return (0, import_aes.ctr)(encryptionKey, iv).decrypt(ciphertext);
}

// src/wallets/evmWalletProvider.ts
var DEFAULT_WALLETS_DIR = (0, import_node_path.join)((0, import_node_os.homedir)(), ".bnbagent", "wallets");
function listKeystoreFiles(dir) {
  if (!(0, import_node_fs.existsSync)(dir) || !(0, import_node_fs.statSync)(dir).isDirectory()) return [];
  return (0, import_node_fs.readdirSync)(dir).filter(
    (f) => f.startsWith("0x") && f.endsWith(".json")
  );
}
var EVMWalletProvider = class _EVMWalletProvider extends WalletProvider {
  static kind = "evm";
  // Arbitrary mechanical contract calls via LocalExecutor; sponsored
  // broadcast via the MegaFuel paymaster. sign.* derive automatically since
  // all three sign methods below are overridden.
  extraCapabilities = /* @__PURE__ */ new Set([
    CALLS_ARBITRARY,
    PAYMASTER_SPONSOR
  ]);
  #persist;
  #walletsDir;
  #signingPolicy;
  // The single persistent key representation. viem accounts are constructed
  // only for individual operations so the provider does not retain a second
  // account closure over the same key.
  #privateKeyHex;
  #source = "";
  /**
   * @throws {Error} If `password` is empty, `privateKey` is invalid, or no
   *   wallet can be resolved.
   */
  constructor(opts) {
    super();
    if (!opts.password) {
      throw new Error(
        "Password is required for wallet encryption. Please provide a secure password."
      );
    }
    this.#persist = opts.persist ?? true;
    this.#walletsDir = opts.walletsDir ?? DEFAULT_WALLETS_DIR;
    this.#signingPolicy = opts.signingPolicy ?? SigningPolicy.strictDefault();
    if (opts.privateKey) {
      this.#importPrivateKey(opts.privateKey, opts.password);
    } else if (this.#persist) {
      this.#loadWallet(opts.address, opts.password);
    } else {
      throw new Error(
        "private_key is required when persist=false (in-memory-only mode)"
      );
    }
  }
  // ── Static helpers ──────────────────────────────────────────────────
  /**
   * Check if an encrypted keystore exists on disk.
   *
   * @param address Check for a specific address (checksummed, `0x`-prefixed).
   *   If omitted, returns `true` if *any* keystore file exists.
   * @param walletsDir Override wallet directory.
   */
  static keystoreExists(address, walletsDir) {
    const dir = walletsDir ?? DEFAULT_WALLETS_DIR;
    if (!(0, import_node_fs.existsSync)(dir) || !(0, import_node_fs.statSync)(dir).isDirectory()) return false;
    if (address) return (0, import_node_fs.existsSync)((0, import_node_path.join)(dir, `${address}.json`));
    return listKeystoreFiles(dir).length > 0;
  }
  /**
   * List all wallet addresses that have keystores on disk.
   *
   * @returns Checksummed addresses (e.g. `["0x1234...abcd"]`), sorted.
   */
  static listWallets(walletsDir) {
    const dir = walletsDir ?? DEFAULT_WALLETS_DIR;
    return listKeystoreFiles(dir).map((f) => f.slice(0, -".json".length)).sort();
  }
  /** How the wallet was initialized: `"imported"`, `"loaded_keystore"`, or `"created_new"`. */
  get source() {
    return this.#source;
  }
  /** The SigningPolicy currently enforcing {@link signTypedData} calls. */
  get signingPolicy() {
    return this.#signingPolicy;
  }
  // ── Private key import ──────────────────────────────────────────────
  #importPrivateKey(privateKey, password) {
    try {
      const stripped = privateKey.startsWith("0x") ? privateKey.slice(2) : privateKey;
      if (stripped.length !== 64) {
        throw new Error("Private key must be 64 hex characters (32 bytes)");
      }
      const pkHex = `0x${stripped}`;
      (0, import_accounts2.privateKeyToAccount)(pkHex);
      this.#privateKeyHex = pkHex;
      this.#source = "imported";
      if (this.#persist) {
        this.#saveKeystore(password);
      }
    } catch (e) {
      throw new Error(`Invalid private key: ${e.message}`);
    }
  }
  // ── Load from disk ───────────────────────────────────────────────────
  #loadWallet(address, password) {
    if (address) {
      this.#loadKeystore(address, password);
      return;
    }
    const wallets = _EVMWalletProvider.listWallets(this.#walletsDir);
    if (wallets.length === 1) {
      this.#loadKeystore(wallets[0], password);
    } else if (wallets.length > 1) {
      const listRepr = `[${wallets.map((w) => `'${w}'`).join(", ")}]`;
      throw new Error(
        `Multiple wallets found in ${this.#walletsDir}: ${listRepr}. Set WALLET_ADDRESS to specify which one to use.`
      );
    } else {
      this.#createWallet(password);
    }
  }
  #loadKeystore(address, password) {
    const ksPath = (0, import_node_path.join)(this.#walletsDir, `${address}.json`);
    if (!(0, import_node_fs.existsSync)(ksPath)) {
      throw new Error(`Keystore not found: ${ksPath}`);
    }
    try {
      const raw = (0, import_node_fs.readFileSync)(ksPath, "utf8");
      const keystore = JSON.parse(raw);
      const privateKeyBytes = decryptKeystoreV3(keystore, password);
      const pkHex = `0x${(0, import_utils2.bytesToHex)(privateKeyBytes)}`;
      (0, import_accounts2.privateKeyToAccount)(pkHex);
      this.#privateKeyHex = pkHex;
      this.#source = "loaded_keystore";
    } catch (e) {
      const err = e;
      if (err.message.startsWith("Failed to decrypt keystore")) {
        throw err;
      }
      throw new Error(`Failed to load keystore ${ksPath}: ${err.message}`);
    }
  }
  #createWallet(password) {
    const pkHex = (0, import_accounts2.generatePrivateKey)();
    this.#privateKeyHex = pkHex;
    this.#source = "created_new";
    if (this.#persist) {
      this.#saveKeystore(password);
    }
  }
  // ── Save to disk ─────────────────────────────────────────────────────
  #saveKeystore(password) {
    (0, import_node_fs.mkdirSync)(this.#walletsDir, { recursive: true });
    (0, import_node_fs.chmodSync)(this.#walletsDir, 448);
    const privateKeyBytes = (0, import_utils2.hexToBytes)(this.#requirePrivateKeyHex().slice(2));
    const keystore = encryptKeystoreV3(privateKeyBytes, password);
    const ksPath = (0, import_node_path.join)(
      this.#walletsDir,
      `${this.#requireAccount().address}.json`
    );
    const tmpPath = (0, import_node_path.join)(
      this.#walletsDir,
      `.ks_${Date.now()}_${Math.random().toString(36).slice(2)}.tmp`
    );
    try {
      (0, import_node_fs.writeFileSync)(tmpPath, JSON.stringify(keystore), { mode: 384 });
      (0, import_node_fs.chmodSync)(tmpPath, 384);
      (0, import_node_fs.renameSync)(tmpPath, ksPath);
    } catch (e) {
      try {
        if ((0, import_node_fs.existsSync)(tmpPath)) {
          (0, import_node_fs.unlinkSync)(tmpPath);
        }
      } catch {
      }
      throw e;
    }
  }
  // ── Public API ───────────────────────────────────────────────────────
  #requireAccount() {
    return (0, import_accounts2.privateKeyToAccount)(this.#requirePrivateKeyHex());
  }
  #requirePrivateKeyHex() {
    if (!this.#privateKeyHex) throw new Error("Wallet has been destroyed");
    return this.#privateKeyHex;
  }
  get address() {
    return this.#requireAccount().address;
  }
  /** Sign a legacy (gasPrice) transaction. */
  async signTransaction(tx) {
    const account = this.#requireAccount();
    const transaction = tx;
    const rawTransaction = await account.signTransaction(transaction);
    const parsed = (0, import_viem15.parseTransaction)(rawTransaction);
    const hash = (0, import_viem15.keccak256)(rawTransaction);
    return {
      rawTransaction,
      hash,
      r: parsed.r,
      s: parsed.s,
      v: parsed.v
    };
  }
  /** Sign a message using EIP-191 personal sign. */
  async signMessage(message) {
    const account = this.#requireAccount();
    const signature = await account.signMessage({ message });
    const { r, s, v } = (0, import_viem15.parseSignature)(signature);
    return {
      messageHash: (0, import_viem15.hashMessage)(message),
      r,
      s,
      v,
      signature
    };
  }
  /**
   * Sign EIP-712 typed data after passing the configured {@link SigningPolicy}.
   *
   * The policy check runs first and may throw
   * {@link import("../signing/errors.js").PolicyViolation}.
   */
  async signTypedData(domain, types, message) {
    check(
      this.#signingPolicy,
      domain,
      types,
      message
    );
    return this.#rawSignTypedData(domain, types, message);
  }
  /**
   * BYPASSES SigningPolicy. Tests + trusted SDK code only.
   *
   * Calls the raw EIP-712 signer without policy enforcement. Every call
   * emits a `console.warn` so audit grep can find bypasses. Production /
   * agent-reachable code MUST NOT call this.
   */
  async _DANGEROUS_signTypedDataNoPolicy(domain, types, message) {
    const caller = _EVMWalletProvider.#callerLocation();
    console.warn(
      `_DANGEROUS_sign_typed_data_no_policy invoked from ${caller} \u2014 POLICY BYPASS`
    );
    return this.#rawSignTypedData(domain, types, message);
  }
  static #callerLocation() {
    const stack = new Error().stack ?? "";
    const lines = stack.split("\n").slice(1);
    const frame = lines.find((l) => !l.includes("evmWalletProvider"));
    return (frame ?? lines[0] ?? "<unknown>").trim();
  }
  async #rawSignTypedData(domain, types, message) {
    const account = this.#requireAccount();
    const messageTypes = Object.fromEntries(
      Object.entries(types).filter(([k]) => k !== "EIP712Domain")
    );
    const primaryType = inferPrimaryType(types);
    const signature = await account.signTypedData({
      domain,
      types: messageTypes,
      primaryType,
      message
    });
    const { r, s, v } = (0, import_viem15.parseSignature)(signature);
    const messageHash = (0, import_viem15.hashTypedData)({
      domain,
      types: messageTypes,
      primaryType,
      message
    });
    return { messageHash, r, s, v, signature };
  }
  /** Export the private key in hex format. Handle with extreme care. */
  exportPrivateKey() {
    return this.#requirePrivateKeyHex();
  }
  /** Export the wallet as Keystore V3 JSON (MetaMask/Geth compatible). */
  exportKeystore(password) {
    if (!password) throw new Error("password is required for keystore export");
    const privateKeyBytes = (0, import_utils2.hexToBytes)(this.#requirePrivateKeyHex().slice(2));
    return encryptKeystoreV3(privateKeyBytes, password);
  }
  /** Release the retained key after the caller no longer needs local signing. */
  destroy() {
    this.#privateKeyHex = void 0;
  }
  /** Path of the encrypted Keystore V3 file, or an in-memory marker. */
  get keyLocation() {
    if (!this.#persist) return "in-memory (not persisted)";
    if (!this.#privateKeyHex) return this.#walletsDir;
    return (0, import_node_path.join)(this.#walletsDir, `${this.address}.json`);
  }
  /**
   * `true` if an encrypted keystore for this address is on disk.
   *
   * In-memory-only wallets (`persist=false`) have no durable key material
   * and always report `false`.
   */
  exists() {
    if (!this.#persist || !this.#privateKeyHex) return false;
    return _EVMWalletProvider.keystoreExists(this.address, this.#walletsDir);
  }
};

// src/wallets/altana/permissions.ts
var import_viem16 = require("viem");
var REGISTRY_FORBIDDEN_SELECTORS = new Set(
  [
    "approve(address,uint256)",
    "setApprovalForAll(address,bool)",
    "transferFrom(address,address,uint256)",
    "safeTransferFrom(address,address,uint256)",
    "safeTransferFrom(address,address,uint256,bytes)"
  ].map((signature) => (0, import_viem16.toFunctionSelector)(signature))
);
var PORTO_ANY_TARGET = "0x3232323232323232323232323232323232323232";
var PORTO_ANY_SELECTOR = "0x32323232";
function selectorOf(signature) {
  if (signature.startsWith("0x")) {
    return /^0x[0-9a-fA-F]{8}$/u.test(signature) ? signature.toLowerCase() : null;
  }
  try {
    return (0, import_viem16.toFunctionSelector)(signature);
  } catch {
    return null;
  }
}
function callPermissionBoundary(chainId, registry, paymentToken) {
  const forbiddenTokens = new Set(
    paymentToken ? [paymentToken.toLowerCase()] : []
  );
  try {
    for (const asset of listAssets(chainId)) {
      forbiddenTokens.add(asset.address.toLowerCase());
    }
  } catch {
  }
  return { registry: registry?.toLowerCase(), forbiddenTokens };
}
function checkCallPermission(call, boundary, label) {
  if (!call.to || !call.signature) {
    throw new Error(`${label} must bind both to and signature`);
  }
  const to = (0, import_viem16.getAddress)(call.to);
  const selector = selectorOf(call.signature);
  if (to.toLowerCase() === PORTO_ANY_TARGET || selector === PORTO_ANY_SELECTOR) {
    throw new Error(
      `${label} cannot use Porto's any-target or any-function wildcard (got ${JSON.stringify({ to: call.to, signature: call.signature })}): it would also grant the payment tokens and the Registry's ERC-721 approval and transfer functions`
    );
  }
  if (selector === null) {
    throw new Error(
      `${label} needs a function signature or an exact 4-byte selector (got ${JSON.stringify(call.signature)}): anything else reaches the Altana relay unchecked`
    );
  }
  if (boundary.forbiddenTokens.has(to.toLowerCase())) {
    throw new Error(
      "session calls to catalog payment tokens are forbidden: provision Commerce allowances outside the session so they cannot outlive session expiry or revocation"
    );
  }
  if (to.toLowerCase() === boundary.registry && REGISTRY_FORBIDDEN_SELECTORS.has(selector)) {
    throw new Error(
      `session calls to the Registry's ERC-721 approval and transfer functions are forbidden (got ${JSON.stringify(call.signature)}): an agent NFT approval would outlive session expiry or revocation`
    );
  }
  return {
    to,
    signature: call.signature.startsWith("0x") ? selector : call.signature
  };
}
function checkSessionPermissions(permissions, chainId, label = "session permissions") {
  if (permissions.calls === void 0) {
    return permissions;
  }
  const preset = presetTargets(chainId);
  const boundary = callPermissionBoundary(
    chainId,
    preset?.registry,
    preset?.paymentToken
  );
  return {
    ...permissions,
    calls: permissions.calls.map(
      (call, i) => checkCallPermission(call, boundary, `${label}.calls[${i}]`)
    )
  };
}
function presetTargets(chainId) {
  const network = Object.values(NETWORKS).find((n) => n.chainId === chainId);
  const deployment = BNB_CHAIN_ADDRESSES[chainId];
  if (!network || !deployment) {
    return null;
  }
  return {
    registry: (0, import_viem16.getAddress)(network.registryContract),
    commerce: (0, import_viem16.getAddress)(network.commerceContract),
    router: (0, import_viem16.getAddress)(network.routerContract),
    policy: (0, import_viem16.getAddress)(network.policyContract),
    paymentToken: deployment.paymentToken
  };
}

// src/wallets/altana/provider.ts
var import_node_fs2 = require("fs");
var import_viem21 = require("viem");
var import_accounts4 = require("viem/accounts");

// src/abis/erc20.ts
var erc20Abi = [
  {
    "inputs": [],
    "name": "decimals",
    "outputs": [
      {
        "internalType": "uint8",
        "name": "",
        "type": "uint8"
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
        "internalType": "address",
        "name": "account",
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
    "inputs": [
      {
        "internalType": "address",
        "name": "owner",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "spender",
        "type": "address"
      }
    ],
    "name": "allowance",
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
    "inputs": [
      {
        "internalType": "address",
        "name": "spender",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "value",
        "type": "uint256"
      }
    ],
    "name": "approve",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  }
];

// src/wallets/altana/passkey.ts
var import_viem17 = require("viem");
var WEBAUTHN_P256_KEY_TYPE = 1;
var PASSKEY_REVOKE_ABI = (0, import_viem17.parseAbi)([
  "function revoke(bytes32 keyHash)",
  "function revokeKey(address user, bytes32 keyId)",
  "function isValidKey(address user, bytes32 keyId) view returns (bool)"
]);
function webAuthnP256KeyHash(publicKey) {
  return (0, import_viem17.keccak256)(
    (0, import_viem17.encodeAbiParameters)(
      [{ type: "uint8" }, { type: "bytes32" }],
      [WEBAUTHN_P256_KEY_TYPE, (0, import_viem17.keccak256)(publicKey)]
    )
  );
}
function keyStoreKeyId(publicKey) {
  return (0, import_viem17.keccak256)(publicKey);
}
function passkeyRevokeCalls(wallet, keyStore, publicKey, registered) {
  const calls = [];
  if (registered) {
    calls.push({
      to: keyStore,
      value: 0n,
      data: (0, import_viem17.encodeFunctionData)({
        abi: PASSKEY_REVOKE_ABI,
        functionName: "revokeKey",
        args: [wallet, keyStoreKeyId(publicKey)]
      })
    });
  }
  calls.push({
    to: wallet,
    value: 0n,
    data: (0, import_viem17.encodeFunctionData)({
      abi: PASSKEY_REVOKE_ABI,
      functionName: "revoke",
      args: [webAuthnP256KeyHash(publicKey)]
    })
  });
  return calls;
}

// src/wallets/altana/permit2.ts
var import_viem18 = require("viem");
var import_accounts3 = require("viem/accounts");
var PERMIT2_ALLOWANCE_ABI = (0, import_viem18.parseAbi)([
  "event Permit(address indexed owner, address indexed token, address indexed spender, uint160 amount, uint48 expiration, uint48 nonce)",
  "event Approval(address indexed owner, address indexed token, address indexed spender, uint160 amount, uint48 expiration)",
  "function allowance(address owner, address token, address spender) view returns (uint160 amount, uint48 expiration, uint48 nonce)",
  "function lockdown((address token, address spender)[] approvals)"
]);
var PERMIT_EVENT = PERMIT2_ALLOWANCE_ABI[0];
var APPROVAL_EVENT = PERMIT2_ALLOWANCE_ABI[1];
var SIGNATURE_CHECKER_APPROVAL_EVENT = (0, import_viem18.parseAbiItem)(
  "event SignatureCheckerApprovalSet(bytes32 indexed keyHash, address indexed checker, bool isApproved)"
);
var DEFAULT_PERMIT2_LOG_CHUNK = 5000n;
var SECP256K1_KEY_TYPE = 2n;
function sessionKeyHash(publicKey) {
  if (/^0x[0-9a-fA-F]{128}$/u.test(publicKey)) {
    return webAuthnP256KeyHash(publicKey);
  }
  return (0, import_viem18.keccak256)(
    (0, import_viem18.encodeAbiParameters)(
      [{ type: "uint256" }, { type: "bytes32" }],
      [
        SECP256K1_KEY_TYPE,
        (0, import_viem18.keccak256)((0, import_viem18.padHex)((0, import_accounts3.publicKeyToAddress)(publicKey), { size: 32 }))
      ]
    )
  );
}
async function scanPermit2Allowances(client, permit2, owner, opts) {
  const chunk = opts.chunkSize ?? DEFAULT_PERMIT2_LOG_CHUNK;
  if (chunk <= 0n) {
    throw new Error(
      `listPermit2Allowances: chunkSize must be positive, got ${chunk}`
    );
  }
  const toBlock = opts.toBlock ?? await client.getBlockNumber({ cacheTime: 0 });
  const token = opts.tokens?.map((t) => (0, import_viem18.getAddress)(t));
  const pairs = /* @__PURE__ */ new Map();
  for (let from = opts.fromBlock; from <= toBlock; from += chunk) {
    const to = from + chunk - 1n < toBlock ? from + chunk - 1n : toBlock;
    for (const event of [PERMIT_EVENT, APPROVAL_EVENT]) {
      const logs = await client.getLogs({
        address: permit2,
        event,
        args: { owner, ...token ? { token } : {} },
        fromBlock: from,
        toBlock: to,
        strict: true
      });
      for (const log of logs) {
        const pair = {
          token: (0, import_viem18.getAddress)(log.args.token),
          spender: (0, import_viem18.getAddress)(log.args.spender)
        };
        pairs.set(`${pair.token}:${pair.spender}`, pair);
      }
    }
  }
  const live = [];
  for (const pair of pairs.values()) {
    const [amount, expiration, nonce] = await client.readContract({
      address: permit2,
      abi: PERMIT2_ALLOWANCE_ABI,
      functionName: "allowance",
      args: [owner, pair.token, pair.spender]
    });
    if (amount > 0n) {
      live.push({ ...pair, amount, expiration, nonce });
    }
  }
  return live;
}
async function hasCheckerApproval(client, wallet, keyHash, checker, opts) {
  const chunk = opts.chunkSize ?? DEFAULT_PERMIT2_LOG_CHUNK;
  if (chunk <= 0n) {
    throw new Error(`chunkSize must be positive, got ${chunk}`);
  }
  const toBlock = opts.toBlock ?? await client.getBlockNumber({ cacheTime: 0 });
  for (let from = opts.fromBlock; from <= toBlock; from += chunk) {
    const to = from + chunk - 1n < toBlock ? from + chunk - 1n : toBlock;
    const logs = await client.getLogs({
      address: wallet,
      event: SIGNATURE_CHECKER_APPROVAL_EVENT,
      args: keyHash === void 0 ? { checker } : { keyHash, checker },
      fromBlock: from,
      toBlock: to,
      strict: true
    });
    if (logs.some((log) => log.args.isApproved)) {
      return true;
    }
  }
  return false;
}
var EMPTY_STORAGE_ROOT = "0x56e81f171bcc55a6ff8345e692c0f86e5b48e01b996cadc001622fb5e363b421";
async function usedAsAccountAt(client, address, blockNumber) {
  const [code, proof] = await Promise.all([
    client.getCode({ address, blockNumber }),
    client.getProof({ address, storageKeys: [], blockNumber })
  ]);
  const hasCode = code !== void 0 && code !== "0x";
  const storageRoot = proof.storageHash.toLowerCase();
  const hasStorage = storageRoot !== EMPTY_STORAGE_ROOT && !/^0x0*$/u.test(storageRoot);
  return hasCode || hasStorage;
}
async function findDelegationBlock(client, wallet) {
  const head = await client.getBlockNumber({ cacheTime: 0 });
  if (!await usedAsAccountAt(client, wallet, head)) {
    throw new Error(
      `findDelegationBlock: ${wallet} has no code or storage at the latest block ${head}, so it is not a delegated account`
    );
  }
  if (await usedAsAccountAt(client, wallet, 0n)) {
    return 0n;
  }
  let lo = 0n;
  let hi = head;
  while (hi - lo > 1n) {
    const mid = (lo + hi) / 2n;
    if (await usedAsAccountAt(client, wallet, mid)) {
      hi = mid;
    } else {
      lo = mid;
    }
  }
  return hi;
}
function permit2LockdownCalls(permit2, pairs, zeroOuterFor) {
  const approvals = pairs.map((p) => ({
    token: (0, import_viem18.getAddress)(p.token),
    spender: (0, import_viem18.getAddress)(p.spender)
  }));
  const calls = approvals.length === 0 ? [] : [
    {
      to: permit2,
      value: 0n,
      data: (0, import_viem18.encodeFunctionData)({
        abi: PERMIT2_ALLOWANCE_ABI,
        functionName: "lockdown",
        args: [approvals]
      })
    }
  ];
  for (const token of new Set(zeroOuterFor.map((t) => (0, import_viem18.getAddress)(t)))) {
    calls.push(outerPermit2ApprovalCall(permit2, token, 0n));
  }
  return calls;
}
function outerPermit2ApprovalCall(permit2, token, amount) {
  return {
    to: (0, import_viem18.getAddress)(token),
    value: 0n,
    data: (0, import_viem18.encodeFunctionData)({
      abi: erc20Abi,
      functionName: "approve",
      args: [permit2, amount]
    })
  };
}
function planPermit2Cleanup(allowances, opts) {
  const keep = new Set((opts.keepSpenders ?? []).map((s) => (0, import_viem18.getAddress)(s)));
  return {
    lock: allowances.filter((a) => !keep.has((0, import_viem18.getAddress)(a.spender))),
    kept: allowances.filter((a) => keep.has((0, import_viem18.getAddress)(a.spender)))
  };
}

// src/wallets/altana/sdkLoader.ts
var ALTANA_SDK_PACKAGE = "@altananetwork/sdk";
var ALTANA_SDK_TESTED_VERSION = "0.7.1";
var realImporter = () => import(ALTANA_SDK_PACKAGE);
var importAltanaSdkModule = realImporter;
var cachedModule = null;
function isModuleNotFound(error) {
  const code = error?.code;
  if (code === "ERR_MODULE_NOT_FOUND" || code === "MODULE_NOT_FOUND") {
    return true;
  }
  const message = error instanceof Error ? error.message : String(error);
  return /cannot find (module|package)/i.test(message) && message.includes(ALTANA_SDK_PACKAGE);
}
function validateAltanaSdk(mod) {
  const candidate = mod;
  const missing = [];
  if (!candidate || typeof candidate.createClient !== "function") {
    missing.push("createClient");
  }
  if (!candidate || typeof candidate.signerFromPrivateKey !== "function") {
    missing.push("signerFromPrivateKey");
  }
  if (!candidate || typeof candidate.BNB !== "object" || candidate.BNB === null) {
    missing.push("BNB");
  }
  if (missing.length > 0) {
    throw new Error(
      `Incompatible ${ALTANA_SDK_PACKAGE} runtime: missing required export(s) ${missing.join(
        ", "
      )}. Install the tested version exactly: pnpm add ${ALTANA_SDK_PACKAGE}@${ALTANA_SDK_TESTED_VERSION}`
    );
  }
  return candidate;
}
async function loadAltanaSdk() {
  if (!cachedModule) {
    cachedModule = importAltanaSdkModule().then(
      (mod) => {
        try {
          return validateAltanaSdk(mod);
        } catch (error) {
          cachedModule = null;
          throw error;
        }
      },
      (error) => {
        cachedModule = null;
        if (isModuleNotFound(error)) {
          throw new Error(
            `The Altana wallet provider requires the optional peer dependency '${ALTANA_SDK_PACKAGE}' (not installed). Install it with: pnpm add ${ALTANA_SDK_PACKAGE} \u2014 note it is licensed GPL-3.0-or-later and published as ESM-only.`,
            { cause: error }
          );
        }
        throw error;
      }
    );
  }
  return cachedModule;
}

// src/wallets/altana/session.ts
var ALTANA_SESSION_VERSION = 1;
var NON_PRIVATE_KEY_SIGNER_GUIDANCE = "only sessions backed by a 'privateKey' signer can be serialized: a passkey cannot be exported by design and an injected signer lives in the user's wallet. Grant the agent's session with a privateKey session signer (the SDK's default when sessionSigner is omitted), or keep the granting process alive instead of persisting.";
function bigintReviver(_key, value) {
  if (value !== null && typeof value === "object" && !Array.isArray(value)) {
    const record = value;
    const keys = Object.keys(record);
    if (keys.length === 1 && keys[0] === "$bigint") {
      const encoded = record.$bigint;
      if (typeof encoded === "string") {
        return BigInt(encoded);
      }
    }
  }
  return value;
}
async function deserializeSession(serialized) {
  let parsed;
  try {
    parsed = JSON.parse(serialized, bigintReviver);
  } catch (error) {
    throw new Error(
      `not a serialized Altana session (invalid JSON): ${error.message}`,
      { cause: error }
    );
  }
  if (parsed === null || typeof parsed !== "object") {
    throw new Error("not a serialized Altana session (expected a JSON object)");
  }
  const envelope = parsed;
  if (envelope.version !== ALTANA_SESSION_VERSION) {
    throw new Error(
      `unsupported Altana session version ${JSON.stringify(envelope.version)} (this SDK reads version ${ALTANA_SESSION_VERSION}). Re-grant the session or upgrade @bnb-chain/bnbagent.`
    );
  }
  const signerRecord = envelope.signer;
  const privateKey = signerRecord?.privateKey;
  if (signerRecord?.type !== "privateKey" || typeof privateKey !== "string") {
    throw new Error(
      `cannot restore Altana session (stored signer type '${String(signerRecord?.type)}'): ${NON_PRIVATE_KEY_SIGNER_GUIDANCE}`
    );
  }
  const walletAddress = envelope.walletAddress;
  const publicKey = envelope.publicKey;
  const permissions = envelope.permissions;
  const expiry = envelope.expiry;
  if (typeof walletAddress !== "string" || typeof publicKey !== "string" || typeof expiry !== "number" || permissions === null || typeof permissions !== "object") {
    throw new Error(
      "not a serialized Altana session (missing walletAddress/publicKey/permissions/expiry)"
    );
  }
  const sdk = await loadAltanaSdk();
  const signer = sdk.signerFromPrivateKey(privateKey);
  if (signer.publicKey.toLowerCase() !== publicKey.toLowerCase()) {
    throw new Error(
      `Altana session integrity check failed: the stored private key does not derive the stored publicKey (${publicKey}). The file was corrupted or assembled from two different sessions \u2014 refusing to restore. Re-grant the session.`
    );
  }
  return {
    walletAddress,
    signer,
    publicKey,
    permissions,
    expiry
  };
}

// src/wallets/altana/x402.ts
var import_viem20 = require("viem");

// src/x402/budget.ts
var import_viem19 = require("viem");

// src/x402/errors.ts
var X402SignerError = class extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "X402SignerError";
  }
};
var X402RecipientMismatchError = class extends X402SignerError {
  constructor(message) {
    super(message);
    this.name = "X402RecipientMismatchError";
  }
};
var X402AmountExceededError = class extends X402SignerError {
  constructor(message, options) {
    super(message, options);
    this.name = "X402AmountExceededError";
  }
};
var X402BudgetExhaustedError = class extends X402SignerError {
  constructor(message) {
    super(message);
    this.name = "X402BudgetExhaustedError";
  }
};
var X402PolicyError = class extends X402SignerError {
  constructor(message, opts) {
    super(
      message,
      opts?.cause !== void 0 ? { cause: opts.cause } : void 0
    );
    this.name = "X402PolicyError";
  }
};
var X402NoPayableRouteError = class extends X402SignerError {
  constructor(message) {
    super(message);
    this.name = "X402NoPayableRouteError";
  }
};

// src/x402/budget.ts
function assertNonNegative(amount) {
  if (amount < 0n) {
    throw new X402BudgetExhaustedError(
      `budget amount must be non-negative, got ${amount}`
    );
  }
}
var SessionBudgetTracker = class {
  #caps = /* @__PURE__ */ new Map();
  #spent = /* @__PURE__ */ new Map();
  /**
   * @param caps `{checksumOrRawTokenAddress: maxTotalBaseUnits}`. Addresses
   *   are checksum-normalized on construction; a missing token is treated
   *   as having no cap — i.e. unlimited session spend for that token
   *   (per-call cap is still enforced separately by `X402Signer`).
   */
  constructor(caps) {
    if (caps) {
      for (const [addr, cap] of Object.entries(caps)) {
        this.#caps.set((0, import_viem19.getAddress)(addr), cap);
      }
    }
  }
  capFor(token) {
    const cap = this.#caps.get((0, import_viem19.getAddress)(token));
    return cap ?? null;
  }
  spent(token) {
    return this.#spent.get((0, import_viem19.getAddress)(token)) ?? 0n;
  }
  /**
   * Atomic check-and-increment for the session budget.
   *
   * No `await` occurs between reading `spent`/`cap` and writing the new
   * `spent` value, so two `signPayment` calls racing on the same token
   * cannot both observe the pre-increment `spent` and overspend the cap.
   * The caller performs the slow work (signing) after this returns and
   * calls {@link rollback} on failure to release the reservation.
   *
   * @throws {X402BudgetExhaustedError} If the reservation would exceed the
   *   cap, or if `amount` is negative.
   */
  reserve(token, amount) {
    assertNonNegative(amount);
    const cs = (0, import_viem19.getAddress)(token);
    const cap = this.#caps.get(cs);
    const cur = this.#spent.get(cs) ?? 0n;
    if (cap !== void 0 && cur + amount > cap) {
      throw new X402BudgetExhaustedError(
        `value ${amount} would exceed session budget for ${cs} (spent ${cur} / cap ${cap})`
      );
    }
    this.#spent.set(cs, cur + amount);
  }
  /**
   * Release an earlier {@link reserve} (decrement, floored at zero).
   *
   * Pure arithmetic — never throws, even on a redundant double-rollback.
   */
  rollback(token, amount) {
    const cs = (0, import_viem19.getAddress)(token);
    const cur = this.#spent.get(cs) ?? 0n;
    const next = cur - amount;
    this.#spent.set(cs, next > 0n ? next : 0n);
  }
};

// src/wallets/altana/x402.ts
var X_PAYMENT_HEADER = "X-PAYMENT";
var PAYMENT_SIGNATURE_HEADER = "PAYMENT-SIGNATURE";
var X_PAYMENT_RESPONSE_HEADER = "X-PAYMENT-RESPONSE";
var NETWORK_ALIAS_CHAIN_IDS = {
  bsc: 56,
  bnb: 56,
  "bsc-testnet": 97
};
function chainIdFromX402Network(network) {
  const caip = /^eip155:(\d+)$/.exec(network.trim());
  if (caip) {
    return Number(caip[1]);
  }
  return NETWORK_ALIAS_CHAIN_IDS[network.trim().toLowerCase()] ?? null;
}
function parseX402Challenge(url, body) {
  const rawAccepts = Array.isArray(body.accepts) ? body.accepts : [];
  const routes = [];
  for (const entry of rawAccepts) {
    const amount = entry.maxAmountRequired ?? entry.amount;
    const asset = entry.asset;
    const payTo = entry.payTo;
    const network = entry.network;
    if (amount === void 0 || typeof asset !== "string" || typeof payTo !== "string" || typeof network !== "string") {
      continue;
    }
    const timeout = entry.maxTimeoutSeconds;
    routes.push({
      raw: entry,
      option: {
        network,
        scheme: String(entry.scheme ?? "exact"),
        asset,
        tokenName: entry.extra?.name,
        amount: BigInt(amount),
        payTo,
        // Real B402 wire carries the rail in extra.assetTransferMethod
        // ("permit2-exact" | "eip3009"); the top-level spelling is legacy.
        transferMethod: entry.transferMethod ?? entry.extra?.assetTransferMethod,
        maxTimeoutSeconds: timeout !== void 0 && timeout !== null ? Number(timeout) : null,
        preferred: Boolean(entry.preferred ?? false),
        requiresApproval: Boolean(entry.requiresApproval ?? false),
        description: entry.description
      }
    });
  }
  return {
    quote: {
      url,
      description: body.error ?? body.description,
      accepts: routes.map((r) => r.option),
      raw: body
    },
    routes
  };
}
function isPermit2Route(option) {
  const tag = `${option.scheme} ${option.transferMethod ?? ""}`.toLowerCase();
  return tag.includes("permit2");
}
function selectX402Route(routes, chainId, expectedAsset) {
  const candidates = routes.filter(
    (r) => chainIdFromX402Network(r.option.network) === chainId && (expectedAsset === void 0 || r.option.asset.toLowerCase() === expectedAsset.toLowerCase())
  );
  const rank = (r) => (isPermit2Route(r.option) ? 0 : 2) + (r.option.preferred ? 0 : 1);
  return [...candidates].sort((a, b) => rank(a) - rank(b))[0] ?? null;
}
function exactPermit2RouteMatches(candidate, expected, trustedSpenders) {
  const { raw } = candidate;
  const extra = typeof raw.extra === "object" && raw.extra !== null && !Array.isArray(raw.extra) ? raw.extra : null;
  if (extra === null) return false;
  const rawAmount = raw.amount ?? raw.maxAmountRequired;
  if (raw.amount !== void 0 && raw.maxAmountRequired !== void 0 || typeof rawAmount !== "string" || !/^[1-9]\d*$/.test(rawAmount)) {
    return false;
  }
  try {
    const spender = (0, import_viem20.getAddress)(String(extra.spenderAddress ?? ""));
    return raw.scheme === expected.scheme && raw.network === expected.network && typeof raw.asset === "string" && (0, import_viem20.getAddress)(raw.asset) === (0, import_viem20.getAddress)(expected.asset) && BigInt(rawAmount) === expected.amount && typeof raw.payTo === "string" && (0, import_viem20.getAddress)(raw.payTo) === (0, import_viem20.getAddress)(expected.payTo) && raw.maxTimeoutSeconds === expected.maxTimeoutSeconds && (raw.transferMethod === void 0 || raw.transferMethod === expected.transferMethod) && extra.assetTransferMethod === expected.transferMethod && extra.name === expected.name && extra.version === expected.version && spender === (0, import_viem20.getAddress)(expected.spenderAddress) && trustedSpenders.has(spender.toLowerCase());
  } catch {
    return false;
  }
}
function canonicalJson2(value) {
  if (value === null) return "null";
  if (typeof value === "string" || typeof value === "boolean") {
    return JSON.stringify(value);
  }
  if (typeof value === "number") {
    return Number.isFinite(value) ? JSON.stringify(value) : null;
  }
  if (Array.isArray(value)) {
    const encoded = value.map(canonicalJson2);
    return encoded.every((entry) => entry !== null) ? `[${encoded.join(",")}]` : null;
  }
  if (typeof value !== "object" || value === null) return null;
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) return null;
  const entries = [];
  for (const key of Object.keys(value).sort()) {
    const item = value[key];
    if (item === void 0) continue;
    const encoded = canonicalJson2(item);
    if (encoded === null) return null;
    entries.push(`${JSON.stringify(key)}:${encoded}`);
  }
  return `{${entries.join(",")}}`;
}
function exactResourceMatches(actual, expected) {
  const resourceHasValidKnownFields = (value) => {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      return false;
    }
    const record = value;
    return typeof record.url === "string" && record.url.length > 0 && (record.description === void 0 || typeof record.description === "string") && (record.mimeType === void 0 || typeof record.mimeType === "string");
  };
  if (!resourceHasValidKnownFields(actual) || !resourceHasValidKnownFields(expected)) {
    return false;
  }
  const actualCanonical = canonicalJson2(actual);
  const expectedCanonical = canonicalJson2(expected);
  return actualCanonical !== null && actualCanonical === expectedCanonical;
}
async function parseBody(response) {
  const text2 = await response.text();
  try {
    return JSON.parse(text2);
  } catch {
    return text2;
  }
}
function normalizeX402PaymentHeader(header, challenge) {
  let envelope;
  try {
    const parsed = JSON.parse(
      Buffer.from(header, "base64").toString("utf8")
    );
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return header;
    }
    envelope = parsed;
  } catch {
    return header;
  }
  let changed = false;
  if (envelope.resource == null && challenge.resource != null) {
    envelope.resource = challenge.resource;
    changed = true;
  }
  if (envelope.x402Version == null && challenge.x402Version != null) {
    envelope.x402Version = challenge.x402Version;
    changed = true;
  }
  const payload = envelope.payload;
  if (payload !== null && typeof payload === "object" && !Array.isArray(payload)) {
    const p = payload;
    const permit = p.permit;
    if (p.permit2Authorization == null && permit !== null && typeof permit === "object" && !Array.isArray(permit) && typeof p.from === "string") {
      const pm = permit;
      p.permit2Authorization = {
        permitted: pm.permitted,
        from: p.from,
        spender: pm.spender,
        nonce: pm.nonce,
        deadline: pm.deadline,
        witness: pm.witness
      };
      changed = true;
    }
  }
  if (!changed) {
    return header;
  }
  return Buffer.from(JSON.stringify(envelope), "utf8").toString("base64");
}
function transactionFromResponse(response) {
  const header = response.headers.get(X_PAYMENT_RESPONSE_HEADER);
  if (!header) {
    return void 0;
  }
  try {
    const decoded = JSON.parse(
      Buffer.from(header, "base64").toString("utf8")
    );
    const tx = decoded.transaction ?? decoded.txHash ?? decoded.transactionHash;
    return typeof tx === "string" ? tx : void 0;
  } catch {
    return void 0;
  }
}
var AltanaX402Payer = class {
  exactTransferMethods = ["permit2-exact"];
  #provider;
  #budget;
  #expectedAsset;
  #expectedPayTo;
  #fetch;
  /** @internal Constructed by {@link AltanaWalletProvider.makeX402Payer}. */
  constructor(provider, opts = {}) {
    this.#provider = provider;
    this.#budget = opts.sessionBudget instanceof SessionBudgetTracker ? opts.sessionBudget : new SessionBudgetTracker(opts.sessionBudget);
    this.#expectedAsset = opts.expectedAsset;
    this.#expectedPayTo = opts.expectedPayTo;
    this.#fetch = opts.fetchImpl ?? globalThis.fetch;
  }
  /** Fetch the 402 challenge for `url` without paying (empty `accepts` when the endpoint answered non-402). */
  async quote(url, opts) {
    const response = await this.#fetch(url, {
      method: opts?.method ?? "GET",
      ...opts?.body !== void 0 ? { body: opts.body } : {}
    });
    if (response.status !== 402) {
      await response.text();
      return { url, accepts: [], raw: { status: response.status } };
    }
    const body = await parseBody(response);
    if (typeof body !== "object" || body === null) {
      throw new Error(
        `x402 challenge from ${url} is not a JSON object (got ${typeof body})`
      );
    }
    return parseX402Challenge(url, body).quote;
  }
  /**
   * Atomically pay the caller-bound Permit2 route. The challenge is fetched
   * once; the exact raw entry validated below is the entry passed to Altana
   * for signing, so no second selection or quote/pay drift is possible.
   */
  async requestExact(url, opts) {
    const expected = opts.expectedRoute;
    if (expected.x402Version !== 2 || expected.scheme !== "exact" || expected.transferMethod !== "permit2-exact" || !/^eip155:\d+$/.test(expected.network) || !(0, import_viem20.isAddress)(expected.asset) || !(0, import_viem20.isAddress)(expected.payTo) || !(0, import_viem20.isAddress)(expected.spenderAddress) || expected.amount <= 0n || !Number.isSafeInteger(expected.maxTimeoutSeconds) || expected.maxTimeoutSeconds <= 0 || expected.name.length === 0 || expected.version.length === 0) {
      throw new X402NoPayableRouteError("invalid expected x402 route binding");
    }
    if (expected.resource.url !== url || !exactResourceMatches(expected.resource, expected.resource)) {
      throw new X402NoPayableRouteError(
        "invalid expected x402 resource binding"
      );
    }
    let trustedSpenders;
    try {
      trustedSpenders = new Set(
        expected.trustedSpenders.map(
          (spender) => (0, import_viem20.getAddress)(spender).toLowerCase()
        )
      );
    } catch {
      throw new X402NoPayableRouteError(
        "expected x402 route contains an invalid trusted spender"
      );
    }
    if (trustedSpenders.size === 0 || !trustedSpenders.has((0, import_viem20.getAddress)(expected.spenderAddress).toLowerCase())) {
      throw new X402NoPayableRouteError(
        "expected x402 Permit2 proxy is outside trustedSpenders"
      );
    }
    const chainId = await this.#provider._x402ChainId();
    if (expected.network !== `eip155:${chainId}`) {
      throw new X402NoPayableRouteError(
        `expected x402 route ${expected.network} is not on wallet chain ${chainId}`
      );
    }
    if (this.#expectedAsset !== void 0 && expected.asset.toLowerCase() !== this.#expectedAsset.toLowerCase()) {
      throw new X402NoPayableRouteError(
        "expected x402 route conflicts with the payer asset pin"
      );
    }
    if (this.#expectedPayTo !== void 0 && expected.payTo.toLowerCase() !== this.#expectedPayTo.toLowerCase()) {
      throw new X402RecipientMismatchError(
        `expected payTo ${expected.payTo} != payer pin ${this.#expectedPayTo}`
      );
    }
    if (expected.amount > opts.maxPayment) {
      throw new X402AmountExceededError(
        `expected x402 amount ${expected.amount} exceeds maxPayment ${opts.maxPayment}`
      );
    }
    const method = opts.method ?? "GET";
    const init = {
      method,
      ...opts.body !== void 0 ? { body: opts.body } : {}
    };
    const first = await this.#fetch(url, init);
    if (first.status !== 402) {
      const response = await parseBody(first);
      if (first.ok) {
        return { paid: false, cacheHit: true, response };
      }
      throw new X402NoPayableRouteError(
        `exact x402 request expected HTTP 402 or 2xx, got ${first.status}`
      );
    }
    const parsed = await parseBody(first);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      throw new X402NoPayableRouteError(
        "exact x402 challenge is not a JSON object"
      );
    }
    const challengeBody = parsed;
    if (challengeBody.x402Version !== expected.x402Version) {
      throw new X402NoPayableRouteError(
        "x402 challenge version does not match the exact route binding"
      );
    }
    if (!exactResourceMatches(challengeBody.resource, expected.resource)) {
      throw new X402NoPayableRouteError(
        "x402 challenge resource does not match the exact route binding"
      );
    }
    const { routes } = parseX402Challenge(url, challengeBody);
    const route = routes.find(
      (candidate) => exactPermit2RouteMatches(candidate, expected, trustedSpenders)
    );
    if (route === void 0) {
      throw new X402NoPayableRouteError(
        "x402 challenge has no route matching the exact trusted binding"
      );
    }
    const resource = challengeBody.resource;
    const requirement = {
      ...route.raw,
      x402Version: expected.x402Version,
      ...resource !== void 0 && resource !== null ? { resource } : {}
    };
    this.#budget.reserve(expected.asset, expected.amount);
    try {
      const { header: signedHeader } = await this.#provider._signX402Payment(requirement);
      const header = normalizeX402PaymentHeader(signedHeader, {
        x402Version: expected.x402Version,
        resource
      });
      const paid = await this.#fetch(url, {
        ...init,
        headers: {
          [X_PAYMENT_HEADER]: header,
          [PAYMENT_SIGNATURE_HEADER]: header
        }
      });
      if (!paid.ok) {
        throw new Error(
          `x402 payment for ${url} was signed but the paid retry failed: HTTP ${paid.status} (amount ${expected.amount}, asset ${expected.asset})`
        );
      }
      const transaction = transactionFromResponse(paid);
      return {
        paid: true,
        success: true,
        response: await parseBody(paid),
        amount: expected.amount,
        asset: expected.asset,
        network: expected.network,
        payTo: expected.payTo,
        transferMethod: expected.transferMethod,
        spenderAddress: expected.spenderAddress,
        ...transaction ? { transaction } : {}
      };
    } catch (error) {
      this.#budget.rollback(expected.asset, expected.amount);
      throw error;
    }
  }
  /**
   * Fetch `url`, paying the 402 challenge (once) if within `maxPayment`.
   *
   * The signed requirement is byte-identical to the one validated here —
   * no re-fetch between check and sign. A non-402 first answer returns
   * without paying (cache-hit semantics).
   */
  async request(url, opts) {
    const method = opts.method ?? "GET";
    const init = {
      method,
      ...opts.body !== void 0 ? { body: opts.body } : {}
    };
    const first = await this.#fetch(url, init);
    if (first.status !== 402) {
      if (!first.ok) {
        throw new Error(
          `x402 request to ${url} failed before payment: HTTP ${first.status}`
        );
      }
      return { success: true, response: await parseBody(first) };
    }
    const challengeBody = await parseBody(first);
    const { routes } = parseX402Challenge(url, challengeBody);
    const chainId = await this.#provider._x402ChainId();
    const route = selectX402Route(routes, chainId, this.#expectedAsset);
    if (!route) {
      const seen = routes.map((r) => `${r.option.network}:${r.option.asset}`).join(", ") || "<none>";
      throw new X402NoPayableRouteError(
        `no payable x402 route on chain ${chainId}${this.#expectedAsset ? ` for asset ${this.#expectedAsset}` : ""} for ${url} (challenge routes: ${seen})`
      );
    }
    const { option } = route;
    if (this.#expectedPayTo !== void 0 && option.payTo.toLowerCase() !== this.#expectedPayTo.toLowerCase()) {
      throw new X402RecipientMismatchError(
        `quoted payTo ${option.payTo} != expected ${this.#expectedPayTo}`
      );
    }
    if (option.amount > opts.maxPayment) {
      throw new X402AmountExceededError(
        `x402 route asks ${option.amount} ${option.tokenName ?? option.asset}, above maxPayment ${opts.maxPayment}`
      );
    }
    const x402Version = challengeBody.x402Version ?? 2;
    const resource = challengeBody.resource;
    const requirement = {
      ...route.raw,
      x402Version,
      ...resource !== void 0 && resource !== null ? { resource } : {}
    };
    this.#budget.reserve(option.asset, option.amount);
    try {
      const { header: signedHeader } = await this.#provider._signX402Payment(requirement);
      const header = normalizeX402PaymentHeader(signedHeader, {
        x402Version,
        resource
      });
      const paid = await this.#fetch(url, {
        ...init,
        headers: {
          [X_PAYMENT_HEADER]: header,
          [PAYMENT_SIGNATURE_HEADER]: header
        }
      });
      if (!paid.ok) {
        throw new Error(
          `x402 payment for ${url} was signed but the paid retry failed: HTTP ${paid.status} (amount ${option.amount}, asset ${option.asset})`
        );
      }
      const transaction = transactionFromResponse(paid);
      return {
        success: true,
        response: await parseBody(paid),
        amount: option.amount,
        asset: option.asset,
        network: option.network,
        payTo: option.payTo,
        ...transaction ? { transaction } : {}
      };
    } catch (error) {
      this.#budget.rollback(option.asset, option.amount);
      throw error;
    }
  }
};

// src/wallets/altana/provider.ts
var ALTANA_NONCE_RETRY_TRIES = 4;
var ALTANA_NONCE_RETRY_DELAY_MS = 5e3;
var NONCE_ERROR_PATTERN = /InvalidNonce|nonce/i;
var MAX_EXPIRY_SECONDS = 1e11;
var P256_PUBLIC_KEY = /^0x[0-9a-fA-F]{128}$/u;
function isPasskeySession(session) {
  if (typeof session === "string") {
    return P256_PUBLIC_KEY.test(session);
  }
  return session.signer?.type === "passkey" || P256_PUBLIC_KEY.test(session.publicKey);
}
var AltanaWalletProvider = class _AltanaWalletProvider extends WalletProvider {
  static kind = "altana";
  /**
   * Altana requires a trusted admin to pre-provision a bounded Commerce
   * allowance (see {@link setErc8183Allowance}), so SDK-side allowance
   * management in `ERC8183Client.fund` must be skipped — that path would call
   * `sendTx` → `signTransaction`, which this wallet does not have.
   */
  fundBundlesApproval = true;
  // Assigned in the constructor: session mode adds x402.pay (payments are
  // signed by session keys only — the SDK/relay does not pay from admin).
  extraCapabilities;
  #network;
  #address;
  #privateKey;
  #adminSigner;
  #session;
  #nonceRetryTries;
  #nonceRetryDelayMs;
  #sdkClientPromise = null;
  #adminPromise = null;
  /** paymentToken cache, keyed by lowercased commerce address. */
  #paymentTokens = /* @__PURE__ */ new Map();
  /**
   * Serial submission queue: the relay races its own account-nonce view
   * when intents land back-to-back, so one provider never lets two of its
   * relay submissions (execute / grantSession / revokeSession) overlap.
   * Cross-process races still exist — the nonce retry absorbs those.
   */
  #queueTail = Promise.resolve();
  constructor(opts) {
    super();
    const sources = [opts.privateKey, opts.signer, opts.session].filter(
      (value) => value !== void 0
    ).length;
    if (sources !== 1) {
      throw new Error(
        `AltanaWalletProvider requires exactly one of privateKey (admin mode), signer (admin mode) or session (session mode); got ${sources === 0 ? "none" : "more than one"}.`
      );
    }
    this.#network = opts.network ?? "bnb-mainnet";
    this.#nonceRetryTries = opts.nonceRetry?.tries ?? ALTANA_NONCE_RETRY_TRIES;
    this.#nonceRetryDelayMs = opts.nonceRetry?.delayMs ?? ALTANA_NONCE_RETRY_DELAY_MS;
    this.extraCapabilities = /* @__PURE__ */ new Set([
      BROADCAST_SELF,
      CALLS_ARBITRARY,
      INTENTS_ERC8004,
      INTENTS_ERC8183,
      ...opts.session ? [X402_PAY] : []
    ]);
    if (opts.session) {
      this.#session = opts.session;
      this.#privateKey = null;
      this.#adminSigner = null;
      this.#address = opts.session.walletAddress;
      return;
    }
    this.#session = null;
    if (opts.signer) {
      if (opts.signer.type === "passkey") {
        throw new Error(
          "AltanaWalletProvider does not support passkey admin signers: a passkey wallet's address is only known after an async createWallet (it is a bootstrap EOA, not the signer's address). Use the Altana SDK directly for passkey flows, or an EOA-backed signer here."
        );
      }
      this.#adminSigner = opts.signer;
      this.#privateKey = null;
      this.#address = opts.signer.address;
      return;
    }
    this.#adminSigner = null;
    const raw = opts.privateKey;
    const stripped = raw.startsWith("0x") ? raw.slice(2) : raw;
    if (!/^[0-9a-fA-F]{64}$/.test(stripped)) {
      throw new Error(
        "Invalid private key: must be 64 hex characters (32 bytes)"
      );
    }
    this.#privateKey = `0x${stripped}`;
    this.#address = (0, import_accounts4.privateKeyToAccount)(this.#privateKey).address;
  }
  /** `"admin"` (can grant/revoke sessions) or `"session"` (execute only). */
  get mode() {
    return this.#session ? "session" : "admin";
  }
  /**
   * The wallet's on-chain address. EIP-7702 makes this the admin EOA
   * itself; in session mode it is the granted session's `walletAddress`.
   */
  get address() {
    return this.#address;
  }
  /**
   * Admin mode from an encrypted Keystore V3 file on disk — reuses
   * {@link EVMWalletProvider}'s keystore handling (scrypt + AES-128-CTR,
   * `~/.bnbagent/wallets/`) so one keystore can back both the local-signing
   * and the Altana identity of the same EOA. Follows EVMWalletProvider's
   * get-or-create flow unless `create: false`: a missing keystore is created
   * and persisted, with a warning.
   */
  static adminFromKeystore(opts) {
    const where = opts.walletsDir ?? "~/.bnbagent/wallets";
    if (opts.create === false && !EVMWalletProvider.keystoreExists(opts.address, opts.walletsDir)) {
      throw new Error(
        `adminFromKeystore: no keystore${opts.address ? ` for ${opts.address}` : ""} in ${where} and create is false; refusing to create a new admin key. Check walletsDir / address, or restore the keystore.`
      );
    }
    const evm = new EVMWalletProvider({
      password: opts.password,
      address: opts.address,
      walletsDir: opts.walletsDir
    });
    if (evm.source === "created_new") {
      console.warn(
        `adminFromKeystore: no keystore in ${where}, so a NEW admin key ${evm.address} was created and saved there. It controls a fresh wallet with no funds or sessions. If you expected an existing admin, stop and check walletsDir / address (create: false makes this an error).`
      );
    }
    return new _AltanaWalletProvider({
      privateKey: evm.exportPrivateKey(),
      network: opts.network
    });
  }
  /**
   * Session mode from the environment: `ALTANA_SESSION` (the serialized
   * session JSON, wins when both are set) or `ALTANA_SESSION_FILE` (path
   * to it). The payload contains the session private key — treat the file
   * like key material (mode 0600, never commit).
   */
  static async sessionFromEnv(opts) {
    const inline = getEnv("ALTANA_SESSION");
    const file = getEnv("ALTANA_SESSION_FILE");
    let serialized;
    if (inline) {
      serialized = inline;
    } else if (file) {
      if (process.platform !== "win32") {
        const mode = (0, import_node_fs2.statSync)(file).mode & 511;
        if ((mode & 63) !== 0) {
          console.warn(
            `[AltanaWalletProvider] ${file} is group/other-readable (mode ${mode.toString(8)}) but contains the session private key \u2014 chmod 600 it.`
          );
        }
      }
      serialized = (0, import_node_fs2.readFileSync)(file, "utf8");
    } else {
      throw new Error(
        "no Altana session in the environment: set ALTANA_SESSION (the serialized session JSON) or ALTANA_SESSION_FILE (path to a session file written from serializeSession output)."
      );
    }
    const session = await deserializeSession(serialized);
    return new _AltanaWalletProvider({
      session,
      network: opts?.network,
      nonceRetry: opts?.nonceRetry
    });
  }
  /**
   * Grant an on-chain session key scoped by `permissions` until `expiry`.
   * Admin mode only. Registration costs ~$0.50 in native BNB (charged by
   * the KeyStoreController) plus gas — unless `register: false`, which
   * grants an ephemeral session with no registry entry and no fee (see
   * {@link AltanaGrantSessionProviderOpts.register} for the visibility
   * trade-off). Persist the result with `serializeSession` — a re-created
   * session object with the same values but different bytes will NOT be
   * honored on-chain.
   *
   * `expiry` is validated up front (integer Unix SECONDS, in the future,
   * not a milliseconds timestamp) because a dead-on-arrival grant still
   * pays the registration fee — same rationale as `ERC8183Client.createJob`'s
   * expiredAt pre-flight.
   *
   * Every call permission must pass the checks `defaultAgentPermissions`
   * applies to `extraCalls`, whoever built the set (SRC-1403): Porto
   * would turn a missing `to` or `signature` into a wildcard, and send any
   * `0x`-prefixed signature to the relay unchecked.
   */
  async grantSession(opts) {
    this.#requireAdmin("grantSession");
    const permissions = checkSessionPermissions(
      opts.permissions,
      await this.#chainId(),
      "grantSession: permissions"
    );
    const expiry = opts.expiry;
    if (!Number.isInteger(expiry) || expiry <= 0) {
      throw new Error(
        `grantSession: expiry must be a positive integer of Unix epoch SECONDS; got ${expiry}`
      );
    }
    if (expiry >= MAX_EXPIRY_SECONDS) {
      throw new Error(
        `grantSession: expiry ${expiry} looks like a milliseconds timestamp \u2014 pass Unix epoch SECONDS (e.g. Math.floor(Date.now() / 1000) + 3600). Refusing to pay the ~$0.50 registration fee for a broken grant.`
      );
    }
    const nowSeconds = Math.floor(Date.now() / 1e3);
    if (expiry <= nowSeconds) {
      throw new Error(
        `grantSession: expiry ${expiry} is not in the future (now ${nowSeconds}); the session would be dead on arrival. Refusing to pay the ~$0.50 registration fee for it.`
      );
    }
    if (opts.register === false) {
      await this.#v050Sdk("grantSession with register: false");
    }
    const sdkClient = await this.#sdkClient();
    const { wallet, signer } = await this.#adminWalletAndSigner();
    return this.#enqueue(
      () => this.#withNonceRetry(
        "grantSession",
        () => sdkClient.grantSession({
          wallet,
          signer,
          permissions,
          expiry: opts.expiry,
          ...opts.sessionSigner ? { sessionSigner: opts.sessionSigner } : {},
          ...opts.register !== void 0 ? { register: opts.register } : {},
          ...opts.feeToken ? { feeToken: opts.feeToken } : {}
        })
      )
    );
  }
  /**
   * Register an already-granted **ephemeral** session key in the KeyStore
   * registry — the lazy counterpart to `grantSession({ register: false })`.
   * Admin mode only; requires `@altananetwork/sdk` >= 0.5.0. Registration
   * changes nothing about the session's power (the account already
   * enforces permissions/expiry); it only makes the key visible to
   * registry readers such as `verify_authorization`, and costs the usual
   * ~$0.50 fee. Idempotent: an already-registered key returns
   * `{ alreadyRegistered: true }` without submitting or paying.
   */
  async registerSessionKey(session, opts) {
    this.#requireAdmin("registerSessionKey");
    const { client } = await this.#v050Sdk("registerSessionKey");
    const { wallet, signer } = await this.#adminWalletAndSigner();
    const result = await this.#enqueue(
      () => this.#withNonceRetry(
        "registerSessionKey",
        () => client.registerSessionKey({
          wallet,
          signer,
          session,
          ...opts?.feeToken ? { feeToken: opts.feeToken } : {}
        })
      )
    );
    if (!result.alreadyRegistered && result.status === "FAILED") {
      throw new Error(
        `Altana relay reported FAILED for registerSessionKey (callsId ${result.callsId})`
      );
    }
    return result;
  }
  /**
   * On-chain balances for this wallet: native BNB, plus any `tokens`
   * (ERC-20) requested. BEP-677 scaled-UI-amount tokens are detected via
   * ERC-165 by the SDK and their `display`/`scaled` values carry the
   * ui-multiplier; `raw` is always the unscaled `balanceOf` that
   * transfers and allowances operate on. Works in both modes (pure read —
   * no relay submission, no queue). Requires `@altananetwork/sdk` >=
   * 0.4.0; the `tokens` option requires >= 0.5.0.
   */
  async balances(opts) {
    let client;
    if (opts?.tokens !== void 0) {
      ({ client } = await this.#v050Sdk("balances with tokens"));
    } else {
      client = await this.#sdkClient();
      if (typeof client.balances !== "function") {
        throw new Error(
          "Altana balances requires '@altananetwork/sdk' >= 0.4.0 (the installed version has no client.balances). Upgrade with: pnpm add @altananetwork/sdk@latest"
        );
      }
    }
    return client.balances({
      wallet: this.#address,
      ...opts?.tokens !== void 0 ? { tokens: opts.tokens } : {}
    });
  }
  /**
   * Revoke a session (by object or by its public key). Admin mode only.
   * Free at the protocol level (gas only); effect is immediate — the
   * session's next execute fails at the on-chain validator.
   *
   * Passkey (WebAuthn/P256) sessions, which the SDK's own revoke cannot
   * remove, are revoked here directly: one relay batch with the account's
   * `revoke` under the WebAuthn-P256 key hash, plus the KeyStore entry when
   * the key is registered (read through `client`, default the network's
   * public RPC). They are recognised by a passkey signer or by their
   * 64-byte P256 public key, so a bare public key works too; the 65-byte
   * `0x04`-prefixed secp256k1 key goes through the SDK as before.
   *
   * Revoking does not remove Permit2 allowances the session already signed
   * (SRC-1609). Right after the revoke, one batch sets the outer
   * `approve(Permit2, 0)` of the tokens in {@link AltanaRevokeOpts.permit2Reset}
   * and locks down what `permit2Cleanup` found; the result lists the tokens
   * covered in `permit2Reset.covered`.
   */
  async revokeSession(session, opts) {
    this.#requireAdmin("revokeSession");
    const sdkClient = await this.#sdkClient();
    const { wallet, signer } = await this.#adminWalletAndSigner();
    const feeToken = opts?.feeToken ? { feeToken: opts.feeToken } : {};
    let result;
    if (isPasskeySession(session)) {
      const calls = await this.#passkeyRevokeCalls(
        typeof session === "string" ? session : session.publicKey,
        opts?.client
      );
      result = await this.#enqueue(
        () => this.#withNonceRetry(
          "revokeSession",
          () => sdkClient.execute({ wallet, signer, calls, ...feeToken })
        )
      );
    } else {
      result = await this.#enqueue(
        () => this.#withNonceRetry(
          "revokeSession",
          () => sdkClient.revokeSession({ wallet, signer, session, ...feeToken })
        )
      );
    }
    if (result.status === "FAILED") {
      throw new Error(
        `Altana relay reported FAILED for revokeSession (callsId ${result.callsId})`
      );
    }
    return this.#afterRevoke(
      "revokeSession",
      result,
      typeof session === "string" ? session : session.publicKey,
      opts
    );
  }
  /**
   * Self-broadcasting wallets are their own executor: returns an
   * {@link AltanaIntentExecutor} bound to this provider and `context`.
   * Requires no `sign.transaction` — the relay owns build/broadcast.
   */
  makeExecutor(context) {
    return new AltanaIntentExecutor(this, context);
  }
  /**
   * Delegated x402 payer for this wallet's session (see
   * {@link AltanaX402Payer}). Session mode only: the SDK/relay signs x402
   * payments with session keys exclusively; run the payer where the
   * session lives. Requires `@altananetwork/sdk` >= 0.4.0 at first use and
   * the one-time admin setup ({@link approveX402SignatureChecker} +
   * {@link setPermit2Allowance}) — without them the facilitator's
   * `isValidSignature`/`transferFrom` fails on-chain, not here.
   *
   * `payerKwargs`: {@link AltanaX402PayerOptions} (`sessionBudget`,
   * `expectedAsset`, `expectedPayTo`, `fetchImpl`).
   */
  makeX402Payer(payerKwargs) {
    if (!this.#session) {
      throw new UnsupportedWalletOperation(X402_PAY, {
        reason: "Altana x402 payments are signed by session keys only (the SDK/relay does not pay from the admin key)",
        alternative: "grantSession(...) here, persist it with serializeSession, and construct a session-mode AltanaWalletProvider for the paying agent"
      });
    }
    return new AltanaX402Payer(this, payerKwargs);
  }
  /**
   * Return a quote-only signer backed by this provider's session key.
   *
   * The signer applies the same EIP-191 string hashing as
   * `EVMWalletProvider.signMessage(negotiationHash)`, then delegates the
   * digest to Altana's `signOrder`. The result is the complete ERC-1271
   * envelope verified against {@link address}; the session key address and
   * admin EOA never enter the quote envelope or generic `sign.*` capability
   * surface. Session mode only.
   */
  sessionQuoteSigner() {
    if (!this.#session) {
      throw new UnsupportedWalletOperation("erc8183.quote.sign", {
        reason: "Altana quote signing needs the session (session-mode provider)",
        alternative: "grantSession(...) in the trusted admin environment, persist it with serializeSession, and construct a session-mode AltanaWalletProvider for the agent"
      });
    }
    const session = this.#session;
    return {
      address: this.address,
      validUntil: session.expiry,
      signQuote: async (negotiationHash) => {
        const sdk = await loadAltanaSdk();
        if (typeof sdk.signOrder !== "function") {
          throw new Error(
            "Altana quote signing requires '@altananetwork/sdk' >= 0.4.0 (the installed version lacks signOrder). Upgrade with: pnpm add @altananetwork/sdk@latest"
          );
        }
        return sdk.signOrder(session, (0, import_viem21.hashMessage)(negotiationHash));
      }
    };
  }
  /**
   * Trusted setup for quote verification: authorize `checker` (normally the
   * ERC-8183 Commerce/verifier contract) to call this session's ERC-1271
   * validation path. Admin mode only; the agent never needs the admin EOA.
   *
   * Revoking the session/checker later prevents current-state acceptance but
   * does not invalidate a quote already verified at its `JobFunded`
   * acceptance block via `verifyQuoteSignature({ blockNumber })`.
   */
  async approveQuoteSignatureChecker(session, checker, opts) {
    return this.#setSignatureChecker("approveSignatureChecker", session, {
      checker,
      ...opts?.feeToken ? { feeToken: opts.feeToken } : {}
    });
  }
  /**
   * One-time x402 setup, step 1 of 2 (admin): whitelist `checker`
   * (default: Permit2) for `session`'s ERC-1271 verification — a relay
   * self-call to `setSignatureCheckerApproval(sessionKeyHash, checker,
   * true)`. Without it, `isValidSignature` answers the facilitator with a
   * failure and every payment settles as invalid. Once per session per
   * rail; costs the relay fee + gas. Requires `@altananetwork/sdk` >= 0.4.0.
   *
   * The result carries the approval's `blockNumber`, read through `client`
   * (default the network's public RPC): the block of its receipt, or the
   * block current before submitting if the receipt cannot be read. Nothing
   * is submitted when that first read fails. Store it with the session: it
   * is the `fromBlock` for the Permit2 cleanup when the session is revoked.
   */
  async approveX402SignatureChecker(session, opts) {
    this.#requireAdmin("approveSignatureChecker");
    let before;
    try {
      const reader = opts?.client ?? await this.#readClient();
      before = await reader.getBlockNumber();
    } catch (error) {
      throw new Error(
        `approveX402SignatureChecker: could not read the current block (${describeError(error)}); nothing was submitted. The block is the fromBlock for the revoke-time Permit2 cleanup; retry, or pass a client on a working RPC.`,
        { cause: error }
      );
    }
    const result = await this.#setSignatureChecker(
      "approveSignatureChecker",
      session,
      opts
    );
    const { blockNumber } = await this.#blockOf(result, opts?.client);
    return { ...result, blockNumber: blockNumber ?? before };
  }
  /**
   * Revoke a checker approved via {@link approveX402SignatureChecker}
   * (admin). Immediate kill switch for the session's x402 signing —
   * cheaper-grained than revoking the whole session.
   *
   * Allowances the session already signed into Permit2 survive the revoke
   * (SRC-1609); as in {@link revokeSession}, the revoke is followed by the
   * {@link AltanaRevokeOpts.permit2Reset} batch and any `permit2Cleanup`
   * lockdown. {@link listPermit2Allowances} and
   * {@link lockdownPermit2Allowances} do the cleanup separately.
   */
  async revokeX402SignatureChecker(session, opts) {
    const result = await this.#setSignatureChecker(
      "revokeSignatureChecker",
      session,
      opts
    );
    return this.#afterRevoke(
      "revokeX402SignatureChecker",
      result,
      session.publicKey,
      opts
    );
  }
  /**
   * Stored Permit2 (AllowanceTransfer) allowances this wallet granted since
   * `fromBlock` that are still non-zero, from Permit2's `Permit` and
   * `Approval` events. Includes allowances a session signed as a Permit2
   * signature checker, which outlive the checker, the session and its
   * expiry (SRC-1609), and any the admin set itself. Pure read; works in
   * both modes. Requires `@altananetwork/sdk` >= 0.4.0.
   */
  async listPermit2Allowances(opts) {
    const { module: module2 } = await this.#x402Sdk();
    const client = opts.client ?? await this.#readClient();
    return scanPermit2Allowances(
      client,
      (0, import_viem21.getAddress)(module2.PERMIT2_ADDRESS),
      this.#address,
      opts
    );
  }
  /**
   * Zero stored Permit2 allowances with Permit2's `lockdown` (admin), in one
   * atomic relay batch. `zeroOuterAllowance` also sets `approve(Permit2, 0)`
   * on every token in `pairs`. A locked-down allowance stays zero when the
   * outer Permit2 approval is raised again. Returns `null` without
   * submitting when `pairs` is empty.
   */
  async lockdownPermit2Allowances(pairs, opts) {
    this.#requireAdmin("lockdownPermit2Allowances");
    return this.#lockdown(
      pairs,
      opts?.zeroOuterAllowance ? pairs.map((p) => p.token) : []
    );
  }
  async #lockdown(pairs, zeroOuterFor, feeToken) {
    if (pairs.length === 0 && zeroOuterFor.length === 0) {
      return null;
    }
    const { module: module2 } = await this.#x402Sdk();
    const result = await this._relayExecute(
      permit2LockdownCalls(
        (0, import_viem21.getAddress)(module2.PERMIT2_ADDRESS),
        pairs,
        zeroOuterFor
      ),
      "lockdown Permit2 allowances",
      feeToken
    );
    if (result.status === "FAILED") {
      throw new Error(
        `Altana relay reported FAILED for lockdownPermit2Allowances (callsId ${result.callsId})`
      );
    }
    return result;
  }
  async setPermit2Allowance(token, amount, opts) {
    this.#requireAdmin("setPermit2Allowance");
    const cleanup = opts?.permit2Cleanup;
    if (cleanup !== void 0 && opts?.skipPermit2Cleanup) {
      throw new Error(
        "setPermit2Allowance: pass either permit2Cleanup or skipPermit2Cleanup, not both; nothing was submitted."
      );
    }
    if (cleanup !== void 0) {
      return this.#reapprovePermit2(token, amount, cleanup, opts?.feeToken);
    }
    if (amount > 0n && opts?.skipPermit2Cleanup !== true) {
      throw new Error(
        "setPermit2Allowance: a non-zero Permit2 approval re-arms every Permit2 allowance a session of this wallet signed earlier (SRC-1609). Pass permit2Cleanup: { client } (an RPC serving historical state, eth_getProof and logs) to lock them down in the same batch, or skipPermit2Cleanup: true if no session of this wallet was ever approved as a Permit2 signature checker. Nothing was submitted."
      );
    }
    const { client } = await this.#x402Sdk();
    const { wallet, signer } = await this.#adminWalletAndSigner();
    const result = await this.#enqueue(
      () => this.#withNonceRetry(
        "setPermit2Allowance",
        () => client.approveTokenForPermit2({
          wallet,
          signer,
          token,
          amount,
          ...opts?.feeToken ? { feeToken: opts.feeToken } : {}
        })
      )
    );
    if (result.status === "FAILED") {
      throw new Error(
        `Altana relay reported FAILED for setPermit2Allowance (callsId ${result.callsId})`
      );
    }
    return result;
  }
  /** `setPermit2Allowance` with `permit2Cleanup`: lockdown + approval, one batch. */
  async #reapprovePermit2(token, amount, cleanup, feeToken) {
    const { module: module2 } = await this.#x402Sdk();
    const permit2 = (0, import_viem21.getAddress)(module2.PERMIT2_ADDRESS);
    const client = cleanup.client ?? await this.#readClient();
    const fromBlock = await this.#reapproveFromBlock(client, cleanup.fromBlock);
    const scan = { ...cleanup, fromBlock, client };
    if (!await hasCheckerApproval(
      client,
      this.#address,
      void 0,
      permit2,
      scan
    )) {
      throw new Error(
        `setPermit2Allowance: the scan from block ${fromBlock} shows no Permit2 signature-checker approval for any session of this wallet, so finding no allowances would prove nothing: the RPC served no logs for the range, or no session was ever approved (then pass skipPermit2Cleanup: true). Nothing was submitted.`
      );
    }
    const plan = planPermit2Cleanup(
      await this.listPermit2Allowances({ ...scan, tokens: [token] }),
      cleanup
    );
    const result = await this._relayExecute(
      [
        ...permit2LockdownCalls(permit2, plan.lock, []),
        outerPermit2ApprovalCall(permit2, token, amount)
      ],
      "setPermit2Allowance",
      feeToken
    );
    if (result.status === "FAILED") {
      throw new Error(
        `Altana relay reported FAILED for setPermit2Allowance (callsId ${result.callsId})`
      );
    }
    return {
      ...result,
      permit2Cleanup: {
        allowances: plan.lock,
        kept: plan.kept,
        lockdown: result
      }
    };
  }
  /**
   * Where the re-arm scan starts: the wallet's first EIP-7702 delegation,
   * or `explicit` once it is proven to be no later than that.
   */
  async #reapproveFromBlock(client, explicit) {
    if (explicit === void 0) {
      try {
        return await findDelegationBlock(client, this.#address);
      } catch (error) {
        throw new Error(
          `setPermit2Allowance: could not find the wallet's first EIP-7702 delegation (${describeError(error)}); pass permit2Cleanup.client on an RPC that serves historical state and eth_getProof. Nothing was submitted.`,
          { cause: error }
        );
      }
    }
    if (explicit === 0n) {
      return explicit;
    }
    const before = explicit - 1n;
    let used;
    try {
      used = await usedAsAccountAt(client, this.#address, before);
    } catch (error) {
      throw new Error(
        `setPermit2Allowance: could not read the wallet's code and storage at block ${before} (${describeError(error)}), which proves that no session was approved as a Permit2 signature checker before fromBlock; pass permit2Cleanup.client on an RPC that serves historical state and eth_getProof. Nothing was submitted.`,
        { cause: error }
      );
    }
    if (used) {
      throw new Error(
        `setPermit2Allowance: the wallet already had code or storage at block ${before}, so a session approved as a Permit2 signature checker before fromBlock ${explicit} would be missed together with its allowances. Omit fromBlock to scan from the wallet's first EIP-7702 delegation. Nothing was submitted.`
      );
    }
    return explicit;
  }
  /**
   * Admin-only ERC-8183 setup: provision a bounded token allowance for the
   * Commerce contract before handing a session key to an agent.
   *
   * Session permissions never include ERC-20 `approve`: an allowance created
   * by a leaked session key would survive expiry/revocation and escape the
   * session spend cap. Keep `amount` no higher than the session's token cap,
   * and set it back to zero when the session is revoked.
   */
  async setErc8183Allowance(token, commerce, amount) {
    this.#requireAdmin("setErc8183Allowance");
    if (amount < 0n) {
      throw new Error(
        `setErc8183Allowance amount must be non-negative, got ${amount}`
      );
    }
    const checkedToken = (0, import_viem21.getAddress)(token);
    const checkedCommerce = (0, import_viem21.getAddress)(commerce);
    const result = await this._relayExecute(
      [
        {
          to: checkedToken,
          value: 0n,
          data: (0, import_viem21.encodeFunctionData)({
            abi: erc20Abi,
            functionName: "approve",
            args: [checkedCommerce, amount]
          })
        }
      ],
      "set ERC-8183 allowance"
    );
    if (result.status === "FAILED") {
      throw new Error(
        `Altana relay reported FAILED for setErc8183Allowance (callsId ${result.callsId})`
      );
    }
    return result;
  }
  // ── Internal plumbing (shared by the executor; not public API) ─────────
  /**
   * Submit a batch of calls through the relay as ONE atomic intent, on the
   * provider's serial queue with nonce-race retry. Dispatches the admin or
   * session path by construction mode.
   *
   * @internal Used by {@link AltanaIntentExecutor}.
   */
  async _relayExecute(calls, label, feeToken) {
    const sdkClient = await this.#sdkClient();
    const fee = feeToken ? { feeToken } : {};
    if (this.#session) {
      const session = this.#session;
      return this.#enqueue(
        () => this.#withNonceRetry(
          label,
          () => sdkClient.execute({ session, calls, ...fee })
        )
      );
    }
    const { wallet, signer } = await this.#adminWalletAndSigner();
    return this.#enqueue(
      () => this.#withNonceRetry(
        label,
        () => sdkClient.execute({ wallet, signer, calls, ...fee })
      )
    );
  }
  /**
   * Resolve (and cache forever) the ERC-8183 kernel's payment token via
   * the execution context's PublicClient. The fund intent does not carry
   * the token address — it is immutable on the kernel, so one read per
   * kernel per provider suffices.
   *
   * @internal Used by {@link AltanaIntentExecutor}.
   */
  async _paymentTokenFor(client, commerce, abi) {
    const key = commerce.toLowerCase();
    let cached = this.#paymentTokens.get(key);
    if (!cached) {
      cached = client.readContract({ address: commerce, abi, functionName: "paymentToken" }).then(
        (token) => {
          if (typeof token !== "string" || !token.startsWith("0x")) {
            throw new Error(
              `paymentToken() on ${commerce} returned a non-address value: ${String(token)}`
            );
          }
          return token;
        },
        (error) => {
          this.#paymentTokens.delete(key);
          throw error;
        }
      );
      this.#paymentTokens.set(key, cached);
    }
    return cached;
  }
  /**
   * Sign one raw 402 `accepts[]` requirement with this provider's session
   * via the SDK's module-level `signX402Payment(session, requirement)` →
   * complete `X-PAYMENT` header value. Signing is local to the SDK (no
   * relay submission), so it bypasses the serial queue and nonce retry;
   * it is chain-independent (the requirement's `network` carries the
   * chain).
   *
   * @internal Used by {@link AltanaX402Payer}.
   */
  async _signX402Payment(requirement) {
    if (!this.#session) {
      throw new UnsupportedWalletOperation(X402_PAY, {
        reason: "x402 signing needs the session (session-mode provider)"
      });
    }
    const { module: module2 } = await this.#x402Sdk();
    const result = await module2.signX402Payment(this.#session, requirement);
    if (typeof result?.header !== "string" || result.header.length === 0) {
      throw new Error(
        "Altana signX402Payment returned no X-PAYMENT header value; cannot pay"
      );
    }
    return result;
  }
  /**
   * The chain this provider pays x402 on (route-selection pin).
   *
   * @internal Used by {@link AltanaX402Payer}.
   */
  async _x402ChainId() {
    return this.#chainId();
  }
  async #chainId() {
    if (typeof this.#network !== "string") {
      return this.#network.chainId;
    }
    const sdk = await loadAltanaSdk();
    return this.#resolveNetwork(sdk).chainId;
  }
  /**
   * Post-revoke Permit2 work; the revoke itself already succeeded. Runs
   * the requested cleanup and, unless `permit2Reset: false`, resets the
   * outer Permit2 approvals, in one batch. Nothing to do without the SDK's
   * x402 surface, which a session needs to sign for Permit2 at all.
   */
  async #afterRevoke(label, revoked, sessionPublicKey, opts) {
    const cleanup = opts?.permit2Cleanup;
    const reset = opts?.permit2Reset !== false;
    if (cleanup === void 0 && !reset) {
      return revoked;
    }
    try {
      let permit2;
      try {
        const { module: module2 } = await this.#x402Sdk();
        permit2 = (0, import_viem21.getAddress)(module2.PERMIT2_ADDRESS);
      } catch (error) {
        if (cleanup === void 0) {
          return revoked;
        }
        throw error;
      }
      const client = cleanup?.client ?? opts?.client ?? await this.#readClient();
      let plan = { lock: [], kept: [] };
      if (cleanup !== void 0) {
        const approved = await hasCheckerApproval(
          client,
          this.#address,
          sessionKeyHash(sessionPublicKey),
          permit2,
          cleanup
        );
        if (!approved) {
          throw new Error(
            `the scan from block ${cleanup.fromBlock} shows no Permit2 signature-checker approval for this session, so finding no allowances would prove nothing: fromBlock is later than the approval (use the blockNumber approveX402SignatureChecker returned), the RPC served no logs for the range, or the session never approved Permit2`
          );
        }
        plan = planPermit2Cleanup(
          await this.listPermit2Allowances({ ...cleanup, client }),
          cleanup
        );
      }
      const keptTokens = new Set(
        plan.kept.map((a) => (0, import_viem21.getAddress)(a.token))
      );
      const extraTokens = opts?.permit2Reset ? opts.permit2Reset.extraTokens ?? [] : [];
      const outer = reset ? await this.#outerPermit2Approved(client, permit2, [
        ...extraTokens,
        ...plan.lock.map((a) => a.token)
      ]) : { covered: [], approved: [] };
      const resetTokens = outer.approved.filter((t) => !keptTokens.has(t));
      const batch = await this.#lockdown(
        plan.lock,
        resetTokens,
        opts?.feeToken
      );
      return {
        ...revoked,
        ...cleanup === void 0 ? {} : {
          permit2Cleanup: {
            allowances: plan.lock,
            kept: plan.kept,
            lockdown: batch
          }
        },
        ...reset ? {
          permit2Reset: {
            tokens: resetTokens,
            covered: outer.covered,
            batch
          }
        } : {}
      };
    } catch (error) {
      throw new Error(
        `${label} succeeded (callsId ${revoked.callsId}), but the Permit2 cleanup failed: ${describeError(error)}. Allowances the session signed may still be live; set the tokens' outer approval to 0 with setPermit2Allowance(token, 0n), or run listPermit2Allowances and lockdownPermit2Allowances.`,
        { cause: error }
      );
    }
  }
  /**
   * Read the outer Permit2 approval of this chain's catalog tokens plus
   * `extra`: the tokens read (`covered`) and those with a non-zero one.
   */
  async #outerPermit2Approved(client, permit2, extra) {
    let catalog = [];
    try {
      catalog = listAssets(await this.#chainId()).map((a) => a.address);
    } catch {
    }
    const tokens = [
      ...new Set([...catalog, ...extra].map((t) => (0, import_viem21.getAddress)(t)))
    ];
    const approvals = await Promise.all(
      tokens.map(
        (token) => client.readContract({
          address: token,
          abi: erc20Abi,
          functionName: "allowance",
          args: [this.#address, permit2]
        })
      )
    );
    return {
      covered: tokens,
      approved: tokens.filter((_, i) => (approvals[i] ?? 0n) > 0n)
    };
  }
  /** The batch revoking a passkey session key (see `./passkey.js`). */
  async #passkeyRevokeCalls(publicKey, client) {
    if (!P256_PUBLIC_KEY.test(publicKey)) {
      throw new Error(
        `revokeSession: a passkey session key must be the 64-byte P256 x || y public key; got ${publicKey.length / 2 - 1} bytes. Nothing was submitted.`
      );
    }
    const network = this.#resolveNetwork(await loadAltanaSdk());
    let registered;
    try {
      const reader = client ?? await this.#readClient();
      registered = await reader.readContract({
        address: network.keyStore,
        abi: PASSKEY_REVOKE_ABI,
        functionName: "isValidKey",
        args: [this.#address, keyStoreKeyId(publicKey)]
      });
    } catch (error) {
      throw new Error(
        `revokeSession: could not read whether the passkey session is registered in the KeyStore (${describeError(error)}); nothing was submitted. Retry, or pass a client on a working RPC.`,
        { cause: error }
      );
    }
    return passkeyRevokeCalls(
      this.#address,
      network.keyStore,
      publicKey,
      registered
    );
  }
  /** Block of a relay result's transaction; the relay reports only its hash. */
  async #blockOf(result, client) {
    if (result.transactionHash === void 0) {
      return {};
    }
    try {
      const reader = client ?? await this.#readClient();
      const receipt = await reader.getTransactionReceipt({
        hash: result.transactionHash
      });
      return { blockNumber: receipt.blockNumber };
    } catch {
      return {};
    }
  }
  /** Read client on the network's public RPC (Permit2 scans). */
  async #readClient() {
    const network = this.#resolveNetwork(await loadAltanaSdk());
    return (0, import_viem21.createPublicClient)({
      chain: network.chain,
      transport: (0, import_viem21.http)(network.publicRpcUrl)
    });
  }
  /** Shared body of approve/revokeX402SignatureChecker (admin, queued). */
  async #setSignatureChecker(method, session, opts) {
    this.#requireAdmin(method);
    const { client, module: module2 } = await this.#x402Sdk();
    const { wallet, signer } = await this.#adminWalletAndSigner();
    const result = await this.#enqueue(
      () => this.#withNonceRetry(
        method,
        () => client[method]({
          wallet,
          signer,
          session,
          checker: opts?.checker ?? module2.PERMIT2_ADDRESS,
          ...opts?.feeToken ? { feeToken: opts.feeToken } : {}
        })
      )
    );
    if (result.status === "FAILED") {
      throw new Error(
        `Altana relay reported FAILED for ${method} (callsId ${result.callsId})`
      );
    }
    return result;
  }
  /**
   * The SDK module + client, gated on the x402 surface shipped in
   * `@altananetwork/sdk` 0.4.0 (`signX402Payment` is module-level; the
   * checker methods live on the client). Duck-checked at first x402 use
   * so a 0.3.3 install keeps every non-x402 path working and fails here
   * with the exact upgrade to run.
   */
  async #x402Sdk() {
    const sdk = await loadAltanaSdk();
    const client = await this.#sdkClient();
    const missing = [
      typeof sdk.signX402Payment === "function" ? null : "signX402Payment",
      typeof client.signOrderTypedData === "function" ? null : "signOrderTypedData",
      typeof client.approveSignatureChecker === "function" ? null : "approveSignatureChecker",
      typeof sdk.PERMIT2_ADDRESS === "string" ? null : "PERMIT2_ADDRESS"
    ].filter(Boolean);
    if (missing.length > 0) {
      throw new Error(
        `Altana x402 support requires '@altananetwork/sdk' >= 0.4.0 (the installed version lacks ${missing.join(", ")}). Upgrade with: pnpm add @altananetwork/sdk@latest`
      );
    }
    return {
      client,
      module: sdk
    };
  }
  /**
   * The SDK module + client, gated on the 0.5.0 surface (`BNB_TESTNET`,
   * `registerSessionKey`, ERC-20/BEP-677 `balances`). Same duck-check
   * pattern as {@link #x402Sdk}: pre-0.5.0 installs keep every older path
   * working and fail here with the exact upgrade to run.
   */
  async #v050Sdk(feature) {
    const sdk = await loadAltanaSdk();
    const client = await this.#sdkClient();
    const missing = [
      typeof client.registerSessionKey === "function" ? null : "registerSessionKey",
      typeof client.balances === "function" ? null : "balances",
      sdk.BNB_TESTNET ? null : "BNB_TESTNET"
    ].filter(Boolean);
    if (missing.length > 0) {
      throw new Error(
        `Altana ${feature} requires '@altananetwork/sdk' >= 0.5.0 (the installed version lacks ${missing.join(", ")}). Upgrade with: pnpm add @altananetwork/sdk@latest`
      );
    }
    return {
      client,
      module: sdk
    };
  }
  #requireAdmin(operation) {
    if (this.#session) {
      throw new Error(
        `${operation} requires an admin-mode AltanaWalletProvider (constructed with privateKey or signer); a session-mode provider can only execute within its grant. Run ${operation} wherever the admin key lives.`
      );
    }
  }
  /** Resolve a network preset to the SDK's own config; pass customs through. */
  #resolveNetwork(sdk) {
    if (typeof this.#network !== "string") {
      return this.#network;
    }
    if (this.#network === "bnb-mainnet") {
      return sdk.BNB;
    }
    const testnet = sdk.BNB_TESTNET;
    if (!testnet) {
      throw new Error(
        "The 'bnb-testnet' network preset requires '@altananetwork/sdk' >= 0.5.0 (the installed version has no BNB_TESTNET export). Upgrade with: pnpm add @altananetwork/sdk@latest"
      );
    }
    return testnet;
  }
  async #sdkClient() {
    if (!this.#sdkClientPromise) {
      const promise = (async () => {
        const sdk = await loadAltanaSdk();
        return sdk.createClient({ chains: [this.#resolveNetwork(sdk)] });
      })();
      this.#sdkClientPromise = promise;
      promise.catch(() => {
        if (this.#sdkClientPromise === promise) {
          this.#sdkClientPromise = null;
        }
      });
    }
    return this.#sdkClientPromise;
  }
  /**
   * Admin wallet handle + signer, created exactly once per provider
   * (`createWallet` registers the account with the relay; it is
   * counterfactual and idempotent, but there is no reason to repeat it).
   */
  async #adminWalletAndSigner() {
    if (!this.#adminPromise) {
      const promise = (async () => {
        const sdk = await loadAltanaSdk();
        const signer = this.#adminSigner ?? sdk.signerFromPrivateKey(this.#privateKey);
        const sdkClient = await this.#sdkClient();
        const created = await sdkClient.createWallet({ signer });
        if (created.address.toLowerCase() !== this.#address.toLowerCase()) {
          throw new WalletIdentityMismatch({
            expected: this.#address,
            actual: created.address
          });
        }
        return { wallet: { address: created.address }, signer };
      })();
      this.#adminPromise = promise;
      promise.catch(() => {
        if (this.#adminPromise === promise) {
          this.#adminPromise = null;
        }
      });
    }
    return this.#adminPromise;
  }
  /** Chain `task` onto the serial queue; a failed task never poisons it. */
  #enqueue(task) {
    const result = this.#queueTail.then(() => task());
    this.#queueTail = result.then(
      () => void 0,
      () => void 0
    );
    return result;
  }
  /** Retry `fn` on relay nonce races (see the queue comment); rethrow the rest. */
  async #withNonceRetry(label, fn) {
    for (let attempt = 1; ; attempt++) {
      try {
        return await fn();
      } catch (error) {
        const message = describeError(error);
        if (attempt >= this.#nonceRetryTries || !NONCE_ERROR_PATTERN.test(message)) {
          throw error;
        }
        console.warn(
          `[AltanaWalletProvider] ${label}: relay nonce race (attempt ${attempt}/${this.#nonceRetryTries}), retrying in ${(this.#nonceRetryDelayMs / 1e3).toFixed(1)}s`
        );
        await sleep(this.#nonceRetryDelayMs);
      }
    }
  }
};
var AltanaIntentExecutor = class {
  #provider;
  #context;
  constructor(provider, context) {
    this.#provider = provider;
    this.#context = context;
  }
  async execute(intent) {
    const call = intent.call;
    if (!call) {
      const label2 = intent.name ?? intent.description ?? "None";
      throw new Error(
        `AltanaIntentExecutor requires Intent.call (a pre-encoded contract call); got None for intent '${label2}'`
      );
    }
    const label = intent.description ?? intent.name ?? "transaction";
    const calls = [
      {
        to: call.address,
        value: intent.value ?? 0n,
        data: (0, import_viem21.encodeFunctionData)({
          abi: call.abi,
          functionName: call.functionName,
          args: call.args
        })
      }
    ];
    if (intent.name === ERC8183_FUND) {
      const jobId = call.args[0];
      const amount = call.args[1];
      if (intent.kwargs?.jobId !== void 0 && intent.kwargs.jobId !== jobId) {
        throw new Error(
          "erc8183.fund kwargs.jobId must exactly match call.args[0]"
        );
      }
      if (intent.kwargs?.expectedBudget !== void 0 && intent.kwargs.expectedBudget !== amount) {
        throw new Error(
          "erc8183.fund kwargs.expectedBudget must exactly match call.args[1]"
        );
      }
      if (typeof amount !== "bigint") {
        throw new Error(
          "erc8183.fund call.args[1] must be a bigint amount; cannot verify the bounded Commerce allowance"
        );
      }
      if (typeof jobId !== "bigint") {
        throw new Error(
          "erc8183.fund call.args[0] must be a bigint jobId; cannot resolve the authoritative job payment token"
        );
      }
      const token = await this.#context.client.readContract({
        address: call.address,
        abi: call.abi,
        functionName: "jobPaymentToken",
        args: [jobId]
      });
      if (typeof token !== "string") {
        throw new Error(
          `erc8183.fund jobPaymentToken(${jobId}) returned a non-address value`
        );
      }
      const checkedToken = (0, import_viem21.getAddress)(token);
      const allowance = await this.#context.client.readContract({
        address: checkedToken,
        abi: erc20Abi,
        functionName: "allowance",
        args: [this.#provider.address, call.address]
      });
      if (allowance < amount) {
        throw new Error(
          `erc8183.fund needs ${amount} token units but Commerce allowance is ${allowance}; provision a bounded allowance from an admin provider with setErc8183Allowance() before handing the session to the agent`
        );
      }
    }
    const result = await this.#provider._relayExecute(calls, label);
    if (result.status === "FAILED") {
      throw new Error(
        `Altana relay reported FAILED for ${label} (callsId ${result.callsId})`
      );
    }
    if (!result.transactionHash) {
      throw new Error(
        `Altana relay returned status ${result.status} without a transactionHash for ${label} (callsId ${result.callsId}); cannot confirm on-chain inclusion`
      );
    }
    const timeoutSeconds = this.#context.receiptTimeout ?? getDefaultReceiptTimeout();
    const txResult = await waitForReceiptAndInterpret(
      this.#context.client,
      result.transactionHash,
      timeoutSeconds,
      { requireTransactionSeen: true }
    );
    return { ...txResult, callsId: result.callsId };
  }
};

// src/wallets/twak/confirm.ts
var import_node_child_process = require("child_process");
var import_node_string_decoder = require("string_decoder");
var TwakPaymentTermsMismatchError = class extends Error {
  constructor(field, expected, actual) {
    const relation = field === "amount" ? "exceeds" : "does not match";
    super(
      `twak's payment ${field} ${JSON.stringify(actual)} ${relation} the validated ${JSON.stringify(expected)}; payment declined before signing`
    );
    this.field = field;
    this.expected = expected;
    this.actual = actual;
    this.name = "TwakPaymentTermsMismatchError";
  }
  field;
  expected;
  actual;
};
var TwakPaymentNotSentError = class extends Error {
  constructor(error) {
    super(error.message, { cause: error });
    this.error = error;
    this.name = "TwakPaymentNotSentError";
  }
  error;
};
var TwakPaymentStateUnknownError = class extends Error {
  constructor(message, opts) {
    super(message, opts);
    this.name = "TwakPaymentStateUnknownError";
  }
};
var NOT_SENT_ERROR_CODES = /* @__PURE__ */ new Set([
  "PAYMENT_CANCELLED",
  "PERMIT2_APPROVAL_REQUIRED"
]);
var MAY_HAVE_PAID = "the payment was confirmed and may have been sent, so the session budget stays reserved; reconcile with the merchant before retrying";
function paidBody(stdout) {
  if (!stdout.trim()) {
    return null;
  }
  try {
    return JSON.parse(stdout);
  } catch {
    return stdout;
  }
}
function errorCode(stdout) {
  try {
    const payload = JSON.parse(stdout);
    const code = payload !== null && typeof payload === "object" ? payload.errorCode : void 0;
    return typeof code === "string" ? code : void 0;
  } catch {
    return void 0;
  }
}
var SIGN_PROMPT_TAIL = "Confirm? [y/N] ";
var SIGN_PROMPT_RE = /\nSign payment authorization: (?<amount>\d+) \(atomic\) (?<token>[^\n]*) on (?<network>[^\s()]+) \((?<chain>[^\s()]+)\)\nToken contract: (?<asset>0x[0-9a-fA-F]{40})\nRecipient:\s+(?<payTo>0x[0-9a-fA-F]{40})\nConfirm\? \[y\/N\] $/u;
var SIGN_PROMPT_MARKERS = [
  "Sign payment authorization:",
  "Token contract:",
  "Recipient:"
];
var APPROVAL_PROMPT_TAIL = "Approve unlimited Permit2 allowance? [y/N] ";
var PROMPT_QUIET_MS = 200;
function promptAmount(text2) {
  const amount = SIGN_PROMPT_RE.exec(text2)?.groups?.amount;
  if (amount === void 0) {
    throw new Error("twak sign prompt not found");
  }
  return BigInt(amount);
}
function checkSignPrompt(text2, expected) {
  const groups = SIGN_PROMPT_RE.exec(text2)?.groups;
  if (groups === void 0 || SIGN_PROMPT_MARKERS.some((marker) => text2.split(marker).length !== 2)) {
    return new TwakPaymentTermsMismatchError(
      "prompt",
      "twak v0.20.0 confirmation prompt",
      text2.slice(-300)
    );
  }
  if (BigInt(groups.amount) > expected.amount) {
    return new TwakPaymentTermsMismatchError(
      "amount",
      expected.amount.toString(),
      groups.amount
    );
  }
  const shown = [
    ["asset", expected.asset.toLowerCase(), groups.asset.toLowerCase()],
    ["network", expected.network.toLowerCase(), groups.network.toLowerCase()],
    ["payTo", expected.payTo.toLowerCase(), groups.payTo.toLowerCase()]
  ];
  for (const [field, want, got] of shown) {
    if (want !== got) {
      return new TwakPaymentTermsMismatchError(field, want, got);
    }
  }
  return null;
}
function spawnWithPrompt(bin, args, opts) {
  return new Promise((resolve, reject) => {
    const child = (0, import_node_child_process.spawn)(bin, args, {
      env: opts.env,
      stdio: ["pipe", "pipe", "pipe"]
    });
    const stdout = [];
    const decoder = new import_node_string_decoder.StringDecoder("utf8");
    let stderr = "";
    let answered = false;
    let killed = false;
    let quiet;
    const deadline = setTimeout(() => {
      killed = true;
      child.kill("SIGKILL");
    }, opts.timeoutMs);
    const answer = () => {
      if (answered || child.exitCode !== null || !stderr.endsWith(SIGN_PROMPT_TAIL)) {
        return;
      }
      answered = true;
      child.stdin.end(`${opts.onPrompt(stderr)}
`);
    };
    child.stdin.on("error", () => {
    });
    child.stdout.on("data", (chunk) => stdout.push(chunk));
    child.stderr.on("data", (chunk) => {
      stderr += decoder.write(chunk);
      clearTimeout(quiet);
      if (!answered && stderr.endsWith(SIGN_PROMPT_TAIL)) {
        quiet = setTimeout(answer, PROMPT_QUIET_MS);
      }
    });
    child.on("error", (error) => {
      clearTimeout(deadline);
      clearTimeout(quiet);
      reject(error);
    });
    child.on("close", (code) => {
      clearTimeout(deadline);
      clearTimeout(quiet);
      if (killed) {
        reject(Object.assign(new Error("twak timed out"), { killed: true }));
        return;
      }
      resolve({
        code: code ?? 1,
        stdout: Buffer.concat(stdout).toString("utf8"),
        stderr: stderr + decoder.end()
      });
    });
  });
}

// src/wallets/twak/custody.ts
var import_node_fs3 = require("fs");
var import_node_path2 = require("path");

// src/wallets/twak/provider.ts
var import_node_child_process2 = require("child_process");
var import_node_child_process3 = require("child_process");
var import_node_fs4 = require("fs");
var import_node_path3 = require("path");
var import_viem24 = require("viem");

// src/wallets/twak/x402.ts
var import_viem23 = require("viem");

// src/x402/assets.ts
var import_viem22 = require("viem");
var CAIP2_NETWORK = /^eip155:(56|97)$/;
function parseNetwork(network) {
  if (typeof network === "number") {
    if (!Number.isSafeInteger(network)) {
      throw new TypeError("B402 network chain id must be a safe integer");
    }
    return network;
  }
  if (typeof network !== "string") {
    throw new TypeError(
      "B402 network must be a chain id or CAIP-2 eip155 network"
    );
  }
  const matched = CAIP2_NETWORK.exec(network);
  if (matched?.[1] === void 0) {
    throw new Error(
      `unsupported or malformed B402 network: ${JSON.stringify(network)}`
    );
  }
  return Number(matched[1]);
}
function resolveB402Asset(network, asset) {
  const chainId = parseNetwork(network);
  let catalog;
  if (asset.startsWith("0x")) {
    let checksummed;
    try {
      checksummed = (0, import_viem22.getAddress)(asset);
    } catch (error) {
      throw new Error(
        `B402 asset address must be checksummed: ${JSON.stringify(asset)}`,
        {
          cause: error
        }
      );
    }
    if (checksummed !== asset) {
      throw new Error(
        `B402 asset address must be checksummed: ${JSON.stringify(asset)}`
      );
    }
    catalog = getB402AssetByAddress(chainId, asset);
  } else {
    catalog = getB402Asset(chainId, asset);
  }
  return Object.freeze({
    network: `eip155:${chainId}`,
    chainId,
    assetId: catalog.assetId,
    symbol: catalog.symbol,
    address: catalog.address,
    decimals: catalog.decimals,
    b402Methods: catalog.b402Methods,
    b402Kinds: catalog.b402Kinds,
    eip3009Domain: catalog.eip3009Domain,
    isDefault: catalog.isDefault
  });
}
function resolveExpectedEip3009Route(network, asset) {
  const expectedAsset = resolveB402Asset(network, asset);
  const kind = expectedAsset.b402Kinds.find(
    (candidate) => candidate.method === "eip3009"
  );
  const domain = expectedAsset.eip3009Domain;
  if (!expectedAsset.b402Methods.includes("eip3009") || kind === void 0 || domain === null || kind.name !== domain.name || kind.version !== domain.version) {
    throw new Error(
      `asset ${expectedAsset.assetId} has no catalog EIP-3009 signing route`
    );
  }
  return Object.freeze({
    network: expectedAsset.network,
    chainId: expectedAsset.chainId,
    assetId: expectedAsset.assetId,
    address: expectedAsset.address,
    transferMethod: "eip3009",
    name: domain.name,
    version: domain.version
  });
}
function requireExpectedEip3009Route(route) {
  const canonical = resolveExpectedEip3009Route(route.network, route.address);
  if (route.network !== canonical.network || route.chainId !== canonical.chainId || route.assetId !== canonical.assetId || route.address !== canonical.address || route.transferMethod !== canonical.transferMethod || route.name !== canonical.name || route.version !== canonical.version) {
    throw new Error("expected EIP-3009 route does not match the asset catalog");
  }
  return canonical;
}

// src/x402/payer.ts
function requireField(entry, field) {
  const value = entry[field];
  if (value === void 0 || value === null) {
    throw new Error(`x402 payment option missing required field: ${field}`);
  }
  return value;
}
function paymentOptionFromCli(entry) {
  const timeout = entry.maxTimeoutSeconds;
  return {
    network: String(requireField(entry, "network")),
    scheme: String(entry.scheme ?? "exact"),
    asset: String(requireField(entry, "asset")),
    tokenName: entry.tokenName,
    amount: BigInt(requireField(entry, "amount")),
    payTo: String(requireField(entry, "payTo")),
    transferMethod: entry.transferMethod,
    maxTimeoutSeconds: timeout !== void 0 && timeout !== null ? Number(timeout) : null,
    preferred: Boolean(entry.preferred ?? false),
    requiresApproval: Boolean(entry.requiresApproval ?? false),
    description: entry.description
  };
}
function quoteFromCli(data) {
  const resource = data.resource ?? {};
  const accepts = data.accepts ?? [];
  return {
    url: String(resource.url ?? ""),
    description: resource.description,
    mimeType: resource.mimeType,
    accepts: accepts.map(paymentOptionFromCli),
    summary: data.summary,
    raw: data
  };
}

// src/wallets/twak/x402.ts
var DEFAULT_MAX_TIMEOUT_SECONDS = 3600;
var DEFAULT_TRANSFER_METHOD = "eip3009";
function canonicalMethod(method) {
  const lower = (method ?? DEFAULT_TRANSFER_METHOD).toLowerCase();
  return lower === "permit2" ? "permit2-exact" : lower;
}
var TwakX402Payer = class {
  #provider;
  #budget;
  #expectedPayTo;
  #expectedAsset;
  #maxTimeoutSeconds;
  constructor(provider, opts) {
    if (opts === void 0) {
      throw new Error(
        "TwakX402Payer requires expectedPayTo and expectedAsset trusted anchors"
      );
    }
    this.#provider = provider;
    this.#budget = opts.sessionBudget === void 0 ? null : opts.sessionBudget instanceof SessionBudgetTracker ? opts.sessionBudget : new SessionBudgetTracker(opts.sessionBudget);
    this.#expectedPayTo = (0, import_viem23.getAddress)(opts.expectedPayTo);
    this.#expectedAsset = (0, import_viem23.getAddress)(opts.expectedAsset);
    this.#maxTimeoutSeconds = opts.maxTimeoutSeconds ?? DEFAULT_MAX_TIMEOUT_SECONDS;
  }
  /**
   * Fetch the 402 challenge for `url`. Read-only: never triggers wallet
   * creation (the provider's `x402Quote` skips the existence check).
   */
  async quote(url, opts) {
    return quoteFromCli(await this.#provider.x402Quote(url, opts));
  }
  /**
   * Fetch `url`, paying up to `maxPayment` atomic units.
   *
   * Flow: quote → pick route → five-point precheck → reserve budget →
   * `twak x402 request` pinned to the prechecked route → result built
   * from the quoted terms (the CLI surfaces no settlement receipt).
   *
   * TOCTOU note: twak re-discovers the challenge between our quote and
   * its payment. `--prefer-network`/`--prefer-asset`/`--prefer-method` pin
   * the route and `--max-payment` is set to the prechecked quoted amount
   * (not `maxPayment`), so twak cannot pay more than the amount the session
   * budget reserved. twak's pre-signing prompt is then confirmed only if
   * its final amount, asset, network and payTo equal the prechecked ones
   * (a drifted route throws before anything is signed).
   *
   * Budget: the reservation is released only when no payment can have
   * been sent (twak failed before the confirmation, reported the payment
   * cancelled / Permit2 approval required, or, on the verified twak
   * release, returned a response without asking to sign). Once the payment was
   * confirmed, a failure keeps the amount reserved and throws
   * `TwakPaymentStateUnknownError`; a paid response is returned verbatim,
   * even if its body reports an error.
   */
  async request(url, opts) {
    const quoted = await this.quote(url, {
      ...opts.method !== void 0 ? { method: opts.method } : {},
      ...opts.body !== void 0 ? { body: opts.body } : {}
    });
    if (quoted.accepts.length === 0) {
      throw new X402NoPayableRouteError(
        `no payable route for ${url}: the quote's accepts list is empty (the twak client filters out routes on chains it cannot pay)`
      );
    }
    const methodPref = opts.preferMethod === void 0 ? void 0 : canonicalMethod(opts.preferMethod);
    const candidates = methodPref === void 0 ? quoted.accepts : quoted.accepts.filter(
      (o) => canonicalMethod(o.transferMethod) === methodPref
    );
    if (candidates.length === 0) {
      throw new X402NoPayableRouteError(
        `no payable route for ${url} with transfer method "${methodPref}"`
      );
    }
    const option = candidates.find((o) => o.preferred) ?? candidates[0];
    if (option.payTo.toLowerCase() !== this.#expectedPayTo.toLowerCase()) {
      throw new X402RecipientMismatchError(
        `quoted payTo ${option.payTo} != expected ${this.#expectedPayTo}`
      );
    }
    if (option.asset.toLowerCase() !== this.#expectedAsset.toLowerCase()) {
      throw new X402PolicyError(
        `quoted asset ${option.asset} != expected ${this.#expectedAsset} (asset is the EIP-712 verifyingContract for EIP-3009 routes)`
      );
    }
    if (option.amount > opts.maxPayment) {
      throw new X402AmountExceededError(
        `quoted amount ${option.amount} exceeds maxPayment ${opts.maxPayment} for ${option.asset}`
      );
    }
    if (option.maxTimeoutSeconds !== null && option.maxTimeoutSeconds > this.#maxTimeoutSeconds) {
      throw new X402PolicyError(
        `quoted maxTimeoutSeconds ${option.maxTimeoutSeconds} exceeds the configured cap ${this.#maxTimeoutSeconds}`
      );
    }
    this.#budget?.reserve(option.asset, option.amount);
    let response;
    const signed = [];
    const releaseUnsigned = () => {
      const paid = signed[0]?.amount;
      if (paid !== void 0 && paid < option.amount) {
        this.#budget?.rollback(option.asset, option.amount - paid);
      }
    };
    try {
      response = await this.#provider.x402Request(url, {
        maxPayment: option.amount,
        ...opts.method !== void 0 ? { method: opts.method } : {},
        ...opts.body !== void 0 ? { body: opts.body } : {},
        preferNetwork: option.network,
        preferAsset: option.asset,
        preferMethod: canonicalMethod(option.transferMethod),
        ...opts.autoApprove !== void 0 ? { autoApprove: opts.autoApprove } : {},
        // twak shows the re-fetched challenge's final terms before
        // signing; the provider confirms only if they match these (the
        // amount may be lower) and reports what it confirmed.
        expectedTerms: {
          amount: option.amount,
          asset: option.asset,
          network: option.network,
          payTo: option.payTo
        },
        onConfirm: (terms) => signed.push(terms)
      });
    } catch (error) {
      if (error instanceof TwakPaymentTermsMismatchError) {
        this.#budget?.rollback(option.asset, option.amount);
        throw termsMismatch(error, option.payTo);
      }
      if (error instanceof TwakPaymentNotSentError) {
        this.#budget?.rollback(option.asset, option.amount);
        throw error.error;
      }
      releaseUnsigned();
      throw error;
    }
    releaseUnsigned();
    const transaction = extractTxHash(response);
    return {
      success: true,
      response,
      amount: signed[0]?.amount ?? option.amount,
      asset: option.asset,
      network: option.network,
      payTo: option.payTo,
      ...transaction ? { transaction } : {}
    };
  }
};
function termsMismatch(error, quotedPayTo) {
  if (error.field === "payTo") {
    return new X402RecipientMismatchError(
      `twak's final payTo ${error.actual} != quoted ${quotedPayTo}; declined before signing`
    );
  }
  if (error.field === "amount") {
    return new X402PolicyError(
      `twak's final payment amount ${error.actual} exceeds quoted ${error.expected}; declined before signing`,
      { cause: error }
    );
  }
  if (error.field === "prompt") {
    return new X402PolicyError(
      `twak's confirmation prompt was not recognised (${JSON.stringify(error.actual)}); declined before signing`,
      { cause: error }
    );
  }
  return new X402PolicyError(
    `twak's final payment ${error.field} ${JSON.stringify(error.actual)} != quoted ${JSON.stringify(error.expected)}; declined before signing`,
    { cause: error }
  );
}
function extractTxHash(response) {
  if (response && typeof response === "object") {
    const r = response;
    const tx = r.tx_hash ?? r.txHash;
    return tx ? String(tx) : void 0;
  }
  return void 0;
}

// src/wallets/twak/provider.ts
function isCliParserError(message, flag) {
  const prefixes = [
    "unknown command",
    "unknown option",
    "unknown argument",
    "unknown flag",
    "unrecognized option",
    "unrecognized argument",
    "unexpected option",
    "unexpected argument"
  ];
  return message.toLowerCase().split(/\r?\n/u).some((line) => {
    let detail = line.trim().replace(/^error:\s*/u, "");
    if (detail.startsWith("twak command failed (")) {
      detail = detail.split("): ", 2)[1] ?? detail;
    }
    detail = detail.replace(/^error:\s*/u, "");
    return prefixes.some((prefix) => detail.startsWith(prefix)) && (flag === void 0 || detail.includes(flag.toLowerCase()));
  });
}
var DEFAULT_TWAK_TIMEOUT_MS = 12e4;
var TWAK_X402_VERIFIED_CLI = "0.20";
var TWAK_RECEIPT_TIMEOUT_SECONDS = 60;
var DEFAULT_CHAIN = "bsc";
var ALLOWED_CHAINS = /* @__PURE__ */ new Set(["bsc", "bsctestnet"]);
var SIGN_MESSAGE_CHAIN = "bsc";
var ZERO_ADDRESS2 = `0x${"00".repeat(20)}`;
var ZERO_REASON = `0x${"00".repeat(32)}`;
var SENSITIVE_QUERY_KEYS = /* @__PURE__ */ new Set([
  "apikey",
  "api_key",
  "access_token",
  "auth",
  "authorization",
  "credential",
  "key",
  "password",
  "secret",
  "signature",
  "token"
]);
function rejectSensitiveArgvUrl(url) {
  const parsed = new URL(url);
  if (parsed.username || parsed.password) {
    throw new Error(
      "TWAK x402 URLs must not contain userinfo credentials; the CLI receives URLs through process argv"
    );
  }
  for (const key of parsed.searchParams.keys()) {
    if (SENSITIVE_QUERY_KEYS.has(key.toLowerCase())) {
      throw new Error(
        `TWAK x402 URL query parameter ${JSON.stringify(key)} may contain credentials; the CLI receives URLs through process argv`
      );
    }
  }
}
var NETWORK_FOR_TWAK_CHAIN = {
  bsc: "bsc-mainnet",
  bsctestnet: "bsc-testnet"
};
var CONTRACT_KEY_BY_INTENT = {
  [ERC8004_REGISTER]: "registryContract",
  [ERC8004_SET_METADATA]: "registryContract",
  [ERC8004_SET_AGENT_URI]: "registryContract",
  [ERC8183_CREATE_JOB]: "commerceContract",
  [ERC8183_CREATE_JOB_WITH_TOKEN]: "commerceContract",
  [ERC8183_SET_PROVIDER]: "commerceContract",
  [ERC8183_SET_BUDGET]: "commerceContract",
  [ERC8183_FUND]: "commerceContract",
  [ERC8183_SUBMIT]: "commerceContract",
  [ERC8183_COMPLETE]: "commerceContract",
  [ERC8183_REJECT]: "commerceContract",
  [ERC8183_CLAIM_REFUND]: "commerceContract",
  [ERC8183_REGISTER_JOB]: "routerContract",
  [ERC8183_SETTLE]: "routerContract",
  [ERC8183_MARK_EXPIRED]: "routerContract",
  [ERC8183_DISPUTE]: "policyContract",
  [ERC8183_VOTE_REJECT]: "policyContract"
};
var SETUP_HINT = "If this is a setup issue, ensure twak is configured: (1) credentials via `twak init --api-key <id> --api-secret <secret>` or the TWAK_ACCESS_ID / TWAK_HMAC_SECRET env vars; (2) a wallet via `twak wallet create --password <pw>`; (3) the password reachable via TWAK_WALLET_PASSWORD or `twak wallet keychain save`.";
var INSTALL_HINT = "Install it with `npm install @trustwallet/cli` (a project dependency \u2014 the provider resolves node_modules/.bin/twak automatically) or `npm install -g @trustwallet/cli`, then configure it (see the TWAKProvider prerequisites).";
function parseReceiptTimeout(result) {
  let payload;
  try {
    payload = JSON.parse(result.stdout);
  } catch {
    return null;
  }
  if (payload.errorCode !== "NETWORK_ERROR" || typeof payload.error !== "string") {
    return null;
  }
  const match = /^Timed out waiting for receipt (0x[0-9a-fA-F]{64}) on (\S+)$/.exec(
    payload.error.trim()
  );
  return match ? {
    txHash: match[1],
    chain: match[2]
  } : null;
}
function isEnoent(error) {
  return error?.code === "ENOENT";
}
function text(value) {
  return value === void 0 ? "" : value.toString();
}
var realExec = (bin, args, opts) => new Promise((resolve, reject) => {
  (0, import_node_child_process3.execFile)(
    bin,
    args,
    { timeout: opts.timeoutMs, env: opts.env, maxBuffer: 16 * 1024 * 1024 },
    (error, stdout, stderr) => {
      if (error && (isEnoent(error) || error.killed)) {
        reject(error);
        return;
      }
      const status = error ? error.status ?? 1 : 0;
      resolve({
        code: typeof status === "number" ? status : 1,
        stdout: text(stdout),
        stderr: text(stderr)
      });
    }
  );
});
var realExecSync = (bin, args, opts) => {
  try {
    const stdout = (0, import_node_child_process2.execFileSync)(bin, args, {
      timeout: opts.timeoutMs,
      env: opts.env,
      maxBuffer: 16 * 1024 * 1024
    });
    return { code: 0, stdout: text(stdout), stderr: "" };
  } catch (error) {
    if (isEnoent(error) || error.killed) {
      throw error;
    }
    const e = error;
    return {
      code: e.status ?? 1,
      stdout: text(e.stdout),
      stderr: text(e.stderr)
    };
  }
};
var execImpl = realExec;
var execSyncImpl = realExecSync;
var promptExecImpl = spawnWithPrompt;
function resolveTwakBin(cwd = process.cwd()) {
  const local = (0, import_node_path3.join)(cwd, "node_modules", ".bin", "twak");
  return (0, import_node_fs4.existsSync)(local) ? local : "twak";
}
var TWAKProvider = class extends WalletProvider {
  static kind = "twak";
  // twak's `erc8183 fund` does approve + deposit itself, so the SDK
  // facade skips its own allowance top-up for this wallet (literal
  // boolean — the ERC8183Client gate is `=== true`).
  fundBundlesApproval = true;
  extraCapabilities = /* @__PURE__ */ new Set([
    BROADCAST_SELF,
    INTENTS_ERC8004,
    INTENTS_ERC8183
  ]);
  #chain;
  #twakBin;
  #timeoutMs;
  #home;
  #expectedAddress;
  #autoCreate;
  #allowUnverifiedCliVersion;
  #cliVerified = false;
  #confirmTxUnseen;
  #address = null;
  #ensured = false;
  // guards the one-shot lazy auto-create
  /**
   * Captured from the ExecutionContext (makeExecutor); forwarded to every
   * write command as `--paymaster-url` (twak v0.20.0, REQ-2).
   */
  #paymasterUrl = null;
  /** Public RPC client used only to reconcile sponsored receipt timeouts. */
  #publicClient = null;
  constructor(opts = {}) {
    super();
    const chain = (opts.chain ?? DEFAULT_CHAIN).toLowerCase();
    if (!ALLOWED_CHAINS.has(chain)) {
      throw new Error(
        `TWAKProvider supports BNB Smart Chain only \u2014 chain must be one of ${[...ALLOWED_CHAINS].sort().join(", ")} (got ${JSON.stringify(opts.chain)}). ERC-8004/8183 are deployed on bsc (mainnet) and bsctestnet (note: twak's testnet key is 'bsctestnet', not 'bsc-testnet').`
      );
    }
    this.#chain = chain;
    this.#twakBin = opts.twakBin ?? resolveTwakBin();
    this.#timeoutMs = opts.timeoutMs ?? DEFAULT_TWAK_TIMEOUT_MS;
    this.#home = opts.home;
    this.#expectedAddress = opts.expectedAddress;
    this.#autoCreate = opts.autoCreate ?? true;
    this.#allowUnverifiedCliVersion = opts.allowUnverifiedCliVersion ?? false;
    this.#confirmTxUnseen = opts.confirmTxUnseen ?? confirmTxUnseen;
  }
  /** The twak chain key this provider is pinned to. */
  get chain() {
    return this.#chain;
  }
  // ── subprocess plumbing ──
  #env() {
    return this.#home !== void 0 ? { ...process.env, HOME: this.#home } : void 0;
  }
  /** Parse one finished invocation with the field-verified envelope quirks. */
  #interpret(cmd, result) {
    const parse = () => {
      if (!result.stdout.trim()) {
        return {};
      }
      try {
        return JSON.parse(result.stdout);
      } catch {
        return null;
      }
    };
    if (result.code !== 0) {
      const data2 = parse() ?? {};
      if (data2.success === true && !data2.error) {
        return data2;
      }
      throw new Error(this.#formatError(cmd, result.stdout, result.stderr));
    }
    const data = parse();
    if (data === null) {
      throw new Error(
        `twak returned non-JSON output for ${redact(cmd)}: ${JSON.stringify(result.stdout.slice(0, 500))}`
      );
    }
    if (data.error || data.success === false) {
      throw new Error(this.#formatError(cmd, result.stdout, result.stderr));
    }
    return data;
  }
  /** Run `twak <args> --json` asynchronously and return the parsed envelope. */
  async _run(args) {
    const cmd = [this.#twakBin, ...args, "--json"];
    let result;
    try {
      result = await execImpl(this.#twakBin, [...args, "--json"], {
        timeoutMs: this.#timeoutMs,
        env: this.#env()
      });
    } catch (error) {
      throw this.#spawnError(cmd, error);
    }
    const receiptTimeout = this.#paymasterUrl === null ? null : parseReceiptTimeout(result);
    if (receiptTimeout?.chain === this.#chain) {
      throw await this.#classifySponsoredReceiptTimeout(receiptTimeout);
    }
    return this.#interpret(cmd, result);
  }
  async #classifySponsoredReceiptTimeout(timeout) {
    let publicTxVisible = false;
    try {
      const transaction = await this.#publicClient?.getTransaction({
        hash: timeout.txHash
      });
      publicTxVisible = transaction !== null && transaction !== void 0;
    } catch {
      publicTxVisible = false;
    }
    let secondary = "not-checked";
    if (!publicTxVisible) {
      const networkName = NETWORK_FOR_TWAK_CHAIN[this.#chain];
      const chainId = NETWORKS[networkName]?.chainId;
      try {
        secondary = await this.#confirmTxUnseen(timeout.txHash, {
          chainId: chainId ?? 0
        });
      } catch {
        secondary = "inconclusive";
      }
      if (secondary === "seen") {
        publicTxVisible = true;
      }
    }
    if (publicTxVisible) {
      const pending = new TransactionPendingError(
        timeout.txHash,
        TWAK_RECEIPT_TIMEOUT_SECONDS,
        `TWAK sponsored transaction ${timeout.txHash} is visible on the public chain, but TWAK timed out waiting for its receipt. Do not retry until the transaction or job state is reconciled.`
      );
      pending.relayStatus = "receipt_timeout_but_tx_visible";
      return pending;
    }
    const unverified = new RelaySubmissionUnverifiedError(
      timeout.txHash,
      TWAK_RECEIPT_TIMEOUT_SECONDS,
      `TWAK sponsored relay returned transaction ${timeout.txHash}, but the SDK could not verify it on the public chain after TWAK timed out waiting for its receipt. Do not retry blindly; reconcile the relay transaction and wallet nonce before issuing another write.`
    );
    if (secondary === "confirmed-unseen" || secondary === "inconclusive") {
      unverified.secondaryRpcResult = secondary;
    }
    return unverified;
  }
  /** Refuse a twak release whose x402 prompt the SDK was not verified on. */
  async #requireVerifiedCli() {
    if (this.#cliVerified || this.#allowUnverifiedCliVersion || getEnv("BNBAGENT_TWAK_ALLOW_UNVERIFIED_CLI") === "1") {
      return;
    }
    let result;
    try {
      result = await execImpl(this.#twakBin, ["--version"], {
        timeoutMs: this.#timeoutMs,
        env: this.#env()
      });
    } catch (error) {
      throw this.#spawnError([this.#twakBin, "--version"], error);
    }
    const version = /\d+\.\d+\.\d+/u.exec(result.stdout)?.[0] ?? (result.stdout.trim() || "unknown");
    const verified = new RegExp(
      `^${TWAK_X402_VERIFIED_CLI.replaceAll(".", "\\.")}\\.\\d+$`,
      "u"
    );
    if (!verified.test(version)) {
      throw new Error(
        `twak ${version} is not verified for x402 payments: the SDK checks twak's pre-signing prompt and was verified on twak ${TWAK_X402_VERIFIED_CLI}.x. Install @trustwallet/cli@${TWAK_X402_VERIFIED_CLI} or a @bnbagent/sdk release verified on ${version}; allowUnverifiedCliVersion: true or BNBAGENT_TWAK_ALLOW_UNVERIFIED_CLI=1 tries anyway (a prompt that no longer parses is still declined).`
      );
    }
    this.#cliVerified = true;
  }
  /** Run a paid `x402 request` with `--yes`; exit 0 is the body verbatim. */
  async #runPaid(args) {
    const cmd = [this.#twakBin, ...args, "--json"];
    let result;
    try {
      result = await execImpl(this.#twakBin, [...args, "--json"], {
        timeoutMs: this.#timeoutMs,
        env: this.#env()
      });
    } catch (error) {
      throw this.#spawnError(cmd, error);
    }
    if (result.code !== 0) {
      throw new Error(this.#formatError(cmd, result.stdout, result.stderr));
    }
    return paidBody(result.stdout);
  }
  /**
   * Run `twak <args> --json`, answering its pre-signing prompt: `y` only if
   * the final terms equal `expected`, otherwise `n` and throw
   * {@link TwakPaymentTermsMismatchError} (nothing was signed).
   *
   * Exit 0 returns the endpoint body verbatim (any JSON). Failures throw
   * {@link TwakPaymentNotSentError} when no payment can have left twak
   * (before the `y`, twak reports it cancelled / needing Permit2 approval,
   * or the verified twak release exited 0 without asking) and
   * {@link TwakPaymentStateUnknownError} otherwise.
   */
  async #runConfirmed(args, expected, onConfirm) {
    const cmd = [this.#twakBin, ...args, "--json"];
    let mismatch = null;
    let callbackError;
    let confirmed = false;
    let result;
    try {
      result = await promptExecImpl(this.#twakBin, [...args, "--json"], {
        timeoutMs: this.#timeoutMs,
        env: this.#env(),
        onPrompt: (stderr) => {
          mismatch = checkSignPrompt(stderr, expected);
          if (mismatch === null && onConfirm !== void 0) {
            try {
              onConfirm({ ...expected, amount: promptAmount(stderr) });
            } catch (error) {
              callbackError = error;
              return "n";
            }
          }
          confirmed = mismatch === null;
          return confirmed ? "y" : "n";
        }
      });
    } catch (error) {
      const failure2 = this.#spawnError(cmd, error);
      if (confirmed) {
        throw new TwakPaymentStateUnknownError(
          `${failure2.message}; ${MAY_HAVE_PAID}`,
          { cause: failure2 }
        );
      }
      throw new TwakPaymentNotSentError(failure2);
    }
    if (mismatch !== null) {
      throw mismatch;
    }
    if (callbackError !== void 0) {
      throw new TwakPaymentNotSentError(
        callbackError instanceof Error ? callbackError : new Error(String(callbackError))
      );
    }
    if (result.code === 0 && !result.stdout.trim() && result.stderr.endsWith(APPROVAL_PROMPT_TAIL)) {
      throw new TwakPaymentNotSentError(
        new Error(
          "twak stopped at its Permit2 approval prompt, so nothing was signed; approve Permit2 for this token first or pass autoApprove: true"
        )
      );
    }
    if (result.code === 0 && !confirmed && this.#cliVerified) {
      throw new TwakPaymentNotSentError(
        new Error(
          "twak returned the endpoint's response without asking to sign a payment (the paid request got no 402 challenge), so nothing was paid and the response is not returned as a paid x402 result"
        )
      );
    }
    if (result.code === 0) {
      return paidBody(result.stdout);
    }
    const failure = new Error(
      this.#formatError(cmd, result.stdout, result.stderr)
    );
    const code = errorCode(result.stdout);
    if (!confirmed || code !== void 0 && NOT_SENT_ERROR_CODES.has(code)) {
      throw new TwakPaymentNotSentError(failure);
    }
    throw new TwakPaymentStateUnknownError(
      `${failure.message}; ${MAY_HAVE_PAID}`,
      { cause: failure }
    );
  }
  /** Sync variant for the base-class `address` getter / `exists()` only. */
  #runSync(args) {
    const cmd = [this.#twakBin, ...args, "--json"];
    let result;
    try {
      result = execSyncImpl(this.#twakBin, [...args, "--json"], {
        timeoutMs: this.#timeoutMs,
        env: this.#env()
      });
    } catch (error) {
      throw this.#spawnError(cmd, error);
    }
    return this.#interpret(cmd, result);
  }
  #spawnError(cmd, error) {
    if (isEnoent(error)) {
      return new Error(
        `twak CLI not found (looked for ${JSON.stringify(this.#twakBin)}). ${INSTALL_HINT}`,
        { cause: error }
      );
    }
    return new Error(
      `twak command timed out after ${this.#timeoutMs}ms: ${redact(cmd)}`,
      { cause: error }
    );
  }
  /** Build a helpful error message, surfacing any structured error. */
  #formatError(cmd, stdout, stderr) {
    let detail = stderr.trim() || stdout.trim();
    try {
      const payload = JSON.parse(stdout);
      const err = payload.error;
      if (err && typeof err === "object") {
        const e = err;
        detail = String(e.message ?? e.name ?? e.selector ?? detail);
      } else if (typeof err === "string") {
        detail = err;
      }
    } catch {
    }
    const combined = `${stderr}
${stdout}`;
    const hint = isCliParserError(combined) ? "The installed twak CLI does not recognise this command/option \u2014 upgrade twak to >= v0.20.0 (`npm install @trustwallet/cli`)." : SETUP_HINT;
    return `twak command failed (${redact(cmd)}): ${detail || "<no output>"}. ${hint}`;
  }
  // ── WalletProvider ──
  /**
   * The twak wallet address (cached after first lookup). The first access
   * runs a **synchronous** CLI lookup (base-class contract: `address` is
   * a sync getter) — any async operation before it warms the cache.
   */
  get address() {
    if (this.#address === null) {
      this.#ensureSync();
      this.#acceptAddress(this.#runSync(this.#addressArgs()));
    }
    return this.#address;
  }
  #addressArgs() {
    return ["wallet", "address", "--chain", this.#chain];
  }
  /**
   * Validate + cache a `wallet address` envelope. The `expectedAddress`
   * identity check lives here, before the cache is populated: on a
   * mismatch nothing is cached, so every subsequent attempt re-checks and
   * re-throws instead of operating under a drifted identity (INV-4).
   */
  #acceptAddress(data) {
    const addr = data.address ?? data.wallet;
    if (!addr) {
      throw new Error(
        `twak \`wallet address\` did not return an address: ${JSON.stringify(data)}`
      );
    }
    if (this.#expectedAddress !== void 0 && addr.toLowerCase() !== this.#expectedAddress.toLowerCase()) {
      throw new WalletIdentityMismatch({
        expected: this.#expectedAddress,
        actual: addr
      });
    }
    this.#address = addr;
    return this.#address;
  }
  get keyLocation() {
    const base = this.#home ?? "~";
    return `${base}/.twak/wallet.json (encrypted by the twak CLI) + OS keychain/TWAK_WALLET_PASSWORD`;
  }
  /**
   * True if twak reports a configured wallet (best-effort, sync — the
   * base contract). The CLI exits 0 even when no wallet is configured, so
   * the `agentWallet` field is the actual signal; any failure is treated
   * as "does not exist" rather than raising.
   */
  exists() {
    try {
      const data = this.#runSync(["wallet", "status"]);
      return data.agentWallet === "configured";
    } catch {
      return false;
    }
  }
  /** Async twin of {@link exists} used by the operation paths. */
  async #existsAsync() {
    try {
      const data = await this._run(["wallet", "status"]);
      return data.agentWallet === "configured";
    } catch {
      return false;
    }
  }
  #missingWalletError() {
    return new Error(
      "twak wallet not found and autoCreate=false (deployment mode): refusing to create a new on-chain identity implicitly (INV-4). Materialize the wallet first \u2014 materializeTwakHome({ walletJson, home }) with the TWAK_WALLET_JSON secret-bundle value \u2014 then retry."
    );
  }
  /**
   * Attempt `twak wallet create` (no secrets on argv — the password must
   * come from TWAK_WALLET_PASSWORD / the keychain). twak versions that
   * hard-require `--password` on the command line get their commander
   * error mapped to actionable guidance instead (gaps S-8; the SDK never
   * puts secrets on argv, visible in `ps`).
   */
  #mapCreateError(error) {
    const detail = String(error).toLowerCase();
    if (detail.includes("required option") && detail.includes("--password")) {
      return new Error(
        "twak requires the wallet password on the command line for `wallet create`, which this SDK refuses to do (secrets on argv are visible to every process). Create the wallet manually once \u2014 `twak wallet create --password <pw>` in an interactive shell \u2014 or materialize an existing wallet.json via materializeTwakHome().",
        { cause: error }
      );
    }
    return error;
  }
  /** One-shot lazy auto-create (or existence check) on the first operation. */
  async #ensure() {
    if (!this.#ensured) {
      this.#ensured = true;
      if (!await this.#existsAsync()) {
        if (!this.#autoCreate) {
          throw this.#missingWalletError();
        }
        try {
          await this._run(["wallet", "create"]);
        } catch (error) {
          throw this.#mapCreateError(error);
        }
        this.#address = null;
      }
    }
    if (this.#expectedAddress !== void 0 && this.#address === null) {
      this.#acceptAddress(await this._run(this.#addressArgs()));
    }
  }
  /** Sync twin of {@link #ensure} for the `address` getter. */
  #ensureSync() {
    if (!this.#ensured) {
      this.#ensured = true;
      if (!this.exists()) {
        if (!this.#autoCreate) {
          throw this.#missingWalletError();
        }
        try {
          this.#runSync(["wallet", "create"]);
        } catch (error) {
          throw this.#mapCreateError(error);
        }
        this.#address = null;
      }
    }
  }
  /**
   * Sign a message via `twak wallet sign-message` (EIP-191, text
   * semantics — twak >= v0.19.1 signs the input as text always). Three
   * adaptations over the raw CLI output (gaps S-4): `0x` normalization,
   * a client-side EIP-191 digest, and an ecrecover self-check against the
   * wallet address — we compute the digest but twak produced the
   * signature, so the recovery round-trip is the only runtime proof both
   * sides agree on the message bytes.
   */
  async signMessage(message) {
    await this.#ensure();
    const data = await this._run([
      "wallet",
      "sign-message",
      "--chain",
      SIGN_MESSAGE_CHAIN,
      "--message",
      message
    ]);
    let signature = data.signature;
    if (!signature) {
      throw new Error(
        `twak \`sign-message\` returned no signature: ${JSON.stringify(data)}`
      );
    }
    if (!signature.startsWith("0x")) {
      signature = `0x${signature}`;
    }
    const digest = (0, import_viem24.hashMessage)(message);
    let recovered;
    try {
      recovered = await (0, import_viem24.recoverMessageAddress)({
        message,
        signature
      });
    } catch (error) {
      throw new Error(
        `twak \`sign-message\` returned a malformed signature (${signature.slice(0, 20)}\u2026): ${String(error)}`,
        { cause: error }
      );
    }
    const address = await this.#resolvedAddress();
    if (recovered.toLowerCase() !== address.toLowerCase()) {
      throw new Error(
        `twak sign-message self-check failed: signature recovers to ${recovered}, expected the wallet address ${address}. The SDK computes the EIP-191 digest client-side while twak signs out of process \u2014 a recovery mismatch means the two sides encoded the message bytes differently, and using this signature would fail verification later. Refusing to return it. Known cause: twak <= v0.19.0 hex-decodes a 0x-shaped message and signs the raw bytes (fixed in v0.19.1). Fix: upgrade twak to >= v0.20.0 (\`npm install @trustwallet/cli\`), or switch this agent to the EVM wallet (see docs/twak.md).`
      );
    }
    return {
      messageHash: digest,
      signature,
      ...splitSignature(signature)
    };
  }
  /** The cached address, resolving it asynchronously when cold. */
  async #resolvedAddress() {
    if (this.#address === null) {
      this.#acceptAddress(await this._run(this.#addressArgs()));
    }
    return this.#address;
  }
  // signTransaction / signTypedData are deliberately NOT overridden: twak
  // exposes no raw-tx or generic EIP-712 primitive (design decision P0).
  // The base defaults raise, keeping sign.transaction / sign.typed_data
  // out of capabilities().
  // ── x402 raw transport (policy lives in TwakX402Payer) ──
  /**
   * Fetch the x402 payment challenge for `url` (read-only, no payment).
   * Deliberately NO ensure here (design F-3): a quote is a wallet-less
   * challenge fetch and must never trigger the existence check.
   */
  async x402Quote(url, opts) {
    rejectSensitiveArgvUrl(url);
    const args = ["x402", "quote", url];
    if (opts?.method && opts.method !== "GET") {
      args.push("--method", opts.method);
    }
    if (opts?.body !== void 0) {
      args.push("--body", opts.body);
    }
    return this._run(args);
  }
  /**
   * Make a paid x402 request via `twak x402 request` (twak builds, signs
   * and settles the payment). `maxPayment` is the hard per-payment cap
   * twak itself enforces; the `prefer*` options pin the challenge route
   * (TOCTOU backstop between a prior quote and this request). On success
   * the JSON is the paid endpoint's response body verbatim, with no
   * payment-receipt metadata (gaps S-7).
   *
   * With `expectedTerms` (what {@link TwakX402Payer} always passes),
   * `--yes` is omitted: twak re-fetches the challenge and shows the final
   * amount, token contract, network and recipient before signing, and the
   * provider confirms only if the recipient, token contract and network
   * equal `expectedTerms` and the amount is not above it (throwing
   * {@link TwakPaymentTermsMismatchError} otherwise). `onConfirm` receives
   * the terms twak is about to sign, with the final amount. Without
   * `expectedTerms`, twak auto-confirms whatever the re-fetched challenge
   * asks for, up to `maxPayment`.
   *
   * Exit 0 returns the endpoint body verbatim (any JSON, including bodies
   * with their own `error` field). With `expectedTerms`, failures throw
   * {@link TwakPaymentNotSentError} (wrapping the cause) when no payment
   * can have been sent, or {@link TwakPaymentStateUnknownError} once the
   * payment was confirmed.
   */
  async x402Request(url, opts) {
    rejectSensitiveArgvUrl(url);
    if (opts.expectedTerms === void 0) {
      await this.#ensure();
    } else {
      try {
        await this.#ensure();
        await this.#requireVerifiedCli();
      } catch (error) {
        throw new TwakPaymentNotSentError(
          error instanceof Error ? error : new Error(String(error))
        );
      }
    }
    const args = [
      "x402",
      "request",
      url,
      "--max-payment",
      String(opts.maxPayment)
    ];
    if (opts.expectedTerms === void 0) {
      args.push("--yes");
    }
    if (opts.method && opts.method !== "GET") {
      args.push("--method", opts.method);
    }
    if (opts.body !== void 0) {
      args.push("--body", opts.body);
    }
    if (opts.preferNetwork) {
      args.push("--prefer-network", opts.preferNetwork);
    }
    if (opts.preferMethod) {
      args.push("--prefer-method", opts.preferMethod);
    }
    if (opts.preferAsset) {
      args.push("--prefer-asset", opts.preferAsset);
    }
    if (opts.autoApprove) {
      args.push("--auto-approve");
    }
    if (opts.expectedTerms === void 0) {
      return this.#runPaid(args);
    }
    return this.#runConfirmed(args, opts.expectedTerms, opts.onConfirm);
  }
  /**
   * Delegated x402 payer: twak builds/signs/settles the payment while the
   * payer enforces the SDK-side policy (recipient/asset pinning, per-call
   * cap precheck, session budget). `payerKwargs` are forwarded verbatim.
   */
  makeX402Payer(payerKwargs) {
    return new TwakX402Payer(
      this,
      payerKwargs
    );
  }
  // ── IntentExecutor ──
  /**
   * This wallet broadcasts its own transactions, so it *is* its own
   * executor. It does not use the web3 `context` client to broadcast, but
   * retains it to reconcile a relay hash after twak's receipt timeout. A
   * paymaster IS honoured (twak v0.20.0, REQ-2): its URL is forwarded to
   * every write command as `--paymaster-url`. Because the executor is the
   * provider itself, the latest `makeExecutor` context wins — the supported
   * shape is one client per provider (which is how the facades construct
   * them).
   */
  makeExecutor(context) {
    const paymaster = context.paymaster;
    const url = paymaster ? paymaster.paymasterUrl : null;
    if (paymaster && !url) {
      console.warn(
        "[TWAKProvider] context.paymaster has no paymasterUrl \u2014 ignoring it. twak sponsorship needs a URL to forward as --paymaster-url (v0.20.0)."
      );
    }
    this.#paymasterUrl = url ?? null;
    this.#publicClient = context.client;
    return this;
  }
  /** Execute a high-level intent by delegating to the twak CLI. */
  async execute(intent) {
    const handler = intent.name ? INTENT_HANDLERS[intent.name] : void 0;
    if (!handler) {
      const supported = Object.keys(INTENT_HANDLERS).sort().join(", ");
      throw new UnsupportedWalletOperation(
        `intent ${JSON.stringify(intent.name ?? null)}`,
        {
          reason: `twak cannot execute arbitrary contract calls \u2014 it only speaks a fixed command menu (supported intents: ${supported})`,
          alternative: "use an EVM wallet for arbitrary contract calls"
        }
      );
    }
    const actualTarget = intent.call?.address;
    const contractKey = CONTRACT_KEY_BY_INTENT[intent.name ?? ""];
    if (actualTarget && contractKey) {
      const networkName = NETWORK_FOR_TWAK_CHAIN[this.#chain];
      const canonicalTarget = NETWORKS[networkName][contractKey];
      const registryOverride = contractKey === "registryContract" ? process.env.ERC8004_REGISTRY_ADDRESS?.trim() : void 0;
      const twakTarget = registryOverride || canonicalTarget;
      if (actualTarget.toLowerCase() !== twakTarget.toLowerCase()) {
        const targetReason = contractKey === "registryContract" ? `twak v0.20.0 will target ${twakTarget} on ${networkName} (${registryOverride ? "ERC8004_REGISTRY_ADDRESS override" : "canonical registry"}); the SDK intent targets ${actualTarget}` : `twak v0.20.0 targets only the canonical ${contractKey} ${canonicalTarget} on ${networkName}; silently using it would execute against the wrong deployment`;
        throw new UnsupportedWalletOperation(
          `intent ${JSON.stringify(intent.name)} on custom contract ${actualTarget}`,
          {
            reason: targetReason,
            alternative: contractKey === "registryContract" ? "set ERC8004_REGISTRY_ADDRESS to the intended registry, or make the SDK intent use the configured registry" : "use an EVM wallet for custom ERC-8183 contracts, or use the canonical contract stack"
          }
        );
      }
    }
    await this.#ensure();
    return handler(this, intent.kwargs ?? {});
  }
  /** `--paymaster-url <url>` when the execution context carried one (v0.20.0, REQ-2). */
  _paymasterArgs() {
    return this.#paymasterUrl ? ["--paymaster-url", this.#paymasterUrl] : [];
  }
  /** Canonical executor result envelope for a twak write command. */
  _txResult(data, extra) {
    const hash = extractTxHash2(data);
    if (!hash) {
      throw new Error(
        `twak write command returned no transaction hash: ${JSON.stringify(data).slice(0, 300)}`
      );
    }
    return {
      transactionHash: hash,
      status: 1,
      receipt: null,
      ...extra
    };
  }
  /** Run `twak erc8183 <command> <jobId> [extra…] --chain <chain>`. */
  async _erc8183(command, jobId, ...extra) {
    const data = await this._run([
      "erc8183",
      command,
      String(jobId),
      ...extra,
      ...this._paymasterArgs(),
      "--chain",
      this.#chain
    ]);
    return this._txResult(data);
  }
  /** @internal shared by the erc8004 handlers. */
  async _erc8004(args) {
    return this._run([
      "erc8004",
      ...args,
      ...this._paymasterArgs(),
      "--chain",
      this.#chain
    ]);
  }
};
function optParamsArgs(kwargs) {
  const optParams = kwargs.optParams;
  return optParams && optParams !== "0x" ? ["--opt-params", optParams] : [];
}
function asBigInt(value) {
  return value === void 0 || value === null ? null : BigInt(value);
}
function asNumber(value) {
  return value === void 0 || value === null ? null : Number(value);
}
function extractTxHash2(data) {
  const hash = data.hash ?? data.txHash ?? data.transactionHash;
  return typeof hash === "string" ? hash : null;
}
function splitSignature(signature) {
  const sig = signature.startsWith("0x") ? signature.slice(2) : signature;
  if (sig.length !== 130) {
    return { r: "0x0", s: "0x0", v: 0n };
  }
  return {
    r: `0x${sig.slice(0, 64)}`,
    s: `0x${sig.slice(64, 128)}`,
    v: BigInt(`0x${sig.slice(128, 130)}`)
  };
}
function redact(cmd) {
  return cmd.join(" ");
}
async function handleRegister(p, kwargs) {
  const metadata = kwargs.metadata ?? [];
  const args = ["register", "--uri", String(kwargs.agentUri)];
  for (const entry of metadata) {
    args.push("--metadata", `${entry.key}=${entry.value}`);
  }
  const data = await p._erc8004(args);
  return p._txResult(data, {
    agentId: asNumber(data.agentId),
    owner: data.owner
  });
}
async function handleSetMetadata(p, kwargs) {
  const data = await p._erc8004([
    "set-metadata",
    String(kwargs.agentId),
    "--key",
    String(kwargs.key),
    "--value",
    String(kwargs.value)
  ]);
  return p._txResult(data);
}
async function handleSetAgentUri(p, kwargs) {
  const data = await p._erc8004([
    "set-uri",
    String(kwargs.agentId),
    "--uri",
    String(kwargs.agentUri)
  ]);
  return p._txResult(data);
}
async function handleCreateJob(p, kwargs) {
  const args = [
    "erc8183",
    "create-job",
    "--provider",
    String(kwargs.provider),
    "--evaluator",
    String(kwargs.evaluator),
    "--expires-at",
    String(kwargs.expiredAt),
    "--description",
    String(kwargs.description)
  ];
  const hook = kwargs.hook;
  if (hook && hook.toLowerCase() !== ZERO_ADDRESS2) {
    args.push("--hook", hook);
  }
  const data = await p._run([
    ...args,
    ...p._paymasterArgs(),
    "--chain",
    p.chain
  ]);
  return p._txResult(data, { jobId: asBigInt(data.jobId) });
}
async function handleCreateJobWithToken(p, kwargs) {
  const args = [
    "erc8183",
    "create-job",
    "--provider",
    String(kwargs.provider),
    "--evaluator",
    String(kwargs.evaluator),
    "--expires-at",
    String(kwargs.expiredAt),
    "--description",
    String(kwargs.description)
  ];
  const hook = kwargs.hook;
  if (hook && hook.toLowerCase() !== ZERO_ADDRESS2) {
    args.push("--hook", hook);
  }
  args.push("--payment-token", String(kwargs.token));
  let data;
  try {
    data = await p._run([...args, ...p._paymasterArgs(), "--chain", p.chain]);
  } catch (error) {
    const message = String(error);
    if (isCliParserError(message, "--payment-token")) {
      throw new UnsupportedWalletOperation("erc8183.create_job_with_token", {
        reason: "upgrade twak to a version that supports the --payment-token capability; the installed CLI cannot safely create a token-bound job",
        alternative: "upgrade TWAK or use an EVM/Turnkey wallet",
        ref: "docs/twak.md"
      });
    }
    throw error;
  }
  return p._txResult(data, { jobId: asBigInt(data.jobId) });
}
async function handleSetProvider(p, kwargs) {
  return p._erc8183(
    "set-provider",
    kwargs.jobId,
    "--provider",
    String(kwargs.provider),
    ...optParamsArgs(kwargs)
  );
}
async function handleSetBudget(p, kwargs) {
  return p._erc8183(
    "set-budget",
    kwargs.jobId,
    "--amount",
    String(kwargs.amount),
    ...optParamsArgs(kwargs)
  );
}
async function handleFund(p, kwargs) {
  const data = await p._run([
    "erc8183",
    "fund",
    String(kwargs.jobId),
    "--expected-budget",
    String(kwargs.expectedBudget),
    ...optParamsArgs(kwargs),
    ...p._paymasterArgs(),
    "--chain",
    p.chain
  ]);
  const extra = {};
  if (data.approveHash) {
    extra.approveHash = data.approveHash;
  }
  return p._txResult(data, extra);
}
async function handleSubmit(p, kwargs) {
  return p._erc8183(
    "submit",
    kwargs.jobId,
    "--deliverable",
    String(kwargs.deliverable),
    ...optParamsArgs(kwargs)
  );
}
function reasonArgs(kwargs) {
  const reason = kwargs.reason;
  return reason && reason !== ZERO_REASON ? ["--reason", reason] : [];
}
async function handleComplete(p, kwargs) {
  return p._erc8183(
    "complete",
    kwargs.jobId,
    ...reasonArgs(kwargs),
    ...optParamsArgs(kwargs)
  );
}
async function handleReject(p, kwargs) {
  return p._erc8183(
    "reject",
    kwargs.jobId,
    ...reasonArgs(kwargs),
    ...optParamsArgs(kwargs)
  );
}
async function handleClaimRefund(p, kwargs) {
  return p._erc8183("claim-refund", kwargs.jobId);
}
async function handleRegisterJob(p, kwargs) {
  return p._erc8183(
    "register-job",
    kwargs.jobId,
    "--policy",
    String(kwargs.policy)
  );
}
async function handleSettle(p, kwargs) {
  const evidence = kwargs.evidence;
  const extra = evidence && evidence !== "0x" ? ["--evidence", evidence] : [];
  return p._erc8183("settle", kwargs.jobId, ...extra);
}
async function handleMarkExpired(p, kwargs) {
  return p._erc8183("mark-expired", kwargs.jobId);
}
async function handleDispute(p, kwargs) {
  return p._erc8183("dispute", kwargs.jobId);
}
async function handleVoteReject(p, kwargs) {
  return p._erc8183("vote-reject", kwargs.jobId);
}
var INTENT_HANDLERS = {
  [ERC8004_REGISTER]: handleRegister,
  [ERC8004_SET_METADATA]: handleSetMetadata,
  [ERC8004_SET_AGENT_URI]: handleSetAgentUri,
  [ERC8183_CREATE_JOB]: handleCreateJob,
  [ERC8183_CREATE_JOB_WITH_TOKEN]: handleCreateJobWithToken,
  [ERC8183_SET_PROVIDER]: handleSetProvider,
  [ERC8183_SET_BUDGET]: handleSetBudget,
  [ERC8183_FUND]: handleFund,
  [ERC8183_SUBMIT]: handleSubmit,
  [ERC8183_COMPLETE]: handleComplete,
  [ERC8183_REJECT]: handleReject,
  [ERC8183_CLAIM_REFUND]: handleClaimRefund,
  [ERC8183_REGISTER_JOB]: handleRegisterJob,
  [ERC8183_SETTLE]: handleSettle,
  [ERC8183_MARK_EXPIRED]: handleMarkExpired,
  [ERC8183_DISPUTE]: handleDispute,
  [ERC8183_VOTE_REJECT]: handleVoteReject
};

// src/wallets/turnkey/provider.ts
var import_viem25 = require("viem");

// src/wallets/turnkey/sdkLoader.ts
var TURNKEY_SDK_SERVER_PACKAGE = "@turnkey/sdk-server";
var TURNKEY_VIEM_PACKAGE = "@turnkey/viem";
var realImporter2 = (pkg) => import(pkg);
var importTurnkeyModule = realImporter2;
var cachedModules = null;
function isModuleNotFound2(error) {
  const code = error?.code;
  if (code === "ERR_MODULE_NOT_FOUND" || code === "MODULE_NOT_FOUND") {
    return true;
  }
  const message = error instanceof Error ? error.message : String(error);
  return /cannot find (module|package)/i.test(message) && (message.includes(TURNKEY_SDK_SERVER_PACKAGE) || message.includes(TURNKEY_VIEM_PACKAGE));
}
async function loadTurnkeySdk() {
  if (!cachedModules) {
    cachedModules = Promise.all([
      importTurnkeyModule(TURNKEY_SDK_SERVER_PACKAGE),
      importTurnkeyModule(TURNKEY_VIEM_PACKAGE)
    ]).then(
      ([sdkServer, viem]) => ({ sdkServer, viem }),
      (error) => {
        cachedModules = null;
        if (isModuleNotFound2(error)) {
          throw new Error(
            `The Turnkey wallet provider requires the optional peer dependencies '${TURNKEY_SDK_SERVER_PACKAGE}' and '${TURNKEY_VIEM_PACKAGE}' (not installed). Install them with: pnpm add ${TURNKEY_SDK_SERVER_PACKAGE} ${TURNKEY_VIEM_PACKAGE}`,
            { cause: error }
          );
        }
        throw error;
      }
    );
  }
  return cachedModules;
}

// src/wallets/turnkey/provider.ts
var TURNKEY_API_BASE_URL_DEFAULT = "https://api.turnkey.com";
var ADDRESS_RE = /^0x[0-9a-fA-F]{40}$/;
function mapTurnkeyError(op, error) {
  const message = error instanceof Error ? error.message : String(error);
  const status = error?.status;
  if (/quota/i.test(message)) {
    return new Error(
      `Turnkey signature quota exhausted during ${op} (free tier: 25 billed signatures/month; pay-as-you-go $0.10/signature) \u2014 check the Turnkey billing dashboard.`,
      { cause: error }
    );
  }
  if (status === 429 || /rate.?limit/i.test(message)) {
    return new Error(
      `Turnkey rate limit hit during ${op} (free tier allows 1 request/second) \u2014 pace calls or upgrade the plan.`,
      { cause: error }
    );
  }
  if (/policy/i.test(message) && /denied|reject/i.test(message)) {
    return new Error(
      `Turnkey server-side policy denied ${op} \u2014 verify the API user has an explicit ALLOW policy covering this operation (non-root users are default-deny).`,
      { cause: error }
    );
  }
  return error;
}
var TurnkeyWalletProvider = class _TurnkeyWalletProvider extends WalletProvider {
  static kind = "turnkey";
  // Arbitrary mechanical contract calls via LocalExecutor; sponsored
  // broadcast via the MegaFuel paymaster (gasPrice=0 legacy signing verified
  // against the enclave, probe 2026-07-27). sign.* derive automatically
  // since all three sign methods below are overridden.
  extraCapabilities = /* @__PURE__ */ new Set([
    CALLS_ARBITRARY,
    PAYMASTER_SPONSOR
  ]);
  #address;
  #organizationId;
  #apiPublicKey;
  #apiPrivateKey;
  #apiBaseUrl;
  #expectedChainId;
  #signingPolicy;
  #accountPromise = null;
  constructor(opts) {
    super();
    for (const [key, value] of [
      ["organizationId", opts.organizationId],
      ["signWith", opts.signWith],
      ["apiPublicKey", opts.apiPublicKey],
      ["apiPrivateKey", opts.apiPrivateKey]
    ]) {
      if (!value) {
        throw new Error(`TurnkeyWalletProvider: '${key}' is required`);
      }
    }
    if (!ADDRESS_RE.test(opts.signWith)) {
      throw new Error(
        `TURNKEY_SIGN_WITH must be the wallet account's Ethereum address (0x + 40 hex chars), not a Turnkey wallet id or private-key id \u2014 copy the address from the Turnkey dashboard wallet-account view. Got: '${opts.signWith}'`
      );
    }
    this.#address = (0, import_viem25.getAddress)(opts.signWith);
    this.#organizationId = opts.organizationId;
    this.#apiPublicKey = opts.apiPublicKey;
    this.#apiPrivateKey = opts.apiPrivateKey;
    this.#apiBaseUrl = opts.apiBaseUrl || TURNKEY_API_BASE_URL_DEFAULT;
    this.#expectedChainId = opts.expectedChainId;
    this.#signingPolicy = opts.signingPolicy ?? SigningPolicy.strictDefault();
  }
  /**
   * Build a provider from the `TURNKEY_*` environment variables:
   * `TURNKEY_API_PUBLIC_KEY`, `TURNKEY_API_PRIVATE_KEY`, `TURNKEY_ORG_ID`,
   * `TURNKEY_SIGN_WITH` (required) and `TURNKEY_API_BASE_URL` (optional).
   */
  static fromEnv(opts = {}) {
    const values = {
      TURNKEY_API_PUBLIC_KEY: getEnv("TURNKEY_API_PUBLIC_KEY"),
      TURNKEY_API_PRIVATE_KEY: getEnv("TURNKEY_API_PRIVATE_KEY"),
      TURNKEY_ORG_ID: getEnv("TURNKEY_ORG_ID"),
      TURNKEY_SIGN_WITH: getEnv("TURNKEY_SIGN_WITH")
    };
    const missing = Object.entries(values).filter(([, v]) => !v).map(([k]) => k);
    if (missing.length > 0) {
      throw new Error(
        `TurnkeyWalletProvider.fromEnv: missing required env vars: ${missing.join(", ")}. The values come from the Turnkey dashboard (API keys, organization settings, wallet account address).`
      );
    }
    return new _TurnkeyWalletProvider({
      apiPublicKey: values.TURNKEY_API_PUBLIC_KEY,
      apiPrivateKey: values.TURNKEY_API_PRIVATE_KEY,
      organizationId: values.TURNKEY_ORG_ID,
      signWith: values.TURNKEY_SIGN_WITH,
      apiBaseUrl: getEnv("TURNKEY_API_BASE_URL"),
      ...opts.expectedChainId !== void 0 ? { expectedChainId: opts.expectedChainId } : {},
      ...opts.signingPolicy ? { signingPolicy: opts.signingPolicy } : {}
    });
  }
  get address() {
    return this.#address;
  }
  get keyLocation() {
    return `remote:turnkey (${this.#apiBaseUrl}; key held in AWS Nitro enclave, never leaves)`;
  }
  /** The SigningPolicy currently enforcing {@link signTypedData} calls. */
  get signingPolicy() {
    return this.#signingPolicy;
  }
  /** The chain id this provider is pinned to, if any. */
  get expectedChainId() {
    return this.#expectedChainId;
  }
  /**
   * Lazily build (and cache) the Turnkey-backed viem account. Concurrent
   * first callers share one in-flight promise; a rejection clears the cache
   * so a transient API failure is retryable on the next call.
   */
  #account() {
    if (!this.#accountPromise) {
      this.#accountPromise = this.#initAccount().then(
        (account) => account,
        (error) => {
          this.#accountPromise = null;
          throw error;
        }
      );
    }
    return this.#accountPromise;
  }
  async #initAccount() {
    const { sdkServer, viem } = await loadTurnkeySdk();
    const turnkey = new sdkServer.Turnkey({
      apiBaseUrl: this.#apiBaseUrl,
      apiPublicKey: this.#apiPublicKey,
      apiPrivateKey: this.#apiPrivateKey,
      defaultOrganizationId: this.#organizationId
    });
    const account = await viem.createAccount({
      client: turnkey.apiClient(),
      organizationId: this.#organizationId,
      signWith: this.#address
    });
    const actual = (0, import_viem25.getAddress)(account.address);
    if (actual !== this.#address) {
      throw new WalletIdentityMismatch({
        expected: this.#address,
        actual
      });
    }
    return account;
  }
  /** Run a billable account call with Turnkey-aware error rewriting. */
  async #vendor(op, fn) {
    try {
      return await fn();
    } catch (error) {
      throw mapTurnkeyError(op, error);
    }
  }
  /**
   * Sign a message using EIP-191 personal sign.
   *
   * The digest is hashed locally and blind-signed by the enclave
   * (`HEXADECIMAL` + `NO_OP`), so Turnkey's server-side policies cannot see
   * the message content — content-level control lives in this SDK's
   * client-side policy layer.
   */
  async signMessage(message) {
    const account = await this.#account();
    const signature = await this.#vendor(
      "signMessage",
      () => account.signMessage({ message })
    );
    const { r, s, v } = (0, import_viem25.parseSignature)(signature);
    return {
      messageHash: (0, import_viem25.hashMessage)(message),
      r,
      s,
      v,
      signature
    };
  }
  /**
   * Sign EIP-712 typed data after passing the configured
   * {@link SigningPolicy} — the policy check runs BEFORE the billable API
   * call, so a refusal costs no quota.
   *
   * The full typed-data document goes to the enclave
   * (`PAYLOAD_ENCODING_EIP712`), where server-side policies can filter on
   * `eth.eip_712.domain` / `primary_type` / `message`.
   */
  async signTypedData(domain, types, message) {
    check(
      this.#signingPolicy,
      domain,
      types,
      message
    );
    const messageTypes = Object.fromEntries(
      Object.entries(types).filter(([k]) => k !== "EIP712Domain")
    );
    const primaryType = inferPrimaryType(types);
    const fullTypes = {
      EIP712Domain: (0, import_viem25.getTypesForEIP712Domain)({ domain }),
      ...messageTypes
    };
    const account = await this.#account();
    const signature = await this.#vendor(
      "signTypedData",
      () => account.signTypedData({
        domain,
        types: fullTypes,
        primaryType,
        message
      })
    );
    const { r, s, v } = (0, import_viem25.parseSignature)(signature);
    const messageHash = (0, import_viem25.hashTypedData)({
      domain,
      types: messageTypes,
      primaryType,
      message
    });
    return { messageHash, r, s, v, signature };
  }
  /**
   * Sign a transaction (legacy or EIP-1559 — the serializer infers the type
   * from the fee fields; both shapes are enclave-verified).
   * Legacy transactions return the EIP-155 `v`; typed transactions return
   * the wire-format y-parity bit (`0n` or `1n`).
   *
   * When the provider was constructed with `expectedChainId`, a mismatching
   * `tx.chainId` is refused before the billable API call.
   */
  async signTransaction(tx) {
    if (this.#expectedChainId !== void 0 && tx.chainId !== this.#expectedChainId) {
      throw new Error(
        `Refusing to sign for chainId=${tx.chainId}: this Turnkey provider is pinned to chainId=${this.#expectedChainId} (every Turnkey signature is billed, so the mismatch fails closed before the API call).`
      );
    }
    const account = await this.#account();
    const rawTransaction = await this.#vendor(
      "signTransaction",
      () => account.signTransaction(tx)
    );
    const parsed = (0, import_viem25.parseTransaction)(rawTransaction);
    const v = parsed.type === "legacy" ? parsed.v ?? 0n : BigInt(parsed.yParity ?? 0);
    return {
      rawTransaction,
      hash: (0, import_viem25.keccak256)(rawTransaction),
      r: parsed.r,
      s: parsed.s,
      v
    };
  }
};

// src/erc8183/client.ts
var import_viem34 = require("viem");

// src/core/clients.ts
var import_viem26 = require("viem");
var DEFAULT_BSC_TESTNET_RPC_URL = "https://data-seed-prebsc-2-s2.binance.org:8545";
function createPublicClientFor(rpcUrl) {
  const url = rpcUrl && rpcUrl.length > 0 ? rpcUrl : DEFAULT_BSC_TESTNET_RPC_URL;
  return (0, import_viem26.createPublicClient)({ transport: (0, import_viem26.http)(url) });
}

// src/erc20/client.ts
var import_viem27 = require("viem");
var MinimalERC20Client = class extends ContractBase {
  constructor(client, tokenAddress, walletProvider) {
    super({
      client,
      address: (0, import_viem27.getAddress)(tokenAddress),
      abi: erc20Abi,
      walletProvider: walletProvider ?? null
    });
  }
  /** Number of decimals the token uses (e.g. `18`, `6`). */
  async decimals() {
    const result = await this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: erc20Abi,
        functionName: "decimals"
      })
    );
    return Number(result);
  }
  /** The token's ticker symbol (e.g. `"USDT"`). */
  async symbol() {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: erc20Abi,
        functionName: "symbol"
      })
    );
  }
  /** The token balance held by `account`. */
  async balanceOf(account) {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: erc20Abi,
        functionName: "balanceOf",
        args: [(0, import_viem27.getAddress)(account)]
      })
    );
  }
  /** The amount `spender` is currently allowed to draw from `owner`. */
  async allowance(owner, spender) {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: erc20Abi,
        functionName: "allowance",
        args: [(0, import_viem27.getAddress)(owner), (0, import_viem27.getAddress)(spender)]
      })
    );
  }
  /**
   * Approve `spender` to draw up to `amount` from this wallet's balance.
   *
   * Requires a wallet provider — `ContractBase.sendTx` throws its read-only
   * error otherwise.
   */
  async approve(spender, amount) {
    return this.sendTx({
      functionName: "approve",
      args: [(0, import_viem27.getAddress)(spender), amount]
    });
  }
};

// src/erc8183/commerce.ts
var import_viem28 = require("viem");

// src/abis/agenticCommerce.ts
var agenticCommerceAbi = [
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
    "name": "BudgetMismatch",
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
    "inputs": [],
    "name": "EnforcedPause",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ExpectedPause",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ExpiryTooLong",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ExpiryTooShort",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "FailedCall",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "FeeTooHigh",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "HookCallFailed",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "HookMissingInterface",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "HookRequired",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "InvalidInitialization",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "InvalidJob",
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
    "name": "ProviderAlreadySet",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ProviderNotSet",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ReentrancyGuardReentrantCall",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "token",
        "type": "address"
      }
    ],
    "name": "SafeERC20FailedOperation",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "TokenHasNoCode",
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
    "inputs": [],
    "name": "Unauthorized",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "UnsupportedPaymentToken",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "WrongStatus",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ZeroAddress",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ZeroBudget",
    "type": "error"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "amount",
        "type": "uint256"
      }
    ],
    "name": "BudgetSet",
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
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "evaluator",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "bytes32",
        "name": "reason",
        "type": "bytes32"
      }
    ],
    "name": "JobCompleted",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "client",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "provider",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "address",
        "name": "evaluator",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "expiredAt",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "address",
        "name": "hook",
        "type": "address"
      }
    ],
    "name": "JobCreated",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "name": "JobExpired",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "client",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "provider",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "amount",
        "type": "uint256"
      }
    ],
    "name": "JobFunded",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "token",
        "type": "address"
      }
    ],
    "name": "JobPaymentTokenBound",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "rejector",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "bytes32",
        "name": "reason",
        "type": "bytes32"
      }
    ],
    "name": "JobRejected",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "provider",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "bytes32",
        "name": "deliverable",
        "type": "bytes32"
      }
    ],
    "name": "JobSubmitted",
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
    "name": "OwnershipTransferStarted",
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
        "indexed": false,
        "internalType": "address",
        "name": "account",
        "type": "address"
      }
    ],
    "name": "Paused",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "provider",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "amount",
        "type": "uint256"
      }
    ],
    "name": "PaymentReleased",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "token",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "bool",
        "name": "supported",
        "type": "bool"
      }
    ],
    "name": "PaymentTokenSupportUpdated",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "feeBP",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "treasury",
        "type": "address"
      }
    ],
    "name": "PlatformFeeUpdated",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "provider",
        "type": "address"
      }
    ],
    "name": "ProviderSet",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "client",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "amount",
        "type": "uint256"
      }
    ],
    "name": "Refunded",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": false,
        "internalType": "address",
        "name": "account",
        "type": "address"
      }
    ],
    "name": "Unpaused",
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
    "name": "BP_DENOMINATOR",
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
    "name": "HOOK_GAS_LIMIT",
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
    "name": "MAX_EXPIRY_DURATION",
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
    "name": "MAX_PLATFORM_FEE_BP",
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
    "inputs": [],
    "name": "acceptOwnership",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "name": "claimRefund",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "internalType": "bytes32",
        "name": "reason",
        "type": "bytes32"
      },
      {
        "internalType": "bytes",
        "name": "optParams",
        "type": "bytes"
      }
    ],
    "name": "complete",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "provider",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "evaluator",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "expiredAt",
        "type": "uint256"
      },
      {
        "internalType": "string",
        "name": "description",
        "type": "string"
      },
      {
        "internalType": "address",
        "name": "hook",
        "type": "address"
      }
    ],
    "name": "createJob",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "provider",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "evaluator",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "expiredAt",
        "type": "uint256"
      },
      {
        "internalType": "string",
        "name": "description",
        "type": "string"
      },
      {
        "internalType": "address",
        "name": "hook",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "token",
        "type": "address"
      }
    ],
    "name": "createJobWithToken",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "expectedBudget",
        "type": "uint256"
      },
      {
        "internalType": "bytes",
        "name": "optParams",
        "type": "bytes"
      }
    ],
    "name": "fund",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "name": "getJob",
    "outputs": [
      {
        "components": [
          {
            "internalType": "uint256",
            "name": "id",
            "type": "uint256"
          },
          {
            "internalType": "address",
            "name": "client",
            "type": "address"
          },
          {
            "internalType": "address",
            "name": "provider",
            "type": "address"
          },
          {
            "internalType": "address",
            "name": "evaluator",
            "type": "address"
          },
          {
            "internalType": "string",
            "name": "description",
            "type": "string"
          },
          {
            "internalType": "uint256",
            "name": "budget",
            "type": "uint256"
          },
          {
            "internalType": "uint256",
            "name": "expiredAt",
            "type": "uint256"
          },
          {
            "internalType": "enum IACP.JobStatus",
            "name": "status",
            "type": "uint8"
          },
          {
            "internalType": "address",
            "name": "hook",
            "type": "address"
          },
          {
            "internalType": "uint256",
            "name": "submittedAt",
            "type": "uint256"
          },
          {
            "internalType": "bytes32",
            "name": "deliverable",
            "type": "bytes32"
          }
        ],
        "internalType": "struct IACP.Job",
        "name": "",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "paymentToken_",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "treasury_",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "owner_",
        "type": "address"
      }
    ],
    "name": "initialize",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address[]",
        "name": "tokens",
        "type": "address[]"
      }
    ],
    "name": "initializeMultiToken",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "token",
        "type": "address"
      }
    ],
    "name": "isPaymentTokenSupported",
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
    "name": "jobCounter",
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
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "name": "jobHasBudget",
    "outputs": [
      {
        "internalType": "bool",
        "name": "hasBudget",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "name": "jobPaymentToken",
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
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "name": "jobs",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "id",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "client",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "provider",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "evaluator",
        "type": "address"
      },
      {
        "internalType": "string",
        "name": "description",
        "type": "string"
      },
      {
        "internalType": "uint256",
        "name": "budget",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "expiredAt",
        "type": "uint256"
      },
      {
        "internalType": "enum IACP.JobStatus",
        "name": "status",
        "type": "uint8"
      },
      {
        "internalType": "address",
        "name": "hook",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "submittedAt",
        "type": "uint256"
      },
      {
        "internalType": "bytes32",
        "name": "deliverable",
        "type": "bytes32"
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
    "inputs": [],
    "name": "pause",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "paused",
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
    "name": "paymentToken",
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
    "name": "pendingOwner",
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
    "name": "platformFeeBP",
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
    "name": "platformTreasury",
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
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "internalType": "bytes32",
        "name": "reason",
        "type": "bytes32"
      },
      {
        "internalType": "bytes",
        "name": "optParams",
        "type": "bytes"
      }
    ],
    "name": "reject",
    "outputs": [],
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
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "amount",
        "type": "uint256"
      },
      {
        "internalType": "bytes",
        "name": "optParams",
        "type": "bytes"
      }
    ],
    "name": "setBudget",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "token",
        "type": "address"
      },
      {
        "internalType": "bool",
        "name": "supported",
        "type": "bool"
      }
    ],
    "name": "setPaymentTokenSupported",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "feeBP_",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "treasury_",
        "type": "address"
      }
    ],
    "name": "setPlatformFee",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "provider_",
        "type": "address"
      },
      {
        "internalType": "bytes",
        "name": "optParams",
        "type": "bytes"
      }
    ],
    "name": "setProvider",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "internalType": "bytes32",
        "name": "deliverable",
        "type": "bytes32"
      },
      {
        "internalType": "bytes",
        "name": "optParams",
        "type": "bytes"
      }
    ],
    "name": "submit",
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
    "inputs": [],
    "name": "unpause",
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

// src/core/multicall.ts
var MULTICALL3_ADDRESS = "0xcA11bde05977b3631167028862bE2a173976CA11";
var DEFAULT_BATCH_SIZE = 100;
async function multicallRead(client, opts) {
  const {
    address,
    abi,
    functionName,
    callArgsList,
    batchSize = DEFAULT_BATCH_SIZE,
    allowFailure = true
  } = opts;
  if (callArgsList.length === 0) {
    return [];
  }
  if (!abi.some((item) => item.type === "function" && item.name === functionName)) {
    throw new Error(`Function ${functionName} not found in ABI`);
  }
  const results = [];
  for (let i = 0; i < callArgsList.length; i += batchSize) {
    const batch = callArgsList.slice(i, i + batchSize);
    const contracts = batch.map((args) => ({
      address,
      abi,
      functionName,
      args
    }));
    const batchResults = await callWithRetry(async () => {
      const result = await client.multicall({
        contracts,
        allowFailure: true,
        batchSize: 0,
        multicallAddress: MULTICALL3_ADDRESS
      });
      const rateLimited = result.find(
        (entry) => entry.status === "failure" && isRateLimitError(entry.error)
      );
      if (rateLimited && rateLimited.status === "failure") {
        throw rateLimited.error;
      }
      return result;
    });
    for (const entry of batchResults) {
      if (entry.status === "success") {
        results.push([true, entry.result]);
      } else if (allowFailure) {
        results.push([false, null]);
      } else {
        throw new Error(
          `multicallRead: call failed (allowFailure=false): ${describeError(entry.error)}`
        );
      }
    }
  }
  return results;
}
async function callWithRetry(fn) {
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

// src/erc8183/types.ts
var JobStatus = /* @__PURE__ */ ((JobStatus2) => {
  JobStatus2[JobStatus2["OPEN"] = 0] = "OPEN";
  JobStatus2[JobStatus2["FUNDED"] = 1] = "FUNDED";
  JobStatus2[JobStatus2["SUBMITTED"] = 2] = "SUBMITTED";
  JobStatus2[JobStatus2["COMPLETED"] = 3] = "COMPLETED";
  JobStatus2[JobStatus2["REJECTED"] = 4] = "REJECTED";
  JobStatus2[JobStatus2["EXPIRED"] = 5] = "EXPIRED";
  return JobStatus2;
})(JobStatus || {});
var Verdict = /* @__PURE__ */ ((Verdict2) => {
  Verdict2[Verdict2["PENDING"] = 0] = "PENDING";
  Verdict2[Verdict2["APPROVE"] = 1] = "APPROVE";
  Verdict2[Verdict2["REJECT"] = 2] = "REJECT";
  return Verdict2;
})(Verdict || {});
var REASON_APPROVED = keccakOfText(
  "OPTIMISTIC_APPROVED"
);
var REASON_REJECTED = keccakOfText(
  "OPTIMISTIC_REJECTED"
);
var ZERO_REASON2 = `0x${"00".repeat(32)}`;
var ZERO_ADDRESS3 = `0x${"00".repeat(20)}`;

// src/erc8183/commerce.ts
function decodeJob(raw) {
  return {
    id: raw.id,
    client: (0, import_viem28.getAddress)(raw.client),
    provider: (0, import_viem28.getAddress)(raw.provider),
    evaluator: (0, import_viem28.getAddress)(raw.evaluator),
    description: raw.description,
    budget: raw.budget,
    expiredAt: raw.expiredAt,
    status: raw.status,
    hook: (0, import_viem28.getAddress)(raw.hook),
    submittedAt: raw.submittedAt,
    deliverable: raw.deliverable
  };
}
function assertBytes32(value, label) {
  if ((0, import_viem28.size)(value) !== 32) {
    throw new Error(`${label} must be exactly 32 bytes`);
  }
}
var CommerceClient = class extends ContractBase {
  constructor(client, contractAddress, walletProvider, opts) {
    super({
      client,
      address: (0, import_viem28.getAddress)(contractAddress),
      abi: agenticCommerceAbi,
      walletProvider: walletProvider ?? null,
      paymaster: opts?.paymaster ?? null,
      receiptTimeout: opts?.receiptTimeout ?? null
    });
  }
  // ----------------------------------------------------------------- writes
  /** Try to recover the `jobId` assigned by `createJob` from the
   * `JobCreated` event in the transaction's receipt logs.
   *
   * Mirrors `self.contract.events.JobCreated().process_receipt(receipt)` in
   * `python/bnbagent/erc8183/commerce.py`, which is bound to this contract
   * instance and therefore only ever decodes logs (a) emitted by this
   * contract and (b) matching the `JobCreated` signature. viem's
   * `decodeEventLog` has neither binding: it happily decodes any log whose
   * topic0 matches *some* event in the ABI regardless of which contract
   * emitted it, and — since `eventName` is only a type hint, not a runtime
   * filter — it will decode e.g. a `JobFunded` log (which also carries a
   * `jobId`) as itself and hand back matching args instead of throwing. So
   * we filter by `log.address` first to avoid a same-topic0 log from an
   * unrelated contract, and check `decoded.eventName` to avoid mistaking a
   * different event (from this contract) that happens to share a `jobId`
   * field for `JobCreated`. */
  parseJobCreatedId(logs) {
    const address = this.address.toLowerCase();
    for (const log of logs) {
      if (log.address.toLowerCase() !== address) {
        continue;
      }
      try {
        const decoded = (0, import_viem28.decodeEventLog)({
          abi: agenticCommerceAbi,
          eventName: "JobCreated",
          data: log.data,
          topics: log.topics
        });
        if (decoded.eventName !== "JobCreated") {
          continue;
        }
        const jobId = decoded.args.jobId;
        if (jobId !== void 0) {
          return jobId;
        }
      } catch {
      }
    }
    return null;
  }
  recoverCreatedJobId(result) {
    let jobId = result.jobId ?? null;
    if (jobId == null && result.receipt) {
      jobId = this.parseJobCreatedId(result.receipt.logs);
    }
    return { ...result, jobId };
  }
  /** Create a new job (`Open` state). */
  async createJob(opts) {
    const hook = opts.hook ?? ZERO_ADDRESS3;
    const intent = {
      name: ERC8183_CREATE_JOB,
      kwargs: {
        provider: opts.provider,
        evaluator: opts.evaluator,
        expiredAt: opts.expiredAt,
        description: opts.description,
        hook
      },
      call: {
        address: this.address,
        abi: this.abi,
        functionName: "createJob",
        args: [
          (0, import_viem28.getAddress)(opts.provider),
          (0, import_viem28.getAddress)(opts.evaluator),
          opts.expiredAt,
          opts.description,
          (0, import_viem28.getAddress)(hook)
        ]
      },
      description: "create job"
    };
    return this.recoverCreatedJobId(await this.executeIntent(intent));
  }
  /** Create a new job bound to an explicitly selected payment token. */
  async createJobWithToken(opts) {
    const token = (0, import_viem28.getAddress)(opts.token);
    const hook = (0, import_viem28.getAddress)(opts.hook);
    const intent = {
      name: ERC8183_CREATE_JOB_WITH_TOKEN,
      kwargs: {
        provider: opts.provider,
        evaluator: opts.evaluator,
        expiredAt: opts.expiredAt,
        description: opts.description,
        hook: opts.hook,
        token
      },
      call: {
        address: this.address,
        abi: this.abi,
        functionName: "createJobWithToken",
        args: [
          (0, import_viem28.getAddress)(opts.provider),
          (0, import_viem28.getAddress)(opts.evaluator),
          opts.expiredAt,
          opts.description,
          hook,
          token
        ]
      },
      description: "create job with token"
    };
    return this.recoverCreatedJobId(await this.executeIntent(intent));
  }
  async setProvider(jobId, provider, optParams = "0x") {
    return this.executeIntent({
      name: ERC8183_SET_PROVIDER,
      kwargs: { jobId, provider, optParams },
      call: {
        address: this.address,
        abi: this.abi,
        functionName: "setProvider",
        args: [jobId, (0, import_viem28.getAddress)(provider), optParams]
      },
      description: "set provider"
    });
  }
  async setBudget(jobId, amount, optParams = "0x") {
    return this.executeIntent({
      name: ERC8183_SET_BUDGET,
      kwargs: { jobId, amount, optParams },
      call: {
        address: this.address,
        abi: this.abi,
        functionName: "setBudget",
        args: [jobId, amount, optParams]
      },
      description: "set budget"
    });
  }
  /** Deposit escrow. Caller MUST have approved `expectedBudget` first. */
  async fund(jobId, expectedBudget, optParams = "0x") {
    return this.executeIntent({
      name: ERC8183_FUND,
      kwargs: { jobId, expectedBudget, optParams },
      call: {
        address: this.address,
        abi: this.abi,
        functionName: "fund",
        args: [jobId, expectedBudget, optParams]
      },
      description: "fund job"
    });
  }
  async submit(jobId, deliverable, optParams = "0x") {
    assertBytes32(deliverable, "deliverable");
    return this.executeIntent({
      name: ERC8183_SUBMIT,
      kwargs: { jobId, deliverable, optParams },
      call: {
        address: this.address,
        abi: this.abi,
        functionName: "submit",
        args: [jobId, deliverable, optParams]
      },
      description: "submit deliverable"
    });
  }
  /** Evaluator-only. Routed jobs are completed via `RouterClient.settle`. */
  async complete(jobId, reason = ZERO_REASON2, optParams = "0x") {
    assertBytes32(reason, "reason");
    return this.executeIntent({
      name: ERC8183_COMPLETE,
      kwargs: { jobId, reason, optParams },
      call: {
        address: this.address,
        abi: this.abi,
        functionName: "complete",
        args: [jobId, reason, optParams]
      },
      description: "complete job"
    });
  }
  /** Client (while Open) or evaluator (while Funded/Submitted). */
  async reject(jobId, reason = ZERO_REASON2, optParams = "0x") {
    assertBytes32(reason, "reason");
    return this.executeIntent({
      name: ERC8183_REJECT,
      kwargs: { jobId, reason, optParams },
      call: {
        address: this.address,
        abi: this.abi,
        functionName: "reject",
        args: [jobId, reason, optParams]
      },
      description: "reject job"
    });
  }
  /** Permissionless refund path after `expiredAt`. Not pausable, no hook. */
  async claimRefund(jobId) {
    return this.executeIntent({
      name: ERC8183_CLAIM_REFUND,
      kwargs: { jobId },
      call: {
        address: this.address,
        abi: this.abi,
        functionName: "claimRefund",
        args: [jobId]
      },
      description: "claim refund"
    });
  }
  // ------------------------------------------------------------------ views
  async getJob(jobId) {
    const raw = await this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: agenticCommerceAbi,
        functionName: "getJob",
        args: [jobId]
      })
    );
    return decodeJob(raw);
  }
  async jobCounter() {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: agenticCommerceAbi,
        functionName: "jobCounter"
      })
    );
  }
  async paymentToken() {
    return (0, import_viem28.getAddress)(
      await this.callWithRetry(
        () => this.client.readContract({
          address: this.address,
          abi: agenticCommerceAbi,
          functionName: "paymentToken"
        })
      )
    );
  }
  async jobPaymentToken(jobId) {
    return (0, import_viem28.getAddress)(
      await this.callWithRetry(
        () => this.client.readContract({
          address: this.address,
          abi: agenticCommerceAbi,
          functionName: "jobPaymentToken",
          args: [jobId]
        })
      )
    );
  }
  async isPaymentTokenSupported(token) {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: agenticCommerceAbi,
        functionName: "isPaymentTokenSupported",
        args: [(0, import_viem28.getAddress)(token)]
      })
    );
  }
  async platformFeeBp() {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: agenticCommerceAbi,
        functionName: "platformFeeBP"
      })
    );
  }
  async platformTreasury() {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: agenticCommerceAbi,
        functionName: "platformTreasury"
      })
    );
  }
  async jobHasBudget(jobId) {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: agenticCommerceAbi,
        functionName: "jobHasBudget",
        args: [jobId]
      })
    );
  }
  /** Batch read via Multicall3 — optional convenience for indexers. */
  async getJobsBatch(jobIds) {
    if (jobIds.length === 0) {
      return [];
    }
    const rawResults = await multicallRead(this.client, {
      address: this.address,
      abi: this.abi,
      functionName: "getJob",
      callArgsList: jobIds.map((jobId) => [jobId])
    });
    return rawResults.map(([success, decoded]) => {
      if (!success || !decoded) {
        return null;
      }
      try {
        return decodeJob(decoded);
      } catch {
        return null;
      }
    });
  }
  // --------------------------------------------------------- event helpers
  async getJobFundedEvents(fromBlock, toBlock = "latest", provider, jobId) {
    const args = {};
    if (provider) {
      args.provider = (0, import_viem28.getAddress)(provider);
    }
    if (jobId !== void 0) {
      args.jobId = jobId;
    }
    const logs = await this.readEvents({
      eventName: "JobFunded",
      fromBlock,
      toBlock,
      args: Object.keys(args).length > 0 ? args : void 0
    });
    return logs.map((log) => ({
      jobId: log.args.jobId,
      client: log.args.client,
      provider: log.args.provider,
      amount: log.args.amount,
      blockNumber: log.blockNumber,
      transactionHash: log.transactionHash
    }));
  }
  async getJobCreatedEvents(fromBlock, toBlock = "latest") {
    const logs = await this.readEvents({
      eventName: "JobCreated",
      fromBlock,
      toBlock
    });
    return logs.map((log) => ({
      jobId: log.args.jobId,
      client: log.args.client,
      provider: log.args.provider,
      evaluator: log.args.evaluator,
      expiredAt: log.args.expiredAt,
      blockNumber: log.blockNumber,
      transactionHash: log.transactionHash
    }));
  }
  /** `JobSubmitted(jobId, provider, deliverable)` events in a block range. */
  async getJobSubmittedEvents(fromBlock, toBlock = "latest", jobId) {
    const logs = await this.readEvents({
      eventName: "JobSubmitted",
      fromBlock,
      toBlock,
      args: jobId !== void 0 ? { jobId } : void 0
    });
    return logs.map((log) => ({
      jobId: log.args.jobId,
      provider: log.args.provider,
      deliverable: log.args.deliverable,
      blockNumber: log.blockNumber,
      transactionHash: log.transactionHash
    }));
  }
};

// src/erc8183/constants.ts
var ERC8183_ENV_PREFIX = "ERC8183_";
function resolveErc8183Network(network = "bsc-testnet") {
  const nc = resolveNetwork(network);
  if (typeof network !== "string") {
    return nc;
  }
  return {
    ...nc,
    commerceContract: getEnv("COMMERCE_ADDRESS", void 0, ERC8183_ENV_PREFIX) ?? nc.commerceContract,
    routerContract: getEnv("ROUTER_ADDRESS", void 0, ERC8183_ENV_PREFIX) ?? nc.routerContract,
    policyContract: getEnv("POLICY_ADDRESS", void 0, ERC8183_ENV_PREFIX) ?? nc.policyContract
  };
}

// src/erc8183/policy.ts
var import_viem29 = require("viem");

// src/abis/optimisticPolicy.ts
var optimisticPolicyAbi = [
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "commerce_",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "router_",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "admin_",
        "type": "address"
      },
      {
        "internalType": "uint64",
        "name": "disputeWindow_",
        "type": "uint64"
      },
      {
        "internalType": "uint16",
        "name": "initialQuorum_",
        "type": "uint16"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "inputs": [],
    "name": "AlreadyDisputed",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "AlreadyInitialised",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "AlreadyVoted",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotAdmin",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotClient",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotDisputed",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotPendingAdmin",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotRouter",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotSubmitted",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotVoter",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "OutsideDisputeWindow",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "QuorumOutOfRange",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "QuorumZero",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "SubmissionTooLate",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "UnknownVoter",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "VoterAlreadyExists",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "WouldBreakQuorum",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "WrongJobStatus",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ZeroAddress",
    "type": "error"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "previousAdmin",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "pendingAdmin",
        "type": "address"
      }
    ],
    "name": "AdminTransferStarted",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "previousAdmin",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "newAdmin",
        "type": "address"
      }
    ],
    "name": "AdminTransferred",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "client",
        "type": "address"
      }
    ],
    "name": "Disputed",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "bytes32",
        "name": "deliverable",
        "type": "bytes32"
      },
      {
        "indexed": false,
        "internalType": "uint64",
        "name": "submittedAt",
        "type": "uint64"
      },
      {
        "indexed": false,
        "internalType": "bytes",
        "name": "optParams",
        "type": "bytes"
      }
    ],
    "name": "JobInitialised",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint16",
        "name": "rejectVotes",
        "type": "uint16"
      }
    ],
    "name": "QuorumReached",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": false,
        "internalType": "uint16",
        "name": "oldQuorum",
        "type": "uint16"
      },
      {
        "indexed": false,
        "internalType": "uint16",
        "name": "newQuorum",
        "type": "uint16"
      }
    ],
    "name": "QuorumUpdated",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "voter",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint16",
        "name": "rejectVotes",
        "type": "uint16"
      }
    ],
    "name": "VoteCast",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "voter",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint16",
        "name": "activeVoterCount",
        "type": "uint16"
      }
    ],
    "name": "VoterAdded",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "voter",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint16",
        "name": "activeVoterCount",
        "type": "uint16"
      }
    ],
    "name": "VoterRemoved",
    "type": "event"
  },
  {
    "inputs": [],
    "name": "REASON_APPROVED",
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
    "name": "REASON_REJECTED",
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
    "name": "acceptAdmin",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "activeVoterCount",
    "outputs": [
      {
        "internalType": "uint16",
        "name": "",
        "type": "uint16"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "voter",
        "type": "address"
      }
    ],
    "name": "addVoter",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "admin",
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
        "name": "jobId",
        "type": "uint256"
      },
      {
        "internalType": "bytes",
        "name": "",
        "type": "bytes"
      }
    ],
    "name": "check",
    "outputs": [
      {
        "internalType": "uint8",
        "name": "verdict",
        "type": "uint8"
      },
      {
        "internalType": "bytes32",
        "name": "reason",
        "type": "bytes32"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "commerce",
    "outputs": [
      {
        "internalType": "contract IACP",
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
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "name": "dispute",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "name": "disputeQuorumSnapshot",
    "outputs": [
      {
        "internalType": "uint16",
        "name": "",
        "type": "uint16"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "disputeWindow",
    "outputs": [
      {
        "internalType": "uint64",
        "name": "",
        "type": "uint64"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "name": "disputed",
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
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "voter",
        "type": "address"
      }
    ],
    "name": "hasVoted",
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
    "inputs": [
      {
        "internalType": "address",
        "name": "voter",
        "type": "address"
      }
    ],
    "name": "isVoter",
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
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "internalType": "bytes32",
        "name": "deliverable",
        "type": "bytes32"
      },
      {
        "internalType": "bytes",
        "name": "optParams",
        "type": "bytes"
      }
    ],
    "name": "onSubmitted",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "pendingAdmin",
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
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "name": "rejectVotes",
    "outputs": [
      {
        "internalType": "uint16",
        "name": "",
        "type": "uint16"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "voter",
        "type": "address"
      }
    ],
    "name": "removeVoter",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "router",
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
        "internalType": "uint16",
        "name": "newQuorum",
        "type": "uint16"
      }
    ],
    "name": "setQuorum",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "name": "submittedAt",
    "outputs": [
      {
        "internalType": "uint64",
        "name": "",
        "type": "uint64"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "newAdmin",
        "type": "address"
      }
    ],
    "name": "transferAdmin",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "voteQuorum",
    "outputs": [
      {
        "internalType": "uint16",
        "name": "",
        "type": "uint16"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "name": "voteReject",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  }
];

// src/erc8183/policy.ts
var TIGHT_WINDOW_BLOCKS = 10n;
var FALLBACK_WINDOW_BLOCKS = 1000n;
var PolicyClient = class extends ContractBase {
  constructor(client, contractAddress, walletProvider, opts) {
    super({
      client,
      address: (0, import_viem29.getAddress)(contractAddress),
      abi: optimisticPolicyAbi,
      walletProvider: walletProvider ?? null,
      paymaster: opts?.paymaster ?? null,
      receiptTimeout: opts?.receiptTimeout ?? null
    });
  }
  // ----------------------------------------------------------------- writes
  /** Client raises a dispute. MUST be within dispute window. */
  async dispute(jobId) {
    return this.executeIntent({
      name: ERC8183_DISPUTE,
      kwargs: { jobId },
      call: {
        address: this.address,
        abi: this.abi,
        functionName: "dispute",
        args: [jobId]
      },
      description: "dispute job"
    });
  }
  /** Whitelisted voter casts a reject vote (one per voter per job). */
  async voteReject(jobId) {
    return this.executeIntent({
      name: ERC8183_VOTE_REJECT,
      kwargs: { jobId },
      call: {
        address: this.address,
        abi: this.abi,
        functionName: "voteReject",
        args: [jobId]
      },
      description: "vote reject"
    });
  }
  // --------------------------------------------------------- admin writes
  /**
   * Owner-only admin op. Deliberately NOT run through the intent seam
   * (`executeIntent`) — always self-pays via `sendTx`.
   */
  async addVoter(voter) {
    return this.sendTx({
      functionName: "addVoter",
      args: [(0, import_viem29.getAddress)(voter)]
    });
  }
  /** Owner-only admin op. Deliberately NOT run through the intent seam. */
  async removeVoter(voter) {
    return this.sendTx({
      functionName: "removeVoter",
      args: [(0, import_viem29.getAddress)(voter)]
    });
  }
  /** Owner-only admin op. Deliberately NOT run through the intent seam. */
  async setQuorum(newQuorum) {
    return this.sendTx({
      functionName: "setQuorum",
      args: [newQuorum]
    });
  }
  // ------------------------------------------------------------------ views
  /** Simulate the verdict the Router would see right now. */
  async check(jobId, evidence = "0x") {
    const [verdict, reason] = await this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: optimisticPolicyAbi,
        functionName: "check",
        args: [jobId, evidence]
      })
    );
    return [verdict, reason];
  }
  async submittedAt(jobId) {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: optimisticPolicyAbi,
        functionName: "submittedAt",
        args: [jobId]
      })
    );
  }
  async disputed(jobId) {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: optimisticPolicyAbi,
        functionName: "disputed",
        args: [jobId]
      })
    );
  }
  async rejectVotes(jobId) {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: optimisticPolicyAbi,
        functionName: "rejectVotes",
        args: [jobId]
      })
    );
  }
  async hasVoted(jobId, voter) {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: optimisticPolicyAbi,
        functionName: "hasVoted",
        args: [jobId, (0, import_viem29.getAddress)(voter)]
      })
    );
  }
  async isVoter(voter) {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: optimisticPolicyAbi,
        functionName: "isVoter",
        args: [(0, import_viem29.getAddress)(voter)]
      })
    );
  }
  async disputeWindow() {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: optimisticPolicyAbi,
        functionName: "disputeWindow"
      })
    );
  }
  async voteQuorum() {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: optimisticPolicyAbi,
        functionName: "voteQuorum"
      })
    );
  }
  /**
   * `voteQuorum` value snapshotted at `dispute()` time. Returns `0` if the
   * job has never been disputed. After `dispute`, the snapshot is the
   * threshold `check` will use, even if an admin later calls `setQuorum` —
   * protects pending disputes from retroactive admin adjustments.
   */
  async disputeQuorumSnapshot(jobId) {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: optimisticPolicyAbi,
        functionName: "disputeQuorumSnapshot",
        args: [jobId]
      })
    );
  }
  async activeVoterCount() {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: optimisticPolicyAbi,
        functionName: "activeVoterCount"
      })
    );
  }
  async admin() {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: optimisticPolicyAbi,
        functionName: "admin"
      })
    );
  }
  async commerce() {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: optimisticPolicyAbi,
        functionName: "commerce"
      })
    );
  }
  async router() {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: optimisticPolicyAbi,
        functionName: "router"
      })
    );
  }
  /**
   * Return the `deliverable_url` for a submitted job.
   *
   * Reads the `JobInitialised` event emitted by `onSubmitted` and parses
   * `optParams` (JSON bytes) to extract `deliverable_url`. Returns it only
   * when it is a non-empty string; `null` when the event is not found
   * (unless `requireLog`) or carries no usable `deliverable_url`, which is
   * up to the provider. A failed log query is not proof of absence: it
   * throws {@link RpcRangeLimitError} for a rate/range limit (`-32005`) and
   * {@link NetworkError} otherwise, both retryable.
   *
   * Prefer calling the ERC8183 facade's `getDeliverableUrl`, which
   * auto-resolves `hintBlock` from the job's `submittedAt`. If called
   * directly without `hintBlock`, a 1000-block fallback window is used.
   */
  async getDeliverableUrl(jobId, opts) {
    let currentBlock = null;
    try {
      currentBlock = await this.client.getBlockNumber();
    } catch {
      currentBlock = null;
    }
    let fromBlock;
    let toBlock;
    if (opts?.hintBlock !== void 0) {
      const hint = opts.hintBlock;
      fromBlock = hint > TIGHT_WINDOW_BLOCKS ? hint - TIGHT_WINDOW_BLOCKS : 0n;
      toBlock = hint + TIGHT_WINDOW_BLOCKS;
    } else if (currentBlock !== null) {
      fromBlock = currentBlock > FALLBACK_WINDOW_BLOCKS ? currentBlock - FALLBACK_WINDOW_BLOCKS : 0n;
      toBlock = "latest";
    } else {
      throw new RpcRangeLimitError(
        "Cannot bound deliverable query without a block height"
      );
    }
    let logs;
    try {
      logs = await this.readEvents({
        eventName: "JobInitialised",
        fromBlock,
        toBlock,
        args: { jobId }
      });
    } catch (error) {
      const message = describeError(error);
      if (message.includes("-32005") || message.toLowerCase().includes("limit exceeded")) {
        throw new RpcRangeLimitError(
          `JobInitialised scan for job ${jobId} hit the RPC range/rate limit; retry later`
        );
      }
      throw Object.assign(
        new NetworkError(
          `JobInitialised scan for job ${jobId} failed; retry later`
        ),
        { cause: error }
      );
    }
    if (logs.length === 0) {
      if (opts?.requireLog) {
        throw new NetworkError(
          `no JobInitialised log for submitted job ${jobId} in blocks ${fromBlock}..${toBlock}: the RPC returned an incomplete result; retry later`
        );
      }
      return null;
    }
    const raw = logs[0]?.args.optParams;
    if (!raw || raw === "0x") {
      return null;
    }
    let params;
    try {
      params = JSON.parse((0, import_viem29.hexToString)(raw));
    } catch (error) {
      console.warn(
        `[PolicyClient] getDeliverableUrl(${jobId}) parse failed: ${describeError(error)}`
      );
      return null;
    }
    const url = params !== null && typeof params === "object" ? params.deliverable_url : void 0;
    return typeof url === "string" && url.length > 0 ? url : null;
  }
};

// src/erc8183/quoteVerify.ts
var import_viem32 = require("viem");

// src/erc8183/negotiation.ts
var import_viem31 = require("viem");

// src/erc8183/schema.ts
var import_viem30 = require("viem");

// src/erc8183/negotiation.ts
function sanitizeForClaim(s) {
  if (typeof s !== "string") {
    return String(s);
  }
  let result = s.replaceAll("[", "(").replaceAll("]", ")");
  let out = "";
  for (const ch of result) {
    const code = ch.codePointAt(0) ?? 0;
    if (code >= 32 || ch === "	" || ch === "\n") {
      out += ch;
    }
  }
  result = out;
  return result;
}
function buildDescriptionContent(negotiationResult, chainId, verifyingContract) {
  const response = negotiationResult.response ?? {};
  const request = negotiationResult.request ?? {};
  if (!response.accepted) {
    throw new Error("Cannot build description from a rejected negotiation");
  }
  const responseTerms = response.terms ?? {};
  const price = responseTerms.price || "";
  const currency = responseTerms.currency || "";
  if (!price) {
    throw new Error("Negotiation response missing price");
  }
  if (!currency) {
    throw new Error("Negotiation response missing currency");
  }
  const terms = {
    deliverables: sanitizeForClaim(
      responseTerms.deliverables ?? ""
    ),
    quality_standards: sanitizeForClaim(
      responseTerms.quality_standards ?? ""
    )
  };
  const successCriteria = responseTerms.success_criteria;
  if (successCriteria && successCriteria.length > 0) {
    terms.success_criteria = successCriteria.map((c) => sanitizeForClaim(c));
  }
  const negotiatedAt = negotiationResult.negotiated_at || response.negotiated_at || Math.floor(Date.now() / 1e3);
  const quoteExpiresAt2 = negotiationResult.quote_expires_at || response.quote_expires_at;
  const content = {
    version: 1,
    negotiated_at: negotiatedAt,
    task: sanitizeForClaim(
      request.task_description ?? ""
    ),
    terms,
    price,
    currency
  };
  if (quoteExpiresAt2 !== void 0 && quoteExpiresAt2 !== null) {
    content.quote_expires_at = quoteExpiresAt2;
  }
  if (chainId !== void 0 && chainId !== null) {
    content.chain_id = chainId;
  }
  if (verifyingContract !== void 0 && verifyingContract !== null) {
    content.verifying_contract = (0, import_viem31.getAddress)(verifyingContract);
  }
  return content;
}

// src/erc8183/quoteVerify.ts
var ERC1271_MAGIC_VALUE = "0x1626ba7e";
var ERC1271_ABI = (0, import_viem32.parseAbi)([
  "function isValidSignature(bytes32 hash, bytes signature) view returns (bytes4)"
]);
var HASH_HEX = /^0x[0-9a-fA-F]{64}$/;
var SIGNATURE_HEX = /^0x(?:[0-9a-fA-F]{2})+$/;
function signedContent(envelope) {
  if (envelope.response !== null && typeof envelope.response === "object" && !Array.isArray(envelope.response)) {
    return buildDescriptionContent(
      envelope,
      envelope.chain_id ?? null,
      envelope.verifying_contract ?? null
    );
  }
  return Object.fromEntries(
    Object.entries(envelope).filter(
      ([key]) => key !== "negotiation_hash" && key !== "provider_sig"
    )
  );
}
function quoteExpiresAt(envelope) {
  if (envelope.response !== null && typeof envelope.response === "object" && !Array.isArray(envelope.response)) {
    return envelope.quote_expires_at || envelope.response.quote_expires_at;
  }
  return envelope.quote_expires_at;
}
function quoteContentError(envelope) {
  try {
    const object = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
    if ("request" in envelope && !object(envelope.request))
      return "invalid quote content";
    if ("response" in envelope && (!object(envelope.response) || !object(envelope.response.terms)))
      return "invalid quote content";
    if (keccakOfText(canonicalJson(signedContent(envelope))).toLowerCase() !== String(envelope.negotiation_hash).toLowerCase())
      return "negotiation_hash mismatch";
    if (typeof envelope.provider_sig !== "string" || !SIGNATURE_HEX.test(envelope.provider_sig))
      return "missing or invalid provider_sig";
  } catch {
    return "invalid quote content";
  }
  return null;
}
async function verifyQuoteSignature(opts) {
  const negotiationHash = opts.envelope.negotiation_hash;
  const providerSig = opts.envelope.provider_sig;
  if (typeof negotiationHash !== "string" || !HASH_HEX.test(negotiationHash)) {
    return { valid: false, reason: "missing or invalid negotiation_hash" };
  }
  if (typeof providerSig !== "string" || !SIGNATURE_HEX.test(providerSig)) {
    return { valid: false, reason: "missing or invalid provider_sig" };
  }
  const signedVerifyingContract = opts.envelope.verifying_contract;
  let checker;
  if (signedVerifyingContract !== void 0 && signedVerifyingContract !== null) {
    if (typeof signedVerifyingContract !== "string") {
      return { valid: false, reason: "invalid verifying_contract" };
    }
    try {
      checker = (0, import_viem32.getAddress)(signedVerifyingContract);
    } catch {
      return { valid: false, reason: "invalid verifying_contract" };
    }
  }
  if (opts.expectedVerifyingContract) {
    if (!checker) {
      return {
        valid: false,
        reason: "quote is not bound to a verifying_contract"
      };
    }
    if (checker !== (0, import_viem32.getAddress)(opts.expectedVerifyingContract)) {
      return { valid: false, reason: "verifying_contract mismatch" };
    }
  }
  const signedChainId = opts.envelope.chain_id;
  if (signedChainId !== void 0 && signedChainId !== null) {
    if (typeof signedChainId !== "number" || !Number.isSafeInteger(signedChainId) || signedChainId <= 0) {
      return { valid: false, reason: "invalid chain_id" };
    }
    if (await opts.publicClient.getChainId() !== signedChainId) {
      return { valid: false, reason: "chain_id mismatch" };
    }
  }
  const contentError = quoteContentError(opts.envelope);
  if (contentError) return { valid: false, reason: contentError };
  const content = signedContent(opts.envelope);
  const expiry = quoteExpiresAt(opts.envelope);
  if (expiry !== void 0 && expiry !== null) {
    if (typeof expiry !== "number" || !Number.isSafeInteger(expiry)) {
      return { valid: false, reason: "invalid quote_expires_at" };
    }
    const verificationBlock = opts.blockNumber === void 0 ? await opts.publicClient.getBlock() : await opts.publicClient.getBlock({ blockNumber: opts.blockNumber });
    if (BigInt(expiry) <= verificationBlock.timestamp) {
      return { valid: false, reason: "quote has expired" };
    }
  }
  const provider = (0, import_viem32.getAddress)(opts.provider);
  try {
    const recovered = await (0, import_viem32.recoverMessageAddress)({
      message: negotiationHash,
      signature: providerSig
    });
    if (recovered === provider) {
      return {
        valid: true,
        method: "eip191",
        signer: recovered,
        signedContent: content
      };
    }
  } catch {
  }
  const block = opts.blockNumber === void 0 ? {} : { blockNumber: opts.blockNumber };
  const bytecode = await opts.publicClient.getBytecode({
    address: provider,
    ...block
  });
  if (!bytecode || bytecode === "0x") {
    return { valid: false, reason: "provider signature is not valid" };
  }
  let result;
  try {
    result = await opts.publicClient.readContract({
      address: provider,
      abi: ERC1271_ABI,
      functionName: "isValidSignature",
      args: [(0, import_viem32.hashMessage)(negotiationHash), providerSig],
      ...checker ? { account: checker } : {},
      ...block
    });
  } catch (error) {
    const rejection = error instanceof import_viem32.BaseError ? error.walk(
      (cause) => cause instanceof import_viem32.ContractFunctionRevertedError || cause instanceof import_viem32.ContractFunctionZeroDataError
    ) : error;
    if (rejection instanceof import_viem32.ContractFunctionRevertedError || rejection instanceof import_viem32.ContractFunctionZeroDataError) {
      return { valid: false, reason: "ERC-1271 account rejected provider_sig" };
    }
    throw error;
  }
  if (String(result).toLowerCase() !== ERC1271_MAGIC_VALUE) {
    return { valid: false, reason: "ERC-1271 account rejected provider_sig" };
  }
  return {
    valid: true,
    method: "erc1271",
    signer: provider,
    signedContent: content
  };
}

// src/erc8183/router.ts
var import_viem33 = require("viem");

// src/abis/evaluatorRouter.ts
var evaluatorRouterAbi = [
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
    "inputs": [],
    "name": "EnforcedPause",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ExpectedPause",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "FailedCall",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "HasInflightJobs",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "InvalidInitialization",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "JobNotOpen",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotCommerce",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotDecided",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotExpired",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotInitializing",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotJobClient",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotPaused",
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
    "name": "PolicyAlreadySet",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "PolicyNotSet",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "PolicyNotWhitelisted",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ReentrancyGuardReentrantCall",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "RouterNotEvaluator",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "RouterNotHook",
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
    "inputs": [
      {
        "internalType": "uint8",
        "name": "verdict",
        "type": "uint8"
      }
    ],
    "name": "UnknownVerdict",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ZeroAddress",
    "type": "error"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "oldCommerce",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "newCommerce",
        "type": "address"
      }
    ],
    "name": "CommerceSet",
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
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "enum IACP.JobStatus",
        "name": "status",
        "type": "uint8"
      }
    ],
    "name": "JobFinalised",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "policy",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "client",
        "type": "address"
      }
    ],
    "name": "JobRegistered",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "policy",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "uint8",
        "name": "verdict",
        "type": "uint8"
      },
      {
        "indexed": false,
        "internalType": "bytes32",
        "name": "reason",
        "type": "bytes32"
      }
    ],
    "name": "JobSettled",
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
    "name": "OwnershipTransferStarted",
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
        "indexed": false,
        "internalType": "address",
        "name": "account",
        "type": "address"
      }
    ],
    "name": "Paused",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "policy",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "bool",
        "name": "status",
        "type": "bool"
      }
    ],
    "name": "PolicyWhitelisted",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": false,
        "internalType": "address",
        "name": "account",
        "type": "address"
      }
    ],
    "name": "Unpaused",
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
    "inputs": [],
    "name": "acceptOwnership",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "internalType": "bytes4",
        "name": "selector",
        "type": "bytes4"
      },
      {
        "internalType": "bytes",
        "name": "data",
        "type": "bytes"
      }
    ],
    "name": "afterAction",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "internalType": "bytes4",
        "name": "selector",
        "type": "bytes4"
      },
      {
        "internalType": "bytes",
        "name": "",
        "type": "bytes"
      }
    ],
    "name": "beforeAction",
    "outputs": [],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "commerce",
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
    "name": "inflightJobCount",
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
    "inputs": [
      {
        "internalType": "address",
        "name": "commerce_",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "owner_",
        "type": "address"
      }
    ],
    "name": "initialize",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "name": "jobPolicy",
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
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "name": "markExpired",
    "outputs": [],
    "stateMutability": "nonpayable",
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
    "inputs": [],
    "name": "pause",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "paused",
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
    "name": "pendingOwner",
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
        "internalType": "address",
        "name": "policy",
        "type": "address"
      }
    ],
    "name": "policyWhitelist",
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
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "policy",
        "type": "address"
      }
    ],
    "name": "registerJob",
    "outputs": [],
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
        "name": "newCommerce",
        "type": "address"
      }
    ],
    "name": "setCommerce",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "policy",
        "type": "address"
      },
      {
        "internalType": "bool",
        "name": "status",
        "type": "bool"
      }
    ],
    "name": "setPolicyWhitelist",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "internalType": "bytes",
        "name": "evidence",
        "type": "bytes"
      }
    ],
    "name": "settle",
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
    "stateMutability": "pure",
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
    "inputs": [],
    "name": "unpause",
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

// src/erc8183/router.ts
var RouterClient = class extends ContractBase {
  constructor(client, contractAddress, walletProvider, opts) {
    super({
      client,
      address: (0, import_viem33.getAddress)(contractAddress),
      abi: evaluatorRouterAbi,
      walletProvider: walletProvider ?? null,
      paymaster: opts?.paymaster ?? null,
      receiptTimeout: opts?.receiptTimeout ?? null
    });
  }
  // ----------------------------------------------------------------- writes
  /** Bind `policy` to `jobId`. Client-only, Open-only, single-shot. */
  async registerJob(jobId, policy) {
    return this.executeIntent({
      name: ERC8183_REGISTER_JOB,
      kwargs: { jobId, policy },
      call: {
        address: this.address,
        abi: this.abi,
        functionName: "registerJob",
        args: [jobId, (0, import_viem33.getAddress)(policy)]
      },
      description: "register job"
    });
  }
  /** Permissionless: pull the policy verdict and apply it to the kernel. */
  async settle(jobId, evidence = "0x") {
    return this.executeIntent({
      name: ERC8183_SETTLE,
      kwargs: { jobId, evidence },
      call: {
        address: this.address,
        abi: this.abi,
        functionName: "settle",
        args: [jobId, evidence]
      },
      description: "settle job"
    });
  }
  /**
   * Permissionless: reconcile the in-flight counter for a job that exited
   * via `claimRefund` (which has no hook). Reverts `NotExpired` if the job
   * is still live, `WrongStatus` if it never reached an expirable state.
   */
  async markExpired(jobId) {
    return this.executeIntent({
      name: ERC8183_MARK_EXPIRED,
      kwargs: { jobId },
      call: {
        address: this.address,
        abi: this.abi,
        functionName: "markExpired",
        args: [jobId]
      },
      description: "mark expired"
    });
  }
  // ------------------------------------------------------------------ views
  async commerce() {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: evaluatorRouterAbi,
        functionName: "commerce"
      })
    );
  }
  /** Number of jobs registered but not yet finalised. */
  async inflightJobCount() {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: evaluatorRouterAbi,
        functionName: "inflightJobCount"
      })
    );
  }
  async jobPolicy(jobId) {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: evaluatorRouterAbi,
        functionName: "jobPolicy",
        args: [jobId]
      })
    );
  }
  async policyWhitelist(policy) {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: evaluatorRouterAbi,
        functionName: "policyWhitelist",
        args: [(0, import_viem33.getAddress)(policy)]
      })
    );
  }
  async paused() {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: evaluatorRouterAbi,
        functionName: "paused"
      })
    );
  }
  // ------------------------------------------------------------ event helpers
  async getJobRegisteredEvents(fromBlock, toBlock = "latest", client) {
    const logs = await this.readEvents({
      eventName: "JobRegistered",
      fromBlock,
      toBlock,
      args: client ? { client: (0, import_viem33.getAddress)(client) } : void 0
    });
    return logs.map((log) => ({
      jobId: log.args.jobId,
      policy: log.args.policy,
      client: log.args.client,
      blockNumber: log.blockNumber,
      transactionHash: log.transactionHash
    }));
  }
  async getJobSettledEvents(fromBlock, toBlock = "latest", verdict) {
    const logs = await this.readEvents({
      eventName: "JobSettled",
      fromBlock,
      toBlock,
      args: verdict !== void 0 ? { verdict } : void 0
    });
    return logs.map((log) => ({
      jobId: log.args.jobId,
      verdict: Number(log.args.verdict),
      reason: log.args.reason,
      blockNumber: log.blockNumber,
      transactionHash: log.transactionHash
    }));
  }
  /**
   * `JobFinalised(jobId, status)` — emitted whenever the in-flight counter
   * is decremented (kernel `afterAction` for complete/reject, or
   * `markExpired`). Useful for off-chain reconciliation.
   */
  async getJobFinalisedEvents(fromBlock, toBlock = "latest", status) {
    const logs = await this.readEvents({
      eventName: "JobFinalised",
      fromBlock,
      toBlock,
      args: status !== void 0 ? { status } : void 0
    });
    return logs.map((log) => ({
      jobId: log.args.jobId,
      status: Number(log.args.status),
      blockNumber: log.blockNumber,
      transactionHash: log.transactionHash
    }));
  }
};

// src/erc8183/client.ts
var ERC8183_PAYMASTER_CHAIN_IDS = /* @__PURE__ */ new Set([97]);
var REQUIRED_NETWORK_FIELDS = [
  ["commerce_contract", "commerceContract"],
  ["router_contract", "routerContract"],
  ["policy_contract", "policyContract"]
];
var ERC8183Client = class _ERC8183Client {
  commerce;
  router;
  policy;
  address;
  network;
  client;
  walletProvider;
  debug;
  // Cached token state (populated lazily and keyed by checksum address).
  paymentTokenAddress = null;
  erc20Clients = /* @__PURE__ */ new Map();
  tokenDecimalsCache = /* @__PURE__ */ new Map();
  tokenSymbolsCache = /* @__PURE__ */ new Map();
  tokenMetadataCache = /* @__PURE__ */ new Map();
  constructor(opts) {
    this.client = opts.client;
    this.network = opts.network;
    this.walletProvider = opts.walletProvider;
    this.debug = opts.debug;
    this.commerce = opts.commerce;
    this.router = opts.router;
    this.policy = opts.policy;
    this.address = opts.walletProvider?.address ?? null;
  }
  /**
   * Create an `ERC8183Client`.
   *
   * A string `network` resolves through the ERC-8183 env overlay
   * (`ERC8183_*_ADDRESS` overrides apply — how a QA/staging stack is
   * targeted); a concrete `NetworkConfig` is used as-is.
   *
   * Connects to the network's RPC and asserts its `chain_id` matches the
   * resolved network config (defense-in-depth against a misconfigured or
   * maliciously redirected RPC URL) before returning.
   *
   * @throws {Error} if the network is missing any of the three ERC-8183
   *   contract addresses, the RPC is unreachable, or the RPC's chain_id
   *   does not match the expected network.
   */
  static async create(opts = {}) {
    const walletProvider = opts.walletProvider ?? null;
    const network = opts.network ?? "bsc-testnet";
    const debug = opts.debug ?? false;
    const nc = resolveErc8183Network(network);
    for (const [fieldName, key] of REQUIRED_NETWORK_FIELDS) {
      if (!nc[key]) {
        throw new Error(
          `network '${nc.name}' is missing ${fieldName}; pass a NetworkConfig with all three ERC-8183 addresses set.`
        );
      }
    }
    const client = createPublicClientFor(nc.rpcUrl);
    let actualChainId;
    try {
      actualChainId = await client.getChainId();
    } catch (error) {
      throw new Error(
        `Failed to connect to RPC: ${nc.rpcUrl} (${describeError(error)})`,
        { cause: error }
      );
    }
    if (actualChainId !== nc.chainId) {
      throw new Error(
        `RPC chain_id mismatch for network '${nc.name}': expected ${nc.chainId}, got ${actualChainId}. The RPC at ${nc.rpcUrl} is serving a different chain.`
      );
    }
    const paymaster = _ERC8183Client.buildPaymaster(nc, debug);
    const commerce = new CommerceClient(
      client,
      nc.commerceContract,
      walletProvider,
      { paymaster }
    );
    const router = new RouterClient(client, nc.routerContract, walletProvider, {
      paymaster
    });
    const policy = new PolicyClient(client, nc.policyContract, walletProvider, {
      paymaster
    });
    return new _ERC8183Client({
      client,
      network: nc,
      walletProvider,
      debug,
      commerce,
      router,
      policy
    });
  }
  /**
   * Return a `Paymaster` for ERC-8183 writes, or `null` to self-pay.
   *
   * Built only when the network enables a paymaster AND its chain is one
   * MegaFuel sponsors ERC-8183 on ({@link ERC8183_PAYMASTER_CHAIN_IDS}). On
   * every other network — notably bsc-mainnet — this returns `null` so
   * writes self-pay without ever probing `isSponsorable`.
   *
   * Note: the ERC-20 `approve` inside {@link fund} runs through the ERC-20
   * client's own self-pay path and is not sponsored here.
   */
  static buildPaymaster(nc, debug) {
    if (nc.usePaymaster && nc.paymasterUrl && ERC8183_PAYMASTER_CHAIN_IDS.has(nc.chainId)) {
      return new Paymaster(nc.paymasterUrl, debug);
    }
    return null;
  }
  // ------------------------------------------------------------ token cache
  /** Payment token address (cached forever). Fetched from `commerce.paymentToken`. */
  async paymentToken() {
    if (this.paymentTokenAddress === null) {
      this.paymentTokenAddress = (0, import_viem34.getAddress)(await this.commerce.paymentToken());
    }
    return this.paymentTokenAddress;
  }
  resolveTokenAddress(token) {
    if (typeof token !== "string") {
      throw new TypeError("token must be a canonical AssetId or address");
    }
    if ((0, import_viem34.isAddress)(token)) {
      return (0, import_viem34.getAddress)(token);
    }
    return getAsset(this.network.chainId, parseAssetId(token)).address;
  }
  resolveJobCreationToken(token) {
    const address = this.resolveTokenAddress(token);
    try {
      listAssets(this.network.chainId);
    } catch {
      return address;
    }
    return getAssetByAddress(this.network.chainId, address).address;
  }
  async erc20Client(token) {
    const address = token === void 0 ? await this.paymentToken() : this.resolveTokenAddress(token);
    let erc20 = this.erc20Clients.get(address);
    if (!erc20) {
      erc20 = new MinimalERC20Client(this.client, address, this.walletProvider);
      this.erc20Clients.set(address, erc20);
    }
    return erc20;
  }
  async tokenMetadata(token) {
    const address = this.resolveTokenAddress(token);
    let metadata = this.tokenMetadataCache.get(address);
    if (!metadata) {
      metadata = Object.freeze({
        address,
        decimals: await this.tokenDecimals(address),
        symbol: await this.tokenSymbol(address)
      });
      this.tokenMetadataCache.set(address, metadata);
    }
    return metadata;
  }
  async tokenDecimals(token) {
    const address = token === void 0 ? await this.paymentToken() : this.resolveTokenAddress(token);
    let decimals = this.tokenDecimalsCache.get(address);
    if (decimals === void 0) {
      decimals = await (await this.erc20Client(address)).decimals();
      this.tokenDecimalsCache.set(address, decimals);
    }
    return decimals;
  }
  async tokenSymbol(token) {
    const address = token === void 0 ? await this.paymentToken() : this.resolveTokenAddress(token);
    let symbol = this.tokenSymbolsCache.get(address);
    if (symbol === void 0) {
      symbol = await (await this.erc20Client(address)).symbol();
      this.tokenSymbolsCache.set(address, symbol);
    }
    return symbol;
  }
  async tokenBalanceFor(token, address) {
    return (await this.erc20Client(token)).balanceOf(
      address ?? this.address ?? ""
    );
  }
  async tokenAllowanceFor(token, owner, spender) {
    return (await this.erc20Client(token)).allowance(owner, spender);
  }
  async approveToken(token, spender, amount) {
    return (await this.erc20Client(token)).approve(spender, amount);
  }
  async tokenBalance(address) {
    return this.tokenBalanceFor(await this.paymentToken(), address);
  }
  async tokenAllowance(owner, spender) {
    return this.tokenAllowanceFor(await this.paymentToken(), owner, spender);
  }
  /** Send `approve(spender, amount)` on the payment token. */
  async approvePaymentToken(spender, amount) {
    return this.approveToken(await this.paymentToken(), spender, amount);
  }
  /**
   * Verify a provider quote before creating or funding a job.
   *
   * Explicit asset selection binds request, response and expected token. The
   * compatibility path without `expectedCurrency` still checks the Commerce
   * default token. Signature, chain and Commerce bindings remain mandatory.
   */
  async verifyNegotiationQuote(envelope, opts) {
    const response = envelope.response;
    if (response === null || typeof response !== "object" || Array.isArray(response)) {
      return { valid: false, reason: "quote response is missing" };
    }
    const responseRecord = response;
    if (responseRecord.accepted !== true) {
      return { valid: false, reason: "quote is not accepted" };
    }
    const terms = responseRecord.terms;
    if (terms === null || typeof terms !== "object" || Array.isArray(terms)) {
      return { valid: false, reason: "quote terms are missing" };
    }
    const termsRecord = terms;
    const price = termsRecord.price;
    if (typeof price !== "string" || !/^(0|[1-9][0-9]*)$/.test(price)) {
      return {
        valid: false,
        reason: "quote price must be a non-negative integer"
      };
    }
    let expectedAddress;
    let responseCurrency;
    try {
      expectedAddress = opts.expectedCurrency === void 0 ? await this.paymentToken() : this.resolveTokenAddress(opts.expectedCurrency);
      if (typeof termsRecord.currency !== "string") throw new Error();
      responseCurrency = (0, import_viem34.getAddress)(termsRecord.currency);
    } catch {
      return { valid: false, reason: "quote currency is invalid" };
    }
    if (responseCurrency !== expectedAddress) {
      return {
        valid: false,
        reason: opts.expectedCurrency === void 0 ? "quote currency does not match payment token" : "quote response currency mismatch"
      };
    }
    const request = envelope.request;
    const requestTerms = request !== null && typeof request === "object" && !Array.isArray(request) ? request.terms : void 0;
    const requestCurrency = requestTerms !== null && typeof requestTerms === "object" && !Array.isArray(requestTerms) ? requestTerms.currency : void 0;
    if (opts.expectedCurrency !== void 0 && requestCurrency === void 0) {
      return { valid: false, reason: "quote request currency is missing" };
    }
    if (requestCurrency !== void 0) {
      try {
        if (typeof requestCurrency !== "string" || this.resolveTokenAddress(requestCurrency) !== expectedAddress) {
          return { valid: false, reason: "quote request currency mismatch" };
        }
      } catch {
        return { valid: false, reason: "quote request currency is invalid" };
      }
    }
    if (envelope.chain_id !== this.network.chainId) {
      return { valid: false, reason: "quote chain_id mismatch" };
    }
    return verifyQuoteSignature({
      envelope,
      provider: (0, import_viem34.getAddress)(opts.expectedProvider),
      publicClient: this.client,
      expectedVerifyingContract: this.commerce.address,
      blockNumber: opts.blockNumber
    });
  }
  // ----------------------------------------------------------------- writes
  /**
   * Create a job with the Router set as evaluator + hook.
   *
   * Parameters mirror `AgenticCommerceUpgradeable.createJob` except
   * `evaluator` / `hook` default to the Router address (the v1 deployment
   * pattern).
   *
   * Pre-flights `expiredAt` against the bound policy's `disputeWindow` to
   * catch the foot-gun where the SDK lets you fund a job that `submit()`
   * will always revert with `SubmissionTooLate()` — see
   * https://github.com/bnb-chain/bnbagent-sdk/issues/41 for details.
   *
   * Pass `skipExpiryCheck: true` to bypass the validation (e.g. for tests
   * that intentionally exercise the revert path).
   */
  async createJob(opts) {
    const {
      provider = ZERO_ADDRESS3,
      expiredAt,
      description = "",
      hook,
      skipExpiryCheck = false
    } = opts;
    await this.validateExpiry(expiredAt, skipExpiryCheck);
    return this.commerce.createJob({
      provider,
      evaluator: this.router.address,
      expiredAt,
      description,
      hook: hook ?? this.router.address
    });
  }
  /** Create a routed job bound to a canonical asset or catalog address. */
  async createJobWithToken(opts) {
    const {
      asset,
      provider = ZERO_ADDRESS3,
      expiredAt,
      description = "",
      hook,
      skipExpiryCheck = false
    } = opts;
    const token = this.resolveJobCreationToken(asset);
    await this.validateExpiry(expiredAt, skipExpiryCheck);
    return this.commerce.createJobWithToken({
      provider,
      evaluator: this.router.address,
      expiredAt,
      description,
      hook: hook ?? this.router.address,
      token
    });
  }
  async validateExpiry(expiredAt, skipExpiryCheck) {
    if (skipExpiryCheck) return;
    let disputeWindow = null;
    try {
      disputeWindow = await this.policy.disputeWindow();
    } catch (error) {
      console.warn(
        `[ERC8183Client] dispute_window pre-flight failed; create_job proceeding without expiry check: ${describeError(error)}`
      );
    }
    if (disputeWindow !== null) {
      const now = BigInt(Math.floor(Date.now() / 1e3));
      if (expiredAt - now <= disputeWindow) {
        const days = (Number(disputeWindow) / 86400).toFixed(1);
        throw new Error(
          `expired_at (${expiredAt}) is too close to now (${now}). OptimisticPolicy on this network has dispute_window=${disputeWindow}s (${days}d), so the submit deadline (expired_at - dispute_window = ${expiredAt - disputeWindow}) is already in the past or within seconds. provider.submit() would revert with SubmissionTooLate(). Set expired_at >= now + dispute_window + a buffer (e.g. now + ${disputeWindow + 86400n}). Pass skipExpiryCheck=true to bypass this guard.`
        );
      }
    }
  }
  /** Bind the configured policy (or an override) to a job on the Router. */
  async registerJob(jobId, policy) {
    return this.router.registerJob(jobId, policy ?? this.policy.address);
  }
  async setProvider(jobId, provider) {
    return this.commerce.setProvider(jobId, provider);
  }
  async setBudget(jobId, amount) {
    return this.commerce.setBudget(jobId, amount);
  }
  /**
   * Fund a job using its authoritative on-chain payment token.
   *
   * The job token is read before any allowance or approval action. When
   * `expectedToken` is provided, a mismatch raises
   * {@link JobPaymentTokenMismatchError} before funds can move. Missing
   * allowance is approved for exactly `amount` by default; `approveFloor`
   * remains an explicit legacy opt-in.
   *
   * A self-broadcasting backend that owns the allowance lifecycle sets
   * `walletProvider.fundBundlesApproval` to the literal `true` to skip the
   * SDK-side allowance management entirely. The backend may bundle approval
   * or require a trusted admin to pre-provision it.
   */
  async fund(jobId, amount, opts) {
    if (typeof amount !== "bigint") {
      throw new TypeError("amount must be a bigint");
    }
    if (amount < 0n) {
      throw new Error("amount must be >= 0");
    }
    if (opts?.approveFloor !== void 0 && typeof opts.approveFloor !== "bigint") {
      throw new TypeError("approve_floor must be a bigint");
    }
    if (opts?.approveFloor !== void 0 && opts.approveFloor < 0n) {
      throw new Error("approve_floor must be >= 0");
    }
    if (this.walletProvider === null || this.address === null) {
      throw new Error(READ_ONLY_MESSAGE);
    }
    const actualToken = await this.jobPaymentToken(jobId);
    if (opts?.expectedToken !== void 0) {
      const expectedToken = this.resolveTokenAddress(opts.expectedToken);
      if (expectedToken !== actualToken) {
        throw new JobPaymentTokenMismatchError(
          jobId,
          expectedToken,
          actualToken
        );
      }
    }
    if (amount === 0n) {
      return this.commerce.fund(jobId, amount);
    }
    if (this.walletProvider.fundBundlesApproval === true) {
      return this.commerce.fund(jobId, amount);
    }
    const owner = this.address;
    const current = await this.tokenAllowanceFor(
      actualToken,
      owner,
      this.commerce.address
    );
    if (current < amount) {
      const floor = opts?.approveFloor;
      const cap = floor === void 0 || amount > floor ? amount : floor;
      await this.approveToken(actualToken, this.commerce.address, cap);
    }
    return this.commerce.fund(jobId, amount);
  }
  /**
   * Provider submits.
   *
   * `deliverable` is `DeliverableManifest.manifestHash()` — the keccak256
   * of the canonical manifest JSON (32 bytes). Stored on-chain as the
   * ERC-8183 `deliverable` field (bytes32).
   *
   * `optParams` is serialised to canonical JSON UTF-8 bytes and stored
   * on-chain as `optParams`. Must contain `deliverable_url` (the URL where
   * the full manifest JSON can be fetched for verification).
   */
  async submit(jobId, deliverable, optParams) {
    if (!optParams.deliverable_url) {
      throw new Error(
        "opt_params['deliverable_url'] must be a non-empty URL (storage URL or agent HTTP endpoint)"
      );
    }
    const encoded = (0, import_viem34.stringToHex)(canonicalJson(optParams));
    return this.commerce.submit(jobId, deliverable, encoded);
  }
  /** Client cancels a job still in Open state (no escrow moved). */
  async cancelOpen(jobId, reason = ZERO_REASON2) {
    return this.commerce.reject(jobId, reason);
  }
  async claimRefund(jobId) {
    return this.commerce.claimRefund(jobId);
  }
  /** Permissionless: pull the policy verdict and apply it on-chain. */
  async settle(jobId, evidence = "0x") {
    return this.router.settle(jobId, evidence);
  }
  /** Permissionless: reconcile the Router's in-flight counter for a job
   * that exited via `claimRefund` (audit L03). */
  async markExpired(jobId) {
    return this.router.markExpired(jobId);
  }
  async dispute(jobId) {
    return this.policy.dispute(jobId);
  }
  async voteReject(jobId) {
    return this.policy.voteReject(jobId);
  }
  // ------------------------------------------------------------------ views
  async getJob(jobId) {
    return this.commerce.getJob(jobId);
  }
  async jobPaymentToken(jobId) {
    return (0, import_viem34.getAddress)(await this.commerce.jobPaymentToken(jobId));
  }
  async isPaymentTokenSupported(token) {
    return this.commerce.isPaymentTokenSupported(
      this.resolveTokenAddress(token)
    );
  }
  async getJobStatus(jobId) {
    return (await this.commerce.getJob(jobId)).status;
  }
  /** Public read client used by account-signature verification helpers. */
  get publicClient() {
    return this.client;
  }
  /**
   * Find the block where `JobFunded` economically committed to a quote.
   *
   * Maps the signed quote's timestamp window to block numbers, then makes one
   * indexed log query over that small range. Returns `null` when the job was
   * not funded during the signed window; callers must fail closed.
   */
  async getJobFundedBlock(jobId, window) {
    const current = await this.client.getBlockNumber();
    if (!Number.isSafeInteger(window.negotiatedAt) || !Number.isSafeInteger(window.quoteExpiresAt) || window.negotiatedAt < 0 || window.quoteExpiresAt <= window.negotiatedAt) {
      throw new Error("invalid signed quote time window");
    }
    const head = await this.client.getBlock({ blockNumber: current });
    if (head.timestamp < BigInt(window.negotiatedAt)) {
      return null;
    }
    const fromBlock = await this.firstBlockAtOrAfter(
      BigInt(window.negotiatedAt),
      current
    );
    const toBlock = head.timestamp < BigInt(window.quoteExpiresAt) ? current : await this.firstBlockAtOrAfter(
      BigInt(window.quoteExpiresAt),
      current
    );
    const events = await this.commerce.getJobFundedEvents(
      fromBlock,
      toBlock,
      void 0,
      jobId
    );
    return events[0]?.blockNumber ?? null;
  }
  /** Lowest block whose timestamp is greater than or equal to `timestamp`. */
  async firstBlockAtOrAfter(timestamp, head) {
    let low = 0n;
    let high = head;
    while (low < high) {
      const mid = (low + high) / 2n;
      const block = await this.client.getBlock({ blockNumber: mid });
      if (block.timestamp < timestamp) {
        low = mid + 1n;
      } else {
        high = mid;
      }
    }
    return low;
  }
  /**
   * Return the `deliverable_url` for a submitted job.
   *
   * Reads the `JobInitialised` event emitted by the policy and parses
   * `optParams` JSON to extract `deliverable_url`, returned only when it is
   * a non-empty string. `null` means the job is not submitted yet or its
   * submission carries no usable `deliverable_url`, which is up to the
   * provider.
   *
   * When `hintBlock` is not provided the method self-resolves it from the
   * job's on-chain `submittedAt` (see `resolveSubmitBlock`), so the log
   * query stays a few blocks wide however long ago the job was submitted.
   * Failing to read the chain throws ({@link NetworkError}, or
   * {@link RpcRangeLimitError} for a range/rate limit) instead of returning
   * `null`, including a submitted job whose `JobInitialised` log the RPC
   * does not return.
   */
  async getDeliverableUrl(jobId, opts) {
    if (opts?.hintBlock !== void 0) {
      return this.policy.getDeliverableUrl(jobId, {
        hintBlock: opts.hintBlock
      });
    }
    const hintBlock = await this.resolveSubmitBlock(jobId);
    if (hintBlock === null) {
      return null;
    }
    return this.policy.getDeliverableUrl(jobId, {
      hintBlock,
      requireLog: true
    });
  }
  /**
   * First block of the second in which `jobId` was submitted: binary-searches
   * block timestamps for the job's `submittedAt`. The submission
   * (`JobSubmitted` / `JobInitialised`) is in that block or one of the few
   * after it that share its timestamp. `null` while the job is unsubmitted.
   */
  async resolveSubmitBlock(jobId) {
    const { submittedAt } = await this.getJob(jobId);
    if (submittedAt === 0n) {
      return null;
    }
    return this.firstBlockAtOrAfter(
      submittedAt,
      await this.client.getBlockNumber()
    );
  }
  /** Simulate the verdict the Router would see right now. */
  async getVerdict(jobId, evidence = "0x") {
    return this.policy.check(jobId, evidence);
  }
  /** Number of jobs the Router currently considers in-flight (audit L03). */
  async inflightJobCount() {
    return this.router.inflightJobCount();
  }
  /** Quorum threshold snapshotted at `dispute()` time (audit L08). */
  async disputeQuorumSnapshot(jobId) {
    return BigInt(await this.policy.disputeQuorumSnapshot(jobId));
  }
};

// src/x402/signer.ts
var import_viem35 = require("viem");
var CANONICAL_EIP712_DOMAIN_KEYS = [
  "name",
  "version",
  "chainId",
  "verifyingContract"
];
var CANONICAL_EIP712_DOMAIN_FIELDS = [
  { name: "name", type: "string" },
  { name: "version", type: "string" },
  { name: "chainId", type: "uint256" },
  { name: "verifyingContract", type: "address" }
];
function hasCanonicalEip712Domain(domain, types) {
  const domainKeys = Object.keys(domain);
  if (domainKeys.length !== CANONICAL_EIP712_DOMAIN_KEYS.length || !CANONICAL_EIP712_DOMAIN_KEYS.every((key) => Object.hasOwn(domain, key))) {
    return false;
  }
  const fields = types.EIP712Domain;
  return Array.isArray(fields) && fields.length === CANONICAL_EIP712_DOMAIN_FIELDS.length && fields.every((field, index) => {
    const canonical = CANONICAL_EIP712_DOMAIN_FIELDS[index];
    return canonical !== void 0 && Object.keys(field).length === 2 && field.name === canonical.name && field.type === canonical.type;
  });
}
function hasCanonicalEip3009Fields(types) {
  const fields = types.TransferWithAuthorization;
  return Array.isArray(fields) && fields.length === EIP3009_CANONICAL_FIELDS.length && fields.every((field, index) => {
    const canonical = EIP3009_CANONICAL_FIELDS[index];
    return canonical !== void 0 && Object.keys(field).length === 2 && field.name === canonical[0] && field.type === canonical[1];
  });
}
var X402Signer = class {
  #wallet;
  #maxValue = /* @__PURE__ */ new Map();
  #budget;
  /**
   * @param wallet The underlying wallet. Anything matching the narrow
   *   {@link TypedDataSigner} shape (`address` + `signTypedData`) works —
   *   no `WalletProvider` inheritance required. The wallet's own
   *   `SigningPolicy` still applies — X402Signer never bypasses it.
   *
   * @throws {UnsupportedWalletOperation} The wallet exposes `supports()`
   *   and reports no `sign.typed_data` capability — rejected here at
   *   composition time, before any payment flow runs. Duck-typed signers
   *   without `supports()` pass through (the runtime sign call is the gate
   *   for those).
   */
  constructor(wallet, opts = {}) {
    const { supports } = wallet;
    if (typeof supports === "function" && !supports.call(wallet, SIGN_TYPED_DATA)) {
      throw new UnsupportedWalletOperation(SIGN_TYPED_DATA, {
        reason: "this wallet cannot sign EIP-712 typed data, so X402Signer cannot produce x402 payment signatures",
        alternative: "use the wallet's delegated x402 payer instead (wallet kinds that sign payments internally, e.g. twak)"
      });
    }
    this.#wallet = wallet;
    if (opts.maxValuePerCall) {
      for (const [addr, cap] of Object.entries(opts.maxValuePerCall)) {
        this.#maxValue.set((0, import_viem35.getAddress)(addr), cap);
      }
    }
    this.#budget = opts.sessionBudget instanceof SessionBudgetTracker ? opts.sessionBudget : new SessionBudgetTracker(opts.sessionBudget);
  }
  get walletAddress() {
    return this.#wallet.address;
  }
  get budget() {
    return this.#budget;
  }
  /**
   * Sign an x402 / EIP-3009 payment after all guards pass.
   *
   * @throws {X402RecipientMismatchError} `message.to` (or `message.from`)
   *   is missing, invalid, or differs from the expected address.
   * @throws {X402AmountExceededError} `message.value` exceeds the per-call
   *   `maxValuePerCall` for this token.
   * @throws {X402BudgetExhaustedError} The session budget would be
   *   exceeded.
   * @throws {X402PolicyError} Wraps an underlying `PolicyViolation` from
   *   the wallet's `SigningPolicy`, or a malformed/missing
   *   `domain.verifyingContract`.
   * @throws {X402AmountExceededError} `message.value` is not a valid integer
   *   amount, is negative, or exceeds the per-call `maxValuePerCall` for this
   *   token.
   */
  async signPayment(opts) {
    const { domain, types, message, expectedRoute, expectedTo } = opts;
    let expected;
    try {
      expected = requireExpectedEip3009Route(expectedRoute);
    } catch (e) {
      throw new X402PolicyError(
        "expected EIP-3009 route is missing, unavailable, or does not match the asset catalog",
        { cause: e }
      );
    }
    let verifying;
    try {
      verifying = (0, import_viem35.getAddress)(domain.verifyingContract);
    } catch (e) {
      throw new X402PolicyError(
        `invalid or missing verifyingContract in EIP-712 domain: ${describeValue(domain.verifyingContract)}`,
        { cause: summarizeParserError(e) }
      );
    }
    if (!hasCanonicalEip712Domain(domain, types)) {
      throw new X402PolicyError(
        "typed data does not have the canonical EIP-712 domain (name, version, chainId, verifyingContract)"
      );
    }
    const primaryTypes = Object.keys(types).filter(
      (typeName) => typeName !== "EIP712Domain"
    );
    const domainChainId = domain.chainId;
    const chainMatches = typeof domainChainId === "number" && Number.isSafeInteger(domainChainId) && domainChainId === expected.chainId || typeof domainChainId === "bigint" && domainChainId === BigInt(expected.chainId);
    if (!chainMatches || verifying !== expected.address || domain.name !== expected.name || domain.version !== expected.version || primaryTypes.length !== 1 || primaryTypes[0] !== "TransferWithAuthorization") {
      throw new X402PolicyError(
        "typed data does not match the expected EIP-3009 route (chain, token, method, name, or version)"
      );
    }
    if (!hasCanonicalEip3009Fields(types)) {
      throw new X402PolicyError(
        "types.TransferWithAuthorization does not match the canonical EIP-3009 field shape (from address, to address, value uint256, validAfter uint256, validBefore uint256, nonce bytes32)"
      );
    }
    const msgTo = message.to;
    if (typeof msgTo !== "string") {
      throw new X402RecipientMismatchError(
        `message.to is missing or not an address: ${describeValue(msgTo)}`
      );
    }
    let msgToCs;
    let expectedToCs;
    try {
      msgToCs = (0, import_viem35.getAddress)(msgTo);
      expectedToCs = (0, import_viem35.getAddress)(expectedTo);
    } catch {
      throw new X402RecipientMismatchError(
        `message.to and expectedTo must be valid addresses: message.to=${describeValue(msgTo)}, expectedTo=${describeValue(expectedTo)}`
      );
    }
    if (msgToCs !== expectedToCs) {
      throw new X402RecipientMismatchError(
        `expectedTo=${expectedToCs} does not match message.to=${msgToCs} \u2014 refusing to sign`
      );
    }
    let value;
    try {
      value = BigInt(message.value ?? 0);
    } catch (e) {
      throw new X402AmountExceededError(
        `message.value is not a valid integer amount: ${describeValue(message.value)}`,
        { cause: summarizeParserError(e) }
      );
    }
    if (value < 0n) {
      throw new X402AmountExceededError(
        `message.value must be non-negative, got ${describeValue(value)}`
      );
    }
    const cap = this.#maxValue.get(verifying);
    if (cap !== void 0 && value > cap) {
      throw new X402AmountExceededError(
        `value ${describeValue(value)} exceeds max_value_per_call=${describeValue(cap)} for token ${verifying}`
      );
    }
    const msgFrom = message.from;
    if (typeof msgFrom !== "string") {
      throw new X402RecipientMismatchError(
        `message.from is missing or not an address: ${describeValue(msgFrom)}`
      );
    }
    let walletCs;
    let msgFromCs;
    try {
      walletCs = (0, import_viem35.getAddress)(this.#wallet.address);
      msgFromCs = (0, import_viem35.getAddress)(msgFrom);
    } catch {
      throw new X402RecipientMismatchError(
        `message.from is not a valid address: ${describeValue(msgFrom)}`
      );
    }
    if (msgFromCs !== walletCs) {
      throw new X402RecipientMismatchError(
        `message.from=${msgFromCs} does not match wallet ${walletCs} \u2014 refusing to sign`
      );
    }
    this.#budget.reserve(verifying, value);
    try {
      return await this.#wallet.signTypedData(domain, types, message);
    } catch (e) {
      this.#budget.rollback(verifying, value);
      if (e instanceof PolicyViolation) {
        throw new X402PolicyError(e.message, { cause: e });
      }
      throw e;
    }
  }
};

// src/core/env.ts
var import_node_fs5 = require("fs");
var import_node_path4 = require("path");
var import_dotenv = require("dotenv");
function loadEnv(root) {
  const base = root ?? process.cwd();
  const loaded = [];
  for (const name of [".env.local", ".env"]) {
    const path = (0, import_node_path4.join)(base, name);
    if ((0, import_node_fs5.existsSync)(path)) {
      (0, import_dotenv.config)({ path, override: false });
      loaded.push(path);
    }
  }
  return loaded;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ABILoadError,
  AgentEndpoint,
  AltanaWalletProvider,
  BNBAgentError,
  ConfigurationError,
  ContractError,
  ERC8004Agent,
  ERC8004PartialRegistrationError,
  ERC8183Client,
  EVMWalletProvider,
  JobError,
  JobPaymentTokenMismatchError,
  JobStatus,
  NETWORKS,
  NegotiationError,
  NetworkError,
  NonceManager,
  Paymaster,
  PolicyViolation,
  RelayFallbackFailedError,
  RelayRejectedError,
  RelaySubmissionUnverifiedError,
  RpcRangeLimitError,
  SCAN_API_URL,
  SigningPolicy,
  StorageError,
  TWAKProvider,
  TransactionPendingError,
  TurnkeyWalletProvider,
  Verdict,
  WalletProvider,
  X402Signer,
  confirmTxUnseen,
  getDefaultReceiptTimeout,
  getRelayUnseenTimeout,
  loadEnv,
  minGasPriceWei,
  resolveFallbackRpcUrls,
  resolveNetwork,
  setDefaultReceiptTimeout,
  setMinGasPriceWei,
  setRelayUnseenTimeout
});
