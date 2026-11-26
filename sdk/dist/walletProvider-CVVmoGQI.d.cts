import { PublicClient, Abi, TransactionReceipt, TransactionRequestLegacy, TypedDataDomain } from 'viem';
import { A as AssetId, e as B402TransferMethod, B as B402Kind } from './assets-CnGv4FU7.cjs';

/**
 * MegaFuel paymaster client for ERC-4337 gas sponsorship.
 *
 * Talks JSON-RPC 2.0 to a paymaster service (e.g. BSC MegaFuel) over
 * `fetch`, mirroring `python/bnbagent/core/paymaster.py`; see that module
 * and its tests (`python/tests/test_paymaster.py`) for the authoritative
 * semantics this file ports.
 */
/** Shape of the transaction fields `isSponsorable` inspects. */
interface SponsorableTx {
    to?: string;
    from?: string;
    value?: bigint | number | string | Uint8Array;
    data?: string | Uint8Array;
    gas?: bigint | number | string | Uint8Array;
}
/**
 * Client for a MegaFuel-style paymaster JSON-RPC service.
 *
 * Handles communication with paymaster services to sponsor gas fees for
 * transactions (ERC-4337 account abstraction).
 */
declare class Paymaster {
    /**
     * The paymaster endpoint. Public (mirrors Python's `paymaster_url`):
     * self-broadcasting wallets forward it to their own broadcast machinery
     * (e.g. twak's `--paymaster-url`) instead of sending through this client.
     */
    readonly paymasterUrl: string;
    private readonly debug;
    /**
     * @param paymasterUrl - URL of the paymaster service.
     * @param debug - Enable verbose debug logging (default: false).
     */
    constructor(paymasterUrl: string, debug?: boolean);
    /**
     * POST a JSON-RPC 2.0 request to the paymaster service.
     *
     * Throws on a non-2xx HTTP response, on a network/transport error (the
     * underlying `fetch` rejection propagates unchanged), and when the
     * response body carries a JSON-RPC `error` object.
     */
    private makeRpcRequest;
    /**
     * Get the transaction count (nonce) for an address.
     *
     * @param address - Ethereum address (0x prefix optional; checksummed
     * before sending).
     * @param block - Block number or tag (default: "latest").
     */
    ethGetTransactionCount(address: string, block?: string): Promise<number>;
    /**
     * Send a signed raw transaction to the paymaster service.
     *
     * @param signedTransaction - Signed transaction hex string (0x prefix
     * optional).
     * @param txOptions - Extra values forwarded as HTTP headers on the
     * request (e.g. a sponsorship API key).
     * @returns The transaction hash.
     */
    ethSendRawTransaction(signedTransaction: string, txOptions?: Record<string, string>): Promise<string>;
    /**
     * Check whether a transaction is sponsorable by the paymaster.
     *
     * Unlike the other RPC methods, a missing `result` field is not an
     * error here — it is logged and treated as "not sponsorable" (`false`).
     * A JSON-RPC `error` object still throws (via `makeRpcRequest`).
     */
    isSponsorable(tx: SponsorableTx): Promise<boolean>;
}

/**
 * Intent — the SDK's high-level execution seam.
 *
 * An {@link Intent} describes a single high-level on-chain operation
 * (register an agent, set metadata, fund a job, ...). It is deliberately
 * *dual-representation* so that different execution backends can consume
 * whichever form they understand:
 *
 * - **Semantic form** (`name` + `kwargs`): the operation expressed as a
 *   namespaced identifier and its high-level arguments, e.g.
 *   `"erc8004.register"` with `{ agentUri: ..., metadata: [...] }`.
 *   Consumed by backends that rebuild the call themselves — for example a
 *   CLI- or REST-backed wallet that owns build + sign + broadcast and only
 *   speaks high-level commands.
 * - **Mechanical form** (`call`): a pre-encoded contract call ready to be
 *   built, signed and broadcast. Consumed by the local signing executor,
 *   which stays protocol-agnostic — it never needs to know what `name`
 *   means.
 *
 * The call site (a contract client that already holds the ABI) produces both
 * forms cheaply, so the asymmetry between backends is absorbed there rather
 * than leaking protocol knowledge into any executor.
 *
 * Port of `python/bnbagent/wallets/intents.py`.
 */

declare const ERC8004_REGISTER = "erc8004.register";
declare const ERC8004_SET_METADATA = "erc8004.set_metadata";
declare const ERC8004_SET_AGENT_URI = "erc8004.set_agent_uri";
declare const ERC8183_CREATE_JOB = "erc8183.create_job";
declare const ERC8183_CREATE_JOB_WITH_TOKEN = "erc8183.create_job_with_token";
declare const ERC8183_SET_PROVIDER = "erc8183.set_provider";
declare const ERC8183_SET_BUDGET = "erc8183.set_budget";
declare const ERC8183_FUND = "erc8183.fund";
declare const ERC8183_SUBMIT = "erc8183.submit";
declare const ERC8183_COMPLETE = "erc8183.complete";
declare const ERC8183_REJECT = "erc8183.reject";
declare const ERC8183_CLAIM_REFUND = "erc8183.claim_refund";
declare const ERC8183_REGISTER_JOB = "erc8183.register_job";
declare const ERC8183_SETTLE = "erc8183.settle";
declare const ERC8183_MARK_EXPIRED = "erc8183.mark_expired";
declare const ERC8183_DISPUTE = "erc8183.dispute";
declare const ERC8183_VOTE_REJECT = "erc8183.vote_reject";
/**
 * A pre-encoded contract call — the mechanical form an {@link Intent} can
 * carry. Consumed by the local build/sign/broadcast executor, which stays
 * protocol-agnostic.
 */
interface ContractCall {
    address: `0x${string}`;
    abi: Abi;
    functionName: string;
    args: readonly unknown[];
}
/**
 * A single high-level on-chain operation.
 *
 * - `name` / `kwargs`: namespaced operation identifier and its high-level
 *   arguments. Used by semantic executors; ignored by the local executor.
 * - `call`: the mechanical form. Used by the local build/sign/broadcast
 *   executor; ignored by semantic executors.
 * - `value`: native-token value (wei) to send with the call.
 * - `gas`: optional explicit gas limit. `null`/absent means the executor
 *   estimates it.
 * - `description`: human-readable label used in logs.
 */
interface Intent {
    name?: string;
    kwargs?: Record<string, unknown>;
    call?: ContractCall | null;
    value?: bigint;
    gas?: bigint | null;
    description?: string;
}
/**
 * Runtime context a wallet needs to build its executor.
 *
 * A pure-signing wallet has no chain connection of its own, so to broadcast
 * it must be handed one. This carries that connection (and an optional
 * paymaster) to {@link WalletProvider.makeExecutor}. A self-broadcasting
 * wallet may still use the public client to reconcile its backend's result.
 */
interface ExecutionContext {
    client: PublicClient;
    paymaster?: Paymaster | null;
    receiptTimeout?: number | null;
    /**
     * Seconds a relay-returned hash may stay unseen before the sponsored wait
     * aborts as unverified (and the self-pay fallback engages). Absent uses the
     * SDK default. Self-broadcasting wallets ignore it.
     */
    relayUnseenTimeout?: number | null;
    /**
     * Extra RPC endpoints used to double-check an unseen relay hash before the
     * self-pay fallback fires. Absent uses `BNBAGENT_FALLBACK_RPC_URLS`, then a
     * built-in per-chain table. Self-broadcasting wallets ignore it.
     */
    fallbackRpcUrls?: string[] | null;
}
/**
 * Canonical result of executing an {@link Intent}.
 *
 * `receipt` may be `null` for backends that do not surface a full receipt.
 * Implementations may add operation-specific fields (e.g. `agentId`).
 */
interface TxResult {
    transactionHash: `0x${string}`;
    status: number;
    receipt: TransactionReceipt | null;
    [k: string]: unknown;
}
/**
 * Executes an {@link Intent} end-to-end.
 *
 * This is the SDK's primary execution seam. The local signing path
 * (build + sign via a {@link WalletProvider} + broadcast) and any
 * self-broadcasting backend (custodial / CLI-backed wallet, account
 * abstraction bundler, ...) are peer implementations of this interface,
 * selected at construction time by the caller.
 */
interface IntentExecutor {
    execute(intent: Intent): Promise<TxResult>;
}

/** Strict B402 expected-asset resolution and wallet-route capabilities. */

interface ExpectedB402Asset {
    readonly network: string;
    readonly chainId: number;
    readonly assetId: AssetId;
    readonly symbol: string;
    readonly address: `0x${string}`;
    readonly decimals: number;
    readonly b402Methods: readonly B402TransferMethod[];
    readonly b402Kinds: readonly B402Kind[];
    readonly eip3009Domain: Readonly<{
        name: string;
        version: string;
    }> | null;
    readonly isDefault: boolean;
}
interface B402WalletRoute {
    readonly walletKind: string;
    readonly expectedAsset: ExpectedB402Asset;
    readonly transferMethod: B402TransferMethod;
    readonly delegated: boolean;
}
/**
 * The minimal capability contract for a delegated exact payer. A wallet kind
 * is not enough evidence that a particular transfer rail is usable: the
 * concrete payer must expose an atomic exact-request operation and advertise
 * the requested method itself.
 */
interface DelegatedX402ExactPayerCapability {
    readonly exactTransferMethods?: readonly B402TransferMethod[];
    readonly requestExact?: unknown;
}
/**
 * A caller-selected EIP-3009 route resolved from the SDK's immutable asset
 * catalog. It is the trust anchor for local x402 signing: the challenge may
 * supply typed-data, but it may not select a token or EIP-712 domain.
 */
interface ExpectedEip3009Route {
    readonly network: `eip155:${number}`;
    readonly chainId: number;
    readonly assetId: AssetId;
    readonly address: `0x${string}`;
    readonly transferMethod: "eip3009";
    readonly name: string;
    readonly version: string;
}
/** Resolve a canonical AssetId or an already-checksummed address. */
declare function resolveB402Asset(network: string | number, asset: AssetId | string): ExpectedB402Asset;
/** Resolve one active catalog asset into its exact EIP-3009 signing route. */
declare function resolveExpectedEip3009Route(network: string | number, asset: AssetId | string): ExpectedEip3009Route;
/**
 * Re-resolve a public route and require an exact catalog-canonical match.
 * Structural typing cannot prove provenance, so an exact clone of resolver
 * output is accepted; stale, placeholder, and field-drifted routes are not.
 */
declare function requireExpectedEip3009Route(route: ExpectedEip3009Route): ExpectedEip3009Route;
/**
 * Validate a wallet route for the exact expected asset, or throw typed unsupported.
 *
 * Reference gate only: Studio's buyer routes on wallet capabilities
 * (`sign.typed_data` / `x402.pay` plus `requestExact`), not this helper.
 * Keep the two in sync when adding wallet kinds. `walletKind` accepts both
 * the studio config string `"evm-local"` and provider `kind` `"evm"`.
 */
declare function requireB402WalletRoute(walletKind: string, expectedAsset: ExpectedB402Asset, transferMethod: string, delegatedPayer?: DelegatedX402ExactPayerCapability): B402WalletRoute;

/**
 * X402Payer — the delegated-payment seam.
 *
 * Where `X402Signer` exposes the *signing primitive* ("sign these bytes"),
 * `X402Payer` is the seam one level up: "handle this payment". Wallets
 * whose payment machinery lives outside the SDK (an external CLI, a
 * custodial API) plug in here as a whole, instead of pretending to be byte
 * signers.
 *
 * Port of `python/bnbagent/x402/payer.py`. TWAK integration itself
 * (`python/bnbagent/x402/twak.py`) is out of scope for this port — only the
 * data types and the CLI-shaped parse helpers are ported here.
 */

/**
 * One payable route from a 402 challenge (a quote `accepts` entry).
 *
 * Field-verified against `twak x402 quote --json` output: the CLI
 * pre-filters routes its client cannot pay, so every option here is
 * nominally payable by the backing wallet.
 */
interface X402PaymentOption {
    /** CAIP-2 network identifier, e.g. `"eip155:56"`. */
    network: string;
    /** x402 scheme, e.g. `"exact"`. */
    scheme: string;
    /**
     * Token contract address. For EIP-3009 routes this address is also the
     * EIP-712 domain `verifyingContract`.
     */
    asset: string;
    tokenName?: string;
    /** Price in atomic token units (parsed from the CLI's decimal string). */
    amount: bigint;
    payTo: string;
    /** e.g. `"eip3009"` or `"permit2"`. */
    transferMethod?: string;
    /** The challenge's claimed payment-validity window, in seconds. */
    maxTimeoutSeconds: number | null;
    preferred: boolean;
    requiresApproval: boolean;
    description?: string;
}
/**
 * Map a camelCase CLI `accepts` entry; missing optionals → undefined/false.
 *
 * `network`, `asset`, `amount`, and `payTo` are required (mirrors Python's
 * `entry["..."]` KeyError behavior) — a missing value throws immediately
 * rather than silently coercing to the string `"undefined"`.
 */
declare function paymentOptionFromCli(entry: Record<string, unknown>): X402PaymentOption;
/** Resolve the option's exact `network + asset` through the catalog. */
declare function expectedAssetFromPaymentOption(option: X402PaymentOption): ExpectedB402Asset;
/**
 * A parsed 402 challenge: the resource plus its payable routes.
 *
 * `accepts` may be empty — the quoting client filters out routes on chains
 * it cannot pay.
 */
interface X402Quote {
    url: string;
    description?: string;
    mimeType?: string;
    accepts: readonly X402PaymentOption[];
    summary?: string;
    /** The raw parsed CLI/HTTP quote JSON, for fields not modeled here. */
    raw: Record<string, unknown>;
}
declare function quoteFromCli(data: Record<string, unknown>): X402Quote;
/**
 * Outcome of a delegated x402 payment.
 *
 * `response` is the paid endpoint's response body **verbatim**. The
 * payment metadata fields are optional by design — delegated payers fill
 * `amount`/`asset`/`network`/`payTo` from the **quoted** option they paid
 * against, not from settlement. `transaction` is best-effort.
 */
interface X402PaymentResult {
    success: boolean;
    /** The endpoint's response body, verbatim. */
    response: unknown;
    amount?: bigint;
    asset?: string;
    network?: string;
    payTo?: string;
    transaction?: string;
}
type X402TransferMethod = "eip3009" | "permit2-exact";
type X402ResourceValue = null | boolean | number | string | readonly X402ResourceValue[] | {
    readonly [key: string]: X402ResourceValue;
};
/** Complete resource object copied from the caller-verified challenge. */
interface ExpectedX402Resource {
    readonly url: string;
    readonly description?: string;
    readonly mimeType?: string;
    readonly [key: string]: X402ResourceValue | undefined;
}
interface ExpectedX402RouteBase {
    readonly x402Version: 2;
    readonly scheme: "exact";
    readonly network: `eip155:${number}`;
    readonly asset: string;
    readonly amount: bigint;
    readonly payTo: string;
    readonly maxTimeoutSeconds: number;
    /** Every JSON field is bound; key order is ignored during comparison. */
    readonly resource: ExpectedX402Resource;
}
type ExpectedX402Route = (ExpectedX402RouteBase & {
    readonly transferMethod: "eip3009";
    /** Trusted EIP-3009 domain identity, never inferred from a challenge. */
    readonly name: string;
    readonly version: string;
}) | (ExpectedX402RouteBase & {
    readonly transferMethod: "permit2-exact";
    readonly name: string;
    readonly version: string;
    /** Expected B402 proxy from the caller's trusted capability snapshot. */
    readonly spenderAddress: string;
    /** Explicit trust root; the challenge cannot add to this list. */
    readonly trustedSpenders: readonly string[];
});
interface X402ExactNoPaymentResult {
    readonly paid: false;
    readonly cacheHit: true;
    /** The unchallenged successful endpoint response body, verbatim. */
    readonly response: unknown;
}
interface X402ExactPaidResultBase extends X402PaymentResult {
    readonly paid: true;
    readonly success: true;
    readonly amount: bigint;
    readonly asset: string;
    readonly network: `eip155:${number}`;
    readonly payTo: string;
}
interface X402ExactEip3009PaymentResult extends X402ExactPaidResultBase {
    readonly transferMethod: "eip3009";
    readonly spenderAddress?: never;
}
interface X402ExactPermit2PaymentResult extends X402ExactPaidResultBase {
    readonly transferMethod: "permit2-exact";
    readonly spenderAddress: string;
}
type X402ExactPaymentResult = X402ExactNoPaymentResult | X402ExactEip3009PaymentResult | X402ExactPermit2PaymentResult;
interface X402ExactRequestOptions {
    readonly expectedRoute: ExpectedX402Route;
    readonly maxPayment: bigint;
    readonly method?: string;
    readonly body?: string;
}
/**
 * Structural contract for delegated x402 payment backends.
 *
 * Two methods, aligned with both the CLI verbs and x402 semantics —
 * deliberately not `pay()`: a cache hit on `request` may not pay at all.
 * Implementations may accept extra options.
 */
interface X402Payer {
    /** Methods this implementation can bind atomically in `requestExact`. */
    readonly exactTransferMethods?: readonly X402TransferMethod[];
    /** Fetch the 402 challenge for `url` without paying. */
    quote(url: string, opts?: {
        method?: string;
        body?: string;
    }): Promise<X402Quote>;
    /**
     * Fetch `url`, completing an x402 payment up to `maxPayment` atomic units
     * if challenged.
     */
    request(url: string, opts: {
        maxPayment: bigint;
        method?: string;
        body?: string;
    }): Promise<X402PaymentResult>;
    /**
     * Fetch, validate, sign, and retry one challenge without re-fetching or
     * selecting a route outside the caller-supplied exact binding.
     */
    requestExact?(url: string, opts: X402ExactRequestOptions): Promise<X402ExactPaymentResult>;
}

/**
 * Wallet Provider abstract base class.
 *
 * Defines the interface that all wallet providers must implement, allowing
 * for easy swapping between different wallet implementations (EVM, MPC,
 * TWAK, ...).
 *
 * Port of `python/bnbagent/wallets/wallet_provider.py`.
 */

/**
 * Input to {@link WalletProvider.signTransaction}.
 *
 * `chainId` is REQUIRED and load-bearing: EIP-155 replay protection depends
 * on it being folded into the signature. viem's `TransactionRequestLegacy`
 * types `chainId` as optional, so this intersection makes the requirement
 * explicit at the interface — an implementer cannot silently omit it and
 * produce a pre-EIP-155 replayable signature.
 */
type SignableTransaction = TransactionRequestLegacy & {
    chainId: number;
};
/**
 * Result of {@link WalletProvider.signTransaction}.
 *
 * For legacy transactions, `v` is the EIP-155 value. For typed transactions,
 * it is the wire-format y-parity bit (`0n` or `1n`).
 */
interface SignedTx {
    rawTransaction: `0x${string}`;
    hash: `0x${string}`;
    r: `0x${string}`;
    s: `0x${string}`;
    v: bigint;
}
/**
 * Result of {@link WalletProvider.signMessage} / {@link WalletProvider.signTypedData}.
 *
 * `messageHash` is the digest that was actually signed — the EIP-191
 * personal-sign digest for `signMessage`, the EIP-712 typed-data digest for
 * `signTypedData`. The two are not interchangeable.
 */
interface SignatureResult {
    messageHash: `0x${string}`;
    r: `0x${string}`;
    s: `0x${string}`;
    v: bigint;
    signature: `0x${string}`;
}
/** Uniform, non-sensitive summary returned by {@link WalletProvider.describe}. */
interface WalletDescription {
    kind: string;
    address: string | null;
    keyLocation: string | null;
    exists: boolean;
    capabilities: string[];
}
/**
 * Abstract base class for wallet providers.
 *
 * This interface defines the contract that all wallet providers must
 * implement, allowing for easy swapping between different wallet
 * implementations (EVM, MPC, TWAK, ...).
 */
declare abstract class WalletProvider {
    /**
     * Stable, lowercase identifier for this provider kind (`"evm"`, `"twak"`,
     * `"mpc"`, ...). Used by the wallet factory to select an implementation
     * and by {@link describe} for uniform introspection. Concrete providers
     * override it; third-party subclasses keep the default.
     *
     * Studio config uses `"evm-local"` for {@link EVMWalletProvider}
     * (`kind === "evm"`). Route gates that accept a kind string must treat
     * those two as the same local keystore wallet.
     */
    static readonly kind: string;
    /**
     * Whether this wallet owns the ERC-8183 funding allowance lifecycle.
     * `false` for pure signers — the SDK manages the allowance and sends a
     * separate `approve` before `fund`. A self-broadcasting backend sets this
     * to `true` so the SDK skips its own allowance top-up; the backend may
     * bundle approval or require a trusted admin to pre-provision it.
     */
    readonly fundBundlesApproval: boolean;
    /**
     * Non-`sign.*` capabilities this provider declares (execution- and
     * service-side bits like `calls.arbitrary` or `broadcast.self`). Concrete
     * providers set this; `sign.*` values are never listed here — they are
     * auto-derived by {@link capabilities}.
     */
    protected readonly extraCapabilities: ReadonlySet<string>;
    /** Instance accessor mirroring the constructor's static `kind`. */
    get kind(): string;
    /** The wallet's on-chain address. */
    abstract get address(): `0x${string}`;
    /**
     * Human-readable description of *where this wallet's key lives*.
     *
     * There is no single shared key store across providers — each owns its
     * own custody (the SDK keystore directory, an external CLI's keychain, a
     * remote MPC enclave, ...). This property gives a uniform way to answer
     * "where is my key?" without unifying the underlying storage. Returns
     * `null` when the location is unknown or not applicable.
     */
    get keyLocation(): string | null;
    /**
     * Whether durable key material already backs this provider.
     *
     * Defaults to `true` (a constructed provider is assumed usable).
     * Providers with an on-disk or external store override this to report
     * whether the wallet has actually been created and persisted, so callers
     * can implement a uniform "get-or-create" flow. Implementations MUST NOT
     * throw — they return `false` when existence cannot be confirmed.
     */
    exists(): boolean;
    /**
     * The set of capability strings this wallet supports.
     *
     * Values come from `./capabilities` (an open set — third parties may add
     * vendor-namespaced strings; consumers ignore unknown values and treat
     * absence as unsupported).
     *
     * `sign.*` values are **auto-derived from method overrides**: a provider
     * that implements `signMessage` / `signTransaction` / `signTypedData`
     * declares the matching capability by that override alone, so declaration
     * cannot drift from behavior. Corollary (the don't-override-to-raise
     * discipline): never override a `sign*` method just to raise — the base
     * default already raises a descriptive {@link UnsupportedWalletOperation},
     * and an override-to-raise would falsely claim the capability. Everything
     * else comes from the provider's `extraCapabilities`.
     */
    capabilities(): ReadonlySet<string>;
    /** Whether `capability` is in {@link capabilities} (membership test). */
    supports(capability: string): boolean;
    /**
     * Return a uniform, non-sensitive summary of this wallet.
     *
     * Never includes private key material.
     */
    describe(): WalletDescription;
    /**
     * Return the {@link IntentExecutor} that runs operations for this wallet.
     *
     * This makes execution polymorphic, so callers never special-case wallet
     * kinds. The default wraps this signer in a `LocalExecutor` that builds,
     * signs and broadcasts via the provided `context` — the path every
     * pure-signing wallet (EVM, hardware, ...) shares.
     *
     * A self-broadcasting wallet (one that owns the broadcast step, e.g. a
     * CLI-backed backend) overrides this to return itself.
     *
     * The default requires the `sign.transaction` capability and throws
     * {@link UnsupportedWalletOperation} at this construction point — before
     * any intent runs — when it is absent.
     */
    makeExecutor(context: ExecutionContext): IntentExecutor;
    /**
     * Return the x402 payer for this wallet.
     *
     * The default is a **capability gate**, not dead code — the same pattern
     * as the `sign*` defaults: wallets without a payment backend get a
     * descriptive refusal at composition time, and a delegated backend (e.g.
     * twak) overrides this to return its own payer. `payerKwargs` are
     * forwarded verbatim to the payer constructor, so payer-specific options
     * never freeze this signature.
     */
    makeX402Payer(payerKwargs?: Record<string, unknown>): X402Payer;
    /**
     * Sign a transaction.
     *
     * The default throws {@link UnsupportedWalletOperation}; implementing this
     * method declares the `sign.transaction` capability.
     */
    signTransaction(tx: SignableTransaction): Promise<SignedTx>;
    /**
     * Sign a message using EIP-191 personal sign.
     *
     * The default throws {@link UnsupportedWalletOperation}; implementing this
     * method declares the `sign.message` capability.
     *
     * `messageHash` on the returned {@link SignatureResult} is the **EIP-191
     * personal-sign digest** (`keccak256("\x19Ethereum Signed Message:\n" ||
     * len || message)`) — not interchangeable with the digest returned by
     * `signTypedData`.
     */
    signMessage(message: string): Promise<SignatureResult>;
    /**
     * Sign typed structured data per EIP-712.
     *
     * The default throws {@link UnsupportedWalletOperation}; implementing this
     * method declares the `sign.typed_data` capability.
     *
     * Used for protocols requiring signed structured payloads — EIP-3009
     * transferWithAuthorization (x402 micropay), ERC-8183 negotiate quotes,
     * permit2, etc. The signing key never leaves the wallet implementation.
     *
     * `messageHash` on the returned {@link SignatureResult} is the **EIP-712
     * typed-data digest** (`keccak256("\x19\x01" || domainSeparator ||
     * hashStruct(message))`) — not the EIP-191 digest returned by
     * `signMessage`. This is the value that on-chain `ecrecover` will use
     * against this signature.
     */
    signTypedData(domain: TypedDataDomain, types: Record<string, {
        name: string;
        type: string;
    }[]>, message: Record<string, unknown>): Promise<SignatureResult>;
}

export { type ExpectedEip3009Route as A, type B402WalletRoute as B, type ContractCall as C, type DelegatedX402ExactPayerCapability as D, ERC8004_REGISTER as E, type ExpectedX402Resource as F, type ExpectedX402Route as G, type X402ExactEip3009PaymentResult as H, type IntentExecutor as I, type X402ExactNoPaymentResult as J, type X402ExactPermit2PaymentResult as K, type X402PaymentOption as L, type X402ResourceValue as M, type X402TransferMethod as N, expectedAssetFromPaymentOption as O, Paymaster as P, paymentOptionFromCli as Q, quoteFromCli as R, type SignableTransaction as S, type TxResult as T, requireB402WalletRoute as U, requireExpectedEip3009Route as V, WalletProvider as W, type X402Payer as X, resolveB402Asset as Y, resolveExpectedEip3009Route as Z, type Intent as a, ERC8004_SET_AGENT_URI as b, ERC8004_SET_METADATA as c, ERC8183_CLAIM_REFUND as d, ERC8183_COMPLETE as e, ERC8183_CREATE_JOB as f, ERC8183_CREATE_JOB_WITH_TOKEN as g, ERC8183_DISPUTE as h, ERC8183_FUND as i, ERC8183_MARK_EXPIRED as j, ERC8183_REGISTER_JOB as k, ERC8183_REJECT as l, ERC8183_SETTLE as m, ERC8183_SET_BUDGET as n, ERC8183_SET_PROVIDER as o, ERC8183_SUBMIT as p, ERC8183_VOTE_REJECT as q, type ExecutionContext as r, type SignatureResult as s, type SignedTx as t, type WalletDescription as u, type X402Quote as v, type X402ExactRequestOptions as w, type X402ExactPaymentResult as x, type X402PaymentResult as y, type ExpectedB402Asset as z };
