import { A as AgentEndpoint } from '../agent-BgcwvpRJ.cjs';
export { a as AgentEndpointOpts, b as AgentInfo, c as AgentRegisterResult, d as AgentSetUriResult, B as BUILT_WITH_KEY, C as ContractInterface, e as ContractInterfaceOpts, f as CreateErc8004AgentOpts, E as ERC8004Agent, g as ERC8004_ENV_PREFIX, h as Erc8004Config, G as GenerateAgentUriOpts, L as LocalAgentInfo, M as MetadataEntry, R as RegisterAgentResult, W as WriteResult, i as getBuiltWithValue, j as getErc8004Config } from '../agent-BgcwvpRJ.cjs';
import 'viem';
import '../config-2LOSqmz9.cjs';
import '../walletProvider-CVVmoGQI.cjs';
import '../assets-CnGv4FU7.cjs';

/**
 * Agent URI generation utility.
 *
 * Generates EIP-8004 compliant agent registration files and agent URIs.
 * Port of `python/bnbagent/erc8004/agent_uri.py`.
 */

/** Options accepted by {@link AgentURIGenerator.generateRegistrationFile}. */
interface GenerateRegistrationFileOpts {
    name: string;
    description: string;
    endpoints: Array<AgentEndpoint | Record<string, unknown>>;
    image?: string | null;
    /**
     * On-chain agent id. Accepts `bigint` (viem decodes uint256 token ids as
     * bigint) and is coerced to a JSON-serializable number — `canonicalJson`
     * cannot serialize a bigint. ERC-8004 token ids are sequential, so the
     * `Number()` coercion is safe in practice; a value above 2^53 would lose
     * precision.
     */
    agentId?: number | bigint | null;
    identityRegistry?: string | null;
    chainId?: number | null;
    supportedTrust?: string[] | null;
}
/**
 * Generator for EIP-8004 compliant agent registration files and agent URIs.
 *
 * All methods are static (a namespace object, mirroring the Python
 * classmethod-only `AgentURIGenerator`).
 */
declare const AgentURIGenerator: {
    /**
     * Generate an EIP-8004 compliant agent registration file.
     *
     * `registrations` is populated only when `agentId`, `identityRegistry` and
     * `chainId` are ALL present; otherwise it is an empty array.
     */
    generateRegistrationFile(opts: GenerateRegistrationFileOpts): Record<string, unknown>;
    /**
     * Calculate the hash of a registration file: keccak256 of its canonical
     * JSON serialization (byte-identical to Python's
     * `json.dumps(x, sort_keys=True, separators=(",", ":"))`).
     */
    calculateFileHash(registrationFile: Record<string, unknown>): `0x${string}`;
    /**
     * Generate the agent URI for an agent registration.
     *
     * Always returns a base64 data URI (`data:application/json;base64,...`).
     */
    generateAgentUri(opts: GenerateRegistrationFileOpts): string;
    /**
     * Encode a registration file to a base64 string of its canonical JSON
     * serialization. NOT a plain `JSON.stringify` — this must be
     * byte-identical to the Python SDK's encoding for cross-SDK
     * interoperability.
     */
    encodeRegistrationFileToBase64(registrationFile: Record<string, unknown>): string;
    /**
     * Decode a base64 string (with or without the `data:` URI prefix) back to
     * a registration file object.
     */
    decodeRegistrationFileFromBase64(base64Str: string): Record<string, unknown>;
};

export { AgentEndpoint, AgentURIGenerator, type GenerateRegistrationFileOpts };
