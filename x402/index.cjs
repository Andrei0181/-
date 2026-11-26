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

// src/x402/index.ts
var x402_exports = {};
__export(x402_exports, {
  SessionBudgetTracker: () => SessionBudgetTracker,
  UnsupportedWalletRouteError: () => UnsupportedWalletRouteError,
  X402AmountExceededError: () => X402AmountExceededError,
  X402BudgetExhaustedError: () => X402BudgetExhaustedError,
  X402NoPayableRouteError: () => X402NoPayableRouteError,
  X402PolicyError: () => X402PolicyError,
  X402RecipientMismatchError: () => X402RecipientMismatchError,
  X402Signer: () => X402Signer,
  X402SignerError: () => X402SignerError,
  expectedAssetFromPaymentOption: () => expectedAssetFromPaymentOption,
  paymentOptionFromCli: () => paymentOptionFromCli,
  quoteFromCli: () => quoteFromCli,
  requireB402WalletRoute: () => requireB402WalletRoute,
  requireExpectedEip3009Route: () => requireExpectedEip3009Route,
  resolveB402Asset: () => resolveB402Asset,
  resolveExpectedEip3009Route: () => resolveExpectedEip3009Route
});
module.exports = __toCommonJS(x402_exports);

// src/x402/budget.ts
var import_viem = require("viem");

// src/x402/errors.ts
var X402SignerError = class extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "X402SignerError";
  }
};
var X402RecipientMismatchError = class extends X402SignerError {
  constructor(message) {
    super(message);
    this.name = "X402RecipientMismatchError";
  }
};
var X402AmountExceededError = class extends X402SignerError {
  constructor(message, options) {
    super(message, options);
    this.name = "X402AmountExceededError";
  }
};
var X402BudgetExhaustedError = class extends X402SignerError {
  constructor(message) {
    super(message);
    this.name = "X402BudgetExhaustedError";
  }
};
var X402PolicyError = class extends X402SignerError {
  constructor(message, opts) {
    super(
      message,
      opts?.cause !== void 0 ? { cause: opts.cause } : void 0
    );
    this.name = "X402PolicyError";
  }
};
var X402NoPayableRouteError = class extends X402SignerError {
  constructor(message) {
    super(message);
    this.name = "X402NoPayableRouteError";
  }
};
var UnsupportedWalletRouteError = class extends X402SignerError {
  walletKind;
  network;
  chainId;
  assetId;
  transferMethod;
  constructor(fields) {
    super(
      `unsupported B402 wallet route: wallet_kind=${fields.walletKind}, network=${fields.network}, chain_id=${fields.chainId}, asset_id=${fields.assetId}, transfer_method=${fields.transferMethod}; the expected asset is fixed and no cross-asset fallback was attempted`
    );
    this.name = "UnsupportedWalletRouteError";
    this.walletKind = fields.walletKind;
    this.network = fields.network;
    this.chainId = fields.chainId;
    this.assetId = fields.assetId;
    this.transferMethod = fields.transferMethod;
  }
};

// src/x402/budget.ts
function assertNonNegative(amount) {
  if (amount < 0n) {
    throw new X402BudgetExhaustedError(
      `budget amount must be non-negative, got ${amount}`
    );
  }
}
var SessionBudgetTracker = class {
  #caps = /* @__PURE__ */ new Map();
  #spent = /* @__PURE__ */ new Map();
  /**
   * @param caps `{checksumOrRawTokenAddress: maxTotalBaseUnits}`. Addresses
   *   are checksum-normalized on construction; a missing token is treated
   *   as having no cap — i.e. unlimited session spend for that token
   *   (per-call cap is still enforced separately by `X402Signer`).
   */
  constructor(caps) {
    if (caps) {
      for (const [addr, cap] of Object.entries(caps)) {
        this.#caps.set((0, import_viem.getAddress)(addr), cap);
      }
    }
  }
  capFor(token) {
    const cap = this.#caps.get((0, import_viem.getAddress)(token));
    return cap ?? null;
  }
  spent(token) {
    return this.#spent.get((0, import_viem.getAddress)(token)) ?? 0n;
  }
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
  reserve(token, amount) {
    assertNonNegative(amount);
    const cs = (0, import_viem.getAddress)(token);
    const cap = this.#caps.get(cs);
    const cur = this.#spent.get(cs) ?? 0n;
    if (cap !== void 0 && cur + amount > cap) {
      throw new X402BudgetExhaustedError(
        `value ${amount} would exceed session budget for ${cs} (spent ${cur} / cap ${cap})`
      );
    }
    this.#spent.set(cs, cur + amount);
  }
  /**
   * Release an earlier {@link reserve} (decrement, floored at zero).
   *
   * Pure arithmetic — never throws, even on a redundant double-rollback.
   */
  rollback(token, amount) {
    const cs = (0, import_viem.getAddress)(token);
    const cur = this.#spent.get(cs) ?? 0n;
    const next = cur - amount;
    this.#spent.set(cs, next > 0n ? next : 0n);
  }
};

// src/x402/assets.ts
var import_viem4 = require("viem");

// src/networks/assets.ts
var import_viem3 = require("viem");

// src/networks/addresses.ts
var import_viem2 = require("viem");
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
        (0, import_viem2.getAddress)(addr)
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
      const address = (0, import_viem3.getAddress)(input.address);
      if (address !== input.address) {
        throw new Error(`catalog address is not checksummed: ${input.address}`);
      }
      const availability = input.availability ?? "active";
      validateAvailability(input, availability, address);
      const b402Kinds = validateB402Metadata(input);
      const b402Address = (0, import_viem3.getAddress)(input.b402Address ?? address);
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
      address = (0, import_viem3.getAddress)(inputAddress);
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
      address = (0, import_viem3.getAddress)(inputAddress);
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
function getB402AssetByAddress(chainId, address) {
  return ASSET_CATALOG.byB402Address(chainId, address);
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

// src/x402/assets.ts
var CAIP2_NETWORK = /^eip155:(56|97)$/;
var LOCAL_WALLETS = /* @__PURE__ */ new Set(["evm", "evm-local", "turnkey"]);
var DELEGATED_WALLETS = /* @__PURE__ */ new Set(["twak", "altana"]);
function parseNetwork(network) {
  if (typeof network === "number") {
    if (!Number.isSafeInteger(network)) {
      throw new TypeError("B402 network chain id must be a safe integer");
    }
    return network;
  }
  if (typeof network !== "string") {
    throw new TypeError(
      "B402 network must be a chain id or CAIP-2 eip155 network"
    );
  }
  const matched = CAIP2_NETWORK.exec(network);
  if (matched?.[1] === void 0) {
    throw new Error(
      `unsupported or malformed B402 network: ${JSON.stringify(network)}`
    );
  }
  return Number(matched[1]);
}
function resolveB402Asset(network, asset) {
  const chainId = parseNetwork(network);
  let catalog;
  if (asset.startsWith("0x")) {
    let checksummed;
    try {
      checksummed = (0, import_viem4.getAddress)(asset);
    } catch (error) {
      throw new Error(
        `B402 asset address must be checksummed: ${JSON.stringify(asset)}`,
        {
          cause: error
        }
      );
    }
    if (checksummed !== asset) {
      throw new Error(
        `B402 asset address must be checksummed: ${JSON.stringify(asset)}`
      );
    }
    catalog = getB402AssetByAddress(chainId, asset);
  } else {
    catalog = getB402Asset(chainId, asset);
  }
  return Object.freeze({
    network: `eip155:${chainId}`,
    chainId,
    assetId: catalog.assetId,
    symbol: catalog.symbol,
    address: catalog.address,
    decimals: catalog.decimals,
    b402Methods: catalog.b402Methods,
    b402Kinds: catalog.b402Kinds,
    eip3009Domain: catalog.eip3009Domain,
    isDefault: catalog.isDefault
  });
}
function resolveExpectedEip3009Route(network, asset) {
  const expectedAsset = resolveB402Asset(network, asset);
  const kind = expectedAsset.b402Kinds.find(
    (candidate) => candidate.method === "eip3009"
  );
  const domain = expectedAsset.eip3009Domain;
  if (!expectedAsset.b402Methods.includes("eip3009") || kind === void 0 || domain === null || kind.name !== domain.name || kind.version !== domain.version) {
    throw new Error(
      `asset ${expectedAsset.assetId} has no catalog EIP-3009 signing route`
    );
  }
  return Object.freeze({
    network: expectedAsset.network,
    chainId: expectedAsset.chainId,
    assetId: expectedAsset.assetId,
    address: expectedAsset.address,
    transferMethod: "eip3009",
    name: domain.name,
    version: domain.version
  });
}
function requireExpectedEip3009Route(route) {
  const canonical = resolveExpectedEip3009Route(route.network, route.address);
  if (route.network !== canonical.network || route.chainId !== canonical.chainId || route.assetId !== canonical.assetId || route.address !== canonical.address || route.transferMethod !== canonical.transferMethod || route.name !== canonical.name || route.version !== canonical.version) {
    throw new Error("expected EIP-3009 route does not match the asset catalog");
  }
  return canonical;
}
function requireB402WalletRoute(walletKind, expectedAsset, transferMethod, delegatedPayer) {
  let addressResolved = true;
  let catalogExpected;
  try {
    catalogExpected = resolveB402Asset(
      expectedAsset.network,
      expectedAsset.address
    );
  } catch {
    addressResolved = false;
    catalogExpected = resolveB402Asset(
      expectedAsset.chainId,
      expectedAsset.assetId
    );
  }
  const domainMatches = catalogExpected.eip3009Domain === null ? expectedAsset.eip3009Domain === null : expectedAsset.eip3009Domain !== null && catalogExpected.eip3009Domain.name === expectedAsset.eip3009Domain.name && catalogExpected.eip3009Domain.version === expectedAsset.eip3009Domain.version;
  const providedKinds = Array.isArray(expectedAsset.b402Kinds) ? expectedAsset.b402Kinds : [];
  const catalogMatches = addressResolved && catalogExpected.network === expectedAsset.network && catalogExpected.chainId === expectedAsset.chainId && catalogExpected.assetId === expectedAsset.assetId && catalogExpected.symbol === expectedAsset.symbol && catalogExpected.address === expectedAsset.address && catalogExpected.decimals === expectedAsset.decimals && catalogExpected.isDefault === expectedAsset.isDefault && catalogExpected.b402Methods.length === expectedAsset.b402Methods.length && catalogExpected.b402Methods.every(
    (method, index) => method === expectedAsset.b402Methods[index]
  ) && catalogExpected.b402Kinds.length === providedKinds.length && catalogExpected.b402Kinds.every((kind, index) => {
    const provided = providedKinds[index];
    return provided !== void 0 && kind.method === provided.method && kind.name === provided.name && kind.version === provided.version;
  }) && domainMatches;
  const methodSupported = catalogExpected.b402Methods.includes(
    transferMethod
  );
  const delegated = DELEGATED_WALLETS.has(walletKind) && delegatedPayer !== void 0 && typeof delegatedPayer.requestExact === "function" && Array.isArray(delegatedPayer.exactTransferMethods) && delegatedPayer.exactTransferMethods.includes(
    transferMethod
  );
  const supportedDelegated = catalogMatches && methodSupported && delegated;
  const supportedLocalEip3009 = catalogMatches && LOCAL_WALLETS.has(walletKind) && transferMethod === "eip3009" && catalogExpected.eip3009Domain !== null && knownEip3009PaymentTokens().has(
    `${catalogExpected.chainId}:${catalogExpected.address}`
  );
  if (!supportedDelegated && !supportedLocalEip3009) {
    throw new UnsupportedWalletRouteError({
      walletKind,
      network: catalogExpected.network,
      chainId: catalogExpected.chainId,
      assetId: catalogExpected.assetId,
      transferMethod
    });
  }
  return Object.freeze({
    walletKind,
    expectedAsset: catalogExpected,
    transferMethod,
    delegated
  });
}

// src/x402/payer.ts
function requireField(entry, field) {
  const value = entry[field];
  if (value === void 0 || value === null) {
    throw new Error(`x402 payment option missing required field: ${field}`);
  }
  return value;
}
function paymentOptionFromCli(entry) {
  const timeout = entry.maxTimeoutSeconds;
  return {
    network: String(requireField(entry, "network")),
    scheme: String(entry.scheme ?? "exact"),
    asset: String(requireField(entry, "asset")),
    tokenName: entry.tokenName,
    amount: BigInt(requireField(entry, "amount")),
    payTo: String(requireField(entry, "payTo")),
    transferMethod: entry.transferMethod,
    maxTimeoutSeconds: timeout !== void 0 && timeout !== null ? Number(timeout) : null,
    preferred: Boolean(entry.preferred ?? false),
    requiresApproval: Boolean(entry.requiresApproval ?? false),
    description: entry.description
  };
}
function expectedAssetFromPaymentOption(option) {
  return resolveB402Asset(option.network, option.asset);
}
function quoteFromCli(data) {
  const resource = data.resource ?? {};
  const accepts = data.accepts ?? [];
  return {
    url: String(resource.url ?? ""),
    description: resource.description,
    mimeType: resource.mimeType,
    accepts: accepts.map(paymentOptionFromCli),
    summary: data.summary,
    raw: data
  };
}

// src/x402/signer.ts
var import_viem7 = require("viem");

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
var import_viem6 = require("viem");

// src/signing/checks.ts
var import_viem5 = require("viem");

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

// src/signing/policy.ts
var EIP3009_CANONICAL_FIELDS = [
  ["from", "address"],
  ["to", "address"],
  ["value", "uint256"],
  ["validAfter", "uint256"],
  ["validBefore", "uint256"],
  ["nonce", "bytes32"]
];

// src/wallets/capabilities.ts
var SIGN_TYPED_DATA = "sign.typed_data";

// src/wallets/errors.ts
var UnsupportedWalletOperation = class extends Error {
  constructor(capabilityOrOperation, opts) {
    let message = capabilityOrOperation;
    if (opts?.reason) {
      message = `${capabilityOrOperation}: ${opts.reason}.`;
    }
    if (opts?.alternative) {
      message += ` Alternative: ${opts.alternative}.`;
    }
    if (opts?.ref) {
      message += ` (ref: ${opts.ref})`;
    }
    super(message);
    this.name = "UnsupportedWalletOperation";
  }
};

// src/x402/signer.ts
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
        this.#maxValue.set((0, import_viem7.getAddress)(addr), cap);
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
      verifying = (0, import_viem7.getAddress)(domain.verifyingContract);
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
      msgToCs = (0, import_viem7.getAddress)(msgTo);
      expectedToCs = (0, import_viem7.getAddress)(expectedTo);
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
      walletCs = (0, import_viem7.getAddress)(this.#wallet.address);
      msgFromCs = (0, import_viem7.getAddress)(msgFrom);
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
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  SessionBudgetTracker,
  UnsupportedWalletRouteError,
  X402AmountExceededError,
  X402BudgetExhaustedError,
  X402NoPayableRouteError,
  X402PolicyError,
  X402RecipientMismatchError,
  X402Signer,
  X402SignerError,
  expectedAssetFromPaymentOption,
  paymentOptionFromCli,
  quoteFromCli,
  requireB402WalletRoute,
  requireExpectedEip3009Route,
  resolveB402Asset,
  resolveExpectedEip3009Route
});
