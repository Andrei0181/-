import { A as AssetId } from './assets-CnGv4FU7.cjs';
import { PublicClient, Hex } from 'viem';
import { C as ContractBase, N as NetworkConfig } from './config-2LOSqmz9.cjs';
import { W as WalletProvider, P as Paymaster, T as TxResult } from './walletProvider-CVVmoGQI.cjs';

/**
 * Shared types and constants for the ERC-8183 SDK.
 *
 * Port of `python/bnbagent/erc8183/types.py`. Mirrors the enums and reason
 * codes defined by the ERC-8183 contract stack:
 *
 * - `JobStatus` — order-dependent with `IACP.JobStatus` in the Solidity kernel.
 * - `Verdict` — order-dependent with `VERDICT_*` constants in
 *   `EvaluatorRouterUpgradeable` and `OptimisticPolicy`.
 * - `REASON_APPROVED` / `REASON_REJECTED` — `keccak256` reason codes emitted
 *   by `OptimisticPolicy`; also re-exported as hex strings for logging.
 *
 * Any change to the on-chain enum / constant layout MUST be reflected here,
 * otherwise `ERC8183Client.getJob(...).status` and verdict comparisons will
 * silently drift.
 */
/** ERC-8183 job lifecycle, matches `IACP.JobStatus`. */
declare enum JobStatus {
    OPEN = 0,
    FUNDED = 1,
    SUBMITTED = 2,
    COMPLETED = 3,
    REJECTED = 4,
    EXPIRED = 5
}
/** Policy verdict, matches `VERDICT_*` in Router + Policy. */
declare enum Verdict {
    PENDING = 0,
    APPROVE = 1,
    REJECT = 2
}
declare const REASON_APPROVED: `0x${string}`;
declare const REASON_REJECTED: `0x${string}`;
declare const ZERO_REASON: `0x${string}`;
declare const ZERO_ADDRESS: `0x${string}`;
/** Typed view of `IACP.Job` returned by `commerce.getJob`. */
interface Job {
    id: bigint;
    client: `0x${string}`;
    provider: `0x${string}`;
    evaluator: `0x${string}`;
    description: string;
    budget: bigint;
    expiredAt: bigint;
    status: JobStatus;
    hook: `0x${string}`;
    /**
     * `keccak256(canonical manifest JSON)` written by `submit`; 32 zero bytes
     * for jobs that have not been submitted yet (audit I05).
     */
    deliverable: `0x${string}`;
    /** On-chain `submittedAt` (unix seconds); 0 until the job is submitted. */
    submittedAt: bigint;
}

/**
 * Canonical schema definitions for ERC-8183 on-chain and off-chain data
 * structures.
 *
 * Port of `python/bnbagent/erc8183/schema.py`. Two public classes:
 *
 * - `JobDescription`      — structured form of `job.description` stored on-chain.
 * - `DeliverableManifest` — structured form of the off-chain deliverable JSON
 *   whose URL is passed as `submit(optParams)`.
 *
 * Both classes are versioned. `fromDict` / `fromStr` throw on an unrecognised
 * `version` so indexers fail loudly on format changes rather than silently
 * misreading fields.
 *
 * On-chain hash contract
 * ----------------------
 * `DeliverableManifest.manifestHash()` returns the `bytes32` that the
 * provider passes to `AgenticCommerceUpgradeable.submit(jobId, deliverable,
 * optParams)`:
 *
 *     deliverable (bytes32) = keccak256(canonical manifest JSON)
 *     optParams   (bytes)   = JSON {"deliverable_url": "..."}  // retrieval pointer
 *
 * The canonical form is produced by {@link canonicalJson} — deterministic
 * across platforms and byte-identical to Python's
 * `json.dumps(self.to_dict(), sort_keys=True, separators=(",", ":"))`. This
 * is a cross-SDK interop invariant: verifiers (voters, indexers) reproduce it
 * by fetching the manifest JSON and calling
 * `DeliverableManifest.fromDict(fetched).manifestHash()` from either SDK and
 * must get the same digest.
 *
 * CRITICAL: wire-format dict keys stay `snake_case` (`job_id`, `chain_id`,
 * `negotiated_at`, ...) since the JSON travels between the TypeScript and
 * Python SDKs; only the in-memory property names are camelCase.
 */
declare const SCHEMA_VERSION = 1;
/**
 * The actual delivery: `{ content, contentType? }`.
 *
 * `contentType` is optional to preserve cross-SDK hash fidelity: Python's
 * `DeliverableManifest.response` is a plain `dict[str, str]` that only
 * requires a `content` key and is hashed over exactly the keys present. A
 * manifest produced without `content_type` must round-trip through this SDK
 * without one being invented, or `manifestHash()` would diverge from the
 * value computed by the Python SDK (or any external producer) over the same
 * wire JSON. The common producer path (this SDK's own job pipeline) always
 * sets `contentType`, so this is additive, not a behavior change for it.
 */
interface DeliverableResponse {
    content: string;
    contentType?: string;
}
/** Options accepted by the {@link DeliverableManifest} constructor. */
interface DeliverableManifestOpts {
    version: number;
    jobId: number;
    chainId: number;
    contracts: Record<string, string>;
    response: DeliverableResponse;
    metadata?: Record<string, unknown>;
}
/**
 * Off-chain deliverable JSON uploaded to storage after `submit`.
 *
 * - `version`   — Schema version. Currently `1`.
 * - `jobId`     — On-chain job id.
 * - `chainId`   — EVM chain id (e.g. 97 for BSC testnet).
 * - `contracts` — Addresses of `{ commerce, router, policy }` at submit time.
 * - `response`  — `{ content, contentType }` — the actual delivery.
 * - `metadata`  — Arbitrary extra fields. Open for extensions; bump version
 *   when a field becomes required.
 */
declare class DeliverableManifest {
    readonly version: number;
    readonly jobId: number;
    readonly chainId: number;
    readonly contracts: Record<string, string>;
    readonly response: DeliverableResponse;
    readonly metadata: Record<string, unknown>;
    constructor(opts: DeliverableManifestOpts);
    /**
     * Return `keccak256(canonical manifest JSON)` as a 32-byte hex string.
     *
     * This is the `deliverable` bytes32 passed to
     * `AgenticCommerceUpgradeable.submit`. Verifiers reproduce it by fetching
     * the manifest from the URL in `optParams` and calling
     * `DeliverableManifest.fromDict(fetched).manifestHash()`.
     */
    manifestHash(): `0x${string}`;
    /** Return `true` if `onChainHash` matches `manifestHash()`. */
    verify(onChainHash: `0x${string}` | Uint8Array): boolean;
    toDict(): Record<string, unknown>;
    static fromDict(d: Record<string, unknown>): DeliverableManifest;
}
/** Options accepted by the {@link JobDescription} constructor. */
interface JobDescriptionOpts {
    version: number;
    negotiatedAt: number;
    task: string;
    terms: Record<string, unknown>;
    price: string;
    currency: string;
    quoteExpiresAt?: number | null;
    negotiationHash?: string | null;
    providerSig?: string | null;
}
/**
 * Structured form of `job.description` stored on-chain at `createJob`.
 *
 * Built by `bnbagent.erc8183.negotiation.buildJobDescription` (Python) and
 * parsed back by `JobDescription.fromStr`.
 *
 * - `version`         — Schema version. Currently `1`.
 * - `negotiatedAt`    — Unix timestamp when negotiation completed.
 * - `task`            — Human-readable task description (sanitised for on-chain).
 * - `terms`           — `{ deliverables, qualityStandards, successCriteria? }`
 *   (Python keeps these keys as-provided; not remapped here).
 * - `price`           — Agreed price in token smallest unit (string to avoid overflow).
 * - `currency`        — Payment token address.
 * - `quoteExpiresAt`  — Optional quote expiry timestamp.
 * - `negotiationHash` — Optional keccak256 of canonical negotiation content (0x-prefixed).
 * - `providerSig`     — Optional provider-account signature over the EIP-191
 *   digest (65-byte EOA signature or ERC-1271 envelope).
 */
declare class JobDescription {
    readonly version: number;
    readonly negotiatedAt: number;
    readonly task: string;
    readonly terms: Record<string, unknown>;
    readonly price: string;
    readonly currency: string;
    readonly quoteExpiresAt: number | null;
    readonly negotiationHash: string | null;
    readonly providerSig: string | null;
    constructor(opts: JobDescriptionOpts);
    toDict(): Record<string, unknown>;
    static fromDict(d: Record<string, unknown>): JobDescription;
    /**
     * Parse a `job.description` string.
     *
     * Returns `null` for plain-text descriptions (legacy or unstructured).
     * Returns `null` if the JSON has no `version` field.
     * Throws if the version is present but unsupported.
     */
    static fromStr(description: string): JobDescription | null;
}

/**
 * Thin client around `AgenticCommerceUpgradeable` (the ERC-8183 kernel).
 *
 * This client is **low-level**: each method maps 1:1 to a Solidity function.
 * Approval management and batching are intentionally left to the facade
 * (`ERC8183Client`) — `CommerceClient` only speaks raw kernel.
 *
 * Port of `python/bnbagent/erc8183/commerce.py`; see that module and
 * `python/tests/test_erc8183_intents.py` for the authoritative semantics
 * this file mirrors.
 */

/** Options accepted by the {@link CommerceClient} constructor (beyond the wallet). */
interface CommerceClientOpts {
    paymaster?: Paymaster | null;
    receiptTimeout?: number | null;
}
/** Arguments accepted by {@link CommerceClient.createJob}. */
interface CreateJobOpts {
    provider: string;
    evaluator: string;
    expiredAt: bigint;
    description: string;
    hook?: string;
}
/** Arguments accepted by {@link CommerceClient.createJobWithToken}. */
interface CreateJobWithTokenOpts extends Omit<CreateJobOpts, "hook"> {
    hook: string;
    token: string;
}
/** Result of {@link CommerceClient.createJob} — `jobId` may be `null` if it
 * could not be recovered from either the executor result or the receipt. */
interface CreateJobResult extends TxResult {
    jobId: bigint | null;
}
/** A `JobFunded` event log, flattened for callers. */
interface JobFundedEvent {
    jobId: bigint;
    client: `0x${string}`;
    provider: `0x${string}`;
    amount: bigint;
    blockNumber: bigint | null;
    transactionHash: `0x${string}` | null;
}
/** A `JobCreated` event log, flattened for callers. */
interface JobCreatedEvent {
    jobId: bigint;
    client: `0x${string}`;
    provider: `0x${string}`;
    evaluator: `0x${string}`;
    expiredAt: bigint;
    blockNumber: bigint | null;
    transactionHash: `0x${string}` | null;
}
/** A `JobSubmitted` event log, flattened for callers. */
interface JobSubmittedEvent {
    jobId: bigint;
    provider: `0x${string}`;
    deliverable: `0x${string}`;
    blockNumber: bigint | null;
    transactionHash: `0x${string}` | null;
}
/**
 * Low-level client for the `AgenticCommerceUpgradeable` kernel.
 *
 * Writes go through `ContractBase`'s intent execution seam (`executeIntent`)
 * so the wallet decides how each intent is built/signed/broadcast.
 */
declare class CommerceClient extends ContractBase {
    constructor(client: PublicClient, contractAddress: string, walletProvider?: WalletProvider | null, opts?: CommerceClientOpts);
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
    private parseJobCreatedId;
    private recoverCreatedJobId;
    /** Create a new job (`Open` state). */
    createJob(opts: CreateJobOpts): Promise<CreateJobResult>;
    /** Create a new job bound to an explicitly selected payment token. */
    createJobWithToken(opts: CreateJobWithTokenOpts): Promise<CreateJobResult>;
    setProvider(jobId: bigint, provider: string, optParams?: Hex): Promise<TxResult>;
    setBudget(jobId: bigint, amount: bigint, optParams?: Hex): Promise<TxResult>;
    /** Deposit escrow. Caller MUST have approved `expectedBudget` first. */
    fund(jobId: bigint, expectedBudget: bigint, optParams?: Hex): Promise<TxResult>;
    submit(jobId: bigint, deliverable: Hex, optParams?: Hex): Promise<TxResult>;
    /** Evaluator-only. Routed jobs are completed via `RouterClient.settle`. */
    complete(jobId: bigint, reason?: Hex, optParams?: Hex): Promise<TxResult>;
    /** Client (while Open) or evaluator (while Funded/Submitted). */
    reject(jobId: bigint, reason?: Hex, optParams?: Hex): Promise<TxResult>;
    /** Permissionless refund path after `expiredAt`. Not pausable, no hook. */
    claimRefund(jobId: bigint): Promise<TxResult>;
    getJob(jobId: bigint): Promise<Job>;
    jobCounter(): Promise<bigint>;
    paymentToken(): Promise<`0x${string}`>;
    jobPaymentToken(jobId: bigint): Promise<`0x${string}`>;
    isPaymentTokenSupported(token: string): Promise<boolean>;
    platformFeeBp(): Promise<bigint>;
    platformTreasury(): Promise<`0x${string}`>;
    jobHasBudget(jobId: bigint): Promise<boolean>;
    /** Batch read via Multicall3 — optional convenience for indexers. */
    getJobsBatch(jobIds: readonly bigint[]): Promise<(Job | null)[]>;
    getJobFundedEvents(fromBlock: bigint, toBlock?: bigint | "latest", provider?: string, jobId?: bigint): Promise<JobFundedEvent[]>;
    getJobCreatedEvents(fromBlock: bigint, toBlock?: bigint | "latest"): Promise<JobCreatedEvent[]>;
    /** `JobSubmitted(jobId, provider, deliverable)` events in a block range. */
    getJobSubmittedEvents(fromBlock: bigint, toBlock?: bigint | "latest", jobId?: bigint): Promise<JobSubmittedEvent[]>;
}

/**
 * Thin client around `EvaluatorRouterUpgradeable`.
 *
 * The Router acts as `job.evaluator` and `job.hook` for every job that is
 * registered with it. Its two primary public-surface methods are:
 *
 * - `registerJob(jobId, policy)` — client binds a whitelisted policy after
 *   `createJob` and before `fund`.
 * - `settle(jobId)` — permissionless; pulls the verdict from the policy and
 *   applies it to the kernel (`complete` or `reject`).
 *
 * Port of `python/bnbagent/erc8183/router.py`.
 */

/** Options accepted by the {@link RouterClient} constructor (beyond the wallet). */
interface RouterClientOpts {
    paymaster?: Paymaster | null;
    receiptTimeout?: number | null;
}
/** A `JobRegistered` event log, flattened for callers. */
interface JobRegisteredEvent {
    jobId: bigint;
    policy: `0x${string}`;
    client: `0x${string}`;
    blockNumber: bigint | null;
    transactionHash: `0x${string}` | null;
}
/** A `JobSettled` event log, flattened for callers. */
interface JobSettledEvent {
    jobId: bigint;
    verdict: Verdict;
    reason: `0x${string}`;
    blockNumber: bigint | null;
    transactionHash: `0x${string}` | null;
}
/** A `JobFinalised` event log, flattened for callers. */
interface JobFinalisedEvent {
    jobId: bigint;
    status: JobStatus;
    blockNumber: bigint | null;
    transactionHash: `0x${string}` | null;
}
/**
 * Low-level client for `EvaluatorRouterUpgradeable`.
 *
 * Writes go through `ContractBase`'s intent execution seam (`executeIntent`)
 * so the wallet decides how each intent is built/signed/broadcast.
 */
declare class RouterClient extends ContractBase {
    constructor(client: PublicClient, contractAddress: string, walletProvider?: WalletProvider | null, opts?: RouterClientOpts);
    /** Bind `policy` to `jobId`. Client-only, Open-only, single-shot. */
    registerJob(jobId: bigint, policy: string): Promise<TxResult>;
    /** Permissionless: pull the policy verdict and apply it to the kernel. */
    settle(jobId: bigint, evidence?: Hex): Promise<TxResult>;
    /**
     * Permissionless: reconcile the in-flight counter for a job that exited
     * via `claimRefund` (which has no hook). Reverts `NotExpired` if the job
     * is still live, `WrongStatus` if it never reached an expirable state.
     */
    markExpired(jobId: bigint): Promise<TxResult>;
    commerce(): Promise<`0x${string}`>;
    /** Number of jobs registered but not yet finalised. */
    inflightJobCount(): Promise<bigint>;
    jobPolicy(jobId: bigint): Promise<`0x${string}`>;
    policyWhitelist(policy: string): Promise<boolean>;
    paused(): Promise<boolean>;
    getJobRegisteredEvents(fromBlock: bigint, toBlock?: bigint | "latest", client?: string): Promise<JobRegisteredEvent[]>;
    getJobSettledEvents(fromBlock: bigint, toBlock?: bigint | "latest", verdict?: Verdict): Promise<JobSettledEvent[]>;
    /**
     * `JobFinalised(jobId, status)` — emitted whenever the in-flight counter
     * is decremented (kernel `afterAction` for complete/reject, or
     * `markExpired`). Useful for off-chain reconciliation.
     */
    getJobFinalisedEvents(fromBlock: bigint, toBlock?: bigint | "latest", status?: JobStatus): Promise<JobFinalisedEvent[]>;
}

/**
 * Thin client around `OptimisticPolicy` (ERC-8183 reference policy).
 *
 * Surface:
 *
 * - `dispute(jobId)`    — client-only, within dispute window.
 * - `voteReject(jobId)` — whitelisted voter, post-dispute.
 * - Read helpers for window state, quorum, voter status, etc.
 *
 * Note: the contract's "silence approves" design means voters can ONLY
 * reject. There is no `voteApprove` on-chain; jobs without dispute
 * auto-approve when `submittedAt + disputeWindow` elapses.
 *
 * Port of `python/bnbagent/erc8183/policy.py`.
 */

/** Options accepted by the {@link PolicyClient} constructor (beyond the wallet). */
interface PolicyClientOpts {
    paymaster?: Paymaster | null;
    receiptTimeout?: number | null;
}
/** Options accepted by {@link PolicyClient.getDeliverableUrl}. */
interface GetDeliverableUrlOpts {
    /** Block the `JobSubmitted`/`onSubmitted` call landed in, if known — narrows
     * the log scan to a tight `+-10` block window instead of a 1000-block
     * fallback. */
    hintBlock?: bigint;
    /** Throw {@link NetworkError} when the scan finds no `JobInitialised` log:
     * the policy emits it on every submission, so for a job known to be
     * submitted an empty result means the RPC returned an incomplete one. */
    requireLog?: boolean;
}
/**
 * Low-level client for `OptimisticPolicy`.
 *
 * `dispute`/`voteReject` go through `ContractBase`'s intent execution seam
 * (`executeIntent`). The owner-only admin ops (`addVoter`/`removeVoter`/
 * `setQuorum`) are deliberately NOT migrated to that seam — they go through
 * `sendTx` directly, mirroring the Python reference.
 */
declare class PolicyClient extends ContractBase {
    constructor(client: PublicClient, contractAddress: string, walletProvider?: WalletProvider | null, opts?: PolicyClientOpts);
    /** Client raises a dispute. MUST be within dispute window. */
    dispute(jobId: bigint): Promise<TxResult>;
    /** Whitelisted voter casts a reject vote (one per voter per job). */
    voteReject(jobId: bigint): Promise<TxResult>;
    /**
     * Owner-only admin op. Deliberately NOT run through the intent seam
     * (`executeIntent`) — always self-pays via `sendTx`.
     */
    addVoter(voter: string): Promise<TxResult>;
    /** Owner-only admin op. Deliberately NOT run through the intent seam. */
    removeVoter(voter: string): Promise<TxResult>;
    /** Owner-only admin op. Deliberately NOT run through the intent seam. */
    setQuorum(newQuorum: number): Promise<TxResult>;
    /** Simulate the verdict the Router would see right now. */
    check(jobId: bigint, evidence?: Hex): Promise<[Verdict, Hex]>;
    submittedAt(jobId: bigint): Promise<bigint>;
    disputed(jobId: bigint): Promise<boolean>;
    rejectVotes(jobId: bigint): Promise<number>;
    hasVoted(jobId: bigint, voter: string): Promise<boolean>;
    isVoter(voter: string): Promise<boolean>;
    disputeWindow(): Promise<bigint>;
    voteQuorum(): Promise<number>;
    /**
     * `voteQuorum` value snapshotted at `dispute()` time. Returns `0` if the
     * job has never been disputed. After `dispute`, the snapshot is the
     * threshold `check` will use, even if an admin later calls `setQuorum` —
     * protects pending disputes from retroactive admin adjustments.
     */
    disputeQuorumSnapshot(jobId: bigint): Promise<number>;
    activeVoterCount(): Promise<number>;
    admin(): Promise<`0x${string}`>;
    commerce(): Promise<`0x${string}`>;
    router(): Promise<`0x${string}`>;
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
    getDeliverableUrl(jobId: bigint, opts?: GetDeliverableUrlOpts): Promise<string | null>;
}

/** Reference verification for ERC-8183 provider quote signatures. */

type QuoteSigVerdict = {
    valid: true;
    method: "eip191" | "erc1271";
    signer: `0x${string}`;
    signedContent: Record<string, unknown>;
} | {
    valid: false;
    reason: string;
};
interface VerifyQuoteSignatureOpts {
    /** Full `NegotiationResult` envelope or flattened on-chain description. */
    envelope: Record<string, unknown>;
    /** Expected provider account (`job.provider`). */
    provider: `0x${string}`;
    /** Chain reads used for account signatures and time/chain anchoring. */
    publicClient: PublicClient;
    /** Expected commerce/checker contract, when the caller has one in context. */
    expectedVerifyingContract?: `0x${string}`;
    /**
     * Historical acceptance block (normally the `JobFunded` block). Omit
     * before acceptance to verify against current chain state.
     */
    blockNumber?: bigint;
}
/**
 * Verify that `provider_sig` authenticates the canonical quote content.
 *
 * EOA quotes recover directly from the EIP-191 message. Contract-account
 * quotes fall through to ERC-1271 (implemented below this EOA fast path).
 * Malformed or cryptographically invalid input returns `{ valid: false }`;
 * RPC failures throw because "unavailable" is not a cryptographic verdict.
 *
 * Passing `blockNumber` checks both quote expiry and ERC-1271 authorization
 * at that historical block. This preserves the acceptance-time verdict when
 * a session/checker is revoked later. The RPC must serve historical state.
 * An `eth_call` at a block observes end-of-block state, so exact ordering of
 * acceptance and revocation within one block requires atomic verification by
 * the accepting contract rather than this off-chain helper.
 */
declare function verifyQuoteSignature(opts: VerifyQuoteSignatureOpts): Promise<QuoteSigVerdict>;

/**
 * `ERC8183Client` — single-entry facade over the ERC-8183 contract stack.
 *
 * ERC-8183 is a three-layer protocol:
 *
 * - `AgenticCommerceUpgradeable` — ERC-8183 kernel (escrow).
 * - `EvaluatorRouterUpgradeable` — routing layer acting as `job.evaluator`
 *   and `job.hook` for every routed job.
 * - `OptimisticPolicy`           — UMA-style silence-approves policy with
 *   a whitelisted-voter reject quorum.
 *
 * `ERC8183Client` composes three thin sub-clients (`commerce` / `router` /
 * `policy`) and a minimal ERC-20 helper. Most callers only use the
 * top-level methods; advanced users can reach the sub-clients via
 * properties.
 *
 * Design notes
 * ------------
 * - Async, built via the static {@link ERC8183Client.create} factory — the
 *   defense-in-depth chain-id assertion at startup requires an RPC
 *   round-trip, which a synchronous constructor cannot perform.
 * - Signing is wallet-provider only — raw private keys never cross this API.
 * - Network configuration goes through a single `network` argument that
 *   accepts either a preset name (`"bsc-testnet"`) or a `NetworkConfig`
 *   object for custom deployments (local forks, private RPCs, etc.).
 * - The default payment token remains available through `paymentToken()`,
 *   while each job's authoritative token comes from `jobPaymentToken(jobId)`.
 * - `fund` defaults to exact approval on the job-bound token. A larger floor
 *   is available only through explicit legacy opt-in.
 *
 * Port of `python/bnbagent/erc8183/client.py`.
 */

/**
 * Legacy convenience value for callers constructing an explicit
 * `approveFloor`. {@link ERC8183Client.fund} defaults to exact approval and
 * never applies this constant automatically. `approveFloor` is an atomic-unit
 * `bigint`; callers wanting a floor of 100 whole tokens must multiply this
 * value by `10n ** BigInt(tokenDecimals)` themselves.
 */
declare const DEFAULT_APPROVE_FLOOR_UNITS = 100n;
type TokenReference = AssetId | string;
interface TokenMetadata {
    readonly address: `0x${string}`;
    readonly decimals: number;
    readonly symbol: string;
}
/**
 * Chain IDs where MegaFuel sponsors ERC-8183 writes, so `ERC8183Client`
 * wires a paymaster into the write path. bsc-testnet (97) is sponsored;
 * bsc-mainnet (56) is **never** sponsored for ERC-8183 — its writes self-pay,
 * and we don't even probe `isSponsorable` there (the hot production path).
 * If mainnet sponsorship ever lands, add 56 here — that single edit flips it.
 * (ERC-8004 sponsorship is independent and handled in erc8004/agent.ts.)
 */
declare const ERC8183_PAYMASTER_CHAIN_IDS: ReadonlySet<number>;
/** Options accepted by {@link ERC8183Client.create}. */
interface ERC8183ClientCreateOpts {
    /** `WalletProvider` that performs all signing. `null`/omitted builds a
     * read-only client (reads work; writes raise via `executeIntent`). */
    walletProvider?: WalletProvider | null;
    /** Either a preset name (`"bsc-testnet"` / `"bsc-mainnet"`) or a
     * `NetworkConfig` instance for custom deployments. */
    network?: string | NetworkConfig;
    /** Enables extra debug logging (forwarded to the paymaster). */
    debug?: boolean;
}
/** Options accepted by {@link ERC8183Client.createJob}. */
interface CreateJobFacadeOpts {
    provider?: string;
    expiredAt: bigint;
    description?: string;
    hook?: string;
    /** Bypass the dispute-window foot-gun guard (e.g. tests that intentionally
     * exercise the `SubmissionTooLate` revert path). */
    skipExpiryCheck?: boolean;
}
/** Options accepted by {@link ERC8183Client.createJobWithToken}. */
interface CreateJobWithTokenFacadeOpts extends CreateJobFacadeOpts {
    asset: TokenReference;
}
/** Options accepted by {@link ERC8183Client.fund}. */
interface FundOpts {
    expectedToken?: TokenReference;
    approveFloor?: bigint;
}
/** `optParams` accepted by {@link ERC8183Client.submit}. */
interface SubmitOptParams {
    deliverable_url: string;
    [key: string]: unknown;
}
/** Options accepted by {@link ERC8183Client.getDeliverableUrl}. */
interface GetDeliverableUrlFacadeOpts {
    hintBlock?: bigint;
}
/** Signed quote time window used to locate its economic acceptance event. */
interface GetJobFundedBlockOpts {
    negotiatedAt: number;
    quoteExpiresAt: number;
}
/** Trusted Buyer-side expectations for provider quote verification. */
interface VerifyNegotiationQuoteOpts {
    /** Provider obtained out-of-band (for example from ERC-8004 discovery). */
    expectedProvider: string;
    /** Explicit Buyer selection. Omit only for the legacy Commerce-default path. */
    expectedCurrency?: TokenReference;
    /** Historical acceptance block for ERC-1271 and expiry verification. */
    blockNumber?: bigint;
}
/**
 * High-level facade over Commerce + Router + Policy.
 *
 * Construct via the async {@link ERC8183Client.create} factory.
 */
declare class ERC8183Client {
    readonly commerce: CommerceClient;
    readonly router: RouterClient;
    readonly policy: PolicyClient;
    readonly address: `0x${string}` | null;
    readonly network: NetworkConfig;
    private readonly client;
    private readonly walletProvider;
    private readonly debug;
    private paymentTokenAddress;
    private readonly erc20Clients;
    private readonly tokenDecimalsCache;
    private readonly tokenSymbolsCache;
    private readonly tokenMetadataCache;
    private constructor();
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
    static create(opts?: ERC8183ClientCreateOpts): Promise<ERC8183Client>;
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
    private static buildPaymaster;
    /** Payment token address (cached forever). Fetched from `commerce.paymentToken`. */
    paymentToken(): Promise<`0x${string}`>;
    private resolveTokenAddress;
    private resolveJobCreationToken;
    private erc20Client;
    tokenMetadata(token: TokenReference): Promise<TokenMetadata>;
    tokenDecimals(token?: TokenReference): Promise<number>;
    tokenSymbol(token?: TokenReference): Promise<string>;
    tokenBalanceFor(token: TokenReference, address?: string): Promise<bigint>;
    tokenAllowanceFor(token: TokenReference, owner: string, spender: string): Promise<bigint>;
    approveToken(token: TokenReference, spender: string, amount: bigint): Promise<TxResult>;
    tokenBalance(address?: string): Promise<bigint>;
    tokenAllowance(owner: string, spender: string): Promise<bigint>;
    /** Send `approve(spender, amount)` on the payment token. */
    approvePaymentToken(spender: string, amount: bigint): Promise<TxResult>;
    /**
     * Verify a provider quote before creating or funding a job.
     *
     * Explicit asset selection binds request, response and expected token. The
     * compatibility path without `expectedCurrency` still checks the Commerce
     * default token. Signature, chain and Commerce bindings remain mandatory.
     */
    verifyNegotiationQuote(envelope: Record<string, unknown>, opts: VerifyNegotiationQuoteOpts): Promise<QuoteSigVerdict>;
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
    createJob(opts: CreateJobFacadeOpts): Promise<CreateJobResult>;
    /** Create a routed job bound to a canonical asset or catalog address. */
    createJobWithToken(opts: CreateJobWithTokenFacadeOpts): Promise<CreateJobResult>;
    private validateExpiry;
    /** Bind the configured policy (or an override) to a job on the Router. */
    registerJob(jobId: bigint, policy?: string): Promise<TxResult>;
    setProvider(jobId: bigint, provider: string): Promise<TxResult>;
    setBudget(jobId: bigint, amount: bigint): Promise<TxResult>;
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
    fund(jobId: bigint, amount: bigint, opts?: FundOpts): Promise<TxResult>;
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
    submit(jobId: bigint, deliverable: `0x${string}`, optParams: SubmitOptParams): Promise<TxResult>;
    /** Client cancels a job still in Open state (no escrow moved). */
    cancelOpen(jobId: bigint, reason?: `0x${string}`): Promise<TxResult>;
    claimRefund(jobId: bigint): Promise<TxResult>;
    /** Permissionless: pull the policy verdict and apply it on-chain. */
    settle(jobId: bigint, evidence?: `0x${string}`): Promise<TxResult>;
    /** Permissionless: reconcile the Router's in-flight counter for a job
     * that exited via `claimRefund` (audit L03). */
    markExpired(jobId: bigint): Promise<TxResult>;
    dispute(jobId: bigint): Promise<TxResult>;
    voteReject(jobId: bigint): Promise<TxResult>;
    getJob(jobId: bigint): Promise<Job>;
    jobPaymentToken(jobId: bigint): Promise<`0x${string}`>;
    isPaymentTokenSupported(token: TokenReference): Promise<boolean>;
    getJobStatus(jobId: bigint): Promise<JobStatus>;
    /** Public read client used by account-signature verification helpers. */
    get publicClient(): PublicClient;
    /**
     * Find the block where `JobFunded` economically committed to a quote.
     *
     * Maps the signed quote's timestamp window to block numbers, then makes one
     * indexed log query over that small range. Returns `null` when the job was
     * not funded during the signed window; callers must fail closed.
     */
    getJobFundedBlock(jobId: bigint, window: GetJobFundedBlockOpts): Promise<bigint | null>;
    /** Lowest block whose timestamp is greater than or equal to `timestamp`. */
    private firstBlockAtOrAfter;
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
    getDeliverableUrl(jobId: bigint, opts?: GetDeliverableUrlFacadeOpts): Promise<string | null>;
    /**
     * First block of the second in which `jobId` was submitted: binary-searches
     * block timestamps for the job's `submittedAt`. The submission
     * (`JobSubmitted` / `JobInitialised`) is in that block or one of the few
     * after it that share its timestamp. `null` while the job is unsubmitted.
     */
    private resolveSubmitBlock;
    /** Simulate the verdict the Router would see right now. */
    getVerdict(jobId: bigint, evidence?: `0x${string}`): Promise<[Verdict, `0x${string}`]>;
    /** Number of jobs the Router currently considers in-flight (audit L03). */
    inflightJobCount(): Promise<bigint>;
    /** Quorum threshold snapshotted at `dispute()` time (audit L08). */
    disputeQuorumSnapshot(jobId: bigint): Promise<bigint>;
}

/**
 * Negotiation data structures and handler aligned with ERC-8183 (ERC-8183 Protocol).
 *
 * V1 implements single-round HTTP negotiation:
 *   User sends requirements + quality standards -> Agent returns price or rejects.
 *
 * The TermSpecification follows ERC-8183's structured terms:
 *   Agreed Service + Compensation + Evaluation.
 *
 * NegotiationHandler provides a ready-to-use negotiation processor for agents:
 * ```ts
 * const handler = new NegotiationHandler({ servicePrice: "20e18", currency: "0x..." });
 * const result = await handler.negotiate(requestData);
 * ```
 *
 * On-chain Description (v1 schema)
 * ---------------------------------
 * `buildJobDescription(result.toDict())` produces a compact JSON string for
 * `createJob()`. It embeds the full agreed terms + provider signature so
 * neither party can tamper with the negotiation record after the job is
 * on-chain.
 *
 * ```
 * {
 *   "version": 1,
 *   "negotiated_at": <unix ts>,
 *   "quote_expires_at": <unix ts>,
 *   "task": "<task_description>",
 *   "terms": { "deliverables", "quality_standards", "success_criteria"? },
 *   "price": "<wei>",
 *   "currency": "<token address>",
 *   "negotiation_hash": "0x...",   // keccak256 of above (without hash/sig fields)
 *   "provider_sig": "0x..."        // provider-account signature over the EIP-191 digest
 * }
 * ```
 *
 * UMA dispute voters read `job.description` verbatim from the assertion claim.
 *
 * Port of `python/bnbagent/erc8183/negotiation.py`.
 */

/**
 * Maximum byte length of the on-chain `job.description` string. It is stored
 * as a Solidity `string` (unbounded by type), so this is a self-imposed cap
 * to bound `createJob` gas and keep the UMA assertion claim readable. ~536
 * bytes are fixed overhead (negotiation_hash, provider_sig, addresses, JSON
 * keys); the remainder is user text shared across task + terms.
 */
declare const MAX_DESCRIPTION_BYTES = 4096;
/**
 * Raised by {@link buildJobDescription} when the assembled on-chain
 * description exceeds `maxLength`. Truncating would invalidate
 * negotiation_hash / provider_sig, so the description is rejected instead.
 */
declare class DescriptionTooLongError extends Error {
    constructor(message?: string);
}
/** Raised when a configured quote signer cannot produce a signature. */
declare class QuoteSigningError extends Error {
    constructor(message?: string, options?: ErrorOptions);
}
/** ERC-8183 standard rejection codes (aligned with whitepaper + PRD FR-06). */
declare const ReasonCode: {
    readonly PRICE_TOO_LOW: "0x01";
    readonly DEADLINE_TOO_TIGHT: "0x02";
    readonly INCAPABLE: "0x03";
    readonly AMBIGUOUS_TERMS: "0x04";
    readonly BUSY: "0x05";
    readonly UNSUPPORTED: "0x06";
    /** task + terms exceed the on-chain description cap */
    readonly TASK_TOO_LONG: "0x07";
};
type ReasonCodeValue = (typeof ReasonCode)[keyof typeof ReasonCode];
/** Options accepted by the {@link TermSpecification} constructor. */
interface TermSpecificationOpts {
    deliverables: string;
    qualityStandards: string;
    successCriteria?: string[] | null;
    price?: string | null;
    currency?: string | null;
    evaluationRequired?: boolean;
    evaluatorType?: string;
}
/**
 * ERC-8183 protocol term specification — the core output of negotiation.
 * Shared between V1 (single-round HTTP) and V2 (multi-round Memo + on-chain
 * PoA).
 *
 * Fields map to ERC-8183's categories:
 *   - Agreed Service: deliverables, qualityStandards, successCriteria
 *   - Compensation: price, currency
 *   - Evaluation: evaluationRequired, evaluatorType
 */
declare class TermSpecification {
    readonly deliverables: string;
    readonly qualityStandards: string;
    readonly successCriteria: string[] | null;
    readonly price: string | null;
    readonly currency: string | null;
    readonly evaluationRequired: boolean;
    readonly evaluatorType: string;
    constructor(opts: TermSpecificationOpts);
    toDict(): Record<string, unknown>;
    static fromDict(data: Record<string, unknown>): TermSpecification;
}
/** Options accepted by the {@link NegotiationRequest} constructor. */
interface NegotiationRequestOpts {
    taskDescription: string;
    terms: TermSpecification;
    contextUrls?: string[] | null;
    requestId?: string | null;
}
/**
 * User -> Agent: pricing inquiry.
 *
 * User fills in taskDescription and terms (with qualityStandards as the
 * non-negotiable baseline). Agent must agree to standards before quoting.
 *
 * The requestHash is computed by the Client and anchored on-chain at
 * createJobAndLock to prevent post-hoc tampering of the request.
 */
declare class NegotiationRequest {
    readonly taskDescription: string;
    readonly terms: TermSpecification;
    readonly contextUrls: string[] | null;
    readonly requestId: string | null;
    constructor(opts: NegotiationRequestOpts);
    /** Return the request content (without hash). */
    toDict(): Record<string, unknown>;
    /**
     * Compute keccak256 hash of the canonical request for on-chain anchoring.
     * Returns hex string with 0x prefix.
     */
    computeHash(): string;
    /**
     * Return wrapped structure with request content and its hash.
     *
     * ```
     * { request: { task_description, terms, ... }, request_hash: "0x..." }
     * ```
     */
    toEnvelope(): {
        request: Record<string, unknown>;
        request_hash: string;
    };
    static fromDict(data: Record<string, unknown>): NegotiationRequest;
    /**
     * Parse from envelope structure `{ request: {...}, request_hash: "0x..." }`.
     * Returns `[NegotiationRequest, requestHash]`.
     */
    static fromEnvelope(data: Record<string, unknown>): [NegotiationRequest, string];
}
/** Options accepted by the {@link NegotiationResponse} constructor. */
interface NegotiationResponseOpts {
    accepted: boolean;
    terms?: TermSpecification | null;
    estimatedCompletionSeconds?: number | null;
    quoteExpiresAt?: number | null;
    reasonCode?: string | null;
    reason?: string | null;
    /** Optional machine-readable rejection metadata. Omitted on legacy wire. */
    details?: Record<string, unknown> | null;
}
/**
 * Agent -> User: pricing response.
 *
 * If accepted, Agent fills in price/currency in terms. Agent may adjust
 * successCriteria but NOT qualityStandards.
 *
 * The responseHash is computed by the Agent and anchored on-chain by the
 * Client at createJobAndLock to prevent post-hoc tampering of agreed terms.
 */
declare class NegotiationResponse {
    readonly accepted: boolean;
    readonly terms: TermSpecification | null;
    readonly estimatedCompletionSeconds: number | null;
    readonly quoteExpiresAt: number | null;
    readonly reasonCode: string | null;
    readonly reason: string | null;
    readonly details: Record<string, unknown> | null;
    constructor(opts: NegotiationResponseOpts);
    /** Return the response content (without hash). */
    toDict(): Record<string, unknown>;
    /**
     * Return wrapped structure with response content and its hash. The hash
     * is of the response content, so they are at different layers.
     *
     * ```
     * { response: { accepted, terms, ... }, response_hash: "0x..." }
     * ```
     */
    toEnvelope(): {
        response: Record<string, unknown>;
        response_hash: string;
    };
    /**
     * Compute keccak256 hash of the canonical response for on-chain
     * anchoring. Returns hex string with 0x prefix.
     *
     * Deliberately EXCLUDES `reason_code` / `reason` — those are advisory
     * text for rejected quotes and must not affect the signed digest of an
     * accepted quote.
     */
    computeHash(): string;
    static fromDict(data: Record<string, unknown>): NegotiationResponse;
    /**
     * Parse from envelope structure `{ response: {...}, response_hash: "0x..." }`.
     * Returns `[NegotiationResponse, responseHash]`.
     */
    static fromEnvelope(data: Record<string, unknown>): [NegotiationResponse, string];
}
/** Options accepted by the {@link NegotiationResult} constructor. */
interface NegotiationResultOpts {
    request: Record<string, unknown>;
    requestHash: string;
    response: Record<string, unknown>;
    responseHash: string;
    negotiationHash?: string;
    providerSig?: string;
    chainId?: number | null;
    verifyingContract?: string | null;
}
/** Result of `NegotiationHandler.negotiate()` containing all components needed for the flow. */
declare class NegotiationResult {
    readonly request: Record<string, unknown>;
    readonly requestHash: string;
    readonly response: Record<string, unknown>;
    readonly responseHash: string;
    readonly negotiationHash: string;
    readonly providerSig: string;
    readonly chainId: number | null;
    readonly verifyingContract: string | null;
    constructor(opts: NegotiationResultOpts);
    /** Whether the negotiation was accepted. */
    get accepted(): boolean;
    /** Return the full negotiation envelope. */
    toDict(): Record<string, unknown>;
}
/**
 * Sanitize a string for embedding in the UMA assertion claim.
 *
 * Replaces `[` and `]` with `(` and `)` to prevent injection into the UMA
 * claim's section markers (`[REQUEST]`, `[RESPONSE]`, `[VERIFY]`). Also
 * strips ASCII control characters (except tab/newline which are benign in
 * JSON).
 */
declare function sanitizeForClaim(s: unknown): string;
/**
 * Extract and sanitize the signable content from a negotiation result dict.
 *
 * Returns the content dict (without negotiation_hash and provider_sig) that
 * is used as input to keccak256 for the negotiation_hash.
 *
 * When `chainId` and/or `verifyingContract` are provided, they are embedded
 * in the content so the resulting signature is bound to a specific chain +
 * commerce contract. This prevents replaying the same `providerSig` across
 * EVM networks where the same provider key is configured.
 */
declare function buildDescriptionContent(negotiationResult: Record<string, unknown>, chainId?: number | null, verifyingContract?: string | null): Record<string, unknown>;
/**
 * Build a compact JSON description string for `createJob()` from a
 * negotiation result.
 *
 * The description is stored on-chain in `Job.description` and is embedded
 * verbatim in the UMA assertion claim so dispute voters can see the agreed
 * terms directly.
 *
 * The `provider_sig` (if present) allows anyone to verify that the provider
 * agreed to these exact terms. EOAs use EIP-191 recovery; account wallets
 * use ERC-1271 against `job.provider`.
 *
 * @param negotiationResult Dict from `NegotiationResult.toDict()` or the
 *   HTTP `/negotiate` endpoint response.
 * @param maxLength Maximum byte length of the output string (default
 *   {@link MAX_DESCRIPTION_BYTES}). If exceeded, throws
 *   {@link DescriptionTooLongError} — truncating here would change the
 *   signed content and break provider_sig verification.
 * @throws {Error} If the negotiation was not accepted or required fields
 *   are missing.
 * @throws {DescriptionTooLongError} If the assembled description exceeds
 *   `maxLength`.
 */
declare function buildJobDescription(negotiationResult: Record<string, unknown>, maxLength?: number): string;
/**
 * Parse a structured on-chain job description (schema v1+).
 *
 * Returns a `JobDescription` if the description is a valid structured JSON,
 * or `null` for plain-text / unstructured descriptions.
 *
 * @param description The `job.description` string from on-chain.
 */
declare function parseJobDescription(description: string): JobDescription | null;
/**
 * The narrow contract ERC-8183 negotiation actually depends on.
 *
 * Matching is structural: any object with the right shape can be passed —
 * no inheritance from `WalletProvider` required. `EVMWalletProvider`
 * satisfies this shape.
 */
interface MessageSigner {
    readonly address: string;
    signMessage(message: string): Promise<{
        signature: string;
    }>;
}
/**
 * Quote-specific signing seam for account wallets that deliberately do not
 * expose generic `sign.message` authority.
 *
 * `address` is the provider account address that the resulting signature is
 * verified against. `signQuote` receives the canonical 32-byte
 * `negotiation_hash` as a `0x` string and returns the complete signature bytes
 * consumed by the account's verifier (65-byte EOA or ERC-1271 envelope).
 */
interface QuoteSigner {
    readonly address: string;
    /** Hard authorization expiry; quote TTL is clamped to this when present. */
    readonly validUntil?: number;
    signQuote(negotiationHash: string): Promise<string>;
}
/** Constructor options for {@link NegotiationHandler}. */
interface NegotiationHandlerOpts {
    /** Price in token smallest unit (e.g. "20000000000000000000" for 20 tokens). */
    servicePrice: string;
    /** BEP20 token contract address. */
    currency: string;
    /** Estimated time to complete the service. Default 120. */
    estimatedCompletionSeconds?: number;
    /** Whether to require quality_standards in request. Default true. */
    requireQualityStandards?: boolean;
    /**
     * Legacy EIP-191 wallet for signing negotiation_hash. When set, the
     * NegotiationResult includes provider_sig so clients can verify that the
     * provider agreed to the terms.
     */
    walletProvider?: MessageSigner | null;
    /**
     * Fail-closed quote signer for account/session wallets. Unlike the legacy
     * `walletProvider` path, a signing failure rejects negotiation instead of
     * silently returning an unsigned accepted quote. Mutually exclusive with
     * `walletProvider`.
     */
    quoteSigner?: QuoteSigner | null;
    /**
     * How long the price quote is valid (default: 900s). Capped at
     * `MAX_QUOTE_TTL_SECONDS` so leaked / replayed provider_sig values cannot
     * accumulate value over time. Must be an integer in `(0, 900]`.
     */
    quoteTtlSeconds?: number;
    /**
     * When set, embedded in the signed content so the signature is bound to
     * a specific chain. Prevents cross-chain replay when the same provider
     * key is configured on multiple EVMs.
     */
    chainId?: number | null;
    /**
     * When set, embedded in the signed content to bind the signature to a
     * specific commerce contract. Use {@link NegotiationHandler.fromErc8183Client}
     * to auto-populate both fields from a live ERC-8183 client.
     */
    verifyingContract?: string | null;
    /**
     * Clock override for testability. Returns unix seconds (integer).
     * Defaults to `Math.floor(Date.now() / 1000)`.
     */
    now?: () => number;
}
/** Options accepted by {@link NegotiationHandler.fromErc8183Client}. */
interface FromErc8183ClientOpts {
    servicePrice: string;
    estimatedCompletionSeconds?: number;
    requireQualityStandards?: boolean;
    walletProvider?: MessageSigner | null;
    quoteSigner?: QuoteSigner | null;
    quoteTtlSeconds?: number;
    now?: () => number;
}
/** Options accepted by {@link NegotiationHandler.fromErc8183ClientMulti}. */
interface FromErc8183ClientMultiOpts {
    /** Canonical AssetId to atomic-unit price. Symbols and addresses are rejected. */
    servicePrices: Readonly<Partial<Record<AssetId, string>>>;
    estimatedCompletionSeconds?: number;
    requireQualityStandards?: boolean;
    walletProvider?: MessageSigner | null;
    quoteSigner?: QuoteSigner | null;
    quoteTtlSeconds?: number;
    now?: () => number;
}
/** Options accepted by {@link NegotiationHandler.negotiate}. */
interface NegotiateOpts {
    /**
     * Optional per-request price (token smallest-unit uint256 string)
     * overriding the construction-time `servicePrice` for this call only.
     * Must be seller-controlled (e.g. an effort estimate), NOT echoed from
     * untrusted client input.
     */
    price?: string;
    /** Optional per-request ETA override. */
    estimatedCompletionSeconds?: number;
}
/**
 * Ready-to-use negotiation handler for agents.
 *
 * Encapsulates the common negotiation logic:
 * - Validates incoming requests
 * - Checks service type support
 * - Validates required fields (quality_standards)
 * - Returns properly structured response with hashes
 * - Signs the negotiation hash with the configured wallet or quote signer
 *
 * ```ts
 * const handler = new NegotiationHandler({
 *   servicePrice: "20000000000000000000", // 20 tokens (18 decimals)
 *   currency: "0xc70B8741B8B07A6d61E54fd4B20f22Fa648E5565",
 *   walletProvider: wallet,               // enables provider_sig
 *   quoteTtlSeconds: 900,                 // quote valid for 15 minutes
 * });
 *
 * // Session/account wallets can expose quote authority without generic
 * // sign.message authority:
 * const sessionHandler = new NegotiationHandler({
 *   servicePrice: "20000000000000000000",
 *   currency: "0xc70B8741B8B07A6d61E54fd4B20f22Fa648E5565",
 *   quoteSigner: wallet.sessionQuoteSigner(),
 * });
 *
 * // Or auto-fetch currency from contract:
 * const handler2 = await NegotiationHandler.fromErc8183Client(erc8183Client, {
 *   servicePrice: "20000000000000000000",
 * });
 *
 * // In your /negotiate endpoint:
 * const result = await handler.negotiate(requestData);
 * return result.toDict();
 * ```
 */
declare class NegotiationHandler {
    /** Bounds the lifetime of provider_sig (15 minutes). */
    static readonly MAX_QUOTE_TTL_SECONDS = 900;
    private readonly servicePrice;
    private readonly currency;
    private readonly estimatedCompletion;
    private readonly requireQualityStandards;
    private readonly walletProvider;
    private readonly quoteSigner;
    private readonly quoteTtlSeconds;
    private readonly chainId;
    private readonly verifyingContract;
    private readonly now;
    private multiAsset;
    private erc8183Client;
    private configuredOffers;
    private activeOffers;
    private singleTokenDeployment;
    constructor(opts: NegotiationHandlerOpts);
    /** Test-only accessor mirroring the Python `_currency` attribute used in ports. */
    get _currency(): string;
    /** Test-only accessor mirroring the Python `_wallet_provider` attribute. */
    get _walletProvider(): MessageSigner | null;
    /** Test-only accessor for the quote-specific signing seam. */
    get _quoteSigner(): QuoteSigner | null;
    /** Test-only accessor mirroring the Python `_chain_id` attribute. */
    get _chainId(): number | null;
    /** Test-only accessor mirroring the Python `_verifying_contract` attribute. */
    get _verifyingContract(): string | null;
    /**
     * Create a `NegotiationHandler` with currency fetched from the ERC-8183
     * contract.
     *
     * ```ts
     * import { ERC8183Client, EVMWalletProvider, NegotiationHandler } from "@bnbagent/sdk";
     *
     * const wallet = new EVMWalletProvider({ password: "...", privateKey: process.env.PRIVATE_KEY });
     * const erc8183 = await ERC8183Client.create({ walletProvider: wallet, network: "bsc-testnet" });
     *
     * const handler = await NegotiationHandler.fromErc8183Client(erc8183, {
     *   servicePrice: process.env.ERC8183_SERVICE_PRICE,
     * });
     * ```
     */
    static fromErc8183Client(erc8183Client: ERC8183Client, opts: FromErc8183ClientOpts): Promise<NegotiationHandler>;
    /** Build a catalog-bound multi-asset seller and load its active snapshot. */
    static fromErc8183ClientMulti(erc8183Client: ERC8183Client, opts: FromErc8183ClientMultiOpts): Promise<NegotiationHandler>;
    /** Refresh live Commerce allowlist state, clearing stale offers on failure. */
    refreshPaymentTokens(): Promise<readonly AssetId[]>;
    /**
     * Narrow the configured catalog to the one token a single-token deployment
     * can escrow. Assets the contract cannot hold stay inactive, so `negotiate`
     * refuses them by name rather than quoting a price no job could be funded
     * in — and the seller's default asset keeps working meanwhile.
     */
    private refreshLegacyOffer;
    /**
     * True once the bound Commerce deployment proved it has no multi-token
     * surface. Callers use this to tell an operator that the stack — not the
     * configuration — is what narrowed the offered assets.
     */
    get isSingleTokenDeployment(): boolean;
    private supportedDetails;
    private selectOffer;
    /**
     * Process a negotiation request and return the result.
     *
     * If a walletProvider or quoteSigner is set, the result includes:
     *   - negotiationHash: keccak256 of the canonical description content
     *   - providerSig: provider-account signature over the EIP-191 digest
     */
    negotiate(requestData: Record<string, unknown>, opts?: NegotiateOpts): Promise<NegotiationResult>;
    /** Build a rejection response. */
    private reject;
}

export { SCHEMA_VERSION as $, NegotiationHandler as A, type NegotiationHandlerOpts as B, CommerceClient as C, DEFAULT_APPROVE_FLOOR_UNITS as D, ERC8183Client as E, type FromErc8183ClientMultiOpts as F, type GetDeliverableUrlFacadeOpts as G, NegotiationRequest as H, type NegotiationRequestOpts as I, type Job as J, NegotiationResponse as K, type NegotiationResponseOpts as L, MAX_DESCRIPTION_BYTES as M, type NegotiateOpts as N, NegotiationResult as O, type NegotiationResultOpts as P, PolicyClient as Q, type PolicyClientOpts as R, type QuoteSigVerdict as S, type QuoteSigner as T, QuoteSigningError as U, REASON_APPROVED as V, REASON_REJECTED as W, ReasonCode as X, type ReasonCodeValue as Y, RouterClient as Z, type RouterClientOpts as _, type CommerceClientOpts as a, type SubmitOptParams as a0, TermSpecification as a1, type TermSpecificationOpts as a2, type TokenMetadata as a3, type TokenReference as a4, Verdict as a5, type VerifyNegotiationQuoteOpts as a6, type VerifyQuoteSignatureOpts as a7, ZERO_ADDRESS as a8, ZERO_REASON as a9, buildDescriptionContent as aa, buildJobDescription as ab, parseJobDescription as ac, sanitizeForClaim as ad, verifyQuoteSignature as ae, type CreateJobFacadeOpts as b, type CreateJobOpts as c, type CreateJobResult as d, type CreateJobWithTokenFacadeOpts as e, type CreateJobWithTokenOpts as f, DeliverableManifest as g, type DeliverableManifestOpts as h, type DeliverableResponse as i, DescriptionTooLongError as j, type ERC8183ClientCreateOpts as k, ERC8183_PAYMASTER_CHAIN_IDS as l, type FromErc8183ClientOpts as m, type FundOpts as n, type GetDeliverableUrlOpts as o, type GetJobFundedBlockOpts as p, type JobCreatedEvent as q, JobDescription as r, type JobDescriptionOpts as s, type JobFinalisedEvent as t, type JobFundedEvent as u, type JobRegisteredEvent as v, type JobSettledEvent as w, JobStatus as x, type JobSubmittedEvent as y, type MessageSigner as z };
