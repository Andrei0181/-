import {
  BSC_MAINNET_CHAIN_ID,
  BSC_TESTNET_CHAIN_ID
} from "./chunk-OXNQ6HN7.js";
import {
  NetworkError,
  RelaySubmissionUnverifiedError,
  TransactionPendingError,
  getEnv
} from "./chunk-T2ZZRCEM.js";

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

// src/core/nonceManager.ts
import { getAddress } from "viem";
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
    const checksummed = getAddress(account);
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

// src/core/rpcError.ts
import {
  ContractFunctionRevertedError,
  ContractFunctionZeroDataError,
  ExecutionRevertedError,
  HttpRequestError,
  RpcError,
  RpcRequestError,
  SocketClosedError,
  TimeoutError,
  WebSocketRequestError
} from "viem";
var TRANSIENT_REASON = /\b429\b|too many requests|rate limit|limit exceeded|timeout|timed out|connection|network|\brpc\b|header not found|missing trie node/iu;
function isRevertError(error) {
  const seen = /* @__PURE__ */ new Set();
  let current = error;
  while (current && typeof current === "object" && !seen.has(current)) {
    seen.add(current);
    if (current instanceof ContractFunctionRevertedError || current instanceof ContractFunctionZeroDataError || current instanceof ExecutionRevertedError) {
      return true;
    }
    current = current.cause;
  }
  return false;
}
function isTransientRpcError(error) {
  if (isRevertError(error)) {
    return false;
  }
  const seen = /* @__PURE__ */ new Set();
  let transient = false;
  let current = error;
  while (current && typeof current === "object" && !seen.has(current)) {
    seen.add(current);
    const { code, name, cause } = current;
    transient ||= current instanceof HttpRequestError || current instanceof TimeoutError || current instanceof RpcRequestError || current instanceof WebSocketRequestError || current instanceof SocketClosedError || current instanceof RpcError || current instanceof NetworkError || typeof code === "number" || typeof code === "string" && /^(E[A-Z0-9_]+|UND_ERR_\w+)$/u.test(code) || name === "TimeoutError";
    current = cause;
  }
  return transient || TRANSIENT_REASON.test(rpcErrorReason(error));
}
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

// src/core/txSender.ts
import {
  keccak256
} from "viem";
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
      const localHash = keccak256(signed.rawTransaction);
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
  const text = describeError(error).trim();
  return text.includes("'0x'") || /,\s*'0x'\)$/.test(text) || text === "0x";
}

export {
  NETWORKS,
  resolveNetwork,
  isRevertError,
  isTransientRpcError,
  rpcErrorReason,
  NONCE_ERROR_PATTERNS,
  NonceManager,
  MAX_RETRIES,
  RETRY_BASE_DELAY,
  setMinGasPriceWei,
  minGasPriceWei,
  setDefaultReceiptTimeout,
  getDefaultReceiptTimeout,
  setRelayUnseenTimeout,
  getRelayUnseenTimeout,
  preflightCall,
  estimateGasLimit,
  waitForReceiptAndInterpret,
  sendSelfPayTx,
  sleep,
  maxBigint,
  isRateLimitError,
  isInsufficientFundsError,
  describeError,
  isOpaqueRevert,
  ERC8004_REGISTER,
  ERC8004_SET_METADATA,
  ERC8004_SET_AGENT_URI,
  ERC8183_CREATE_JOB,
  ERC8183_CREATE_JOB_WITH_TOKEN,
  ERC8183_SET_PROVIDER,
  ERC8183_SET_BUDGET,
  ERC8183_FUND,
  ERC8183_SUBMIT,
  ERC8183_COMPLETE,
  ERC8183_REJECT,
  ERC8183_CLAIM_REFUND,
  ERC8183_REGISTER_JOB,
  ERC8183_SETTLE,
  ERC8183_MARK_EXPIRED,
  ERC8183_DISPUTE,
  ERC8183_VOTE_REJECT
};
