import { S as SigningPolicy } from '../policy-6YSKAnyd.cjs';
export { E as EIP3009_TYPES, P as PERMIT2_SIGNATURE_TRANSFER_TYPES, a as PERMIT_UNBOUNDED_TYPES, b as SigningPolicyExtendOptions, c as SigningPolicyFields } from '../policy-6YSKAnyd.cjs';
export { P as PolicyViolation, a as PolicyViolationOptions } from '../errors-BelvynRI.cjs';

/**
 * Pure checking functions for SigningPolicy enforcement.
 *
 * Port of `python/bnbagent/signing/checks.py`. `inferPrimaryType` is
 * currently ahead of the Python port: it accepts nested struct graphs, the
 * Python side still requires a single non-domain struct.
 *
 * Kept separate from {@link "./policy.js"} so they can be unit-tested without
 * instantiating a full SigningPolicy and so future variations (e.g.
 * async-loggable check, dry-run check) can compose them.
 */

declare const EIP712_DOMAIN_TYPE_NAME = "EIP712Domain";
/**
 * Return the unique root of the non-domain struct dependency graph.
 *
 * Every struct is validated first (identifier names, atomic or declared
 * field types, size bounds). Nested structs and arrays of structs are
 * supported; ambiguous, disconnected or cyclic graphs are rejected before
 * the normal signing policy is applied.
 */
declare function inferPrimaryType(types: Record<string, unknown>): string;
/**
 * Apply `policy` to a typed-data sign request.
 *
 * Returns the inferred `primaryType` on success. Raises
 * {@link PolicyViolation} on first failure (does not aggregate errors).
 *
 * Ordering matters — structure → denylist → allowlist → domain → validity —
 * so the most categorical refusal is reported first.
 */
declare function check(policy: SigningPolicy, domain: Record<string, unknown>, types: Record<string, unknown>, message: Record<string, unknown>, opts?: {
    now?: number;
}): string;

export { EIP712_DOMAIN_TYPE_NAME, SigningPolicy, check, inferPrimaryType };
