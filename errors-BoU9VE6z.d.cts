/**
 * Custom exceptions for bnbagent SDK.
 *
 * Provides a hierarchy of domain-specific exceptions for better error handling
 * and propagation throughout the SDK.
 */
/**
 * Base exception for all bnbagent SDK errors.
 */
declare class BNBAgentError extends Error {
    constructor(message?: string);
}
/**
 * Contract call or transaction failed.
 *
 * Raised when a smart contract interaction fails, including:
 * - Transaction reverts
 * - Gas estimation failures
 * - Invalid function calls
 */
declare class ContractError extends BNBAgentError {
    constructor(message?: string);
}
/**
 * Storage operation failed.
 *
 * Raised when file or IPFS storage operations fail, including:
 * - File not found
 * - Upload/download failures
 * - Invalid data format
 */
declare class StorageError extends BNBAgentError {
    constructor(message?: string);
}
/**
 * Missing or invalid configuration.
 *
 * Raised when required configuration is missing or invalid, including:
 * - Missing environment variables
 * - Invalid contract addresses
 * - Missing private keys
 */
declare class ConfigurationError extends BNBAgentError {
    constructor(message?: string);
}
/**
 * Failed to load contract ABI.
 *
 * Raised when ABI file loading fails, including:
 * - File not found
 * - Invalid JSON format
 */
declare class ABILoadError extends BNBAgentError {
    constructor(message?: string);
}
/**
 * Network or RPC communication failed.
 *
 * Raised when network operations fail, including:
 * - RPC connection errors
 * - Rate limiting (429)
 * - Timeouts
 */
declare class NetworkError extends BNBAgentError {
    constructor(message?: string);
}
/**
 * An RPC log/range query was rejected by the node's rate or range limit
 * (e.g. JSON-RPC ``-32005 limit exceeded``).
 *
 * Retryable: the queried data may exist but could not be fetched right
 * now — callers must NOT treat this as "event not found".
 */
declare class RpcRangeLimitError extends NetworkError {
    constructor(message?: string);
}
/**
 * Job operation failed.
 *
 * Raised when job-related operations fail, including:
 * - Job not found
 * - Invalid job state
 * - Unauthorized access
 */
declare class JobError extends BNBAgentError {
    constructor(message?: string);
}
/** The caller's expected token differs from the job's on-chain token. */
declare class JobPaymentTokenMismatchError extends JobError {
    readonly jobId: bigint;
    readonly expectedToken: `0x${string}`;
    readonly actualToken: `0x${string}`;
    constructor(jobId: bigint, expectedToken: `0x${string}`, actualToken: `0x${string}`);
}
/**
 * Negotiation failed.
 *
 * Raised when negotiation operations fail, including:
 * - Price validation errors
 * - Invalid terms
 * - Unsupported service types
 */
declare class NegotiationError extends BNBAgentError {
    constructor(message?: string);
}
/**
 * A transaction was submitted, or its broadcast result is uncertain, and no
 * receipt arrived within the timeout.
 *
 * This is NOT a failure: the transaction may still confirm on-chain. Callers
 * must surface ``txHash`` and reconcile it before any resubmission, and
 * must NOT treat this as a revert. Distinct from {@link ContractError},
 * which means the transaction failed (reverted, rejected, or never broadcast).
 */
declare class TransactionPendingError extends BNBAgentError {
    readonly txHash: string;
    readonly timeoutSeconds: number;
    /**
     * Where in the relay-observability state machine this timeout sits:
     * `"public_tx_pending"` (default — wait, do not re-send the nonce) or
     * `"receipt_timeout_but_tx_visible"` (a relay hash the RPC has seen but
     * that never mined within the timeout — likely stuck in the mempool;
     * escalate rather than retry).
     */
    relayStatus: RelayObservationStatus;
    constructor(txHash: string, timeoutSeconds: number, message?: string);
}
/**
 * Distinct outcomes of waiting on a relay/sponsored write. The previous
 * single "timeout" collapsed states with opposite retry semantics; callers
 * can now branch on `relayStatus` instead of parsing messages:
 * - `public_tx_pending` — tx visible, still waiting: wait, never re-send.
 * - `relay_submission_unverified` — relay returned a hash no RPC can see:
 *   the SDK self-pay fallback handles it; blind resubmission is unsafe.
 * - `relay_rejected` — the relay refused the submission; no nonce was
 *   consumed, retrying (or self-paying) is safe.
 * - `receipt_timeout_but_tx_visible` — tx seen but unmined for the whole
 *   receipt timeout: likely gas-price-stuck, escalate.
 */
type RelayObservationStatus = "public_tx_pending" | "relay_submission_unverified" | "relay_rejected" | "receipt_timeout_but_tx_visible";
/**
 * A relay returned a transaction hash, but the configured chain RPC never
 * observed that transaction before the receipt timeout expired.
 *
 * Unlike {@link TransactionPendingError}, this does not prove that the
 * transaction reached the network. Callers must not persist the hash as a
 * known-pending transaction.
 */
declare class RelaySubmissionUnverifiedError extends BNBAgentError {
    readonly txHash: string;
    readonly timeoutSeconds: number;
    readonly relayStatus: RelayObservationStatus;
    /**
     * Verdict of the multi-RPC secondary confirmation that ran before this
     * error was acted on: `"confirmed-unseen"` (fallback RPCs corroborate),
     * `"inconclusive"` (the quorum was unavailable or conflicting), or
     * `"not-checked"`.
     * Assigned by the executor after the error is raised by the receipt wait.
     */
    secondaryRpcResult: "confirmed-unseen" | "inconclusive" | "not-checked";
    constructor(txHash: string, timeoutSeconds: number, message?: string);
}
/**
 * The relay accepted a transaction but never broadcast it, AND the automatic
 * self-pay fallback could not be sent — the wallet has no BNB for gas, or the
 * self-pay broadcast failed for a non-nonce reason.
 *
 * Extends {@link RelaySubmissionUnverifiedError} so every existing
 * classification site (retryable=false, `tx_unverified` mapping) treats it
 * exactly like an unverified relay submission: the nonce state is ambiguous,
 * so blind resubmission is unsafe.
 */
declare class RelayFallbackFailedError extends RelaySubmissionUnverifiedError {
    readonly fallbackReason: string;
    constructor(txHash: string, timeoutSeconds: number, fallbackReason: string, options?: {
        cause?: unknown;
    });
}
/**
 * The relay refused a sponsored submission outright.
 *
 * Deliberately NOT a subclass of {@link RelaySubmissionUnverifiedError} —
 * the semantics are opposite: a definite rejection means no transaction was
 * accepted and no nonce was consumed, so retrying (or self-paying the same
 * payload) is safe. `definite` is `true` only for an explicit JSON-RPC error
 * from the relay; an HTTP/transport failure sets `definite: false` because
 * the submission may or may not have entered the relay queue, and callers
 * must NOT automatically re-send in that ambiguous state.
 */
declare class RelayRejectedError extends BNBAgentError {
    readonly reason: string;
    readonly definite: boolean;
    readonly relayStatus: RelayObservationStatus;
    constructor(reason: string, definite: boolean, options?: {
        rpcErrorCode?: number;
        cause?: unknown;
    });
    readonly rpcErrorCode?: number;
}
/**
 * An ERC-8004 agent was registered on-chain (``agent_id`` assigned) but the
 * follow-up ``setAgentURI`` that populates the ``registrations[]`` field did
 * not complete.
 *
 * The agent exists and is owned by the wallet; only URI completion is
 * outstanding. ``txHash`` is set only when the completion tx was broadcast
 * but left pending (the cause is a {@link TransactionPendingError}). A relay
 * hash that was never observed is retained on ``cause`` and sets
 * ``retryable=false`` so callers do not blindly resubmit it.
 */
declare class ERC8004PartialRegistrationError extends BNBAgentError {
    readonly agentId: number;
    readonly agentUri: string | null;
    readonly cause: unknown;
    readonly txHash: string | null;
    readonly retryable: boolean;
    constructor(agentId: number, agentUri: string | null, cause: unknown, txHash?: string | null, retryable?: boolean);
}

export { ABILoadError as A, BNBAgentError as B, ConfigurationError as C, ERC8004PartialRegistrationError as E, JobPaymentTokenMismatchError as J, NegotiationError as N, RelayFallbackFailedError as R, StorageError as S, TransactionPendingError as T, ContractError as a, JobError as b, NetworkError as c, type RelayObservationStatus as d, RelayRejectedError as e, RelaySubmissionUnverifiedError as f, RpcRangeLimitError as g };
