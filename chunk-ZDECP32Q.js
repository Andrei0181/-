import {
  knownEip3009PaymentTokens
} from "./chunk-MJO7UOWE.js";

// src/signing/errors.ts
var PolicyViolation = class extends Error {
  reason;
  primaryType;
  chainId;
  verifyingContract;
  constructor(reason, opts = {}) {
    const parts = [reason];
    if (opts.primaryType) {
      parts.push(`primary_type=${opts.primaryType}`);
    }
    if (opts.chainId !== void 0) {
      parts.push(`chain_id=${opts.chainId}`);
    }
    if (opts.verifyingContract) {
      parts.push(`verifyingContract=${opts.verifyingContract}`);
    }
    super(parts.join("; "));
    this.name = "PolicyViolation";
    this.reason = reason;
    this.primaryType = opts.primaryType;
    this.chainId = opts.chainId;
    this.verifyingContract = opts.verifyingContract;
  }
};

// src/signing/policy.ts
import { getAddress as toChecksumAddress2 } from "viem";

// src/signing/checks.ts
import { getAddress as toChecksumAddress } from "viem";

// src/utils/errorMessages.ts
var MAX_VALUE_LENGTH = 64;
function describeValue(value) {
  if (value === null || value === void 0) return "None";
  if (typeof value === "object") {
    return Array.isArray(value) ? "[Array]" : "[Object]";
  }
  if (typeof value === "function") return "[Function]";
  if (typeof value === "symbol") return "[Symbol]";
  const text = String(value);
  const shown = text.length > MAX_VALUE_LENGTH ? `${text.slice(0, MAX_VALUE_LENGTH)}\u2026(${text.length} chars)` : text;
  if (typeof value !== "string") return shown;
  return JSON.stringify(shown).replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}
function summarizeParserError(error) {
  return new Error(
    describeValue(error instanceof Error ? error.message : error)
  );
}

// src/signing/checks.ts
var EIP712_DOMAIN_TYPE_NAME = "EIP712Domain";
var MAX_SCHEMA_STRUCTS = 256;
var MAX_SCHEMA_FIELDS = 4096;
var MAX_SCHEMA_DEPTH = 64;
var MAX_SCHEMA_IDENTIFIER_LENGTH = 256;
var MAX_NAMES_IN_ERROR = 8;
var IDENTIFIER_RE = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
var TYPE_REFERENCE_RE = /^([A-Za-z_$][A-Za-z0-9_$]*)((?:\[(?:[1-9][0-9]*)?\])*)$/;
var SIZED_ATOMIC_RE = /^(bytes|u?int)([1-9][0-9]*)$/;
function isAtomicType(type) {
  if (type === "address" || type === "bool" || type === "string" || type === "bytes") {
    return true;
  }
  const m = SIZED_ATOMIC_RE.exec(type);
  if (!m) return false;
  const size = Number(m[2]);
  return m[1] === "bytes" ? size <= 32 : size % 8 === 0 && size <= 256;
}
function describeNames(names) {
  const shown = names.slice(0, MAX_NAMES_IN_ERROR).map(describeValue);
  const rest = names.length - shown.length;
  return rest > 0 ? `[${shown.join(", ")}, \u2026(+${rest} more)]` : `[${shown.join(", ")}]`;
}
function collectStructEdges(types, nonDomain) {
  const names = new Set(nonDomain);
  const edges = /* @__PURE__ */ new Map();
  let fieldCount = 0;
  for (const name of nonDomain) {
    if (name.length > MAX_SCHEMA_IDENTIFIER_LENGTH || !IDENTIFIER_RE.test(name)) {
      throw new PolicyViolation(
        `EIP-712 struct name ${describeValue(name)} is not a valid identifier`
      );
    }
    if (isAtomicType(name)) {
      throw new PolicyViolation(
        `EIP-712 struct name ${describeValue(name)} shadows an atomic type`
      );
    }
    const fields = types[name];
    if (!Array.isArray(fields)) {
      throw new PolicyViolation(
        `types[${describeValue(name)}] must be an array of field descriptors, got ${describeValue(fields)}`
      );
    }
    fieldCount += fields.length;
    if (fieldCount > MAX_SCHEMA_FIELDS) {
      throw new PolicyViolation(
        `EIP-712 schema exceeds ${MAX_SCHEMA_FIELDS} fields`
      );
    }
    const children = [];
    const seen = /* @__PURE__ */ new Set();
    for (const field of fields) {
      if (typeof field !== "object" || field === null) {
        throw new PolicyViolation(
          `EIP-712 struct ${describeValue(name)} has a non-object field descriptor: ${describeValue(field)}`
        );
      }
      const fieldName = field.name;
      const fieldType = field.type;
      if (typeof fieldName !== "string" || fieldName.length > MAX_SCHEMA_IDENTIFIER_LENGTH || !IDENTIFIER_RE.test(fieldName)) {
        throw new PolicyViolation(
          `EIP-712 struct ${describeValue(name)} has a field whose name is not a valid identifier: ${describeValue(fieldName)}`
        );
      }
      if (seen.has(fieldName)) {
        throw new PolicyViolation(
          `EIP-712 struct ${describeValue(name)} declares field ${describeValue(fieldName)} twice`
        );
      }
      seen.add(fieldName);
      if (typeof fieldType !== "string" || fieldType.length > MAX_SCHEMA_IDENTIFIER_LENGTH) {
        throw new PolicyViolation(
          `EIP-712 field ${name}.${fieldName} has an invalid type: ${describeValue(fieldType)}`
        );
      }
      const match = TYPE_REFERENCE_RE.exec(fieldType);
      if (!match) {
        throw new PolicyViolation(
          `EIP-712 field ${name}.${fieldName} has a malformed type reference: ${describeValue(fieldType)}`
        );
      }
      const base = match[1];
      if (names.has(base)) {
        children.push(base);
      } else if (!isAtomicType(base)) {
        throw new PolicyViolation(
          `EIP-712 field ${name}.${fieldName} references unknown type ${describeValue(base)}`
        );
      }
    }
    edges.set(name, children);
  }
  return edges;
}
function inferPrimaryType(types) {
  const nonDomain = Object.keys(types).filter(
    (k) => k !== EIP712_DOMAIN_TYPE_NAME
  );
  if (nonDomain.length === 0) {
    throw new PolicyViolation(
      "EIP-712 types contains no non-EIP712Domain struct"
    );
  }
  if (nonDomain.length > MAX_SCHEMA_STRUCTS) {
    throw new PolicyViolation(
      `EIP-712 schema exceeds ${MAX_SCHEMA_STRUCTS} structs`
    );
  }
  const edges = collectStructEdges(types, nonDomain);
  const referenced = /* @__PURE__ */ new Set();
  for (const children of edges.values()) {
    for (const child of children) referenced.add(child);
  }
  const roots = nonDomain.filter((name) => !referenced.has(name));
  if (roots.length === 0) {
    throw new PolicyViolation(
      "EIP-712 types contains a cyclic dependency (every struct is referenced by another)"
    );
  }
  if (roots.length > 1) {
    throw new PolicyViolation(
      `EIP-712 types contains multiple non-EIP712Domain structs without a unique primary type: ${describeNames(roots)}`
    );
  }
  const root = roots[0];
  const visiting = /* @__PURE__ */ new Set();
  const visited = /* @__PURE__ */ new Set();
  const heights = /* @__PURE__ */ new Map();
  const visit = (name, depth) => {
    if (depth > MAX_SCHEMA_DEPTH) {
      throw new PolicyViolation(
        `EIP-712 nested schema exceeds depth ${MAX_SCHEMA_DEPTH}`
      );
    }
    if (visiting.has(name)) {
      throw new PolicyViolation("EIP-712 types contains a cyclic dependency");
    }
    if (visited.has(name)) {
      const height2 = heights.get(name);
      if (depth + height2 - 1 > MAX_SCHEMA_DEPTH) {
        throw new PolicyViolation(
          `EIP-712 nested schema exceeds depth ${MAX_SCHEMA_DEPTH}`
        );
      }
      return height2;
    }
    visiting.add(name);
    let height = 1;
    for (const child of edges.get(name) ?? []) {
      height = Math.max(height, 1 + visit(child, depth + 1));
    }
    visiting.delete(name);
    visited.add(name);
    heights.set(name, height);
    return height;
  };
  visit(root, 1);
  if (visited.size !== nonDomain.length) {
    throw new PolicyViolation("EIP-712 types contains disconnected structs");
  }
  return root;
}
function checksumOrNone(addr) {
  if (typeof addr !== "string") return void 0;
  try {
    return toChecksumAddress(addr);
  } catch {
    return void 0;
  }
}
function toIntStrict(value) {
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error(`${value} is not finite`);
    return Math.trunc(value);
  }
  if (typeof value === "bigint") return Number(value);
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!/^[+-]?\d+$/.test(trimmed)) {
      throw new Error(`invalid literal for int(): ${describeValue(value)}`);
    }
    return Math.trunc(Number(trimmed));
  }
  throw new Error(`${describeValue(value)} is not int-coercible`);
}
function check(policy, domain, types, message, opts = {}) {
  const primaryType = inferPrimaryType(types);
  if (domain.chainId === void 0 || domain.chainId === null) {
    throw new PolicyViolation(
      "EIP-712 domain missing chainId \u2014 refusing to sign",
      {
        primaryType
      }
    );
  }
  if (domain.verifyingContract === void 0 || domain.verifyingContract === null) {
    throw new PolicyViolation(
      "EIP-712 domain missing verifyingContract \u2014 refusing to sign",
      {
        primaryType
      }
    );
  }
  let chainId;
  try {
    chainId = toIntStrict(domain.chainId);
  } catch {
    throw new PolicyViolation(
      `EIP-712 domain chainId is not integer-coercible: ${describeValue(domain.chainId)}`,
      { primaryType }
    );
  }
  const verifying = checksumOrNone(domain.verifyingContract);
  if (verifying === void 0) {
    throw new PolicyViolation(
      `EIP-712 domain verifyingContract is not a valid address: ${describeValue(domain.verifyingContract)}`,
      { primaryType, chainId }
    );
  }
  if (policy.primaryTypeDenylist.has(primaryType)) {
    throw new PolicyViolation(
      `primary type '${primaryType}' is denylisted (unbounded allowance type \u2014 unsafe for agent signing)`,
      { primaryType, chainId, verifyingContract: verifying }
    );
  }
  if (policy.primaryTypeAllowlist.size > 0 && !policy.primaryTypeAllowlist.has(primaryType)) {
    throw new PolicyViolation(
      `primary type '${primaryType}' not in allowlist (extend SigningPolicy to opt in)`,
      { primaryType, chainId, verifyingContract: verifying }
    );
  }
  if (!policy.allowUnknownDomain) {
    const key = `${chainId}:${verifying}`;
    if (!policy.domainAllowlist.has(key)) {
      throw new PolicyViolation(
        `domain (chain_id=${chainId}, verifyingContract=${verifying}) not in allowlist; extend SigningPolicy if intentional`,
        { primaryType, chainId, verifyingContract: verifying }
      );
    }
  }
  checkFieldShape(types, primaryType, chainId, verifying);
  if (policy.validityRequiredPrimaryTypes.has(primaryType)) {
    checkValidity(policy, primaryType, message, chainId, verifying, opts.now);
  }
  return primaryType;
}
function checkFieldShape(types, primaryType, chainId, verifying) {
  if (!EIP3009_TYPES.has(primaryType)) return;
  const fields = types[primaryType];
  if (!Array.isArray(fields)) {
    throw new PolicyViolation(
      `types['${primaryType}'] must be an array of field descriptors, got ${describeValue(fields)}`,
      { primaryType, chainId, verifyingContract: verifying }
    );
  }
  const describe = (pairs) => pairs.map(([n, t]) => `${String(n)} ${String(t)}`).join(", ");
  const actual = fields.map(
    (f) => typeof f === "object" && f !== null ? [
      f.name,
      f.type
    ] : [void 0, void 0]
  );
  const matches = actual.length === EIP3009_CANONICAL_FIELDS.length && actual.every(
    ([n, t], i) => n === EIP3009_CANONICAL_FIELDS[i]?.[0] && t === EIP3009_CANONICAL_FIELDS[i]?.[1]
  );
  if (!matches) {
    throw new PolicyViolation(
      `types['${primaryType}'] does not match the canonical EIP-3009 field shape \u2014 refusing to sign a struct whose encoding differs from the on-chain type. expected (${describe(EIP3009_CANONICAL_FIELDS)}), got (${describe(actual)})`,
      { primaryType, chainId, verifyingContract: verifying }
    );
  }
}
function checkValidity(policy, primaryType, message, chainId, verifying, now) {
  if (!("validBefore" in message) || !("validAfter" in message)) {
    throw new PolicyViolation(
      `primary type '${primaryType}' requires validBefore + validAfter in message; refusing to sign open-ended authorization`,
      { primaryType, chainId, verifyingContract: verifying }
    );
  }
  let validBefore;
  let validAfter;
  try {
    validBefore = toIntStrict(message.validBefore);
    validAfter = toIntStrict(message.validAfter);
  } catch (e) {
    throw new PolicyViolation(
      `validBefore / validAfter not integer-coercible: ${e.message}`,
      { primaryType, chainId, verifyingContract: verifying }
    );
  }
  if (validBefore <= validAfter) {
    throw new PolicyViolation(
      `validBefore (${validBefore}) must be > validAfter (${validAfter})`,
      {
        primaryType,
        chainId,
        verifyingContract: verifying
      }
    );
  }
  const window = validBefore - validAfter;
  if (window > policy.maxValidityWindowSeconds) {
    throw new PolicyViolation(
      `validity window ${window}s exceeds max ${policy.maxValidityWindowSeconds}s`,
      { primaryType, chainId, verifyingContract: verifying }
    );
  }
  const current = now !== void 0 ? Math.trunc(now) : Math.trunc(Date.now() / 1e3);
  if (validBefore <= current) {
    throw new PolicyViolation(
      `validBefore (${validBefore}) is already expired (current=${current})`,
      { primaryType, chainId, verifyingContract: verifying }
    );
  }
  const future = validBefore - current;
  if (future > policy.maxFutureValiditySeconds) {
    throw new PolicyViolation(
      `validBefore ${validBefore} is ${future}s in the future, exceeds max ${policy.maxFutureValiditySeconds}s`,
      { primaryType, chainId, verifyingContract: verifying }
    );
  }
}

// src/signing/policy.ts
var EIP3009_TYPES = /* @__PURE__ */ new Set([
  "TransferWithAuthorization",
  "ReceiveWithAuthorization"
]);
var EIP3009_CANONICAL_FIELDS = [
  ["from", "address"],
  ["to", "address"],
  ["value", "uint256"],
  ["validAfter", "uint256"],
  ["validBefore", "uint256"],
  ["nonce", "bytes32"]
];
var PERMIT_UNBOUNDED_TYPES = /* @__PURE__ */ new Set([
  "Permit",
  // EIP-2612 — long-lived allowance to a spender
  "PermitSingle",
  // Permit2 AllowanceTransfer — long-lived allowance
  "PermitBatch"
  // Permit2 AllowanceTransfer (batch)
]);
var PERMIT2_SIGNATURE_TRANSFER_TYPES = /* @__PURE__ */ new Set([
  "PermitTransferFrom",
  "PermitBatchTransferFrom"
]);
function unionSets(a, b) {
  const out = new Set(a);
  for (const item of b) out.add(item);
  return out;
}
function domainKey(chainId, address) {
  return `${chainId}:${toChecksumAddress2(address)}`;
}
function domainPairsToKeys(pairs) {
  const out = /* @__PURE__ */ new Set();
  for (const [chainId, address] of pairs) out.add(domainKey(chainId, address));
  return out;
}
function parseDomainKey(key) {
  const idx = key.indexOf(":");
  return [Number(key.slice(0, idx)), key.slice(idx + 1)];
}
function sortDomainPairs(pairs) {
  return [...pairs].sort(
    (a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0)
  );
}
var SigningPolicy = class _SigningPolicy {
  // Backing storage is private so nothing outside this class can hold a
  // reference to the live Set — `Object.freeze(this)` alone does not stop
  // `set.add(...)` from mutating a Set exposed as a public field (freezing
  // an object doesn't freeze the collection it points to). The public
  // getters below hand out a fresh copy on every read instead, so a caller
  // that casts past `ReadonlySet<string>` only ever mutates a throwaway
  // copy, never the policy's own state.
  #domainAllowlist;
  #primaryTypeAllowlist;
  #primaryTypeDenylist;
  #validityRequiredPrimaryTypes;
  /** `(chainId, checksumAddress)` pairs allowed as the EIP-712 `verifyingContract`, keyed as `"chainId:checksumAddress"`. */
  get domainAllowlist() {
    return new Set(this.#domainAllowlist);
  }
  /** EIP-712 primary type names accepted. */
  get primaryTypeAllowlist() {
    return new Set(this.#primaryTypeAllowlist);
  }
  /** Names refused unconditionally; takes precedence over the allowlist. */
  get primaryTypeDenylist() {
    return new Set(this.#primaryTypeDenylist);
  }
  /** Primary types that MUST carry valid `validBefore` / `validAfter` fields. */
  get validityRequiredPrimaryTypes() {
    return new Set(this.#validityRequiredPrimaryTypes);
  }
  /** Upper bound on `validBefore - validAfter`. Defaults to 600s (10 min). */
  maxValidityWindowSeconds;
  /** Upper bound on `validBefore - now`. Defaults to 900s (15 min). */
  maxFutureValiditySeconds;
  /** Bypass {@link domainAllowlist}. Must be set explicitly; default `false`. */
  allowUnknownDomain;
  /** Environment values (case-insensitive) that block `permissive()` construction unless `allowInProduction` is passed. */
  static PRODUCTION_ENV_MARKERS = /* @__PURE__ */ new Set([
    "prod",
    "production",
    "live",
    "mainnet-prod"
  ]);
  static assertUnknownDomainAllowed(source, allowInProduction) {
    const envRaw = process.env.ENV || process.env.ENVIRONMENT || "";
    const env = envRaw.trim().toLowerCase();
    if (_SigningPolicy.PRODUCTION_ENV_MARKERS.has(env) && !allowInProduction) {
      const markers = [..._SigningPolicy.PRODUCTION_ENV_MARKERS].sort();
      throw new Error(
        `${source} refused: ENV=${JSON.stringify(envRaw)} indicates production (matches [${markers.join(", ")}]). Pass allowInProduction=true if this is intentional (e.g. break-glass).`
      );
    }
    return envRaw;
  }
  constructor(fields = {}) {
    this.#domainAllowlist = new Set(fields.domainAllowlist ?? []);
    this.#primaryTypeAllowlist = new Set(fields.primaryTypeAllowlist ?? []);
    this.#primaryTypeDenylist = new Set(fields.primaryTypeDenylist ?? []);
    this.#validityRequiredPrimaryTypes = new Set(
      fields.validityRequiredPrimaryTypes ?? []
    );
    this.maxValidityWindowSeconds = fields.maxValidityWindowSeconds ?? 600;
    this.maxFutureValiditySeconds = fields.maxFutureValiditySeconds ?? 900;
    this.allowUnknownDomain = fields.allowUnknownDomain ?? false;
    Object.freeze(this);
  }
  // ── Factory presets ──────────────────────────────────────────────────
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
  static strictDefault() {
    return new _SigningPolicy({
      domainAllowlist: knownEip3009PaymentTokens(),
      primaryTypeAllowlist: EIP3009_TYPES,
      primaryTypeDenylist: PERMIT_UNBOUNDED_TYPES,
      validityRequiredPrimaryTypes: EIP3009_TYPES,
      maxValidityWindowSeconds: 600,
      maxFutureValiditySeconds: 900,
      allowUnknownDomain: false
    });
  }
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
  static permissive(opts = {}) {
    const allowInProduction = opts.allowInProduction ?? false;
    const envRaw = _SigningPolicy.assertUnknownDomainAllowed(
      "SigningPolicy.permissive()",
      allowInProduction
    );
    console.warn(
      `SigningPolicy.permissive() in use \u2014 POLICY DISABLED. This bypasses ALL signing guards; only acceptable in tests. (env=${JSON.stringify(envRaw)}, allowInProduction=${allowInProduction})`
    );
    return new _SigningPolicy({
      domainAllowlist: [],
      primaryTypeAllowlist: [],
      primaryTypeDenylist: [],
      validityRequiredPrimaryTypes: [],
      allowUnknownDomain: true
    });
  }
  // ── Composition ──────────────────────────────────────────────────────
  /**
   * Return a new policy with extended/overridden fields.
   *
   * Set-like arguments are *unioned* with the current value (additive).
   * Scalar arguments replace the current value when provided.
   */
  extend(opts = {}) {
    return new _SigningPolicy({
      domainAllowlist: opts.domainAllowlist !== void 0 ? unionSets(
        this.domainAllowlist,
        domainPairsToKeys(opts.domainAllowlist)
      ) : this.domainAllowlist,
      primaryTypeAllowlist: opts.primaryTypeAllowlist !== void 0 ? unionSets(this.primaryTypeAllowlist, opts.primaryTypeAllowlist) : this.primaryTypeAllowlist,
      primaryTypeDenylist: opts.primaryTypeDenylist !== void 0 ? unionSets(this.primaryTypeDenylist, opts.primaryTypeDenylist) : this.primaryTypeDenylist,
      validityRequiredPrimaryTypes: opts.validityRequiredPrimaryTypes !== void 0 ? unionSets(
        this.validityRequiredPrimaryTypes,
        opts.validityRequiredPrimaryTypes
      ) : this.validityRequiredPrimaryTypes,
      maxValidityWindowSeconds: opts.maxValidityWindowSeconds ?? this.maxValidityWindowSeconds,
      maxFutureValiditySeconds: opts.maxFutureValiditySeconds ?? this.maxFutureValiditySeconds,
      allowUnknownDomain: opts.allowUnknownDomain ?? this.allowUnknownDomain
    });
  }
  // ── Serialization ────────────────────────────────────────────────────
  /**
   * Serialise to a plain object suitable for JSON round-trips.
   *
   * Sets become sorted arrays for deterministic output; domain entries
   * become `[chainId, address]` pairs. Round-trips via {@link fromDict}.
   */
  toDict() {
    const domainPairs = sortDomainPairs(
      [...this.domainAllowlist].map(parseDomainKey)
    );
    return {
      domainAllowlist: domainPairs.map(([chainId, address]) => [
        chainId,
        address
      ]),
      primaryTypeAllowlist: [...this.primaryTypeAllowlist].sort(),
      primaryTypeDenylist: [...this.primaryTypeDenylist].sort(),
      validityRequiredPrimaryTypes: [
        ...this.validityRequiredPrimaryTypes
      ].sort(),
      maxValidityWindowSeconds: this.maxValidityWindowSeconds,
      maxFutureValiditySeconds: this.maxFutureValiditySeconds,
      allowUnknownDomain: this.allowUnknownDomain
    };
  }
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
  static fromDict(d, opts = {}) {
    const rawAllowUnknown = Object.hasOwn(d, "allowUnknownDomain") ? d.allowUnknownDomain : false;
    if (typeof rawAllowUnknown !== "boolean") {
      throw new Error("allowUnknownDomain must be a boolean");
    }
    if (rawAllowUnknown) {
      const allowInProduction = opts.allowInProduction ?? false;
      const envRaw = _SigningPolicy.assertUnknownDomainAllowed(
        "SigningPolicy.fromDict()",
        allowInProduction
      );
      console.warn(
        `SigningPolicy.fromDict() loaded allowUnknownDomain=true \u2014 POLICY DOMAIN ALLOWLIST DISABLED. (env=${JSON.stringify(envRaw)}, allowInProduction=${allowInProduction})`
      );
    }
    const rawDomains = d.domainAllowlist ?? [];
    const domainKeys = /* @__PURE__ */ new Set();
    rawDomains.forEach((entry, i) => {
      if (!Array.isArray(entry) || entry.length !== 2) {
        throw new Error(
          `domain_allowlist[${i}] must be a [chain_id, address] pair, got ${JSON.stringify(entry)}`
        );
      }
      const [chainIdRaw, addressRaw] = entry;
      domainKeys.add(domainKey(toIntStrict(chainIdRaw), String(addressRaw)));
    });
    return new _SigningPolicy({
      domainAllowlist: domainKeys,
      primaryTypeAllowlist: d.primaryTypeAllowlist ?? [],
      primaryTypeDenylist: d.primaryTypeDenylist ?? [],
      validityRequiredPrimaryTypes: d.validityRequiredPrimaryTypes ?? [],
      maxValidityWindowSeconds: toIntStrict(d.maxValidityWindowSeconds ?? 600),
      maxFutureValiditySeconds: toIntStrict(d.maxFutureValiditySeconds ?? 900),
      allowUnknownDomain: rawAllowUnknown
    });
  }
  // ── Human-readable output ────────────────────────────────────────────
  /** Multi-line operator-friendly summary; safe for logs + CLI output. */
  toString() {
    const domainPairs = sortDomainPairs(
      [...this.domainAllowlist].map(parseDomainKey)
    );
    const n = domainPairs.length;
    const lines = [
      "SigningPolicy(",
      `  domainAllowlist (${n} ${n === 1 ? "entry" : "entries"}):`
    ];
    for (const [chainId, address] of domainPairs) {
      lines.push(`    - chainId=${chainId} verifyingContract=${address}`);
    }
    if (n === 0) lines.push("    (none)");
    const allow = [...this.primaryTypeAllowlist].sort();
    lines.push(
      `  primaryTypeAllowlist=${allow.length ? JSON.stringify(allow) : "(any)"}`
    );
    const deny = [...this.primaryTypeDenylist].sort();
    lines.push(
      `  primaryTypeDenylist=${deny.length ? JSON.stringify(deny) : "(none)"}`
    );
    const required = [...this.validityRequiredPrimaryTypes].sort();
    lines.push(
      `  validity: window<=${this.maxValidityWindowSeconds}s, future<=${this.maxFutureValiditySeconds}s, requiredFor=${required.length ? JSON.stringify(required) : "(none)"}`
    );
    lines.push(`  allowUnknownDomain=${this.allowUnknownDomain}`);
    lines.push(")");
    return lines.join("\n");
  }
};

export {
  describeValue,
  summarizeParserError,
  PolicyViolation,
  EIP3009_TYPES,
  EIP3009_CANONICAL_FIELDS,
  PERMIT_UNBOUNDED_TYPES,
  PERMIT2_SIGNATURE_TRANSFER_TYPES,
  SigningPolicy,
  EIP712_DOMAIN_TYPE_NAME,
  inferPrimaryType,
  check
};
