import {
  EVMWalletProvider,
  WalletProvider,
  erc20Abi
} from "./chunk-XU5HLIU6.js";
import {
  BROADCAST_SELF,
  CALLS_ARBITRARY,
  INTENTS_ERC8004,
  INTENTS_ERC8183,
  SessionBudgetTracker,
  UnsupportedWalletOperation,
  WalletIdentityMismatch,
  X402AmountExceededError,
  X402NoPayableRouteError,
  X402RecipientMismatchError,
  X402_PAY
} from "./chunk-KB4EELPX.js";
import {
  ERC8183_FUND,
  NETWORKS,
  describeError,
  getDefaultReceiptTimeout,
  sleep,
  waitForReceiptAndInterpret
} from "./chunk-XX4ZGGY2.js";
import {
  SigningPolicy
} from "./chunk-ZDECP32Q.js";
import {
  getAssetByAddress,
  listAssets
} from "./chunk-MJO7UOWE.js";
import {
  BNB_CHAIN_ADDRESSES
} from "./chunk-OXNQ6HN7.js";
import {
  getEnv
} from "./chunk-T2ZZRCEM.js";

// src/wallets/altana/permissions.ts
import { getAddress as toChecksumAddress, toFunctionSelector } from "viem";
var DEFAULT_NATIVE_GAS_ALLOWANCE_WEI = 20000000000000000n;
var DEFAULT_AGENT_AUTHORIZATION_ROLES = ["identity", "buyer", "seller", "evaluator", "voter"];
var REGISTRY_SIGNATURES = {
  register: "register(string,(string,bytes)[])",
  setMetadata: "setMetadata(uint256,string,bytes)",
  setAgentURI: "setAgentURI(uint256,string)"
};
var REGISTRY_FORBIDDEN_SELECTORS = new Set(
  [
    "approve(address,uint256)",
    "setApprovalForAll(address,bool)",
    "transferFrom(address,address,uint256)",
    "safeTransferFrom(address,address,uint256)",
    "safeTransferFrom(address,address,uint256,bytes)"
  ].map((signature) => toFunctionSelector(signature))
);
var PORTO_ANY_TARGET = "0x3232323232323232323232323232323232323232";
var PORTO_ANY_SELECTOR = "0x32323232";
function selectorOf(signature) {
  if (signature.startsWith("0x")) {
    return /^0x[0-9a-fA-F]{8}$/u.test(signature) ? signature.toLowerCase() : null;
  }
  try {
    return toFunctionSelector(signature);
  } catch {
    return null;
  }
}
function callPermissionBoundary(chainId, registry, paymentToken) {
  const forbiddenTokens = new Set(
    paymentToken ? [paymentToken.toLowerCase()] : []
  );
  try {
    for (const asset of listAssets(chainId)) {
      forbiddenTokens.add(asset.address.toLowerCase());
    }
  } catch {
  }
  return { registry: registry?.toLowerCase(), forbiddenTokens };
}
function checkCallPermission(call, boundary, label) {
  if (!call.to || !call.signature) {
    throw new Error(`${label} must bind both to and signature`);
  }
  const to = toChecksumAddress(call.to);
  const selector = selectorOf(call.signature);
  if (to.toLowerCase() === PORTO_ANY_TARGET || selector === PORTO_ANY_SELECTOR) {
    throw new Error(
      `${label} cannot use Porto's any-target or any-function wildcard (got ${JSON.stringify({ to: call.to, signature: call.signature })}): it would also grant the payment tokens and the Registry's ERC-721 approval and transfer functions`
    );
  }
  if (selector === null) {
    throw new Error(
      `${label} needs a function signature or an exact 4-byte selector (got ${JSON.stringify(call.signature)}): anything else reaches the Altana relay unchecked`
    );
  }
  if (boundary.forbiddenTokens.has(to.toLowerCase())) {
    throw new Error(
      "session calls to catalog payment tokens are forbidden: provision Commerce allowances outside the session so they cannot outlive session expiry or revocation"
    );
  }
  if (to.toLowerCase() === boundary.registry && REGISTRY_FORBIDDEN_SELECTORS.has(selector)) {
    throw new Error(
      `session calls to the Registry's ERC-721 approval and transfer functions are forbidden (got ${JSON.stringify(call.signature)}): an agent NFT approval would outlive session expiry or revocation`
    );
  }
  return {
    to,
    signature: call.signature.startsWith("0x") ? selector : call.signature
  };
}
function checkSessionPermissions(permissions, chainId, label = "session permissions") {
  if (permissions.calls === void 0) {
    return permissions;
  }
  const preset = presetTargets(chainId);
  const boundary = callPermissionBoundary(
    chainId,
    preset?.registry,
    preset?.paymentToken
  );
  return {
    ...permissions,
    calls: permissions.calls.map(
      (call, i) => checkCallPermission(call, boundary, `${label}.calls[${i}]`)
    )
  };
}
var COMMERCE_SIGNATURES = {
  createJob: "createJob(address,address,uint256,string,address)",
  createJobWithToken: "createJobWithToken(address,address,uint256,string,address,address)",
  setProvider: "setProvider(uint256,address,bytes)",
  setBudget: "setBudget(uint256,uint256,bytes)",
  fund: "fund(uint256,uint256,bytes)",
  submit: "submit(uint256,bytes32,bytes)",
  complete: "complete(uint256,bytes32,bytes)",
  reject: "reject(uint256,bytes32,bytes)",
  claimRefund: "claimRefund(uint256)"
};
var ROUTER_SIGNATURES = {
  registerJob: "registerJob(uint256,address)",
  settle: "settle(uint256,bytes)",
  markExpired: "markExpired(uint256)"
};
var POLICY_SIGNATURES = {
  dispute: "dispute(uint256)",
  voteReject: "voteReject(uint256)"
};
var AgentAuthorizationPolicy = class {
  #roles;
  #signingPolicy;
  constructor(opts = {}) {
    this.#roles = new Set(opts.roles ?? DEFAULT_AGENT_AUTHORIZATION_ROLES);
    this.#signingPolicy = opts.signingPolicy ?? SigningPolicy.strictDefault();
    if (this.#roles.size === 0) {
      throw new Error("AgentAuthorizationPolicy requires at least one role");
    }
  }
  get roles() {
    return new Set(this.#roles);
  }
  toSigningPolicy() {
    return this.#signingPolicy;
  }
  toAltanaPermissions(opts) {
    return compileAltanaPermissions(opts, this.#roles);
  }
};
function presetTargets(chainId) {
  const network = Object.values(NETWORKS).find((n) => n.chainId === chainId);
  const deployment = BNB_CHAIN_ADDRESSES[chainId];
  if (!network || !deployment) {
    return null;
  }
  return {
    registry: toChecksumAddress(network.registryContract),
    commerce: toChecksumAddress(network.commerceContract),
    router: toChecksumAddress(network.routerContract),
    policy: toChecksumAddress(network.policyContract),
    paymentToken: deployment.paymentToken
  };
}
function defaultAgentPermissions(opts) {
  const { roles, ...permissionOpts } = opts;
  return new AgentAuthorizationPolicy({ roles }).toAltanaPermissions(
    permissionOpts
  );
}
function compileAltanaPermissions(opts, roles) {
  const preset = presetTargets(opts.chainId);
  const overrides = opts.addresses ?? {};
  const merged = { ...preset, ...overrides };
  const missing = ["registry", "commerce", "router", "policy", "paymentToken"].filter((field) => !merged[field]);
  if (missing.length > 0) {
    throw new Error(
      `defaultAgentPermissions: no built-in targets for chainId=${opts.chainId} and addresses is missing [${missing.join(", ")}]. On chains without a preset (known: 56, 97) pass all five addresses explicitly.`
    );
  }
  const targets = merged;
  const calls = [];
  const allow = (to, signatures) => {
    for (const signature of signatures) calls.push({ to, signature });
  };
  if (roles.has("identity")) {
    allow(targets.registry, Object.values(REGISTRY_SIGNATURES));
  }
  if (roles.has("buyer")) {
    allow(targets.commerce, [
      COMMERCE_SIGNATURES.createJob,
      COMMERCE_SIGNATURES.createJobWithToken,
      COMMERCE_SIGNATURES.setProvider,
      COMMERCE_SIGNATURES.setBudget,
      COMMERCE_SIGNATURES.fund,
      COMMERCE_SIGNATURES.reject,
      COMMERCE_SIGNATURES.claimRefund
    ]);
    allow(targets.router, Object.values(ROUTER_SIGNATURES));
    allow(targets.policy, [POLICY_SIGNATURES.dispute]);
  }
  if (roles.has("seller")) {
    allow(targets.commerce, [COMMERCE_SIGNATURES.submit]);
  }
  if (roles.has("evaluator")) {
    allow(targets.commerce, [
      COMMERCE_SIGNATURES.complete,
      COMMERCE_SIGNATURES.reject
    ]);
    allow(targets.router, [
      ROUTER_SIGNATURES.settle,
      ROUTER_SIGNATURES.markExpired
    ]);
  }
  if (roles.has("voter")) {
    allow(targets.policy, [POLICY_SIGNATURES.voteReject]);
  }
  const boundary = callPermissionBoundary(
    opts.chainId,
    targets.registry,
    targets.paymentToken
  );
  for (const extra of opts.extraCalls ?? []) {
    calls.push(
      checkCallPermission(
        extra,
        boundary,
        "defaultAgentPermissions.extraCalls"
      )
    );
  }
  const dedupedCalls = [
    ...new Map(
      calls.map((call) => [`${call.to.toLowerCase()}:${call.signature}`, call])
    ).values()
  ];
  const hasLegacySpend = opts.tokenSpend !== void 0;
  const hasMultiSpend = opts.tokenSpends !== void 0;
  if (hasLegacySpend === hasMultiSpend) {
    throw new Error(
      "defaultAgentPermissions requires exactly one of tokenSpend or tokenSpends"
    );
  }
  const validateCap = (cap, label) => {
    if (typeof cap.limit !== "bigint" || cap.limit < 0n) {
      throw new Error(`${label}.limit must be a non-negative bigint`);
    }
    if (cap.period !== void 0 && !["minute", "hour", "day", "week", "month", "year"].includes(cap.period)) {
      throw new Error(`${label} has an unsupported spend period`);
    }
  };
  const tokenSpendEntries = [];
  if (opts.tokenSpend !== void 0) {
    validateCap(opts.tokenSpend, "tokenSpend");
    tokenSpendEntries.push({
      limit: opts.tokenSpend.limit,
      period: opts.tokenSpend.period ?? "day",
      token: targets.paymentToken
    });
  } else {
    const caps = opts.tokenSpends ?? [];
    if (caps.length === 0) {
      throw new Error("tokenSpends must be non-empty");
    }
    const seen = /* @__PURE__ */ new Set();
    for (const cap of caps) {
      validateCap(cap, `tokenSpends[${tokenSpendEntries.length}]`);
      let token;
      try {
        token = toChecksumAddress(cap.token);
      } catch (error) {
        throw new Error(
          `token spend address is invalid: ${String(cap.token)}`,
          {
            cause: error
          }
        );
      }
      if (token !== cap.token) {
        throw new Error(
          `token spend address must be checksummed: ${cap.token}`
        );
      }
      try {
        getAssetByAddress(opts.chainId, token);
      } catch (error) {
        throw new Error(
          `token spend address must be a registered catalog token on chainId=${opts.chainId}: ${token}`,
          { cause: error }
        );
      }
      const key = token.toLowerCase();
      if (seen.has(key)) {
        throw new Error(`duplicate token spend cap: ${token}`);
      }
      seen.add(key);
      tokenSpendEntries.push({
        limit: cap.limit,
        period: cap.period ?? "day",
        token
      });
    }
  }
  const spend = [
    ...tokenSpendEntries,
    // Unconditional: the session's own relay gas fee counts as native
    // spend; without this entry every execute reverts NoSpendPermissions.
    {
      limit: opts.nativeSpend?.limit ?? DEFAULT_NATIVE_GAS_ALLOWANCE_WEI,
      period: opts.nativeSpend?.period ?? "day"
    }
  ];
  return { calls: dedupedCalls, spend };
}

// src/wallets/altana/permit2.ts
import {
  encodeAbiParameters as encodeAbiParameters2,
  encodeFunctionData as encodeFunctionData2,
  getAddress,
  keccak256 as keccak2562,
  padHex,
  parseAbi as parseAbi2,
  parseAbiItem
} from "viem";
import { publicKeyToAddress } from "viem/accounts";

// src/wallets/altana/passkey.ts
import {
  encodeAbiParameters,
  encodeFunctionData,
  keccak256,
  parseAbi
} from "viem";
var WEBAUTHN_P256_KEY_TYPE = 1;
var PASSKEY_REVOKE_ABI = parseAbi([
  "function revoke(bytes32 keyHash)",
  "function revokeKey(address user, bytes32 keyId)",
  "function isValidKey(address user, bytes32 keyId) view returns (bool)"
]);
function webAuthnP256KeyHash(publicKey) {
  return keccak256(
    encodeAbiParameters(
      [{ type: "uint8" }, { type: "bytes32" }],
      [WEBAUTHN_P256_KEY_TYPE, keccak256(publicKey)]
    )
  );
}
function keyStoreKeyId(publicKey) {
  return keccak256(publicKey);
}
function passkeyRevokeCalls(wallet, keyStore, publicKey, registered) {
  const calls = [];
  if (registered) {
    calls.push({
      to: keyStore,
      value: 0n,
      data: encodeFunctionData({
        abi: PASSKEY_REVOKE_ABI,
        functionName: "revokeKey",
        args: [wallet, keyStoreKeyId(publicKey)]
      })
    });
  }
  calls.push({
    to: wallet,
    value: 0n,
    data: encodeFunctionData({
      abi: PASSKEY_REVOKE_ABI,
      functionName: "revoke",
      args: [webAuthnP256KeyHash(publicKey)]
    })
  });
  return calls;
}

// src/wallets/altana/permit2.ts
var PERMIT2_ALLOWANCE_ABI = parseAbi2([
  "event Permit(address indexed owner, address indexed token, address indexed spender, uint160 amount, uint48 expiration, uint48 nonce)",
  "event Approval(address indexed owner, address indexed token, address indexed spender, uint160 amount, uint48 expiration)",
  "function allowance(address owner, address token, address spender) view returns (uint160 amount, uint48 expiration, uint48 nonce)",
  "function lockdown((address token, address spender)[] approvals)"
]);
var PERMIT_EVENT = PERMIT2_ALLOWANCE_ABI[0];
var APPROVAL_EVENT = PERMIT2_ALLOWANCE_ABI[1];
var SIGNATURE_CHECKER_APPROVAL_EVENT = parseAbiItem(
  "event SignatureCheckerApprovalSet(bytes32 indexed keyHash, address indexed checker, bool isApproved)"
);
var DEFAULT_PERMIT2_LOG_CHUNK = 5000n;
var SECP256K1_KEY_TYPE = 2n;
function sessionKeyHash(publicKey) {
  if (/^0x[0-9a-fA-F]{128}$/u.test(publicKey)) {
    return webAuthnP256KeyHash(publicKey);
  }
  return keccak2562(
    encodeAbiParameters2(
      [{ type: "uint256" }, { type: "bytes32" }],
      [
        SECP256K1_KEY_TYPE,
        keccak2562(padHex(publicKeyToAddress(publicKey), { size: 32 }))
      ]
    )
  );
}
async function scanPermit2Allowances(client, permit2, owner, opts) {
  const chunk = opts.chunkSize ?? DEFAULT_PERMIT2_LOG_CHUNK;
  if (chunk <= 0n) {
    throw new Error(
      `listPermit2Allowances: chunkSize must be positive, got ${chunk}`
    );
  }
  const toBlock = opts.toBlock ?? await client.getBlockNumber({ cacheTime: 0 });
  const token = opts.tokens?.map((t) => getAddress(t));
  const pairs = /* @__PURE__ */ new Map();
  for (let from = opts.fromBlock; from <= toBlock; from += chunk) {
    const to = from + chunk - 1n < toBlock ? from + chunk - 1n : toBlock;
    for (const event of [PERMIT_EVENT, APPROVAL_EVENT]) {
      const logs = await client.getLogs({
        address: permit2,
        event,
        args: { owner, ...token ? { token } : {} },
        fromBlock: from,
        toBlock: to,
        strict: true
      });
      for (const log of logs) {
        const pair = {
          token: getAddress(log.args.token),
          spender: getAddress(log.args.spender)
        };
        pairs.set(`${pair.token}:${pair.spender}`, pair);
      }
    }
  }
  const live = [];
  for (const pair of pairs.values()) {
    const [amount, expiration, nonce] = await client.readContract({
      address: permit2,
      abi: PERMIT2_ALLOWANCE_ABI,
      functionName: "allowance",
      args: [owner, pair.token, pair.spender]
    });
    if (amount > 0n) {
      live.push({ ...pair, amount, expiration, nonce });
    }
  }
  return live;
}
async function hasCheckerApproval(client, wallet, keyHash, checker, opts) {
  const chunk = opts.chunkSize ?? DEFAULT_PERMIT2_LOG_CHUNK;
  if (chunk <= 0n) {
    throw new Error(`chunkSize must be positive, got ${chunk}`);
  }
  const toBlock = opts.toBlock ?? await client.getBlockNumber({ cacheTime: 0 });
  for (let from = opts.fromBlock; from <= toBlock; from += chunk) {
    const to = from + chunk - 1n < toBlock ? from + chunk - 1n : toBlock;
    const logs = await client.getLogs({
      address: wallet,
      event: SIGNATURE_CHECKER_APPROVAL_EVENT,
      args: keyHash === void 0 ? { checker } : { keyHash, checker },
      fromBlock: from,
      toBlock: to,
      strict: true
    });
    if (logs.some((log) => log.args.isApproved)) {
      return true;
    }
  }
  return false;
}
var EMPTY_STORAGE_ROOT = "0x56e81f171bcc55a6ff8345e692c0f86e5b48e01b996cadc001622fb5e363b421";
async function usedAsAccountAt(client, address, blockNumber) {
  const [code, proof] = await Promise.all([
    client.getCode({ address, blockNumber }),
    client.getProof({ address, storageKeys: [], blockNumber })
  ]);
  const hasCode = code !== void 0 && code !== "0x";
  const storageRoot = proof.storageHash.toLowerCase();
  const hasStorage = storageRoot !== EMPTY_STORAGE_ROOT && !/^0x0*$/u.test(storageRoot);
  return hasCode || hasStorage;
}
async function findDelegationBlock(client, wallet) {
  const head = await client.getBlockNumber({ cacheTime: 0 });
  if (!await usedAsAccountAt(client, wallet, head)) {
    throw new Error(
      `findDelegationBlock: ${wallet} has no code or storage at the latest block ${head}, so it is not a delegated account`
    );
  }
  if (await usedAsAccountAt(client, wallet, 0n)) {
    return 0n;
  }
  let lo = 0n;
  let hi = head;
  while (hi - lo > 1n) {
    const mid = (lo + hi) / 2n;
    if (await usedAsAccountAt(client, wallet, mid)) {
      hi = mid;
    } else {
      lo = mid;
    }
  }
  return hi;
}
function permit2LockdownCalls(permit2, pairs, zeroOuterFor) {
  const approvals = pairs.map((p) => ({
    token: getAddress(p.token),
    spender: getAddress(p.spender)
  }));
  const calls = approvals.length === 0 ? [] : [
    {
      to: permit2,
      value: 0n,
      data: encodeFunctionData2({
        abi: PERMIT2_ALLOWANCE_ABI,
        functionName: "lockdown",
        args: [approvals]
      })
    }
  ];
  for (const token of new Set(zeroOuterFor.map((t) => getAddress(t)))) {
    calls.push(outerPermit2ApprovalCall(permit2, token, 0n));
  }
  return calls;
}
function outerPermit2ApprovalCall(permit2, token, amount) {
  return {
    to: getAddress(token),
    value: 0n,
    data: encodeFunctionData2({
      abi: erc20Abi,
      functionName: "approve",
      args: [permit2, amount]
    })
  };
}
function planPermit2Cleanup(allowances, opts) {
  const keep = new Set((opts.keepSpenders ?? []).map((s) => getAddress(s)));
  return {
    lock: allowances.filter((a) => !keep.has(getAddress(a.spender))),
    kept: allowances.filter((a) => keep.has(getAddress(a.spender)))
  };
}

// src/wallets/altana/sdkLoader.ts
var ALTANA_SDK_PACKAGE = "@altananetwork/sdk";
var ALTANA_SDK_TESTED_VERSION = "0.7.1";
var realImporter = () => import(ALTANA_SDK_PACKAGE);
var importAltanaSdkModule = realImporter;
var cachedModule = null;
function isModuleNotFound(error) {
  const code = error?.code;
  if (code === "ERR_MODULE_NOT_FOUND" || code === "MODULE_NOT_FOUND") {
    return true;
  }
  const message = error instanceof Error ? error.message : String(error);
  return /cannot find (module|package)/i.test(message) && message.includes(ALTANA_SDK_PACKAGE);
}
function validateAltanaSdk(mod) {
  const candidate = mod;
  const missing = [];
  if (!candidate || typeof candidate.createClient !== "function") {
    missing.push("createClient");
  }
  if (!candidate || typeof candidate.signerFromPrivateKey !== "function") {
    missing.push("signerFromPrivateKey");
  }
  if (!candidate || typeof candidate.BNB !== "object" || candidate.BNB === null) {
    missing.push("BNB");
  }
  if (missing.length > 0) {
    throw new Error(
      `Incompatible ${ALTANA_SDK_PACKAGE} runtime: missing required export(s) ${missing.join(
        ", "
      )}. Install the tested version exactly: pnpm add ${ALTANA_SDK_PACKAGE}@${ALTANA_SDK_TESTED_VERSION}`
    );
  }
  return candidate;
}
async function loadAltanaSdk() {
  if (!cachedModule) {
    cachedModule = importAltanaSdkModule().then(
      (mod) => {
        try {
          return validateAltanaSdk(mod);
        } catch (error) {
          cachedModule = null;
          throw error;
        }
      },
      (error) => {
        cachedModule = null;
        if (isModuleNotFound(error)) {
          throw new Error(
            `The Altana wallet provider requires the optional peer dependency '${ALTANA_SDK_PACKAGE}' (not installed). Install it with: pnpm add ${ALTANA_SDK_PACKAGE} \u2014 note it is licensed GPL-3.0-or-later and published as ESM-only.`,
            { cause: error }
          );
        }
        throw error;
      }
    );
  }
  return cachedModule;
}
function setAltanaSdkImporter(importer) {
  importAltanaSdkModule = importer ?? realImporter;
  cachedModule = null;
}

// src/wallets/altana/session.ts
var ALTANA_SESSION_VERSION = 1;
var NON_PRIVATE_KEY_SIGNER_GUIDANCE = "only sessions backed by a 'privateKey' signer can be serialized: a passkey cannot be exported by design and an injected signer lives in the user's wallet. Grant the agent's session with a privateKey session signer (the SDK's default when sessionSigner is omitted), or keep the granting process alive instead of persisting.";
function bigintReplacer(_key, value) {
  if (typeof value === "bigint") {
    return { $bigint: value.toString(10) };
  }
  return value;
}
function bigintReviver(_key, value) {
  if (value !== null && typeof value === "object" && !Array.isArray(value)) {
    const record = value;
    const keys = Object.keys(record);
    if (keys.length === 1 && keys[0] === "$bigint") {
      const encoded = record.$bigint;
      if (typeof encoded === "string") {
        return BigInt(encoded);
      }
    }
  }
  return value;
}
function serializeSession(session) {
  const signer = session.signer;
  if (signer.type !== "privateKey" || typeof signer._privateKey !== "string") {
    throw new Error(
      `cannot serialize Altana session (signer type '${String(signer.type)}'): ${NON_PRIVATE_KEY_SIGNER_GUIDANCE}`
    );
  }
  const envelope = {
    version: ALTANA_SESSION_VERSION,
    walletAddress: session.walletAddress,
    publicKey: session.publicKey,
    expiry: session.expiry,
    permissions: session.permissions,
    signer: { type: "privateKey", privateKey: signer._privateKey }
  };
  return JSON.stringify(envelope, bigintReplacer);
}
async function deserializeSession(serialized) {
  let parsed;
  try {
    parsed = JSON.parse(serialized, bigintReviver);
  } catch (error) {
    throw new Error(
      `not a serialized Altana session (invalid JSON): ${error.message}`,
      { cause: error }
    );
  }
  if (parsed === null || typeof parsed !== "object") {
    throw new Error("not a serialized Altana session (expected a JSON object)");
  }
  const envelope = parsed;
  if (envelope.version !== ALTANA_SESSION_VERSION) {
    throw new Error(
      `unsupported Altana session version ${JSON.stringify(envelope.version)} (this SDK reads version ${ALTANA_SESSION_VERSION}). Re-grant the session or upgrade @bnb-chain/bnbagent.`
    );
  }
  const signerRecord = envelope.signer;
  const privateKey = signerRecord?.privateKey;
  if (signerRecord?.type !== "privateKey" || typeof privateKey !== "string") {
    throw new Error(
      `cannot restore Altana session (stored signer type '${String(signerRecord?.type)}'): ${NON_PRIVATE_KEY_SIGNER_GUIDANCE}`
    );
  }
  const walletAddress = envelope.walletAddress;
  const publicKey = envelope.publicKey;
  const permissions = envelope.permissions;
  const expiry = envelope.expiry;
  if (typeof walletAddress !== "string" || typeof publicKey !== "string" || typeof expiry !== "number" || permissions === null || typeof permissions !== "object") {
    throw new Error(
      "not a serialized Altana session (missing walletAddress/publicKey/permissions/expiry)"
    );
  }
  const sdk = await loadAltanaSdk();
  const signer = sdk.signerFromPrivateKey(privateKey);
  if (signer.publicKey.toLowerCase() !== publicKey.toLowerCase()) {
    throw new Error(
      `Altana session integrity check failed: the stored private key does not derive the stored publicKey (${publicKey}). The file was corrupted or assembled from two different sessions \u2014 refusing to restore. Re-grant the session.`
    );
  }
  return {
    walletAddress,
    signer,
    publicKey,
    permissions,
    expiry
  };
}

// src/wallets/altana/x402.ts
import { getAddress as getAddress2, isAddress } from "viem";
var X_PAYMENT_HEADER = "X-PAYMENT";
var PAYMENT_SIGNATURE_HEADER = "PAYMENT-SIGNATURE";
var X_PAYMENT_RESPONSE_HEADER = "X-PAYMENT-RESPONSE";
var NETWORK_ALIAS_CHAIN_IDS = {
  bsc: 56,
  bnb: 56,
  "bsc-testnet": 97
};
function chainIdFromX402Network(network) {
  const caip = /^eip155:(\d+)$/.exec(network.trim());
  if (caip) {
    return Number(caip[1]);
  }
  return NETWORK_ALIAS_CHAIN_IDS[network.trim().toLowerCase()] ?? null;
}
function parseX402Challenge(url, body) {
  const rawAccepts = Array.isArray(body.accepts) ? body.accepts : [];
  const routes = [];
  for (const entry of rawAccepts) {
    const amount = entry.maxAmountRequired ?? entry.amount;
    const asset = entry.asset;
    const payTo = entry.payTo;
    const network = entry.network;
    if (amount === void 0 || typeof asset !== "string" || typeof payTo !== "string" || typeof network !== "string") {
      continue;
    }
    const timeout = entry.maxTimeoutSeconds;
    routes.push({
      raw: entry,
      option: {
        network,
        scheme: String(entry.scheme ?? "exact"),
        asset,
        tokenName: entry.extra?.name,
        amount: BigInt(amount),
        payTo,
        // Real B402 wire carries the rail in extra.assetTransferMethod
        // ("permit2-exact" | "eip3009"); the top-level spelling is legacy.
        transferMethod: entry.transferMethod ?? entry.extra?.assetTransferMethod,
        maxTimeoutSeconds: timeout !== void 0 && timeout !== null ? Number(timeout) : null,
        preferred: Boolean(entry.preferred ?? false),
        requiresApproval: Boolean(entry.requiresApproval ?? false),
        description: entry.description
      }
    });
  }
  return {
    quote: {
      url,
      description: body.error ?? body.description,
      accepts: routes.map((r) => r.option),
      raw: body
    },
    routes
  };
}
function isPermit2Route(option) {
  const tag = `${option.scheme} ${option.transferMethod ?? ""}`.toLowerCase();
  return tag.includes("permit2");
}
function selectX402Route(routes, chainId, expectedAsset) {
  const candidates = routes.filter(
    (r) => chainIdFromX402Network(r.option.network) === chainId && (expectedAsset === void 0 || r.option.asset.toLowerCase() === expectedAsset.toLowerCase())
  );
  const rank = (r) => (isPermit2Route(r.option) ? 0 : 2) + (r.option.preferred ? 0 : 1);
  return [...candidates].sort((a, b) => rank(a) - rank(b))[0] ?? null;
}
function exactPermit2RouteMatches(candidate, expected, trustedSpenders) {
  const { raw } = candidate;
  const extra = typeof raw.extra === "object" && raw.extra !== null && !Array.isArray(raw.extra) ? raw.extra : null;
  if (extra === null) return false;
  const rawAmount = raw.amount ?? raw.maxAmountRequired;
  if (raw.amount !== void 0 && raw.maxAmountRequired !== void 0 || typeof rawAmount !== "string" || !/^[1-9]\d*$/.test(rawAmount)) {
    return false;
  }
  try {
    const spender = getAddress2(String(extra.spenderAddress ?? ""));
    return raw.scheme === expected.scheme && raw.network === expected.network && typeof raw.asset === "string" && getAddress2(raw.asset) === getAddress2(expected.asset) && BigInt(rawAmount) === expected.amount && typeof raw.payTo === "string" && getAddress2(raw.payTo) === getAddress2(expected.payTo) && raw.maxTimeoutSeconds === expected.maxTimeoutSeconds && (raw.transferMethod === void 0 || raw.transferMethod === expected.transferMethod) && extra.assetTransferMethod === expected.transferMethod && extra.name === expected.name && extra.version === expected.version && spender === getAddress2(expected.spenderAddress) && trustedSpenders.has(spender.toLowerCase());
  } catch {
    return false;
  }
}
function canonicalJson(value) {
  if (value === null) return "null";
  if (typeof value === "string" || typeof value === "boolean") {
    return JSON.stringify(value);
  }
  if (typeof value === "number") {
    return Number.isFinite(value) ? JSON.stringify(value) : null;
  }
  if (Array.isArray(value)) {
    const encoded = value.map(canonicalJson);
    return encoded.every((entry) => entry !== null) ? `[${encoded.join(",")}]` : null;
  }
  if (typeof value !== "object" || value === null) return null;
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) return null;
  const entries = [];
  for (const key of Object.keys(value).sort()) {
    const item = value[key];
    if (item === void 0) continue;
    const encoded = canonicalJson(item);
    if (encoded === null) return null;
    entries.push(`${JSON.stringify(key)}:${encoded}`);
  }
  return `{${entries.join(",")}}`;
}
function exactResourceMatches(actual, expected) {
  const resourceHasValidKnownFields = (value) => {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      return false;
    }
    const record = value;
    return typeof record.url === "string" && record.url.length > 0 && (record.description === void 0 || typeof record.description === "string") && (record.mimeType === void 0 || typeof record.mimeType === "string");
  };
  if (!resourceHasValidKnownFields(actual) || !resourceHasValidKnownFields(expected)) {
    return false;
  }
  const actualCanonical = canonicalJson(actual);
  const expectedCanonical = canonicalJson(expected);
  return actualCanonical !== null && actualCanonical === expectedCanonical;
}
async function parseBody(response) {
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}
function normalizeX402PaymentHeader(header, challenge) {
  let envelope;
  try {
    const parsed = JSON.parse(
      Buffer.from(header, "base64").toString("utf8")
    );
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return header;
    }
    envelope = parsed;
  } catch {
    return header;
  }
  let changed = false;
  if (envelope.resource == null && challenge.resource != null) {
    envelope.resource = challenge.resource;
    changed = true;
  }
  if (envelope.x402Version == null && challenge.x402Version != null) {
    envelope.x402Version = challenge.x402Version;
    changed = true;
  }
  const payload = envelope.payload;
  if (payload !== null && typeof payload === "object" && !Array.isArray(payload)) {
    const p = payload;
    const permit = p.permit;
    if (p.permit2Authorization == null && permit !== null && typeof permit === "object" && !Array.isArray(permit) && typeof p.from === "string") {
      const pm = permit;
      p.permit2Authorization = {
        permitted: pm.permitted,
        from: p.from,
        spender: pm.spender,
        nonce: pm.nonce,
        deadline: pm.deadline,
        witness: pm.witness
      };
      changed = true;
    }
  }
  if (!changed) {
    return header;
  }
  return Buffer.from(JSON.stringify(envelope), "utf8").toString("base64");
}
function transactionFromResponse(response) {
  const header = response.headers.get(X_PAYMENT_RESPONSE_HEADER);
  if (!header) {
    return void 0;
  }
  try {
    const decoded = JSON.parse(
      Buffer.from(header, "base64").toString("utf8")
    );
    const tx = decoded.transaction ?? decoded.txHash ?? decoded.transactionHash;
    return typeof tx === "string" ? tx : void 0;
  } catch {
    return void 0;
  }
}
var AltanaX402Payer = class {
  exactTransferMethods = ["permit2-exact"];
  #provider;
  #budget;
  #expectedAsset;
  #expectedPayTo;
  #fetch;
  /** @internal Constructed by {@link AltanaWalletProvider.makeX402Payer}. */
  constructor(provider, opts = {}) {
    this.#provider = provider;
    this.#budget = opts.sessionBudget instanceof SessionBudgetTracker ? opts.sessionBudget : new SessionBudgetTracker(opts.sessionBudget);
    this.#expectedAsset = opts.expectedAsset;
    this.#expectedPayTo = opts.expectedPayTo;
    this.#fetch = opts.fetchImpl ?? globalThis.fetch;
  }
  /** Fetch the 402 challenge for `url` without paying (empty `accepts` when the endpoint answered non-402). */
  async quote(url, opts) {
    const response = await this.#fetch(url, {
      method: opts?.method ?? "GET",
      ...opts?.body !== void 0 ? { body: opts.body } : {}
    });
    if (response.status !== 402) {
      await response.text();
      return { url, accepts: [], raw: { status: response.status } };
    }
    const body = await parseBody(response);
    if (typeof body !== "object" || body === null) {
      throw new Error(
        `x402 challenge from ${url} is not a JSON object (got ${typeof body})`
      );
    }
    return parseX402Challenge(url, body).quote;
  }
  /**
   * Atomically pay the caller-bound Permit2 route. The challenge is fetched
   * once; the exact raw entry validated below is the entry passed to Altana
   * for signing, so no second selection or quote/pay drift is possible.
   */
  async requestExact(url, opts) {
    const expected = opts.expectedRoute;
    if (expected.x402Version !== 2 || expected.scheme !== "exact" || expected.transferMethod !== "permit2-exact" || !/^eip155:\d+$/.test(expected.network) || !isAddress(expected.asset) || !isAddress(expected.payTo) || !isAddress(expected.spenderAddress) || expected.amount <= 0n || !Number.isSafeInteger(expected.maxTimeoutSeconds) || expected.maxTimeoutSeconds <= 0 || expected.name.length === 0 || expected.version.length === 0) {
      throw new X402NoPayableRouteError("invalid expected x402 route binding");
    }
    if (expected.resource.url !== url || !exactResourceMatches(expected.resource, expected.resource)) {
      throw new X402NoPayableRouteError(
        "invalid expected x402 resource binding"
      );
    }
    let trustedSpenders;
    try {
      trustedSpenders = new Set(
        expected.trustedSpenders.map(
          (spender) => getAddress2(spender).toLowerCase()
        )
      );
    } catch {
      throw new X402NoPayableRouteError(
        "expected x402 route contains an invalid trusted spender"
      );
    }
    if (trustedSpenders.size === 0 || !trustedSpenders.has(getAddress2(expected.spenderAddress).toLowerCase())) {
      throw new X402NoPayableRouteError(
        "expected x402 Permit2 proxy is outside trustedSpenders"
      );
    }
    const chainId = await this.#provider._x402ChainId();
    if (expected.network !== `eip155:${chainId}`) {
      throw new X402NoPayableRouteError(
        `expected x402 route ${expected.network} is not on wallet chain ${chainId}`
      );
    }
    if (this.#expectedAsset !== void 0 && expected.asset.toLowerCase() !== this.#expectedAsset.toLowerCase()) {
      throw new X402NoPayableRouteError(
        "expected x402 route conflicts with the payer asset pin"
      );
    }
    if (this.#expectedPayTo !== void 0 && expected.payTo.toLowerCase() !== this.#expectedPayTo.toLowerCase()) {
      throw new X402RecipientMismatchError(
        `expected payTo ${expected.payTo} != payer pin ${this.#expectedPayTo}`
      );
    }
    if (expected.amount > opts.maxPayment) {
      throw new X402AmountExceededError(
        `expected x402 amount ${expected.amount} exceeds maxPayment ${opts.maxPayment}`
      );
    }
    const method = opts.method ?? "GET";
    const init = {
      method,
      ...opts.body !== void 0 ? { body: opts.body } : {}
    };
    const first = await this.#fetch(url, init);
    if (first.status !== 402) {
      const response = await parseBody(first);
      if (first.ok) {
        return { paid: false, cacheHit: true, response };
      }
      throw new X402NoPayableRouteError(
        `exact x402 request expected HTTP 402 or 2xx, got ${first.status}`
      );
    }
    const parsed = await parseBody(first);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      throw new X402NoPayableRouteError(
        "exact x402 challenge is not a JSON object"
      );
    }
    const challengeBody = parsed;
    if (challengeBody.x402Version !== expected.x402Version) {
      throw new X402NoPayableRouteError(
        "x402 challenge version does not match the exact route binding"
      );
    }
    if (!exactResourceMatches(challengeBody.resource, expected.resource)) {
      throw new X402NoPayableRouteError(
        "x402 challenge resource does not match the exact route binding"
      );
    }
    const { routes } = parseX402Challenge(url, challengeBody);
    const route = routes.find(
      (candidate) => exactPermit2RouteMatches(candidate, expected, trustedSpenders)
    );
    if (route === void 0) {
      throw new X402NoPayableRouteError(
        "x402 challenge has no route matching the exact trusted binding"
      );
    }
    const resource = challengeBody.resource;
    const requirement = {
      ...route.raw,
      x402Version: expected.x402Version,
      ...resource !== void 0 && resource !== null ? { resource } : {}
    };
    this.#budget.reserve(expected.asset, expected.amount);
    try {
      const { header: signedHeader } = await this.#provider._signX402Payment(requirement);
      const header = normalizeX402PaymentHeader(signedHeader, {
        x402Version: expected.x402Version,
        resource
      });
      const paid = await this.#fetch(url, {
        ...init,
        headers: {
          [X_PAYMENT_HEADER]: header,
          [PAYMENT_SIGNATURE_HEADER]: header
        }
      });
      if (!paid.ok) {
        throw new Error(
          `x402 payment for ${url} was signed but the paid retry failed: HTTP ${paid.status} (amount ${expected.amount}, asset ${expected.asset})`
        );
      }
      const transaction = transactionFromResponse(paid);
      return {
        paid: true,
        success: true,
        response: await parseBody(paid),
        amount: expected.amount,
        asset: expected.asset,
        network: expected.network,
        payTo: expected.payTo,
        transferMethod: expected.transferMethod,
        spenderAddress: expected.spenderAddress,
        ...transaction ? { transaction } : {}
      };
    } catch (error) {
      this.#budget.rollback(expected.asset, expected.amount);
      throw error;
    }
  }
  /**
   * Fetch `url`, paying the 402 challenge (once) if within `maxPayment`.
   *
   * The signed requirement is byte-identical to the one validated here —
   * no re-fetch between check and sign. A non-402 first answer returns
   * without paying (cache-hit semantics).
   */
  async request(url, opts) {
    const method = opts.method ?? "GET";
    const init = {
      method,
      ...opts.body !== void 0 ? { body: opts.body } : {}
    };
    const first = await this.#fetch(url, init);
    if (first.status !== 402) {
      if (!first.ok) {
        throw new Error(
          `x402 request to ${url} failed before payment: HTTP ${first.status}`
        );
      }
      return { success: true, response: await parseBody(first) };
    }
    const challengeBody = await parseBody(first);
    const { routes } = parseX402Challenge(url, challengeBody);
    const chainId = await this.#provider._x402ChainId();
    const route = selectX402Route(routes, chainId, this.#expectedAsset);
    if (!route) {
      const seen = routes.map((r) => `${r.option.network}:${r.option.asset}`).join(", ") || "<none>";
      throw new X402NoPayableRouteError(
        `no payable x402 route on chain ${chainId}${this.#expectedAsset ? ` for asset ${this.#expectedAsset}` : ""} for ${url} (challenge routes: ${seen})`
      );
    }
    const { option } = route;
    if (this.#expectedPayTo !== void 0 && option.payTo.toLowerCase() !== this.#expectedPayTo.toLowerCase()) {
      throw new X402RecipientMismatchError(
        `quoted payTo ${option.payTo} != expected ${this.#expectedPayTo}`
      );
    }
    if (option.amount > opts.maxPayment) {
      throw new X402AmountExceededError(
        `x402 route asks ${option.amount} ${option.tokenName ?? option.asset}, above maxPayment ${opts.maxPayment}`
      );
    }
    const x402Version = challengeBody.x402Version ?? 2;
    const resource = challengeBody.resource;
    const requirement = {
      ...route.raw,
      x402Version,
      ...resource !== void 0 && resource !== null ? { resource } : {}
    };
    this.#budget.reserve(option.asset, option.amount);
    try {
      const { header: signedHeader } = await this.#provider._signX402Payment(requirement);
      const header = normalizeX402PaymentHeader(signedHeader, {
        x402Version,
        resource
      });
      const paid = await this.#fetch(url, {
        ...init,
        headers: {
          [X_PAYMENT_HEADER]: header,
          [PAYMENT_SIGNATURE_HEADER]: header
        }
      });
      if (!paid.ok) {
        throw new Error(
          `x402 payment for ${url} was signed but the paid retry failed: HTTP ${paid.status} (amount ${option.amount}, asset ${option.asset})`
        );
      }
      const transaction = transactionFromResponse(paid);
      return {
        success: true,
        response: await parseBody(paid),
        amount: option.amount,
        asset: option.asset,
        network: option.network,
        payTo: option.payTo,
        ...transaction ? { transaction } : {}
      };
    } catch (error) {
      this.#budget.rollback(option.asset, option.amount);
      throw error;
    }
  }
};

// src/wallets/altana/provider.ts
import { readFileSync, statSync } from "fs";
import {
  http,
  createPublicClient,
  encodeFunctionData as encodeFunctionData3,
  hashMessage,
  getAddress as toChecksumAddress2
} from "viem";
import { privateKeyToAccount } from "viem/accounts";
var ALTANA_NONCE_RETRY_TRIES = 4;
var ALTANA_NONCE_RETRY_DELAY_MS = 5e3;
var NONCE_ERROR_PATTERN = /InvalidNonce|nonce/i;
var MAX_EXPIRY_SECONDS = 1e11;
var P256_PUBLIC_KEY = /^0x[0-9a-fA-F]{128}$/u;
function isPasskeySession(session) {
  if (typeof session === "string") {
    return P256_PUBLIC_KEY.test(session);
  }
  return session.signer?.type === "passkey" || P256_PUBLIC_KEY.test(session.publicKey);
}
var AltanaWalletProvider = class _AltanaWalletProvider extends WalletProvider {
  static kind = "altana";
  /**
   * Altana requires a trusted admin to pre-provision a bounded Commerce
   * allowance (see {@link setErc8183Allowance}), so SDK-side allowance
   * management in `ERC8183Client.fund` must be skipped — that path would call
   * `sendTx` → `signTransaction`, which this wallet does not have.
   */
  fundBundlesApproval = true;
  // Assigned in the constructor: session mode adds x402.pay (payments are
  // signed by session keys only — the SDK/relay does not pay from admin).
  extraCapabilities;
  #network;
  #address;
  #privateKey;
  #adminSigner;
  #session;
  #nonceRetryTries;
  #nonceRetryDelayMs;
  #sdkClientPromise = null;
  #adminPromise = null;
  /** paymentToken cache, keyed by lowercased commerce address. */
  #paymentTokens = /* @__PURE__ */ new Map();
  /**
   * Serial submission queue: the relay races its own account-nonce view
   * when intents land back-to-back, so one provider never lets two of its
   * relay submissions (execute / grantSession / revokeSession) overlap.
   * Cross-process races still exist — the nonce retry absorbs those.
   */
  #queueTail = Promise.resolve();
  constructor(opts) {
    super();
    const sources = [opts.privateKey, opts.signer, opts.session].filter(
      (value) => value !== void 0
    ).length;
    if (sources !== 1) {
      throw new Error(
        `AltanaWalletProvider requires exactly one of privateKey (admin mode), signer (admin mode) or session (session mode); got ${sources === 0 ? "none" : "more than one"}.`
      );
    }
    this.#network = opts.network ?? "bnb-mainnet";
    this.#nonceRetryTries = opts.nonceRetry?.tries ?? ALTANA_NONCE_RETRY_TRIES;
    this.#nonceRetryDelayMs = opts.nonceRetry?.delayMs ?? ALTANA_NONCE_RETRY_DELAY_MS;
    this.extraCapabilities = /* @__PURE__ */ new Set([
      BROADCAST_SELF,
      CALLS_ARBITRARY,
      INTENTS_ERC8004,
      INTENTS_ERC8183,
      ...opts.session ? [X402_PAY] : []
    ]);
    if (opts.session) {
      this.#session = opts.session;
      this.#privateKey = null;
      this.#adminSigner = null;
      this.#address = opts.session.walletAddress;
      return;
    }
    this.#session = null;
    if (opts.signer) {
      if (opts.signer.type === "passkey") {
        throw new Error(
          "AltanaWalletProvider does not support passkey admin signers: a passkey wallet's address is only known after an async createWallet (it is a bootstrap EOA, not the signer's address). Use the Altana SDK directly for passkey flows, or an EOA-backed signer here."
        );
      }
      this.#adminSigner = opts.signer;
      this.#privateKey = null;
      this.#address = opts.signer.address;
      return;
    }
    this.#adminSigner = null;
    const raw = opts.privateKey;
    const stripped = raw.startsWith("0x") ? raw.slice(2) : raw;
    if (!/^[0-9a-fA-F]{64}$/.test(stripped)) {
      throw new Error(
        "Invalid private key: must be 64 hex characters (32 bytes)"
      );
    }
    this.#privateKey = `0x${stripped}`;
    this.#address = privateKeyToAccount(this.#privateKey).address;
  }
  /** `"admin"` (can grant/revoke sessions) or `"session"` (execute only). */
  get mode() {
    return this.#session ? "session" : "admin";
  }
  /**
   * The wallet's on-chain address. EIP-7702 makes this the admin EOA
   * itself; in session mode it is the granted session's `walletAddress`.
   */
  get address() {
    return this.#address;
  }
  /**
   * Admin mode from an encrypted Keystore V3 file on disk — reuses
   * {@link EVMWalletProvider}'s keystore handling (scrypt + AES-128-CTR,
   * `~/.bnbagent/wallets/`) so one keystore can back both the local-signing
   * and the Altana identity of the same EOA. Follows EVMWalletProvider's
   * get-or-create flow unless `create: false`: a missing keystore is created
   * and persisted, with a warning.
   */
  static adminFromKeystore(opts) {
    const where = opts.walletsDir ?? "~/.bnbagent/wallets";
    if (opts.create === false && !EVMWalletProvider.keystoreExists(opts.address, opts.walletsDir)) {
      throw new Error(
        `adminFromKeystore: no keystore${opts.address ? ` for ${opts.address}` : ""} in ${where} and create is false; refusing to create a new admin key. Check walletsDir / address, or restore the keystore.`
      );
    }
    const evm = new EVMWalletProvider({
      password: opts.password,
      address: opts.address,
      walletsDir: opts.walletsDir
    });
    if (evm.source === "created_new") {
      console.warn(
        `adminFromKeystore: no keystore in ${where}, so a NEW admin key ${evm.address} was created and saved there. It controls a fresh wallet with no funds or sessions. If you expected an existing admin, stop and check walletsDir / address (create: false makes this an error).`
      );
    }
    return new _AltanaWalletProvider({
      privateKey: evm.exportPrivateKey(),
      network: opts.network
    });
  }
  /**
   * Session mode from the environment: `ALTANA_SESSION` (the serialized
   * session JSON, wins when both are set) or `ALTANA_SESSION_FILE` (path
   * to it). The payload contains the session private key — treat the file
   * like key material (mode 0600, never commit).
   */
  static async sessionFromEnv(opts) {
    const inline = getEnv("ALTANA_SESSION");
    const file = getEnv("ALTANA_SESSION_FILE");
    let serialized;
    if (inline) {
      serialized = inline;
    } else if (file) {
      if (process.platform !== "win32") {
        const mode = statSync(file).mode & 511;
        if ((mode & 63) !== 0) {
          console.warn(
            `[AltanaWalletProvider] ${file} is group/other-readable (mode ${mode.toString(8)}) but contains the session private key \u2014 chmod 600 it.`
          );
        }
      }
      serialized = readFileSync(file, "utf8");
    } else {
      throw new Error(
        "no Altana session in the environment: set ALTANA_SESSION (the serialized session JSON) or ALTANA_SESSION_FILE (path to a session file written from serializeSession output)."
      );
    }
    const session = await deserializeSession(serialized);
    return new _AltanaWalletProvider({
      session,
      network: opts?.network,
      nonceRetry: opts?.nonceRetry
    });
  }
  /**
   * Grant an on-chain session key scoped by `permissions` until `expiry`.
   * Admin mode only. Registration costs ~$0.50 in native BNB (charged by
   * the KeyStoreController) plus gas — unless `register: false`, which
   * grants an ephemeral session with no registry entry and no fee (see
   * {@link AltanaGrantSessionProviderOpts.register} for the visibility
   * trade-off). Persist the result with `serializeSession` — a re-created
   * session object with the same values but different bytes will NOT be
   * honored on-chain.
   *
   * `expiry` is validated up front (integer Unix SECONDS, in the future,
   * not a milliseconds timestamp) because a dead-on-arrival grant still
   * pays the registration fee — same rationale as `ERC8183Client.createJob`'s
   * expiredAt pre-flight.
   *
   * Every call permission must pass the checks `defaultAgentPermissions`
   * applies to `extraCalls`, whoever built the set (SRC-1403): Porto
   * would turn a missing `to` or `signature` into a wildcard, and send any
   * `0x`-prefixed signature to the relay unchecked.
   */
  async grantSession(opts) {
    this.#requireAdmin("grantSession");
    const permissions = checkSessionPermissions(
      opts.permissions,
      await this.#chainId(),
      "grantSession: permissions"
    );
    const expiry = opts.expiry;
    if (!Number.isInteger(expiry) || expiry <= 0) {
      throw new Error(
        `grantSession: expiry must be a positive integer of Unix epoch SECONDS; got ${expiry}`
      );
    }
    if (expiry >= MAX_EXPIRY_SECONDS) {
      throw new Error(
        `grantSession: expiry ${expiry} looks like a milliseconds timestamp \u2014 pass Unix epoch SECONDS (e.g. Math.floor(Date.now() / 1000) + 3600). Refusing to pay the ~$0.50 registration fee for a broken grant.`
      );
    }
    const nowSeconds = Math.floor(Date.now() / 1e3);
    if (expiry <= nowSeconds) {
      throw new Error(
        `grantSession: expiry ${expiry} is not in the future (now ${nowSeconds}); the session would be dead on arrival. Refusing to pay the ~$0.50 registration fee for it.`
      );
    }
    if (opts.register === false) {
      await this.#v050Sdk("grantSession with register: false");
    }
    const sdkClient = await this.#sdkClient();
    const { wallet, signer } = await this.#adminWalletAndSigner();
    return this.#enqueue(
      () => this.#withNonceRetry(
        "grantSession",
        () => sdkClient.grantSession({
          wallet,
          signer,
          permissions,
          expiry: opts.expiry,
          ...opts.sessionSigner ? { sessionSigner: opts.sessionSigner } : {},
          ...opts.register !== void 0 ? { register: opts.register } : {},
          ...opts.feeToken ? { feeToken: opts.feeToken } : {}
        })
      )
    );
  }
  /**
   * Register an already-granted **ephemeral** session key in the KeyStore
   * registry — the lazy counterpart to `grantSession({ register: false })`.
   * Admin mode only; requires `@altananetwork/sdk` >= 0.5.0. Registration
   * changes nothing about the session's power (the account already
   * enforces permissions/expiry); it only makes the key visible to
   * registry readers such as `verify_authorization`, and costs the usual
   * ~$0.50 fee. Idempotent: an already-registered key returns
   * `{ alreadyRegistered: true }` without submitting or paying.
   */
  async registerSessionKey(session, opts) {
    this.#requireAdmin("registerSessionKey");
    const { client } = await this.#v050Sdk("registerSessionKey");
    const { wallet, signer } = await this.#adminWalletAndSigner();
    const result = await this.#enqueue(
      () => this.#withNonceRetry(
        "registerSessionKey",
        () => client.registerSessionKey({
          wallet,
          signer,
          session,
          ...opts?.feeToken ? { feeToken: opts.feeToken } : {}
        })
      )
    );
    if (!result.alreadyRegistered && result.status === "FAILED") {
      throw new Error(
        `Altana relay reported FAILED for registerSessionKey (callsId ${result.callsId})`
      );
    }
    return result;
  }
  /**
   * On-chain balances for this wallet: native BNB, plus any `tokens`
   * (ERC-20) requested. BEP-677 scaled-UI-amount tokens are detected via
   * ERC-165 by the SDK and their `display`/`scaled` values carry the
   * ui-multiplier; `raw` is always the unscaled `balanceOf` that
   * transfers and allowances operate on. Works in both modes (pure read —
   * no relay submission, no queue). Requires `@altananetwork/sdk` >=
   * 0.4.0; the `tokens` option requires >= 0.5.0.
   */
  async balances(opts) {
    let client;
    if (opts?.tokens !== void 0) {
      ({ client } = await this.#v050Sdk("balances with tokens"));
    } else {
      client = await this.#sdkClient();
      if (typeof client.balances !== "function") {
        throw new Error(
          "Altana balances requires '@altananetwork/sdk' >= 0.4.0 (the installed version has no client.balances). Upgrade with: pnpm add @altananetwork/sdk@latest"
        );
      }
    }
    return client.balances({
      wallet: this.#address,
      ...opts?.tokens !== void 0 ? { tokens: opts.tokens } : {}
    });
  }
  /**
   * Revoke a session (by object or by its public key). Admin mode only.
   * Free at the protocol level (gas only); effect is immediate — the
   * session's next execute fails at the on-chain validator.
   *
   * Passkey (WebAuthn/P256) sessions, which the SDK's own revoke cannot
   * remove, are revoked here directly: one relay batch with the account's
   * `revoke` under the WebAuthn-P256 key hash, plus the KeyStore entry when
   * the key is registered (read through `client`, default the network's
   * public RPC). They are recognised by a passkey signer or by their
   * 64-byte P256 public key, so a bare public key works too; the 65-byte
   * `0x04`-prefixed secp256k1 key goes through the SDK as before.
   *
   * Revoking does not remove Permit2 allowances the session already signed
   * (SRC-1609). Right after the revoke, one batch sets the outer
   * `approve(Permit2, 0)` of the tokens in {@link AltanaRevokeOpts.permit2Reset}
   * and locks down what `permit2Cleanup` found; the result lists the tokens
   * covered in `permit2Reset.covered`.
   */
  async revokeSession(session, opts) {
    this.#requireAdmin("revokeSession");
    const sdkClient = await this.#sdkClient();
    const { wallet, signer } = await this.#adminWalletAndSigner();
    const feeToken = opts?.feeToken ? { feeToken: opts.feeToken } : {};
    let result;
    if (isPasskeySession(session)) {
      const calls = await this.#passkeyRevokeCalls(
        typeof session === "string" ? session : session.publicKey,
        opts?.client
      );
      result = await this.#enqueue(
        () => this.#withNonceRetry(
          "revokeSession",
          () => sdkClient.execute({ wallet, signer, calls, ...feeToken })
        )
      );
    } else {
      result = await this.#enqueue(
        () => this.#withNonceRetry(
          "revokeSession",
          () => sdkClient.revokeSession({ wallet, signer, session, ...feeToken })
        )
      );
    }
    if (result.status === "FAILED") {
      throw new Error(
        `Altana relay reported FAILED for revokeSession (callsId ${result.callsId})`
      );
    }
    return this.#afterRevoke(
      "revokeSession",
      result,
      typeof session === "string" ? session : session.publicKey,
      opts
    );
  }
  /**
   * Self-broadcasting wallets are their own executor: returns an
   * {@link AltanaIntentExecutor} bound to this provider and `context`.
   * Requires no `sign.transaction` — the relay owns build/broadcast.
   */
  makeExecutor(context) {
    return new AltanaIntentExecutor(this, context);
  }
  /**
   * Delegated x402 payer for this wallet's session (see
   * {@link AltanaX402Payer}). Session mode only: the SDK/relay signs x402
   * payments with session keys exclusively; run the payer where the
   * session lives. Requires `@altananetwork/sdk` >= 0.4.0 at first use and
   * the one-time admin setup ({@link approveX402SignatureChecker} +
   * {@link setPermit2Allowance}) — without them the facilitator's
   * `isValidSignature`/`transferFrom` fails on-chain, not here.
   *
   * `payerKwargs`: {@link AltanaX402PayerOptions} (`sessionBudget`,
   * `expectedAsset`, `expectedPayTo`, `fetchImpl`).
   */
  makeX402Payer(payerKwargs) {
    if (!this.#session) {
      throw new UnsupportedWalletOperation(X402_PAY, {
        reason: "Altana x402 payments are signed by session keys only (the SDK/relay does not pay from the admin key)",
        alternative: "grantSession(...) here, persist it with serializeSession, and construct a session-mode AltanaWalletProvider for the paying agent"
      });
    }
    return new AltanaX402Payer(this, payerKwargs);
  }
  /**
   * Return a quote-only signer backed by this provider's session key.
   *
   * The signer applies the same EIP-191 string hashing as
   * `EVMWalletProvider.signMessage(negotiationHash)`, then delegates the
   * digest to Altana's `signOrder`. The result is the complete ERC-1271
   * envelope verified against {@link address}; the session key address and
   * admin EOA never enter the quote envelope or generic `sign.*` capability
   * surface. Session mode only.
   */
  sessionQuoteSigner() {
    if (!this.#session) {
      throw new UnsupportedWalletOperation("erc8183.quote.sign", {
        reason: "Altana quote signing needs the session (session-mode provider)",
        alternative: "grantSession(...) in the trusted admin environment, persist it with serializeSession, and construct a session-mode AltanaWalletProvider for the agent"
      });
    }
    const session = this.#session;
    return {
      address: this.address,
      validUntil: session.expiry,
      signQuote: async (negotiationHash) => {
        const sdk = await loadAltanaSdk();
        if (typeof sdk.signOrder !== "function") {
          throw new Error(
            "Altana quote signing requires '@altananetwork/sdk' >= 0.4.0 (the installed version lacks signOrder). Upgrade with: pnpm add @altananetwork/sdk@latest"
          );
        }
        return sdk.signOrder(session, hashMessage(negotiationHash));
      }
    };
  }
  /**
   * Trusted setup for quote verification: authorize `checker` (normally the
   * ERC-8183 Commerce/verifier contract) to call this session's ERC-1271
   * validation path. Admin mode only; the agent never needs the admin EOA.
   *
   * Revoking the session/checker later prevents current-state acceptance but
   * does not invalidate a quote already verified at its `JobFunded`
   * acceptance block via `verifyQuoteSignature({ blockNumber })`.
   */
  async approveQuoteSignatureChecker(session, checker, opts) {
    return this.#setSignatureChecker("approveSignatureChecker", session, {
      checker,
      ...opts?.feeToken ? { feeToken: opts.feeToken } : {}
    });
  }
  /**
   * One-time x402 setup, step 1 of 2 (admin): whitelist `checker`
   * (default: Permit2) for `session`'s ERC-1271 verification — a relay
   * self-call to `setSignatureCheckerApproval(sessionKeyHash, checker,
   * true)`. Without it, `isValidSignature` answers the facilitator with a
   * failure and every payment settles as invalid. Once per session per
   * rail; costs the relay fee + gas. Requires `@altananetwork/sdk` >= 0.4.0.
   *
   * The result carries the approval's `blockNumber`, read through `client`
   * (default the network's public RPC): the block of its receipt, or the
   * block current before submitting if the receipt cannot be read. Nothing
   * is submitted when that first read fails. Store it with the session: it
   * is the `fromBlock` for the Permit2 cleanup when the session is revoked.
   */
  async approveX402SignatureChecker(session, opts) {
    this.#requireAdmin("approveSignatureChecker");
    let before;
    try {
      const reader = opts?.client ?? await this.#readClient();
      before = await reader.getBlockNumber();
    } catch (error) {
      throw new Error(
        `approveX402SignatureChecker: could not read the current block (${describeError(error)}); nothing was submitted. The block is the fromBlock for the revoke-time Permit2 cleanup; retry, or pass a client on a working RPC.`,
        { cause: error }
      );
    }
    const result = await this.#setSignatureChecker(
      "approveSignatureChecker",
      session,
      opts
    );
    const { blockNumber } = await this.#blockOf(result, opts?.client);
    return { ...result, blockNumber: blockNumber ?? before };
  }
  /**
   * Revoke a checker approved via {@link approveX402SignatureChecker}
   * (admin). Immediate kill switch for the session's x402 signing —
   * cheaper-grained than revoking the whole session.
   *
   * Allowances the session already signed into Permit2 survive the revoke
   * (SRC-1609); as in {@link revokeSession}, the revoke is followed by the
   * {@link AltanaRevokeOpts.permit2Reset} batch and any `permit2Cleanup`
   * lockdown. {@link listPermit2Allowances} and
   * {@link lockdownPermit2Allowances} do the cleanup separately.
   */
  async revokeX402SignatureChecker(session, opts) {
    const result = await this.#setSignatureChecker(
      "revokeSignatureChecker",
      session,
      opts
    );
    return this.#afterRevoke(
      "revokeX402SignatureChecker",
      result,
      session.publicKey,
      opts
    );
  }
  /**
   * Stored Permit2 (AllowanceTransfer) allowances this wallet granted since
   * `fromBlock` that are still non-zero, from Permit2's `Permit` and
   * `Approval` events. Includes allowances a session signed as a Permit2
   * signature checker, which outlive the checker, the session and its
   * expiry (SRC-1609), and any the admin set itself. Pure read; works in
   * both modes. Requires `@altananetwork/sdk` >= 0.4.0.
   */
  async listPermit2Allowances(opts) {
    const { module } = await this.#x402Sdk();
    const client = opts.client ?? await this.#readClient();
    return scanPermit2Allowances(
      client,
      toChecksumAddress2(module.PERMIT2_ADDRESS),
      this.#address,
      opts
    );
  }
  /**
   * Zero stored Permit2 allowances with Permit2's `lockdown` (admin), in one
   * atomic relay batch. `zeroOuterAllowance` also sets `approve(Permit2, 0)`
   * on every token in `pairs`. A locked-down allowance stays zero when the
   * outer Permit2 approval is raised again. Returns `null` without
   * submitting when `pairs` is empty.
   */
  async lockdownPermit2Allowances(pairs, opts) {
    this.#requireAdmin("lockdownPermit2Allowances");
    return this.#lockdown(
      pairs,
      opts?.zeroOuterAllowance ? pairs.map((p) => p.token) : []
    );
  }
  async #lockdown(pairs, zeroOuterFor, feeToken) {
    if (pairs.length === 0 && zeroOuterFor.length === 0) {
      return null;
    }
    const { module } = await this.#x402Sdk();
    const result = await this._relayExecute(
      permit2LockdownCalls(
        toChecksumAddress2(module.PERMIT2_ADDRESS),
        pairs,
        zeroOuterFor
      ),
      "lockdown Permit2 allowances",
      feeToken
    );
    if (result.status === "FAILED") {
      throw new Error(
        `Altana relay reported FAILED for lockdownPermit2Allowances (callsId ${result.callsId})`
      );
    }
    return result;
  }
  async setPermit2Allowance(token, amount, opts) {
    this.#requireAdmin("setPermit2Allowance");
    const cleanup = opts?.permit2Cleanup;
    if (cleanup !== void 0 && opts?.skipPermit2Cleanup) {
      throw new Error(
        "setPermit2Allowance: pass either permit2Cleanup or skipPermit2Cleanup, not both; nothing was submitted."
      );
    }
    if (cleanup !== void 0) {
      return this.#reapprovePermit2(token, amount, cleanup, opts?.feeToken);
    }
    if (amount > 0n && opts?.skipPermit2Cleanup !== true) {
      throw new Error(
        "setPermit2Allowance: a non-zero Permit2 approval re-arms every Permit2 allowance a session of this wallet signed earlier (SRC-1609). Pass permit2Cleanup: { client } (an RPC serving historical state, eth_getProof and logs) to lock them down in the same batch, or skipPermit2Cleanup: true if no session of this wallet was ever approved as a Permit2 signature checker. Nothing was submitted."
      );
    }
    const { client } = await this.#x402Sdk();
    const { wallet, signer } = await this.#adminWalletAndSigner();
    const result = await this.#enqueue(
      () => this.#withNonceRetry(
        "setPermit2Allowance",
        () => client.approveTokenForPermit2({
          wallet,
          signer,
          token,
          amount,
          ...opts?.feeToken ? { feeToken: opts.feeToken } : {}
        })
      )
    );
    if (result.status === "FAILED") {
      throw new Error(
        `Altana relay reported FAILED for setPermit2Allowance (callsId ${result.callsId})`
      );
    }
    return result;
  }
  /** `setPermit2Allowance` with `permit2Cleanup`: lockdown + approval, one batch. */
  async #reapprovePermit2(token, amount, cleanup, feeToken) {
    const { module } = await this.#x402Sdk();
    const permit2 = toChecksumAddress2(module.PERMIT2_ADDRESS);
    const client = cleanup.client ?? await this.#readClient();
    const fromBlock = await this.#reapproveFromBlock(client, cleanup.fromBlock);
    const scan = { ...cleanup, fromBlock, client };
    if (!await hasCheckerApproval(
      client,
      this.#address,
      void 0,
      permit2,
      scan
    )) {
      throw new Error(
        `setPermit2Allowance: the scan from block ${fromBlock} shows no Permit2 signature-checker approval for any session of this wallet, so finding no allowances would prove nothing: the RPC served no logs for the range, or no session was ever approved (then pass skipPermit2Cleanup: true). Nothing was submitted.`
      );
    }
    const plan = planPermit2Cleanup(
      await this.listPermit2Allowances({ ...scan, tokens: [token] }),
      cleanup
    );
    const result = await this._relayExecute(
      [
        ...permit2LockdownCalls(permit2, plan.lock, []),
        outerPermit2ApprovalCall(permit2, token, amount)
      ],
      "setPermit2Allowance",
      feeToken
    );
    if (result.status === "FAILED") {
      throw new Error(
        `Altana relay reported FAILED for setPermit2Allowance (callsId ${result.callsId})`
      );
    }
    return {
      ...result,
      permit2Cleanup: {
        allowances: plan.lock,
        kept: plan.kept,
        lockdown: result
      }
    };
  }
  /**
   * Where the re-arm scan starts: the wallet's first EIP-7702 delegation,
   * or `explicit` once it is proven to be no later than that.
   */
  async #reapproveFromBlock(client, explicit) {
    if (explicit === void 0) {
      try {
        return await findDelegationBlock(client, this.#address);
      } catch (error) {
        throw new Error(
          `setPermit2Allowance: could not find the wallet's first EIP-7702 delegation (${describeError(error)}); pass permit2Cleanup.client on an RPC that serves historical state and eth_getProof. Nothing was submitted.`,
          { cause: error }
        );
      }
    }
    if (explicit === 0n) {
      return explicit;
    }
    const before = explicit - 1n;
    let used;
    try {
      used = await usedAsAccountAt(client, this.#address, before);
    } catch (error) {
      throw new Error(
        `setPermit2Allowance: could not read the wallet's code and storage at block ${before} (${describeError(error)}), which proves that no session was approved as a Permit2 signature checker before fromBlock; pass permit2Cleanup.client on an RPC that serves historical state and eth_getProof. Nothing was submitted.`,
        { cause: error }
      );
    }
    if (used) {
      throw new Error(
        `setPermit2Allowance: the wallet already had code or storage at block ${before}, so a session approved as a Permit2 signature checker before fromBlock ${explicit} would be missed together with its allowances. Omit fromBlock to scan from the wallet's first EIP-7702 delegation. Nothing was submitted.`
      );
    }
    return explicit;
  }
  /**
   * Admin-only ERC-8183 setup: provision a bounded token allowance for the
   * Commerce contract before handing a session key to an agent.
   *
   * Session permissions never include ERC-20 `approve`: an allowance created
   * by a leaked session key would survive expiry/revocation and escape the
   * session spend cap. Keep `amount` no higher than the session's token cap,
   * and set it back to zero when the session is revoked.
   */
  async setErc8183Allowance(token, commerce, amount) {
    this.#requireAdmin("setErc8183Allowance");
    if (amount < 0n) {
      throw new Error(
        `setErc8183Allowance amount must be non-negative, got ${amount}`
      );
    }
    const checkedToken = toChecksumAddress2(token);
    const checkedCommerce = toChecksumAddress2(commerce);
    const result = await this._relayExecute(
      [
        {
          to: checkedToken,
          value: 0n,
          data: encodeFunctionData3({
            abi: erc20Abi,
            functionName: "approve",
            args: [checkedCommerce, amount]
          })
        }
      ],
      "set ERC-8183 allowance"
    );
    if (result.status === "FAILED") {
      throw new Error(
        `Altana relay reported FAILED for setErc8183Allowance (callsId ${result.callsId})`
      );
    }
    return result;
  }
  // ── Internal plumbing (shared by the executor; not public API) ─────────
  /**
   * Submit a batch of calls through the relay as ONE atomic intent, on the
   * provider's serial queue with nonce-race retry. Dispatches the admin or
   * session path by construction mode.
   *
   * @internal Used by {@link AltanaIntentExecutor}.
   */
  async _relayExecute(calls, label, feeToken) {
    const sdkClient = await this.#sdkClient();
    const fee = feeToken ? { feeToken } : {};
    if (this.#session) {
      const session = this.#session;
      return this.#enqueue(
        () => this.#withNonceRetry(
          label,
          () => sdkClient.execute({ session, calls, ...fee })
        )
      );
    }
    const { wallet, signer } = await this.#adminWalletAndSigner();
    return this.#enqueue(
      () => this.#withNonceRetry(
        label,
        () => sdkClient.execute({ wallet, signer, calls, ...fee })
      )
    );
  }
  /**
   * Resolve (and cache forever) the ERC-8183 kernel's payment token via
   * the execution context's PublicClient. The fund intent does not carry
   * the token address — it is immutable on the kernel, so one read per
   * kernel per provider suffices.
   *
   * @internal Used by {@link AltanaIntentExecutor}.
   */
  async _paymentTokenFor(client, commerce, abi) {
    const key = commerce.toLowerCase();
    let cached = this.#paymentTokens.get(key);
    if (!cached) {
      cached = client.readContract({ address: commerce, abi, functionName: "paymentToken" }).then(
        (token) => {
          if (typeof token !== "string" || !token.startsWith("0x")) {
            throw new Error(
              `paymentToken() on ${commerce} returned a non-address value: ${String(token)}`
            );
          }
          return token;
        },
        (error) => {
          this.#paymentTokens.delete(key);
          throw error;
        }
      );
      this.#paymentTokens.set(key, cached);
    }
    return cached;
  }
  /**
   * Sign one raw 402 `accepts[]` requirement with this provider's session
   * via the SDK's module-level `signX402Payment(session, requirement)` →
   * complete `X-PAYMENT` header value. Signing is local to the SDK (no
   * relay submission), so it bypasses the serial queue and nonce retry;
   * it is chain-independent (the requirement's `network` carries the
   * chain).
   *
   * @internal Used by {@link AltanaX402Payer}.
   */
  async _signX402Payment(requirement) {
    if (!this.#session) {
      throw new UnsupportedWalletOperation(X402_PAY, {
        reason: "x402 signing needs the session (session-mode provider)"
      });
    }
    const { module } = await this.#x402Sdk();
    const result = await module.signX402Payment(this.#session, requirement);
    if (typeof result?.header !== "string" || result.header.length === 0) {
      throw new Error(
        "Altana signX402Payment returned no X-PAYMENT header value; cannot pay"
      );
    }
    return result;
  }
  /**
   * The chain this provider pays x402 on (route-selection pin).
   *
   * @internal Used by {@link AltanaX402Payer}.
   */
  async _x402ChainId() {
    return this.#chainId();
  }
  async #chainId() {
    if (typeof this.#network !== "string") {
      return this.#network.chainId;
    }
    const sdk = await loadAltanaSdk();
    return this.#resolveNetwork(sdk).chainId;
  }
  /**
   * Post-revoke Permit2 work; the revoke itself already succeeded. Runs
   * the requested cleanup and, unless `permit2Reset: false`, resets the
   * outer Permit2 approvals, in one batch. Nothing to do without the SDK's
   * x402 surface, which a session needs to sign for Permit2 at all.
   */
  async #afterRevoke(label, revoked, sessionPublicKey, opts) {
    const cleanup = opts?.permit2Cleanup;
    const reset = opts?.permit2Reset !== false;
    if (cleanup === void 0 && !reset) {
      return revoked;
    }
    try {
      let permit2;
      try {
        const { module } = await this.#x402Sdk();
        permit2 = toChecksumAddress2(module.PERMIT2_ADDRESS);
      } catch (error) {
        if (cleanup === void 0) {
          return revoked;
        }
        throw error;
      }
      const client = cleanup?.client ?? opts?.client ?? await this.#readClient();
      let plan = { lock: [], kept: [] };
      if (cleanup !== void 0) {
        const approved = await hasCheckerApproval(
          client,
          this.#address,
          sessionKeyHash(sessionPublicKey),
          permit2,
          cleanup
        );
        if (!approved) {
          throw new Error(
            `the scan from block ${cleanup.fromBlock} shows no Permit2 signature-checker approval for this session, so finding no allowances would prove nothing: fromBlock is later than the approval (use the blockNumber approveX402SignatureChecker returned), the RPC served no logs for the range, or the session never approved Permit2`
          );
        }
        plan = planPermit2Cleanup(
          await this.listPermit2Allowances({ ...cleanup, client }),
          cleanup
        );
      }
      const keptTokens = new Set(
        plan.kept.map((a) => toChecksumAddress2(a.token))
      );
      const extraTokens = opts?.permit2Reset ? opts.permit2Reset.extraTokens ?? [] : [];
      const outer = reset ? await this.#outerPermit2Approved(client, permit2, [
        ...extraTokens,
        ...plan.lock.map((a) => a.token)
      ]) : { covered: [], approved: [] };
      const resetTokens = outer.approved.filter((t) => !keptTokens.has(t));
      const batch = await this.#lockdown(
        plan.lock,
        resetTokens,
        opts?.feeToken
      );
      return {
        ...revoked,
        ...cleanup === void 0 ? {} : {
          permit2Cleanup: {
            allowances: plan.lock,
            kept: plan.kept,
            lockdown: batch
          }
        },
        ...reset ? {
          permit2Reset: {
            tokens: resetTokens,
            covered: outer.covered,
            batch
          }
        } : {}
      };
    } catch (error) {
      throw new Error(
        `${label} succeeded (callsId ${revoked.callsId}), but the Permit2 cleanup failed: ${describeError(error)}. Allowances the session signed may still be live; set the tokens' outer approval to 0 with setPermit2Allowance(token, 0n), or run listPermit2Allowances and lockdownPermit2Allowances.`,
        { cause: error }
      );
    }
  }
  /**
   * Read the outer Permit2 approval of this chain's catalog tokens plus
   * `extra`: the tokens read (`covered`) and those with a non-zero one.
   */
  async #outerPermit2Approved(client, permit2, extra) {
    let catalog = [];
    try {
      catalog = listAssets(await this.#chainId()).map((a) => a.address);
    } catch {
    }
    const tokens = [
      ...new Set([...catalog, ...extra].map((t) => toChecksumAddress2(t)))
    ];
    const approvals = await Promise.all(
      tokens.map(
        (token) => client.readContract({
          address: token,
          abi: erc20Abi,
          functionName: "allowance",
          args: [this.#address, permit2]
        })
      )
    );
    return {
      covered: tokens,
      approved: tokens.filter((_, i) => (approvals[i] ?? 0n) > 0n)
    };
  }
  /** The batch revoking a passkey session key (see `./passkey.js`). */
  async #passkeyRevokeCalls(publicKey, client) {
    if (!P256_PUBLIC_KEY.test(publicKey)) {
      throw new Error(
        `revokeSession: a passkey session key must be the 64-byte P256 x || y public key; got ${publicKey.length / 2 - 1} bytes. Nothing was submitted.`
      );
    }
    const network = this.#resolveNetwork(await loadAltanaSdk());
    let registered;
    try {
      const reader = client ?? await this.#readClient();
      registered = await reader.readContract({
        address: network.keyStore,
        abi: PASSKEY_REVOKE_ABI,
        functionName: "isValidKey",
        args: [this.#address, keyStoreKeyId(publicKey)]
      });
    } catch (error) {
      throw new Error(
        `revokeSession: could not read whether the passkey session is registered in the KeyStore (${describeError(error)}); nothing was submitted. Retry, or pass a client on a working RPC.`,
        { cause: error }
      );
    }
    return passkeyRevokeCalls(
      this.#address,
      network.keyStore,
      publicKey,
      registered
    );
  }
  /** Block of a relay result's transaction; the relay reports only its hash. */
  async #blockOf(result, client) {
    if (result.transactionHash === void 0) {
      return {};
    }
    try {
      const reader = client ?? await this.#readClient();
      const receipt = await reader.getTransactionReceipt({
        hash: result.transactionHash
      });
      return { blockNumber: receipt.blockNumber };
    } catch {
      return {};
    }
  }
  /** Read client on the network's public RPC (Permit2 scans). */
  async #readClient() {
    const network = this.#resolveNetwork(await loadAltanaSdk());
    return createPublicClient({
      chain: network.chain,
      transport: http(network.publicRpcUrl)
    });
  }
  /** Shared body of approve/revokeX402SignatureChecker (admin, queued). */
  async #setSignatureChecker(method, session, opts) {
    this.#requireAdmin(method);
    const { client, module } = await this.#x402Sdk();
    const { wallet, signer } = await this.#adminWalletAndSigner();
    const result = await this.#enqueue(
      () => this.#withNonceRetry(
        method,
        () => client[method]({
          wallet,
          signer,
          session,
          checker: opts?.checker ?? module.PERMIT2_ADDRESS,
          ...opts?.feeToken ? { feeToken: opts.feeToken } : {}
        })
      )
    );
    if (result.status === "FAILED") {
      throw new Error(
        `Altana relay reported FAILED for ${method} (callsId ${result.callsId})`
      );
    }
    return result;
  }
  /**
   * The SDK module + client, gated on the x402 surface shipped in
   * `@altananetwork/sdk` 0.4.0 (`signX402Payment` is module-level; the
   * checker methods live on the client). Duck-checked at first x402 use
   * so a 0.3.3 install keeps every non-x402 path working and fails here
   * with the exact upgrade to run.
   */
  async #x402Sdk() {
    const sdk = await loadAltanaSdk();
    const client = await this.#sdkClient();
    const missing = [
      typeof sdk.signX402Payment === "function" ? null : "signX402Payment",
      typeof client.signOrderTypedData === "function" ? null : "signOrderTypedData",
      typeof client.approveSignatureChecker === "function" ? null : "approveSignatureChecker",
      typeof sdk.PERMIT2_ADDRESS === "string" ? null : "PERMIT2_ADDRESS"
    ].filter(Boolean);
    if (missing.length > 0) {
      throw new Error(
        `Altana x402 support requires '@altananetwork/sdk' >= 0.4.0 (the installed version lacks ${missing.join(", ")}). Upgrade with: pnpm add @altananetwork/sdk@latest`
      );
    }
    return {
      client,
      module: sdk
    };
  }
  /**
   * The SDK module + client, gated on the 0.5.0 surface (`BNB_TESTNET`,
   * `registerSessionKey`, ERC-20/BEP-677 `balances`). Same duck-check
   * pattern as {@link #x402Sdk}: pre-0.5.0 installs keep every older path
   * working and fail here with the exact upgrade to run.
   */
  async #v050Sdk(feature) {
    const sdk = await loadAltanaSdk();
    const client = await this.#sdkClient();
    const missing = [
      typeof client.registerSessionKey === "function" ? null : "registerSessionKey",
      typeof client.balances === "function" ? null : "balances",
      sdk.BNB_TESTNET ? null : "BNB_TESTNET"
    ].filter(Boolean);
    if (missing.length > 0) {
      throw new Error(
        `Altana ${feature} requires '@altananetwork/sdk' >= 0.5.0 (the installed version lacks ${missing.join(", ")}). Upgrade with: pnpm add @altananetwork/sdk@latest`
      );
    }
    return {
      client,
      module: sdk
    };
  }
  #requireAdmin(operation) {
    if (this.#session) {
      throw new Error(
        `${operation} requires an admin-mode AltanaWalletProvider (constructed with privateKey or signer); a session-mode provider can only execute within its grant. Run ${operation} wherever the admin key lives.`
      );
    }
  }
  /** Resolve a network preset to the SDK's own config; pass customs through. */
  #resolveNetwork(sdk) {
    if (typeof this.#network !== "string") {
      return this.#network;
    }
    if (this.#network === "bnb-mainnet") {
      return sdk.BNB;
    }
    const testnet = sdk.BNB_TESTNET;
    if (!testnet) {
      throw new Error(
        "The 'bnb-testnet' network preset requires '@altananetwork/sdk' >= 0.5.0 (the installed version has no BNB_TESTNET export). Upgrade with: pnpm add @altananetwork/sdk@latest"
      );
    }
    return testnet;
  }
  async #sdkClient() {
    if (!this.#sdkClientPromise) {
      const promise = (async () => {
        const sdk = await loadAltanaSdk();
        return sdk.createClient({ chains: [this.#resolveNetwork(sdk)] });
      })();
      this.#sdkClientPromise = promise;
      promise.catch(() => {
        if (this.#sdkClientPromise === promise) {
          this.#sdkClientPromise = null;
        }
      });
    }
    return this.#sdkClientPromise;
  }
  /**
   * Admin wallet handle + signer, created exactly once per provider
   * (`createWallet` registers the account with the relay; it is
   * counterfactual and idempotent, but there is no reason to repeat it).
   */
  async #adminWalletAndSigner() {
    if (!this.#adminPromise) {
      const promise = (async () => {
        const sdk = await loadAltanaSdk();
        const signer = this.#adminSigner ?? sdk.signerFromPrivateKey(this.#privateKey);
        const sdkClient = await this.#sdkClient();
        const created = await sdkClient.createWallet({ signer });
        if (created.address.toLowerCase() !== this.#address.toLowerCase()) {
          throw new WalletIdentityMismatch({
            expected: this.#address,
            actual: created.address
          });
        }
        return { wallet: { address: created.address }, signer };
      })();
      this.#adminPromise = promise;
      promise.catch(() => {
        if (this.#adminPromise === promise) {
          this.#adminPromise = null;
        }
      });
    }
    return this.#adminPromise;
  }
  /** Chain `task` onto the serial queue; a failed task never poisons it. */
  #enqueue(task) {
    const result = this.#queueTail.then(() => task());
    this.#queueTail = result.then(
      () => void 0,
      () => void 0
    );
    return result;
  }
  /** Retry `fn` on relay nonce races (see the queue comment); rethrow the rest. */
  async #withNonceRetry(label, fn) {
    for (let attempt = 1; ; attempt++) {
      try {
        return await fn();
      } catch (error) {
        const message = describeError(error);
        if (attempt >= this.#nonceRetryTries || !NONCE_ERROR_PATTERN.test(message)) {
          throw error;
        }
        console.warn(
          `[AltanaWalletProvider] ${label}: relay nonce race (attempt ${attempt}/${this.#nonceRetryTries}), retrying in ${(this.#nonceRetryDelayMs / 1e3).toFixed(1)}s`
        );
        await sleep(this.#nonceRetryDelayMs);
      }
    }
  }
};
var AltanaIntentExecutor = class {
  #provider;
  #context;
  constructor(provider, context) {
    this.#provider = provider;
    this.#context = context;
  }
  async execute(intent) {
    const call = intent.call;
    if (!call) {
      const label2 = intent.name ?? intent.description ?? "None";
      throw new Error(
        `AltanaIntentExecutor requires Intent.call (a pre-encoded contract call); got None for intent '${label2}'`
      );
    }
    const label = intent.description ?? intent.name ?? "transaction";
    const calls = [
      {
        to: call.address,
        value: intent.value ?? 0n,
        data: encodeFunctionData3({
          abi: call.abi,
          functionName: call.functionName,
          args: call.args
        })
      }
    ];
    if (intent.name === ERC8183_FUND) {
      const jobId = call.args[0];
      const amount = call.args[1];
      if (intent.kwargs?.jobId !== void 0 && intent.kwargs.jobId !== jobId) {
        throw new Error(
          "erc8183.fund kwargs.jobId must exactly match call.args[0]"
        );
      }
      if (intent.kwargs?.expectedBudget !== void 0 && intent.kwargs.expectedBudget !== amount) {
        throw new Error(
          "erc8183.fund kwargs.expectedBudget must exactly match call.args[1]"
        );
      }
      if (typeof amount !== "bigint") {
        throw new Error(
          "erc8183.fund call.args[1] must be a bigint amount; cannot verify the bounded Commerce allowance"
        );
      }
      if (typeof jobId !== "bigint") {
        throw new Error(
          "erc8183.fund call.args[0] must be a bigint jobId; cannot resolve the authoritative job payment token"
        );
      }
      const token = await this.#context.client.readContract({
        address: call.address,
        abi: call.abi,
        functionName: "jobPaymentToken",
        args: [jobId]
      });
      if (typeof token !== "string") {
        throw new Error(
          `erc8183.fund jobPaymentToken(${jobId}) returned a non-address value`
        );
      }
      const checkedToken = toChecksumAddress2(token);
      const allowance = await this.#context.client.readContract({
        address: checkedToken,
        abi: erc20Abi,
        functionName: "allowance",
        args: [this.#provider.address, call.address]
      });
      if (allowance < amount) {
        throw new Error(
          `erc8183.fund needs ${amount} token units but Commerce allowance is ${allowance}; provision a bounded allowance from an admin provider with setErc8183Allowance() before handing the session to the agent`
        );
      }
    }
    const result = await this.#provider._relayExecute(calls, label);
    if (result.status === "FAILED") {
      throw new Error(
        `Altana relay reported FAILED for ${label} (callsId ${result.callsId})`
      );
    }
    if (!result.transactionHash) {
      throw new Error(
        `Altana relay returned status ${result.status} without a transactionHash for ${label} (callsId ${result.callsId}); cannot confirm on-chain inclusion`
      );
    }
    const timeoutSeconds = this.#context.receiptTimeout ?? getDefaultReceiptTimeout();
    const txResult = await waitForReceiptAndInterpret(
      this.#context.client,
      result.transactionHash,
      timeoutSeconds,
      { requireTransactionSeen: true }
    );
    return { ...txResult, callsId: result.callsId };
  }
};

// src/wallets/twak/custody.ts
import {
  chmodSync,
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  writeSync
} from "fs";
import { join } from "path";
function materializeTwakHome(opts) {
  const twakDir = join(opts.home, ".twak");
  mkdirSync(twakDir, { recursive: true });
  chmodSync(twakDir, 448);
  writeSecret(join(twakDir, "wallet.json"), opts.walletJson);
  if (opts.credentialsJson !== void 0) {
    writeSecret(join(twakDir, "credentials.json"), opts.credentialsJson);
  }
  return opts.home;
}
function writeSecret(path, content) {
  if (existsSync(path)) {
    return;
  }
  const fd = openSync(path, "wx", 384);
  try {
    chmodSync(path, 384);
    writeSync(fd, content);
  } finally {
    closeSync(fd);
  }
}

export {
  DEFAULT_NATIVE_GAS_ALLOWANCE_WEI,
  DEFAULT_AGENT_AUTHORIZATION_ROLES,
  AgentAuthorizationPolicy,
  defaultAgentPermissions,
  DEFAULT_PERMIT2_LOG_CHUNK,
  findDelegationBlock,
  ALTANA_SDK_PACKAGE,
  ALTANA_SDK_TESTED_VERSION,
  setAltanaSdkImporter,
  ALTANA_SESSION_VERSION,
  serializeSession,
  deserializeSession,
  X_PAYMENT_HEADER,
  X_PAYMENT_RESPONSE_HEADER,
  chainIdFromX402Network,
  AltanaX402Payer,
  ALTANA_NONCE_RETRY_TRIES,
  ALTANA_NONCE_RETRY_DELAY_MS,
  AltanaWalletProvider,
  AltanaIntentExecutor,
  materializeTwakHome
};
