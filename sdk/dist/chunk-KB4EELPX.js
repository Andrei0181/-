import {
  getB402Asset,
  getB402AssetByAddress,
  knownEip3009PaymentTokens
} from "./chunk-MJO7UOWE.js";

// src/wallets/capabilities.ts
var SIGN_MESSAGE = "sign.message";
var SIGN_TRANSACTION = "sign.transaction";
var SIGN_TYPED_DATA = "sign.typed_data";
var CALLS_ARBITRARY = "calls.arbitrary";
var BROADCAST_SELF = "broadcast.self";
var INTENTS_ERC8004 = "intents.erc8004";
var INTENTS_ERC8183 = "intents.erc8183";
var X402_PAY = "x402.pay";
var PAYMASTER_SPONSOR = "paymaster.sponsor";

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
var WalletIdentityMismatch = class extends Error {
  expected;
  actual;
  constructor(opts) {
    super(
      `wallet identity mismatch: expected ${opts.expected} but the wallet reports ${opts.actual}. The key material backing this wallet is not the pinned identity \u2014 most often a stale or wrong secret-bundle version (e.g. the TWAK_WALLET_JSON entry) was materialized. Refusing to operate under a drifted on-chain identity.`
    );
    this.name = "WalletIdentityMismatch";
    this.expected = opts.expected;
    this.actual = opts.actual;
  }
};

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
import { getAddress as toChecksumAddress } from "viem";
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
        this.#caps.set(toChecksumAddress(addr), cap);
      }
    }
  }
  capFor(token) {
    const cap = this.#caps.get(toChecksumAddress(token));
    return cap ?? null;
  }
  spent(token) {
    return this.#spent.get(toChecksumAddress(token)) ?? 0n;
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
    const cs = toChecksumAddress(token);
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
    const cs = toChecksumAddress(token);
    const cur = this.#spent.get(cs) ?? 0n;
    const next = cur - amount;
    this.#spent.set(cs, next > 0n ? next : 0n);
  }
};

// src/x402/assets.ts
import { getAddress as toChecksumAddress2 } from "viem";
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
      checksummed = toChecksumAddress2(asset);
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

export {
  SIGN_MESSAGE,
  SIGN_TRANSACTION,
  SIGN_TYPED_DATA,
  CALLS_ARBITRARY,
  BROADCAST_SELF,
  INTENTS_ERC8004,
  INTENTS_ERC8183,
  X402_PAY,
  PAYMASTER_SPONSOR,
  UnsupportedWalletOperation,
  WalletIdentityMismatch,
  X402SignerError,
  X402RecipientMismatchError,
  X402AmountExceededError,
  X402BudgetExhaustedError,
  X402PolicyError,
  X402NoPayableRouteError,
  UnsupportedWalletRouteError,
  SessionBudgetTracker,
  resolveB402Asset,
  resolveExpectedEip3009Route,
  requireExpectedEip3009Route,
  requireB402WalletRoute,
  paymentOptionFromCli,
  expectedAssetFromPaymentOption,
  quoteFromCli
};
