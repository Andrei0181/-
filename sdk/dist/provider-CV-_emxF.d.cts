import { TypedDataDomain, Hex, Chain, PublicClient, Abi } from 'viem';
import { S as SigningPolicy } from './policy-6YSKAnyd.cjs';
import { W as WalletProvider, S as SignableTransaction, t as SignedTx, s as SignatureResult, X as X402Payer, v as X402Quote, w as X402ExactRequestOptions, x as X402ExactPaymentResult, y as X402PaymentResult, r as ExecutionContext, I as IntentExecutor, a as Intent, T as TxResult } from './walletProvider-CVVmoGQI.cjs';
import { T as QuoteSigner } from './negotiation-CHGfJDK1.cjs';
import { S as SessionBudgetTracker } from './budget-B7A2zBXJ.cjs';

/**
 * Secondary confirmation that a relay-returned tx hash is really invisible.
 *
 * The MegaFuel relay failure mode behind `RelaySubmissionUnverifiedError` is
 * "relay accepted a hash the chain never saw". Before a caller reacts to that
 * (e.g. re-signing the same nonce as a self-paid transaction), it is worth a
 * few seconds to ask *other* RPC endpoints whether the transaction is truly
 * unseen — a flaky primary RPC must not trigger a same-nonce race against a
 * transaction that actually reached the mempool.
 *
 * A decisive result requires two distinct RPC origins. Anything weaker is
 * `"inconclusive"`, and callers fail closed instead of starting a second
 * broadcast from one configurable source's claim.
 */
/** Outcome of probing a single RPC endpoint for a transaction. */
type TxProbeResult = "seen" | "unseen" | "error";
/**
 * Aggregate verdict across all fallback endpoints:
 * - `"seen"` — two independent origins can see the transaction.
 * - `"confirmed-unseen"` — two independent origins report it absent.
 * - `"inconclusive"` — fewer than two agree, or any seen/unseen answers conflict.
 */
type SecondaryConfirmation = "confirmed-unseen" | "seen" | "inconclusive";
/** Injectable probe seam (tests replace the raw-fetch default). */
type TxPresenceProbe = (rpcUrl: string, hash: `0x${string}`, timeoutMs: number) => Promise<TxProbeResult>;
/** Options for {@link confirmTxUnseen}. */
interface RelayVerifierOpts {
    chainId: number;
    /** The RPC the primary client already polled — deduped from the fallbacks. */
    primaryRpcUrl?: string;
    /** Explicit fallback endpoints; overrides env and the built-in table. */
    fallbackRpcUrls?: string[] | null;
    /** Probe implementation; defaults to a raw `eth_getTransactionByHash` fetch. */
    probe?: TxPresenceProbe;
    /** Per-endpoint timeout (ms). */
    perEndpointTimeoutMs?: number;
}
/**
 * Resolve the fallback endpoints to probe: explicit opts, then the
 * `BNBAGENT_FALLBACK_RPC_URLS` env var, then the built-in per-chain table —
 * always minus the primary RPC (probing it again adds no information).
 */
declare function resolveFallbackRpcUrls(opts: Pick<RelayVerifierOpts, "chainId" | "primaryRpcUrl" | "fallbackRpcUrls">): string[];
/**
 * Ask the fallback RPC endpoints (in parallel) whether `hash` is visible.
 *
 * Never rejects. See {@link SecondaryConfirmation} for the quorum semantics.
 */
declare function confirmTxUnseen(hash: `0x${string}`, opts: RelayVerifierOpts): Promise<SecondaryConfirmation>;

/**
 * Keystore V3 (Web3 Secret Storage) encryption/decryption.
 *
 * eth-account / Geth / MetaMask compatible: scrypt (or pbkdf2-hmac-sha256 on
 * read) KDF + AES-128-CTR cipher + a keccak256 MAC over
 * `dk[16:32] || ciphertext`. This is the on-disk format written by
 * `EVMWalletProvider` and MUST interoperate byte-for-byte with keystores
 * produced by Python's `eth_account.Account.encrypt` (and vice versa) — see
 * `tests/fixtures/keystore-interop.json` and `tests/wallet.test.ts`.
 *
 * Port of the encryption half of `python/bnbagent/wallets/evm_wallet_provider.py`
 * (which itself delegates to `eth_account.Account.encrypt` / `.decrypt`).
 */
/** Scrypt KDF parameters as stored in a Keystore V3 file. */
interface ScryptKdfParams {
    dklen: number;
    n: number;
    r: number;
    p: number;
    salt: string;
}
/** PBKDF2-HMAC-SHA256 KDF parameters as stored in a Keystore V3 file. */
interface Pbkdf2KdfParams {
    dklen: number;
    c: number;
    prf: string;
    salt: string;
}
/** Keystore V3 (Web3 Secret Storage) document. */
interface KeystoreV3 {
    version: 3;
    id: string;
    address: string;
    crypto: {
        cipher: "aes-128-ctr";
        cipherparams: {
            iv: string;
        };
        ciphertext: string;
        kdf: "scrypt" | "pbkdf2";
        kdfparams: ScryptKdfParams | Pbkdf2KdfParams;
        mac: string;
    };
}
/**
 * Encrypt `privateKey` into a Keystore V3 document.
 *
 * Always uses scrypt (n=262144, r=8, p=1, dklen=32, 16-byte random salt) +
 * AES-128-CTR, matching `eth_account.Account.encrypt`'s defaults.
 */
declare function encryptKeystoreV3(privateKey: Uint8Array, password: string): KeystoreV3;
/**
 * Decrypt a Keystore V3 document, recovering the raw private key.
 *
 * Supports both `kdf: "scrypt"` (the format this module writes) and
 * `kdf: "pbkdf2"` (hmac-sha256) on read, since eth-account / Geth keystores
 * may use either.
 *
 * @throws {Error} `"Failed to decrypt keystore (wrong password?): MAC mismatch"`
 *   when the derived MAC does not match the stored one (wrong password or
 *   corrupted file).
 */
declare function decryptKeystoreV3(keystore: KeystoreV3, password: string): Uint8Array;

/**
 * EVM Wallet Provider — Keystore V3 encryption.
 *
 * Manages EVM wallets with Keystore V3 encryption. Keystores are stored in
 * `~/.bnbagent/wallets/<checksum-address>.json`.
 *
 * Security:
 * - scrypt KDF + AES-128-CTR encryption (Keystore V3 / MetaMask / Geth
 *   compatible — see `./keystore.js`)
 * - File permissions 0o600 (owner read/write only)
 * - Directory permissions 0o700 (owner only)
 * - Private key only needed on first import; subsequent runs use password
 *   only
 *
 * Port of `python/bnbagent/wallets/evm_wallet_provider.py`.
 */

/** How the wallet was initialized. */
type WalletSource = "" | "imported" | "loaded_keystore" | "created_new";
/** Constructor options for {@link EVMWalletProvider}. */
interface EVMWalletProviderOptions {
    /** Password for Keystore encryption/decryption (REQUIRED). */
    password: string;
    /**
     * Private key to import (hex, with or without `0x`). Only needed on first
     * run; encrypted to disk afterward.
     */
    privateKey?: string;
    /**
     * Address of an existing keystore to load. If omitted and no
     * `privateKey` is given, auto-selects if exactly one keystore exists.
     */
    address?: string;
    /** Save encrypted keystore to disk (default: `true`). */
    persist?: boolean;
    /** Override wallet directory (default: `~/.bnbagent/wallets/`). */
    walletsDir?: string;
    /**
     * Policy applied to every {@link EVMWalletProvider.signTypedData} call.
     * Defaults to {@link SigningPolicy.strictDefault}.
     */
    signingPolicy?: SigningPolicy;
}
/**
 * EVM wallet provider with Keystore V3 encryption.
 *
 * Wallets are stored as individual JSON files in `~/.bnbagent/wallets/`,
 * named by address (e.g. `0x1234...abcd.json`).
 *
 * Typical lifecycle:
 * ```ts
 * // First run — import and encrypt
 * const wallet = new EVMWalletProvider({ password: "pw", privateKey: "0x..." });
 *
 * // Subsequent runs — load from keystore (no private key needed)
 * const wallet2 = new EVMWalletProvider({ password: "pw", address: "0x1234...abcd" });
 *
 * // Auto-select — if only one wallet exists
 * const wallet3 = new EVMWalletProvider({ password: "pw" });
 * ```
 */
declare class EVMWalletProvider extends WalletProvider {
    #private;
    static readonly kind = "evm";
    protected readonly extraCapabilities: ReadonlySet<string>;
    /**
     * @throws {Error} If `password` is empty, `privateKey` is invalid, or no
     *   wallet can be resolved.
     */
    constructor(opts: EVMWalletProviderOptions);
    /**
     * Check if an encrypted keystore exists on disk.
     *
     * @param address Check for a specific address (checksummed, `0x`-prefixed).
     *   If omitted, returns `true` if *any* keystore file exists.
     * @param walletsDir Override wallet directory.
     */
    static keystoreExists(address?: string, walletsDir?: string): boolean;
    /**
     * List all wallet addresses that have keystores on disk.
     *
     * @returns Checksummed addresses (e.g. `["0x1234...abcd"]`), sorted.
     */
    static listWallets(walletsDir?: string): string[];
    /** How the wallet was initialized: `"imported"`, `"loaded_keystore"`, or `"created_new"`. */
    get source(): WalletSource;
    /** The SigningPolicy currently enforcing {@link signTypedData} calls. */
    get signingPolicy(): SigningPolicy;
    get address(): `0x${string}`;
    /** Sign a legacy (gasPrice) transaction. */
    signTransaction(tx: SignableTransaction): Promise<SignedTx>;
    /** Sign a message using EIP-191 personal sign. */
    signMessage(message: string): Promise<SignatureResult>;
    /**
     * Sign EIP-712 typed data after passing the configured {@link SigningPolicy}.
     *
     * The policy check runs first and may throw
     * {@link import("../signing/errors.js").PolicyViolation}.
     */
    signTypedData(domain: TypedDataDomain, types: Record<string, {
        name: string;
        type: string;
    }[]>, message: Record<string, unknown>): Promise<SignatureResult>;
    /**
     * BYPASSES SigningPolicy. Tests + trusted SDK code only.
     *
     * Calls the raw EIP-712 signer without policy enforcement. Every call
     * emits a `console.warn` so audit grep can find bypasses. Production /
     * agent-reachable code MUST NOT call this.
     */
    _DANGEROUS_signTypedDataNoPolicy(domain: TypedDataDomain, types: Record<string, {
        name: string;
        type: string;
    }[]>, message: Record<string, unknown>): Promise<SignatureResult>;
    /** Export the private key in hex format. Handle with extreme care. */
    exportPrivateKey(): Hex;
    /** Export the wallet as Keystore V3 JSON (MetaMask/Geth compatible). */
    exportKeystore(password: string): KeystoreV3;
    /** Release the retained key after the caller no longer needs local signing. */
    destroy(): void;
    /** Path of the encrypted Keystore V3 file, or an in-memory marker. */
    get keyLocation(): string | null;
    /**
     * `true` if an encrypted keystore for this address is on disk.
     *
     * In-memory-only wallets (`persist=false`) have no durable key material
     * and always report `false`.
     */
    exists(): boolean;
}

/**
 * Structural mirrors of the `@altananetwork/sdk` public types.
 *
 * The Altana SDK is an **optional** peer dependency (GPL-3.0-or-later,
 * ESM-only), so nothing in `src/` may import from it at the type level —
 * otherwise the generated `.d.ts` bundle would carry
 * `import("@altananetwork/sdk")` references that break consumers who never
 * installed the peer. These mirrors keep our public declaration files
 * self-contained; `tests/altanaTypeCompat.test.ts` pins mutual
 * assignability against the real package (a devDependency) so any drift
 * fails `pnpm typecheck` instead of surfacing at runtime.
 *
 * Mirrored and compatibility-checked against `@altananetwork/sdk@0.7.1`
 * `dist/*.d.ts` (config, client,
 * balances, registerSessionKey, internal/{signer,sessions,types,relay}).
 * Historically versioned surfaces remain segregated into their own
 * interfaces (`…X402` for 0.4.0, `…050` for 0.5.0) and duck-checked at
 * runtime as defense in depth for the exact supported release.
 */

/** Discriminator for the curve/ceremony backing an {@link AltanaSigner}. */
type AltanaSignerType = "privateKey" | "injected" | "passkey";
/**
 * The signer every Altana SDK function accepts: an address, a public key,
 * and the ability to sign arbitrary 32-byte digests. Mirrors
 * `@altananetwork/sdk`'s `Signer`.
 */
interface AltanaSigner {
    type: AltanaSignerType;
    address: `0x${string}`;
    publicKey: `0x${string}`;
    signDigest(digest: `0x${string}`): Promise<`0x${string}`>;
}
/**
 * A single allowed-call rule (AND semantics between the fields). Mirrors
 * `@altananetwork/sdk`'s `CallPermission` — the exact three-way union
 * matters: a bare `{}` must not satisfy the type.
 */
type AltanaCallPermission = {
    signature: string;
    to: `0x${string}`;
} | {
    signature: string;
} | {
    to: `0x${string}`;
};
/**
 * A spending cap for a token over a rolling period. Mirrors
 * `@altananetwork/sdk`'s `SpendPermission`. `limit` is the ONLY bigint in
 * the whole session structure (load-bearing for the byte-exact session
 * serde in `./session.js`).
 */
interface AltanaSpendPermission {
    limit: bigint;
    period: "minute" | "hour" | "day" | "week" | "month" | "year";
    /** Omit for the native token (BNB). */
    token?: `0x${string}`;
}
/** Mirrors `@altananetwork/sdk`'s `SessionPermissions`. */
interface AltanaSessionPermissions {
    /**
     * Allowed calls. If omitted, the session gets no call permission (Porto
     * sends an empty list), so it cannot call any contract.
     */
    calls?: readonly AltanaCallPermission[];
    /** Per-token spending caps. */
    spend?: readonly AltanaSpendPermission[];
}
/**
 * A live session — the result of `grantSession`. Mirrors
 * `@altananetwork/sdk`'s `Session`.
 *
 * The on-chain account hash-commits `permissions` + `expiry` + role +
 * `publicKey` byte-exactly at grant time, so a persisted session MUST
 * round-trip without any normalization (no key reordering, no
 * bigint→number). Use `serializeSession`/`deserializeSession` from
 * `./session.js` — never hand-roll JSON for this object.
 */
interface AltanaSession {
    /** The wallet this session can act on. */
    walletAddress: `0x${string}`;
    /** The session key's signer. The agent signs with this. */
    signer: AltanaSigner;
    /** Public key registered on-chain. Identifier for revocation. */
    publicKey: `0x${string}`;
    /** Granted permissions (enforced on-chain). */
    permissions: AltanaSessionPermissions;
    /** Unix epoch seconds when this session expires. */
    expiry: number;
}
/**
 * Per-network Altana deployment config. Mirrors `@altananetwork/sdk`'s
 * `NetworkConfig` — the SDK performs no whitelist validation, so a custom
 * config (e.g. the legacy BSC-testnet stack in `examples/altana/`) is
 * first-class.
 */
interface AltanaNetworkConfig {
    chain: Chain;
    chainId: number;
    keyStore: `0x${string}`;
    keyStoreController: `0x${string}`;
    /** Public RPC URL for reads. */
    publicRpcUrl: string;
    /** Block explorer base URL. */
    explorer: string;
    /**
     * Altana relay endpoint. Optional since 0.5.0 (keystore-only networks
     * have no relay; executing through one throws inside the SDK).
     */
    relayUrl?: string;
}
/**
 * Network selector accepted by `AltanaWalletProvider`: the `"bnb-mainnet"`
 * or `"bnb-testnet"` preset (resolved to the SDK's own `BNB` /
 * `BNB_TESTNET` export at first use — no address copies to drift; the
 * testnet preset requires `@altananetwork/sdk` >= 0.5.0) or a fully
 * explicit {@link AltanaNetworkConfig}.
 */
type AltanaNetwork = "bnb-mainnet" | "bnb-testnet" | AltanaNetworkConfig;
/** A wallet handle — a pure `{ address }` value. Mirrors the SDK's `Wallet`. */
interface AltanaWallet {
    address: `0x${string}`;
}
/** A single relay call. Mirrors `@altananetwork/sdk`'s `Call`. */
interface AltanaCall {
    to: `0x${string}`;
    value?: bigint;
    data?: `0x${string}`;
}
/**
 * Result of a relay `execute`. Mirrors `@altananetwork/sdk`'s
 * `ExecuteResult` — note there is NO receipt; the integration fetches one
 * itself from `transactionHash` via the execution context's PublicClient.
 */
interface AltanaExecuteResult {
    callsId: `0x${string}`;
    transactionHash?: `0x${string}`;
    status: "PENDING" | "CONFIRMED" | "FAILED";
}
/** Result of `signX402Payment`: the complete `X-PAYMENT` header value. */
interface AltanaSignX402PaymentResult {
    header: string;
    payload?: unknown;
}
/**
 * One per-token entry of a `balances({ tokens })` read. Mirrors the SDK's
 * `TokenBalance`. `raw` is always the unscaled on-chain `balanceOf` (what
 * transfers and allowances operate on); for BEP-677 tokens `display` (and
 * `scaled`) carry the ui-multiplier-scaled value.
 */
type AltanaTokenBalance = {
    address: `0x${string}`;
    ok: true;
    raw: bigint;
    decimals: number;
    /** `""` if `symbol()` is missing/undecodable. */
    symbol: string;
    display: string;
    /** Present iff the token implements BEP-677 IScaledUIAmount. */
    scaled?: {
        /** Active multiplier, 1e18 fixed-point (1e18 = 1.0x). */
        uiMultiplier: bigint;
        /** `raw * uiMultiplier / 1e18`, truncated — the bigint behind `display`. */
        scaledRaw: bigint;
        /** Present iff a scheduled multiplier change is not yet in effect. */
        pending?: {
            newUIMultiplier: bigint;
            effectiveAt: bigint;
        };
    };
} | {
    address: `0x${string}`;
    ok: false;
    /** Why the token could not be read (balanceOf or decimals reverted). */
    error: string;
};
/** Mirror of `BalancesResult`. `tokens` is present iff `tokens` was passed. */
interface AltanaBalancesResult {
    /** Native token balance in wei. */
    native: bigint;
    tokens?: AltanaTokenBalance[];
}
/**
 * Mirror of `RegisterSessionKeyResult`. `alreadyRegistered: true` means
 * nothing was submitted and no fee was paid (the call is idempotent).
 */
type AltanaRegisterSessionKeyResult = {
    alreadyRegistered: true;
} | ({
    alreadyRegistered: false;
} & AltanaExecuteResult);

/**
 * Permit2 AllowanceTransfer cleanup for Altana wallets (SRC-1609).
 *
 * A session approved as an ERC-1271 signer for Permit2 can sign a
 * `PermitSingle`. Once anyone submits it, the allowance is stored inside
 * Permit2 under the wallet (owner) and does not depend on the session any
 * more: revoking the checker or the session, or letting it expire, leaves
 * it live, and resetting the outer `approve(Permit2, x)` only pauses it
 * until the next re-approval. Permit2's `lockdown` zeroes such allowances.
 */

/** Default `eth_getLogs` block range per request. */
declare const DEFAULT_PERMIT2_LOG_CHUNK = 5000n;
/** A Permit2 token/spender pair of this wallet. */
interface AltanaPermit2Pair {
    token: `0x${string}`;
    spender: `0x${string}`;
}
/** A stored Permit2 (AllowanceTransfer) allowance that is still non-zero. */
interface AltanaPermit2Allowance extends AltanaPermit2Pair {
    amount: bigint;
    /** Unix seconds; Permit2 rejects pulls after it. */
    expiration: number;
    nonce: number;
}
/** Options for {@link scanPermit2Allowances} / `listPermit2Allowances`. */
interface AltanaListPermit2AllowancesOpts {
    /**
     * First block to scan. Must not be later than the block where Permit2 was
     * approved as the session's signature checker (record it from the
     * `approveX402SignatureChecker` receipt); an earlier block is only slower.
     */
    fromBlock: bigint;
    /** Last block to scan (default: the latest block). */
    toBlock?: bigint;
    /** Only these tokens (default: every token). */
    tokens?: readonly `0x${string}`[];
    /**
     * Client for the scan. Default: one on the network's `publicRpcUrl`.
     * Public BSC endpoints often limit `eth_getLogs`; pass a client on an
     * RPC that serves logs for the range.
     */
    client?: PublicClient;
    /** Blocks per `eth_getLogs` request (default 5 000). */
    chunkSize?: bigint;
}
/**
 * `permit2Cleanup` option of `revokeX402SignatureChecker` / `revokeSession`.
 * The cleanup fails unless the scanned range also shows the account's
 * approval of Permit2 as this session's signature checker.
 */
interface AltanaPermit2CleanupOpts extends AltanaListPermit2AllowancesOpts {
    /**
     * Spenders whose allowances are left untouched, e.g. a router the wallet
     * uses through Permit2 on purpose. A token that still has a kept
     * allowance also keeps its outer approval, since zeroing it would
     * disable the kept spender.
     */
    keepSpenders?: readonly `0x${string}`[];
}
/** What the revoke-time Permit2 cleanup found and submitted. */
interface AltanaPermit2CleanupResult {
    /** The live allowances that were locked down. */
    allowances: AltanaPermit2Allowance[];
    /** The live allowances left in place because of `keepSpenders`. */
    kept: AltanaPermit2Allowance[];
    /** The lockdown batch, or `null` when nothing was found. */
    lockdown: AltanaExecuteResult | null;
}
/**
 * Options of `revokeSession` and `revokeX402SignatureChecker` for the
 * Permit2 allowances the session signed (SRC-1609), which survive the
 * revoke. The session can sign one for any token.
 */
interface AltanaRevokeOpts {
    feeToken?: `0x${string}`;
    /**
     * The outer `approve(Permit2, 0)` reset run after the revoke, in one
     * batch with any lockdown; it needs no log scan. By default it covers
     * the chain's catalog tokens and the tokens of the allowances
     * `permit2Cleanup` found; `extraTokens` adds others the wallet approved
     * to Permit2. `false` skips it, which leaves the session's stored
     * allowances able to pull; the reset also pauses x402 for the wallet's
     * other sessions until `setPermit2Allowance` raises the approval again.
     */
    permit2Reset?: false | {
        extraTokens?: readonly `0x${string}`[];
    };
    /** Scan for the session's stored allowances and lock them down. */
    permit2Cleanup?: AltanaPermit2CleanupOpts;
    /** Client for the reads (default: the network's public RPC). */
    client?: PublicClient;
}
/**
 * A revoke result, with the Permit2 cleanup when one was requested and the
 * outer Permit2 approval reset (absent with `permit2Reset: false`).
 */
type AltanaRevokeResult = AltanaExecuteResult & {
    permit2Cleanup?: AltanaPermit2CleanupResult;
    permit2Reset?: AltanaPermit2ResetResult;
};
/**
 * Tokens whose outer `approve(Permit2, …)` a revoke set to 0. Without an
 * outer approval no stored Permit2 allowance can pull tokens, so this
 * disarms them without a log scan, but only for the tokens in `covered`.
 */
interface AltanaPermit2ResetResult {
    tokens: `0x${string}`[];
    /**
     * Tokens whose outer approval was read. A session-signed allowance for
     * any other token the wallet approved to Permit2 can still pull.
     */
    covered: `0x${string}`[];
    /** The batch (shared with a requested lockdown), or `null` when none was needed. */
    batch: AltanaExecuteResult | null;
}
/**
 * `permit2Cleanup` option of `setPermit2Allowance`: lock down the token's
 * stored Permit2 allowances in the same batch that raises its outer
 * approval, so an allowance a session signed earlier cannot come back.
 */
type AltanaPermit2ReapproveCleanupOpts = Omit<AltanaPermit2CleanupOpts, "tokens" | "fromBlock"> & {
    /**
     * First block to scan. Default: the wallet's first EIP-7702 delegation
     * ({@link findDelegationBlock}), before which no session can have been
     * approved. An explicit block must not be later: the wallet must have
     * had no code and no storage at `fromBlock - 1`.
     */
    fromBlock?: bigint;
};
/**
 * Options of a non-zero `setPermit2Allowance`: exactly one of
 * `permit2Cleanup` and `skipPermit2Cleanup: true` (no session of the wallet
 * was ever a Permit2 signature checker).
 */
type AltanaSetPermit2AllowanceOpts = {
    feeToken?: `0x${string}`;
} & ({
    permit2Cleanup: AltanaPermit2ReapproveCleanupOpts;
    skipPermit2Cleanup?: never;
} | {
    skipPermit2Cleanup: true;
    permit2Cleanup?: never;
});
/** A `setPermit2Allowance` result, with the lockdown when `permit2Cleanup` ran. */
type AltanaSetPermit2AllowanceResult = AltanaExecuteResult & {
    permit2Cleanup?: AltanaPermit2CleanupResult;
};
/**
 * The first block at which `wallet` was used as an account
 * ({@link usedAsAccountAt}): its first EIP-7702 delegation. No account
 * event, so no signature-checker approval, can precede it. Binary search
 * over historical state, so `client` must serve old state and
 * `eth_getProof`.
 */
declare function findDelegationBlock(client: PublicClient, wallet: `0x${string}`): Promise<bigint>;

/**
 * `AltanaX402Payer` — session-key x402 payments from an Altana wallet.
 *
 * Delegated payer (the {@link X402Payer} seam): the Altana SDK signs the
 * payment (`signX402Payment` → ERC-7739-nested ERC-1271 envelope, verified
 * on-chain by the approved checker), while this class owns the HTTP 402
 * loop AND the policy layer the SDK deliberately does not have —
 * per-request `maxPayment`, an optional cumulative `SessionBudgetTracker`,
 * and route selection pinned to the provider's chain. `fetchWithX402` is
 * NOT used: it re-fetches the challenge internally and accepts whatever
 * amount it sees, which would reopen the check-then-pay gap this SDK
 * closes everywhere else. Here the requirement that gets signed is the
 * same object this class validated.
 *
 * On-chain spend bound: session spend caps do NOT apply to Permit2 pulls
 * (the checker gate is independent of spend permissions — Altana docs), so
 * the wallet's outer Permit2 approvals are the only on-chain ceiling, every
 * token's: a checker-approved session can sign for any token approved to
 * Permit2. Keep the x402 one bounded via
 * `AltanaWalletProvider.setPermit2Allowance`, leave no other token approved
 * to Permit2, and treat the caps here as the in-process guard on top.
 *
 * One-time setup (admin, once per session): approve the checker
 * (`approveX402SignatureChecker`) and fund a bounded allowance
 * (`setPermit2Allowance`). Payments then need only the session.
 *
 * B402-merchant wire compatibility (field-verified against CMC, 2026-08-18):
 * the signed requirement carries the challenge's top-level `x402Version` and
 * `resource` (omitting either gets the envelope rejected before signature
 * checks), the paid retry sends the envelope under BOTH `X-PAYMENT` and
 * `PAYMENT-SIGNATURE` (part of the b402 merchant population reads only the
 * latter), and pre-0.7.0 `@altananetwork/sdk` envelopes are normalized
 * JSON-level ({@link normalizeX402PaymentHeader}) without touching the
 * signed bytes. The B402 facilitator verifies the ERC-1271 session
 * signature on the permit2 rails only (eip3009 still requires a 65-byte
 * EOA signature there).
 */

/** The x402 payment header (spec name, case-insensitive on the wire). */
declare const X_PAYMENT_HEADER = "X-PAYMENT";
/** Settlement metadata header on the paid response (base64 JSON). */
declare const X_PAYMENT_RESPONSE_HEADER = "X-PAYMENT-RESPONSE";
/** `"eip155:56"` → 56; known aliases; anything else → null. */
declare function chainIdFromX402Network(network: string): number | null;
/** Constructor options for {@link AltanaX402Payer}. */
interface AltanaX402PayerOptions {
    /**
     * `{tokenAddress: totalBaseUnits}` cumulative cap across this payer's
     * lifetime (same semantics as `X402Signer`'s `sessionBudget`). Missing
     * token → no cumulative cap; `request`'s `maxPayment` still applies. Pass
     * an existing tracker to share the cap across payer/signer instances.
     */
    sessionBudget?: Record<string, bigint> | SessionBudgetTracker;
    /**
     * Pin the payment token: only challenge routes whose `asset` equals
     * this address are considered, so no other token can leave the wallet
     * through this payer (same intent as `TwakX402Payer`'s
     * `expectedAsset`). No match on the chain → `X402NoPayableRouteError`.
     */
    expectedAsset?: string;
    /**
     * Pin the recipient: if the selected route's `payTo` differs from this
     * address the payer throws `X402RecipientMismatchError` before signing
     * (same semantics as `TwakX402Payer`'s `expectedPayTo`).
     */
    expectedPayTo?: string;
    /** Fetch implementation override (tests). Defaults to `globalThis.fetch`. */
    fetchImpl?: typeof fetch;
}
/**
 * Delegated x402 payer for a session-mode {@link AltanaWalletProvider}
 * (see module docstring). Construct via `provider.makeX402Payer()`.
 */
declare class AltanaX402Payer implements X402Payer {
    #private;
    readonly exactTransferMethods: readonly ["permit2-exact"];
    /** @internal Constructed by {@link AltanaWalletProvider.makeX402Payer}. */
    constructor(provider: AltanaWalletProvider, opts?: AltanaX402PayerOptions);
    /** Fetch the 402 challenge for `url` without paying (empty `accepts` when the endpoint answered non-402). */
    quote(url: string, opts?: {
        method?: string;
        body?: string;
    }): Promise<X402Quote>;
    /**
     * Atomically pay the caller-bound Permit2 route. The challenge is fetched
     * once; the exact raw entry validated below is the entry passed to Altana
     * for signing, so no second selection or quote/pay drift is possible.
     */
    requestExact(url: string, opts: X402ExactRequestOptions): Promise<X402ExactPaymentResult>;
    /**
     * Fetch `url`, paying the 402 challenge (once) if within `maxPayment`.
     *
     * The signed requirement is byte-identical to the one validated here —
     * no re-fetch between check and sign. A non-402 first answer returns
     * without paying (cache-hit semantics).
     */
    request(url: string, opts: {
        maxPayment: bigint;
        method?: string;
        body?: string;
    }): Promise<X402PaymentResult>;
}

/**
 * `AltanaWalletProvider` — a self-broadcasting wallet backed by the Altana
 * agentic-wallet relay, plus its `IntentExecutor`.
 *
 * Altana wallets are EIP-7702 accounts: the wallet address IS the admin
 * EOA, upgraded in place on first execute. An **admin** key manages the
 * wallet and grants on-chain-enforced session keys (call whitelist + spend
 * caps + expiry, committed to the public KeyStore registry); a **session**
 * key can only execute within its grant. This provider exposes both modes:
 *
 * - admin mode (`{ privateKey }` or `{ signer }`): full control —
 *   `grantSession` / `revokeSession` plus intent execution.
 * - session mode (`{ session }`): execution only, inside the grant. This
 *   is what an agent process runs with.
 *
 * Execution is relay-shaped, not signer-shaped: the relay builds,
 * broadcasts and fronts gas for a signed intent (recovering the fee from
 * the wallet in the same transaction), so this provider implements NO
 * `sign*` method — per the don't-override-to-raise discipline it simply
 * never declares `sign.*` capabilities — and `makeExecutor` returns an
 * {@link AltanaIntentExecutor} instead of the local build/sign/broadcast
 * path. All ERC-8004/8183 writes flow through the mechanical `Intent.call`
 * form (Altana executes arbitrary calls; no per-operation handlers).
 *
 * x402: session mode carries `x402.pay` via {@link AltanaX402Payer},
 * backed by `@altananetwork/sdk` >= 0.4.0's `signX402Payment` (an
 * ERC-7739-nested ERC-1271 envelope) after a one-time admin setup —
 * `approveX402SignatureChecker` + a bounded `setPermit2Allowance`. The
 * account's ERC-1271 still rejects raw digests (field-tested); the nested
 * envelope + checker whitelist is the supported path around that, so the
 * old dual-account workaround (separate x402 EOA) is no longer needed.
 * Admin mode has no `x402.pay`: the relay signs payments with session
 * keys only.
 *
 * The `@altananetwork/sdk` peer is loaded lazily on first backend use
 * (`./sdkLoader.js`); constructing the provider and reading
 * `address`/`describe()` never require it.
 */

/** Relay nonce races retry up to this many attempts (field-tested ~4). */
declare const ALTANA_NONCE_RETRY_TRIES = 4;
/** Delay between relay nonce-race retries (the relay view catches up in seconds). */
declare const ALTANA_NONCE_RETRY_DELAY_MS = 5000;
/** Options accepted by the {@link AltanaWalletProvider} constructor. */
interface AltanaWalletProviderOptions {
    /**
     * Altana deployment to talk to: the `"bnb-mainnet"` or `"bnb-testnet"`
     * preset (resolved to the SDK's own `BNB` / `BNB_TESTNET` config at
     * first backend use; the testnet preset requires `@altananetwork/sdk`
     * >= 0.5.0) or a custom `AltanaNetworkConfig`. Defaults to
     * `"bnb-mainnet"`.
     */
    network?: AltanaNetwork;
    /** Admin mode: the admin EOA's private key (hex, with or without `0x`). */
    privateKey?: string;
    /**
     * Admin mode with a custom signer (`privateKey` or `injected` type).
     * Passkey signers are rejected: their wallet address is only known after
     * an async `createWallet`, which breaks the synchronous `address`
     * contract — drive those through the Altana SDK directly.
     */
    signer?: AltanaSigner;
    /** Session mode: a granted (or `deserializeSession`-restored) session. */
    session?: AltanaSession;
    /** Nonce-race retry tuning (tests use `delayMs: 0`). */
    nonceRetry?: {
        tries?: number;
        delayMs?: number;
    };
}
/** Options accepted by {@link AltanaWalletProvider.grantSession}. */
interface AltanaGrantSessionProviderOpts {
    permissions: AltanaSessionPermissions;
    /** Unix epoch seconds. */
    expiry: number;
    /**
     * Omit to let the SDK generate a fresh secp256k1 session signer. A passkey
     * (WebAuthn/P256) session must be revoked with this provider's
     * {@link AltanaWalletProvider.revokeSession}: `@altananetwork/sdk`'s own
     * `revokeSession` (0.5.1 through 0.9.0) derives the revocation key as
     * secp256k1 and cannot remove it.
     */
    sessionSigner?: AltanaSigner;
    /**
     * Register the session's public key in the KeyStore registry (default
     * true; the registration is what costs the ~$0.50 fee). `false` grants
     * an **ephemeral** session (SDK >= 0.5.0): identical enforcement —
     * permissions/expiry live in the account either way — but invisible to
     * KeyStore readers such as `verify_authorization`, so third parties
     * cannot confirm the key's authority on-chain. Right for short-lived
     * x402 payment keys; wrong wherever a counterparty checks the registry.
     * Upgrade one later with {@link AltanaWalletProvider.registerSessionKey}.
     */
    register?: boolean;
    feeToken?: `0x${string}`;
}
/** Options accepted by {@link AltanaWalletProvider.adminFromKeystore}. */
interface AltanaAdminFromKeystoreOpts {
    /** Password for the encrypted EVM keystore. */
    password: string;
    /** Keystore address to load (auto-selects when exactly one exists). */
    address?: string;
    /** Override the keystore directory (default `~/.bnbagent/wallets/`). */
    walletsDir?: string;
    network?: AltanaNetwork;
    /**
     * `true` (default) follows EVMWalletProvider's get-or-create flow: with no
     * `address` and an empty keystore directory, a new admin key is created,
     * persisted and reported with a warning. Pass `false` (or an explicit
     * `address`) in production, so a wrong or empty directory throws instead
     * of silently making a fresh key the wallet's admin.
     */
    create?: boolean;
}
/** Options accepted by {@link AltanaWalletProvider.sessionFromEnv}. */
interface AltanaSessionFromEnvOpts {
    network?: AltanaNetwork;
    nonceRetry?: {
        tries?: number;
        delayMs?: number;
    };
}
/**
 * Wallet provider for Altana agentic wallets (see module docstring).
 *
 * Capabilities: `broadcast.self`, `calls.arbitrary`, `intents.erc8004`,
 * `intents.erc8183`; session mode adds `x402.pay` (SDK >= 0.4.0). Never
 * any `sign.*`.
 */
declare class AltanaWalletProvider extends WalletProvider {
    #private;
    static readonly kind = "altana";
    /**
     * Altana requires a trusted admin to pre-provision a bounded Commerce
     * allowance (see {@link setErc8183Allowance}), so SDK-side allowance
     * management in `ERC8183Client.fund` must be skipped — that path would call
     * `sendTx` → `signTransaction`, which this wallet does not have.
     */
    readonly fundBundlesApproval = true;
    protected readonly extraCapabilities: ReadonlySet<string>;
    constructor(opts: AltanaWalletProviderOptions);
    /** `"admin"` (can grant/revoke sessions) or `"session"` (execute only). */
    get mode(): "admin" | "session";
    /**
     * The wallet's on-chain address. EIP-7702 makes this the admin EOA
     * itself; in session mode it is the granted session's `walletAddress`.
     */
    get address(): `0x${string}`;
    /**
     * Admin mode from an encrypted Keystore V3 file on disk — reuses
     * {@link EVMWalletProvider}'s keystore handling (scrypt + AES-128-CTR,
     * `~/.bnbagent/wallets/`) so one keystore can back both the local-signing
     * and the Altana identity of the same EOA. Follows EVMWalletProvider's
     * get-or-create flow unless `create: false`: a missing keystore is created
     * and persisted, with a warning.
     */
    static adminFromKeystore(opts: AltanaAdminFromKeystoreOpts): AltanaWalletProvider;
    /**
     * Session mode from the environment: `ALTANA_SESSION` (the serialized
     * session JSON, wins when both are set) or `ALTANA_SESSION_FILE` (path
     * to it). The payload contains the session private key — treat the file
     * like key material (mode 0600, never commit).
     */
    static sessionFromEnv(opts?: AltanaSessionFromEnvOpts): Promise<AltanaWalletProvider>;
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
    grantSession(opts: AltanaGrantSessionProviderOpts): Promise<AltanaSession>;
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
    registerSessionKey(session: AltanaSession, opts?: {
        feeToken?: `0x${string}`;
    }): Promise<AltanaRegisterSessionKeyResult>;
    /**
     * On-chain balances for this wallet: native BNB, plus any `tokens`
     * (ERC-20) requested. BEP-677 scaled-UI-amount tokens are detected via
     * ERC-165 by the SDK and their `display`/`scaled` values carry the
     * ui-multiplier; `raw` is always the unscaled `balanceOf` that
     * transfers and allowances operate on. Works in both modes (pure read —
     * no relay submission, no queue). Requires `@altananetwork/sdk` >=
     * 0.4.0; the `tokens` option requires >= 0.5.0.
     */
    balances(opts?: {
        tokens?: readonly `0x${string}`[];
    }): Promise<AltanaBalancesResult>;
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
    revokeSession(session: AltanaSession | `0x${string}`, opts?: AltanaRevokeOpts): Promise<AltanaRevokeResult>;
    /**
     * Self-broadcasting wallets are their own executor: returns an
     * {@link AltanaIntentExecutor} bound to this provider and `context`.
     * Requires no `sign.transaction` — the relay owns build/broadcast.
     */
    makeExecutor(context: ExecutionContext): IntentExecutor;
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
    makeX402Payer(payerKwargs?: Record<string, unknown>): AltanaX402Payer;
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
    sessionQuoteSigner(): QuoteSigner;
    /**
     * Trusted setup for quote verification: authorize `checker` (normally the
     * ERC-8183 Commerce/verifier contract) to call this session's ERC-1271
     * validation path. Admin mode only; the agent never needs the admin EOA.
     *
     * Revoking the session/checker later prevents current-state acceptance but
     * does not invalidate a quote already verified at its `JobFunded`
     * acceptance block via `verifyQuoteSignature({ blockNumber })`.
     */
    approveQuoteSignatureChecker(session: AltanaSession, checker: `0x${string}`, opts?: {
        feeToken?: `0x${string}`;
    }): Promise<AltanaExecuteResult>;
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
    approveX402SignatureChecker(session: AltanaSession, opts?: {
        checker?: `0x${string}`;
        feeToken?: `0x${string}`;
        client?: PublicClient;
    }): Promise<AltanaExecuteResult & {
        blockNumber: bigint;
    }>;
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
    revokeX402SignatureChecker(session: AltanaSession, opts?: AltanaRevokeOpts & {
        checker?: `0x${string}`;
    }): Promise<AltanaRevokeResult>;
    /**
     * Stored Permit2 (AllowanceTransfer) allowances this wallet granted since
     * `fromBlock` that are still non-zero, from Permit2's `Permit` and
     * `Approval` events. Includes allowances a session signed as a Permit2
     * signature checker, which outlive the checker, the session and its
     * expiry (SRC-1609), and any the admin set itself. Pure read; works in
     * both modes. Requires `@altananetwork/sdk` >= 0.4.0.
     */
    listPermit2Allowances(opts: AltanaListPermit2AllowancesOpts): Promise<AltanaPermit2Allowance[]>;
    /**
     * Zero stored Permit2 allowances with Permit2's `lockdown` (admin), in one
     * atomic relay batch. `zeroOuterAllowance` also sets `approve(Permit2, 0)`
     * on every token in `pairs`. A locked-down allowance stays zero when the
     * outer Permit2 approval is raised again. Returns `null` without
     * submitting when `pairs` is empty.
     */
    lockdownPermit2Allowances(pairs: readonly AltanaPermit2Pair[], opts?: {
        zeroOuterAllowance?: boolean;
    }): Promise<AltanaExecuteResult | null>;
    /**
     * One-time x402 setup, step 2 of 2 (admin): `approve(Permit2, amount)`
     * on `token` through the relay. BOUNDED by design — session spend caps
     * do not apply to Permit2 pulls (the checker gate is independent of
     * spend permissions), so this allowance, with any other outer Permit2
     * approval of the wallet, is the on-chain ceiling on what a leaked
     * session key can pull: as a Permit2 checker it can sign for any token
     * approved to Permit2. Size it like the old dedicated-EOA balance; top
     * it up or zero it (amount = 0n) as needed.
     * The relay races nothing here (admin queue applies as usual).
     *
     * Any non-zero `amount` also re-arms every stored Permit2 allowance a
     * session signed earlier for `token` (SRC-1609), so it needs one of:
     * - `permit2Cleanup`: scan `token`'s stored allowances from the wallet's
     *   first EIP-7702 delegation, which the call finds itself (or from an
     *   explicit `fromBlock` no later than that), and submit their
     *   `lockdown` and the approval in one batch. `client` must serve
     *   historical state, `eth_getProof` and those logs, and the scan must
     *   show a Permit2 signature-checker approval, or nothing is submitted.
     * - `skipPermit2Cleanup: true`: no session of this wallet was ever a
     *   Permit2 signature checker.
     *
     * Otherwise, and for `amount = 0n`, delegates to the SDK's
     * `approveTokenForPermit2` with an explicit `amount` (bounded-allowance
     * support confirmed by the Altana team).
     */
    setPermit2Allowance(token: `0x${string}`, amount: 0n, opts?: {
        feeToken?: `0x${string}`;
    }): Promise<AltanaSetPermit2AllowanceResult>;
    setPermit2Allowance(token: `0x${string}`, amount: bigint, opts: AltanaSetPermit2AllowanceOpts): Promise<AltanaSetPermit2AllowanceResult>;
    /**
     * Admin-only ERC-8183 setup: provision a bounded token allowance for the
     * Commerce contract before handing a session key to an agent.
     *
     * Session permissions never include ERC-20 `approve`: an allowance created
     * by a leaked session key would survive expiry/revocation and escape the
     * session spend cap. Keep `amount` no higher than the session's token cap,
     * and set it back to zero when the session is revoked.
     */
    setErc8183Allowance(token: `0x${string}`, commerce: `0x${string}`, amount: bigint): Promise<AltanaExecuteResult>;
    /**
     * Submit a batch of calls through the relay as ONE atomic intent, on the
     * provider's serial queue with nonce-race retry. Dispatches the admin or
     * session path by construction mode.
     *
     * @internal Used by {@link AltanaIntentExecutor}.
     */
    _relayExecute(calls: readonly AltanaCall[], label: string, feeToken?: `0x${string}`): Promise<AltanaExecuteResult>;
    /**
     * Resolve (and cache forever) the ERC-8183 kernel's payment token via
     * the execution context's PublicClient. The fund intent does not carry
     * the token address — it is immutable on the kernel, so one read per
     * kernel per provider suffices.
     *
     * @internal Used by {@link AltanaIntentExecutor}.
     */
    _paymentTokenFor(client: PublicClient, commerce: `0x${string}`, abi: Abi): Promise<`0x${string}`>;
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
    _signX402Payment(requirement: Record<string, unknown>): Promise<AltanaSignX402PaymentResult>;
    /**
     * The chain this provider pays x402 on (route-selection pin).
     *
     * @internal Used by {@link AltanaX402Payer}.
     */
    _x402ChainId(): Promise<number>;
}
/**
 * Executes {@link Intent}s through the Altana relay.
 *
 * Consumes the intent's mechanical `call` form (protocol-agnostic, like
 * `LocalExecutor`) with ONE semantic special case: an `erc8183.fund`
 * intent verifies that a trusted admin pre-provisioned enough bounded token
 * allowance for Commerce. Session keys can call `fund`, but can never create
 * or enlarge an ERC-20 allowance that would outlive session revocation.
 *
 * The relay result carries no receipt, so the executor waits for one via
 * the context's PublicClient with the shared
 * `waitForReceiptAndInterpret` — success/revert/timeout semantics are
 * byte-identical to the local signing path (callers already parse
 * `result.receipt.logs`, which works because a 7702 batch's inner logs
 * carry the emitting contract's address).
 */
declare class AltanaIntentExecutor implements IntentExecutor {
    #private;
    constructor(provider: AltanaWalletProvider, context: ExecutionContext);
    execute(intent: Intent): Promise<TxResult>;
}

/**
 * Confirming twak's `x402 request` pre-signing prompt instead of `--yes`.
 * Port of the prompt handling in `python/bnbagent/wallets/twak_provider.py`.
 *
 * twak v0.20.0 re-fetches the 402 challenge before paying. With `--yes`
 * it signs whatever that re-fetched challenge asks for (up to
 * `--max-payment`); without it, it prints the final amount, token
 * contract, network and recipient to stderr (dist/index.js
 * makeReadlineConfirm) and signs only after reading `y` on stdin.
 */
/**
 * The payment terms a caller has already validated for one x402 request.
 * `asset`, `network` and `payTo` must match twak's prompt exactly; `amount`
 * is the most twak may sign (a lower final amount is confirmed).
 */
interface TwakPaymentTerms {
    amount: bigint;
    asset: string;
    network: string;
    payTo: string;
}
/**
 * twak was about to sign terms other than the validated ones. The provider
 * answered `n`, so no payment authorization was signed or sent. `field` is
 * `"amount"`, `"asset"`, `"network"`, `"payTo"` or `"prompt"`
 * (unrecognised prompt).
 */
declare class TwakPaymentTermsMismatchError extends Error {
    readonly field: "amount" | "asset" | "network" | "payTo" | "prompt";
    readonly expected: string;
    readonly actual: string;
    constructor(field: "amount" | "asset" | "network" | "payTo" | "prompt", expected: string, actual: string);
}
/**
 * A paid x402 request failed before twak could send a payment: before the
 * provider confirmed twak's prompt, or twak reported the payment cancelled
 * / Permit2 approval required. `error` is the underlying failure.
 */
declare class TwakPaymentNotSentError extends Error {
    readonly error: Error;
    constructor(error: Error);
}
/**
 * A paid x402 request failed after the provider confirmed the payment.
 * twak may already have sent the signed authorization, so the payment can
 * still settle. Reconcile with the merchant before retrying.
 */
declare class TwakPaymentStateUnknownError extends Error {
    constructor(message: string, opts?: {
        cause?: unknown;
    });
}

/**
 * `TwakX402Payer` — delegated x402 payments through the twak CLI. Port of
 * `python/bnbagent/x402/twak.py`.
 *
 * This is the SDK-primitives guard layer of the three-layer defense in
 * depth: the application policy layer (host allowlists, USD budgets) sits
 * above and calls this payer; twak's own `--max-payment` hard cap sits
 * below — the per-call cap is therefore enforced **twice by design**.
 * `SigningPolicy` itself cannot run on this path (the EIP-712 payload is
 * built, signed and discarded inside the twak process), so each of its
 * rules has a semantic equivalent in the quote-terms precheck: domain ↔
 * `asset`, validity window ↔ `maxTimeoutSeconds`.
 */

/**
 * Default cap on the challenge's claimed `maxTimeoutSeconds` (design
 * F-2). Deliberately wider than SigningPolicy's 600s window:
 * field-verified endpoints advertise 3600s, and on the twak path the
 * *actual* signing validity window is set by twak internally — this
 * check only constrains what the challenge claims.
 */
declare const DEFAULT_MAX_TIMEOUT_SECONDS = 3600;
/** Constructor options for {@link TwakX402Payer}. */
interface TwakX402PayerOptions {
    /**
     * `{tokenAddress: totalBaseUnits}` cumulative spend caps, keyed by
     * token (asset) address — same semantics as `X402Signer`'s
     * `sessionBudget`. An existing {@link SessionBudgetTracker} may be
     * passed instead to share one budget across payers/signers.
     */
    sessionBudget?: Record<string, bigint> | SessionBudgetTracker;
    /** Trusted recipient anchor; the quoted `payTo` must byte-equal it. */
    expectedPayTo: string;
    /**
     * The quoted `asset` must equal this trusted token address (for
     * EIP-3009 the asset IS the EIP-712 `verifyingContract` — this is the
     * SigningPolicy domain allowlist relocated to the quote terms).
     */
    expectedAsset: string;
    /** Reject challenges claiming a wider payment window (default 3600s). */
    maxTimeoutSeconds?: number;
}
/**
 * X402Payer backed by the twak CLI's built-in x402 client (see module
 * docstring). Construct via `TWAKProvider.makeX402Payer()`.
 */
declare class TwakX402Payer implements X402Payer {
    #private;
    constructor(provider: TWAKProvider, opts: TwakX402PayerOptions);
    /**
     * Fetch the 402 challenge for `url`. Read-only: never triggers wallet
     * creation (the provider's `x402Quote` skips the existence check).
     */
    quote(url: string, opts?: {
        method?: string;
        body?: string;
    }): Promise<X402Quote>;
    /**
     * Fetch `url`, paying up to `maxPayment` atomic units.
     *
     * Flow: quote → pick route → five-point precheck → reserve budget →
     * `twak x402 request` pinned to the prechecked route → result built
     * from the quoted terms (the CLI surfaces no settlement receipt).
     *
     * TOCTOU note: twak re-discovers the challenge between our quote and
     * its payment. `--prefer-network`/`--prefer-asset`/`--prefer-method` pin
     * the route and `--max-payment` is set to the prechecked quoted amount
     * (not `maxPayment`), so twak cannot pay more than the amount the session
     * budget reserved. twak's pre-signing prompt is then confirmed only if
     * its final amount, asset, network and payTo equal the prechecked ones
     * (a drifted route throws before anything is signed).
     *
     * Budget: the reservation is released only when no payment can have
     * been sent (twak failed before the confirmation, reported the payment
     * cancelled / Permit2 approval required, or, on the verified twak
     * release, returned a response without asking to sign). Once the payment was
     * confirmed, a failure keeps the amount reserved and throws
     * `TwakPaymentStateUnknownError`; a paid response is returned verbatim,
     * even if its body reports an error.
     */
    request(url: string, opts: {
        maxPayment: bigint;
        method?: string;
        body?: string;
        preferMethod?: string;
        autoApprove?: boolean;
    }): Promise<X402PaymentResult>;
}

/**
 * `TWAKProvider` — a self-broadcasting wallet backed by the `twak` CLI.
 *
 * The Trust Wallet Agent Kit (`twak`) CLI owns the full build + sign +
 * broadcast lifecycle and exposes only high-level *intent* commands
 * (`erc8004 register`, `erc8183 create-job`, …) plus message signing. It
 * therefore integrates at the **intent layer**: `TWAKProvider` is both a
 * {@link WalletProvider} (it has an address and can sign messages) and an
 * {@link IntentExecutor} (it is its own execution backend). Port of
 * `python/bnbagent/wallets/twak_provider.py` against the same twak
 * v0.20.0 minimum; the capability reference is `docs/twak.md`.
 *
 * Key custody lives entirely inside twak (its keystore + OS keychain).
 * The agent's on-chain identity is the twak wallet address, read from the
 * CLI. Prerequisites (one-time, the caller's responsibility): the CLI
 * installed, API credentials (`twak init` / `TWAK_ACCESS_ID` +
 * `TWAK_HMAC_SECRET`), a wallet, and a reachable password
 * (`TWAK_WALLET_PASSWORD` or the OS keychain) — twak resolves all of
 * these itself; this provider never passes secrets on argv.
 *
 * Node-native niceties over the Python port:
 * - twak is an npm package, so the default binary resolution prefers the
 *   project-local `node_modules/.bin/twak` (add `@trustwallet/cli` as a
 *   dependency — no global install needed) before falling back to PATH.
 * - Every operation shells out **asynchronously** (`execFile`), so a
 *   multi-second broadcast never blocks the event loop. The one sync
 *   surface is the base-class `address` getter / `exists()` probe, which
 *   runs a single cached `wallet address` lookup on first access.
 *
 * Gas: twak sponsors mainnet broadcasts automatically; when the execution
 * context carries a paymaster, its URL is forwarded to every write as
 * `--paymaster-url` (twak >= v0.20.0, REQ-2) so sponsored `bsctestnet`
 * writes work — without one, testnet self-pays.
 */

/** Default per-CLI-invocation timeout. */
declare const DEFAULT_TWAK_TIMEOUT_MS = 120000;
/**
 * twak release line whose `x402 request` pre-signing prompt the SDK parses
 * and has verified against the real CLI (tests/twakRealCli.test.ts). Paid
 * requests with `expectedTerms` refuse other releases unless the provider was
 * built with `allowUnverifiedCliVersion: true`.
 */
declare const TWAK_X402_VERIFIED_CLI = "0.20";
/**
 * SDK network preset name → twak CLI chain key. The single source of this
 * mapping — use it instead of hand-rolling the `bsc-testnet` →
 * `bsctestnet` translation.
 */
declare const TWAK_CHAIN_FOR_NETWORK: Readonly<Record<string, string>>;
/**
 * The default twak binary: the project-local `node_modules/.bin/twak`
 * when present (twak installed as a dependency — the recommended Node
 * setup), otherwise `"twak"` from PATH.
 */
declare function resolveTwakBin(cwd?: string): string;
/** Options accepted by the {@link TWAKProvider} constructor. */
interface TWAKProviderOptions {
    /**
     * twak chain key — `"bsc"` (mainnet, default) or `"bsctestnet"`.
     * ERC-8004/8183 are deployed on both. (The spec's `bsc-testnet`
     * spelling is rejected by the real CLI — see
     * {@link TWAK_CHAIN_FOR_NETWORK}.)
     */
    chain?: string;
    /** Path to (or name of) the twak executable. Default: {@link resolveTwakBin}. */
    twakBin?: string;
    /** Per-command timeout in milliseconds. Default 120 000. */
    timeoutMs?: number;
    /**
     * When set, every twak subprocess runs with `HOME=<home>` so twak
     * resolves its state under `<home>/.twak` instead of the OS user's home
     * (Node's `os.homedir()` reads `$HOME` — field-verified). Solves
     * read-only code mounts (materialize into a writable dir), multi-agent
     * isolation on one OS user, and test isolation. See
     * `materializeTwakHome` for feeding it from a secret bundle.
     */
    home?: string;
    /**
     * Pin the wallet's on-chain identity: the first successful address
     * lookup is compared case-insensitively and a mismatch throws
     * {@link WalletIdentityMismatch} before any state-changing operation
     * (INV-4).
     */
    expectedAddress?: string;
    /**
     * Secondary-confirmation seam for sponsored receipt timeouts; tests
     * replace the real multi-RPC probe. Default: {@link confirmTxUnseen}.
     */
    confirmTxUnseen?: (hash: `0x${string}`, opts: RelayVerifierOpts) => Promise<SecondaryConfirmation>;
    /**
     * `true` (default, dev-machine parity with `EVMWalletProvider`): a
     * missing wallet is created lazily on the first operation. Deployments
     * must pass `false`: the wallet may only come from materialization
     * (`materializeTwakHome`, fed from the `TWAK_WALLET_JSON` bundle key)
     * and a missing wallet throws instead of silently minting a new
     * on-chain identity (INV-4).
     */
    autoCreate?: boolean;
    /**
     * Confirm x402 payments with a twak release other than
     * {@link TWAK_X402_VERIFIED_CLI}. Off by default: the payment check reads
     * twak's pre-signing prompt, whose wording or meaning a new release may
     * change. A prompt that no longer parses is still declined either way.
     * Setting `BNBAGENT_TWAK_ALLOW_UNVERIFIED_CLI=1` has the same effect
     * without a code change.
     */
    allowUnverifiedCliVersion?: boolean;
}
/**
 * Wallet + execution backend delegating to the `twak` CLI (see the module
 * docstring). Capabilities: `sign.message` (auto-derived from the
 * override), `broadcast.self`, `intents.erc8004`, `intents.erc8183`,
 * No `x402.pay` until {@link TwakX402Payer} implements `requestExact`
 * (quote/`request` remain available via {@link TWAKProvider.makeX402Payer}).
 * No `sign.transaction` / `sign.typed_data` — twak exposes no raw-tx or
 * generic EIP-712 primitive (design decision P0); use the EVM wallet for
 * those.
 */
declare class TWAKProvider extends WalletProvider implements IntentExecutor {
    #private;
    static readonly kind = "twak";
    readonly fundBundlesApproval = true;
    protected readonly extraCapabilities: ReadonlySet<string>;
    constructor(opts?: TWAKProviderOptions);
    /** The twak chain key this provider is pinned to. */
    get chain(): string;
    /** Run `twak <args> --json` asynchronously and return the parsed envelope. */
    _run(args: string[]): Promise<Record<string, unknown>>;
    /**
     * The twak wallet address (cached after first lookup). The first access
     * runs a **synchronous** CLI lookup (base-class contract: `address` is
     * a sync getter) — any async operation before it warms the cache.
     */
    get address(): `0x${string}`;
    get keyLocation(): string;
    /**
     * True if twak reports a configured wallet (best-effort, sync — the
     * base contract). The CLI exits 0 even when no wallet is configured, so
     * the `agentWallet` field is the actual signal; any failure is treated
     * as "does not exist" rather than raising.
     */
    exists(): boolean;
    /**
     * Sign a message via `twak wallet sign-message` (EIP-191, text
     * semantics — twak >= v0.19.1 signs the input as text always). Three
     * adaptations over the raw CLI output (gaps S-4): `0x` normalization,
     * a client-side EIP-191 digest, and an ecrecover self-check against the
     * wallet address — we compute the digest but twak produced the
     * signature, so the recovery round-trip is the only runtime proof both
     * sides agree on the message bytes.
     */
    signMessage(message: string): Promise<SignatureResult>;
    /**
     * Fetch the x402 payment challenge for `url` (read-only, no payment).
     * Deliberately NO ensure here (design F-3): a quote is a wallet-less
     * challenge fetch and must never trigger the existence check.
     */
    x402Quote(url: string, opts?: {
        method?: string;
        body?: string;
    }): Promise<Record<string, unknown>>;
    /**
     * Make a paid x402 request via `twak x402 request` (twak builds, signs
     * and settles the payment). `maxPayment` is the hard per-payment cap
     * twak itself enforces; the `prefer*` options pin the challenge route
     * (TOCTOU backstop between a prior quote and this request). On success
     * the JSON is the paid endpoint's response body verbatim, with no
     * payment-receipt metadata (gaps S-7).
     *
     * With `expectedTerms` (what {@link TwakX402Payer} always passes),
     * `--yes` is omitted: twak re-fetches the challenge and shows the final
     * amount, token contract, network and recipient before signing, and the
     * provider confirms only if the recipient, token contract and network
     * equal `expectedTerms` and the amount is not above it (throwing
     * {@link TwakPaymentTermsMismatchError} otherwise). `onConfirm` receives
     * the terms twak is about to sign, with the final amount. Without
     * `expectedTerms`, twak auto-confirms whatever the re-fetched challenge
     * asks for, up to `maxPayment`.
     *
     * Exit 0 returns the endpoint body verbatim (any JSON, including bodies
     * with their own `error` field). With `expectedTerms`, failures throw
     * {@link TwakPaymentNotSentError} (wrapping the cause) when no payment
     * can have been sent, or {@link TwakPaymentStateUnknownError} once the
     * payment was confirmed.
     */
    x402Request(url: string, opts: {
        maxPayment: bigint | number | string;
        method?: string;
        body?: string;
        preferNetwork?: string;
        preferMethod?: string;
        preferAsset?: string;
        autoApprove?: boolean;
        expectedTerms?: TwakPaymentTerms;
        /** Receives the terms twak is about to sign (final amount) before `y`. */
        onConfirm?: (terms: TwakPaymentTerms) => void;
    }): Promise<unknown>;
    /**
     * Delegated x402 payer: twak builds/signs/settles the payment while the
     * payer enforces the SDK-side policy (recipient/asset pinning, per-call
     * cap precheck, session budget). `payerKwargs` are forwarded verbatim.
     */
    makeX402Payer(payerKwargs?: Record<string, unknown>): TwakX402Payer;
    /**
     * This wallet broadcasts its own transactions, so it *is* its own
     * executor. It does not use the web3 `context` client to broadcast, but
     * retains it to reconcile a relay hash after twak's receipt timeout. A
     * paymaster IS honoured (twak v0.20.0, REQ-2): its URL is forwarded to
     * every write command as `--paymaster-url`. Because the executor is the
     * provider itself, the latest `makeExecutor` context wins — the supported
     * shape is one client per provider (which is how the facades construct
     * them).
     */
    makeExecutor(context: ExecutionContext): IntentExecutor;
    /** Execute a high-level intent by delegating to the twak CLI. */
    execute(intent: Intent): Promise<TxResult>;
    /** `--paymaster-url <url>` when the execution context carried one (v0.20.0, REQ-2). */
    _paymasterArgs(): string[];
    /** Canonical executor result envelope for a twak write command. */
    _txResult(data: Record<string, unknown>, extra?: Record<string, unknown>): TxResult;
    /** Run `twak erc8183 <command> <jobId> [extra…] --chain <chain>`. */
    _erc8183(command: string, jobId: unknown, ...extra: string[]): Promise<TxResult>;
    /** @internal shared by the erc8004 handlers. */
    _erc8004(args: string[]): Promise<Record<string, unknown>>;
}

/**
 * Turnkey Wallet Provider — remote signing, keys in AWS Nitro Enclaves.
 *
 * A pure signer over Turnkey's hosted key-management API
 * (https://docs.turnkey.com): the private key is generated and held inside
 * Turnkey's enclave and never leaves it; every sign call is an
 * authenticated HTTPS round-trip stamped by a locally held P-256 API key
 * pair. No key material ever exists on this machine.
 *
 * Operational constraints that shaped this implementation:
 *
 * - **Every successful signature is billed** (free tier: 25/month at
 *   1 request/second; pay-as-you-go $0.10/signature). All client-side
 *   guards (SigningPolicy, chain-id pinning, input validation) run BEFORE
 *   the API call so a refusal never costs quota.
 * - **Root API keys bypass ALL Turnkey server-side policies** (root
 *   quorum). Production deployments must use a non-root API user plus an
 *   explicit ALLOW policy; this cannot be detected client-side.
 * - **Broadcast is not included** (managed broadcast is a paid feature).
 *   The provider only signs; the default `LocalExecutor` broadcasts over
 *   the SDK's own RPC, and the MegaFuel paymaster path works unchanged.
 * - **EIP-712 domain-stripping trap** (`@turnkey/viem` ≤0.14.34, probe
 *   finding 2026-07-24): when the `types` object passed to the Turnkey
 *   account lacks an explicit `EIP712Domain` entry, viem's
 *   `serializeTypedData` silently serializes the domain as `{}` — the
 *   signature succeeds, is billed, and binds an EMPTY domain (unverifiable
 *   / replayable across domains). {@link TurnkeyWalletProvider.signTypedData}
 *   therefore always injects the full `EIP712Domain` type into the enclave
 *   payload. The injection is idempotent, so it stays safe if upstream
 *   fixes the default.
 */

/** Default Turnkey API host. */
declare const TURNKEY_API_BASE_URL_DEFAULT = "https://api.turnkey.com";
/** Constructor options for {@link TurnkeyWalletProvider}. */
interface TurnkeyWalletProviderOptions {
    /** Turnkey organization id (dashboard → settings). */
    organizationId: string;
    /**
     * The wallet account to sign with — MUST be the account's Ethereum
     * address (`0x` + 40 hex chars), not a Turnkey wallet id or private-key
     * id. Constraining to the address keeps {@link TurnkeyWalletProvider.address}
     * synchronous and avoids a lookup round-trip.
     */
    signWith: string;
    /** P-256 API key public component (dashboard → API keys). */
    apiPublicKey: string;
    /** P-256 API key private component. A client credential — never leaves this process. */
    apiPrivateKey: string;
    /** API host override (default {@link TURNKEY_API_BASE_URL_DEFAULT}). */
    apiBaseUrl?: string;
    /**
     * When set, {@link TurnkeyWalletProvider.signTransaction} refuses any
     * transaction whose `chainId` differs — fail-closed BEFORE the billable
     * API call.
     */
    expectedChainId?: number;
    /**
     * Policy applied to every {@link TurnkeyWalletProvider.signTypedData}
     * call, BEFORE the billable API call. Defaults to
     * {@link SigningPolicy.strictDefault}. This client-side gate is the first
     * of two layers — Turnkey's server-side policy engine is the second (and
     * is bypassed entirely for root API users).
     */
    signingPolicy?: SigningPolicy;
}
/** Options accepted by {@link TurnkeyWalletProvider.fromEnv}. */
interface TurnkeyFromEnvOptions {
    expectedChainId?: number;
    signingPolicy?: SigningPolicy;
}
/**
 * Wallet provider backed by Turnkey's remote enclave signing service.
 *
 * A pure signer: implements the three `sign*` methods (capabilities derive
 * automatically) and inherits the default `LocalExecutor` path, so ERC-8004
 * / ERC-8183 writes, x402 payments (via `X402Signer`) and MegaFuel
 * sponsorship all work without Turnkey-specific wiring.
 *
 * Construction is cheap and offline — the Turnkey packages load and the
 * signing account is built lazily on the first sign call.
 *
 * ```ts
 * const wallet = TurnkeyWalletProvider.fromEnv({ expectedChainId: 97 });
 * const sig = await wallet.signMessage("hello"); // 1 billed signature
 * ```
 */
declare class TurnkeyWalletProvider extends WalletProvider {
    #private;
    static readonly kind: string;
    protected readonly extraCapabilities: ReadonlySet<string>;
    constructor(opts: TurnkeyWalletProviderOptions);
    /**
     * Build a provider from the `TURNKEY_*` environment variables:
     * `TURNKEY_API_PUBLIC_KEY`, `TURNKEY_API_PRIVATE_KEY`, `TURNKEY_ORG_ID`,
     * `TURNKEY_SIGN_WITH` (required) and `TURNKEY_API_BASE_URL` (optional).
     */
    static fromEnv(opts?: TurnkeyFromEnvOptions): TurnkeyWalletProvider;
    get address(): `0x${string}`;
    get keyLocation(): string;
    /** The SigningPolicy currently enforcing {@link signTypedData} calls. */
    get signingPolicy(): SigningPolicy;
    /** The chain id this provider is pinned to, if any. */
    get expectedChainId(): number | undefined;
    /**
     * Sign a message using EIP-191 personal sign.
     *
     * The digest is hashed locally and blind-signed by the enclave
     * (`HEXADECIMAL` + `NO_OP`), so Turnkey's server-side policies cannot see
     * the message content — content-level control lives in this SDK's
     * client-side policy layer.
     */
    signMessage(message: string): Promise<SignatureResult>;
    /**
     * Sign EIP-712 typed data after passing the configured
     * {@link SigningPolicy} — the policy check runs BEFORE the billable API
     * call, so a refusal costs no quota.
     *
     * The full typed-data document goes to the enclave
     * (`PAYLOAD_ENCODING_EIP712`), where server-side policies can filter on
     * `eth.eip_712.domain` / `primary_type` / `message`.
     */
    signTypedData(domain: TypedDataDomain, types: Record<string, {
        name: string;
        type: string;
    }[]>, message: Record<string, unknown>): Promise<SignatureResult>;
    /**
     * Sign a transaction (legacy or EIP-1559 — the serializer infers the type
     * from the fee fields; both shapes are enclave-verified).
     * Legacy transactions return the EIP-155 `v`; typed transactions return
     * the wire-format y-parity bit (`0n` or `1n`).
     *
     * When the provider was constructed with `expectedChainId`, a mismatching
     * `tx.chainId` is refused before the billable API call.
     */
    signTransaction(tx: SignableTransaction): Promise<SignedTx>;
}

export { TWAK_CHAIN_FOR_NETWORK as $, AltanaWalletProvider as A, type AltanaRegisterSessionKeyResult as B, type AltanaRevokeOpts as C, type AltanaRevokeResult as D, EVMWalletProvider as E, type AltanaSessionFromEnvOpts as F, type AltanaSetPermit2AllowanceOpts as G, type AltanaSetPermit2AllowanceResult as H, type AltanaSigner as I, type AltanaSignerType as J, type AltanaTokenBalance as K, type AltanaWallet as L, type AltanaWalletProviderOptions as M, AltanaX402Payer as N, type AltanaX402PayerOptions as O, DEFAULT_MAX_TIMEOUT_SECONDS as P, DEFAULT_PERMIT2_LOG_CHUNK as Q, type RelayVerifierOpts as R, type SecondaryConfirmation as S, TWAKProvider as T, DEFAULT_TWAK_TIMEOUT_MS as U, type EVMWalletProviderOptions as V, type KeystoreV3 as W, type Pbkdf2KdfParams as X, type ScryptKdfParams as Y, TURNKEY_API_BASE_URL_DEFAULT as Z, type TWAKProviderOptions as _, TurnkeyWalletProvider as a, TWAK_X402_VERIFIED_CLI as a0, type TurnkeyFromEnvOptions as a1, type TurnkeyWalletProviderOptions as a2, TwakPaymentNotSentError as a3, TwakPaymentStateUnknownError as a4, type TwakPaymentTerms as a5, TwakPaymentTermsMismatchError as a6, TwakX402Payer as a7, type TwakX402PayerOptions as a8, type WalletSource as a9, X_PAYMENT_HEADER as aa, X_PAYMENT_RESPONSE_HEADER as ab, chainIdFromX402Network as ac, decryptKeystoreV3 as ad, encryptKeystoreV3 as ae, findDelegationBlock as af, resolveTwakBin as ag, type TxPresenceProbe as b, type TxProbeResult as c, confirmTxUnseen as d, type AltanaSpendPermission as e, type AltanaSessionPermissions as f, type AltanaSession as g, ALTANA_NONCE_RETRY_DELAY_MS as h, ALTANA_NONCE_RETRY_TRIES as i, type AltanaAdminFromKeystoreOpts as j, type AltanaBalancesResult as k, type AltanaCall as l, type AltanaCallPermission as m, type AltanaExecuteResult as n, type AltanaGrantSessionProviderOpts as o, AltanaIntentExecutor as p, type AltanaListPermit2AllowancesOpts as q, resolveFallbackRpcUrls as r, type AltanaNetwork as s, type AltanaNetworkConfig as t, type AltanaPermit2Allowance as u, type AltanaPermit2CleanupOpts as v, type AltanaPermit2CleanupResult as w, type AltanaPermit2Pair as x, type AltanaPermit2ReapproveCleanupOpts as y, type AltanaPermit2ResetResult as z };
