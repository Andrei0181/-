import { S as SigningPolicy } from '../policy-6YSKAnyd.cjs';
import { e as AltanaSpendPermission, f as AltanaSessionPermissions, g as AltanaSession, R as RelayVerifierOpts, S as SecondaryConfirmation } from '../provider-CV-_emxF.cjs';
export { h as ALTANA_NONCE_RETRY_DELAY_MS, i as ALTANA_NONCE_RETRY_TRIES, j as AltanaAdminFromKeystoreOpts, k as AltanaBalancesResult, l as AltanaCall, m as AltanaCallPermission, n as AltanaExecuteResult, o as AltanaGrantSessionProviderOpts, p as AltanaIntentExecutor, q as AltanaListPermit2AllowancesOpts, s as AltanaNetwork, t as AltanaNetworkConfig, u as AltanaPermit2Allowance, v as AltanaPermit2CleanupOpts, w as AltanaPermit2CleanupResult, x as AltanaPermit2Pair, y as AltanaPermit2ReapproveCleanupOpts, z as AltanaPermit2ResetResult, B as AltanaRegisterSessionKeyResult, C as AltanaRevokeOpts, D as AltanaRevokeResult, F as AltanaSessionFromEnvOpts, G as AltanaSetPermit2AllowanceOpts, H as AltanaSetPermit2AllowanceResult, I as AltanaSigner, J as AltanaSignerType, K as AltanaTokenBalance, L as AltanaWallet, A as AltanaWalletProvider, M as AltanaWalletProviderOptions, N as AltanaX402Payer, O as AltanaX402PayerOptions, P as DEFAULT_MAX_TIMEOUT_SECONDS, Q as DEFAULT_PERMIT2_LOG_CHUNK, U as DEFAULT_TWAK_TIMEOUT_MS, E as EVMWalletProvider, V as EVMWalletProviderOptions, W as KeystoreV3, X as Pbkdf2KdfParams, Y as ScryptKdfParams, Z as TURNKEY_API_BASE_URL_DEFAULT, T as TWAKProvider, _ as TWAKProviderOptions, $ as TWAK_CHAIN_FOR_NETWORK, a0 as TWAK_X402_VERIFIED_CLI, a1 as TurnkeyFromEnvOptions, a as TurnkeyWalletProvider, a2 as TurnkeyWalletProviderOptions, a3 as TwakPaymentNotSentError, a4 as TwakPaymentStateUnknownError, a5 as TwakPaymentTerms, a6 as TwakPaymentTermsMismatchError, a7 as TwakX402Payer, a8 as TwakX402PayerOptions, a9 as WalletSource, aa as X_PAYMENT_HEADER, ab as X_PAYMENT_RESPONSE_HEADER, ac as chainIdFromX402Network, ad as decryptKeystoreV3, ae as encryptKeystoreV3, af as findDelegationBlock, ag as resolveTwakBin } from '../provider-CV-_emxF.cjs';
import { I as IntentExecutor, W as WalletProvider, P as Paymaster, a as Intent, T as TxResult } from '../walletProvider-CVVmoGQI.cjs';
export { C as ContractCall, E as ERC8004_REGISTER, b as ERC8004_SET_AGENT_URI, c as ERC8004_SET_METADATA, d as ERC8183_CLAIM_REFUND, e as ERC8183_COMPLETE, f as ERC8183_CREATE_JOB, g as ERC8183_CREATE_JOB_WITH_TOKEN, h as ERC8183_DISPUTE, i as ERC8183_FUND, j as ERC8183_MARK_EXPIRED, k as ERC8183_REGISTER_JOB, l as ERC8183_REJECT, m as ERC8183_SETTLE, n as ERC8183_SET_BUDGET, o as ERC8183_SET_PROVIDER, p as ERC8183_SUBMIT, q as ERC8183_VOTE_REJECT, r as ExecutionContext, S as SignableTransaction, s as SignatureResult, t as SignedTx, u as WalletDescription } from '../walletProvider-CVVmoGQI.cjs';
import { PublicClient } from 'viem';
import '../negotiation-CHGfJDK1.cjs';
import '../assets-CnGv4FU7.cjs';
import '../config-2LOSqmz9.cjs';
import '../budget-B7A2zBXJ.cjs';

/**
 * Default session permissions for a bnbagent agent on an Altana wallet.
 *
 * Builds the call whitelist + spend caps an agent session needs to run the
 * SDK's protocol surface: the ERC-8004 registry, the ERC-8183 stack
 * (commerce / router / policy). Payment tokens are used only for independent
 * on-chain spend caps: session call permissions deliberately exclude ERC-20
 * approvals because an allowance survives session expiry and revocation.
 *
 * The native spend entry is UNCONDITIONAL and load-bearing: an Altana
 * session pays its own relay-recovered gas out of the wallet, and that fee
 * counts against the session's spend permissions. A session granted only a
 * token cap reverts on-chain with `NoSpendPermissions` before it can do
 * anything (field-tested; see the integration plan's pitfall #1) — so
 * `defaultAgentPermissions` always includes a small native allowance even
 * when the caller doesn't ask for one.
 */

/**
 * Default native (BNB) allowance per day: 0.02 BNB — generous headroom for
 * relay gas recovery across a day of agent transactions, small enough to
 * bound the damage of a leaked session key.
 */
declare const DEFAULT_NATIVE_GAS_ALLOWANCE_WEI = 20000000000000000n;
/** The five contract targets an agent session is allowed to call. */
interface AgentPermissionTargets {
    registry: `0x${string}`;
    commerce: `0x${string}`;
    router: `0x${string}`;
    policy: `0x${string}`;
    paymentToken: `0x${string}`;
}
/** A spend cap: `period` defaults to `"day"`. */
interface SpendCap {
    limit: bigint;
    period?: AltanaSpendPermission["period"];
}
/** One catalog token's independent session-spend ceiling. */
interface TokenSpendCap extends SpendCap {
    token: `0x${string}`;
}
/** Protocol roles compiled into least-privilege Altana call selectors. */
type AgentAuthorizationRole = "identity" | "buyer" | "seller" | "evaluator" | "voter";
/** Additional permissions must bind both the target and function selector. */
interface StrictAgentCallPermission {
    to: `0x${string}`;
    signature: string;
}
/** Default full SDK surface, still selector-restricted on every target. */
declare const DEFAULT_AGENT_AUTHORIZATION_ROLES: readonly AgentAuthorizationRole[];
/** Options accepted by {@link defaultAgentPermissions}. */
interface DefaultAgentPermissionsOpts {
    /** Chain the session will operate on (56 / 97 for the built-in presets). */
    chainId: number;
    /** Legacy default-payment-token cap. Mutually exclusive with `tokenSpends`. */
    tokenSpend?: SpendCap;
    /** Independent caps for checksummed tokens registered in the chain catalog. */
    tokenSpends?: readonly TokenSpendCap[];
    /**
     * Native (gas) spend cap. Defaults to
     * {@link DEFAULT_NATIVE_GAS_ALLOWANCE_WEI} per day — never omitted (see
     * module docstring).
     */
    nativeSpend?: SpendCap;
    /**
     * Per-target address overrides. On a known chain each field overrides the
     * preset; on an unknown `chainId` ALL five must be provided.
     */
    addresses?: Partial<AgentPermissionTargets>;
    /** Protocol roles to grant. Defaults to the full SDK surface. */
    roles?: readonly AgentAuthorizationRole[];
    /** Extra rules; each must bind both target and selector. */
    extraCalls?: readonly StrictAgentCallPermission[];
}
interface AgentAuthorizationPolicyOpts {
    /** Protocol roles allowed by the on-chain session compiler. */
    roles?: readonly AgentAuthorizationRole[];
    /** Typed-data policy used by the off-chain signer compiler. */
    signingPolicy?: SigningPolicy;
}
/**
 * One logical authorization policy with two enforcement compilers:
 * `toSigningPolicy()` for Studio/EVM typed-data signing and
 * `toAltanaPermissions()` for Altana's on-chain target+selector grants.
 */
declare class AgentAuthorizationPolicy {
    #private;
    constructor(opts?: AgentAuthorizationPolicyOpts);
    get roles(): ReadonlySet<AgentAuthorizationRole>;
    toSigningPolicy(): SigningPolicy;
    toAltanaPermissions(opts: Omit<DefaultAgentPermissionsOpts, "roles">): AltanaSessionPermissions;
}
/**
 * Build the default {@link AltanaSessionPermissions} for a bnbagent agent.
 *
 * Calls whitelist (in order): selector-bound registry, commerce, router,
 * policy, then any `extraCalls`. The payment token is never a call target.
 * Spend caps: the payment-token cap, then the unconditional native allowance.
 *
 * @throws {Error} when `chainId` has no built-in preset and `addresses`
 *   does not supply all five targets.
 */
declare function defaultAgentPermissions(opts: DefaultAgentPermissionsOpts): AltanaSessionPermissions;

/**
 * Lazy loader for the optional `@altananetwork/sdk` peer dependency.
 *
 * The Altana SDK is GPL-3.0-or-later and ESM-only, so it is declared as an
 * *optional* peerDependency and this dynamic `import()` is the SDK's ONLY
 * runtime coupling point to it: nothing Altana-related loads until an
 * `AltanaWalletProvider` actually needs the backend, and consumers who
 * never touch Altana never need the package installed.
 */

/** The npm package the Altana provider binds to at runtime. */
declare const ALTANA_SDK_PACKAGE = "@altananetwork/sdk";
/** Exact vendor release exercised by this repository's type and runtime tests. */
declare const ALTANA_SDK_TESTED_VERSION = "0.7.1";
/** Host-supplied loader for the optional ESM-only Altana SDK package. */
type AltanaSdkImporter = () => Promise<unknown>;
/**
 * Swap the dynamic-import implementation, or restore the package-relative
 * default with `null`.
 *
 * Hosts such as a globally installed CLI use this seam to resolve the
 * optional, ESM-only `@altananetwork/sdk` from an agent project's own
 * `node_modules`. Changing the importer always clears the process cache so
 * the next Altana operation uses the newly selected module source.
 */
declare function setAltanaSdkImporter(importer: AltanaSdkImporter | null): void;

/**
 * Byte-exact persistence for Altana sessions.
 *
 * The Altana account contract hash-commits a session's `permissions` +
 * `expiry` + role + `publicKey` **byte-exactly** at grant time and compares
 * that hash at every execute. A persisted-then-restored session therefore
 * has to reproduce the exact granted values: a `bigint` silently becoming a
 * `number`, a reordered key, or a normalized address is enough for the
 * on-chain validator to no longer recognize the session (field-tested; see
 * the integration plan's pitfall #3).
 *
 * This module owns that round trip:
 *
 * - `serializeSession` emits a versioned JSON envelope, encoding every
 *   bigint as `{"$bigint":"<decimal>"}` (the only bigint in the structure
 *   is `spend[].limit`) and storing `permissions`/`expiry` verbatim — no
 *   sorting, no normalization.
 * - `deserializeSession` re-parses it, rebuilds the session signer from the
 *   embedded private key via the (lazily imported) Altana SDK, and verifies
 *   the rebuilt signer's public key matches the stored one before handing
 *   the session back.
 *
 * SECURITY: the serialized string CONTAINS THE SESSION PRIVATE KEY. Treat
 * it like any key material — file mode 0600, never commit, never log. Its
 * blast radius is bounded by the on-chain session permissions, but within
 * those bounds it spends real funds.
 *
 * Only `privateKey` session signers are supported: a passkey cannot be
 * exported by design, and an injected signer lives in the user's browser
 * wallet. Both get a descriptive error instead of a silently broken file.
 */

/** Version stamp of the serialized envelope produced by this module. */
declare const ALTANA_SESSION_VERSION = 1;
/**
 * Serialize `session` to a JSON string (see module docstring for the
 * byte-exactness contract and the key-material warning).
 *
 * @throws {Error} if the session signer is not a raw-key `privateKey`
 *   signer (passkey / injected / custom).
 */
declare function serializeSession(session: AltanaSession): string;
/**
 * Restore an {@link AltanaSession} from `serializeSession` output.
 *
 * Rebuilds the session signer from the embedded private key (lazily
 * importing the Altana SDK) and refuses to return a session whose rebuilt
 * public key does not match the stored one — a mismatch means the file was
 * corrupted or spliced from two different sessions, and such a session
 * would fail on-chain in a far less diagnosable way.
 */
declare function deserializeSession(serialized: string): Promise<AltanaSession>;

/**
 * Cold-start materialization of twak key material from a secrets manager.
 *
 * In deployment the encrypted twak wallet does not live on disk ahead of
 * time: the runtime pulls it from the secret bundle (`TWAK_WALLET_JSON`,
 * optionally `TWAK_CREDENTIALS_JSON`) and writes it under a writable
 * `home` before constructing `new TWAKProvider({ home, autoCreate:
 * false })`. Port of `python/bnbagent/wallets/twak_custody.py`.
 *
 * `wallet.json` is portable: an AES-256-GCM-encrypted mnemonic with no
 * machine-binding fields (field-verified against the twak source). It is
 * only ever handled in this encrypted form and lands with 0700 dirs /
 * 0600 files (INV-3); materialization is idempotent and never overwrites,
 * so a wallet can only come from the bundle — never be silently replaced
 * or re-minted (INV-4).
 */
/** Options for {@link materializeTwakHome}. */
interface MaterializeTwakHomeOpts {
    /** Content of the encrypted wallet file (`TWAK_WALLET_JSON`), verbatim. */
    walletJson: string;
    /** Optional content of the API-credentials file (`TWAK_CREDENTIALS_JSON`). */
    credentialsJson?: string;
    /** Writable directory to act as twak's `$HOME`. */
    home: string;
}
/**
 * Write twak key material under `<home>/.twak/` (idempotent — existing
 * files are never overwritten, INV-4). Returns `home`, ready to pass as
 * `TWAKProvider({ home })`.
 */
declare function materializeTwakHome(opts: MaterializeTwakHomeOpts): string;

/**
 * Lazy loader for the optional `@turnkey/sdk-server` + `@turnkey/viem` peer
 * dependencies.
 *
 * Turnkey is a remote signing service; its SDK packages are declared as
 * *optional* peerDependencies and this dynamic `import()` pair is the SDK's
 * ONLY runtime coupling point to them: nothing Turnkey-related loads until a
 * `TurnkeyWalletProvider` actually needs the backend, and consumers who
 * never touch Turnkey never need the packages installed.
 *
 * The provider always needs both packages together (`@turnkey/sdk-server`
 * for the authenticated API client, `@turnkey/viem` for the signing
 * account), so they load behind a single seam and cache as one unit.
 */

/** The npm package providing the authenticated Turnkey API client. */
declare const TURNKEY_SDK_SERVER_PACKAGE = "@turnkey/sdk-server";
/** The npm package providing the viem signing-account adapter. */
declare const TURNKEY_VIEM_PACKAGE = "@turnkey/viem";
/** One of the two optional Turnkey packages the provider binds to. */
type TurnkeyPackageName = typeof TURNKEY_SDK_SERVER_PACKAGE | typeof TURNKEY_VIEM_PACKAGE;
/** Host-supplied loader for the optional Turnkey SDK packages. */
type TurnkeySdkImporter = (pkg: TurnkeyPackageName) => Promise<unknown>;
/**
 * Swap the dynamic-import implementation, or restore the package-relative
 * default with `null`.
 *
 * Hosts such as a globally installed CLI use this seam to resolve the
 * optional Turnkey packages from an agent project's own `node_modules`.
 * Changing the importer always clears the process cache so the next Turnkey
 * operation uses the newly selected module source.
 */
declare function setTurnkeySdkImporter(importer: TurnkeySdkImporter | null): void;

/**
 * Wallet capability registry — an open set of string constants.
 *
 * A capability is a routing-relevant "can this wallet do X" bit, consumed by
 * {@link WalletProvider.capabilities} / {@link WalletProvider.supports} to
 * pick a path (which executor, which x402 flow, which tools enter the LLM's
 * list). Behavioral variation within a supported path (e.g.
 * `fundBundlesApproval`) is **not** a capability — it stays a plain provider
 * attribute.
 *
 * Rules of the registry (design doc §3.4), ported from
 * `python/bnbagent/wallets/capabilities.py`:
 *
 * - **Open set.** These are plain strings, not an enum. Third parties may
 *   add vendor-namespaced values (`"acme.batch_sign"`) without touching the
 *   core.
 * - **Unknown ⇒ ignore, absent ⇒ unsupported.** Consumers MUST ignore
 *   capability values they do not recognise and MUST treat the absence of a
 *   value as "not supported" (the EIP-5792 omission rule). Never probe by
 *   calling and catching.
 * - **`sign.*` values are auto-derived** from method overrides by the base
 *   {@link WalletProvider.capabilities} (declaration cannot drift from
 *   behavior). Corollary: never override a `sign*` method just to raise —
 *   the base default already raises a descriptive
 *   {@link UnsupportedWalletOperation}, and an override-to-raise would
 *   falsely claim the capability. Non-`sign.*` capabilities are declared via
 *   `extraCapabilities`.
 */
/** EIP-191 personal-sign (`signMessage`). Auto-derived. */
declare const SIGN_MESSAGE = "sign.message";
/**
 * Raw transaction signing (`signTransaction`). Auto-derived; the
 * prerequisite for the default `LocalExecutor` path.
 */
declare const SIGN_TRANSACTION = "sign.transaction";
/**
 * EIP-712 typed-data signing (`signTypedData`). Auto-derived; the
 * prerequisite for `X402Signer`.
 */
declare const SIGN_TYPED_DATA = "sign.typed_data";
/** Arbitrary mechanical contract calls (vs. a fixed command menu). */
declare const CALLS_ARBITRARY = "calls.arbitrary";
/** The wallet broadcasts its own transactions (it is its own executor). */
declare const BROADCAST_SELF = "broadcast.self";
/** Executes ERC-8004 identity intents natively. */
declare const INTENTS_ERC8004 = "intents.erc8004";
/** Executes ERC-8183 job intents natively. */
declare const INTENTS_ERC8183 = "intents.erc8183";
/**
 * The SDK can complete an x402 payment with this wallet (locally signed or
 * fully delegated to the wallet backend). Declare this only when a buyer
 * path can settle: local `sign.typed_data` EIP-3009, or a delegated payer
 * that implements `requestExact` plus `exactTransferMethods`. A
 * quote/`request`-only client must not advertise it.
 */
declare const X402_PAY = "x402.pay";
/** Transactions can be sponsored via a paymaster (MegaFuel) broadcast. */
declare const PAYMASTER_SPONSOR = "paymaster.sponsor";

/**
 * Wallet-layer exceptions.
 *
 * `UnsupportedWalletOperation` is the descriptive error raised when a wallet
 * backend cannot service an operation (e.g. a fixed-command-menu wallet
 * asked for arbitrary signing).
 *
 * `WalletIdentityMismatch` is raised when a provider pinned to an
 * `expectedAddress` discovers the backend wallet resolves to a different
 * address (INV-4: never proceed with a drifted on-chain identity).
 *
 * Port of `python/bnbagent/wallets/errors.py`.
 */
/**
 * A wallet backend cannot perform the requested capability/operation.
 *
 * The message is assembled from the capability (or operation) name, the
 * reason it is unsupported, an optional alternative path, and an optional
 * free-form reference pointer (`ref`). Constructing with just the first
 * positional argument uses it verbatim as the message.
 */
declare class UnsupportedWalletOperation extends Error {
    constructor(capabilityOrOperation: string, opts?: {
        reason?: string;
        alternative?: string;
        ref?: string;
    });
}
/**
 * The wallet resolved to a different address than the caller pinned.
 *
 * Raised on the first address lookup when a provider was constructed with
 * an `expectedAddress` and the backend reports another address. Addresses
 * are public, so both are printed in full. The usual cause in deployment is
 * a stale (or wrong-environment) secret-bundle version materializing old
 * key material — fix the bundle, never the pin (INV-4).
 */
declare class WalletIdentityMismatch extends Error {
    readonly expected: string;
    readonly actual: string;
    constructor(opts: {
        expected: string;
        actual: string;
    });
}

/**
 * LocalExecutor — build + sign + broadcast {@link Intent}s locally.
 *
 * This is the default {@link IntentExecutor}: it encodes the intent's
 * mechanical `call`, signs it with a local `WalletProvider`, and broadcasts
 * it via a viem `PublicClient` (optionally through a paymaster). It is
 * protocol-agnostic — it never inspects `Intent.name`/`kwargs` and works
 * purely off `Intent.call`.
 *
 * It lives alongside the wallet providers because executing intents is a
 * wallet-domain concern: a self-broadcasting wallet *is* its own executor,
 * while every pure-signing wallet (EVM, hardware, ...) shares this one
 * adapter to bridge local signing onto `./txSender.js`'s shared send
 * infrastructure.
 *
 * Port of `python/bnbagent/wallets/local_executor.py`; see that module and
 * its tests (`python/tests/test_local_executor_paymaster.py`) for the
 * authoritative semantics this file mirrors. The self-pay path is not
 * reimplemented here — it delegates to `../core/txSender.js`'s
 * `sendSelfPayTx`, the same core `ContractBase.sendTx` uses, so the
 * build/sign/broadcast/retry logic exists exactly once.
 */

/** Options accepted by the {@link LocalExecutor} constructor. */
interface LocalExecutorOpts {
    client: PublicClient;
    walletProvider: WalletProvider;
    /** Optional paymaster for gas sponsorship (MegaFuel-style). */
    paymaster?: Paymaster | null;
    /**
     * Seconds to wait for a transaction receipt. `null`/absent (default)
     * resolves {@link getDefaultReceiptTimeout} lazily, at `execute()` time —
     * so a runtime `setDefaultReceiptTimeout()` call is honored even by a
     * cached executor.
     */
    receiptTimeout?: number | null;
    /**
     * Seconds a relay-returned hash may stay invisible to the chain RPC before
     * the sponsored wait aborts as unverified. `null`/absent uses
     * {@link RELAY_UNSEEN_ABORT_SECONDS}.
     */
    relayUnseenTimeout?: number | null;
    /**
     * When a sponsored broadcast is accepted by the relay but never observed
     * on-chain, permit a same-nonce self-pay only after an independent RPC
     * quorum confirms it absent. Defaults to `true`; an inconclusive quorum
     * always fails closed, and `false` disables the fallback entirely.
     */
    selfPayFallback?: boolean;
    /**
     * Extra RPC endpoints used to double-check that a relay-returned hash is
     * really invisible before the self-pay fallback fires. `null`/absent falls
     * back to `BNBAGENT_FALLBACK_RPC_URLS`, then a built-in per-chain table.
     */
    fallbackRpcUrls?: string[] | null;
    /** Secondary-confirmation seam; tests replace the real multi-RPC probe. */
    confirmTxUnseen?: (hash: `0x${string}`, opts: RelayVerifierOpts) => Promise<SecondaryConfirmation>;
}
/**
 * Default executor: build, sign (via a local wallet) and broadcast.
 *
 * When a paymaster is configured, attempts a sponsored broadcast first; if
 * the transaction is not sponsorable (or the paymaster is unreachable),
 * falls back to self-pay rather than failing. This lets the per-(protocol,
 * network) sponsorship matrix be resolved at runtime by MegaFuel's
 * `pm_isSponsorable` — e.g. ERC-8183 mainnet writes (never sponsored)
 * self-pay automatically while testnet writes are sponsored — with no
 * sponsorship policy hard-coded into the executor.
 */
declare class LocalExecutor implements IntentExecutor {
    private readonly client;
    private readonly walletProvider;
    private readonly paymaster;
    private readonly receiptTimeout;
    private readonly relayUnseenTimeout;
    private readonly selfPayFallback;
    private readonly fallbackRpcUrls;
    private readonly confirmTxUnseen;
    constructor(opts: LocalExecutorOpts);
    /** Execute an intent's mechanical `call`. */
    execute(intent: Intent): Promise<TxResult>;
    /**
     * Attempt a paymaster-sponsored broadcast.
     *
     * Returns the tracked tx hash plus the (pre-zero-gasPrice) signed request on
     * success, or `null` when the tx is not sponsorable or the paymaster is
     * unreachable — the caller then falls back to self-pay. The request is
     * returned so that, if the relay accepts the hash but never broadcasts it,
     * the caller can re-sign the SAME nonce/payload as a self-paid transaction.
     * A genuine pre-flight revert propagates (self-pay could not fix it either).
     * The sponsored *send* itself is never retried into a self-pay fallback, to
     * avoid any double-broadcast risk once submitted.
     */
    private trySponsored;
    /**
     * Recover from a sponsored broadcast the relay accepted but never put
     * on-chain: re-sign the SAME nonce as a self-paid transaction and broadcast
     * it directly. Same nonce is the safety property — at most one of the relay
     * tx and the self-pay tx can ever land, so this can never double-execute.
     *
     * Races are handled at three points: a final re-check before re-signing, a
     * re-check if the direct broadcast hits a nonce conflict (the relay tx
     * surfaced late), and a re-check if the self-pay tx stays pending (the relay
     * tx won). A wallet with no gas surfaces as {@link RelayFallbackFailedError}.
     */
    private selfPayAfterUnverifiedRelay;
    /**
     * Run the multi-RPC secondary confirmation for an unverified relay hash.
     * Never throws — a verifier failure degrades to `"inconclusive"` so the
     * self-pay safety net cannot be disabled by third-party RPC downtime.
     */
    private secondaryConfirmation;
    /**
     * Single-shot check of whether `relayHash` actually made it on-chain:
     * returns its {@link TxResult} if a receipt exists, or waits out the receipt
     * if the tx is at least visible in the mempool. Returns `null` when the tx
     * is neither mined nor seen. A reverted receipt throws.
     */
    private relayTxOutcome;
}

export { ALTANA_SDK_PACKAGE, ALTANA_SDK_TESTED_VERSION, ALTANA_SESSION_VERSION, AgentAuthorizationPolicy, type AgentAuthorizationPolicyOpts, type AgentAuthorizationRole, type AgentPermissionTargets, type AltanaSdkImporter, AltanaSession, AltanaSessionPermissions, AltanaSpendPermission, BROADCAST_SELF, CALLS_ARBITRARY, DEFAULT_AGENT_AUTHORIZATION_ROLES, DEFAULT_NATIVE_GAS_ALLOWANCE_WEI, type DefaultAgentPermissionsOpts, INTENTS_ERC8004, INTENTS_ERC8183, Intent, IntentExecutor, LocalExecutor, type LocalExecutorOpts, type MaterializeTwakHomeOpts, PAYMASTER_SPONSOR, SIGN_MESSAGE, SIGN_TRANSACTION, SIGN_TYPED_DATA, type SpendCap, type StrictAgentCallPermission, TURNKEY_SDK_SERVER_PACKAGE, TURNKEY_VIEM_PACKAGE, type TokenSpendCap, type TurnkeyPackageName, type TurnkeySdkImporter, TxResult, UnsupportedWalletOperation, WalletIdentityMismatch, WalletProvider, X402_PAY, defaultAgentPermissions, deserializeSession, materializeTwakHome, serializeSession, setAltanaSdkImporter, setTurnkeySdkImporter };
