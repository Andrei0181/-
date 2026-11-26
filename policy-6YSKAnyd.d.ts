/**
 * SigningPolicy — declarative ruleset for guarding sign-typed-data calls.
 *
 * Port of `python/bnbagent/signing/policy.py`.
 *
 * The policy is the SDK's first line of defense against blind-sign attacks
 * delivered through an EIP-712 typed-data payload. It is intentionally
 * **fail-closed by default**: an unknown `verifyingContract` or an
 * unrecognised `primaryType` is refused. Callers extend the policy with
 * explicit allowlist entries when they know what they are doing.
 */
declare const EIP3009_TYPES: ReadonlySet<string>;
declare const PERMIT_UNBOUNDED_TYPES: ReadonlySet<string>;
declare const PERMIT2_SIGNATURE_TRANSFER_TYPES: ReadonlySet<string>;
/** Fields accepted by the {@link SigningPolicy} constructor (all optional; unset fields fall back to the same defaults as the Python dataclass). */
interface SigningPolicyFields {
    /** `"chainId:checksumAddress"` keys — same representation as {@link SigningPolicy.domainAllowlist}. */
    domainAllowlist?: Iterable<string>;
    primaryTypeAllowlist?: Iterable<string>;
    primaryTypeDenylist?: Iterable<string>;
    validityRequiredPrimaryTypes?: Iterable<string>;
    maxValidityWindowSeconds?: number;
    maxFutureValiditySeconds?: number;
    allowUnknownDomain?: boolean;
}
/** `extend()` options: set-like fields are pairs/iterables unioned with the current value; scalars replace. */
interface SigningPolicyExtendOptions {
    domainAllowlist?: Iterable<readonly [number, string]>;
    primaryTypeAllowlist?: Iterable<string>;
    primaryTypeDenylist?: Iterable<string>;
    validityRequiredPrimaryTypes?: Iterable<string>;
    maxValidityWindowSeconds?: number;
    maxFutureValiditySeconds?: number;
    allowUnknownDomain?: boolean;
}
/**
 * Immutable signing ruleset.
 *
 * Construct via {@link SigningPolicy.strictDefault} (recommended) or
 * {@link SigningPolicy.permissive} (testing only). Extend with
 * {@link SigningPolicy.extend} to add new known domains or primary types.
 */
declare class SigningPolicy {
    #private;
    /** `(chainId, checksumAddress)` pairs allowed as the EIP-712 `verifyingContract`, keyed as `"chainId:checksumAddress"`. */
    get domainAllowlist(): ReadonlySet<string>;
    /** EIP-712 primary type names accepted. */
    get primaryTypeAllowlist(): ReadonlySet<string>;
    /** Names refused unconditionally; takes precedence over the allowlist. */
    get primaryTypeDenylist(): ReadonlySet<string>;
    /** Primary types that MUST carry valid `validBefore` / `validAfter` fields. */
    get validityRequiredPrimaryTypes(): ReadonlySet<string>;
    /** Upper bound on `validBefore - validAfter`. Defaults to 600s (10 min). */
    readonly maxValidityWindowSeconds: number;
    /** Upper bound on `validBefore - now`. Defaults to 900s (15 min). */
    readonly maxFutureValiditySeconds: number;
    /** Bypass {@link domainAllowlist}. Must be set explicitly; default `false`. */
    readonly allowUnknownDomain: boolean;
    /** Environment values (case-insensitive) that block `permissive()` construction unless `allowInProduction` is passed. */
    static readonly PRODUCTION_ENV_MARKERS: ReadonlySet<string>;
    private static assertUnknownDomainAllowed;
    constructor(fields?: SigningPolicyFields);
    /**
     * Recommended fail-closed default for direct-SDK callers.
     *
     * Defaults are deliberately narrow:
     * - domain: only active catalog assets verified for EIP-3009;
     * - allowlist: only EIP-3009 `TransferWithAuthorization` and
     *   `ReceiveWithAuthorization` — the well-understood single-use
     *   authorisation pattern x402 uses;
     * - denylist: every unbounded Permit variant (ERC-2612 / Permit2
     *   AllowanceTransfer);
     * - validity: required for the allowlisted EIP-3009 types, capped at
     *   600s window / 900s future.
     *
     * Permit2 SignatureTransfer types are intentionally **not** allowlisted
     * by default; extend the policy if you need them.
     */
    static strictDefault(): SigningPolicy;
    /**
     * Testing-only escape: `allowUnknownDomain=true` and empty deny/allow sets.
     *
     * Refuses to construct when `ENV` or `ENVIRONMENT` env vars indicate a
     * production-class environment (case-insensitive match against
     * {@link PRODUCTION_ENV_MARKERS}). Pass `allowInProduction: true` for
     * break-glass scenarios where you understand the consequences.
     *
     * Always `console.warn`s on construction (even outside production) so the
     * bypass shows up in audit grep. Never use this in agent-reachable code
     * paths.
     *
     * @throws {Error} When env indicates production and `allowInProduction` is
     *   not set.
     */
    static permissive(opts?: {
        allowInProduction?: boolean;
    }): SigningPolicy;
    /**
     * Return a new policy with extended/overridden fields.
     *
     * Set-like arguments are *unioned* with the current value (additive).
     * Scalar arguments replace the current value when provided.
     */
    extend(opts?: SigningPolicyExtendOptions): SigningPolicy;
    /**
     * Serialise to a plain object suitable for JSON round-trips.
     *
     * Sets become sorted arrays for deterministic output; domain entries
     * become `[chainId, address]` pairs. Round-trips via {@link fromDict}.
     */
    toDict(): Record<string, unknown>;
    /**
     * Reconstruct a SigningPolicy from its {@link toDict} output.
     *
     * Missing keys fall back to the constructor defaults (empty sets / 600s
     * window / 900s future / `false` unknown-domain).
     *
     * @throws {Error} On malformed entries (e.g. a domain entry that is not a
     *   two-element array), or on a chainId / maxValidityWindowSeconds /
     *   maxFutureValiditySeconds that isn't strictly integer-coercible (e.g.
     *   hex "0x38" or exponent "1e2" strings) — mirrors Python's `int()`.
     */
    static fromDict(d: Record<string, unknown>, opts?: {
        allowInProduction?: boolean;
    }): SigningPolicy;
    /** Multi-line operator-friendly summary; safe for logs + CLI output. */
    toString(): string;
}

export { EIP3009_TYPES as E, PERMIT2_SIGNATURE_TRANSFER_TYPES as P, SigningPolicy as S, PERMIT_UNBOUNDED_TYPES as a, type SigningPolicyExtendOptions as b, type SigningPolicyFields as c };
