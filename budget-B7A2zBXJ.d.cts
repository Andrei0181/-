/**
 * In-memory per-token session budget tracker for X402Signer.
 *
 * Tracks cumulative spending per checksum-normalized token contract within
 * the lifetime of a single X402Signer instance. Caps are configured at
 * construction.
 *
 * Concurrency model: JavaScript is single-threaded, but `signPayment` still
 * awaits the (possibly slow) underlying `signTypedData` call — so two
 * `signPayment` calls started concurrently (e.g. via `Promise.all`) can
 * interleave. The canonical safe-under-concurrency API is {@link reserve} +
 * {@link rollback}: `reserve` performs a synchronous check-and-increment
 * with no `await` between the check and the increment, so no interleaving
 * point exists for a second caller to observe stale `spent`. The caller
 * does the slow work (signing) *after* `reserve` returns and calls
 * `rollback` if anything fails — preserving the "rejected signs never
 * consume budget" invariant.
 *
 * Port of `python/bnbagent/x402/budget.py` (the thread-`Lock`-guarded
 * critical section there becomes "no `await` inside the critical section"
 * here — the JS single-threaded equivalent of atomicity).
 */
/** Per-token cumulative spend tracker with caps. */
declare class SessionBudgetTracker {
    #private;
    /**
     * @param caps `{checksumOrRawTokenAddress: maxTotalBaseUnits}`. Addresses
     *   are checksum-normalized on construction; a missing token is treated
     *   as having no cap — i.e. unlimited session spend for that token
     *   (per-call cap is still enforced separately by `X402Signer`).
     */
    constructor(caps?: Record<string, bigint>);
    capFor(token: string): bigint | null;
    spent(token: string): bigint;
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
    reserve(token: string, amount: bigint): void;
    /**
     * Release an earlier {@link reserve} (decrement, floored at zero).
     *
     * Pure arithmetic — never throws, even on a redundant double-rollback.
     */
    rollback(token: string, amount: bigint): void;
}

export { SessionBudgetTracker as S };
