import {
  SIGN_TYPED_DATA,
  SessionBudgetTracker,
  UnsupportedWalletOperation,
  X402AmountExceededError,
  X402PolicyError,
  X402RecipientMismatchError,
  requireExpectedEip3009Route
} from "./chunk-KB4EELPX.js";
import {
  EIP3009_CANONICAL_FIELDS,
  PolicyViolation,
  describeValue,
  summarizeParserError
} from "./chunk-ZDECP32Q.js";

// src/x402/signer.ts
import { getAddress as toChecksumAddress } from "viem";
var CANONICAL_EIP712_DOMAIN_KEYS = [
  "name",
  "version",
  "chainId",
  "verifyingContract"
];
var CANONICAL_EIP712_DOMAIN_FIELDS = [
  { name: "name", type: "string" },
  { name: "version", type: "string" },
  { name: "chainId", type: "uint256" },
  { name: "verifyingContract", type: "address" }
];
function hasCanonicalEip712Domain(domain, types) {
  const domainKeys = Object.keys(domain);
  if (domainKeys.length !== CANONICAL_EIP712_DOMAIN_KEYS.length || !CANONICAL_EIP712_DOMAIN_KEYS.every((key) => Object.hasOwn(domain, key))) {
    return false;
  }
  const fields = types.EIP712Domain;
  return Array.isArray(fields) && fields.length === CANONICAL_EIP712_DOMAIN_FIELDS.length && fields.every((field, index) => {
    const canonical = CANONICAL_EIP712_DOMAIN_FIELDS[index];
    return canonical !== void 0 && Object.keys(field).length === 2 && field.name === canonical.name && field.type === canonical.type;
  });
}
function hasCanonicalEip3009Fields(types) {
  const fields = types.TransferWithAuthorization;
  return Array.isArray(fields) && fields.length === EIP3009_CANONICAL_FIELDS.length && fields.every((field, index) => {
    const canonical = EIP3009_CANONICAL_FIELDS[index];
    return canonical !== void 0 && Object.keys(field).length === 2 && field.name === canonical[0] && field.type === canonical[1];
  });
}
var X402Signer = class {
  #wallet;
  #maxValue = /* @__PURE__ */ new Map();
  #budget;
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
  constructor(wallet, opts = {}) {
    const { supports } = wallet;
    if (typeof supports === "function" && !supports.call(wallet, SIGN_TYPED_DATA)) {
      throw new UnsupportedWalletOperation(SIGN_TYPED_DATA, {
        reason: "this wallet cannot sign EIP-712 typed data, so X402Signer cannot produce x402 payment signatures",
        alternative: "use the wallet's delegated x402 payer instead (wallet kinds that sign payments internally, e.g. twak)"
      });
    }
    this.#wallet = wallet;
    if (opts.maxValuePerCall) {
      for (const [addr, cap] of Object.entries(opts.maxValuePerCall)) {
        this.#maxValue.set(toChecksumAddress(addr), cap);
      }
    }
    this.#budget = opts.sessionBudget instanceof SessionBudgetTracker ? opts.sessionBudget : new SessionBudgetTracker(opts.sessionBudget);
  }
  get walletAddress() {
    return this.#wallet.address;
  }
  get budget() {
    return this.#budget;
  }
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
  async signPayment(opts) {
    const { domain, types, message, expectedRoute, expectedTo } = opts;
    let expected;
    try {
      expected = requireExpectedEip3009Route(expectedRoute);
    } catch (e) {
      throw new X402PolicyError(
        "expected EIP-3009 route is missing, unavailable, or does not match the asset catalog",
        { cause: e }
      );
    }
    let verifying;
    try {
      verifying = toChecksumAddress(domain.verifyingContract);
    } catch (e) {
      throw new X402PolicyError(
        `invalid or missing verifyingContract in EIP-712 domain: ${describeValue(domain.verifyingContract)}`,
        { cause: summarizeParserError(e) }
      );
    }
    if (!hasCanonicalEip712Domain(domain, types)) {
      throw new X402PolicyError(
        "typed data does not have the canonical EIP-712 domain (name, version, chainId, verifyingContract)"
      );
    }
    const primaryTypes = Object.keys(types).filter(
      (typeName) => typeName !== "EIP712Domain"
    );
    const domainChainId = domain.chainId;
    const chainMatches = typeof domainChainId === "number" && Number.isSafeInteger(domainChainId) && domainChainId === expected.chainId || typeof domainChainId === "bigint" && domainChainId === BigInt(expected.chainId);
    if (!chainMatches || verifying !== expected.address || domain.name !== expected.name || domain.version !== expected.version || primaryTypes.length !== 1 || primaryTypes[0] !== "TransferWithAuthorization") {
      throw new X402PolicyError(
        "typed data does not match the expected EIP-3009 route (chain, token, method, name, or version)"
      );
    }
    if (!hasCanonicalEip3009Fields(types)) {
      throw new X402PolicyError(
        "types.TransferWithAuthorization does not match the canonical EIP-3009 field shape (from address, to address, value uint256, validAfter uint256, validBefore uint256, nonce bytes32)"
      );
    }
    const msgTo = message.to;
    if (typeof msgTo !== "string") {
      throw new X402RecipientMismatchError(
        `message.to is missing or not an address: ${describeValue(msgTo)}`
      );
    }
    let msgToCs;
    let expectedToCs;
    try {
      msgToCs = toChecksumAddress(msgTo);
      expectedToCs = toChecksumAddress(expectedTo);
    } catch {
      throw new X402RecipientMismatchError(
        `message.to and expectedTo must be valid addresses: message.to=${describeValue(msgTo)}, expectedTo=${describeValue(expectedTo)}`
      );
    }
    if (msgToCs !== expectedToCs) {
      throw new X402RecipientMismatchError(
        `expectedTo=${expectedToCs} does not match message.to=${msgToCs} \u2014 refusing to sign`
      );
    }
    let value;
    try {
      value = BigInt(message.value ?? 0);
    } catch (e) {
      throw new X402AmountExceededError(
        `message.value is not a valid integer amount: ${describeValue(message.value)}`,
        { cause: summarizeParserError(e) }
      );
    }
    if (value < 0n) {
      throw new X402AmountExceededError(
        `message.value must be non-negative, got ${describeValue(value)}`
      );
    }
    const cap = this.#maxValue.get(verifying);
    if (cap !== void 0 && value > cap) {
      throw new X402AmountExceededError(
        `value ${describeValue(value)} exceeds max_value_per_call=${describeValue(cap)} for token ${verifying}`
      );
    }
    const msgFrom = message.from;
    if (typeof msgFrom !== "string") {
      throw new X402RecipientMismatchError(
        `message.from is missing or not an address: ${describeValue(msgFrom)}`
      );
    }
    let walletCs;
    let msgFromCs;
    try {
      walletCs = toChecksumAddress(this.#wallet.address);
      msgFromCs = toChecksumAddress(msgFrom);
    } catch {
      throw new X402RecipientMismatchError(
        `message.from is not a valid address: ${describeValue(msgFrom)}`
      );
    }
    if (msgFromCs !== walletCs) {
      throw new X402RecipientMismatchError(
        `message.from=${msgFromCs} does not match wallet ${walletCs} \u2014 refusing to sign`
      );
    }
    this.#budget.reserve(verifying, value);
    try {
      return await this.#wallet.signTypedData(domain, types, message);
    } catch (e) {
      this.#budget.rollback(verifying, value);
      if (e instanceof PolicyViolation) {
        throw new X402PolicyError(e.message, { cause: e });
      }
      throw e;
    }
  }
};

export {
  X402Signer
};
