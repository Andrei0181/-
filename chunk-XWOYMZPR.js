import {
  ContractBase,
  Paymaster
} from "./chunk-CPSX744G.js";
import {
  canonicalJson,
  keccakOfCanonicalJson
} from "./chunk-UA5S7PLW.js";
import {
  fetchPublicJson
} from "./chunk-VJ7T6LPW.js";
import {
  ERC8004_REGISTER,
  ERC8004_SET_AGENT_URI,
  ERC8004_SET_METADATA,
  describeError,
  resolveNetwork
} from "./chunk-XX4ZGGY2.js";
import {
  ERC8004PartialRegistrationError,
  RelaySubmissionUnverifiedError,
  TransactionPendingError,
  getEnv
} from "./chunk-T2ZZRCEM.js";

// src/constants.ts
var SCAN_API_URL = "https://www.8004scan.io/api/v1";

// src/erc8004/agentUri.ts
var DATA_URI_PREFIX = "data:application/json;base64,";
function endpointToDict(endpoint) {
  const maybeToDict = endpoint.toDict;
  if (typeof maybeToDict === "function") {
    return endpoint.toDict();
  }
  if (endpoint && typeof endpoint === "object") {
    return endpoint;
  }
  throw new TypeError(
    `Expected AgentEndpoint or object, got ${typeof endpoint}`
  );
}
var AgentURIGenerator = {
  /**
   * Generate an EIP-8004 compliant agent registration file.
   *
   * `registrations` is populated only when `agentId`, `identityRegistry` and
   * `chainId` are ALL present; otherwise it is an empty array.
   */
  generateRegistrationFile(opts) {
    const {
      name,
      description,
      endpoints,
      image = null,
      agentId = null,
      identityRegistry = null,
      chainId = null,
      supportedTrust = null
    } = opts;
    if (!name || !description) {
      throw new Error("name and description are required");
    }
    if (!endpoints || endpoints.length === 0) {
      throw new Error(
        "endpoints is required and must contain at least one endpoint"
      );
    }
    const endpointDicts = endpoints.map(endpointToDict);
    const registrations = [];
    if (agentId !== null && agentId !== void 0 && identityRegistry && chainId !== null && chainId !== void 0) {
      registrations.push({
        // Coerce bigint → number so the registration file stays
        // canonicalJson-serializable (JSON.stringify throws on bigint).
        agentId: typeof agentId === "bigint" ? Number(agentId) : agentId,
        agentRegistry: `eip155:${chainId}:${identityRegistry}`
      });
    }
    const registrationFile = {
      type: "https://eips.ethereum.org/EIPS/eip-8004#registration-v1",
      name,
      description,
      image: image || "",
      services: endpointDicts,
      registrations
    };
    if (supportedTrust && supportedTrust.length > 0) {
      registrationFile.supportedTrust = supportedTrust;
    }
    return registrationFile;
  },
  /**
   * Calculate the hash of a registration file: keccak256 of its canonical
   * JSON serialization (byte-identical to Python's
   * `json.dumps(x, sort_keys=True, separators=(",", ":"))`).
   */
  calculateFileHash(registrationFile) {
    return keccakOfCanonicalJson(registrationFile);
  },
  /**
   * Generate the agent URI for an agent registration.
   *
   * Always returns a base64 data URI (`data:application/json;base64,...`).
   */
  generateAgentUri(opts) {
    const registrationFile = AgentURIGenerator.generateRegistrationFile(opts);
    const base64Str = AgentURIGenerator.encodeRegistrationFileToBase64(registrationFile);
    return `${DATA_URI_PREFIX}${base64Str}`;
  },
  /**
   * Encode a registration file to a base64 string of its canonical JSON
   * serialization. NOT a plain `JSON.stringify` — this must be
   * byte-identical to the Python SDK's encoding for cross-SDK
   * interoperability.
   */
  encodeRegistrationFileToBase64(registrationFile) {
    return Buffer.from(canonicalJson(registrationFile), "utf-8").toString(
      "base64"
    );
  },
  /**
   * Decode a base64 string (with or without the `data:` URI prefix) back to
   * a registration file object.
   */
  decodeRegistrationFileFromBase64(base64Str) {
    const stripped = base64Str.startsWith(DATA_URI_PREFIX) ? base64Str.slice(DATA_URI_PREFIX.length) : base64Str;
    const json = Buffer.from(stripped, "base64").toString("utf-8");
    return JSON.parse(json);
  }
};

// package.json
var package_default = {
  name: "@bnbagent/sdk",
  version: "0.6.1",
  description: "TypeScript SDK for building on-chain AI agents on BNB Chain (ERC-8004 identity, ERC-8183 agentic commerce, x402 payments).",
  license: "MIT",
  repository: {
    type: "git",
    url: "https://github.com/bnb-chain/bnbagent-sdk.git",
    directory: "typescript"
  },
  type: "module",
  packageManager: "pnpm@10.24.0",
  engines: {
    node: ">=20"
  },
  publishConfig: {
    access: "public"
  },
  files: [
    "dist"
  ],
  main: "./dist/index.cjs",
  module: "./dist/index.js",
  types: "./dist/index.d.ts",
  exports: {
    ".": {
      types: "./dist/index.d.ts",
      import: "./dist/index.js",
      require: "./dist/index.cjs"
    },
    "./erc8004": {
      types: "./dist/erc8004/index.d.ts",
      import: "./dist/erc8004/index.js",
      require: "./dist/erc8004/index.cjs"
    },
    "./erc8183": {
      types: "./dist/erc8183/index.d.ts",
      import: "./dist/erc8183/index.js",
      require: "./dist/erc8183/index.cjs"
    },
    "./x402": {
      types: "./dist/x402/index.d.ts",
      import: "./dist/x402/index.js",
      require: "./dist/x402/index.cjs"
    },
    "./storage": {
      types: "./dist/storage/index.d.ts",
      import: "./dist/storage/index.js",
      require: "./dist/storage/index.cjs"
    },
    "./wallets": {
      types: "./dist/wallets/index.d.ts",
      import: "./dist/wallets/index.js",
      require: "./dist/wallets/index.cjs"
    },
    "./signing": {
      types: "./dist/signing/index.d.ts",
      import: "./dist/signing/index.js",
      require: "./dist/signing/index.cjs"
    },
    "./networks": {
      types: "./dist/networks/index.d.ts",
      import: "./dist/networks/index.js",
      require: "./dist/networks/index.cjs"
    },
    "./utils": {
      types: "./dist/utils/index.d.ts",
      import: "./dist/utils/index.js",
      require: "./dist/utils/index.cjs"
    }
  },
  scripts: {
    codegen: "node scripts/abi-codegen.mjs",
    build: "tsup",
    test: "vitest run",
    lint: "biome check src tests",
    typecheck: "tsc --noEmit",
    "typecheck:examples": "tsc --noEmit -p examples",
    check: "pnpm run typecheck && pnpm run lint && pnpm run test && pnpm run build",
    "example:x402": "tsx examples/x402/buyerDemo.ts",
    "example:security": "tsx examples/security/e2e.ts",
    "example:agent-server": "tsx examples/agent-server/src/service.ts",
    "example:a2a-server": "tsx examples/a2a-agent/src/server.ts",
    "example:a2a-buyer": "tsx examples/a2a-agent/scripts/buyer.ts",
    "smoke:testnet": "tsx examples/smoke/readonly.ts",
    "e2e:altana": "tsx examples/altana/e2e.ts",
    "e2e:turnkey": "tsx examples/turnkey/e2e.ts"
  },
  dependencies: {
    "@noble/ciphers": "^1.0.0",
    "@noble/hashes": "^1.4.0",
    dotenv: "^16.4.0",
    viem: "^2.24.2"
  },
  devDependencies: {
    "@altananetwork/sdk": "0.7.1",
    "@biomejs/biome": "^1.8.0",
    "@turnkey/sdk-server": "8.1.0",
    "@turnkey/viem": "0.14.34",
    "@types/node": "^20.0.0",
    tsup: "^8.0.0",
    tsx: "^4.23.0",
    typescript: "^5.5.0",
    vitest: "^2.0.0"
  },
  peerDependencies: {
    "@altananetwork/sdk": "0.7.1",
    "@turnkey/sdk-server": ">=7.0.0 <9.0.0",
    "@turnkey/viem": ">=0.14.32 <0.15.0"
  },
  peerDependenciesMeta: {
    "@altananetwork/sdk": {
      optional: true
    },
    "@turnkey/sdk-server": {
      optional: true
    },
    "@turnkey/viem": {
      optional: true
    }
  },
  pnpm: {
    onlyBuiltDependencies: [
      "@biomejs/biome",
      "esbuild"
    ]
  }
};

// src/version.ts
var SDK_VERSION = package_default.version;

// src/erc8004/constants.ts
var ERC8004_ENV_PREFIX = "ERC8004_";
function getErc8004Config(network = "bsc-testnet") {
  const nc = resolveNetwork(network);
  const registryOverride = getEnv(
    "REGISTRY_ADDRESS",
    void 0,
    ERC8004_ENV_PREFIX
  );
  return {
    name: nc.name,
    chainId: nc.chainId,
    rpcUrl: nc.rpcUrl,
    paymasterUrl: nc.paymasterUrl || "",
    paymaster: nc.usePaymaster,
    registryContract: registryOverride || nc.registryContract
  };
}
var BUILT_WITH_KEY = "built_with";
var BUILT_WITH_URL = "https://github.com/bnb-chain/bnbagent-sdk";
function getBuiltWithValue() {
  return `${BUILT_WITH_URL}#v${SDK_VERSION}`;
}

// src/erc8004/contract.ts
import {
  decodeEventLog,
  getAddress,
  hexToString,
  toBytes,
  toHex
} from "viem";

// src/abis/identityRegistry.ts
var identityRegistryAbi = [
  {
    "inputs": [],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "target",
        "type": "address"
      }
    ],
    "name": "AddressEmptyCode",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ECDSAInvalidSignature",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "length",
        "type": "uint256"
      }
    ],
    "name": "ECDSAInvalidSignatureLength",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "bytes32",
        "name": "s",
        "type": "bytes32"
      }
    ],
    "name": "ECDSAInvalidSignatureS",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "implementation",
        "type": "address"
      }
    ],
    "name": "ERC1967InvalidImplementation",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ERC1967NonPayable",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "sender",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "owner",
        "type": "address"
      }
    ],
    "name": "ERC721IncorrectOwner",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "operator",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "ERC721InsufficientApproval",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "approver",
        "type": "address"
      }
    ],
    "name": "ERC721InvalidApprover",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "operator",
        "type": "address"
      }
    ],
    "name": "ERC721InvalidOperator",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "owner",
        "type": "address"
      }
    ],
    "name": "ERC721InvalidOwner",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "receiver",
        "type": "address"
      }
    ],
    "name": "ERC721InvalidReceiver",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "sender",
        "type": "address"
      }
    ],
    "name": "ERC721InvalidSender",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "ERC721NonexistentToken",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "FailedCall",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "InvalidInitialization",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotInitializing",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "owner",
        "type": "address"
      }
    ],
    "name": "OwnableInvalidOwner",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "account",
        "type": "address"
      }
    ],
    "name": "OwnableUnauthorizedAccount",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "UUPSUnauthorizedCallContext",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "bytes32",
        "name": "slot",
        "type": "bytes32"
      }
    ],
    "name": "UUPSUnsupportedProxiableUUID",
    "type": "error"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "owner",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "approved",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "Approval",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "owner",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "operator",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "bool",
        "name": "approved",
        "type": "bool"
      }
    ],
    "name": "ApprovalForAll",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "_fromTokenId",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "_toTokenId",
        "type": "uint256"
      }
    ],
    "name": "BatchMetadataUpdate",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [],
    "name": "EIP712DomainChanged",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": false,
        "internalType": "uint64",
        "name": "version",
        "type": "uint64"
      }
    ],
    "name": "Initialized",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "agentId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "string",
        "name": "indexedMetadataKey",
        "type": "string"
      },
      {
        "indexed": false,
        "internalType": "string",
        "name": "metadataKey",
        "type": "string"
      },
      {
        "indexed": false,
        "internalType": "bytes",
        "name": "metadataValue",
        "type": "bytes"
      }
    ],
    "name": "MetadataSet",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "_tokenId",
        "type": "uint256"
      }
    ],
    "name": "MetadataUpdate",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "previousOwner",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "newOwner",
        "type": "address"
      }
    ],
    "name": "OwnershipTransferred",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "agentId",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "string",
        "name": "agentURI",
        "type": "string"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "owner",
        "type": "address"
      }
    ],
    "name": "Registered",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "from",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "to",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "Transfer",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "agentId",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "string",
        "name": "newURI",
        "type": "string"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "updatedBy",
        "type": "address"
      }
    ],
    "name": "URIUpdated",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "implementation",
        "type": "address"
      }
    ],
    "name": "Upgraded",
    "type": "event"
  },
  {
    "inputs": [],
    "name": "UPGRADE_INTERFACE_VERSION",
    "outputs": [
      {
        "internalType": "string",
        "name": "",
        "type": "string"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "to",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "approve",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "owner",
        "type": "address"
      }
    ],
    "name": "balanceOf",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "eip712Domain",
    "outputs": [
      {
        "internalType": "bytes1",
        "name": "fields",
        "type": "bytes1"
      },
      {
        "internalType": "string",
        "name": "name",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "version",
        "type": "string"
      },
      {
        "internalType": "uint256",
        "name": "chainId",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "verifyingContract",
        "type": "address"
      },
      {
        "internalType": "bytes32",
        "name": "salt",
        "type": "bytes32"
      },
      {
        "internalType": "uint256[]",
        "name": "extensions",
        "type": "uint256[]"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "agentId",
        "type": "uint256"
      }
    ],
    "name": "getAgentWallet",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "getApproved",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "agentId",
        "type": "uint256"
      },
      {
        "internalType": "string",
        "name": "metadataKey",
        "type": "string"
      }
    ],
    "name": "getMetadata",
    "outputs": [
      {
        "internalType": "bytes",
        "name": "",
        "type": "bytes"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getVersion",
    "outputs": [
      {
        "internalType": "string",
        "name": "",
        "type": "string"
      }
    ],
    "stateMutability": "pure",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "initialize",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "owner",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "operator",
        "type": "address"
      }
    ],
    "name": "isApprovedForAll",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "name",
    "outputs": [
      {
        "internalType": "string",
        "name": "",
        "type": "string"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "owner",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "ownerOf",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "proxiableUUID",
    "outputs": [
      {
        "internalType": "bytes32",
        "name": "",
        "type": "bytes32"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "register",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "agentId",
        "type": "uint256"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "agentURI",
        "type": "string"
      },
      {
        "components": [
          {
            "internalType": "string",
            "name": "metadataKey",
            "type": "string"
          },
          {
            "internalType": "bytes",
            "name": "metadataValue",
            "type": "bytes"
          }
        ],
        "internalType": "struct IdentityRegistryUpgradeable.MetadataEntry[]",
        "name": "metadata",
        "type": "tuple[]"
      }
    ],
    "name": "register",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "agentId",
        "type": "uint256"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "agentURI",
        "type": "string"
      }
    ],
    "name": "register",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "agentId",
        "type": "uint256"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "renounceOwnership",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "from",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "to",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "safeTransferFrom",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "from",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "to",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      },
      {
        "internalType": "bytes",
        "name": "data",
        "type": "bytes"
      }
    ],
    "name": "safeTransferFrom",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "agentId",
        "type": "uint256"
      },
      {
        "internalType": "string",
        "name": "newURI",
        "type": "string"
      }
    ],
    "name": "setAgentURI",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "agentId",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "newWallet",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "deadline",
        "type": "uint256"
      },
      {
        "internalType": "bytes",
        "name": "signature",
        "type": "bytes"
      }
    ],
    "name": "setAgentWallet",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "operator",
        "type": "address"
      },
      {
        "internalType": "bool",
        "name": "approved",
        "type": "bool"
      }
    ],
    "name": "setApprovalForAll",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "agentId",
        "type": "uint256"
      },
      {
        "internalType": "string",
        "name": "metadataKey",
        "type": "string"
      },
      {
        "internalType": "bytes",
        "name": "metadataValue",
        "type": "bytes"
      }
    ],
    "name": "setMetadata",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "bytes4",
        "name": "interfaceId",
        "type": "bytes4"
      }
    ],
    "name": "supportsInterface",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "symbol",
    "outputs": [
      {
        "internalType": "string",
        "name": "",
        "type": "string"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "tokenURI",
    "outputs": [
      {
        "internalType": "string",
        "name": "",
        "type": "string"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "from",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "to",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "transferFrom",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "newOwner",
        "type": "address"
      }
    ],
    "name": "transferOwnership",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "agentId",
        "type": "uint256"
      }
    ],
    "name": "unsetAgentWallet",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "newImplementation",
        "type": "address"
      },
      {
        "internalType": "bytes",
        "name": "data",
        "type": "bytes"
      }
    ],
    "name": "upgradeToAndCall",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  }
];

// src/erc8004/contract.ts
var ContractInterface = class extends ContractBase {
  constructor(opts) {
    super({
      client: opts.client,
      address: getAddress(opts.contractAddress),
      abi: identityRegistryAbi,
      walletProvider: opts.walletProvider ?? null,
      paymaster: opts.paymaster ?? null,
      receiptTimeout: opts.receiptTimeout ?? null
    });
  }
  /**
   * Auto-inject a `built_with` metadata entry identifying this SDK unless
   * the caller already supplied one.
   */
  injectBuiltWith(metadata) {
    const items = metadata ? [...metadata] : [];
    if (!items.some((entry) => entry.key === BUILT_WITH_KEY)) {
      items.push({ key: BUILT_WITH_KEY, value: getBuiltWithValue() });
    }
    return items;
  }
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
  parseRegisteredAgentId(logs) {
    const address = this.address.toLowerCase();
    for (const log of logs) {
      if (log.address.toLowerCase() !== address) {
        continue;
      }
      try {
        const decoded = decodeEventLog({
          abi: identityRegistryAbi,
          eventName: "Registered",
          data: log.data,
          topics: log.topics
        });
        if (decoded.eventName !== "Registered") {
          continue;
        }
        const agentId = decoded.args.agentId;
        if (agentId !== void 0) {
          return Number(agentId);
        }
      } catch {
      }
    }
    return null;
  }
  /** Register a new agent on-chain. */
  async registerAgent(agentUri, metadata) {
    try {
      const fullMetadata = this.injectBuiltWith(metadata);
      const metadataBytes = fullMetadata.map((entry) => ({
        metadataKey: entry.key,
        metadataValue: toHex(toBytes(entry.value))
      }));
      const intent = {
        name: ERC8004_REGISTER,
        kwargs: { agentUri, metadata: fullMetadata },
        call: {
          address: this.address,
          abi: this.abi,
          functionName: "register",
          args: [agentUri, metadataBytes]
        },
        description: "registration"
      };
      const result = await this.executeIntent(intent);
      let agentId = result.agentId ?? null;
      if (agentId == null && result.receipt?.logs?.length) {
        agentId = this.parseRegisteredAgentId(result.receipt.logs);
      }
      return {
        success: true,
        transactionHash: result.transactionHash,
        agentId,
        receipt: result.receipt
      };
    } catch (error) {
      if (error instanceof TransactionPendingError || error instanceof RelaySubmissionUnverifiedError) {
        throw error;
      }
      throw new Error(`Agent registration failed: ${describeError(error)}`, {
        cause: error
      });
    }
  }
  /** Get information about an agent. */
  async getAgentInfo(agentId) {
    try {
      const id = BigInt(agentId);
      const agentWallet = await this.callWithRetry(
        () => this.client.readContract({
          address: this.address,
          abi: identityRegistryAbi,
          functionName: "getAgentWallet",
          args: [id]
        })
      );
      const owner = await this.callWithRetry(
        () => this.client.readContract({
          address: this.address,
          abi: identityRegistryAbi,
          functionName: "ownerOf",
          args: [id]
        })
      );
      const agentURI = await this.callWithRetry(
        () => this.client.readContract({
          address: this.address,
          abi: identityRegistryAbi,
          functionName: "tokenURI",
          args: [id]
        })
      );
      return {
        agentId,
        agentAddress: agentWallet,
        agentWallet,
        owner,
        agentURI
      };
    } catch (error) {
      throw new Error(`Failed to get agent info: ${describeError(error)}`, {
        cause: error
      });
    }
  }
  /** Get metadata for an agent, decoded from bytes to a UTF-8 string. */
  async getMetadata(agentId, key) {
    try {
      const valueHex = await this.callWithRetry(
        () => this.client.readContract({
          address: this.address,
          abi: identityRegistryAbi,
          functionName: "getMetadata",
          args: [BigInt(agentId), key]
        })
      );
      return hexToString(valueHex);
    } catch (error) {
      throw new Error(`Failed to get metadata: ${describeError(error)}`, {
        cause: error
      });
    }
  }
  /** Set metadata for an agent (must be owner or operator). */
  async setMetadata(agentId, key, value) {
    try {
      const valueBytes = toHex(toBytes(value));
      const intent = {
        name: ERC8004_SET_METADATA,
        kwargs: { agentId, key, value },
        call: {
          address: this.address,
          abi: this.abi,
          functionName: "setMetadata",
          args: [BigInt(agentId), key, valueBytes]
        },
        description: "set metadata"
      };
      const result = await this.executeIntent(intent);
      return {
        success: true,
        transactionHash: result.transactionHash,
        receipt: result.receipt
      };
    } catch (error) {
      if (error instanceof RelaySubmissionUnverifiedError) {
        throw error;
      }
      throw new Error(`Failed to set metadata: ${describeError(error)}`, {
        cause: error
      });
    }
  }
  /**
   * Set the agent URI using the contract's `setAgentURI` function, which
   * updates the tokenURI directly per the EIP-8004 specification.
   */
  async setAgentUri(agentId, agentUri) {
    try {
      const intent = {
        name: ERC8004_SET_AGENT_URI,
        kwargs: { agentId, agentUri },
        call: {
          address: this.address,
          abi: this.abi,
          functionName: "setAgentURI",
          args: [BigInt(agentId), agentUri]
        },
        description: "set agent URI"
      };
      const result = await this.executeIntent(intent);
      return {
        success: true,
        transactionHash: result.transactionHash,
        receipt: result.receipt
      };
    } catch (error) {
      if (error instanceof TransactionPendingError || error instanceof RelaySubmissionUnverifiedError) {
        throw error;
      }
      throw new Error(`Failed to set agent URI: ${describeError(error)}`, {
        cause: error
      });
    }
  }
};

// src/erc8004/models.ts
var AgentEndpoint = class _AgentEndpoint {
  /**
   * A2A discovery document path (A2A spec): the agent card is served at
   * `{base}/.well-known/agent-card.json`.
   */
  static A2A_WELL_KNOWN_PATH = "/.well-known/agent-card.json";
  name;
  endpoint;
  version;
  capabilities;
  constructor(opts) {
    const { name, endpoint, version = null, capabilities = [] } = opts;
    if (!name || typeof name !== "string") {
      throw new Error("name is required and must be a string");
    }
    if (!endpoint || typeof endpoint !== "string") {
      throw new Error("endpoint is required and must be a string");
    }
    if (!(endpoint.startsWith("http://") || endpoint.startsWith("https://"))) {
      throw new Error("endpoint must start with http:// or https://");
    }
    this.name = name;
    this.endpoint = endpoint;
    this.version = version ?? null;
    this.capabilities = capabilities ?? [];
  }
  /** Convert to a plain object for JSON serialization; omits null/empty fields. */
  toDict() {
    const result = {
      name: this.name,
      endpoint: this.endpoint
    };
    if (this.version !== null) {
      result.version = this.version;
    }
    if (this.capabilities.length > 0) {
      result.capabilities = this.capabilities;
    }
    return result;
  }
  /** Create from a plain object; requires `name` and `endpoint` fields. */
  static fromDict(data) {
    if (!("name" in data) || !("endpoint" in data)) {
      throw new Error("dictionary must contain 'name' and 'endpoint' fields");
    }
    return new _AgentEndpoint({
      name: data.name,
      endpoint: data.endpoint,
      version: data.version ?? null,
      capabilities: data.capabilities ?? []
    });
  }
  // ── Protocol-aware constructors (registration side only) ──
  //
  // The SDK does NOT implement the A2A or MCP runtimes — agents bring their
  // own serving stack. These constructors encode exactly what the EIP-8004
  // registration-file format specifies for each endpoint type, so callers
  // don't hand-roll stringly-typed entries.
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
  static a2a(baseUrl, opts = {}) {
    return new _AgentEndpoint({
      name: "A2A",
      endpoint: appendAgentCardPath(baseUrl),
      version: opts.version ?? null,
      capabilities: opts.capabilities ?? []
    });
  }
  /**
   * MCP endpoint for a remote MCP server at `url`.
   *
   * Per the ERC-8004 registration-file format, an MCP entry is the server
   * URL plus an optional protocol `version` — nothing more. Only
   * network-transport MCP servers are registrable; a stdio MCP server has no
   * URL, which the endpoint's `http(s)://` validation enforces structurally.
   */
  static mcp(url, opts = {}) {
    return new _AgentEndpoint({
      name: "MCP",
      endpoint: url,
      version: opts.version ?? null,
      capabilities: opts.capabilities ?? []
    });
  }
};
function appendAgentCardPath(baseUrl) {
  const wellKnown = AgentEndpoint.A2A_WELL_KNOWN_PATH;
  const raw = String(baseUrl ?? "").trim();
  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    const trimmed = raw.replace(/\/+$/, "");
    return trimmed.endsWith(wellKnown) ? trimmed : `${trimmed}${wellKnown}`;
  }
  let path = parsed.pathname.replace(/\/+$/, "");
  if (!path.endsWith(wellKnown)) {
    path = path ? `${path}${wellKnown}` : wellKnown;
  }
  return `${parsed.protocol}//${parsed.host}${path}${parsed.search}${parsed.hash}`;
}

// src/erc8004/agent.ts
import {
  createPublicClient,
  http as httpTransport
} from "viem";
var ERC8004Agent = class _ERC8004Agent {
  walletProviderRef;
  networkConfig;
  client;
  contractInterface;
  debug;
  constructor(walletProvider, networkConfig, client, contractInterface, debug) {
    this.walletProviderRef = walletProvider;
    this.networkConfig = networkConfig;
    this.client = client;
    this.contractInterface = contractInterface;
    this.debug = debug;
  }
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
  static async create(opts) {
    const { walletProvider, network = "bsc-testnet", debug = false } = opts;
    if (!walletProvider) {
      throw new Error(
        "wallet_provider is required. Use EVMWalletProvider(password='...') for private key wallets."
      );
    }
    const networkConfig = getErc8004Config(network);
    if (!networkConfig.registryContract) {
      throw new Error(
        `registry_contract not found in ${networkConfig.name} config`
      );
    }
    const client = createPublicClient({
      transport: httpTransport(networkConfig.rpcUrl)
    });
    let actualChainId;
    try {
      actualChainId = await client.getChainId();
    } catch (error) {
      throw new Error(
        `Failed to connect to RPC: ${networkConfig.rpcUrl} (${describeError(error)})`,
        { cause: error }
      );
    }
    if (networkConfig.chainId !== null && networkConfig.chainId !== void 0 && actualChainId !== networkConfig.chainId) {
      throw new Error(
        `RPC chain_id mismatch for network '${networkConfig.name}': expected ${networkConfig.chainId}, got ${actualChainId}. The RPC at ${networkConfig.rpcUrl} is serving a different chain.`
      );
    }
    let paymaster = null;
    if (networkConfig.paymaster) {
      if (!networkConfig.paymasterUrl) {
        throw new Error(
          `paymaster_url not found in ${networkConfig.name} config. Paymaster is required for this network.`
        );
      }
      paymaster = new Paymaster(networkConfig.paymasterUrl, debug);
    }
    const contractInterface = new ContractInterface({
      client,
      contractAddress: networkConfig.registryContract,
      walletProvider,
      paymaster
    });
    return new _ERC8004Agent(
      walletProvider,
      networkConfig,
      client,
      contractInterface,
      debug
    );
  }
  /**
   * Generate an agent URI for agent registration.
   *
   * Creates an EIP-8004 compliant agent registration file and returns a
   * base64 data URI. To avoid re-registering, check local state with
   * `getLocalAgentInfo(name)` first.
   */
  generateAgentUri(opts) {
    if (!opts.endpoints || opts.endpoints.length === 0) {
      throw new Error(
        "endpoints is required and must contain at least one endpoint"
      );
    }
    return AgentURIGenerator.generateAgentUri({
      name: opts.name,
      description: opts.description,
      image: opts.image ?? null,
      endpoints: opts.endpoints,
      agentId: opts.agentId ?? null,
      identityRegistry: this.contractInterface.address,
      chainId: this.networkConfig.chainId,
      supportedTrust: opts.supportedTrust ?? null
    });
  }
  /**
   * Find an agent registered by this wallet, by name.
   *
   * Queries the indexer API (via `getAllAgents`) and returns the first
   * agent whose name matches and whose owner is this wallet's address.
   * Returns `null` when not found or the lookup fails.
   */
  async getLocalAgentInfo(name) {
    if (!name) {
      return null;
    }
    try {
      const myAddress = this.walletAddress.toLowerCase();
      const result = await this.getAllAgents(100, 0);
      const items = result.items ?? [];
      for (const agent of items) {
        const ownerAddress = String(agent.owner_address ?? "").toLowerCase();
        const agentName = String(agent.name ?? "").toLowerCase();
        if (ownerAddress === myAddress && agentName === name.toLowerCase()) {
          return {
            name: agent.name,
            agentId: Number(agent.token_id),
            agentUri: agent.agent_uri ?? "",
            ownerAddress: agent.owner_address
          };
        }
      }
      return null;
    } catch {
      return null;
    }
  }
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
  async registerAgent(agentUri, metadata) {
    if (!agentUri) {
      throw new Error("agent_uri is required");
    }
    const agentData = await _ERC8004Agent.parseAgentUri(agentUri);
    if (!agentData) {
      throw new Error("Failed to parse agent URI");
    }
    const agentName = agentData.name;
    if (!agentName) {
      throw new Error("Agent URI does not contain a name field");
    }
    const result = await this.contractInterface.registerAgent(
      agentUri,
      metadata
    );
    const agentId = result.agentId;
    let finalAgentUri = agentUri;
    if (agentId !== null && agentId !== void 0) {
      try {
        const services = agentData.services ?? [];
        const endpoints = services.map(
          (svc) => new AgentEndpoint({
            name: svc.name ?? "",
            endpoint: svc.endpoint ?? "",
            version: svc.version ?? null
          })
        );
        if (endpoints.length > 0) {
          const supportedTrust = agentData.supportedTrust ?? agentData.supportedTrusts ?? null;
          finalAgentUri = this.generateAgentUri({
            name: agentData.name ?? "",
            description: agentData.description ?? "",
            image: agentData.image ?? null,
            endpoints,
            agentId,
            supportedTrust
          });
          await this.contractInterface.setAgentUri(agentId, finalAgentUri);
        }
      } catch (error) {
        const txHash = error instanceof TransactionPendingError ? error.txHash : null;
        const retryable = !(error instanceof RelaySubmissionUnverifiedError);
        throw new ERC8004PartialRegistrationError(
          agentId,
          finalAgentUri,
          error,
          txHash,
          retryable
        );
      }
    }
    return { ...result, agentURI: finalAgentUri };
  }
  /** Get information about a registered agent. */
  async getAgentInfo(agentId) {
    return this.contractInterface.getAgentInfo(agentId);
  }
  /**
   * List all registered agents via the 8004scan indexer API. Does not
   * require on-chain calls.
   *
   * `limit` is capped at 100.
   */
  async getAllAgents(limit = 10, offset = 0) {
    const chainId = this.networkConfig.chainId;
    const params = new URLSearchParams({
      chain_id: String(chainId),
      limit: String(Math.min(limit, 100)),
      offset: String(offset)
    });
    let response;
    try {
      response = await fetch(`${SCAN_API_URL}/agents?${params.toString()}`, {
        signal: AbortSignal.timeout(3e4)
      });
    } catch (error) {
      throw new Error(`8004scan API request failed: ${describeError(error)}`, {
        cause: error
      });
    }
    if (!response.ok) {
      throw new Error(
        `8004scan API request failed: ${response.status} ${response.statusText}`
      );
    }
    return await response.json();
  }
  /** Get a metadata value for an agent, decoded from bytes. */
  async getMetadata(agentId, key) {
    return this.contractInterface.getMetadata(agentId, key);
  }
  /** Set metadata for an agent (must be owner or operator). */
  async setMetadata(agentId, key, value) {
    return this.contractInterface.setMetadata(agentId, key, value);
  }
  /** Set the agent URI for an agent. */
  async setAgentUri(agentId, agentUri) {
    if (!agentUri) {
      throw new Error("agent_uri is required");
    }
    const result = await this.contractInterface.setAgentUri(agentId, agentUri);
    return { ...result, agentURI: agentUri };
  }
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
  static async parseAgentUri(agentUri) {
    if (!agentUri) {
      return null;
    }
    if (agentUri.startsWith("data:application/json;base64,")) {
      try {
        return AgentURIGenerator.decodeRegistrationFileFromBase64(agentUri);
      } catch {
        return null;
      }
    }
    if (agentUri.startsWith("http://") || agentUri.startsWith("https://")) {
      return fetchPublicJson(agentUri);
    }
    return null;
  }
  /** The wallet's on-chain address. */
  get walletAddress() {
    return this.walletProviderRef.address;
  }
  /** The ERC-8004 Identity Registry contract address. */
  get contractAddress() {
    return this.contractInterface.address;
  }
  /** The resolved network configuration. */
  get network() {
    return this.networkConfig;
  }
};

export {
  SCAN_API_URL,
  AgentURIGenerator,
  ERC8004_ENV_PREFIX,
  getErc8004Config,
  BUILT_WITH_KEY,
  getBuiltWithValue,
  ContractInterface,
  AgentEndpoint,
  ERC8004Agent
};
