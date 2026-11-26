import { PublicClient, Abi } from 'viem';
import { W as WalletProvider, P as Paymaster, a as Intent, T as TxResult } from './walletProvider-CVVmoGQI.cjs';

/**
 * Shared transaction sending and retry logic for viem-backed contract
 * clients.
 *
 * Port of `python/bnbagent/core/contract_mixin.py::ContractClientMixin`; see
 * that module and its tests (`python/tests/test_contract_mixin.py`) for the
 * authoritative semantics this file mirrors. Notable JS-side adaptations
 * (there is no 1:1 web3.py/viem equivalent) are called out inline.
 *
 * The build/sign/broadcast/retry core of `sendTx` lives in `./txSender.js`,
 * shared with `LocalExecutor`'s self-pay fallback (see that module's
 * docstring) — this class stays a thin ABI-aware wrapper around it.
 */

/** Options accepted by the {@link ContractBase} constructor. */
interface ContractBaseOpts {
    client: PublicClient;
    address: `0x${string}`;
    abi: Abi;
    walletProvider?: WalletProvider | null;
    paymaster?: Paymaster | null;
    /**
     * Seconds to wait for a transaction receipt, forwarded to the executor's
     * {@link ExecutionContext}. `null`/absent (default) lets the executor
     * resolve the SDK default lazily.
     */
    receiptTimeout?: number | null;
}
/** A decoded event log returned by {@link ContractBase.readEvents}. */
interface DecodedEventLog {
    eventName: string;
    args: Record<string, unknown>;
    address: `0x${string}`;
    blockNumber: bigint | null;
    blockHash: `0x${string}` | null;
    transactionHash: `0x${string}` | null;
    logIndex: number | null;
    removed: boolean;
    [key: string]: unknown;
}
/**
 * Shared base for contract clients: build/sign/broadcast with nonce
 * management and retry (`sendTx`), the intent execution seam
 * (`executeIntent`), read-with-retry (`callWithRetry`), and a thin
 * `getLogs` wrapper (`readEvents`).
 *
 * Subclasses provide the ABI-specific public methods; this class owns
 * nothing protocol-specific.
 */
declare class ContractBase {
    readonly address: `0x${string}`;
    protected readonly client: PublicClient;
    protected readonly abi: Abi;
    protected readonly walletProvider: WalletProvider | null;
    protected readonly paymaster: Paymaster | null;
    protected readonly receiptTimeout: number | null;
    private intentExecutor;
    constructor(opts: ContractBaseOpts);
    /**
     * Call a read function with retry on rate limit (`429`/"too many
     * requests"); any other error propagates immediately.
     */
    protected callWithRetry<T>(fn: () => Promise<T>): Promise<T>;
    /**
     * Run an {@link Intent} through the wallet's executor.
     *
     * This is the write path for clients migrated to the intent seam: the
     * wallet decides how the intent executes (a pure signer wraps itself in a
     * local build/sign/broadcast executor; a self-broadcasting wallet runs the
     * semantic operation itself). The executor is built lazily and cached for
     * the lifetime of this instance.
     */
    protected executeIntent(intent: Intent): Promise<TxResult>;
    /**
     * Build, sign, and send a transaction with nonce management and retry.
     *
     * `gas` undefined (default) estimates the limit on-chain with a 20%
     * buffer; pass an explicit `gas` to skip estimation entirely. Delegates to
     * `./txSender.js`'s shared self-pay core once the ABI-specific calldata
     * and gas limit are resolved.
     */
    protected sendTx(req: {
        functionName: string;
        args: readonly unknown[];
        value?: bigint;
        gas?: bigint;
        skipPreflight?: boolean;
    }): Promise<TxResult>;
    /**
     * Thin wrapper over `publicClient.getLogs` scoped to this contract's
     * address, resolving `eventName` against the ABI and forwarding an
     * optional indexed-argument filter.
     */
    protected readEvents(opts: {
        eventName: string;
        fromBlock: bigint;
        toBlock?: bigint | "latest";
        args?: Record<string, unknown>;
    }): Promise<DecodedEventLog[]>;
}

/**
 * Top-level SDK configuration.
 *
 * Exports:
 *
 * - {@link NetworkConfig} — per-network defaults (RPC, paymaster, contract
 *   addresses for every module that uses on-chain state).
 * - {@link resolveNetwork} — looks up a preset by name, with an optional
 *   `RPC_URL` env override. **Module-specific contract overrides live in
 *   their own module configs**, not here.
 *
 * Env var surface
 * ---------------
 * `resolveNetwork` reads only two env families: the `RPC_URL` overrides
 * (`RPC_URL` / `RPC_URL_<NETWORK>`) and the tri-state paymaster toggle
 * `BNBAGENT_USE_PAYMASTER` (`"1"` force on, `"0"` force off, unset = inherit
 * the preset). Module-scoped env vars are owned by the corresponding module
 * config. The project-root `.env.example` is the authoritative reference.
 */
/**
 * Per-network configuration with ALL protocol addresses.
 *
 * ERC-8183 is a three-contract stack: AgenticCommerce kernel (escrow),
 * EvaluatorRouter (routing + hook), and OptimisticPolicy (silence-approves,
 * vote-rejects). Payment token is NOT configured here — it is immutable on
 * the Commerce kernel and read at runtime via `ERC8183Client.paymentToken`.
 */
interface NetworkConfig {
    name: string;
    chainId: number;
    rpcUrl: string;
    paymasterUrl?: string;
    usePaymaster: boolean;
    /** ERC-8004 Identity Registry */
    registryContract: string;
    /** ERC-8183 stack */
    commerceContract: string;
    routerContract: string;
    policyContract: string;
}
declare const NETWORKS: Record<string, NetworkConfig>;
/**
 * Resolve a network preset to a concrete `NetworkConfig`.
 *
 * Accepts either a preset name (`"bsc-testnet"` / `"bsc-mainnet"`) or a
 * concrete `NetworkConfig` instance:
 *
 * - **String** → look up the preset; apply the RPC env override if set.
 *   Module-scoped contract-address envs are NOT read here — they belong to
 *   each module's own config loader.
 * - **NetworkConfig** → returned as-is; env vars are never applied (fully
 *   explicit control is the point of passing an object).
 *
 * RPC override precedence (a process that touches several networks needs
 * per-network pins — a single shared URL would silently apply to the wrong
 * chain):
 *
 * 1. `RPC_URL_<NETWORK>` — per-network, e.g. `RPC_URL_BSC_TESTNET` /
 *    `RPC_URL_BSC_MAINNET` (preset name uppercased, `-` → `_`).
 * 2. `RPC_URL` — global, network-agnostic.
 * 3. The preset default.
 *
 * `usePaymaster` precedence, independent of the RPC one:
 *
 * 1. `BNBAGENT_USE_PAYMASTER` — explicit tri-state escape hatch, wins over
 *    everything (the way to bypass a flaky relay without editing code).
 * 2. A loopback RPC override (`localhost` / `127.0.0.1` / `[::1]`) forces it
 *    off — a local dev node is never behind the MegaFuel relay.
 * 3. The preset's own value — a remote RPC override inherits it rather than
 *    silently re-enabling a paymaster the preset opted out of.
 */
declare function resolveNetwork(network?: string | NetworkConfig): NetworkConfig;

export { ContractBase as C, type NetworkConfig as N, NETWORKS as a, resolveNetwork as r };
