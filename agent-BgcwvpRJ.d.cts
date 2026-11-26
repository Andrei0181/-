import { Hex, TransactionReceipt, PublicClient } from 'viem';
import { C as ContractBase, N as NetworkConfig } from './config-2LOSqmz9.cjs';
import { W as WalletProvider, P as Paymaster } from './walletProvider-CVVmoGQI.cjs';

/**
 * Contract Interface Module
 *
 * Handles interactions with the ERC-8004 Identity Registry smart contract.
 * Provides methods for registering agents and querying agent information.
 *
 * Port of `python/bnbagent/erc8004/contract.py`.
 */

/** A single metadata entry as passed by callers (string key/value). */
interface MetadataEntry {
    key: string;
    value: string;
}
/** Options accepted by the {@link ContractInterface} constructor. */
interface ContractInterfaceOpts {
    client: PublicClient;
    contractAddress: string;
    walletProvider?: WalletProvider | null;
    paymaster?: Paymaster | null;
    /**
     * Seconds to wait for a transaction receipt. `null`/absent (default) uses
     * the SDK default (tunable via `setDefaultReceiptTimeout`).
     */
    receiptTimeout?: number | null;
}
/** Result of {@link ContractInterface.registerAgent}. */
interface RegisterAgentResult {
    success: true;
    transactionHash: Hex;
    agentId: number | null;
    receipt: TransactionReceipt | null;
}
/** Result of {@link ContractInterface.getAgentInfo}. */
interface AgentInfo {
    agentId: number;
    agentAddress: `0x${string}`;
    agentWallet: `0x${string}`;
    owner: `0x${string}`;
    agentURI: string;
}
/** Result of a plain write (set metadata / set agent URI). */
interface WriteResult {
    success: true;
    transactionHash: Hex;
    receipt: TransactionReceipt | null;
}
/**
 * Interface for interacting with the ERC-8004 Identity Registry contract.
 *
 * Provides methods for registering agents, getting agent information, and
 * setting/getting metadata. Writes go through `ContractBase`'s intent
 * execution seam (`executeIntent`), so the wallet decides how each intent is
 * built/signed/broadcast (local signer vs. self-broadcasting backend).
 */
declare class ContractInterface extends ContractBase {
    constructor(opts: ContractInterfaceOpts);
    /**
     * Auto-inject a `built_with` metadata entry identifying this SDK unless
     * the caller already supplied one.
     */
    private injectBuiltWith;
    /**
     * Try to recover the `agentId` assigned by a `register` call from the
     * `Registered` event in the transaction's logs. Returns `null` if no log
     * decodes as `Registered`.
     *
     * Filters by `log.address` and re-checks `decoded.eventName` for the same
     * reason `CommerceClient.parseJobCreatedId` does: viem's `decodeEventLog`
     * is not bound to a contract instance (unlike web3.py's
     * `process_receipt`), so without the address filter a same-topic0 log
     * emitted by an UNRELATED contract in the same receipt (e.g. a bundled
     * multicall or AA-paymaster relay) could be decoded and its `agentId`
     * returned — silently binding the agent to the wrong on-chain token id.
     */
    private parseRegisteredAgentId;
    /** Register a new agent on-chain. */
    registerAgent(agentUri: string, metadata?: MetadataEntry[] | null): Promise<RegisterAgentResult>;
    /** Get information about an agent. */
    getAgentInfo(agentId: number): Promise<AgentInfo>;
    /** Get metadata for an agent, decoded from bytes to a UTF-8 string. */
    getMetadata(agentId: number, key: string): Promise<string>;
    /** Set metadata for an agent (must be owner or operator). */
    setMetadata(agentId: number, key: string, value: string): Promise<WriteResult>;
    /**
     * Set the agent URI using the contract's `setAgentURI` function, which
     * updates the tokenURI directly per the EIP-8004 specification.
     */
    setAgentUri(agentId: number, agentUri: string): Promise<WriteResult>;
}

/**
 * ERC-8004 Identity Registry specific configuration.
 *
 * Env surface (module-scoped, `ERC8004_` prefix):
 *   `ERC8004_REGISTRY_ADDRESS` — override `registryContract`
 *
 * Port of `python/bnbagent/erc8004/constants.py`.
 */

declare const ERC8004_ENV_PREFIX = "ERC8004_";
/** Resolved ERC-8004 network configuration. */
interface Erc8004Config {
    name: string;
    chainId: number;
    rpcUrl: string;
    paymasterUrl: string;
    paymaster: boolean;
    registryContract: string;
}
/**
 * Get ERC-8004 network configuration lazily.
 *
 * Applies the `ERC8004_REGISTRY_ADDRESS` env override (when set) on top of
 * the resolved network preset. Global `RPC_URL` overrides are handled inside
 * `resolveNetwork`.
 */
declare function getErc8004Config(network?: string | NetworkConfig): Erc8004Config;
/** Metadata key used to tag every registration with the SDK that made it. */
declare const BUILT_WITH_KEY = "built_with";
/** `https://github.com/bnb-chain/bnbagent-sdk#v<version>` for this SDK build. */
declare function getBuiltWithValue(): string;

/**
 * Data models for the ERC-8004 client.
 *
 * Port of `python/bnbagent/erc8004/models.py`'s `AgentEndpoint` dataclass.
 */
/** Options accepted by the {@link AgentEndpoint} constructor. */
interface AgentEndpointOpts {
    name: string;
    endpoint: string;
    version?: string | null;
    capabilities?: string[] | null;
}
/**
 * Agent endpoint configuration.
 *
 * - `name` — protocol name (e.g. `"A2A"`, `"MCP"`, `"web"`).
 * - `endpoint` — endpoint URL; must start with `http://` or `https://`.
 * - `version` — optional protocol version.
 * - `capabilities` — optional list of capabilities.
 */
declare class AgentEndpoint {
    /**
     * A2A discovery document path (A2A spec): the agent card is served at
     * `{base}/.well-known/agent-card.json`.
     */
    static readonly A2A_WELL_KNOWN_PATH = "/.well-known/agent-card.json";
    readonly name: string;
    readonly endpoint: string;
    readonly version: string | null;
    readonly capabilities: string[];
    constructor(opts: AgentEndpointOpts);
    /** Convert to a plain object for JSON serialization; omits null/empty fields. */
    toDict(): Record<string, unknown>;
    /** Create from a plain object; requires `name` and `endpoint` fields. */
    static fromDict(data: Record<string, unknown>): AgentEndpoint;
    /**
     * A2A endpoint for the agent served at `baseUrl`.
     *
     * Appends the spec-defined agent-card discovery path
     * (`/.well-known/agent-card.json`) unless `baseUrl` already ends with it,
     * so the registered endpoint is always the discovery document a buyer can
     * fetch directly. The append is query-string-aware: an AgentCore invoke URL
     * carries `?qualifier=DEFAULT`, and naive concatenation would wedge the path
     * after the query (`…/invocations?qualifier=DEFAULT/.well-known/…`) and yield
     * an invalid URL — the path is inserted before the query/fragment instead.
     */
    static a2a(baseUrl: string, opts?: {
        version?: string | null;
        capabilities?: string[] | null;
    }): AgentEndpoint;
    /**
     * MCP endpoint for a remote MCP server at `url`.
     *
     * Per the ERC-8004 registration-file format, an MCP entry is the server
     * URL plus an optional protocol `version` — nothing more. Only
     * network-transport MCP servers are registrable; a stdio MCP server has no
     * URL, which the endpoint's `http(s)://` validation enforces structurally.
     */
    static mcp(url: string, opts?: {
        version?: string | null;
        capabilities?: string[] | null;
    }): AgentEndpoint;
}

/** Options accepted by {@link ERC8004Agent.create}. */
interface CreateErc8004AgentOpts {
    walletProvider: WalletProvider;
    network?: string | NetworkConfig;
    debug?: boolean;
}
/** Options accepted by {@link ERC8004Agent.generateAgentUri}. */
interface GenerateAgentUriOpts {
    name: string;
    description: string;
    endpoints: AgentEndpoint[];
    image?: string | null;
    /** On-chain agent id; accepts `bigint` and is coerced to a number (see
     * {@link GenerateRegistrationFileOpts.agentId}). */
    agentId?: number | bigint | null;
    supportedTrust?: string[] | null;
}
/** Result of {@link ERC8004Agent.registerAgent}. */
interface AgentRegisterResult extends RegisterAgentResult {
    agentURI: string;
}
/** Result of {@link ERC8004Agent.setAgentUri}. */
interface AgentSetUriResult extends WriteResult {
    agentURI: string;
}
/** Result of {@link ERC8004Agent.getLocalAgentInfo}. */
interface LocalAgentInfo {
    name: string;
    agentId: number;
    agentUri: string;
    ownerAddress: string;
}
/**
 * Main SDK class for ERC-8004 on-chain agent operations.
 *
 * Construct via the async {@link ERC8004Agent.create} factory — the
 * defense-in-depth chain-id assertion at startup requires an RPC
 * round-trip, which a synchronous constructor cannot perform.
 */
declare class ERC8004Agent {
    private readonly walletProviderRef;
    private readonly networkConfig;
    private readonly client;
    private readonly contractInterface;
    private readonly debug;
    private constructor();
    /**
     * Create an `ERC8004Agent`.
     *
     * Connects to the network's RPC and asserts its `chain_id` matches the
     * resolved network config (defense-in-depth against a misconfigured or
     * maliciously redirected `RPC_URL`) before returning.
     *
     * @throws {Error} if `walletProvider` is missing, the network is unknown,
     *   the registry contract address is missing, the RPC is unreachable, or
     *   the RPC's chain_id does not match the expected network.
     */
    static create(opts: CreateErc8004AgentOpts): Promise<ERC8004Agent>;
    /**
     * Generate an agent URI for agent registration.
     *
     * Creates an EIP-8004 compliant agent registration file and returns a
     * base64 data URI. To avoid re-registering, check local state with
     * `getLocalAgentInfo(name)` first.
     */
    generateAgentUri(opts: GenerateAgentUriOpts): string;
    /**
     * Find an agent registered by this wallet, by name.
     *
     * Queries the indexer API (via `getAllAgents`) and returns the first
     * agent whose name matches and whose owner is this wallet's address.
     * Returns `null` when not found or the lookup fails.
     */
    getLocalAgentInfo(name: string): Promise<LocalAgentInfo | null>;
    /**
     * Register a new agent on-chain.
     *
     * Two-phase: (1) `register` on the contract; (2) if an `agentId` was
     * assigned and the parsed agent data carries endpoints, regenerate the
     * agent URI WITH `agentId`/registry/chainId and push it via
     * `setAgentUri`. A phase-2 failure raises
     * {@link ERC8004PartialRegistrationError} (the agent already exists —
     * only the registrations field failed to update); `txHash` is populated
     * only when the cause is a {@link TransactionPendingError}.
     */
    registerAgent(agentUri: string, metadata?: MetadataEntry[] | null): Promise<AgentRegisterResult>;
    /** Get information about a registered agent. */
    getAgentInfo(agentId: number): Promise<AgentInfo>;
    /**
     * List all registered agents via the 8004scan indexer API. Does not
     * require on-chain calls.
     *
     * `limit` is capped at 100.
     */
    getAllAgents(limit?: number, offset?: number): Promise<Record<string, unknown>>;
    /** Get a metadata value for an agent, decoded from bytes. */
    getMetadata(agentId: number, key: string): Promise<string>;
    /** Set metadata for an agent (must be owner or operator). */
    setMetadata(agentId: number, key: string, value: string): Promise<WriteResult>;
    /** Set the agent URI for an agent. */
    setAgentUri(agentId: number, agentUri: string): Promise<AgentSetUriResult>;
    /**
     * Parse an agent URI to a plain object.
     *
     * Supports:
     * - Base64 data URI: `data:application/json;base64,...` — decodes and parses.
     * - HTTP/HTTPS URL — fetches and parses JSON, behind an SSRF guard
     *   (blocked cloud-metadata hostnames, private/loopback/link-local/
     *   reserved/CGNAT IP ranges, no redirects, 10s timeout, 1 MB cap).
     *
     * Never throws: any parsing/format/network failure resolves to `null`.
     */
    static parseAgentUri(agentUri: string): Promise<Record<string, unknown> | null>;
    /** The wallet's on-chain address. */
    get walletAddress(): string;
    /** The ERC-8004 Identity Registry contract address. */
    get contractAddress(): string;
    /** The resolved network configuration. */
    get network(): Erc8004Config;
}

export { AgentEndpoint as A, BUILT_WITH_KEY as B, ContractInterface as C, ERC8004Agent as E, type GenerateAgentUriOpts as G, type LocalAgentInfo as L, type MetadataEntry as M, type RegisterAgentResult as R, type WriteResult as W, type AgentEndpointOpts as a, type AgentInfo as b, type AgentRegisterResult as c, type AgentSetUriResult as d, type ContractInterfaceOpts as e, type CreateErc8004AgentOpts as f, ERC8004_ENV_PREFIX as g, type Erc8004Config as h, getBuiltWithValue as i, getErc8004Config as j };
