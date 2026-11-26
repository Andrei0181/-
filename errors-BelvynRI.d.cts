/**
 * Exceptions raised by SigningPolicy enforcement.
 *
 * Port of `python/bnbagent/signing/errors.py`.
 */
/** Optional structured context attached to a {@link PolicyViolation}. */
interface PolicyViolationOptions {
    primaryType?: string;
    chainId?: number;
    verifyingContract?: string;
}
/**
 * A SigningPolicy check rejected a `signTypedData` request.
 *
 * Carries structured fields so callers can render user-facing diagnostics or
 * branch on rejection reason without parsing the message string.
 */
declare class PolicyViolation extends Error {
    readonly reason: string;
    readonly primaryType?: string;
    readonly chainId?: number;
    readonly verifyingContract?: string;
    constructor(reason: string, opts?: PolicyViolationOptions);
}

export { PolicyViolation as P, type PolicyViolationOptions as a };
