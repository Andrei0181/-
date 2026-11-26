"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/signing/index.ts
var signing_exports = {};
__export(signing_exports, {
  EIP3009_TYPES: () => EIP3009_TYPES,
  EIP712_DOMAIN_TYPE_NAME: () => EIP712_DOMAIN_TYPE_NAME,
  PERMIT2_SIGNATURE_TRANSFER_TYPES: () => PERMIT2_SIGNATURE_TRANSFER_TYPES,
  PERMIT_UNBOUNDED_TYPES: () => PERMIT_UNBOUNDED_TYPES,
  PolicyViolation: () => PolicyViolation,
  SigningPolicy: () => SigningPolicy,
  check: () => check,
  inferPrimaryType: () => inferPrimaryType
});
module.exports = __toCommonJS(signing_exports);

// src/signing/checks.ts
var import_viem4 = require("viem");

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
var import_viem3 = require("viem");

// src/networks/assets.ts
var import_viem2 = require("viem");

// src/networks/addresses.ts
var import_viem = require("viem");
var BSC_MAINNET_CHAIN_ID = 56;
var BSC_TESTNET_CHAIN_ID = 97;
var PAYMENT_TOKEN_EIP712_NAME = "United Stables";
var PAYMENT_TOKEN_EIP712_VERSION = "1";
var RAW = {
  [BSC_TESTNET_CHAIN_ID]: {
    paymentToken: "0xc70B8741B8B07A6d61E54fd4B20f22Fa648E5565",
    treasury: "0x1001b2C085345f388778A975648aA50bcfd0D134",
    commerceProxy: "0xa206c0517b6371c6638cd9e4a42cc9f02a33b0de",
    commerceImpl: "0x153783ddbdf5233c591965f04644b1df2d1a7815",
    routerProxy: "0xd7d36d66d2f1b608a0f943f722d27e3744f66f25",
    routerImpl: "0x40c0254610d92f1eb9c2d7d5d2114bc4c99d935e",
    policy: "0xd6a4217588f6b1f5657a92a3e94e6422ad771cea"
  },
  [BSC_MAINNET_CHAIN_ID]: {
    paymentToken: "0xcE24439F2D9C6a2289F741120FE202248B666666",
    treasury: "0x000000000000000000000000000000000000dEaD",
    commerceProxy: "0xea4daa3100a767e86fded867729ae7446476eba6",
    commerceImpl: "0xd5f9b570c96b5d67702d508c0bfb8b3b09209787",
    routerProxy: "0x51895229e12f9876011789b04f8698af06ccd6da",
    routerImpl: "0xf0cf8f47e5c035f16247ff16e9f367e477ee5007",
    policy: "0x9c01845705b3078aa2e8cff7520a6376fd766de5"
  }
};
function build() {
  const out = {};
  for (const [chainIdStr, raw] of Object.entries(RAW)) {
    const chainId = Number(chainIdStr);
    const checksummed = Object.fromEntries(
      Object.entries(raw).map(([field, addr]) => [
        field,
        (0, import_viem.getAddress)(addr)
      ])
    );
    out[chainId] = Object.freeze(checksummed);
  }
  return Object.freeze(out);
}
var BNB_CHAIN_ADDRESSES = build();

// src/networks/assets.ts
var AssetId = Object.freeze({
  U: "U",
  TEST_U: "TEST_U",
  USD1: "USD1",
  BINANCE_PEG_USDC: "BINANCE_PEG_USDC",
  BINANCE_PEG_USDT: "BINANCE_PEG_USDT",
  TEST_USDC: "TEST_USDC",
  TEST_USDT: "TEST_USDT"
});
var PaymentAssetUnavailableError = class extends Error {
  chainId;
  assetId;
  constructor(chainId, assetId) {
    super(`AssetId ${assetId} is unavailable on chain_id=${chainId}`);
    this.name = "PaymentAssetUnavailableError";
    this.chainId = chainId;
    this.assetId = assetId;
  }
};
var CANONICAL_IDS = new Set(Object.values(AssetId));
function parseAssetId(value) {
  if (!CANONICAL_IDS.has(value)) {
    throw new Error(`unknown canonical AssetId: ${JSON.stringify(value)}`);
  }
  return value;
}
var AssetCatalog = class {
  #metadataByKey = /* @__PURE__ */ new Map();
  #metadataByAddress = /* @__PURE__ */ new Map();
  #activeByKey = /* @__PURE__ */ new Map();
  #activeByAddress = /* @__PURE__ */ new Map();
  #activeB402ByKey = /* @__PURE__ */ new Map();
  #activeB402ByAddress = /* @__PURE__ */ new Map();
  #activeByChain = /* @__PURE__ */ new Map();
  #metadataChains = /* @__PURE__ */ new Set();
  constructor(assets) {
    const mutableActiveByChain = /* @__PURE__ */ new Map();
    for (const input of assets) {
      const assetId = parseAssetId(input.assetId);
      const key = `${input.chainId}:${assetId}`;
      if (this.#metadataByKey.has(key)) {
        throw new Error(
          `duplicate catalog key: chain_id=${input.chainId}, asset_id=${assetId}`
        );
      }
      const address = (0, import_viem2.getAddress)(input.address);
      if (address !== input.address) {
        throw new Error(`catalog address is not checksummed: ${input.address}`);
      }
      const availability = input.availability ?? "active";
      validateAvailability(input, availability, address);
      const b402Kinds = validateB402Metadata(input);
      const b402Address = (0, import_viem2.getAddress)(input.b402Address ?? address);
      if (b402Address !== (input.b402Address ?? address)) {
        throw new Error(
          `catalog B402 address is not checksummed: ${input.b402Address ?? address}`
        );
      }
      const b402Decimals = input.b402Decimals ?? input.decimals;
      if (!Number.isInteger(b402Decimals) || b402Decimals < 0) {
        throw new Error("catalog B402 decimals must be a non-negative integer");
      }
      const addressKey = `${input.chainId}:${address.toLowerCase()}`;
      if (this.#metadataByAddress.has(addressKey)) {
        throw new Error(
          `duplicate catalog address: chain_id=${input.chainId}, address=${address}`
        );
      }
      const asset = Object.freeze({
        ...input,
        assetId,
        address,
        b402Address,
        b402Decimals,
        availability,
        b402Methods: Object.freeze([...input.b402Methods]),
        b402Kinds: Object.freeze(
          b402Kinds.map((kind) => Object.freeze({ ...kind }))
        ),
        eip3009Domain: input.eip3009Domain === null ? null : Object.freeze({ ...input.eip3009Domain })
      });
      this.#metadataByKey.set(key, asset);
      this.#metadataByAddress.set(addressKey, asset);
      this.#metadataChains.add(asset.chainId);
      if (asset.availability === "active") {
        if (b402Address.toLowerCase() === ZERO_ADDRESS) {
          throw new Error("active B402 asset cannot use zero address");
        }
        const b402AddressKey = `${asset.chainId}:${b402Address.toLowerCase()}`;
        if (this.#activeB402ByAddress.has(b402AddressKey)) {
          throw new Error(
            `duplicate catalog B402 address: chain_id=${asset.chainId}, address=${b402Address}`
          );
        }
        const b402Asset = Object.freeze({
          ...asset,
          address: b402Address,
          decimals: b402Decimals
        });
        this.#activeByKey.set(key, asset);
        this.#activeByAddress.set(addressKey, asset);
        this.#activeB402ByKey.set(key, b402Asset);
        this.#activeB402ByAddress.set(b402AddressKey, b402Asset);
        const chainAssets = mutableActiveByChain.get(asset.chainId) ?? [];
        chainAssets.push(asset);
        mutableActiveByChain.set(asset.chainId, chainAssets);
      }
    }
    for (const chainId of this.#metadataChains) {
      this.#activeByChain.set(
        chainId,
        Object.freeze([...mutableActiveByChain.get(chainId) ?? []])
      );
    }
    Object.freeze(this);
  }
  #requireChain(chainId) {
    if (!this.#metadataChains.has(chainId)) {
      throw new Error(`no asset catalog registered for chain_id=${chainId}`);
    }
  }
  get(chainId, assetId) {
    const asset = this.getMetadata(chainId, assetId);
    if (asset.availability === "placeholder") {
      throw new PaymentAssetUnavailableError(chainId, asset.assetId);
    }
    const activeAsset = this.#activeByKey.get(`${chainId}:${asset.assetId}`);
    if (activeAsset === void 0) {
      throw new Error(
        `AssetId ${asset.assetId} is not available on chain_id=${chainId}`
      );
    }
    return activeAsset;
  }
  getMetadata(chainId, assetId) {
    this.#requireChain(chainId);
    const canonical = parseAssetId(assetId);
    const asset = this.#metadataByKey.get(`${chainId}:${canonical}`);
    if (asset === void 0) {
      throw new Error(
        `AssetId ${canonical} is not available on chain_id=${chainId}`
      );
    }
    return asset;
  }
  byAddress(chainId, inputAddress) {
    this.#requireChain(chainId);
    let address;
    try {
      address = (0, import_viem2.getAddress)(inputAddress);
    } catch (error) {
      throw new Error(
        `asset address ${JSON.stringify(inputAddress)} is not registered on chain_id=${chainId}`,
        { cause: error }
      );
    }
    const asset = this.#activeByAddress.get(
      `${chainId}:${address.toLowerCase()}`
    );
    if (asset === void 0) {
      throw new Error(
        `asset address ${JSON.stringify(inputAddress)} is not registered on chain_id=${chainId}`
      );
    }
    return asset;
  }
  getB402(chainId, assetId) {
    const asset = this.get(chainId, assetId);
    const b402Asset = this.#activeB402ByKey.get(`${chainId}:${asset.assetId}`);
    if (b402Asset === void 0) {
      throw new Error(
        `AssetId ${asset.assetId} is not available on B402 chain_id=${chainId}`
      );
    }
    return b402Asset;
  }
  byB402Address(chainId, inputAddress) {
    this.#requireChain(chainId);
    let address;
    try {
      address = (0, import_viem2.getAddress)(inputAddress);
    } catch (error) {
      throw new Error(
        `B402 asset address ${JSON.stringify(inputAddress)} is not registered on chain_id=${chainId}`,
        { cause: error }
      );
    }
    const asset = this.#activeB402ByAddress.get(
      `${chainId}:${address.toLowerCase()}`
    );
    if (asset === void 0) {
      throw new Error(
        `B402 asset address ${JSON.stringify(inputAddress)} is not registered on chain_id=${chainId}`
      );
    }
    return asset;
  }
  list(chainId) {
    this.#requireChain(chainId);
    const assets = this.#activeByChain.get(chainId);
    if (assets === void 0) {
      throw new Error(`no asset catalog registered for chain_id=${chainId}`);
    }
    return assets;
  }
};
var ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";
function validateAvailability(input, availability, address) {
  if (availability !== "active" && availability !== "placeholder") {
    throw new Error("unknown payment asset availability");
  }
  if (availability === "active") {
    if (address.toLowerCase() === ZERO_ADDRESS) {
      throw new Error("active asset cannot use zero address");
    }
    return;
  }
  if (address.toLowerCase() !== ZERO_ADDRESS) {
    throw new Error("placeholder asset must use zero address");
  }
  if (input.b402Methods.length > 0 || (input.b402Kinds?.length ?? 0) > 0) {
    throw new Error("placeholder asset cannot declare B402 methods");
  }
  if (input.eip3009Domain !== null) {
    throw new Error("placeholder asset cannot declare an EIP-3009 domain");
  }
  if (input.isDefault) {
    throw new Error("placeholder asset cannot be the default asset");
  }
}
var B402_TRANSFER_METHODS = /* @__PURE__ */ new Set([
  "eip3009",
  "permit2-exact"
]);
function validateB402Metadata(input) {
  const methods = input.b402Methods;
  if (new Set(methods).size !== methods.length) {
    throw new Error("duplicate B402 method in asset catalog");
  }
  if (methods.some((method) => !B402_TRANSFER_METHODS.has(method))) {
    throw new Error("unknown B402 method in asset catalog");
  }
  const kinds = input.b402Kinds ?? [];
  const kindMethods = kinds.map((kind) => kind.method);
  if (new Set(kindMethods).size !== kindMethods.length) {
    throw new Error("duplicate B402 kind identity in asset catalog");
  }
  if (kindMethods.some((method) => !B402_TRANSFER_METHODS.has(method))) {
    throw new Error("unknown B402 kind method in asset catalog");
  }
  if (kinds.some((kind) => kind.name.length === 0 || kind.version.length === 0)) {
    throw new Error("B402 kind name and version must be non-empty");
  }
  const missing = methods.find((method) => !kindMethods.includes(method));
  if (missing !== void 0) {
    throw new Error(`missing B402 kind identity for method=${missing}`);
  }
  const extra = kindMethods.find((method) => !methods.includes(method));
  if (extra !== void 0) {
    throw new Error(`extra B402 kind identity for method=${extra}`);
  }
  const eip3009Kind = kinds.find((kind) => kind.method === "eip3009");
  if (eip3009Kind === void 0) {
    if (input.eip3009Domain !== null) {
      throw new Error("EIP-3009 domain requires an eip3009 B402 method");
    }
  } else if (input.eip3009Domain === null || eip3009Kind.name !== input.eip3009Domain.name || eip3009Kind.version !== input.eip3009Domain.version) {
    throw new Error("EIP-3009 kind must match eip3009Domain exactly");
  }
  return kinds;
}
var EIP3009_DOMAIN = Object.freeze({
  name: PAYMENT_TOKEN_EIP712_NAME,
  version: PAYMENT_TOKEN_EIP712_VERSION
});
var TESTNET_U_EIP3009_DOMAIN = Object.freeze({
  name: "U",
  version: "1"
});
var ASSET_CATALOG = new AssetCatalog([
  {
    chainId: BSC_MAINNET_CHAIN_ID,
    assetId: AssetId.U,
    symbol: "U",
    address: "0xcE24439F2D9C6a2289F741120FE202248B666666",
    decimals: 18,
    b402Methods: ["eip3009", "permit2-exact"],
    b402Kinds: [
      { method: "eip3009", name: "United Stables", version: "1" },
      { method: "permit2-exact", name: "United Stables", version: "1" }
    ],
    eip3009Domain: EIP3009_DOMAIN,
    isDefault: true
  },
  {
    chainId: BSC_MAINNET_CHAIN_ID,
    assetId: AssetId.USD1,
    symbol: "USD1",
    address: "0x8d0D000Ee44948FC98c9B98A4FA4921476f08B0d",
    decimals: 18,
    availability: "active",
    b402Methods: ["eip3009"],
    b402Kinds: [
      {
        method: "eip3009",
        name: "World Liberty Financial USD",
        version: "1"
      }
    ],
    eip3009Domain: { name: "World Liberty Financial USD", version: "1" },
    isDefault: false
  },
  {
    chainId: BSC_MAINNET_CHAIN_ID,
    assetId: AssetId.BINANCE_PEG_USDC,
    symbol: "USDC",
    address: "0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d",
    decimals: 18,
    b402Methods: ["permit2-exact"],
    b402Kinds: [{ method: "permit2-exact", name: "USD Coin", version: "1" }],
    eip3009Domain: null,
    isDefault: false
  },
  {
    chainId: BSC_MAINNET_CHAIN_ID,
    assetId: AssetId.BINANCE_PEG_USDT,
    symbol: "USDT",
    address: "0x55d398326f99059fF775485246999027B3197955",
    decimals: 18,
    b402Methods: ["permit2-exact"],
    b402Kinds: [{ method: "permit2-exact", name: "Tether USD", version: "1" }],
    eip3009Domain: null,
    isDefault: false
  },
  {
    chainId: BSC_TESTNET_CHAIN_ID,
    assetId: AssetId.TEST_U,
    symbol: "U",
    address: "0xc70B8741B8B07A6d61E54fd4B20f22Fa648E5565",
    decimals: 18,
    b402Address: "0x330949Aed7d00FCe0558C64ED6FeC9792616cC39",
    b402Decimals: 6,
    b402Methods: ["eip3009"],
    b402Kinds: [{ method: "eip3009", name: "U", version: "1" }],
    eip3009Domain: TESTNET_U_EIP3009_DOMAIN,
    isDefault: true
  },
  {
    chainId: BSC_TESTNET_CHAIN_ID,
    assetId: AssetId.TEST_USDC,
    symbol: "USDC",
    address: "0x64544969ed7EBf5f083679233325356EbE738930",
    decimals: 18,
    b402Address: "0xEC1C60D64a06896Df296438c12edD14E974FDE47",
    b402Decimals: 6,
    b402Methods: ["permit2-exact"],
    b402Kinds: [{ method: "permit2-exact", name: "USD Coin", version: "1" }],
    eip3009Domain: null,
    isDefault: false
  },
  {
    chainId: BSC_TESTNET_CHAIN_ID,
    assetId: AssetId.TEST_USDT,
    symbol: "USDT",
    address: "0x337610d27c682E347C9cD60BD4b3b107C9d34dDd",
    decimals: 18,
    b402Methods: ["permit2-exact"],
    b402Kinds: [{ method: "permit2-exact", name: "USDT Token", version: "1" }],
    eip3009Domain: null,
    isDefault: false
  }
]);
var ALIASES = Object.freeze({
  [BSC_MAINNET_CHAIN_ID]: Object.freeze({
    U: AssetId.U,
    USD1: AssetId.USD1,
    USDC: AssetId.BINANCE_PEG_USDC,
    USDT: AssetId.BINANCE_PEG_USDT
  }),
  [BSC_TESTNET_CHAIN_ID]: Object.freeze({
    U: AssetId.TEST_U,
    USDC: AssetId.TEST_USDC,
    USDT: AssetId.TEST_USDT
  })
});
function getB402Asset(chainId, assetId) {
  return ASSET_CATALOG.getB402(chainId, assetId);
}
function listAssets(chainId) {
  return ASSET_CATALOG.list(chainId);
}
function knownEip3009PaymentTokens() {
  return new Set(
    [BSC_MAINNET_CHAIN_ID, BSC_TESTNET_CHAIN_ID].flatMap(
      (chainId) => listAssets(chainId).filter(
        (asset) => asset.eip3009Domain !== null && asset.b402Methods.includes("eip3009")
      ).map(
        (asset) => `${chainId}:${getB402Asset(chainId, asset.assetId).address}`
      )
    )
  );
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
  return `${chainId}:${(0, import_viem3.getAddress)(address)}`;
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
    return (0, import_viem4.getAddress)(addr);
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
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  EIP3009_TYPES,
  EIP712_DOMAIN_TYPE_NAME,
  PERMIT2_SIGNATURE_TRANSFER_TYPES,
  PERMIT_UNBOUNDED_TYPES,
  PolicyViolation,
  SigningPolicy,
  check,
  inferPrimaryType
});
