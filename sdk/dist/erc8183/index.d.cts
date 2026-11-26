import { E as ERC8183Client } from '../negotiation-CHGfJDK1.cjs';
export { C as CommerceClient, a as CommerceClientOpts, b as CreateJobFacadeOpts, c as CreateJobOpts, d as CreateJobResult, e as CreateJobWithTokenFacadeOpts, f as CreateJobWithTokenOpts, D as DEFAULT_APPROVE_FLOOR_UNITS, g as DeliverableManifest, h as DeliverableManifestOpts, i as DeliverableResponse, j as DescriptionTooLongError, k as ERC8183ClientCreateOpts, l as ERC8183_PAYMASTER_CHAIN_IDS, F as FromErc8183ClientMultiOpts, m as FromErc8183ClientOpts, n as FundOpts, G as GetDeliverableUrlFacadeOpts, o as GetDeliverableUrlOpts, p as GetJobFundedBlockOpts, J as Job, q as JobCreatedEvent, r as JobDescription, s as JobDescriptionOpts, t as JobFinalisedEvent, u as JobFundedEvent, v as JobRegisteredEvent, w as JobSettledEvent, x as JobStatus, y as JobSubmittedEvent, M as MAX_DESCRIPTION_BYTES, z as MessageSigner, N as NegotiateOpts, A as NegotiationHandler, B as NegotiationHandlerOpts, H as NegotiationRequest, I as NegotiationRequestOpts, K as NegotiationResponse, L as NegotiationResponseOpts, O as NegotiationResult, P as NegotiationResultOpts, Q as PolicyClient, R as PolicyClientOpts, S as QuoteSigVerdict, T as QuoteSigner, U as QuoteSigningError, V as REASON_APPROVED, W as REASON_REJECTED, X as ReasonCode, Y as ReasonCodeValue, Z as RouterClient, _ as RouterClientOpts, $ as SCHEMA_VERSION, a0 as SubmitOptParams, a1 as TermSpecification, a2 as TermSpecificationOpts, a3 as TokenMetadata, a4 as TokenReference, a5 as Verdict, a6 as VerifyNegotiationQuoteOpts, a7 as VerifyQuoteSignatureOpts, a8 as ZERO_ADDRESS, a9 as ZERO_REASON, aa as buildDescriptionContent, ab as buildJobDescription, ac as parseJobDescription, ad as sanitizeForClaim, ae as verifyQuoteSignature } from '../negotiation-CHGfJDK1.cjs';
import { N as NetworkConfig } from '../config-2LOSqmz9.cjs';
import { S as StorageProvider } from '../storageProvider-DXZ6bKl7.cjs';
import { W as WalletProvider } from '../walletProvider-CVVmoGQI.cjs';
import { A as AssetId } from '../assets-CnGv4FU7.cjs';
export { J as JobPaymentTokenMismatchError } from '../errors-BoU9VE6z.cjs';
import 'viem';

/**
 * `ERC8183Config` — ERC-8183 agent configuration (v1).
 *
 * Bundles the wallet + network plumbing every agent needs (mirroring
 * Python's `AgentConfig` base) with the three ERC-8183-specific concerns:
 *
 * - `storage`      — off-chain deliverable store.
 * - `servicePrice` — minimum budget (in raw token units) this provider
 *   will accept; used by `ERC8183JobOps.verifyJob` (`budget_too_low`) and
 *   by the `NegotiationHandler` to advertise a floor in quotes.
 * - `agentUrl`     — public base URL of this agent (required when storage
 *   returns a `file://` scheme).
 *
 * Contract-address overrides are NOT fields on this class. Use either:
 *
 * - Env vars `ERC8183_COMMERCE_ADDRESS` / `ERC8183_ROUTER_ADDRESS` /
 *   `ERC8183_POLICY_ADDRESS` (applied in {@link ERC8183Config.effectiveNetwork}).
 * - A pre-built `NetworkConfig` passed as `network` (fully explicit — env
 *   overrides are ignored in this mode).
 *
 * Wallet convenience: `privateKey` + `walletPassword` auto-wrap into an
 * `EVMWalletProvider`; both are cleared (kept at `""`) after construction
 * regardless of what was passed in — no plaintext secret material survives
 * as an instance field (INVARIANT).
 *
 * Env var surface (module-scoped, `ERC8183_` prefix)
 * ---------------------------------------------------
 *   ERC8183_COMMERCE_ADDRESS — override commerce_contract
 *   ERC8183_ROUTER_ADDRESS   — override router_contract
 *   ERC8183_POLICY_ADDRESS   — override policy_contract
 *   ERC8183_SERVICE_PRICE    — minimum budget floor (raw token units)
 *   ERC8183_AGENT_URL        — public base URL of this agent, e.g.
 *                              "http://host:8003/erc8183" (required when
 *                              storage returns file:// scheme)
 *
 * Global env vars: NETWORK / PRIVATE_KEY / WALLET_PASSWORD / WALLET_ADDRESS
 * / WALLET_KIND. With `WALLET_KIND=turnkey` the wallet is built from the
 * `TURNKEY_*` env vars (`TURNKEY_API_PUBLIC_KEY`, `TURNKEY_API_PRIVATE_KEY`,
 * `TURNKEY_ORG_ID`, `TURNKEY_SIGN_WITH`, optional `TURNKEY_API_BASE_URL`)
 * and WALLET_PASSWORD is not required.
 *
 * Payment token address is NOT configurable — it is immutable on the
 * Commerce kernel and fetched at runtime via `ERC8183Client.paymentToken`.
 *
 * Port of `python/bnbagent/erc8183/config.py` (+ the wallet/network fields
 * of `python/bnbagent/core/config.py::AgentConfig`, which has no standalone
 * TypeScript port yet).
 */

/** Constructor options for {@link ERC8183Config}. */
interface ERC8183ConfigOpts {
    /** Preset name (`"bsc-testnet"`) or a concrete `NetworkConfig`. Defaults
     * to `"bsc-testnet"`. */
    network?: string | NetworkConfig;
    /** `WalletProvider` that owns all signing. Preferred when the caller
     * already has a provider; raw keys never need to be handled directly. */
    walletProvider?: WalletProvider | null;
    /** Auto-wrapped into `EVMWalletProvider` (requires `walletPassword`).
     * Cleared after construction — never survives as a field value. */
    privateKey?: string;
    /** Password for the `EVMWalletProvider` keystore. Cleared after
     * construction. */
    walletPassword?: string;
    /** Select a specific wallet from the keystore directory (by address). */
    walletAddress?: string;
    /** Select the wallet backend: `"evm"` / `""` (keystore), `"twak"`
     * (self-broadcasting CLI) or `"turnkey"` (remote enclave signer, built
     * from the `TURNKEY_*` env vars) — anything else throws. Advisory
     * metadata only when `walletProvider` is supplied directly. */
    walletKind?: string;
    /** Off-chain storage for deliverables. */
    storage?: StorageProvider | null;
    /** Minimum budget floor, raw token units (stringified int). */
    servicePrice?: string;
    /** Public base URL of this agent. */
    agentUrl?: string | null;
    /** Test-only override for the EVM keystore directory (defaults to
     * `~/.bnbagent/wallets`); not part of the Python surface. */
    walletsDir?: string;
}
/**
 * Configuration for an ERC-8183 agent (typically a provider).
 */
declare class ERC8183Config {
    readonly network: string | NetworkConfig;
    readonly walletProvider: WalletProvider | null;
    /** Always `""` after construction (INVARIANT: no plaintext secrets
     * survive construction — the raw value is only ever held in a local
     * variable while wrapping into `walletProvider`). */
    readonly privateKey: string;
    /** Always `""` after construction, same invariant as {@link privateKey}. */
    readonly walletPassword: string;
    readonly walletAddress: string;
    readonly walletKind: string;
    readonly storage: StorageProvider | null;
    readonly servicePrice: string;
    readonly agentUrl: string | null;
    constructor(opts?: ERC8183ConfigOpts);
    toString(): string;
    private walletInfoRepr;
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
    get effectiveNetwork(): NetworkConfig;
    get effectiveRpcUrl(): string;
    get effectiveChainId(): number;
    get effectiveCommerceAddress(): string;
    get effectiveRouterAddress(): string;
    get effectivePolicyAddress(): string;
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
    static fromEnv(storage?: StorageProvider): ERC8183Config;
    static fromEnvOptional(): ERC8183Config | null;
}

/**
 * ERC-8183 protocol specific configuration.
 *
 * Env surface (module-scoped, `ERC8183_` prefix):
 *   ERC8183_COMMERCE_ADDRESS — override commerce_contract
 *   ERC8183_ROUTER_ADDRESS   — override router_contract
 *   ERC8183_POLICY_ADDRESS   — override policy_contract
 *
 * Port of `python/bnbagent/erc8183/constants.py`.
 */

/** Env var prefix shared by every ERC-8183-scoped override. */
declare const ERC8183_ENV_PREFIX = "ERC8183_";
/**
 * Get ERC-8183 network configuration lazily.
 *
 * Applies `ERC8183_*_ADDRESS` env overrides (when set) on top of the
 * resolved network preset. Global `RPC_URL` overrides are handled inside
 * `resolveNetwork`. Keys mirror the Python dict (`snake_case`) so tooling
 * that consumes this across both SDKs stays byte-identical.
 */
declare function getErc8183Config(network?: string | NetworkConfig): Record<string, unknown>;
/**
 * Resolve `network` to a `NetworkConfig` with the ERC-8183 env overlay.
 *
 * String preset → the `ERC8183_*_ADDRESS` env overrides are applied on top
 * of the resolved preset (how a QA/staging contract stack is targeted
 * without code changes). Concrete `NetworkConfig` object → returned as
 * resolved; the caller takes full control and env overrides are ignored.
 */
declare function resolveErc8183Network(network?: string | NetworkConfig): NetworkConfig;

/**
 * `ERC8183JobOps` — headless job-lifecycle operations for a provider agent,
 * plus `fundedJobWatcher`, a signer-free polling loop that detects newly
 * funded jobs.
 *
 * Every write path (`submitResult`) and read path (`getJob`, `getResponse`,
 * `verifyJob`, `getPendingJobs`, `getSubmittedJobs`) returns a plain result
 * object instead of throwing, so a serving layer (HTTP handler, CLI, cron
 * job) can map `error_code` to its own protocol without unwrapping
 * exceptions. `error_code` values are stable, transport-neutral strings —
 * this module has no transport of its own.
 *
 * Retry contract: an error envelope carries `retryable: true` only for
 * transient failures (`chain_unavailable`, `internal_error`); its absence
 * means the failure is permanent and retrying cannot succeed.
 * Transaction-state exceptions are NOT retryable: a blind retry could
 * double-broadcast. They carry `tx_hash` so the caller can reconcile the
 * transaction explicitly.
 *
 * Seller verification is strict by default: a FUNDED job must contain a
 * provider-signed quote that was still valid at its indexed `JobFunded`
 * block. Altered or unsigned descriptions never reach fulfillment.
 *
 * Port of `python/bnbagent/erc8183/job_ops.py`.
 */

declare const ERR_BUDGET_TOO_LOW = "budget_too_low";
declare const ERR_NOT_ASSIGNED = "not_assigned";
declare const ERR_NOT_FOUND = "not_found";
declare const ERR_JOB_EXPIRED = "job_expired";
declare const ERR_WRONG_STATUS = "wrong_status";
declare const ERR_DESCRIPTION_INVALID = "description_invalid";
declare const ERR_QUOTE_INVALID = "quote_invalid";
declare const ERR_JOB_TOKEN_MISMATCH = "job_token_mismatch";
declare const ERR_SUBMIT_DEADLINE_PASSED = "submit_deadline_passed";
declare const ERR_PAYLOAD_TOO_LARGE = "payload_too_large";
declare const ERR_INTERNAL = "internal_error";
declare const ERR_CHAIN_UNAVAILABLE = "chain_unavailable";
declare const ERR_TX_PENDING = "tx_pending";
declare const ERR_TX_UNVERIFIED = "tx_unverified";
/**
 * Safe `{ error, error_code }` fields for an exception.
 *
 * Transport errors are replaced by a generic message and any URL-shaped
 * token is redacted (RPC endpoints embed API keys in the path); other
 * messages (e.g. revert reasons) pass through. `error_code` is
 * `chain_unavailable` for transient chain/RPC trouble, `internal_error`
 * otherwise — both retryable. A raw JSON-RPC error code (e.g. `-32005`),
 * when present, rides along separately as `rpc_error_code` — never mixed
 * into `error_code`.
 *
 * Transaction-state exceptions are NOT retryable: a blind retry could risk a
 * double-broadcast. {@link TransactionPendingError} is reported as
 * `tx_pending`; {@link RelaySubmissionUnverifiedError} as `tx_unverified`.
 * Both carry `tx_hash` for explicit reconciliation.
 */
declare function excErrorFields(exc: unknown): Record<string, unknown>;
/** Generic result bag returned by every `ERC8183JobOps` method. The
 * error-envelope wire keys stay `snake_case` (`error_code`, `tx_hash`,
 * `retryable`, `rpc_error_code`) so the failure shape survives JSON transport
 * unchanged; everything else is open-ended (`jobs`, `job`, `warnings`,
 * `deliverable`, ...).
 *
 * Note the two distinct tx-hash fields, on mutually exclusive branches:
 * `txHash` (camelCase, the declared member below) is the SUCCESS-path field,
 * set by `submitResult` on a successful `submit`. `tx_hash` (snake_case) is
 * the error-envelope field `excErrorFields` attaches on a
 * `TransactionPendingError` FAILURE; it is not a declared member and rides
 * the index signature. Don't collapse them — they carry different semantics
 * on different paths. */
interface OpResult {
    success?: boolean;
    valid?: boolean;
    error?: string;
    error_code?: string;
    retryable?: boolean;
    txHash?: string;
    [key: string]: unknown;
}
/** Options accepted by {@link ERC8183JobOps.create}. */
interface ERC8183JobOpsCreateOpts {
    /** Provider signing material. Required for `submitResult`; omit for a
     * read/poll-only instance built from `providerAddress`. */
    walletProvider?: WalletProvider | null;
    /** Preset name or a `NetworkConfig` for custom deployments. Defaults to
     * `"bsc-testnet"`. */
    network?: string | NetworkConfig;
    /** Agent address for a keyless read/poll-only instance. Required when
     * `walletProvider` is omitted. */
    providerAddress?: string;
    /** Optional off-chain storage for deliverable payloads. */
    storageProvider?: StorageProvider | null;
    /** Minimum acceptable budget in token raw units. Used by `verifyJob` to
     * reject under-priced jobs (`budget_too_low`). */
    servicePrice?: bigint;
    /** Canonical AssetId to minimum atomic-unit budget for multi-token sellers. */
    servicePrices?: Readonly<Partial<Record<AssetId, bigint>>>;
    /** Public base URL of this agent (required when storage returns a
     * `file://` URL). */
    agentUrl?: string | null;
    /**
     * Unsafe compatibility escape hatch for legacy jobs that did not carry a
     * signed negotiation quote. Defaults to false: seller verification is
     * fail-closed before any work or submission begins.
     */
    allowUnsignedJobs?: boolean;
    /** Cache failed response lookups for this many seconds (default 5; 0 disables). */
    responseCacheTtl?: number;
    /** Maximum cached failures (default 1024). */
    responseCacheMaxEntries?: number;
    /** Maximum active distinct response lookups (default 8). */
    responseMaxInflight?: number;
    /**
     * Unsafe compatibility escape hatch for legacy jobs that were not settled
     * through the configured Router. Defaults to false.
     */
    allowUnroutedJobs?: boolean;
}
/**
 * Headless job-lifecycle operations for a provider agent.
 *
 * Construct via the async {@link ERC8183JobOps.create} factory (keeps the
 * async-factory convention shared with {@link ERC8183Client}, even though
 * construction itself performs no I/O — the underlying `ERC8183Client` is
 * built lazily on first use).
 */
declare class ERC8183JobOps {
    private readonly walletProvider;
    private readonly agentAddressValue;
    private readonly network;
    private readonly storage;
    private readonly servicePrice;
    private readonly servicePrices;
    private readonly agentUrl;
    private readonly allowUnsignedJobs;
    private readonly responseCacheTtl;
    private readonly responseCacheMaxEntries;
    private readonly responseMaxInflight;
    private readonly responseMisses;
    private readonly fundedBlocks;
    private readonly responseSuccesses;
    private responseSuccessBytes;
    private readonly responseTasks;
    private readonly allowUnroutedJobs;
    private client;
    private readonly deliverableUrls;
    private lastKnownCounter;
    private startupScanDone;
    private readonly pendingOpenIds;
    private constructor();
    static create(opts?: ERC8183JobOpsCreateOpts): Promise<ERC8183JobOps>;
    private static validateServicePrices;
    private static jobTokenError;
    private static chainReadError;
    get agentAddress(): `0x${string}`;
    /** The underlying `ERC8183Client`, or `null` if it has not been built
     * yet (built lazily by the first async method call). */
    get erc8183Client(): ERC8183Client | null;
    private getClient;
    /**
     * Return a URL that is reachable by client/voter.
     *
     * Non-`file://` URLs (`ipfs://`, `https://`, ...) are passed through
     * unchanged. `file://` (or empty) URLs fall back to the agent's own HTTP
     * endpoint `{agentUrl}/job/{jobId}/response`. Throws when the fallback is
     * needed but `agentUrl` was not configured.
     */
    private publicDeliverableUrl;
    /**
     * Build a structured deliverable, upload it, and call `submit` on-chain.
     *
     * The on-chain `deliverable` (bytes32) is
     * `DeliverableManifest.manifestHash()` — keccak256 of the canonical
     * manifest JSON (all fields, not just content). The full manifest JSON is
     * uploaded to storage and its URL is passed as `optParams` so verifiers
     * can fetch, re-hash, and confirm integrity.
     */
    submitResult(jobId: number, responseContent: string, metadata?: Record<string, unknown>): Promise<OpResult>;
    getJob(jobId: number): Promise<OpResult>;
    getJobStatus(jobId: number): Promise<OpResult>;
    /** Retrieve a deliverable with bounded, shared per-job lookup work. */
    getResponse(jobId: number): Promise<OpResult>;
    private getResponseUncached;
    /** Check whether a job can be worked by this agent. Returns
     * `{ valid, error?, error_code?, job?, warnings? }`. */
    verifyJob(jobId: number): Promise<OpResult>;
    private multicallScan;
    private startupScan;
    /** Return funded, non-expired jobs assigned to this provider. */
    getPendingJobs(): Promise<OpResult>;
    /**
     * Return SUBMITTED jobs assigned to this provider (opt-in auto-settle).
     *
     * Unlike {@link getPendingJobs} (FUNDED, incremental cursor), this does a
     * full scan each call — SUBMITTED jobs sit awaiting the dispute window, so
     * there is no monotonic cursor. Each entry includes `submittedAt` so the
     * caller can check the window exactly instead of approximating it with
     * `expiredAt`.
     */
    getSubmittedJobs(): Promise<OpResult>;
}
/** Options accepted by {@link fundedJobWatcher}. */
interface FundedJobWatcherOpts {
    /** Poll interval in seconds. Default `30`. */
    interval?: number;
    /** Ends the loop when aborted; otherwise it runs until the process exits. */
    stop?: AbortSignal;
    /** Maximum attempts per job, including transient retry reads (default 5). */
    maxAttempts?: number;
}
/**
 * Poll `jobOps.getPendingJobs()`, verify each provider quote, and fire
 * `onFunded(job)` only for a valid FUNDED job.
 *
 * Signer-free detection loop for keyless services: it NEVER submits or
 * settles — the caller decides what to do (e.g. delegate signing to a
 * separate agent). `onFunded` may be sync or async.
 *
 * Retry contract: quote verification happens before seller work starts.
 * Permanent verification failures are dropped; transient verification
 * failures, `onFunded` throwing, or `onFunded` returning `false` /
 * `{ retry: true }`, mark the job for retry on the next tick (after
 * re-checking on-chain that it is still FUNDED and unexpired —
 * `getPendingJobs` reports each job only once, so retries are re-validated
 * via `getJob`). Attempts stop at `maxAttempts` (default 5), or when the job
 * leaves FUNDED or expires. Failed retry reads also consume attempts.
 * Any other return value (incl. `undefined`) keeps fire-once
 * behavior. Pass an `AbortSignal` as `stop` to end the loop; otherwise it
 * runs until cancelled.
 */
declare function fundedJobWatcher(jobOps: ERC8183JobOps, onFunded: (job: Record<string, unknown>) => unknown | Promise<unknown>, opts?: FundedJobWatcherOpts): Promise<void>;

export { ERC8183Client, ERC8183Config, type ERC8183ConfigOpts, ERC8183JobOps, type ERC8183JobOpsCreateOpts, ERC8183_ENV_PREFIX, ERR_BUDGET_TOO_LOW, ERR_CHAIN_UNAVAILABLE, ERR_DESCRIPTION_INVALID, ERR_INTERNAL, ERR_JOB_EXPIRED, ERR_JOB_TOKEN_MISMATCH, ERR_NOT_ASSIGNED, ERR_NOT_FOUND, ERR_PAYLOAD_TOO_LARGE, ERR_QUOTE_INVALID, ERR_SUBMIT_DEADLINE_PASSED, ERR_TX_PENDING, ERR_TX_UNVERIFIED, ERR_WRONG_STATUS, type FundedJobWatcherOpts, type OpResult, excErrorFields, fundedJobWatcher, getErc8183Config, resolveErc8183Network };
