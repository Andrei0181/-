import {
  BROADCAST_SELF,
  CALLS_ARBITRARY,
  INTENTS_ERC8004,
  INTENTS_ERC8183,
  PAYMASTER_SPONSOR,
  SIGN_MESSAGE,
  SIGN_TRANSACTION,
  SIGN_TYPED_DATA,
  SessionBudgetTracker,
  UnsupportedWalletOperation,
  WalletIdentityMismatch,
  X402AmountExceededError,
  X402NoPayableRouteError,
  X402PolicyError,
  X402RecipientMismatchError,
  X402_PAY,
  quoteFromCli
} from "./chunk-KB4EELPX.js";
import {
  ERC8004_REGISTER,
  ERC8004_SET_AGENT_URI,
  ERC8004_SET_METADATA,
  ERC8183_CLAIM_REFUND,
  ERC8183_COMPLETE,
  ERC8183_CREATE_JOB,
  ERC8183_CREATE_JOB_WITH_TOKEN,
  ERC8183_DISPUTE,
  ERC8183_FUND,
  ERC8183_MARK_EXPIRED,
  ERC8183_REGISTER_JOB,
  ERC8183_REJECT,
  ERC8183_SETTLE,
  ERC8183_SET_BUDGET,
  ERC8183_SET_PROVIDER,
  ERC8183_SUBMIT,
  ERC8183_VOTE_REJECT,
  NETWORKS,
  NONCE_ERROR_PATTERNS,
  NonceManager,
  describeError,
  estimateGasLimit,
  getDefaultReceiptTimeout,
  isInsufficientFundsError,
  isOpaqueRevert,
  maxBigint,
  minGasPriceWei,
  preflightCall,
  sendSelfPayTx,
  waitForReceiptAndInterpret
} from "./chunk-XX4ZGGY2.js";
import {
  SigningPolicy,
  check,
  inferPrimaryType
} from "./chunk-ZDECP32Q.js";
import {
  BSC_MAINNET_CHAIN_ID,
  BSC_TESTNET_CHAIN_ID
} from "./chunk-OXNQ6HN7.js";
import {
  RelayFallbackFailedError,
  RelayRejectedError,
  RelaySubmissionUnverifiedError,
  TransactionPendingError,
  getEnv
} from "./chunk-T2ZZRCEM.js";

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

// src/wallets/localExecutor.ts
import { encodeFunctionData, keccak256 } from "viem";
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
    const data = encodeFunctionData({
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
    const signedTxHash = keccak256(normalizeHash(signed.rawTransaction));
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

// src/wallets/keystore.ts
import { ctr } from "@noble/ciphers/aes";
import { pbkdf2 } from "@noble/hashes/pbkdf2";
import { scrypt } from "@noble/hashes/scrypt";
import { sha256 } from "@noble/hashes/sha2";
import { bytesToHex, hexToBytes, randomBytes } from "@noble/hashes/utils";
import { keccak256 as keccak2562 } from "viem";
import { privateKeyToAccount } from "viem/accounts";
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
  const bytes = randomBytes(16);
  bytes[6] = bytes[6] & 15 | 64;
  bytes[8] = bytes[8] & 63 | 128;
  const hex = bytesToHex(bytes);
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
  const salt = hexToBytes(kdfparams.salt);
  if (kdf === "scrypt") {
    const p = kdfparams;
    const n = p.n ?? p.N;
    if (n === void 0) {
      throw new Error("scrypt kdfparams missing n/N");
    }
    return scrypt(pwBytes, salt, {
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
    return pbkdf2(sha256, pwBytes, salt, { c: p.c, dkLen: p.dklen });
  }
  throw new Error(`unsupported kdf: ${kdf}`);
}
function computeMac(dk, ciphertext) {
  const macInput = new Uint8Array(16 + ciphertext.length);
  macInput.set(dk.slice(16, 32), 0);
  macInput.set(ciphertext, 16);
  return keccak2562(macInput).slice(2);
}
function encryptKeystoreV3(privateKey, password) {
  const salt = randomBytes(16);
  const dk = scrypt(passwordBytes(password), salt, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
    dkLen: DK_LEN
  });
  const encryptionKey = dk.slice(0, 16);
  const iv = randomBytes(16);
  const ciphertext = ctr(encryptionKey, iv).encrypt(privateKey);
  const mac = computeMac(dk, ciphertext);
  const account = privateKeyToAccount(
    `0x${bytesToHex(privateKey)}`
  );
  return {
    version: 3,
    id: randomUuidV4(),
    address: account.address.slice(2),
    crypto: {
      cipher: "aes-128-ctr",
      cipherparams: { iv: bytesToHex(iv) },
      ciphertext: bytesToHex(ciphertext),
      kdf: "scrypt",
      kdfparams: {
        dklen: DK_LEN,
        n: SCRYPT_N,
        r: SCRYPT_R,
        p: SCRYPT_P,
        salt: bytesToHex(salt)
      },
      mac
    }
  };
}
function decryptKeystoreV3(keystore, password) {
  validateKeystoreForDecrypt(keystore);
  const { crypto: c } = keystore;
  const dk = deriveKey(password, c.kdf, c.kdfparams);
  const ciphertext = hexToBytes(c.ciphertext);
  const computedMac = computeMac(dk, ciphertext);
  if (computedMac.toLowerCase() !== c.mac.toLowerCase()) {
    throw new Error(
      "Failed to decrypt keystore (wrong password?): MAC mismatch"
    );
  }
  const encryptionKey = dk.slice(0, 16);
  const iv = hexToBytes(c.cipherparams.iv);
  return ctr(encryptionKey, iv).decrypt(ciphertext);
}

// src/wallets/evmWalletProvider.ts
import {
  chmodSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  statSync,
  unlinkSync,
  writeFileSync
} from "fs";
import { homedir } from "os";
import { join } from "path";
import { bytesToHex as bytesToHex2, hexToBytes as hexToBytes2 } from "@noble/hashes/utils";
import {
  hashMessage,
  hashTypedData,
  keccak256 as keccak2563,
  parseSignature,
  parseTransaction
} from "viem";
import {
  generatePrivateKey,
  privateKeyToAccount as privateKeyToAccount2
} from "viem/accounts";
var DEFAULT_WALLETS_DIR = join(homedir(), ".bnbagent", "wallets");
function listKeystoreFiles(dir) {
  if (!existsSync(dir) || !statSync(dir).isDirectory()) return [];
  return readdirSync(dir).filter(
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
    if (!existsSync(dir) || !statSync(dir).isDirectory()) return false;
    if (address) return existsSync(join(dir, `${address}.json`));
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
      privateKeyToAccount2(pkHex);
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
    const ksPath = join(this.#walletsDir, `${address}.json`);
    if (!existsSync(ksPath)) {
      throw new Error(`Keystore not found: ${ksPath}`);
    }
    try {
      const raw = readFileSync(ksPath, "utf8");
      const keystore = JSON.parse(raw);
      const privateKeyBytes = decryptKeystoreV3(keystore, password);
      const pkHex = `0x${bytesToHex2(privateKeyBytes)}`;
      privateKeyToAccount2(pkHex);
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
    const pkHex = generatePrivateKey();
    this.#privateKeyHex = pkHex;
    this.#source = "created_new";
    if (this.#persist) {
      this.#saveKeystore(password);
    }
  }
  // ── Save to disk ─────────────────────────────────────────────────────
  #saveKeystore(password) {
    mkdirSync(this.#walletsDir, { recursive: true });
    chmodSync(this.#walletsDir, 448);
    const privateKeyBytes = hexToBytes2(this.#requirePrivateKeyHex().slice(2));
    const keystore = encryptKeystoreV3(privateKeyBytes, password);
    const ksPath = join(
      this.#walletsDir,
      `${this.#requireAccount().address}.json`
    );
    const tmpPath = join(
      this.#walletsDir,
      `.ks_${Date.now()}_${Math.random().toString(36).slice(2)}.tmp`
    );
    try {
      writeFileSync(tmpPath, JSON.stringify(keystore), { mode: 384 });
      chmodSync(tmpPath, 384);
      renameSync(tmpPath, ksPath);
    } catch (e) {
      try {
        if (existsSync(tmpPath)) {
          unlinkSync(tmpPath);
        }
      } catch {
      }
      throw e;
    }
  }
  // ── Public API ───────────────────────────────────────────────────────
  #requireAccount() {
    return privateKeyToAccount2(this.#requirePrivateKeyHex());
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
    const parsed = parseTransaction(rawTransaction);
    const hash = keccak2563(rawTransaction);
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
    const { r, s, v } = parseSignature(signature);
    return {
      messageHash: hashMessage(message),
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
    const { r, s, v } = parseSignature(signature);
    const messageHash = hashTypedData({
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
    const privateKeyBytes = hexToBytes2(this.#requirePrivateKeyHex().slice(2));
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
    return join(this.#walletsDir, `${this.address}.json`);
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

// src/wallets/twak/confirm.ts
import { spawn } from "child_process";
import { StringDecoder } from "string_decoder";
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
    const child = spawn(bin, args, {
      env: opts.env,
      stdio: ["pipe", "pipe", "pipe"]
    });
    const stdout = [];
    const decoder = new StringDecoder("utf8");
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

// src/wallets/twak/x402.ts
import { getAddress } from "viem";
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
    this.#expectedPayTo = getAddress(opts.expectedPayTo);
    this.#expectedAsset = getAddress(opts.expectedAsset);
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
import { execFileSync } from "child_process";
import { execFile } from "child_process";
import { existsSync as existsSync2 } from "fs";
import { join as join2 } from "path";
import { hashMessage as hashMessage2, recoverMessageAddress } from "viem";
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
var TWAK_CHAIN_FOR_NETWORK = {
  "bsc-mainnet": "bsc",
  "bsc-testnet": "bsctestnet"
};
var ZERO_ADDRESS = `0x${"00".repeat(20)}`;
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
  execFile(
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
    const stdout = execFileSync(bin, args, {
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
  const local = join2(cwd, "node_modules", ".bin", "twak");
  return existsSync2(local) ? local : "twak";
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
    const digest = hashMessage2(message);
    let recovered;
    try {
      recovered = await recoverMessageAddress({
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
  if (hook && hook.toLowerCase() !== ZERO_ADDRESS) {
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
  if (hook && hook.toLowerCase() !== ZERO_ADDRESS) {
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

// src/wallets/turnkey/sdkLoader.ts
var TURNKEY_SDK_SERVER_PACKAGE = "@turnkey/sdk-server";
var TURNKEY_VIEM_PACKAGE = "@turnkey/viem";
var realImporter = (pkg) => import(pkg);
var importTurnkeyModule = realImporter;
var cachedModules = null;
function isModuleNotFound(error) {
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
        if (isModuleNotFound(error)) {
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
function setTurnkeySdkImporter(importer) {
  importTurnkeyModule = importer ?? realImporter;
  cachedModules = null;
}

// src/wallets/turnkey/provider.ts
import {
  getAddress as getAddress2,
  getTypesForEIP712Domain,
  hashMessage as hashMessage3,
  hashTypedData as hashTypedData2,
  keccak256 as keccak2564,
  parseSignature as parseSignature2,
  parseTransaction as parseTransaction2
} from "viem";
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
    this.#address = getAddress2(opts.signWith);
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
    const actual = getAddress2(account.address);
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
    const { r, s, v } = parseSignature2(signature);
    return {
      messageHash: hashMessage3(message),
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
      EIP712Domain: getTypesForEIP712Domain({ domain }),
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
    const { r, s, v } = parseSignature2(signature);
    const messageHash = hashTypedData2({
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
    const parsed = parseTransaction2(rawTransaction);
    const v = parsed.type === "legacy" ? parsed.v ?? 0n : BigInt(parsed.yParity ?? 0);
    return {
      rawTransaction,
      hash: keccak2564(rawTransaction),
      r: parsed.r,
      s: parsed.s,
      v
    };
  }
};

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

export {
  resolveFallbackRpcUrls,
  confirmTxUnseen,
  LocalExecutor,
  WalletProvider,
  encryptKeystoreV3,
  decryptKeystoreV3,
  EVMWalletProvider,
  erc20Abi,
  TwakPaymentTermsMismatchError,
  TwakPaymentNotSentError,
  TwakPaymentStateUnknownError,
  DEFAULT_MAX_TIMEOUT_SECONDS,
  TwakX402Payer,
  DEFAULT_TWAK_TIMEOUT_MS,
  TWAK_X402_VERIFIED_CLI,
  TWAK_CHAIN_FOR_NETWORK,
  resolveTwakBin,
  TWAKProvider,
  TURNKEY_SDK_SERVER_PACKAGE,
  TURNKEY_VIEM_PACKAGE,
  setTurnkeySdkImporter,
  TURNKEY_API_BASE_URL_DEFAULT,
  TurnkeyWalletProvider
};
