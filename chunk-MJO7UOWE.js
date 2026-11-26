import {
  BSC_MAINNET_CHAIN_ID,
  BSC_TESTNET_CHAIN_ID,
  PAYMENT_TOKEN_EIP712_NAME,
  PAYMENT_TOKEN_EIP712_VERSION
} from "./chunk-OXNQ6HN7.js";

// src/networks/assets.ts
import { getAddress as toChecksumAddress } from "viem";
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
      const address = toChecksumAddress(input.address);
      if (address !== input.address) {
        throw new Error(`catalog address is not checksummed: ${input.address}`);
      }
      const availability = input.availability ?? "active";
      validateAvailability(input, availability, address);
      const b402Kinds = validateB402Metadata(input);
      const b402Address = toChecksumAddress(input.b402Address ?? address);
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
      address = toChecksumAddress(inputAddress);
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
      address = toChecksumAddress(inputAddress);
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
function resolveAssetAlias(chainId, alias) {
  const aliases = ALIASES[chainId];
  if (aliases === void 0) {
    throw new Error(`no asset catalog registered for chain_id=${chainId}`);
  }
  const resolved = aliases[alias];
  if (resolved === void 0) {
    throw new Error(
      `unknown asset alias ${JSON.stringify(alias)} for chain_id=${chainId}`
    );
  }
  return resolved;
}
function getAsset(chainId, assetId) {
  return ASSET_CATALOG.get(chainId, assetId);
}
function getAssetMetadata(chainId, assetId) {
  return ASSET_CATALOG.getMetadata(chainId, assetId);
}
function getAssetByAddress(chainId, address) {
  return ASSET_CATALOG.byAddress(chainId, address);
}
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
var DECIMAL_AMOUNT = /^[0-9]+(?:\.[0-9]+)?$/;
function toAssetAtomic(chainId, assetId, amount) {
  if (typeof amount !== "string") {
    throw new TypeError("asset amount must be a decimal string");
  }
  if (!DECIMAL_AMOUNT.test(amount)) {
    throw new Error(`invalid decimal amount: ${JSON.stringify(amount)}`);
  }
  const asset = getAsset(chainId, assetId);
  const [whole, fraction = ""] = amount.split(".");
  if (fraction.length > asset.decimals) {
    throw new Error(
      `asset amount exceeds ${asset.decimals} decimal places: ${JSON.stringify(amount)}`
    );
  }
  return BigInt(whole) * 10n ** BigInt(asset.decimals) + BigInt(fraction.padEnd(asset.decimals, "0") || "0");
}

export {
  AssetId,
  PaymentAssetUnavailableError,
  parseAssetId,
  AssetCatalog,
  ASSET_CATALOG,
  resolveAssetAlias,
  getAsset,
  getAssetMetadata,
  getAssetByAddress,
  getB402Asset,
  getB402AssetByAddress,
  listAssets,
  knownEip3009PaymentTokens,
  toAssetAtomic
};
