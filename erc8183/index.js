import {
  CommerceClient,
  DEFAULT_APPROVE_FLOOR_UNITS,
  DeliverableManifest,
  DescriptionTooLongError,
  ERC8183Client,
  ERC8183_ENV_PREFIX,
  ERC8183_PAYMASTER_CHAIN_IDS,
  JobDescription,
  JobStatus,
  MAX_DESCRIPTION_BYTES,
  NegotiationHandler,
  NegotiationRequest,
  NegotiationResponse,
  NegotiationResult,
  PolicyClient,
  QuoteSigningError,
  REASON_APPROVED,
  REASON_REJECTED,
  ReasonCode,
  RouterClient,
  SCHEMA_VERSION,
  TermSpecification,
  Verdict,
  ZERO_ADDRESS,
  ZERO_REASON,
  buildDescriptionContent,
  buildJobDescription,
  getErc8183Config,
  parseJobDescription,
  quoteContentError,
  resolveErc8183Network,
  sanitizeForClaim,
  signedContent,
  verifyQuoteSignature
} from "../chunk-N5DTZPPA.js";
import "../chunk-CPSX744G.js";
import {
  LocalStorageProvider
} from "../chunk-LQZSPWOW.js";
import {
  canonicalJson
} from "../chunk-UA5S7PLW.js";
import {
  EVMWalletProvider,
  TWAKProvider,
  TWAK_CHAIN_FOR_NETWORK,
  TurnkeyWalletProvider
} from "../chunk-XU5HLIU6.js";
import {
  WalletIdentityMismatch
} from "../chunk-KB4EELPX.js";
import {
  describeError,
  isRevertError,
  isTransientRpcError
} from "../chunk-XX4ZGGY2.js";
import "../chunk-ZDECP32Q.js";
import {
  getAsset,
  getAssetByAddress,
  parseAssetId
} from "../chunk-MJO7UOWE.js";
import "../chunk-OXNQ6HN7.js";
import {
  JobPaymentTokenMismatchError,
  RelayRejectedError,
  RelaySubmissionUnverifiedError,
  RpcRangeLimitError,
  TransactionPendingError,
  getEnv
} from "../chunk-T2ZZRCEM.js";

// src/erc8183/config.ts
import { getAddress } from "viem";
var ERC8183Config = class _ERC8183Config {
  network;
  walletProvider;
  /** Always `""` after construction (INVARIANT: no plaintext secrets
   * survive construction — the raw value is only ever held in a local
   * variable while wrapping into `walletProvider`). */
  privateKey = "";
  /** Always `""` after construction, same invariant as {@link privateKey}. */
  walletPassword = "";
  walletAddress;
  walletKind;
  storage;
  servicePrice;
  agentUrl;
  constructor(opts = {}) {
    this.network = opts.network ?? "bsc-testnet";
    this.walletAddress = opts.walletAddress ?? "";
    this.walletKind = opts.walletKind ?? "";
    this.storage = opts.storage ?? null;
    this.servicePrice = opts.servicePrice ?? "1000000000000000000";
    this.agentUrl = opts.agentUrl ?? null;
    let privateKey = opts.privateKey ?? "";
    if (privateKey && !privateKey.startsWith("0x")) {
      privateKey = `0x${privateKey}`;
    }
    let walletPassword = opts.walletPassword ?? "";
    let walletProvider = opts.walletProvider ?? null;
    const kind = this.walletKind.trim().toLowerCase();
    if (kind === "twak" && !walletProvider) {
      const chain = typeof this.network === "string" ? TWAK_CHAIN_FOR_NETWORK[this.network] : void 0;
      if (!chain) {
        throw new Error(
          `WALLET_KIND=twak supports BNB Smart Chain networks only (${Object.keys(TWAK_CHAIN_FOR_NETWORK).join(", ")}); got network=${String(this.network)}`
        );
      }
      walletProvider = new TWAKProvider({
        chain,
        ...this.walletAddress ? { expectedAddress: this.walletAddress } : {}
      });
    } else if (kind === "turnkey" && !walletProvider) {
      walletProvider = TurnkeyWalletProvider.fromEnv({
        expectedChainId: this.effectiveChainId
      });
      if (this.walletAddress && getAddress(this.walletAddress) !== walletProvider.address) {
        throw new WalletIdentityMismatch({
          expected: getAddress(this.walletAddress),
          actual: walletProvider.address
        });
      }
    } else if (kind && kind !== "evm" && !walletProvider) {
      throw new Error(`Unknown wallet kind: ${this.walletKind}`);
    }
    if (privateKey && !walletProvider) {
      if (!walletPassword) {
        throw new Error(
          "wallet_password is required when using private_key. Pass wallet_provider= directly or set wallet_password."
        );
      }
      walletProvider = new EVMWalletProvider({
        password: walletPassword,
        privateKey,
        walletsDir: opts.walletsDir
      });
      privateKey = "";
      walletPassword = "";
      if (getEnv("PRIVATE_KEY")) {
        console.warn(
          "PRIVATE_KEY is still set in the environment after the keystore import succeeded. The encrypted keystore at ~/.bnbagent/wallets/<address>.json is now the source of truth \u2014 remove PRIVATE_KEY from your .env / shell to avoid leaking the plaintext key via commits, backups, or container images."
        );
      }
    } else if (!privateKey && !walletProvider && walletPassword) {
      walletProvider = new EVMWalletProvider({
        password: walletPassword,
        address: this.walletAddress || void 0,
        walletsDir: opts.walletsDir
      });
      walletPassword = "";
    }
    this.walletProvider = walletProvider;
  }
  toString() {
    const nc = this.effectiveNetwork;
    return `ERC8183Config(network='${nc.name}', ${this.walletInfoRepr()}, commerce='${nc.commerceContract.slice(0, 10)}...', service_price=${this.servicePrice})`;
  }
  walletInfoRepr() {
    if (!this.walletProvider) {
      return "wallet=None";
    }
    try {
      return `wallet='${this.walletProvider.address.slice(0, 10)}...'`;
    } catch {
      return "wallet='<configured>'";
    }
  }
  // ----------------------------------------------------------- effectives
  /**
   * Resolve `network` and overlay ERC-8183-scoped env overrides.
   *
   * Overlay precedence (highest → lowest):
   *   1. `ERC8183_COMMERCE_ADDRESS` / `ERC8183_ROUTER_ADDRESS` /
   *      `ERC8183_POLICY_ADDRESS` env vars.
   *   2. `RPC_URL` env var (applied during preset resolution).
   *   3. Preset defaults from `NETWORKS`.
   *
   * When `network` is already a `NetworkConfig` object, the caller takes
   * full control — env overrides are not applied.
   */
  get effectiveNetwork() {
    return resolveErc8183Network(this.network);
  }
  get effectiveRpcUrl() {
    return this.effectiveNetwork.rpcUrl;
  }
  get effectiveChainId() {
    return this.effectiveNetwork.chainId;
  }
  get effectiveCommerceAddress() {
    return this.effectiveNetwork.commerceContract;
  }
  get effectiveRouterAddress() {
    return this.effectiveNetwork.routerContract;
  }
  get effectivePolicyAddress() {
    return this.effectiveNetwork.policyContract;
  }
  // ---------------------------------------------------------------- loaders
  /**
   * Load ERC-8183 configuration from the environment.
   *
   * Global env vars (`NETWORK`, wallet keys) are read here directly (there
   * is no standalone `AgentConfig.fromEnv` in the TypeScript SDK yet).
   * ERC-8183-specific fields use the `ERC8183_` prefix and are resolved
   * lazily by {@link effectiveNetwork} so the env is always the single
   * source of truth.
   *
   * @param storage Optional pre-built `StorageProvider` instance. When
   *   omitted, `LocalStorageProvider.fromEnv()` is used.
   */
  static fromEnv(storage) {
    const privateKey = getEnv("PRIVATE_KEY") ?? "";
    const walletPassword = getEnv("WALLET_PASSWORD") ?? "";
    const walletAddress = getEnv("WALLET_ADDRESS") ?? "";
    const walletKind = getEnv("WALLET_KIND") ?? "";
    const kind = walletKind.trim().toLowerCase();
    if (kind === "" || kind === "evm") {
      if (!walletPassword) {
        throw new Error(
          "ERC8183Config validation failed: WALLET_PASSWORD is required. Set WALLET_PASSWORD to encrypt/decrypt the wallet keystore."
        );
      }
    }
    const resolvedStorage = storage ?? LocalStorageProvider.fromEnv();
    return new _ERC8183Config({
      network: getEnv("NETWORK", "bsc-testnet"),
      privateKey,
      walletPassword,
      walletAddress,
      walletKind,
      storage: resolvedStorage,
      servicePrice: getEnv(
        "SERVICE_PRICE",
        "1000000000000000000",
        ERC8183_ENV_PREFIX
      ),
      agentUrl: getEnv("AGENT_URL", void 0, ERC8183_ENV_PREFIX) ?? null
    });
  }
  static fromEnvOptional() {
    try {
      return _ERC8183Config.fromEnv();
    } catch (error) {
      console.info(
        `[ERC8183Config] ERC-8183 not configured: ${error instanceof Error ? error.message : String(error)}`
      );
      return null;
    }
  }
};

// src/erc8183/jobOps.ts
import { getAddress as getAddress2 } from "viem";
var DEFAULT_MAX_RESPONSE_BYTES = 5 * 1024 * 1024;
var DEFAULT_MAX_METADATA_BYTES = 256 * 1024;
var INT_LITERAL_RE = /^[+-]?\d+$/;
function readIntEnv(key, defaultValue) {
  const raw = getEnv(key, void 0, ERC8183_ENV_PREFIX);
  if (raw === void 0) {
    return defaultValue;
  }
  const trimmed = raw.trim();
  const value = Number(trimmed);
  if (!INT_LITERAL_RE.test(trimmed) || !Number.isSafeInteger(value) || value <= 0) {
    console.warn(
      `[ERC8183JobOps] ${ERC8183_ENV_PREFIX}${key}=${JSON.stringify(raw)} invalid, using default ${defaultValue}`
    );
    return defaultValue;
  }
  return value;
}
function maxResponseBytes() {
  return readIntEnv("MAX_RESPONSE_BYTES", DEFAULT_MAX_RESPONSE_BYTES);
}
function maxMetadataBytes() {
  return readIntEnv("MAX_METADATA_BYTES", DEFAULT_MAX_METADATA_BYTES);
}
function plainMessage(exc) {
  return exc instanceof Error ? exc.message : String(exc);
}
function findRpcErrorCode(exc) {
  let current = exc;
  const seen = /* @__PURE__ */ new Set();
  while (current !== null && typeof current === "object" && !seen.has(current)) {
    seen.add(current);
    const code = current.code;
    if (typeof code === "number") {
      return code;
    }
    current = current.cause;
  }
  return void 0;
}
function findRevertSelector(exc) {
  const seen = /* @__PURE__ */ new Set();
  let current = exc;
  let reverted = false;
  while (current !== null && typeof current === "object" && !seen.has(current)) {
    seen.add(current);
    const error = current;
    reverted ||= typeof error.message === "string" && /\brevert(?:ed)?\b/i.test(error.message);
    if (reverted && typeof error.data === "string" && /^0x[0-9a-f]{8}(?:[0-9a-f]{64})*$/i.test(error.data)) {
      return error.data.slice(0, 10).toLowerCase();
    }
    current = error.cause;
  }
  return void 0;
}
var TRANSIENT_ERROR_KEYWORDS = [
  "timeout",
  "connection",
  "network",
  "rpc",
  "429",
  "too many requests",
  "rate limit",
  "limit exceeded"
];
var ERR_BUDGET_TOO_LOW = "budget_too_low";
var ERR_NOT_ASSIGNED = "not_assigned";
var ERR_NOT_FOUND = "not_found";
var ERR_JOB_EXPIRED = "job_expired";
var ERR_WRONG_STATUS = "wrong_status";
var ERR_DESCRIPTION_INVALID = "description_invalid";
var ERR_QUOTE_INVALID = "quote_invalid";
var ERR_JOB_TOKEN_MISMATCH = "job_token_mismatch";
var ERR_UNTRUSTED_ROUTING = "untrusted_routing";
var ERR_SUBMIT_DEADLINE_PASSED = "submit_deadline_passed";
var ERR_PAYLOAD_TOO_LARGE = "payload_too_large";
var ERR_METADATA_INVALID = "metadata_invalid";
var ERR_INTERNAL = "internal_error";
var ERR_CHAIN_UNAVAILABLE = "chain_unavailable";
var ERR_TX_PENDING = "tx_pending";
var ERR_TX_UNVERIFIED = "tx_unverified";
var ERR_RELAY_REJECTED = "relay_rejected";
function untrustedRouting(error) {
  return { valid: false, error, error_code: ERR_UNTRUSTED_ROUTING };
}
function excErrorFields(exc) {
  if (exc instanceof TransactionPendingError) {
    return {
      error: exc.message,
      error_code: ERR_TX_PENDING,
      retryable: false,
      tx_hash: exc.txHash
    };
  }
  if (exc instanceof RelaySubmissionUnverifiedError) {
    return {
      error: exc.message,
      error_code: ERR_TX_UNVERIFIED,
      retryable: false,
      tx_hash: exc.txHash
    };
  }
  if (exc instanceof RelayRejectedError) {
    return {
      error: exc.message,
      error_code: ERR_RELAY_REJECTED,
      retryable: exc.definite,
      ...exc.rpcErrorCode !== void 0 ? { rpc_error_code: exc.rpcErrorCode } : {}
    };
  }
  let message;
  if (exc !== null && typeof exc === "object" && !(exc instanceof Error) && "message" in exc) {
    const payload = exc;
    message = String(payload.message);
  } else {
    message = plainMessage(exc);
  }
  const rpcCode = findRpcErrorCode(exc);
  const lower = message.toLowerCase();
  let fields;
  if (TRANSIENT_ERROR_KEYWORDS.some((k) => lower.includes(k))) {
    fields = {
      error: "Temporary chain/RPC error",
      error_code: ERR_CHAIN_UNAVAILABLE,
      retryable: true
    };
  } else {
    const redacted = message.replace(/\S+:\/\/\S+/g, "<redacted>");
    fields = { error: redacted, error_code: ERR_INTERNAL, retryable: true };
  }
  const selector = findRevertSelector(exc);
  if (selector !== void 0) {
    fields.error += ` (execution reverted: ${selector})`;
  }
  if (rpcCode !== void 0) {
    fields.rpc_error_code = rpcCode;
  }
  return fields;
}
var ERC8183JobOps = class _ERC8183JobOps {
  walletProvider;
  agentAddressValue;
  network;
  storage;
  servicePrice;
  servicePrices;
  agentUrl;
  allowUnsignedJobs;
  responseCacheTtl;
  responseCacheMaxEntries;
  responseMaxInflight;
  responseMisses = /* @__PURE__ */ new Map();
  fundedBlocks = /* @__PURE__ */ new Map();
  responseSuccesses = /* @__PURE__ */ new Map();
  responseSuccessBytes = 0;
  responseTasks = /* @__PURE__ */ new Map();
  allowUnroutedJobs;
  client = null;
  deliverableUrls = /* @__PURE__ */ new Map();
  lastKnownCounter = 0;
  startupScanDone = false;
  pendingOpenIds = /* @__PURE__ */ new Set();
  constructor(opts) {
    this.walletProvider = opts.walletProvider;
    this.agentAddressValue = opts.agentAddress;
    this.network = opts.network;
    this.storage = opts.storage;
    this.servicePrice = opts.servicePrice;
    this.servicePrices = opts.servicePrices;
    this.agentUrl = opts.agentUrl;
    this.allowUnsignedJobs = opts.allowUnsignedJobs;
    if (!Number.isFinite(opts.responseCacheTtl) || opts.responseCacheTtl < 0) {
      throw new Error("responseCacheTtl must be finite and non-negative");
    }
    if ([opts.responseCacheMaxEntries, opts.responseMaxInflight].some(
      (value) => !Number.isSafeInteger(value) || value <= 0
    )) {
      throw new Error("Response lookup capacities must be positive integers");
    }
    this.responseCacheTtl = opts.responseCacheTtl;
    this.responseCacheMaxEntries = opts.responseCacheMaxEntries;
    this.responseMaxInflight = opts.responseMaxInflight;
    this.allowUnroutedJobs = opts.allowUnroutedJobs;
  }
  static async create(opts = {}) {
    const walletProvider = opts.walletProvider ?? null;
    if (walletProvider === null && !opts.providerAddress) {
      throw new Error(
        "ERC8183JobOps needs a walletProvider (to sign) or a providerAddress (read/poll-only)"
      );
    }
    const agentAddress = walletProvider !== null ? walletProvider.address : getAddress2(opts.providerAddress);
    const network = opts.network ?? "bsc-testnet";
    const servicePrices = _ERC8183JobOps.validateServicePrices(
      network,
      opts.servicePrices
    );
    return new _ERC8183JobOps({
      walletProvider,
      agentAddress,
      network,
      storage: opts.storageProvider ?? null,
      servicePrice: opts.servicePrice ?? 0n,
      servicePrices,
      agentUrl: opts.agentUrl ?? null,
      allowUnsignedJobs: opts.allowUnsignedJobs ?? false,
      responseCacheTtl: opts.responseCacheTtl ?? 5,
      responseCacheMaxEntries: opts.responseCacheMaxEntries ?? 1024,
      responseMaxInflight: opts.responseMaxInflight ?? 8,
      allowUnroutedJobs: opts.allowUnroutedJobs ?? false
    });
  }
  static validateServicePrices(network, servicePrices) {
    if (servicePrices === void 0) return null;
    const entries = Object.entries(servicePrices);
    if (entries.length === 0) {
      throw new Error(
        "servicePrices must contain at least one canonical AssetId"
      );
    }
    const chainId = resolveErc8183Network(network).chainId;
    const validated = /* @__PURE__ */ new Map();
    for (const [rawAssetId, price] of entries) {
      const assetId = parseAssetId(rawAssetId);
      getAsset(chainId, assetId);
      if (typeof price !== "bigint" || price < 0n) {
        throw new Error(
          `service price for ${assetId} must be a non-negative bigint`
        );
      }
      validated.set(assetId, price);
    }
    return validated;
  }
  static jobTokenError() {
    return {
      valid: false,
      error: "Job payment token does not match the signed quote and seller catalog",
      error_code: ERR_JOB_TOKEN_MISMATCH
    };
  }
  static chainReadError() {
    return {
      valid: false,
      error: "Temporary chain/RPC error",
      error_code: ERR_CHAIN_UNAVAILABLE,
      retryable: true
    };
  }
  get agentAddress() {
    return this.agentAddressValue;
  }
  /** The underlying `ERC8183Client`, or `null` if it has not been built
   * yet (built lazily by the first async method call). */
  get erc8183Client() {
    return this.client;
  }
  async getClient() {
    if (this.client === null) {
      this.client = await ERC8183Client.create({
        walletProvider: this.walletProvider,
        network: this.network
      });
    }
    return this.client;
  }
  // -------------------------------------------------------- URL resolution
  /**
   * Return a URL that is reachable by client/voter.
   *
   * Non-`file://` URLs (`ipfs://`, `https://`, ...) are passed through
   * unchanged. `file://` (or empty) URLs fall back to the agent's own HTTP
   * endpoint `{agentUrl}/job/{jobId}/response`. Throws when the fallback is
   * needed but `agentUrl` was not configured.
   */
  publicDeliverableUrl(jobId, storageUrl) {
    if (storageUrl && !storageUrl.startsWith("file://")) {
      return storageUrl;
    }
    if (!this.agentUrl) {
      throw new Error(
        "Cannot publish deliverable: storage returned a non-public URL and ERC8183_AGENT_URL is not set. Set ERC8183_AGENT_URL to the agent's public base URL including /erc8183 (e.g. http://localhost:8003/erc8183)."
      );
    }
    return `${this.agentUrl.replace(/\/+$/, "")}/job/${jobId}/response`;
  }
  // ------------------------------------------------------------- submission
  /**
   * Build a structured deliverable, upload it, and call `submit` on-chain.
   *
   * The on-chain `deliverable` (bytes32) is
   * `DeliverableManifest.manifestHash()` — keccak256 of the canonical
   * manifest JSON (all fields, not just content). The full manifest JSON is
   * uploaded to storage and its URL is passed as `optParams` so verifiers
   * can fetch, re-hash, and confirm integrity.
   */
  async submitResult(jobId, responseContent, metadata) {
    if (this.walletProvider === null) {
      throw new Error("submit_result requires a signing wallet_provider");
    }
    try {
      const verification = await this.verifyJob(jobId);
      if (!verification.valid) {
        const fields = {
          success: false,
          error: `Job verification failed: ${verification.error ?? "unknown"}`,
          error_code: verification.error_code
        };
        if (verification.retryable) {
          fields.retryable = true;
        }
        return fields;
      }
      const maxResp = maxResponseBytes();
      const actualResp = new TextEncoder().encode(responseContent).length;
      if (actualResp > maxResp) {
        return {
          success: false,
          error: `response_content size ${actualResp} bytes exceeds limit ${maxResp} bytes`,
          error_code: ERR_PAYLOAD_TOO_LARGE
        };
      }
      if (metadata !== void 0) {
        let metaJson;
        try {
          metaJson = JSON.stringify(metadata);
        } catch (error) {
          return {
            success: false,
            error: `metadata is not JSON-serializable (e.g. contains a bigint \u2014 stringify values first): ${describeError(error)}`,
            error_code: ERR_METADATA_INVALID
          };
        }
        const maxMeta = maxMetadataBytes();
        const actualMeta = new TextEncoder().encode(metaJson).length;
        if (actualMeta > maxMeta) {
          return {
            success: false,
            error: `metadata size ${actualMeta} bytes exceeds limit ${maxMeta} bytes`,
            error_code: ERR_PAYLOAD_TOO_LARGE
          };
        }
      }
      const client = await this.getClient();
      const manifest = new DeliverableManifest({
        version: SCHEMA_VERSION,
        jobId,
        chainId: client.network.chainId,
        contracts: {
          commerce: client.commerce.address,
          router: client.router.address,
          policy: client.policy.address
        },
        response: { content: responseContent, contentType: "text/plain" },
        metadata: metadata ?? {}
      });
      const data = manifest.toDict();
      const deliverable = manifest.manifestHash();
      let storageUrl = "";
      if (this.storage) {
        storageUrl = await this.storage.upload(
          data,
          `erc8183-job-${jobId}.json`
        );
        console.info(`[ERC8183JobOps] Deliverable uploaded: ${storageUrl}`);
        this.deliverableUrls.set(jobId, storageUrl);
      }
      const publicUrl = this.publicDeliverableUrl(jobId, storageUrl);
      const result = await client.submit(BigInt(jobId), deliverable, {
        deliverable_url: publicUrl
      });
      console.info(
        `[ERC8183JobOps] submit(${jobId}) tx: ${result.transactionHash}`
      );
      return {
        success: true,
        txHash: result.transactionHash,
        deliverableUrl: publicUrl,
        deliverable
      };
    } catch (error) {
      console.error(
        `[ERC8183JobOps] submit(${jobId}) failed: ${describeError(error)}`
      );
      return { success: false, ...excErrorFields(error) };
    }
  }
  // ------------------------------------------------------------------ reads
  async getJob(jobId) {
    try {
      const client = await this.getClient();
      const job = await client.getJob(BigInt(jobId));
      return {
        success: true,
        jobId: Number(job.id),
        client: job.client,
        provider: job.provider,
        evaluator: job.evaluator,
        description: job.description,
        // bigint fields are stringified so the result is JSON-serializable
        // for a serving layer (JSON.stringify throws on a raw bigint);
        // callers doing arithmetic re-parse with BigInt(). Matches the
        // service_price treatment in verifyJob.
        budget: job.budget.toString(),
        expiredAt: job.expiredAt.toString(),
        submittedAt: job.submittedAt.toString(),
        status: job.status,
        hook: job.hook,
        deliverable: job.deliverable
      };
    } catch (error) {
      console.error(
        `[ERC8183JobOps] get_job(${jobId}) failed: ${describeError(error)}`
      );
      const isNet = isTransientRpcError(error);
      return {
        success: false,
        error: isNet ? "Temporary chain/RPC error" : "Failed to fetch job from chain",
        error_code: isNet ? ERR_CHAIN_UNAVAILABLE : ERR_INTERNAL,
        retryable: true
      };
    }
  }
  async getJobStatus(jobId) {
    const result = await this.getJob(jobId);
    if (!result.success) {
      return result;
    }
    return { success: true, status: result.status };
  }
  /** Retrieve a deliverable with bounded, shared per-job lookup work. */
  async getResponse(jobId) {
    if (!Number.isSafeInteger(jobId) || jobId <= 0) {
      return {
        success: false,
        error: "Invalid job id",
        error_code: ERR_NOT_FOUND
      };
    }
    if (!this.storage)
      return { success: false, error: "No storage configured" };
    const success = this.responseSuccesses.get(jobId);
    if (success) {
      this.responseSuccesses.delete(jobId);
      this.responseSuccessBytes -= success.bytes;
      if (performance.now() < success.expires) {
        this.responseSuccesses.set(jobId, success);
        this.responseSuccessBytes += success.bytes;
        return JSON.parse(success.json);
      }
    }
    const cached = this.responseMisses.get(jobId);
    if (cached && !this.deliverableUrls.has(jobId) && performance.now() < cached.expires) {
      this.responseMisses.delete(jobId);
      this.responseMisses.set(jobId, cached);
      return { ...cached.result };
    }
    this.responseMisses.delete(jobId);
    let task = this.responseTasks.get(jobId);
    if (!task) {
      if (this.responseTasks.size >= this.responseMaxInflight) {
        return {
          success: false,
          error: "Response lookup is busy; retry later",
          error_code: ERR_CHAIN_UNAVAILABLE,
          retryable: true
        };
      }
      task = Promise.resolve().then(() => this.getResponseUncached(jobId)).then((result) => {
        if (result.success && this.responseCacheTtl > 0) {
          const json = JSON.stringify(result);
          const bytes = Buffer.byteLength(json);
          if (bytes <= 16 * 1024 * 1024) {
            this.responseSuccesses.set(jobId, {
              expires: performance.now() + this.responseCacheTtl * 1e3,
              json,
              bytes
            });
            this.responseSuccessBytes += bytes;
            while (this.responseSuccesses.size > this.responseCacheMaxEntries || this.responseSuccessBytes > 16 * 1024 * 1024) {
              const oldest = this.responseSuccesses.keys().next().value;
              if (oldest !== void 0) {
                this.responseSuccessBytes -= this.responseSuccesses.get(oldest)?.bytes ?? 0;
                this.responseSuccesses.delete(oldest);
              }
            }
          }
        }
        if (!result.success && this.responseCacheTtl > 0 && !this.deliverableUrls.has(jobId) && (result.error_code === ERR_NOT_FOUND || result.error_code === ERR_CHAIN_UNAVAILABLE)) {
          this.responseMisses.set(jobId, {
            expires: performance.now() + this.responseCacheTtl * 1e3,
            result: { ...result }
          });
          while (this.responseMisses.size > this.responseCacheMaxEntries) {
            const oldest = this.responseMisses.keys().next().value;
            if (oldest !== void 0) this.responseMisses.delete(oldest);
          }
        }
        return result;
      }).finally(() => this.responseTasks.delete(jobId));
      this.responseTasks.set(jobId, task);
    }
    return { ...await task };
  }
  async getResponseUncached(jobId) {
    if (!this.storage) {
      return { success: false, error: "No storage configured" };
    }
    const url = this.deliverableUrls.get(jobId);
    if (url) {
      try {
        const data = await this.storage.download(url);
        return { success: true, ...data };
      } catch (error) {
        console.warn(
          `[ERC8183JobOps] get_response(${jobId}) download failed: ${describeError(error)}`
        );
      }
    }
    if (this.storage instanceof LocalStorageProvider) {
      const filename = `erc8183-job-${jobId}.json`;
      try {
        if (await this.storage.exists(filename)) {
          const data = await this.storage.download(filename);
          return { success: true, ...data };
        }
      } catch (error) {
        console.warn(
          `[ERC8183JobOps] get_response(${jobId}) file read failed: ${describeError(error)}`
        );
      }
    }
    const statusResult = await this.getJob(jobId);
    if (!statusResult.success) {
      if (statusResult.error_code === ERR_NOT_FOUND) return { ...statusResult };
      return {
        success: false,
        error: "Temporary chain/RPC error",
        error_code: ERR_CHAIN_UNAVAILABLE,
        retryable: true
      };
    }
    if (String(statusResult.provider ?? "").toLowerCase() !== this.agentAddressValue.toLowerCase()) {
      return {
        success: false,
        error: "Response not found",
        error_code: ERR_NOT_FOUND
      };
    }
    if (statusResult.status === 0 /* OPEN */ || statusResult.status === 1 /* FUNDED */) {
      return {
        success: false,
        error: `Response not found for job ${jobId}`,
        error_code: ERR_NOT_FOUND
      };
    }
    try {
      const client = await this.getClient();
      const deliverableUrl = await client.getDeliverableUrl(BigInt(jobId));
      if (deliverableUrl) {
        const data = await this.storage.download(deliverableUrl);
        return { success: true, ...data };
      }
    } catch (error) {
      if (error instanceof RpcRangeLimitError) {
        console.warn(
          `[ERC8183JobOps] get_response(${jobId}) rate-limited: ${describeError(error)}`
        );
        return {
          success: false,
          error: `Deliverable for job ${jobId} temporarily unresolvable (RPC rate limit); retry`,
          error_code: ERR_CHAIN_UNAVAILABLE,
          retryable: true
        };
      }
      console.warn(
        `[ERC8183JobOps] get_response(${jobId}) on-chain fallback failed: ${describeError(error)}`
      );
    }
    if (!statusResult.success || statusResult.status === 2 /* SUBMITTED */ || statusResult.status === 3 /* COMPLETED */) {
      return {
        success: false,
        error: `Deliverable for job ${jobId} temporarily unresolvable; retry`,
        error_code: ERR_CHAIN_UNAVAILABLE,
        retryable: true
      };
    }
    return {
      success: false,
      error: `Response not found for job ${jobId}`,
      error_code: ERR_NOT_FOUND
    };
  }
  // ---------------------------------------------------- verification helper
  /** Check whether a job can be worked by this agent. Returns
   * `{ valid, error?, error_code?, job?, warnings? }`. */
  async verifyJob(jobId) {
    try {
      let jobResult = await this.getJob(jobId);
      if (!jobResult.success) {
        const fields = {
          valid: false,
          error: jobResult.error ?? "Failed to fetch job from chain",
          error_code: jobResult.error_code ?? ERR_INTERNAL
        };
        if (jobResult.retryable) {
          fields.retryable = true;
        }
        return fields;
      }
      const me = this.agentAddressValue.toLowerCase();
      const status = jobResult.status;
      if (status !== 1 /* FUNDED */) {
        const statusName = JobStatus[status] ?? String(status);
        return {
          valid: false,
          error: `Job status is ${statusName}, expected FUNDED`,
          error_code: ERR_WRONG_STATUS
        };
      }
      if (String(jobResult.provider ?? "").toLowerCase() !== me) {
        return {
          valid: false,
          error: "This agent is not the provider for this job",
          error_code: ERR_NOT_ASSIGNED
        };
      }
      const client = await this.getClient();
      if (!this.allowUnroutedJobs) {
        let routerAddress;
        try {
          routerAddress = getAddress2(client.router.address);
        } catch {
          return untrustedRouting("Configured Router address is invalid");
        }
        let evaluator2;
        try {
          evaluator2 = getAddress2(String(jobResult.evaluator));
        } catch {
          return untrustedRouting("Job evaluator is not the configured Router");
        }
        if (evaluator2 !== routerAddress) {
          return untrustedRouting("Job evaluator is not the configured Router");
        }
        let hook;
        try {
          hook = getAddress2(String(jobResult.hook));
        } catch {
          return untrustedRouting("Job hook is not the configured Router");
        }
        if (hook !== routerAddress) {
          return untrustedRouting("Job hook is not the configured Router");
        }
        let policyRaw;
        try {
          policyRaw = await client.router.jobPolicy(BigInt(jobId));
        } catch {
          return _ERC8183JobOps.chainReadError();
        }
        let policy;
        try {
          policy = getAddress2(policyRaw);
        } catch {
          return untrustedRouting("Job is not registered with a Router policy");
        }
        if (policy === getAddress2(ZERO_ADDRESS)) {
          return untrustedRouting("Job is not registered with a Router policy");
        }
        let whitelisted;
        try {
          whitelisted = await client.router.policyWhitelist(policy);
        } catch {
          return _ERC8183JobOps.chainReadError();
        }
        if (!whitelisted) {
          return untrustedRouting(
            "Job policy is not whitelisted by the Router"
          );
        }
      }
      const now = BigInt(Math.floor(Date.now() / 1e3));
      const expiredAt = BigInt(
        jobResult.expiredAt ?? "0"
      );
      if (expiredAt <= now) {
        return {
          valid: false,
          error: "Job has expired",
          error_code: ERR_JOB_EXPIRED
        };
      }
      try {
        const disputeWindow = await client.policy.disputeWindow();
        const submitDeadline = expiredAt - disputeWindow;
        if (now > submitDeadline) {
          return {
            valid: false,
            error: `Submission deadline has passed (expiredAt - disputeWindow = ${submitDeadline}, now = ${now})`,
            error_code: ERR_SUBMIT_DEADLINE_PASSED
          };
        }
      } catch (error) {
        console.warn(
          `[ERC8183JobOps] dispute_window lookup failed; proceeding without submit-deadline check: ${describeError(error)}`
        );
      }
      let rawJobToken;
      try {
        rawJobToken = await client.jobPaymentToken(BigInt(jobId));
      } catch {
        return _ERC8183JobOps.chainReadError();
      }
      let jobToken;
      let jobAsset = null;
      try {
        jobToken = getAddress2(rawJobToken);
        try {
          jobAsset = getAssetByAddress(client.network.chainId, jobToken);
        } catch {
          jobAsset = null;
        }
      } catch {
        return _ERC8183JobOps.jobTokenError();
      }
      let effectiveServicePrice;
      if (this.servicePrices === null) {
        let rawDefaultToken;
        try {
          rawDefaultToken = await client.paymentToken();
        } catch {
          return _ERC8183JobOps.chainReadError();
        }
        let defaultToken;
        try {
          defaultToken = getAddress2(rawDefaultToken);
        } catch {
          return _ERC8183JobOps.jobTokenError();
        }
        if (jobToken !== defaultToken) {
          return _ERC8183JobOps.jobTokenError();
        }
        effectiveServicePrice = this.servicePrice;
      } else {
        if (jobAsset === null || !this.servicePrices.has(jobAsset.assetId)) {
          return _ERC8183JobOps.jobTokenError();
        }
        if (jobToken !== getAsset(client.network.chainId, jobAsset.assetId).address) {
          return _ERC8183JobOps.jobTokenError();
        }
        effectiveServicePrice = this.servicePrices.get(
          jobAsset.assetId
        );
      }
      const description = jobResult.description ?? "";
      let quoteEnvelope = null;
      let quoteResponse = null;
      let hasStructuredDescription = false;
      if (description) {
        try {
          hasStructuredDescription = parseJobDescription(description) !== null;
          if (description.trimStart().startsWith("{")) {
            quoteEnvelope = JSON.parse(description);
            if (quoteEnvelope.response !== null && typeof quoteEnvelope.response === "object" && !Array.isArray(quoteEnvelope.response)) {
              quoteResponse = quoteEnvelope.response;
              hasStructuredDescription = true;
            }
          }
        } catch (error) {
          return {
            valid: false,
            error: `Malformed job description: ${describeError(error)}`,
            error_code: ERR_DESCRIPTION_INVALID
          };
        }
      }
      const hasSignatureMaterial = quoteEnvelope !== null && (quoteEnvelope.negotiation_hash !== void 0 || quoteEnvelope.provider_sig !== void 0);
      if (!this.allowUnsignedJobs || hasSignatureMaterial) {
        if (!hasStructuredDescription || quoteEnvelope === null) {
          return {
            valid: false,
            error: "Job description does not contain a signed negotiation quote",
            error_code: ERR_QUOTE_INVALID
          };
        }
        const negotiatedAt = quoteResponse ? quoteEnvelope.negotiated_at || quoteResponse.negotiated_at : quoteEnvelope.negotiated_at;
        const quoteExpiresAt = quoteResponse ? quoteEnvelope.quote_expires_at || quoteResponse.quote_expires_at : quoteEnvelope.quote_expires_at;
        if (quoteEnvelope.negotiation_hash === void 0 || quoteEnvelope.provider_sig === void 0 || negotiatedAt === void 0 || negotiatedAt === null || quoteExpiresAt === void 0 || quoteExpiresAt === null || quoteEnvelope.chain_id === void 0) {
          return {
            valid: false,
            error: "Signed negotiation quote is missing hash, signature, negotiated time, expiry, or chain binding",
            error_code: ERR_QUOTE_INVALID
          };
        }
        if (typeof negotiatedAt !== "number" || !Number.isSafeInteger(negotiatedAt) || negotiatedAt < 0 || typeof quoteExpiresAt !== "number" || !Number.isSafeInteger(quoteExpiresAt) || quoteExpiresAt <= negotiatedAt || quoteExpiresAt - negotiatedAt > NegotiationHandler.MAX_QUOTE_TTL_SECONDS) {
          return {
            valid: false,
            error: `Signed negotiation quote window must be at most ${NegotiationHandler.MAX_QUOTE_TTL_SECONDS} seconds`,
            error_code: ERR_QUOTE_INVALID
          };
        }
        const contentError = quoteContentError(quoteEnvelope);
        if (contentError)
          return {
            valid: false,
            error: contentError,
            error_code: ERR_QUOTE_INVALID
          };
        const signed = signedContent(quoteEnvelope);
        const signedPriceRaw = signed.price;
        if (typeof signedPriceRaw !== "string" || !/^\d+$/.test(signedPriceRaw)) {
          return {
            valid: false,
            error: "Signed negotiation quote contains an invalid price",
            error_code: ERR_QUOTE_INVALID
          };
        }
        const signedPrice = BigInt(signedPriceRaw);
        const fundedBudget = BigInt(
          jobResult.budget ?? "0"
        );
        if (fundedBudget < signedPrice) {
          return {
            valid: false,
            error: `Job budget (${fundedBudget}) is below signed quote price (${signedPrice})`,
            error_code: ERR_BUDGET_TOO_LOW
          };
        }
        const signedCurrencyRaw = signed.currency;
        let signedCurrency;
        try {
          if (typeof signedCurrencyRaw !== "string") {
            throw new Error("currency is not a string");
          }
          signedCurrency = getAddress2(signedCurrencyRaw);
        } catch {
          return {
            valid: false,
            error: "Signed negotiation quote contains an invalid currency",
            error_code: ERR_QUOTE_INVALID
          };
        }
        if (signedCurrency !== jobToken) {
          return _ERC8183JobOps.jobTokenError();
        }
        if (fundedBudget < effectiveServicePrice)
          return {
            valid: false,
            error: "Job budget is below service price",
            error_code: ERR_BUDGET_TOO_LOW
          };
        const key = `${jobId}:${quoteEnvelope.negotiation_hash}`;
        const cachedBlock = this.fundedBlocks.get(key);
        const fundedBlock = cachedBlock && performance.now() < cachedBlock.expires ? cachedBlock.block : await client.getJobFundedBlock(BigInt(jobId), {
          negotiatedAt,
          quoteExpiresAt
        });
        if (fundedBlock !== null) {
          this.fundedBlocks.delete(key);
          this.fundedBlocks.set(key, {
            expires: cachedBlock && performance.now() < cachedBlock.expires ? cachedBlock.expires : performance.now() + 6e4,
            block: fundedBlock
          });
          while (this.fundedBlocks.size > 1024) {
            const oldest = this.fundedBlocks.keys().next().value;
            if (oldest !== void 0) this.fundedBlocks.delete(oldest);
          }
        }
        if (fundedBlock === null) {
          return {
            valid: false,
            error: `Job ${jobId} was not funded inside the signed quote window`,
            error_code: ERR_QUOTE_INVALID
          };
        }
        const verdict = await verifyQuoteSignature({
          envelope: quoteEnvelope,
          provider: getAddress2(String(jobResult.provider)),
          publicClient: client.publicClient,
          expectedVerifyingContract: client.commerce.address,
          blockNumber: fundedBlock
        });
        if (!verdict.valid) {
          return {
            valid: false,
            error: `Provider quote rejected: ${verdict.reason}`,
            error_code: ERR_QUOTE_INVALID
          };
        }
        const authenticated = { ...verdict.signedContent };
        authenticated.negotiation_hash = quoteEnvelope.negotiation_hash;
        authenticated.provider_sig = quoteEnvelope.provider_sig;
        jobResult = { ...jobResult, description: canonicalJson(authenticated) };
      }
      if (effectiveServicePrice > 0n) {
        const budget = BigInt(jobResult.budget ?? "0");
        if (budget < effectiveServicePrice) {
          const decimals = jobAsset?.decimals ?? await client.tokenDecimals(jobToken);
          return {
            valid: false,
            error: `Job budget (${budget}) is below agent's service price (${effectiveServicePrice})`,
            error_code: ERR_BUDGET_TOO_LOW,
            service_price: effectiveServicePrice.toString(),
            decimals
          };
        }
      }
      const warnings = [];
      const evaluator = String(jobResult.evaluator ?? "").toLowerCase();
      const clientAddr = String(jobResult.client ?? "").toLowerCase();
      if (evaluator === clientAddr) {
        warnings.push({
          code: "CLIENT_AS_EVALUATOR",
          message: "Evaluator equals client \u2014 client can self-reject and refund after you submit."
        });
      }
      return {
        valid: true,
        job: jobResult,
        warnings: warnings.length > 0 ? warnings : null
      };
    } catch (error) {
      console.error(
        `[ERC8183JobOps] verify_job(${jobId}) failed: ${describeError(error)}`
      );
      const isNet = isTransientRpcError(error);
      return {
        valid: false,
        error: isNet ? "Temporary chain/RPC error" : "Failed to verify job",
        error_code: isNet ? ERR_CHAIN_UNAVAILABLE : ERR_INTERNAL,
        retryable: !isRevertError(error)
      };
    }
  }
  // ----------------------------------------------------- pending-job scanner
  async multicallScan(jobIds) {
    if (jobIds.length === 0) {
      return { success: true, jobs: [] };
    }
    const client = await this.getClient();
    const me = this.agentAddressValue.toLowerCase();
    const jobs = await client.commerce.getJobsBatch(
      jobIds.map((id) => BigInt(id))
    );
    const now = BigInt(Math.floor(Date.now() / 1e3));
    const pending = [];
    for (const job of jobs) {
      if (job === null) {
        continue;
      }
      const id = Number(job.id);
      if (job.provider.toLowerCase() !== me) {
        this.pendingOpenIds.delete(id);
        continue;
      }
      if (job.status === 1 /* FUNDED */ && job.expiredAt > now) {
        pending.push({
          success: true,
          jobId: id,
          client: job.client,
          provider: job.provider,
          evaluator: job.evaluator,
          description: job.description,
          // Stringified for JSON transport (see getJob).
          budget: job.budget.toString(),
          expiredAt: job.expiredAt.toString(),
          status: job.status,
          hook: job.hook,
          deliverable: job.deliverable
        });
        this.pendingOpenIds.delete(id);
      } else if (job.status === 0 /* OPEN */) {
        this.pendingOpenIds.add(id);
      } else {
        this.pendingOpenIds.delete(id);
      }
    }
    return { success: true, jobs: pending };
  }
  async startupScan() {
    const client = await this.getClient();
    let counter;
    try {
      counter = await client.commerce.jobCounter();
    } catch (error) {
      console.warn(
        `[ERC8183JobOps] startup scan counter failed: ${describeError(error)}`
      );
      this.startupScanDone = true;
      return { success: false, ...excErrorFields(error), jobs: [] };
    }
    if (counter === 0n) {
      this.startupScanDone = true;
      return { success: true, jobs: [] };
    }
    const ids = Array.from({ length: Number(counter) }, (_, i) => i + 1);
    const result = await this.multicallScan(ids);
    this.lastKnownCounter = Number(counter);
    this.startupScanDone = true;
    console.info(
      `[ERC8183JobOps] Startup scan: ${result.jobs.length} pending of ${counter} total (agent=${this.agentAddressValue})`
    );
    return result;
  }
  /** Return funded, non-expired jobs assigned to this provider. */
  async getPendingJobs() {
    try {
      if (!this.startupScanDone) {
        return await this.startupScan();
      }
      const client = await this.getClient();
      const counter = await client.commerce.jobCounter();
      const scanSet = /* @__PURE__ */ new Set();
      if (Number(counter) > this.lastKnownCounter) {
        for (let i = this.lastKnownCounter + 1; i <= Number(counter); i++) {
          scanSet.add(i);
        }
      }
      for (const id of this.pendingOpenIds) {
        scanSet.add(id);
      }
      if (scanSet.size === 0) {
        return { success: true, jobs: [] };
      }
      const result = await this.multicallScan(
        [...scanSet].sort((a, b) => a - b)
      );
      this.lastKnownCounter = Number(counter);
      return result;
    } catch (error) {
      console.error(
        `[ERC8183JobOps] get_pending_jobs failed: ${describeError(error)}`
      );
      return { success: false, ...excErrorFields(error), jobs: [] };
    }
  }
  /**
   * Return SUBMITTED jobs assigned to this provider (opt-in auto-settle).
   *
   * Unlike {@link getPendingJobs} (FUNDED, incremental cursor), this does a
   * full scan each call — SUBMITTED jobs sit awaiting the dispute window, so
   * there is no monotonic cursor. Each entry includes `submittedAt` so the
   * caller can check the window exactly instead of approximating it with
   * `expiredAt`.
   */
  async getSubmittedJobs() {
    try {
      const client = await this.getClient();
      const me = this.agentAddressValue.toLowerCase();
      const counter = await client.commerce.jobCounter();
      if (counter === 0n) {
        return { success: true, jobs: [] };
      }
      const ids = Array.from(
        { length: Number(counter) },
        (_, i) => BigInt(i + 1)
      );
      const jobs = await client.commerce.getJobsBatch(ids);
      const submitted = jobs.filter(
        (job) => job !== null && job.provider.toLowerCase() === me && job.status === 2 /* SUBMITTED */
      ).map((job) => {
        const j = job;
        return {
          jobId: Number(j.id),
          client: j.client,
          provider: j.provider,
          evaluator: j.evaluator,
          description: j.description,
          // Stringified for JSON transport (see getJob).
          budget: j.budget.toString(),
          expiredAt: j.expiredAt.toString(),
          submittedAt: j.submittedAt.toString(),
          status: j.status,
          hook: j.hook,
          deliverable: j.deliverable
        };
      });
      return { success: true, jobs: submitted };
    } catch (error) {
      console.error(
        `[ERC8183JobOps] get_submitted_jobs failed: ${describeError(error)}`
      );
      return { success: false, ...excErrorFields(error), jobs: [] };
    }
  }
};
function waitForAbortOrTimeout(signal, ms) {
  if (signal.aborted) {
    return Promise.resolve(true);
  }
  return new Promise((resolve) => {
    const onAbort = () => {
      cleanup();
      resolve(true);
    };
    const timer = setTimeout(() => {
      cleanup();
      resolve(false);
    }, ms);
    function cleanup() {
      clearTimeout(timer);
      signal.removeEventListener("abort", onAbort);
    }
    signal.addEventListener("abort", onAbort);
  });
}
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
async function fundedJobWatcher(jobOps, onFunded, opts = {}) {
  const interval = opts.interval ?? 30;
  const stop = opts.stop;
  const maxAttempts = opts.maxAttempts ?? 5;
  if (!Number.isSafeInteger(maxAttempts) || maxAttempts <= 0)
    throw new Error("maxAttempts must be a positive integer");
  const attempts = /* @__PURE__ */ new Map();
  const seen = /* @__PURE__ */ new Set();
  const retry = /* @__PURE__ */ new Set();
  async function fire(job) {
    const jobId = job.jobId;
    attempts.set(jobId, (attempts.get(jobId) ?? 0) + 1);
    let verification;
    try {
      verification = await jobOps.verifyJob(jobId);
    } catch (error) {
      console.error(
        `[fundedJobWatcher] verifyJob(${jobId}) failed; will retry: ${describeError(error)}`
      );
      retry.add(jobId);
      return;
    }
    if (!verification.valid) {
      if (verification.retryable) {
        retry.add(jobId);
      } else {
        retry.delete(jobId);
        seen.add(jobId);
      }
      console.warn(
        `[fundedJobWatcher] rejected job ${jobId}${verification.retryable ? "; will retry" : ""}: ${String(verification.error ?? "verification failed")}`
      );
      return;
    }
    let result;
    try {
      result = await onFunded(verification.job);
    } catch (error) {
      console.error(
        `[fundedJobWatcher] onFunded(${jobId}) failed; will retry: ${describeError(error)}`
      );
      retry.add(jobId);
      return;
    }
    const wantsRetry = result === false || typeof result === "object" && result !== null && Boolean(result.retry);
    if (wantsRetry) {
      retry.add(jobId);
    } else {
      retry.delete(jobId);
      seen.add(jobId);
    }
  }
  while (true) {
    try {
      for (const jobId of [...retry]) {
        if ((attempts.get(jobId) ?? 0) >= maxAttempts) {
          retry.delete(jobId);
          seen.add(jobId);
          console.warn(`[fundedJobWatcher] attempt limit reached for ${jobId}`);
          continue;
        }
        let fresh;
        try {
          fresh = await jobOps.getJob(jobId);
        } catch {
          attempts.set(jobId, (attempts.get(jobId) ?? 0) + 1);
          continue;
        }
        if (!fresh.success) {
          attempts.set(jobId, (attempts.get(jobId) ?? 0) + 1);
          continue;
        }
        const status = fresh.status;
        const expiredAt = BigInt(
          fresh.expiredAt ?? "0"
        );
        if (status !== 1 /* FUNDED */ || expiredAt <= BigInt(Math.floor(Date.now() / 1e3))) {
          retry.delete(jobId);
          continue;
        }
        await fire(fresh);
      }
      const result = await jobOps.getPendingJobs();
      if (result.success) {
        for (const job of result.jobs ?? []) {
          const jobId = job.jobId;
          if (seen.has(jobId) || retry.has(jobId)) {
            continue;
          }
          await fire(job);
        }
      } else {
        console.warn(`[fundedJobWatcher] poll error: ${result.error}`);
      }
    } catch (error) {
      console.error(
        `[fundedJobWatcher] iteration failed: ${describeError(error)}`
      );
    }
    if (stop) {
      const aborted = await waitForAbortOrTimeout(stop, interval * 1e3);
      if (aborted) {
        return;
      }
    } else {
      await sleep(interval * 1e3);
    }
  }
}
export {
  CommerceClient,
  DEFAULT_APPROVE_FLOOR_UNITS,
  DeliverableManifest,
  DescriptionTooLongError,
  ERC8183Client,
  ERC8183Config,
  ERC8183JobOps,
  ERC8183_ENV_PREFIX,
  ERC8183_PAYMASTER_CHAIN_IDS,
  ERR_BUDGET_TOO_LOW,
  ERR_CHAIN_UNAVAILABLE,
  ERR_DESCRIPTION_INVALID,
  ERR_INTERNAL,
  ERR_JOB_EXPIRED,
  ERR_JOB_TOKEN_MISMATCH,
  ERR_NOT_ASSIGNED,
  ERR_NOT_FOUND,
  ERR_PAYLOAD_TOO_LARGE,
  ERR_QUOTE_INVALID,
  ERR_SUBMIT_DEADLINE_PASSED,
  ERR_TX_PENDING,
  ERR_TX_UNVERIFIED,
  ERR_WRONG_STATUS,
  JobDescription,
  JobPaymentTokenMismatchError,
  JobStatus,
  MAX_DESCRIPTION_BYTES,
  NegotiationHandler,
  NegotiationRequest,
  NegotiationResponse,
  NegotiationResult,
  PolicyClient,
  QuoteSigningError,
  REASON_APPROVED,
  REASON_REJECTED,
  ReasonCode,
  RouterClient,
  SCHEMA_VERSION,
  TermSpecification,
  Verdict,
  ZERO_ADDRESS,
  ZERO_REASON,
  buildDescriptionContent,
  buildJobDescription,
  excErrorFields,
  fundedJobWatcher,
  getErc8183Config,
  parseJobDescription,
  resolveErc8183Network,
  sanitizeForClaim,
  verifyQuoteSignature
};
