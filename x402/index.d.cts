export { S as SessionBudgetTracker } from '../budget-B7A2zBXJ.cjs';
import { A as AssetId } from '../assets-CnGv4FU7.cjs';
export { B as B402WalletRoute, D as DelegatedX402ExactPayerCapability, z as ExpectedB402Asset, A as ExpectedEip3009Route, F as ExpectedX402Resource, G as ExpectedX402Route, H as X402ExactEip3009PaymentResult, J as X402ExactNoPaymentResult, x as X402ExactPaymentResult, K as X402ExactPermit2PaymentResult, w as X402ExactRequestOptions, X as X402Payer, L as X402PaymentOption, y as X402PaymentResult, v as X402Quote, M as X402ResourceValue, N as X402TransferMethod, O as expectedAssetFromPaymentOption, Q as paymentOptionFromCli, R as quoteFromCli, U as requireB402WalletRoute, V as requireExpectedEip3009Route, Y as resolveB402Asset, Z as resolveExpectedEip3009Route } from '../walletProvider-CVVmoGQI.cjs';
export { S as SignPaymentOptions, T as TypedDataSigner, X as X402Signer, a as X402SignerOptions } from '../signer-CSd2iPV9.cjs';
import 'viem';

/**
 * Errors raised by X402Signer.
 *
 * Port of `python/bnbagent/x402/errors.py`.
 */

/**
 * Base class for X402Signer-layer refusals.
 *
 * Accepts (and forwards) the standard `ErrorOptions.cause` so subclasses
 * further down the chain (e.g. {@link X402PolicyError}) can chain an
 * underlying error without it being swallowed by this base constructor.
 */
declare class X402SignerError extends Error {
    constructor(message?: string, options?: ErrorOptions);
}
/**
 * `message.to` did not byte-equal the caller-supplied `expectedTo`.
 *
 * Forces the caller to commit to a destination address before invoking the
 * signer; defends against an upstream LLM tool quietly altering the payee
 * in a 402 challenge. Also raised when `message.from` does not match the
 * wallet's own address (the "signer binding" guard).
 */
declare class X402RecipientMismatchError extends X402SignerError {
    constructor(message?: string);
}
/**
 * `message.value` exceeded the per-call `maxValuePerCall` for this token, or
 * was not a valid integer amount. Forwards `cause` so a malformed-value
 * parse error can be chained.
 */
declare class X402AmountExceededError extends X402SignerError {
    constructor(message?: string, options?: ErrorOptions);
}
/** The session budget for this token would be exceeded by this call. */
declare class X402BudgetExhaustedError extends X402SignerError {
    constructor(message?: string);
}
/** A SigningPolicy violation surfaced from the underlying wallet. */
declare class X402PolicyError extends X402SignerError {
    constructor(message?: string, opts?: {
        cause?: unknown;
    });
}
/**
 * The quote's `accepts` list held no route this client can pay.
 *
 * The quoting client filters out routes on chains it does not support, so
 * an empty list means the endpoint and the wallet share no network.
 */
declare class X402NoPayableRouteError extends X402SignerError {
    constructor(message?: string);
}
/** A wallet cannot pay the requested method for the exact expected asset. */
declare class UnsupportedWalletRouteError extends X402SignerError {
    readonly walletKind: string;
    readonly network: string;
    readonly chainId: number;
    readonly assetId: AssetId;
    readonly transferMethod: string;
    constructor(fields: {
        walletKind: string;
        network: string;
        chainId: number;
        assetId: AssetId;
        transferMethod: string;
    });
}

export { UnsupportedWalletRouteError, X402AmountExceededError, X402BudgetExhaustedError, X402NoPayableRouteError, X402PolicyError, X402RecipientMismatchError, X402SignerError };
