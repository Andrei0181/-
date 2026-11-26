export { a as NETWORKS, N as NetworkConfig, r as resolveNetwork } from './config-2LOSqmz9.cjs';
export { A as ABILoadError, B as BNBAgentError, C as ConfigurationError, a as ContractError, E as ERC8004PartialRegistrationError, b as JobError, J as JobPaymentTokenMismatchError, N as NegotiationError, c as NetworkError, R as RelayFallbackFailedError, d as RelayObservationStatus, e as RelayRejectedError, f as RelaySubmissionUnverifiedError, g as RpcRangeLimitError, S as StorageError, T as TransactionPendingError } from './errors-BoU9VE6z.cjs';
export { A as AltanaWalletProvider, E as EVMWalletProvider, R as RelayVerifierOpts, S as SecondaryConfirmation, T as TWAKProvider, a as TurnkeyWalletProvider, b as TxPresenceProbe, c as TxProbeResult, d as confirmTxUnseen, r as resolveFallbackRpcUrls } from './provider-CV-_emxF.cjs';
export { A as AgentEndpoint, E as ERC8004Agent } from './agent-BgcwvpRJ.cjs';
export { P as Paymaster, W as WalletProvider } from './walletProvider-CVVmoGQI.cjs';
export { S as SigningPolicy } from './policy-6YSKAnyd.cjs';
export { E as ERC8183Client, x as JobStatus, a3 as TokenMetadata, a4 as TokenReference, a5 as Verdict } from './negotiation-CHGfJDK1.cjs';
export { P as PolicyViolation } from './errors-BelvynRI.cjs';
export { X as X402Signer } from './signer-CSd2iPV9.cjs';
import 'viem';
import './budget-B7A2zBXJ.cjs';
import './assets-CnGv4FU7.cjs';

/**
 * Opt-in `.env` loading for applications built on the SDK.
 *
 * The SDK never calls {@link loadEnv} at import time (library discipline —
 * a library must not mutate the process environment as a side effect of
 * being imported). Applications and examples opt in explicitly, typically
 * as the first line of their entrypoint.
 */
/**
 * Load `.env.local` then `.env` from `root`, never overriding.
 *
 * Both files are loaded with `dotenv.config({ path, override: false })`, in
 * that exact order. The ordering is the whole trick: with `override: false`
 * the *first* loader to set a key wins, so loading the local file first
 * yields the precedence
 *
 *     real environment  >  .env.local  >  .env
 *
 * (Next.js semantics). The naive alternative — `.env` first with override
 * on the local file — would let a stale dev `.env.local` left in an image
 * stomp a deployment-injected secret such as `TWAK_WALLET_PASSWORD`: an
 * incident path, not a style choice.
 *
 * `root` defaults to `process.cwd()`; there is deliberately no upward
 * directory search (the SDK has no project-root marker — callers anchor
 * the lookup explicitly).
 *
 * @returns The list of files actually loaded (existing files, in load
 * order).
 */
declare function loadEnv(root?: string): string[];

/**
 * Pin the gas-price floor (wei) for *all* chains.
 *
 * Precedence: `setMinGasPriceWei()` > `BNBAGENT_MIN_GAS_PRICE_WEI` env var
 * (global, all chains) > per-chain default.
 *
 * @throws {Error} `"min gas price must be positive"` if `wei <= 0`.
 */
declare function setMinGasPriceWei(wei: bigint): void;
/**
 * Resolve the gas-price floor (wei) for `chainId`.
 *
 * Precedence: the {@link setMinGasPriceWei} override, then the
 * `BNBAGENT_MIN_GAS_PRICE_WEI` env var, then the per-chain default
 * ({@link MIN_GAS_PRICE_WEI} for unknown chains).
 */
declare function minGasPriceWei(chainId: number): bigint;
/**
 * Set the default transaction-receipt timeout (seconds) for every write path.
 *
 * Takes precedence over the `BNBAGENT_RECEIPT_TIMEOUT` env var and applies to
 * operations executed after the call — including a cached intent executor,
 * which resolves the default lazily at execute time.
 *
 * @throws {Error} `"receipt timeout must be positive"` if `seconds <= 0`.
 */
declare function setDefaultReceiptTimeout(seconds: number): void;
/**
 * Resolve the default receipt timeout (seconds).
 *
 * Precedence: the {@link setDefaultReceiptTimeout} override, then the
 * `BNBAGENT_RECEIPT_TIMEOUT` env var, then {@link DEFAULT_RECEIPT_TIMEOUT}.
 */
declare function getDefaultReceiptTimeout(): number;
/**
 * Set the default relay-unseen abort timeout (seconds) for sponsored write
 * paths. `0` disables the early abort entirely — the wait then runs to the
 * full receipt timeout regardless of transaction visibility.
 *
 * Takes precedence over the `BNBAGENT_RELAY_UNSEEN_TIMEOUT` env var and is
 * resolved lazily at execute time, like the receipt timeout.
 *
 * @throws {Error} `"relay unseen timeout must be >= 0"` if `seconds < 0`.
 */
declare function setRelayUnseenTimeout(seconds: number): void;
/**
 * Resolve the default relay-unseen abort timeout (seconds).
 *
 * Precedence: the {@link setRelayUnseenTimeout} override, then the
 * `BNBAGENT_RELAY_UNSEEN_TIMEOUT` env var, then
 * {@link DEFAULT_RELAY_UNSEEN_TIMEOUT}. A value of `0` disables the early
 * abort.
 */
declare function getRelayUnseenTimeout(): number;

/**
 * Per-account nonce tracker with local caching and auto-recovery.
 *
 * Production-grade nonce management for sequential blockchain transactions:
 *   - Seeds from "pending" on first use (captures in-mempool txs)
 *   - Local increment avoids RPC on every send
 *   - Re-syncs on nonce-too-low errors, never on ambiguous acceptance
 *   - Safe under concurrent `getNonce()` calls via a promise-chain mutex
 *   - Singleton per (rpcUrl, account) — shared across client instances
 *
 * Port of `python/bnbagent/core/nonce_manager.py`; see that module and its
 * tests (`python/tests/test_nonce_manager.py`) for the authoritative
 * semantics this file mirrors.
 */
/**
 * Structural shape this module needs from a viem-like client. Kept minimal
 * (rather than requiring a full `PublicClient`) so the manager stays
 * decoupled from viem's client machinery and tests can pass a plain mock
 * object.
 */
interface NonceManagerClient {
    transport?: {
        url?: string;
    };
    uid?: string;
    getTransactionCount(args: {
        address: `0x${string}`;
        blockTag: "pending";
    }): Promise<number>;
}
/**
 * Thread-safe (async-safe) nonce manager with local tracking and chain
 * re-sync on error.
 *
 * Usage:
 * ```ts
 * const nonceMgr = NonceManager.forAccount(client, accountAddress);
 * const nonce = await nonceMgr.getNonce(); // auto-seeds, then increments locally
 * // ... send tx with nonce ...
 * // on nonce error:
 * if (await nonceMgr.handleError(error, nonce)) {
 *   // retry with a new nonce from getNonce()
 * }
 * ```
 */
declare class NonceManager {
    private static instances;
    private readonly client;
    private readonly account;
    private readonly mutex;
    private nonce;
    private constructor();
    /**
     * Get or create a NonceManager singleton for this account + RPC endpoint.
     *
     * Two client instances sharing the same wallet and RPC will automatically
     * share the same NonceManager.
     */
    static forAccount(client: NonceManagerClient, account: `0x${string}`): NonceManager;
    /** Clear all singleton instances. For testing only. */
    static _clearAll(): void;
    /**
     * Get the next nonce to use.
     *
     * The first call seeds from chain ("pending"). Subsequent calls increment
     * locally without RPC. Safe under concurrency — concurrent callers each
     * get a unique nonce.
     */
    getNonce(): Promise<number>;
    /**
     * Re-sync after a nonce-too-low rejection. Already-known and underpriced
     * responses must instead be reconciled using the original transaction hash.
     *
     * @param error - The error raised by broadcasting the transaction.
     * @param usedNonce - The nonce that was used in the failed transaction
     * (kept for logging/debugging parity with the Python implementation).
     * @returns True for a nonce-too-low rejection that allows a retry.
     */
    handleError(error: unknown, usedNonce: number): Promise<boolean>;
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
    reset(): void;
}

/**
 * Shared, network-independent constants.
 *
 * Port of `python/bnbagent/constants.py`.
 */
/** Base URL of the 8004scan indexer REST API. */
declare const SCAN_API_URL = "https://www.8004scan.io/api/v1";

export { NonceManager, SCAN_API_URL, getDefaultReceiptTimeout, getRelayUnseenTimeout, loadEnv, minGasPriceWei, setDefaultReceiptTimeout, setMinGasPriceWei, setRelayUnseenTimeout };
