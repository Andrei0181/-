import { s as SignatureResult, A as ExpectedEip3009Route } from './walletProvider-CVVmoGQI.cjs';
import { S as SessionBudgetTracker } from './budget-B7A2zBXJ.cjs';

/**
 * X402Signer — x402-specific signing wrapper around a typed-data signer.
 *
 * The wallet's `SigningPolicy` defends against the *structural* class of
 * blind-sign attacks (unknown domain, denylisted primary type, validity
 * window). X402Signer adds the *transactional* layer on top:
 *
 * - expected-recipient byte-equal verification (the LLM cannot quietly
 *   redirect a payment by altering `message.to`)
 * - per-call max-value cap per token (so a malicious 402 challenge with an
 *   inflated `value` is rejected before signing)
 * - session-cumulative budget tracker (rate-limits a compromised agent even
 *   if individual calls are within max-value)
 *
 * This is deliberately an EIP-3009-only signer: every call must carry a
 * caller-selected catalog route for `TransferWithAuthorization`. Generic
 * typed-data signing belongs on the wallet's separately policy-gated API.
 *
 * Port of `python/bnbagent/x402/signer.py`.
 */

/**
 * The narrow contract X402Signer actually depends on.
 *
 * Matching is structural: any object with the right shape can be passed —
 * no inheritance from `WalletProvider` required (mirrors coinbase x402's
 * `ClientEvmSigner`: "deliberately tiny, structural — the entire wallet
 * contract for the buyer"). `supports` is optional; when present and
 * callable it is consulted at `X402Signer` construction time.
 */
interface TypedDataSigner {
    readonly address: string;
    signTypedData(domain: Record<string, unknown>, types: Record<string, {
        name: string;
        type: string;
    }[]>, message: Record<string, unknown>): Promise<SignatureResult>;
    supports?(capability: string): boolean;
}
/** Constructor options for {@link X402Signer}. */
interface X402SignerOptions {
    /**
     * `{tokenAddress: maxBaseUnits}` cap on `message.value` for any
     * `signPayment` call against that token (e.g. `{U_MAINNET: 1_000_000n}`
     * for 1 USDC-scale unit; choose units consistent with the on-chain
     * token). Missing token → no per-call cap.
     */
    maxValuePerCall?: Record<string, bigint>;
    /**
     * `{tokenAddress: totalBaseUnits}` cap on cumulative spend across all
     * `signPayment` calls in this signer's lifetime. Pass an existing
     * {@link SessionBudgetTracker} to share one cumulative budget across
     * request-scoped signer instances. Independent of the per-call cap.
     */
    sessionBudget?: Record<string, bigint> | SessionBudgetTracker;
}
/** Arguments to {@link X402Signer.signPayment}. */
interface SignPaymentOptions {
    /**
     * EIP-712 domain; `chainId` + `verifyingContract` must be present
     * (checked by the wallet's `SigningPolicy`).
     */
    domain: Record<string, unknown>;
    /** EIP-712 types dict. */
    types: Record<string, {
        name: string;
        type: string;
    }[]>;
    /**
     * Struct values. Must include `to` and `from` for X402Signer's
     * recipient/signer-binding guards, and `value` for the amount guards
     * (defaults to `0` if absent).
     */
    message: Record<string, unknown>;
    /**
     * Caller-selected EIP-3009 route produced by
     * {@link resolveExpectedEip3009Route}. It is mandatory: the signer
     * re-resolves it through the catalog and binds chain/token/method/domain
     * fields before reserving budget or asking the wallet to sign.
     */
    expectedRoute: ExpectedEip3009Route;
    /**
     * A valid EVM address the caller commits to as the payee. It is normalized
     * and compared against the valid EVM address in `message.to`. Any drift →
     * `X402RecipientMismatchError`.
     */
    expectedTo: string;
}
/**
 * Constrained signer for x402 payment flows.
 *
 * Construct once per wallet (any {@link TypedDataSigner}) per scope/session.
 * Pass the resulting signer to agent tool functions instead of the raw
 * wallet — the closure then cannot bypass the policy stack.
 */
declare class X402Signer {
    #private;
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
    constructor(wallet: TypedDataSigner, opts?: X402SignerOptions);
    get walletAddress(): string;
    get budget(): SessionBudgetTracker;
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
    signPayment(opts: SignPaymentOptions): Promise<SignatureResult>;
}

export { type SignPaymentOptions as S, type TypedDataSigner as T, X402Signer as X, type X402SignerOptions as a };
