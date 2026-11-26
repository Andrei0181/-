import {
  ContractBase,
  Paymaster,
  READ_ONLY_MESSAGE
} from "./chunk-CPSX744G.js";
import {
  canonicalJson,
  keccakOfCanonicalJson,
  keccakOfText
} from "./chunk-UA5S7PLW.js";
import {
  erc20Abi
} from "./chunk-XU5HLIU6.js";
import {
  ERC8183_CLAIM_REFUND,
  ERC8183_COMPLETE,
  ERC8183_CREATE_JOB,
  ERC8183_CREATE_JOB_WITH_TOKEN,
  ERC8183_DISPUTE,
  ERC8183_FUND,
  ERC8183_MARK_EXPIRED,
  ERC8183_REGISTER_JOB,
  ERC8183_REJECT,
  ERC8183_SETTLE,
  ERC8183_SET_BUDGET,
  ERC8183_SET_PROVIDER,
  ERC8183_SUBMIT,
  ERC8183_VOTE_REJECT,
  MAX_RETRIES,
  RETRY_BASE_DELAY,
  describeError,
  isRateLimitError,
  resolveNetwork,
  sleep
} from "./chunk-XX4ZGGY2.js";
import {
  getAsset,
  getAssetByAddress,
  listAssets,
  parseAssetId
} from "./chunk-MJO7UOWE.js";
import {
  JobPaymentTokenMismatchError,
  NetworkError,
  RpcRangeLimitError,
  getEnv
} from "./chunk-T2ZZRCEM.js";

// src/erc8183/types.ts
var JobStatus = /* @__PURE__ */ ((JobStatus2) => {
  JobStatus2[JobStatus2["OPEN"] = 0] = "OPEN";
  JobStatus2[JobStatus2["FUNDED"] = 1] = "FUNDED";
  JobStatus2[JobStatus2["SUBMITTED"] = 2] = "SUBMITTED";
  JobStatus2[JobStatus2["COMPLETED"] = 3] = "COMPLETED";
  JobStatus2[JobStatus2["REJECTED"] = 4] = "REJECTED";
  JobStatus2[JobStatus2["EXPIRED"] = 5] = "EXPIRED";
  return JobStatus2;
})(JobStatus || {});
var Verdict = /* @__PURE__ */ ((Verdict2) => {
  Verdict2[Verdict2["PENDING"] = 0] = "PENDING";
  Verdict2[Verdict2["APPROVE"] = 1] = "APPROVE";
  Verdict2[Verdict2["REJECT"] = 2] = "REJECT";
  return Verdict2;
})(Verdict || {});
var REASON_APPROVED = keccakOfText(
  "OPTIMISTIC_APPROVED"
);
var REASON_REJECTED = keccakOfText(
  "OPTIMISTIC_REJECTED"
);
var ZERO_REASON = `0x${"00".repeat(32)}`;
var ZERO_ADDRESS = `0x${"00".repeat(20)}`;

// src/erc8183/commerce.ts
import {
  decodeEventLog,
  getAddress,
  size
} from "viem";

// src/abis/agenticCommerce.ts
var agenticCommerceAbi = [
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
    "name": "BudgetMismatch",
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
    "inputs": [],
    "name": "EnforcedPause",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ExpectedPause",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ExpiryTooLong",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ExpiryTooShort",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "FailedCall",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "FeeTooHigh",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "HookCallFailed",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "HookMissingInterface",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "HookRequired",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "InvalidInitialization",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "InvalidJob",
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
    "name": "ProviderAlreadySet",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ProviderNotSet",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ReentrancyGuardReentrantCall",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "token",
        "type": "address"
      }
    ],
    "name": "SafeERC20FailedOperation",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "TokenHasNoCode",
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
    "inputs": [],
    "name": "Unauthorized",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "UnsupportedPaymentToken",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "WrongStatus",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ZeroAddress",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ZeroBudget",
    "type": "error"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "amount",
        "type": "uint256"
      }
    ],
    "name": "BudgetSet",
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
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "evaluator",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "bytes32",
        "name": "reason",
        "type": "bytes32"
      }
    ],
    "name": "JobCompleted",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "client",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "provider",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "address",
        "name": "evaluator",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "expiredAt",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "address",
        "name": "hook",
        "type": "address"
      }
    ],
    "name": "JobCreated",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "name": "JobExpired",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "client",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "provider",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "amount",
        "type": "uint256"
      }
    ],
    "name": "JobFunded",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "token",
        "type": "address"
      }
    ],
    "name": "JobPaymentTokenBound",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "rejector",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "bytes32",
        "name": "reason",
        "type": "bytes32"
      }
    ],
    "name": "JobRejected",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "provider",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "bytes32",
        "name": "deliverable",
        "type": "bytes32"
      }
    ],
    "name": "JobSubmitted",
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
    "name": "OwnershipTransferStarted",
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
        "indexed": false,
        "internalType": "address",
        "name": "account",
        "type": "address"
      }
    ],
    "name": "Paused",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "provider",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "amount",
        "type": "uint256"
      }
    ],
    "name": "PaymentReleased",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "token",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "bool",
        "name": "supported",
        "type": "bool"
      }
    ],
    "name": "PaymentTokenSupportUpdated",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "feeBP",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "treasury",
        "type": "address"
      }
    ],
    "name": "PlatformFeeUpdated",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "provider",
        "type": "address"
      }
    ],
    "name": "ProviderSet",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "client",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "amount",
        "type": "uint256"
      }
    ],
    "name": "Refunded",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": false,
        "internalType": "address",
        "name": "account",
        "type": "address"
      }
    ],
    "name": "Unpaused",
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
    "name": "BP_DENOMINATOR",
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
    "name": "HOOK_GAS_LIMIT",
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
    "name": "MAX_EXPIRY_DURATION",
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
    "name": "MAX_PLATFORM_FEE_BP",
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
    "inputs": [],
    "name": "acceptOwnership",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "name": "claimRefund",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "internalType": "bytes32",
        "name": "reason",
        "type": "bytes32"
      },
      {
        "internalType": "bytes",
        "name": "optParams",
        "type": "bytes"
      }
    ],
    "name": "complete",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "provider",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "evaluator",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "expiredAt",
        "type": "uint256"
      },
      {
        "internalType": "string",
        "name": "description",
        "type": "string"
      },
      {
        "internalType": "address",
        "name": "hook",
        "type": "address"
      }
    ],
    "name": "createJob",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "provider",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "evaluator",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "expiredAt",
        "type": "uint256"
      },
      {
        "internalType": "string",
        "name": "description",
        "type": "string"
      },
      {
        "internalType": "address",
        "name": "hook",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "token",
        "type": "address"
      }
    ],
    "name": "createJobWithToken",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "expectedBudget",
        "type": "uint256"
      },
      {
        "internalType": "bytes",
        "name": "optParams",
        "type": "bytes"
      }
    ],
    "name": "fund",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "name": "getJob",
    "outputs": [
      {
        "components": [
          {
            "internalType": "uint256",
            "name": "id",
            "type": "uint256"
          },
          {
            "internalType": "address",
            "name": "client",
            "type": "address"
          },
          {
            "internalType": "address",
            "name": "provider",
            "type": "address"
          },
          {
            "internalType": "address",
            "name": "evaluator",
            "type": "address"
          },
          {
            "internalType": "string",
            "name": "description",
            "type": "string"
          },
          {
            "internalType": "uint256",
            "name": "budget",
            "type": "uint256"
          },
          {
            "internalType": "uint256",
            "name": "expiredAt",
            "type": "uint256"
          },
          {
            "internalType": "enum IACP.JobStatus",
            "name": "status",
            "type": "uint8"
          },
          {
            "internalType": "address",
            "name": "hook",
            "type": "address"
          },
          {
            "internalType": "uint256",
            "name": "submittedAt",
            "type": "uint256"
          },
          {
            "internalType": "bytes32",
            "name": "deliverable",
            "type": "bytes32"
          }
        ],
        "internalType": "struct IACP.Job",
        "name": "",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "paymentToken_",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "treasury_",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "owner_",
        "type": "address"
      }
    ],
    "name": "initialize",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address[]",
        "name": "tokens",
        "type": "address[]"
      }
    ],
    "name": "initializeMultiToken",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "token",
        "type": "address"
      }
    ],
    "name": "isPaymentTokenSupported",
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
    "name": "jobCounter",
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
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "name": "jobHasBudget",
    "outputs": [
      {
        "internalType": "bool",
        "name": "hasBudget",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "name": "jobPaymentToken",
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
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "name": "jobs",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "id",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "client",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "provider",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "evaluator",
        "type": "address"
      },
      {
        "internalType": "string",
        "name": "description",
        "type": "string"
      },
      {
        "internalType": "uint256",
        "name": "budget",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "expiredAt",
        "type": "uint256"
      },
      {
        "internalType": "enum IACP.JobStatus",
        "name": "status",
        "type": "uint8"
      },
      {
        "internalType": "address",
        "name": "hook",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "submittedAt",
        "type": "uint256"
      },
      {
        "internalType": "bytes32",
        "name": "deliverable",
        "type": "bytes32"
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
    "inputs": [],
    "name": "pause",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "paused",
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
    "name": "paymentToken",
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
    "name": "pendingOwner",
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
    "name": "platformFeeBP",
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
    "name": "platformTreasury",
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
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "internalType": "bytes32",
        "name": "reason",
        "type": "bytes32"
      },
      {
        "internalType": "bytes",
        "name": "optParams",
        "type": "bytes"
      }
    ],
    "name": "reject",
    "outputs": [],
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
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "amount",
        "type": "uint256"
      },
      {
        "internalType": "bytes",
        "name": "optParams",
        "type": "bytes"
      }
    ],
    "name": "setBudget",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "token",
        "type": "address"
      },
      {
        "internalType": "bool",
        "name": "supported",
        "type": "bool"
      }
    ],
    "name": "setPaymentTokenSupported",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "feeBP_",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "treasury_",
        "type": "address"
      }
    ],
    "name": "setPlatformFee",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "provider_",
        "type": "address"
      },
      {
        "internalType": "bytes",
        "name": "optParams",
        "type": "bytes"
      }
    ],
    "name": "setProvider",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "internalType": "bytes32",
        "name": "deliverable",
        "type": "bytes32"
      },
      {
        "internalType": "bytes",
        "name": "optParams",
        "type": "bytes"
      }
    ],
    "name": "submit",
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
    "inputs": [],
    "name": "unpause",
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

// src/core/multicall.ts
var MULTICALL3_ADDRESS = "0xcA11bde05977b3631167028862bE2a173976CA11";
var DEFAULT_BATCH_SIZE = 100;
async function multicallRead(client, opts) {
  const {
    address,
    abi,
    functionName,
    callArgsList,
    batchSize = DEFAULT_BATCH_SIZE,
    allowFailure = true
  } = opts;
  if (callArgsList.length === 0) {
    return [];
  }
  if (!abi.some((item) => item.type === "function" && item.name === functionName)) {
    throw new Error(`Function ${functionName} not found in ABI`);
  }
  const results = [];
  for (let i = 0; i < callArgsList.length; i += batchSize) {
    const batch = callArgsList.slice(i, i + batchSize);
    const contracts = batch.map((args) => ({
      address,
      abi,
      functionName,
      args
    }));
    const batchResults = await callWithRetry(async () => {
      const result = await client.multicall({
        contracts,
        allowFailure: true,
        batchSize: 0,
        multicallAddress: MULTICALL3_ADDRESS
      });
      const rateLimited = result.find(
        (entry) => entry.status === "failure" && isRateLimitError(entry.error)
      );
      if (rateLimited && rateLimited.status === "failure") {
        throw rateLimited.error;
      }
      return result;
    });
    for (const entry of batchResults) {
      if (entry.status === "success") {
        results.push([true, entry.result]);
      } else if (allowFailure) {
        results.push([false, null]);
      } else {
        throw new Error(
          `multicallRead: call failed (allowFailure=false): ${describeError(entry.error)}`
        );
      }
    }
  }
  return results;
}
async function callWithRetry(fn) {
  let lastError;
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (isRateLimitError(error) && attempt < MAX_RETRIES - 1) {
        await sleep(RETRY_BASE_DELAY * 2 ** attempt * 1e3);
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

// src/erc8183/commerce.ts
function decodeJob(raw) {
  return {
    id: raw.id,
    client: getAddress(raw.client),
    provider: getAddress(raw.provider),
    evaluator: getAddress(raw.evaluator),
    description: raw.description,
    budget: raw.budget,
    expiredAt: raw.expiredAt,
    status: raw.status,
    hook: getAddress(raw.hook),
    submittedAt: raw.submittedAt,
    deliverable: raw.deliverable
  };
}
function assertBytes32(value, label) {
  if (size(value) !== 32) {
    throw new Error(`${label} must be exactly 32 bytes`);
  }
}
var CommerceClient = class extends ContractBase {
  constructor(client, contractAddress, walletProvider, opts) {
    super({
      client,
      address: getAddress(contractAddress),
      abi: agenticCommerceAbi,
      walletProvider: walletProvider ?? null,
      paymaster: opts?.paymaster ?? null,
      receiptTimeout: opts?.receiptTimeout ?? null
    });
  }
  // ----------------------------------------------------------------- writes
  /** Try to recover the `jobId` assigned by `createJob` from the
   * `JobCreated` event in the transaction's receipt logs.
   *
   * Mirrors `self.contract.events.JobCreated().process_receipt(receipt)` in
   * `python/bnbagent/erc8183/commerce.py`, which is bound to this contract
   * instance and therefore only ever decodes logs (a) emitted by this
   * contract and (b) matching the `JobCreated` signature. viem's
   * `decodeEventLog` has neither binding: it happily decodes any log whose
   * topic0 matches *some* event in the ABI regardless of which contract
   * emitted it, and — since `eventName` is only a type hint, not a runtime
   * filter — it will decode e.g. a `JobFunded` log (which also carries a
   * `jobId`) as itself and hand back matching args instead of throwing. So
   * we filter by `log.address` first to avoid a same-topic0 log from an
   * unrelated contract, and check `decoded.eventName` to avoid mistaking a
   * different event (from this contract) that happens to share a `jobId`
   * field for `JobCreated`. */
  parseJobCreatedId(logs) {
    const address = this.address.toLowerCase();
    for (const log of logs) {
      if (log.address.toLowerCase() !== address) {
        continue;
      }
      try {
        const decoded = decodeEventLog({
          abi: agenticCommerceAbi,
          eventName: "JobCreated",
          data: log.data,
          topics: log.topics
        });
        if (decoded.eventName !== "JobCreated") {
          continue;
        }
        const jobId = decoded.args.jobId;
        if (jobId !== void 0) {
          return jobId;
        }
      } catch {
      }
    }
    return null;
  }
  recoverCreatedJobId(result) {
    let jobId = result.jobId ?? null;
    if (jobId == null && result.receipt) {
      jobId = this.parseJobCreatedId(result.receipt.logs);
    }
    return { ...result, jobId };
  }
  /** Create a new job (`Open` state). */
  async createJob(opts) {
    const hook = opts.hook ?? ZERO_ADDRESS;
    const intent = {
      name: ERC8183_CREATE_JOB,
      kwargs: {
        provider: opts.provider,
        evaluator: opts.evaluator,
        expiredAt: opts.expiredAt,
        description: opts.description,
        hook
      },
      call: {
        address: this.address,
        abi: this.abi,
        functionName: "createJob",
        args: [
          getAddress(opts.provider),
          getAddress(opts.evaluator),
          opts.expiredAt,
          opts.description,
          getAddress(hook)
        ]
      },
      description: "create job"
    };
    return this.recoverCreatedJobId(await this.executeIntent(intent));
  }
  /** Create a new job bound to an explicitly selected payment token. */
  async createJobWithToken(opts) {
    const token = getAddress(opts.token);
    const hook = getAddress(opts.hook);
    const intent = {
      name: ERC8183_CREATE_JOB_WITH_TOKEN,
      kwargs: {
        provider: opts.provider,
        evaluator: opts.evaluator,
        expiredAt: opts.expiredAt,
        description: opts.description,
        hook: opts.hook,
        token
      },
      call: {
        address: this.address,
        abi: this.abi,
        functionName: "createJobWithToken",
        args: [
          getAddress(opts.provider),
          getAddress(opts.evaluator),
          opts.expiredAt,
          opts.description,
          hook,
          token
        ]
      },
      description: "create job with token"
    };
    return this.recoverCreatedJobId(await this.executeIntent(intent));
  }
  async setProvider(jobId, provider, optParams = "0x") {
    return this.executeIntent({
      name: ERC8183_SET_PROVIDER,
      kwargs: { jobId, provider, optParams },
      call: {
        address: this.address,
        abi: this.abi,
        functionName: "setProvider",
        args: [jobId, getAddress(provider), optParams]
      },
      description: "set provider"
    });
  }
  async setBudget(jobId, amount, optParams = "0x") {
    return this.executeIntent({
      name: ERC8183_SET_BUDGET,
      kwargs: { jobId, amount, optParams },
      call: {
        address: this.address,
        abi: this.abi,
        functionName: "setBudget",
        args: [jobId, amount, optParams]
      },
      description: "set budget"
    });
  }
  /** Deposit escrow. Caller MUST have approved `expectedBudget` first. */
  async fund(jobId, expectedBudget, optParams = "0x") {
    return this.executeIntent({
      name: ERC8183_FUND,
      kwargs: { jobId, expectedBudget, optParams },
      call: {
        address: this.address,
        abi: this.abi,
        functionName: "fund",
        args: [jobId, expectedBudget, optParams]
      },
      description: "fund job"
    });
  }
  async submit(jobId, deliverable, optParams = "0x") {
    assertBytes32(deliverable, "deliverable");
    return this.executeIntent({
      name: ERC8183_SUBMIT,
      kwargs: { jobId, deliverable, optParams },
      call: {
        address: this.address,
        abi: this.abi,
        functionName: "submit",
        args: [jobId, deliverable, optParams]
      },
      description: "submit deliverable"
    });
  }
  /** Evaluator-only. Routed jobs are completed via `RouterClient.settle`. */
  async complete(jobId, reason = ZERO_REASON, optParams = "0x") {
    assertBytes32(reason, "reason");
    return this.executeIntent({
      name: ERC8183_COMPLETE,
      kwargs: { jobId, reason, optParams },
      call: {
        address: this.address,
        abi: this.abi,
        functionName: "complete",
        args: [jobId, reason, optParams]
      },
      description: "complete job"
    });
  }
  /** Client (while Open) or evaluator (while Funded/Submitted). */
  async reject(jobId, reason = ZERO_REASON, optParams = "0x") {
    assertBytes32(reason, "reason");
    return this.executeIntent({
      name: ERC8183_REJECT,
      kwargs: { jobId, reason, optParams },
      call: {
        address: this.address,
        abi: this.abi,
        functionName: "reject",
        args: [jobId, reason, optParams]
      },
      description: "reject job"
    });
  }
  /** Permissionless refund path after `expiredAt`. Not pausable, no hook. */
  async claimRefund(jobId) {
    return this.executeIntent({
      name: ERC8183_CLAIM_REFUND,
      kwargs: { jobId },
      call: {
        address: this.address,
        abi: this.abi,
        functionName: "claimRefund",
        args: [jobId]
      },
      description: "claim refund"
    });
  }
  // ------------------------------------------------------------------ views
  async getJob(jobId) {
    const raw = await this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: agenticCommerceAbi,
        functionName: "getJob",
        args: [jobId]
      })
    );
    return decodeJob(raw);
  }
  async jobCounter() {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: agenticCommerceAbi,
        functionName: "jobCounter"
      })
    );
  }
  async paymentToken() {
    return getAddress(
      await this.callWithRetry(
        () => this.client.readContract({
          address: this.address,
          abi: agenticCommerceAbi,
          functionName: "paymentToken"
        })
      )
    );
  }
  async jobPaymentToken(jobId) {
    return getAddress(
      await this.callWithRetry(
        () => this.client.readContract({
          address: this.address,
          abi: agenticCommerceAbi,
          functionName: "jobPaymentToken",
          args: [jobId]
        })
      )
    );
  }
  async isPaymentTokenSupported(token) {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: agenticCommerceAbi,
        functionName: "isPaymentTokenSupported",
        args: [getAddress(token)]
      })
    );
  }
  async platformFeeBp() {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: agenticCommerceAbi,
        functionName: "platformFeeBP"
      })
    );
  }
  async platformTreasury() {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: agenticCommerceAbi,
        functionName: "platformTreasury"
      })
    );
  }
  async jobHasBudget(jobId) {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: agenticCommerceAbi,
        functionName: "jobHasBudget",
        args: [jobId]
      })
    );
  }
  /** Batch read via Multicall3 — optional convenience for indexers. */
  async getJobsBatch(jobIds) {
    if (jobIds.length === 0) {
      return [];
    }
    const rawResults = await multicallRead(this.client, {
      address: this.address,
      abi: this.abi,
      functionName: "getJob",
      callArgsList: jobIds.map((jobId) => [jobId])
    });
    return rawResults.map(([success, decoded]) => {
      if (!success || !decoded) {
        return null;
      }
      try {
        return decodeJob(decoded);
      } catch {
        return null;
      }
    });
  }
  // --------------------------------------------------------- event helpers
  async getJobFundedEvents(fromBlock, toBlock = "latest", provider, jobId) {
    const args = {};
    if (provider) {
      args.provider = getAddress(provider);
    }
    if (jobId !== void 0) {
      args.jobId = jobId;
    }
    const logs = await this.readEvents({
      eventName: "JobFunded",
      fromBlock,
      toBlock,
      args: Object.keys(args).length > 0 ? args : void 0
    });
    return logs.map((log) => ({
      jobId: log.args.jobId,
      client: log.args.client,
      provider: log.args.provider,
      amount: log.args.amount,
      blockNumber: log.blockNumber,
      transactionHash: log.transactionHash
    }));
  }
  async getJobCreatedEvents(fromBlock, toBlock = "latest") {
    const logs = await this.readEvents({
      eventName: "JobCreated",
      fromBlock,
      toBlock
    });
    return logs.map((log) => ({
      jobId: log.args.jobId,
      client: log.args.client,
      provider: log.args.provider,
      evaluator: log.args.evaluator,
      expiredAt: log.args.expiredAt,
      blockNumber: log.blockNumber,
      transactionHash: log.transactionHash
    }));
  }
  /** `JobSubmitted(jobId, provider, deliverable)` events in a block range. */
  async getJobSubmittedEvents(fromBlock, toBlock = "latest", jobId) {
    const logs = await this.readEvents({
      eventName: "JobSubmitted",
      fromBlock,
      toBlock,
      args: jobId !== void 0 ? { jobId } : void 0
    });
    return logs.map((log) => ({
      jobId: log.args.jobId,
      provider: log.args.provider,
      deliverable: log.args.deliverable,
      blockNumber: log.blockNumber,
      transactionHash: log.transactionHash
    }));
  }
};

// src/erc8183/constants.ts
var ERC8183_ENV_PREFIX = "ERC8183_";
function getErc8183Config(network = "bsc-testnet") {
  const nc = resolveNetwork(network);
  return {
    name: nc.name,
    chain_id: nc.chainId,
    rpc_url: nc.rpcUrl,
    paymaster_url: nc.paymasterUrl ?? "",
    paymaster: nc.usePaymaster,
    commerce_contract: getEnv("COMMERCE_ADDRESS", void 0, ERC8183_ENV_PREFIX) ?? nc.commerceContract,
    router_contract: getEnv("ROUTER_ADDRESS", void 0, ERC8183_ENV_PREFIX) ?? nc.routerContract,
    policy_contract: getEnv("POLICY_ADDRESS", void 0, ERC8183_ENV_PREFIX) ?? nc.policyContract
  };
}
function resolveErc8183Network(network = "bsc-testnet") {
  const nc = resolveNetwork(network);
  if (typeof network !== "string") {
    return nc;
  }
  return {
    ...nc,
    commerceContract: getEnv("COMMERCE_ADDRESS", void 0, ERC8183_ENV_PREFIX) ?? nc.commerceContract,
    routerContract: getEnv("ROUTER_ADDRESS", void 0, ERC8183_ENV_PREFIX) ?? nc.routerContract,
    policyContract: getEnv("POLICY_ADDRESS", void 0, ERC8183_ENV_PREFIX) ?? nc.policyContract
  };
}

// src/erc8183/policy.ts
import { getAddress as getAddress2, hexToString } from "viem";

// src/abis/optimisticPolicy.ts
var optimisticPolicyAbi = [
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "commerce_",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "router_",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "admin_",
        "type": "address"
      },
      {
        "internalType": "uint64",
        "name": "disputeWindow_",
        "type": "uint64"
      },
      {
        "internalType": "uint16",
        "name": "initialQuorum_",
        "type": "uint16"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "inputs": [],
    "name": "AlreadyDisputed",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "AlreadyInitialised",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "AlreadyVoted",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotAdmin",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotClient",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotDisputed",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotPendingAdmin",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotRouter",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotSubmitted",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotVoter",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "OutsideDisputeWindow",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "QuorumOutOfRange",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "QuorumZero",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "SubmissionTooLate",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "UnknownVoter",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "VoterAlreadyExists",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "WouldBreakQuorum",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "WrongJobStatus",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ZeroAddress",
    "type": "error"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "previousAdmin",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "pendingAdmin",
        "type": "address"
      }
    ],
    "name": "AdminTransferStarted",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "previousAdmin",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "newAdmin",
        "type": "address"
      }
    ],
    "name": "AdminTransferred",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "client",
        "type": "address"
      }
    ],
    "name": "Disputed",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "bytes32",
        "name": "deliverable",
        "type": "bytes32"
      },
      {
        "indexed": false,
        "internalType": "uint64",
        "name": "submittedAt",
        "type": "uint64"
      },
      {
        "indexed": false,
        "internalType": "bytes",
        "name": "optParams",
        "type": "bytes"
      }
    ],
    "name": "JobInitialised",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint16",
        "name": "rejectVotes",
        "type": "uint16"
      }
    ],
    "name": "QuorumReached",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": false,
        "internalType": "uint16",
        "name": "oldQuorum",
        "type": "uint16"
      },
      {
        "indexed": false,
        "internalType": "uint16",
        "name": "newQuorum",
        "type": "uint16"
      }
    ],
    "name": "QuorumUpdated",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "voter",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint16",
        "name": "rejectVotes",
        "type": "uint16"
      }
    ],
    "name": "VoteCast",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "voter",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint16",
        "name": "activeVoterCount",
        "type": "uint16"
      }
    ],
    "name": "VoterAdded",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "voter",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint16",
        "name": "activeVoterCount",
        "type": "uint16"
      }
    ],
    "name": "VoterRemoved",
    "type": "event"
  },
  {
    "inputs": [],
    "name": "REASON_APPROVED",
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
    "name": "REASON_REJECTED",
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
    "name": "acceptAdmin",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "activeVoterCount",
    "outputs": [
      {
        "internalType": "uint16",
        "name": "",
        "type": "uint16"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "voter",
        "type": "address"
      }
    ],
    "name": "addVoter",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "admin",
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
        "name": "jobId",
        "type": "uint256"
      },
      {
        "internalType": "bytes",
        "name": "",
        "type": "bytes"
      }
    ],
    "name": "check",
    "outputs": [
      {
        "internalType": "uint8",
        "name": "verdict",
        "type": "uint8"
      },
      {
        "internalType": "bytes32",
        "name": "reason",
        "type": "bytes32"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "commerce",
    "outputs": [
      {
        "internalType": "contract IACP",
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
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "name": "dispute",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "name": "disputeQuorumSnapshot",
    "outputs": [
      {
        "internalType": "uint16",
        "name": "",
        "type": "uint16"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "disputeWindow",
    "outputs": [
      {
        "internalType": "uint64",
        "name": "",
        "type": "uint64"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "name": "disputed",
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
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "voter",
        "type": "address"
      }
    ],
    "name": "hasVoted",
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
    "inputs": [
      {
        "internalType": "address",
        "name": "voter",
        "type": "address"
      }
    ],
    "name": "isVoter",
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
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "internalType": "bytes32",
        "name": "deliverable",
        "type": "bytes32"
      },
      {
        "internalType": "bytes",
        "name": "optParams",
        "type": "bytes"
      }
    ],
    "name": "onSubmitted",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "pendingAdmin",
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
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "name": "rejectVotes",
    "outputs": [
      {
        "internalType": "uint16",
        "name": "",
        "type": "uint16"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "voter",
        "type": "address"
      }
    ],
    "name": "removeVoter",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "router",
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
        "internalType": "uint16",
        "name": "newQuorum",
        "type": "uint16"
      }
    ],
    "name": "setQuorum",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "name": "submittedAt",
    "outputs": [
      {
        "internalType": "uint64",
        "name": "",
        "type": "uint64"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "newAdmin",
        "type": "address"
      }
    ],
    "name": "transferAdmin",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "voteQuorum",
    "outputs": [
      {
        "internalType": "uint16",
        "name": "",
        "type": "uint16"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "name": "voteReject",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  }
];

// src/erc8183/policy.ts
var TIGHT_WINDOW_BLOCKS = 10n;
var FALLBACK_WINDOW_BLOCKS = 1000n;
var PolicyClient = class extends ContractBase {
  constructor(client, contractAddress, walletProvider, opts) {
    super({
      client,
      address: getAddress2(contractAddress),
      abi: optimisticPolicyAbi,
      walletProvider: walletProvider ?? null,
      paymaster: opts?.paymaster ?? null,
      receiptTimeout: opts?.receiptTimeout ?? null
    });
  }
  // ----------------------------------------------------------------- writes
  /** Client raises a dispute. MUST be within dispute window. */
  async dispute(jobId) {
    return this.executeIntent({
      name: ERC8183_DISPUTE,
      kwargs: { jobId },
      call: {
        address: this.address,
        abi: this.abi,
        functionName: "dispute",
        args: [jobId]
      },
      description: "dispute job"
    });
  }
  /** Whitelisted voter casts a reject vote (one per voter per job). */
  async voteReject(jobId) {
    return this.executeIntent({
      name: ERC8183_VOTE_REJECT,
      kwargs: { jobId },
      call: {
        address: this.address,
        abi: this.abi,
        functionName: "voteReject",
        args: [jobId]
      },
      description: "vote reject"
    });
  }
  // --------------------------------------------------------- admin writes
  /**
   * Owner-only admin op. Deliberately NOT run through the intent seam
   * (`executeIntent`) — always self-pays via `sendTx`.
   */
  async addVoter(voter) {
    return this.sendTx({
      functionName: "addVoter",
      args: [getAddress2(voter)]
    });
  }
  /** Owner-only admin op. Deliberately NOT run through the intent seam. */
  async removeVoter(voter) {
    return this.sendTx({
      functionName: "removeVoter",
      args: [getAddress2(voter)]
    });
  }
  /** Owner-only admin op. Deliberately NOT run through the intent seam. */
  async setQuorum(newQuorum) {
    return this.sendTx({
      functionName: "setQuorum",
      args: [newQuorum]
    });
  }
  // ------------------------------------------------------------------ views
  /** Simulate the verdict the Router would see right now. */
  async check(jobId, evidence = "0x") {
    const [verdict, reason] = await this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: optimisticPolicyAbi,
        functionName: "check",
        args: [jobId, evidence]
      })
    );
    return [verdict, reason];
  }
  async submittedAt(jobId) {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: optimisticPolicyAbi,
        functionName: "submittedAt",
        args: [jobId]
      })
    );
  }
  async disputed(jobId) {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: optimisticPolicyAbi,
        functionName: "disputed",
        args: [jobId]
      })
    );
  }
  async rejectVotes(jobId) {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: optimisticPolicyAbi,
        functionName: "rejectVotes",
        args: [jobId]
      })
    );
  }
  async hasVoted(jobId, voter) {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: optimisticPolicyAbi,
        functionName: "hasVoted",
        args: [jobId, getAddress2(voter)]
      })
    );
  }
  async isVoter(voter) {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: optimisticPolicyAbi,
        functionName: "isVoter",
        args: [getAddress2(voter)]
      })
    );
  }
  async disputeWindow() {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: optimisticPolicyAbi,
        functionName: "disputeWindow"
      })
    );
  }
  async voteQuorum() {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: optimisticPolicyAbi,
        functionName: "voteQuorum"
      })
    );
  }
  /**
   * `voteQuorum` value snapshotted at `dispute()` time. Returns `0` if the
   * job has never been disputed. After `dispute`, the snapshot is the
   * threshold `check` will use, even if an admin later calls `setQuorum` —
   * protects pending disputes from retroactive admin adjustments.
   */
  async disputeQuorumSnapshot(jobId) {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: optimisticPolicyAbi,
        functionName: "disputeQuorumSnapshot",
        args: [jobId]
      })
    );
  }
  async activeVoterCount() {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: optimisticPolicyAbi,
        functionName: "activeVoterCount"
      })
    );
  }
  async admin() {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: optimisticPolicyAbi,
        functionName: "admin"
      })
    );
  }
  async commerce() {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: optimisticPolicyAbi,
        functionName: "commerce"
      })
    );
  }
  async router() {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: optimisticPolicyAbi,
        functionName: "router"
      })
    );
  }
  /**
   * Return the `deliverable_url` for a submitted job.
   *
   * Reads the `JobInitialised` event emitted by `onSubmitted` and parses
   * `optParams` (JSON bytes) to extract `deliverable_url`. Returns it only
   * when it is a non-empty string; `null` when the event is not found
   * (unless `requireLog`) or carries no usable `deliverable_url`, which is
   * up to the provider. A failed log query is not proof of absence: it
   * throws {@link RpcRangeLimitError} for a rate/range limit (`-32005`) and
   * {@link NetworkError} otherwise, both retryable.
   *
   * Prefer calling the ERC8183 facade's `getDeliverableUrl`, which
   * auto-resolves `hintBlock` from the job's `submittedAt`. If called
   * directly without `hintBlock`, a 1000-block fallback window is used.
   */
  async getDeliverableUrl(jobId, opts) {
    let currentBlock = null;
    try {
      currentBlock = await this.client.getBlockNumber();
    } catch {
      currentBlock = null;
    }
    let fromBlock;
    let toBlock;
    if (opts?.hintBlock !== void 0) {
      const hint = opts.hintBlock;
      fromBlock = hint > TIGHT_WINDOW_BLOCKS ? hint - TIGHT_WINDOW_BLOCKS : 0n;
      toBlock = hint + TIGHT_WINDOW_BLOCKS;
    } else if (currentBlock !== null) {
      fromBlock = currentBlock > FALLBACK_WINDOW_BLOCKS ? currentBlock - FALLBACK_WINDOW_BLOCKS : 0n;
      toBlock = "latest";
    } else {
      throw new RpcRangeLimitError(
        "Cannot bound deliverable query without a block height"
      );
    }
    let logs;
    try {
      logs = await this.readEvents({
        eventName: "JobInitialised",
        fromBlock,
        toBlock,
        args: { jobId }
      });
    } catch (error) {
      const message = describeError(error);
      if (message.includes("-32005") || message.toLowerCase().includes("limit exceeded")) {
        throw new RpcRangeLimitError(
          `JobInitialised scan for job ${jobId} hit the RPC range/rate limit; retry later`
        );
      }
      throw Object.assign(
        new NetworkError(
          `JobInitialised scan for job ${jobId} failed; retry later`
        ),
        { cause: error }
      );
    }
    if (logs.length === 0) {
      if (opts?.requireLog) {
        throw new NetworkError(
          `no JobInitialised log for submitted job ${jobId} in blocks ${fromBlock}..${toBlock}: the RPC returned an incomplete result; retry later`
        );
      }
      return null;
    }
    const raw = logs[0]?.args.optParams;
    if (!raw || raw === "0x") {
      return null;
    }
    let params;
    try {
      params = JSON.parse(hexToString(raw));
    } catch (error) {
      console.warn(
        `[PolicyClient] getDeliverableUrl(${jobId}) parse failed: ${describeError(error)}`
      );
      return null;
    }
    const url = params !== null && typeof params === "object" ? params.deliverable_url : void 0;
    return typeof url === "string" && url.length > 0 ? url : null;
  }
};

// src/erc8183/schema.ts
import { bytesToHex } from "viem";
var SCHEMA_VERSION = 1;
var SUPPORTED_VERSIONS = /* @__PURE__ */ new Set([SCHEMA_VERSION]);
function typeName(v) {
  if (v === null) return "null";
  if (v === void 0) return "undefined";
  if (Array.isArray(v)) return "array";
  return typeof v;
}
function unsupportedVersionError(kind, version) {
  const supported = [...SUPPORTED_VERSIONS].sort((a, b) => a - b);
  return new Error(
    `Unsupported ${kind} version ${JSON.stringify(version)}. Supported: ${JSON.stringify(supported)}`
  );
}
var DeliverableManifest = class _DeliverableManifest {
  version;
  jobId;
  chainId;
  contracts;
  response;
  metadata;
  constructor(opts) {
    this.version = opts.version;
    this.jobId = opts.jobId;
    this.chainId = opts.chainId;
    this.contracts = opts.contracts;
    this.response = opts.response;
    this.metadata = opts.metadata ?? {};
  }
  // ---------------------------------------------------------------- hash
  /**
   * Return `keccak256(canonical manifest JSON)` as a 32-byte hex string.
   *
   * This is the `deliverable` bytes32 passed to
   * `AgenticCommerceUpgradeable.submit`. Verifiers reproduce it by fetching
   * the manifest from the URL in `optParams` and calling
   * `DeliverableManifest.fromDict(fetched).manifestHash()`.
   */
  manifestHash() {
    return keccakOfCanonicalJson(this.toDict());
  }
  /** Return `true` if `onChainHash` matches `manifestHash()`. */
  verify(onChainHash) {
    const hash = this.manifestHash();
    const onChainHex = typeof onChainHash === "string" ? onChainHash : bytesToHex(onChainHash);
    return hash.toLowerCase() === onChainHex.toLowerCase();
  }
  // ------------------------------------------------------------ serialisation
  toDict() {
    const response = {
      content: this.response.content
    };
    if (this.response.contentType !== void 0) {
      response.content_type = this.response.contentType;
    }
    return {
      version: this.version,
      job_id: this.jobId,
      chain_id: this.chainId,
      contracts: this.contracts,
      response,
      metadata: this.metadata
    };
  }
  static fromDict(d) {
    const version = d.version;
    if (!SUPPORTED_VERSIONS.has(version)) {
      throw unsupportedVersionError("DeliverableManifest", version);
    }
    const response = d.response;
    if (!response || typeof response !== "object" || !("content" in response)) {
      throw new Error("DeliverableManifest.response must contain 'content'");
    }
    for (const field of ["job_id", "chain_id", "contracts"]) {
      if (!(field in d)) {
        throw new Error(
          `DeliverableManifest missing required field: '${field}'`
        );
      }
    }
    return new _DeliverableManifest({
      version,
      jobId: d.job_id,
      chainId: d.chain_id,
      contracts: d.contracts,
      response: {
        content: response.content,
        ..."content_type" in response ? { contentType: response.content_type } : {}
      },
      metadata: d.metadata ?? {}
    });
  }
};
var JobDescription = class _JobDescription {
  version;
  negotiatedAt;
  task;
  terms;
  price;
  currency;
  quoteExpiresAt;
  negotiationHash;
  providerSig;
  constructor(opts) {
    this.version = opts.version;
    this.negotiatedAt = opts.negotiatedAt;
    this.task = opts.task;
    this.terms = opts.terms;
    this.price = opts.price;
    this.currency = opts.currency;
    this.quoteExpiresAt = opts.quoteExpiresAt ?? null;
    this.negotiationHash = opts.negotiationHash ?? null;
    this.providerSig = opts.providerSig ?? null;
  }
  // ------------------------------------------------------------ serialisation
  toDict() {
    const d = {
      version: this.version,
      negotiated_at: this.negotiatedAt,
      task: this.task,
      terms: this.terms,
      price: this.price,
      currency: this.currency
    };
    if (this.quoteExpiresAt !== null) {
      d.quote_expires_at = this.quoteExpiresAt;
    }
    if (this.negotiationHash !== null) {
      d.negotiation_hash = this.negotiationHash;
    }
    if (this.providerSig !== null) {
      d.provider_sig = this.providerSig;
    }
    return d;
  }
  static fromDict(d) {
    const version = d.version;
    if (!SUPPORTED_VERSIONS.has(version)) {
      throw unsupportedVersionError("JobDescription", version);
    }
    const negotiatedAt = d.negotiated_at;
    if (typeof negotiatedAt !== "number" || !Number.isInteger(negotiatedAt)) {
      throw new Error(
        `negotiated_at must be int, got ${typeName(negotiatedAt)}`
      );
    }
    const quoteExpiresAtRaw = d.quote_expires_at;
    let quoteExpiresAt2 = null;
    if (quoteExpiresAtRaw !== void 0 && quoteExpiresAtRaw !== null) {
      if (typeof quoteExpiresAtRaw !== "number" || !Number.isInteger(quoteExpiresAtRaw)) {
        throw new Error(
          `quote_expires_at must be int or null, got ${typeName(quoteExpiresAtRaw)}`
        );
      }
      quoteExpiresAt2 = quoteExpiresAtRaw;
    }
    return new _JobDescription({
      version,
      negotiatedAt,
      task: d.task,
      terms: d.terms,
      price: d.price,
      currency: d.currency,
      quoteExpiresAt: quoteExpiresAt2,
      negotiationHash: d.negotiation_hash ?? null,
      providerSig: d.provider_sig ?? null
    });
  }
  /**
   * Parse a `job.description` string.
   *
   * Returns `null` for plain-text descriptions (legacy or unstructured).
   * Returns `null` if the JSON has no `version` field.
   * Throws if the version is present but unsupported.
   */
  static fromStr(description) {
    if (!description || !description.trim().startsWith("{")) {
      return null;
    }
    let parsed;
    try {
      parsed = JSON.parse(description);
    } catch {
      return null;
    }
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed) || !("version" in parsed)) {
      return null;
    }
    return _JobDescription.fromDict(parsed);
  }
};

// src/erc8183/negotiation.ts
import {
  BaseError,
  ContractFunctionRevertedError,
  ContractFunctionZeroDataError,
  getAddress as getAddress3
} from "viem";
var MAX_DESCRIPTION_BYTES = 4096;
var DescriptionTooLongError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "DescriptionTooLongError";
  }
};
var QuoteSigningError = class extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "QuoteSigningError";
  }
};
var ReasonCode = {
  PRICE_TOO_LOW: "0x01",
  DEADLINE_TOO_TIGHT: "0x02",
  INCAPABLE: "0x03",
  AMBIGUOUS_TERMS: "0x04",
  BUSY: "0x05",
  UNSUPPORTED: "0x06",
  /** task + terms exceed the on-chain description cap */
  TASK_TOO_LONG: "0x07"
};
function ensureHexPrefix(h) {
  return h.startsWith("0x") ? h : `0x${h}`;
}
function requireString(data, key) {
  const value = data[key];
  if (typeof value !== "string") {
    throw new Error(`negotiation request missing required field: ${key}`);
  }
  return value;
}
function normalizeAtomicPrice(value, fieldName = "price") {
  if (typeof value !== "string" || !/^(0|[1-9][0-9]*)$/.test(value)) {
    throw new Error(
      `${fieldName} must be a canonical non-negative integer string`
    );
  }
  return value;
}
function lacksMultiTokenSurface(error) {
  if (!(error instanceof BaseError)) return false;
  if (error.walk((e) => e instanceof ContractFunctionZeroDataError) !== null) {
    return true;
  }
  const reverted = error.walk(
    (e) => e instanceof ContractFunctionRevertedError
  );
  return reverted !== null && reverted.data === void 0 && reverted.signature === void 0;
}
var TermSpecification = class _TermSpecification {
  deliverables;
  qualityStandards;
  successCriteria;
  price;
  currency;
  evaluationRequired;
  evaluatorType;
  constructor(opts) {
    this.deliverables = opts.deliverables;
    this.qualityStandards = opts.qualityStandards;
    this.successCriteria = opts.successCriteria ?? null;
    this.price = opts.price ?? null;
    this.currency = opts.currency ?? null;
    this.evaluationRequired = opts.evaluationRequired ?? true;
    this.evaluatorType = opts.evaluatorType ?? "uma_oov3";
  }
  toDict() {
    const result = {
      deliverables: this.deliverables,
      quality_standards: this.qualityStandards,
      evaluation_required: this.evaluationRequired,
      evaluator_type: this.evaluatorType
    };
    if (this.successCriteria !== null) {
      result.success_criteria = this.successCriteria;
    }
    if (this.price !== null) {
      result.price = this.price;
    }
    if (this.currency !== null) {
      result.currency = this.currency;
    }
    return result;
  }
  static fromDict(data) {
    return new _TermSpecification({
      deliverables: requireString(data, "deliverables"),
      qualityStandards: requireString(data, "quality_standards"),
      successCriteria: data.success_criteria ?? null,
      price: data.price === void 0 || data.price === null ? null : normalizeAtomicPrice(data.price),
      currency: data.currency ?? null,
      evaluationRequired: data.evaluation_required ?? true,
      evaluatorType: data.evaluator_type ?? "uma_oov3"
    });
  }
};
var NegotiationRequest = class _NegotiationRequest {
  taskDescription;
  terms;
  contextUrls;
  requestId;
  constructor(opts) {
    this.taskDescription = opts.taskDescription;
    this.terms = opts.terms;
    this.contextUrls = opts.contextUrls ?? null;
    this.requestId = opts.requestId ?? null;
  }
  /** Return the request content (without hash). */
  toDict() {
    const result = {
      task_description: this.taskDescription,
      terms: this.terms.toDict()
    };
    if (this.contextUrls) {
      result.context_urls = this.contextUrls;
    }
    if (this.requestId) {
      result.request_id = this.requestId;
    }
    return result;
  }
  /**
   * Compute keccak256 hash of the canonical request for on-chain anchoring.
   * Returns hex string with 0x prefix.
   */
  computeHash() {
    return ensureHexPrefix(keccakOfText(canonicalJson(this.toDict())));
  }
  /**
   * Return wrapped structure with request content and its hash.
   *
   * ```
   * { request: { task_description, terms, ... }, request_hash: "0x..." }
   * ```
   */
  toEnvelope() {
    return {
      request: this.toDict(),
      request_hash: this.computeHash()
    };
  }
  static fromDict(data) {
    const taskDescription = requireString(data, "task_description");
    const terms = data.terms;
    if (terms == null) {
      throw new Error("negotiation request missing required field: terms");
    }
    if (typeof terms !== "object" || Array.isArray(terms)) {
      throw new Error("negotiation request field terms must be an object");
    }
    return new _NegotiationRequest({
      taskDescription,
      terms: TermSpecification.fromDict(terms),
      contextUrls: data.context_urls ?? null,
      requestId: data.request_id ?? null
    });
  }
  /**
   * Parse from envelope structure `{ request: {...}, request_hash: "0x..." }`.
   * Returns `[NegotiationRequest, requestHash]`.
   */
  static fromEnvelope(data) {
    const requestData = data.request ?? data;
    const requestHash = data.request_hash ?? "";
    return [_NegotiationRequest.fromDict(requestData), requestHash];
  }
};
var NegotiationResponse = class _NegotiationResponse {
  accepted;
  terms;
  estimatedCompletionSeconds;
  quoteExpiresAt;
  reasonCode;
  reason;
  details;
  constructor(opts) {
    this.accepted = opts.accepted;
    this.terms = opts.terms ?? null;
    this.estimatedCompletionSeconds = opts.estimatedCompletionSeconds ?? null;
    this.quoteExpiresAt = opts.quoteExpiresAt ?? null;
    this.reasonCode = opts.reasonCode ?? null;
    this.reason = opts.reason ?? null;
    this.details = opts.details ?? null;
  }
  /** Return the response content (without hash). */
  toDict() {
    const result = { accepted: this.accepted };
    if (this.terms !== null) {
      result.terms = this.terms.toDict();
    }
    if (this.estimatedCompletionSeconds !== null) {
      result.estimated_completion_seconds = this.estimatedCompletionSeconds;
    }
    if (this.quoteExpiresAt !== null) {
      result.quote_expires_at = this.quoteExpiresAt;
    }
    if (this.reasonCode !== null) {
      result.reason_code = this.reasonCode;
    }
    if (this.reason !== null) {
      result.reason = this.reason;
    }
    if (this.details !== null) {
      result.details = this.details;
    }
    return result;
  }
  /**
   * Return wrapped structure with response content and its hash. The hash
   * is of the response content, so they are at different layers.
   *
   * ```
   * { response: { accepted, terms, ... }, response_hash: "0x..." }
   * ```
   */
  toEnvelope() {
    return {
      response: this.toDict(),
      response_hash: this.computeHash()
    };
  }
  /**
   * Compute keccak256 hash of the canonical response for on-chain
   * anchoring. Returns hex string with 0x prefix.
   *
   * Deliberately EXCLUDES `reason_code` / `reason` — those are advisory
   * text for rejected quotes and must not affect the signed digest of an
   * accepted quote.
   */
  computeHash() {
    const canonicalData = { accepted: this.accepted };
    if (this.terms !== null) {
      canonicalData.terms = this.terms.toDict();
    }
    if (this.estimatedCompletionSeconds !== null) {
      canonicalData.estimated_completion_seconds = this.estimatedCompletionSeconds;
    }
    if (this.quoteExpiresAt !== null) {
      canonicalData.quote_expires_at = this.quoteExpiresAt;
    }
    return ensureHexPrefix(keccakOfText(canonicalJson(canonicalData)));
  }
  static fromDict(data) {
    let terms = null;
    const rawTerms = data.terms;
    if (rawTerms && Object.keys(rawTerms).length > 0) {
      terms = TermSpecification.fromDict(rawTerms);
    }
    return new _NegotiationResponse({
      accepted: data.accepted,
      terms,
      estimatedCompletionSeconds: data.estimated_completion_seconds ?? null,
      quoteExpiresAt: data.quote_expires_at ?? null,
      reasonCode: data.reason_code ?? null,
      reason: data.reason ?? null,
      details: data.details ?? null
    });
  }
  /**
   * Parse from envelope structure `{ response: {...}, response_hash: "0x..." }`.
   * Returns `[NegotiationResponse, responseHash]`.
   */
  static fromEnvelope(data) {
    const responseData = data.response ?? data;
    const responseHash = data.response_hash ?? "";
    return [_NegotiationResponse.fromDict(responseData), responseHash];
  }
};
var NegotiationResult = class {
  request;
  requestHash;
  response;
  responseHash;
  negotiationHash;
  providerSig;
  chainId;
  verifyingContract;
  constructor(opts) {
    this.request = opts.request;
    this.requestHash = opts.requestHash;
    this.response = opts.response;
    this.responseHash = opts.responseHash;
    this.negotiationHash = opts.negotiationHash ?? "";
    this.providerSig = opts.providerSig ?? "";
    this.chainId = opts.chainId ?? null;
    this.verifyingContract = opts.verifyingContract ?? null;
  }
  /** Whether the negotiation was accepted. */
  get accepted() {
    return this.response.accepted ?? false;
  }
  /** Return the full negotiation envelope. */
  toDict() {
    const result = {
      request: this.request,
      request_hash: this.requestHash,
      response: this.response,
      response_hash: this.responseHash
    };
    if (this.negotiationHash) {
      result.negotiation_hash = this.negotiationHash;
    }
    if (this.providerSig) {
      result.provider_sig = this.providerSig;
    }
    if (this.chainId !== null) {
      result.chain_id = this.chainId;
    }
    if (this.verifyingContract !== null) {
      result.verifying_contract = this.verifyingContract;
    }
    return result;
  }
};
function sanitizeForClaim(s) {
  if (typeof s !== "string") {
    return String(s);
  }
  let result = s.replaceAll("[", "(").replaceAll("]", ")");
  let out = "";
  for (const ch of result) {
    const code = ch.codePointAt(0) ?? 0;
    if (code >= 32 || ch === "	" || ch === "\n") {
      out += ch;
    }
  }
  result = out;
  return result;
}
function buildDescriptionContent(negotiationResult, chainId, verifyingContract) {
  const response = negotiationResult.response ?? {};
  const request = negotiationResult.request ?? {};
  if (!response.accepted) {
    throw new Error("Cannot build description from a rejected negotiation");
  }
  const responseTerms = response.terms ?? {};
  const price = responseTerms.price || "";
  const currency = responseTerms.currency || "";
  if (!price) {
    throw new Error("Negotiation response missing price");
  }
  if (!currency) {
    throw new Error("Negotiation response missing currency");
  }
  const terms = {
    deliverables: sanitizeForClaim(
      responseTerms.deliverables ?? ""
    ),
    quality_standards: sanitizeForClaim(
      responseTerms.quality_standards ?? ""
    )
  };
  const successCriteria = responseTerms.success_criteria;
  if (successCriteria && successCriteria.length > 0) {
    terms.success_criteria = successCriteria.map((c) => sanitizeForClaim(c));
  }
  const negotiatedAt = negotiationResult.negotiated_at || response.negotiated_at || Math.floor(Date.now() / 1e3);
  const quoteExpiresAt2 = negotiationResult.quote_expires_at || response.quote_expires_at;
  const content = {
    version: 1,
    negotiated_at: negotiatedAt,
    task: sanitizeForClaim(
      request.task_description ?? ""
    ),
    terms,
    price,
    currency
  };
  if (quoteExpiresAt2 !== void 0 && quoteExpiresAt2 !== null) {
    content.quote_expires_at = quoteExpiresAt2;
  }
  if (chainId !== void 0 && chainId !== null) {
    content.chain_id = chainId;
  }
  if (verifyingContract !== void 0 && verifyingContract !== null) {
    content.verifying_contract = getAddress3(verifyingContract);
  }
  return content;
}
function buildJobDescription(negotiationResult, maxLength = MAX_DESCRIPTION_BYTES) {
  const content = buildDescriptionContent(
    negotiationResult,
    negotiationResult.chain_id ?? null,
    negotiationResult.verifying_contract ?? null
  );
  const negotiationHash = negotiationResult.negotiation_hash ?? "";
  const providerSig = negotiationResult.provider_sig ?? "";
  if (negotiationHash) {
    content.negotiation_hash = negotiationHash;
  }
  if (providerSig) {
    content.provider_sig = providerSig;
  }
  const description = canonicalJson(content);
  if (description.length > maxLength) {
    throw new DescriptionTooLongError(
      `on-chain description is ${description.length} bytes, exceeds max_length=${maxLength}; shorten task_description / terms. Truncating would invalidate negotiation_hash / provider_sig.`
    );
  }
  return description;
}
function parseJobDescription(description) {
  return JobDescription.fromStr(description);
}
var NegotiationHandler = class _NegotiationHandler {
  /** Bounds the lifetime of provider_sig (15 minutes). */
  static MAX_QUOTE_TTL_SECONDS = 900;
  servicePrice;
  currency;
  estimatedCompletion;
  requireQualityStandards;
  walletProvider;
  quoteSigner;
  quoteTtlSeconds;
  chainId;
  verifyingContract;
  now;
  multiAsset = false;
  erc8183Client = null;
  configuredOffers = /* @__PURE__ */ new Map();
  activeOffers = /* @__PURE__ */ new Map();
  // Latched, because a deployment does not grow the selector under a running
  // seller; re-probing would spend one reverting call per negotiation. An
  // upgraded stack is picked up on restart.
  singleTokenDeployment = false;
  constructor(opts) {
    if (opts.walletProvider && opts.quoteSigner) {
      throw new Error(
        "NegotiationHandler accepts either walletProvider or quoteSigner, not both"
      );
    }
    const quoteTtlSeconds = opts.quoteTtlSeconds ?? _NegotiationHandler.MAX_QUOTE_TTL_SECONDS;
    if (!Number.isInteger(quoteTtlSeconds) || typeof quoteTtlSeconds === "boolean") {
      throw new Error(
        `quote_ttl_seconds must be int, got ${typeof opts.quoteTtlSeconds}`
      );
    }
    if (quoteTtlSeconds <= 0 || quoteTtlSeconds > _NegotiationHandler.MAX_QUOTE_TTL_SECONDS) {
      throw new Error(
        `quote_ttl_seconds must be in (0, ${_NegotiationHandler.MAX_QUOTE_TTL_SECONDS}], got ${quoteTtlSeconds}`
      );
    }
    this.servicePrice = normalizeAtomicPrice(opts.servicePrice, "servicePrice");
    this.currency = opts.currency;
    this.estimatedCompletion = opts.estimatedCompletionSeconds ?? 120;
    this.requireQualityStandards = opts.requireQualityStandards ?? true;
    this.walletProvider = opts.walletProvider ?? null;
    this.quoteSigner = opts.quoteSigner ?? null;
    this.quoteTtlSeconds = quoteTtlSeconds;
    this.chainId = opts.chainId ?? null;
    this.verifyingContract = opts.verifyingContract ?? null;
    this.now = opts.now ?? (() => Math.floor(Date.now() / 1e3));
    if (this.walletProvider !== null && this.chainId === null) {
      console.warn(
        "[NegotiationHandler] wallet_provider is set but chain_id is None; provider_sig will not be bound to a specific chain. Pass chain_id (or use from_erc8183_client) to prevent cross-chain replay."
      );
    }
    if (this.quoteSigner !== null && this.chainId === null) {
      console.warn(
        "[NegotiationHandler] quote_signer is set but chain_id is None; provider_sig will not be bound to a specific chain. Pass chain_id (or use from_erc8183_client) to prevent cross-chain replay."
      );
    }
  }
  /** Test-only accessor mirroring the Python `_currency` attribute used in ports. */
  get _currency() {
    return this.currency;
  }
  /** Test-only accessor mirroring the Python `_wallet_provider` attribute. */
  get _walletProvider() {
    return this.walletProvider;
  }
  /** Test-only accessor for the quote-specific signing seam. */
  get _quoteSigner() {
    return this.quoteSigner;
  }
  /** Test-only accessor mirroring the Python `_chain_id` attribute. */
  get _chainId() {
    return this.chainId;
  }
  /** Test-only accessor mirroring the Python `_verifying_contract` attribute. */
  get _verifyingContract() {
    return this.verifyingContract;
  }
  /**
   * Create a `NegotiationHandler` with currency fetched from the ERC-8183
   * contract.
   *
   * ```ts
   * import { ERC8183Client, EVMWalletProvider, NegotiationHandler } from "@bnbagent/sdk";
   *
   * const wallet = new EVMWalletProvider({ password: "...", privateKey: process.env.PRIVATE_KEY });
   * const erc8183 = await ERC8183Client.create({ walletProvider: wallet, network: "bsc-testnet" });
   *
   * const handler = await NegotiationHandler.fromErc8183Client(erc8183, {
   *   servicePrice: process.env.ERC8183_SERVICE_PRICE,
   * });
   * ```
   */
  static async fromErc8183Client(erc8183Client, opts) {
    const currency = await erc8183Client.paymentToken();
    return new _NegotiationHandler({
      servicePrice: opts.servicePrice,
      currency,
      estimatedCompletionSeconds: opts.estimatedCompletionSeconds,
      requireQualityStandards: opts.requireQualityStandards,
      walletProvider: opts.walletProvider,
      quoteSigner: opts.quoteSigner,
      quoteTtlSeconds: opts.quoteTtlSeconds,
      chainId: erc8183Client.network.chainId,
      verifyingContract: erc8183Client.commerce.address,
      now: opts.now
    });
  }
  /** Build a catalog-bound multi-asset seller and load its active snapshot. */
  static async fromErc8183ClientMulti(erc8183Client, opts) {
    const entries = Object.entries(opts.servicePrices);
    if (entries.length === 0) {
      throw new Error(
        "servicePrices must contain at least one canonical AssetId"
      );
    }
    const chainId = erc8183Client.network.chainId;
    const configured = /* @__PURE__ */ new Map();
    for (const [rawAssetId, rawPrice] of entries) {
      const assetId = parseAssetId(rawAssetId);
      const asset = getAsset(chainId, assetId);
      const price = normalizeAtomicPrice(
        rawPrice,
        `service price for ${assetId}`
      );
      configured.set(asset.address.toLowerCase(), { asset, price });
    }
    const defaults = listAssets(chainId).filter((asset) => asset.isDefault);
    if (defaults.length !== 1) {
      throw new Error(
        `chain_id=${chainId} asset catalog must contain exactly one default asset`
      );
    }
    const handler = new _NegotiationHandler({
      servicePrice: "0",
      currency: defaults[0].address,
      estimatedCompletionSeconds: opts.estimatedCompletionSeconds,
      requireQualityStandards: opts.requireQualityStandards,
      walletProvider: opts.walletProvider,
      quoteSigner: opts.quoteSigner,
      quoteTtlSeconds: opts.quoteTtlSeconds,
      chainId,
      verifyingContract: erc8183Client.commerce.address,
      now: opts.now
    });
    handler.multiAsset = true;
    handler.erc8183Client = erc8183Client;
    handler.configuredOffers = configured;
    await handler.refreshPaymentTokens();
    return handler;
  }
  /** Refresh live Commerce allowlist state, clearing stale offers on failure. */
  async refreshPaymentTokens() {
    const client = this.erc8183Client;
    if (!this.multiAsset || client === null) return [];
    this.activeOffers = /* @__PURE__ */ new Map();
    if (this.singleTokenDeployment) return this.refreshLegacyOffer(client);
    const refreshed = /* @__PURE__ */ new Map();
    try {
      for (const [address, offer] of this.configuredOffers) {
        if (await client.isPaymentTokenSupported(offer.asset.address)) {
          refreshed.set(address, offer);
        }
      }
    } catch (error) {
      if (lacksMultiTokenSurface(error)) {
        this.singleTokenDeployment = true;
        return this.refreshLegacyOffer(client);
      }
      throw new Error("payment-token refresh failed; active offers cleared", {
        cause: error
      });
    }
    this.activeOffers = refreshed;
    return [...refreshed.values()].map((offer) => offer.asset.assetId);
  }
  /**
   * Narrow the configured catalog to the one token a single-token deployment
   * can escrow. Assets the contract cannot hold stay inactive, so `negotiate`
   * refuses them by name rather than quoting a price no job could be funded
   * in — and the seller's default asset keeps working meanwhile.
   */
  async refreshLegacyOffer(client) {
    let legacyToken;
    try {
      legacyToken = (await client.paymentToken()).toLowerCase();
    } catch (error) {
      throw new Error("payment-token refresh failed; active offers cleared", {
        cause: error
      });
    }
    const offer = this.configuredOffers.get(legacyToken);
    if (offer === void 0) return [];
    this.activeOffers = /* @__PURE__ */ new Map([[legacyToken, offer]]);
    return [offer.asset.assetId];
  }
  /**
   * True once the bound Commerce deployment proved it has no multi-token
   * surface. Callers use this to tell an operator that the stack — not the
   * configuration — is what narrowed the offered assets.
   */
  get isSingleTokenDeployment() {
    return this.singleTokenDeployment;
  }
  supportedDetails() {
    return {
      supported_assets: this.multiAsset ? [...this.activeOffers.values()].map((offer) => offer.asset.assetId) : []
    };
  }
  selectOffer(requestedCurrency) {
    if (!this.multiAsset) {
      if (requestedCurrency !== null) {
        try {
          if (getAddress3(requestedCurrency) !== getAddress3(this.currency)) {
            return null;
          }
        } catch {
          return null;
        }
      }
      return { currency: this.currency, price: this.servicePrice };
    }
    if (requestedCurrency !== null) {
      let address;
      try {
        address = getAddress3(requestedCurrency).toLowerCase();
      } catch {
        return null;
      }
      const offer = this.activeOffers.get(address);
      return offer === void 0 ? null : { currency: offer.asset.address, price: offer.price };
    }
    let defaultAddress;
    try {
      defaultAddress = getAddress3(this.currency).toLowerCase();
    } catch {
      return null;
    }
    const defaultOffer = this.activeOffers.get(defaultAddress);
    if (defaultOffer !== void 0) {
      return {
        currency: defaultOffer.asset.address,
        price: defaultOffer.price
      };
    }
    if (this.configuredOffers.has(defaultAddress)) {
      return null;
    }
    const firstActive = this.activeOffers.values().next().value;
    return firstActive === void 0 ? null : { currency: firstActive.asset.address, price: firstActive.price };
  }
  /**
   * Process a negotiation request and return the result.
   *
   * If a walletProvider or quoteSigner is set, the result includes:
   *   - negotiationHash: keccak256 of the canonical description content
   *   - providerSig: provider-account signature over the EIP-191 digest
   */
  async negotiate(requestData, opts = {}) {
    let req;
    try {
      req = NegotiationRequest.fromDict(requestData);
    } catch (e) {
      return this.reject({
        requestData,
        reasonCode: ReasonCode.AMBIGUOUS_TERMS,
        reason: `Invalid request format: ${e.message}`
      });
    }
    const requestHash = ensureHexPrefix(req.computeHash());
    if (this.requireQualityStandards && !req.terms.qualityStandards) {
      return this.reject({
        requestData: req.toDict(),
        requestHash,
        reasonCode: ReasonCode.AMBIGUOUS_TERMS,
        reason: "quality_standards is required in terms."
      });
    }
    if (this.multiAsset) {
      try {
        await this.refreshPaymentTokens();
      } catch {
        return this.reject({
          requestData: req.toDict(),
          requestHash,
          reasonCode: ReasonCode.UNSUPPORTED,
          reason: "Payment-token availability could not be verified",
          details: this.supportedDetails()
        });
      }
      if (opts.price !== void 0) {
        return this.reject({
          requestData: req.toDict(),
          requestHash,
          reasonCode: ReasonCode.AMBIGUOUS_TERMS,
          reason: "A single price override is not valid for multi-asset offers"
        });
      }
    }
    const offer = this.selectOffer(req.terms.currency);
    if (offer === null) {
      return this.reject({
        requestData: req.toDict(),
        requestHash,
        reasonCode: ReasonCode.UNSUPPORTED,
        reason: "Requested payment token is unavailable",
        details: this.supportedDetails()
      });
    }
    const { price } = opts;
    if (price !== void 0) {
      let valid = true;
      try {
        normalizeAtomicPrice(price);
      } catch {
        valid = false;
      }
      if (!valid) {
        return this.reject({
          requestData: req.toDict(),
          requestHash,
          reasonCode: ReasonCode.AMBIGUOUS_TERMS,
          reason: `price must be a non-negative integer string, got ${JSON.stringify(price)}`
        });
      }
    }
    const effectivePrice = price !== void 0 ? price : offer.price;
    const effectiveEta = opts.estimatedCompletionSeconds !== void 0 ? opts.estimatedCompletionSeconds : this.estimatedCompletion;
    const now = this.now();
    let quoteExpiresAt2 = now + this.quoteTtlSeconds;
    const signerExpiry = this.quoteSigner?.validUntil;
    if (signerExpiry !== void 0) {
      if (!Number.isSafeInteger(signerExpiry)) {
        throw new Error(
          "quote signer validUntil must be an integer unix timestamp"
        );
      }
      if (signerExpiry <= now) {
        throw new Error("quote signer authorization has expired");
      }
      quoteExpiresAt2 = Math.min(quoteExpiresAt2, signerExpiry);
    }
    const responseTerms = new TermSpecification({
      deliverables: req.terms.deliverables,
      qualityStandards: req.terms.qualityStandards,
      successCriteria: req.terms.successCriteria,
      price: effectivePrice,
      currency: offer.currency
    });
    const response = new NegotiationResponse({
      accepted: true,
      terms: responseTerms,
      estimatedCompletionSeconds: effectiveEta,
      quoteExpiresAt: quoteExpiresAt2
    });
    const responseHash = ensureHexPrefix(response.computeHash());
    const partialResult = new NegotiationResult({
      request: req.toDict(),
      requestHash,
      response: response.toDict(),
      responseHash
    });
    const partialDict = partialResult.toDict();
    partialDict.negotiated_at = now;
    let negotiationHash = "";
    let providerSig = "";
    if (this.walletProvider || this.quoteSigner) {
      try {
        const content = buildDescriptionContent(
          partialDict,
          this.chainId,
          this.verifyingContract
        );
        const canonical = canonicalJson(content);
        negotiationHash = ensureHexPrefix(keccakOfText(canonical));
        if (this.quoteSigner) {
          const signature = await this.quoteSigner.signQuote(negotiationHash);
          if (!signature) {
            throw new Error("quote signer returned an empty signature");
          }
          providerSig = ensureHexPrefix(signature);
        } else if (this.walletProvider) {
          const sigResult = await this.walletProvider.signMessage(negotiationHash);
          providerSig = sigResult.signature ? ensureHexPrefix(sigResult.signature) : "";
          if (!providerSig) {
            throw new Error("wallet provider returned an empty signature");
          }
        }
      } catch (e) {
        console.error(
          `[NegotiationHandler] quote signing failed: ${e.message}`
        );
        throw new QuoteSigningError(
          `quote signing failed: ${e.message}`,
          { cause: e }
        );
      }
    }
    const responseDict = response.toDict();
    responseDict.negotiated_at = now;
    const boundChainId = negotiationHash ? this.chainId : null;
    const boundContract = negotiationHash ? this.verifyingContract : null;
    const result = new NegotiationResult({
      request: req.toDict(),
      requestHash,
      response: responseDict,
      responseHash,
      negotiationHash,
      providerSig,
      chainId: boundChainId,
      verifyingContract: boundContract
    });
    try {
      buildJobDescription(result.toDict());
    } catch (e) {
      if (e instanceof DescriptionTooLongError) {
        return this.reject({
          requestData: req.toDict(),
          requestHash,
          reasonCode: ReasonCode.TASK_TOO_LONG,
          reason: `task_description + terms exceed the on-chain description size limit (${MAX_DESCRIPTION_BYTES} bytes)`
        });
      }
      throw e;
    }
    return result;
  }
  /** Build a rejection response. */
  reject(opts) {
    const requestHash = opts.requestHash ?? "";
    const response = new NegotiationResponse({
      accepted: false,
      reasonCode: opts.reasonCode,
      reason: opts.reason,
      details: opts.details
    });
    const responseHash = requestHash ? ensureHexPrefix(response.computeHash()) : "";
    return new NegotiationResult({
      request: opts.requestData,
      requestHash,
      response: response.toDict(),
      responseHash
    });
  }
};

// src/erc8183/quoteVerify.ts
import {
  BaseError as BaseError2,
  ContractFunctionRevertedError as ContractFunctionRevertedError2,
  ContractFunctionZeroDataError as ContractFunctionZeroDataError2,
  getAddress as getAddress4,
  hashMessage,
  parseAbi,
  recoverMessageAddress
} from "viem";
var ERC1271_MAGIC_VALUE = "0x1626ba7e";
var ERC1271_ABI = parseAbi([
  "function isValidSignature(bytes32 hash, bytes signature) view returns (bytes4)"
]);
var HASH_HEX = /^0x[0-9a-fA-F]{64}$/;
var SIGNATURE_HEX = /^0x(?:[0-9a-fA-F]{2})+$/;
function signedContent(envelope) {
  if (envelope.response !== null && typeof envelope.response === "object" && !Array.isArray(envelope.response)) {
    return buildDescriptionContent(
      envelope,
      envelope.chain_id ?? null,
      envelope.verifying_contract ?? null
    );
  }
  return Object.fromEntries(
    Object.entries(envelope).filter(
      ([key]) => key !== "negotiation_hash" && key !== "provider_sig"
    )
  );
}
function quoteExpiresAt(envelope) {
  if (envelope.response !== null && typeof envelope.response === "object" && !Array.isArray(envelope.response)) {
    return envelope.quote_expires_at || envelope.response.quote_expires_at;
  }
  return envelope.quote_expires_at;
}
function quoteContentError(envelope) {
  try {
    const object = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
    if ("request" in envelope && !object(envelope.request))
      return "invalid quote content";
    if ("response" in envelope && (!object(envelope.response) || !object(envelope.response.terms)))
      return "invalid quote content";
    if (keccakOfText(canonicalJson(signedContent(envelope))).toLowerCase() !== String(envelope.negotiation_hash).toLowerCase())
      return "negotiation_hash mismatch";
    if (typeof envelope.provider_sig !== "string" || !SIGNATURE_HEX.test(envelope.provider_sig))
      return "missing or invalid provider_sig";
  } catch {
    return "invalid quote content";
  }
  return null;
}
async function verifyQuoteSignature(opts) {
  const negotiationHash = opts.envelope.negotiation_hash;
  const providerSig = opts.envelope.provider_sig;
  if (typeof negotiationHash !== "string" || !HASH_HEX.test(negotiationHash)) {
    return { valid: false, reason: "missing or invalid negotiation_hash" };
  }
  if (typeof providerSig !== "string" || !SIGNATURE_HEX.test(providerSig)) {
    return { valid: false, reason: "missing or invalid provider_sig" };
  }
  const signedVerifyingContract = opts.envelope.verifying_contract;
  let checker;
  if (signedVerifyingContract !== void 0 && signedVerifyingContract !== null) {
    if (typeof signedVerifyingContract !== "string") {
      return { valid: false, reason: "invalid verifying_contract" };
    }
    try {
      checker = getAddress4(signedVerifyingContract);
    } catch {
      return { valid: false, reason: "invalid verifying_contract" };
    }
  }
  if (opts.expectedVerifyingContract) {
    if (!checker) {
      return {
        valid: false,
        reason: "quote is not bound to a verifying_contract"
      };
    }
    if (checker !== getAddress4(opts.expectedVerifyingContract)) {
      return { valid: false, reason: "verifying_contract mismatch" };
    }
  }
  const signedChainId = opts.envelope.chain_id;
  if (signedChainId !== void 0 && signedChainId !== null) {
    if (typeof signedChainId !== "number" || !Number.isSafeInteger(signedChainId) || signedChainId <= 0) {
      return { valid: false, reason: "invalid chain_id" };
    }
    if (await opts.publicClient.getChainId() !== signedChainId) {
      return { valid: false, reason: "chain_id mismatch" };
    }
  }
  const contentError = quoteContentError(opts.envelope);
  if (contentError) return { valid: false, reason: contentError };
  const content = signedContent(opts.envelope);
  const expiry = quoteExpiresAt(opts.envelope);
  if (expiry !== void 0 && expiry !== null) {
    if (typeof expiry !== "number" || !Number.isSafeInteger(expiry)) {
      return { valid: false, reason: "invalid quote_expires_at" };
    }
    const verificationBlock = opts.blockNumber === void 0 ? await opts.publicClient.getBlock() : await opts.publicClient.getBlock({ blockNumber: opts.blockNumber });
    if (BigInt(expiry) <= verificationBlock.timestamp) {
      return { valid: false, reason: "quote has expired" };
    }
  }
  const provider = getAddress4(opts.provider);
  try {
    const recovered = await recoverMessageAddress({
      message: negotiationHash,
      signature: providerSig
    });
    if (recovered === provider) {
      return {
        valid: true,
        method: "eip191",
        signer: recovered,
        signedContent: content
      };
    }
  } catch {
  }
  const block = opts.blockNumber === void 0 ? {} : { blockNumber: opts.blockNumber };
  const bytecode = await opts.publicClient.getBytecode({
    address: provider,
    ...block
  });
  if (!bytecode || bytecode === "0x") {
    return { valid: false, reason: "provider signature is not valid" };
  }
  let result;
  try {
    result = await opts.publicClient.readContract({
      address: provider,
      abi: ERC1271_ABI,
      functionName: "isValidSignature",
      args: [hashMessage(negotiationHash), providerSig],
      ...checker ? { account: checker } : {},
      ...block
    });
  } catch (error) {
    const rejection = error instanceof BaseError2 ? error.walk(
      (cause) => cause instanceof ContractFunctionRevertedError2 || cause instanceof ContractFunctionZeroDataError2
    ) : error;
    if (rejection instanceof ContractFunctionRevertedError2 || rejection instanceof ContractFunctionZeroDataError2) {
      return { valid: false, reason: "ERC-1271 account rejected provider_sig" };
    }
    throw error;
  }
  if (String(result).toLowerCase() !== ERC1271_MAGIC_VALUE) {
    return { valid: false, reason: "ERC-1271 account rejected provider_sig" };
  }
  return {
    valid: true,
    method: "erc1271",
    signer: provider,
    signedContent: content
  };
}

// src/erc8183/router.ts
import { getAddress as getAddress5 } from "viem";

// src/abis/evaluatorRouter.ts
var evaluatorRouterAbi = [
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
    "inputs": [],
    "name": "EnforcedPause",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ExpectedPause",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "FailedCall",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "HasInflightJobs",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "InvalidInitialization",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "JobNotOpen",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotCommerce",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotDecided",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotExpired",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotInitializing",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotJobClient",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotPaused",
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
    "name": "PolicyAlreadySet",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "PolicyNotSet",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "PolicyNotWhitelisted",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ReentrancyGuardReentrantCall",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "RouterNotEvaluator",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "RouterNotHook",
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
    "inputs": [
      {
        "internalType": "uint8",
        "name": "verdict",
        "type": "uint8"
      }
    ],
    "name": "UnknownVerdict",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ZeroAddress",
    "type": "error"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "oldCommerce",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "newCommerce",
        "type": "address"
      }
    ],
    "name": "CommerceSet",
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
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "enum IACP.JobStatus",
        "name": "status",
        "type": "uint8"
      }
    ],
    "name": "JobFinalised",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "policy",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "client",
        "type": "address"
      }
    ],
    "name": "JobRegistered",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "policy",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "uint8",
        "name": "verdict",
        "type": "uint8"
      },
      {
        "indexed": false,
        "internalType": "bytes32",
        "name": "reason",
        "type": "bytes32"
      }
    ],
    "name": "JobSettled",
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
    "name": "OwnershipTransferStarted",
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
        "indexed": false,
        "internalType": "address",
        "name": "account",
        "type": "address"
      }
    ],
    "name": "Paused",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "policy",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "bool",
        "name": "status",
        "type": "bool"
      }
    ],
    "name": "PolicyWhitelisted",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": false,
        "internalType": "address",
        "name": "account",
        "type": "address"
      }
    ],
    "name": "Unpaused",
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
    "inputs": [],
    "name": "acceptOwnership",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "internalType": "bytes4",
        "name": "selector",
        "type": "bytes4"
      },
      {
        "internalType": "bytes",
        "name": "data",
        "type": "bytes"
      }
    ],
    "name": "afterAction",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "internalType": "bytes4",
        "name": "selector",
        "type": "bytes4"
      },
      {
        "internalType": "bytes",
        "name": "",
        "type": "bytes"
      }
    ],
    "name": "beforeAction",
    "outputs": [],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "commerce",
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
    "name": "inflightJobCount",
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
    "inputs": [
      {
        "internalType": "address",
        "name": "commerce_",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "owner_",
        "type": "address"
      }
    ],
    "name": "initialize",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "name": "jobPolicy",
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
        "name": "jobId",
        "type": "uint256"
      }
    ],
    "name": "markExpired",
    "outputs": [],
    "stateMutability": "nonpayable",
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
    "inputs": [],
    "name": "pause",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "paused",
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
    "name": "pendingOwner",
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
        "internalType": "address",
        "name": "policy",
        "type": "address"
      }
    ],
    "name": "policyWhitelist",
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
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "policy",
        "type": "address"
      }
    ],
    "name": "registerJob",
    "outputs": [],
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
        "name": "newCommerce",
        "type": "address"
      }
    ],
    "name": "setCommerce",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "policy",
        "type": "address"
      },
      {
        "internalType": "bool",
        "name": "status",
        "type": "bool"
      }
    ],
    "name": "setPolicyWhitelist",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "jobId",
        "type": "uint256"
      },
      {
        "internalType": "bytes",
        "name": "evidence",
        "type": "bytes"
      }
    ],
    "name": "settle",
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
    "stateMutability": "pure",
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
    "inputs": [],
    "name": "unpause",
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

// src/erc8183/router.ts
var RouterClient = class extends ContractBase {
  constructor(client, contractAddress, walletProvider, opts) {
    super({
      client,
      address: getAddress5(contractAddress),
      abi: evaluatorRouterAbi,
      walletProvider: walletProvider ?? null,
      paymaster: opts?.paymaster ?? null,
      receiptTimeout: opts?.receiptTimeout ?? null
    });
  }
  // ----------------------------------------------------------------- writes
  /** Bind `policy` to `jobId`. Client-only, Open-only, single-shot. */
  async registerJob(jobId, policy) {
    return this.executeIntent({
      name: ERC8183_REGISTER_JOB,
      kwargs: { jobId, policy },
      call: {
        address: this.address,
        abi: this.abi,
        functionName: "registerJob",
        args: [jobId, getAddress5(policy)]
      },
      description: "register job"
    });
  }
  /** Permissionless: pull the policy verdict and apply it to the kernel. */
  async settle(jobId, evidence = "0x") {
    return this.executeIntent({
      name: ERC8183_SETTLE,
      kwargs: { jobId, evidence },
      call: {
        address: this.address,
        abi: this.abi,
        functionName: "settle",
        args: [jobId, evidence]
      },
      description: "settle job"
    });
  }
  /**
   * Permissionless: reconcile the in-flight counter for a job that exited
   * via `claimRefund` (which has no hook). Reverts `NotExpired` if the job
   * is still live, `WrongStatus` if it never reached an expirable state.
   */
  async markExpired(jobId) {
    return this.executeIntent({
      name: ERC8183_MARK_EXPIRED,
      kwargs: { jobId },
      call: {
        address: this.address,
        abi: this.abi,
        functionName: "markExpired",
        args: [jobId]
      },
      description: "mark expired"
    });
  }
  // ------------------------------------------------------------------ views
  async commerce() {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: evaluatorRouterAbi,
        functionName: "commerce"
      })
    );
  }
  /** Number of jobs registered but not yet finalised. */
  async inflightJobCount() {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: evaluatorRouterAbi,
        functionName: "inflightJobCount"
      })
    );
  }
  async jobPolicy(jobId) {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: evaluatorRouterAbi,
        functionName: "jobPolicy",
        args: [jobId]
      })
    );
  }
  async policyWhitelist(policy) {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: evaluatorRouterAbi,
        functionName: "policyWhitelist",
        args: [getAddress5(policy)]
      })
    );
  }
  async paused() {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: evaluatorRouterAbi,
        functionName: "paused"
      })
    );
  }
  // ------------------------------------------------------------ event helpers
  async getJobRegisteredEvents(fromBlock, toBlock = "latest", client) {
    const logs = await this.readEvents({
      eventName: "JobRegistered",
      fromBlock,
      toBlock,
      args: client ? { client: getAddress5(client) } : void 0
    });
    return logs.map((log) => ({
      jobId: log.args.jobId,
      policy: log.args.policy,
      client: log.args.client,
      blockNumber: log.blockNumber,
      transactionHash: log.transactionHash
    }));
  }
  async getJobSettledEvents(fromBlock, toBlock = "latest", verdict) {
    const logs = await this.readEvents({
      eventName: "JobSettled",
      fromBlock,
      toBlock,
      args: verdict !== void 0 ? { verdict } : void 0
    });
    return logs.map((log) => ({
      jobId: log.args.jobId,
      verdict: Number(log.args.verdict),
      reason: log.args.reason,
      blockNumber: log.blockNumber,
      transactionHash: log.transactionHash
    }));
  }
  /**
   * `JobFinalised(jobId, status)` — emitted whenever the in-flight counter
   * is decremented (kernel `afterAction` for complete/reject, or
   * `markExpired`). Useful for off-chain reconciliation.
   */
  async getJobFinalisedEvents(fromBlock, toBlock = "latest", status) {
    const logs = await this.readEvents({
      eventName: "JobFinalised",
      fromBlock,
      toBlock,
      args: status !== void 0 ? { status } : void 0
    });
    return logs.map((log) => ({
      jobId: log.args.jobId,
      status: Number(log.args.status),
      blockNumber: log.blockNumber,
      transactionHash: log.transactionHash
    }));
  }
};

// src/erc8183/client.ts
import { getAddress as getAddress7, isAddress, stringToHex } from "viem";

// src/core/clients.ts
import { http, createPublicClient } from "viem";
var DEFAULT_BSC_TESTNET_RPC_URL = "https://data-seed-prebsc-2-s2.binance.org:8545";
function createPublicClientFor(rpcUrl) {
  const url = rpcUrl && rpcUrl.length > 0 ? rpcUrl : DEFAULT_BSC_TESTNET_RPC_URL;
  return createPublicClient({ transport: http(url) });
}

// src/erc20/client.ts
import { getAddress as getAddress6 } from "viem";
var MinimalERC20Client = class extends ContractBase {
  constructor(client, tokenAddress, walletProvider) {
    super({
      client,
      address: getAddress6(tokenAddress),
      abi: erc20Abi,
      walletProvider: walletProvider ?? null
    });
  }
  /** Number of decimals the token uses (e.g. `18`, `6`). */
  async decimals() {
    const result = await this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: erc20Abi,
        functionName: "decimals"
      })
    );
    return Number(result);
  }
  /** The token's ticker symbol (e.g. `"USDT"`). */
  async symbol() {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: erc20Abi,
        functionName: "symbol"
      })
    );
  }
  /** The token balance held by `account`. */
  async balanceOf(account) {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: erc20Abi,
        functionName: "balanceOf",
        args: [getAddress6(account)]
      })
    );
  }
  /** The amount `spender` is currently allowed to draw from `owner`. */
  async allowance(owner, spender) {
    return this.callWithRetry(
      () => this.client.readContract({
        address: this.address,
        abi: erc20Abi,
        functionName: "allowance",
        args: [getAddress6(owner), getAddress6(spender)]
      })
    );
  }
  /**
   * Approve `spender` to draw up to `amount` from this wallet's balance.
   *
   * Requires a wallet provider — `ContractBase.sendTx` throws its read-only
   * error otherwise.
   */
  async approve(spender, amount) {
    return this.sendTx({
      functionName: "approve",
      args: [getAddress6(spender), amount]
    });
  }
};

// src/erc8183/client.ts
var DEFAULT_APPROVE_FLOOR_UNITS = 100n;
var ERC8183_PAYMASTER_CHAIN_IDS = /* @__PURE__ */ new Set([97]);
var REQUIRED_NETWORK_FIELDS = [
  ["commerce_contract", "commerceContract"],
  ["router_contract", "routerContract"],
  ["policy_contract", "policyContract"]
];
var ERC8183Client = class _ERC8183Client {
  commerce;
  router;
  policy;
  address;
  network;
  client;
  walletProvider;
  debug;
  // Cached token state (populated lazily and keyed by checksum address).
  paymentTokenAddress = null;
  erc20Clients = /* @__PURE__ */ new Map();
  tokenDecimalsCache = /* @__PURE__ */ new Map();
  tokenSymbolsCache = /* @__PURE__ */ new Map();
  tokenMetadataCache = /* @__PURE__ */ new Map();
  constructor(opts) {
    this.client = opts.client;
    this.network = opts.network;
    this.walletProvider = opts.walletProvider;
    this.debug = opts.debug;
    this.commerce = opts.commerce;
    this.router = opts.router;
    this.policy = opts.policy;
    this.address = opts.walletProvider?.address ?? null;
  }
  /**
   * Create an `ERC8183Client`.
   *
   * A string `network` resolves through the ERC-8183 env overlay
   * (`ERC8183_*_ADDRESS` overrides apply — how a QA/staging stack is
   * targeted); a concrete `NetworkConfig` is used as-is.
   *
   * Connects to the network's RPC and asserts its `chain_id` matches the
   * resolved network config (defense-in-depth against a misconfigured or
   * maliciously redirected RPC URL) before returning.
   *
   * @throws {Error} if the network is missing any of the three ERC-8183
   *   contract addresses, the RPC is unreachable, or the RPC's chain_id
   *   does not match the expected network.
   */
  static async create(opts = {}) {
    const walletProvider = opts.walletProvider ?? null;
    const network = opts.network ?? "bsc-testnet";
    const debug = opts.debug ?? false;
    const nc = resolveErc8183Network(network);
    for (const [fieldName, key] of REQUIRED_NETWORK_FIELDS) {
      if (!nc[key]) {
        throw new Error(
          `network '${nc.name}' is missing ${fieldName}; pass a NetworkConfig with all three ERC-8183 addresses set.`
        );
      }
    }
    const client = createPublicClientFor(nc.rpcUrl);
    let actualChainId;
    try {
      actualChainId = await client.getChainId();
    } catch (error) {
      throw new Error(
        `Failed to connect to RPC: ${nc.rpcUrl} (${describeError(error)})`,
        { cause: error }
      );
    }
    if (actualChainId !== nc.chainId) {
      throw new Error(
        `RPC chain_id mismatch for network '${nc.name}': expected ${nc.chainId}, got ${actualChainId}. The RPC at ${nc.rpcUrl} is serving a different chain.`
      );
    }
    const paymaster = _ERC8183Client.buildPaymaster(nc, debug);
    const commerce = new CommerceClient(
      client,
      nc.commerceContract,
      walletProvider,
      { paymaster }
    );
    const router = new RouterClient(client, nc.routerContract, walletProvider, {
      paymaster
    });
    const policy = new PolicyClient(client, nc.policyContract, walletProvider, {
      paymaster
    });
    return new _ERC8183Client({
      client,
      network: nc,
      walletProvider,
      debug,
      commerce,
      router,
      policy
    });
  }
  /**
   * Return a `Paymaster` for ERC-8183 writes, or `null` to self-pay.
   *
   * Built only when the network enables a paymaster AND its chain is one
   * MegaFuel sponsors ERC-8183 on ({@link ERC8183_PAYMASTER_CHAIN_IDS}). On
   * every other network — notably bsc-mainnet — this returns `null` so
   * writes self-pay without ever probing `isSponsorable`.
   *
   * Note: the ERC-20 `approve` inside {@link fund} runs through the ERC-20
   * client's own self-pay path and is not sponsored here.
   */
  static buildPaymaster(nc, debug) {
    if (nc.usePaymaster && nc.paymasterUrl && ERC8183_PAYMASTER_CHAIN_IDS.has(nc.chainId)) {
      return new Paymaster(nc.paymasterUrl, debug);
    }
    return null;
  }
  // ------------------------------------------------------------ token cache
  /** Payment token address (cached forever). Fetched from `commerce.paymentToken`. */
  async paymentToken() {
    if (this.paymentTokenAddress === null) {
      this.paymentTokenAddress = getAddress7(await this.commerce.paymentToken());
    }
    return this.paymentTokenAddress;
  }
  resolveTokenAddress(token) {
    if (typeof token !== "string") {
      throw new TypeError("token must be a canonical AssetId or address");
    }
    if (isAddress(token)) {
      return getAddress7(token);
    }
    return getAsset(this.network.chainId, parseAssetId(token)).address;
  }
  resolveJobCreationToken(token) {
    const address = this.resolveTokenAddress(token);
    try {
      listAssets(this.network.chainId);
    } catch {
      return address;
    }
    return getAssetByAddress(this.network.chainId, address).address;
  }
  async erc20Client(token) {
    const address = token === void 0 ? await this.paymentToken() : this.resolveTokenAddress(token);
    let erc20 = this.erc20Clients.get(address);
    if (!erc20) {
      erc20 = new MinimalERC20Client(this.client, address, this.walletProvider);
      this.erc20Clients.set(address, erc20);
    }
    return erc20;
  }
  async tokenMetadata(token) {
    const address = this.resolveTokenAddress(token);
    let metadata = this.tokenMetadataCache.get(address);
    if (!metadata) {
      metadata = Object.freeze({
        address,
        decimals: await this.tokenDecimals(address),
        symbol: await this.tokenSymbol(address)
      });
      this.tokenMetadataCache.set(address, metadata);
    }
    return metadata;
  }
  async tokenDecimals(token) {
    const address = token === void 0 ? await this.paymentToken() : this.resolveTokenAddress(token);
    let decimals = this.tokenDecimalsCache.get(address);
    if (decimals === void 0) {
      decimals = await (await this.erc20Client(address)).decimals();
      this.tokenDecimalsCache.set(address, decimals);
    }
    return decimals;
  }
  async tokenSymbol(token) {
    const address = token === void 0 ? await this.paymentToken() : this.resolveTokenAddress(token);
    let symbol = this.tokenSymbolsCache.get(address);
    if (symbol === void 0) {
      symbol = await (await this.erc20Client(address)).symbol();
      this.tokenSymbolsCache.set(address, symbol);
    }
    return symbol;
  }
  async tokenBalanceFor(token, address) {
    return (await this.erc20Client(token)).balanceOf(
      address ?? this.address ?? ""
    );
  }
  async tokenAllowanceFor(token, owner, spender) {
    return (await this.erc20Client(token)).allowance(owner, spender);
  }
  async approveToken(token, spender, amount) {
    return (await this.erc20Client(token)).approve(spender, amount);
  }
  async tokenBalance(address) {
    return this.tokenBalanceFor(await this.paymentToken(), address);
  }
  async tokenAllowance(owner, spender) {
    return this.tokenAllowanceFor(await this.paymentToken(), owner, spender);
  }
  /** Send `approve(spender, amount)` on the payment token. */
  async approvePaymentToken(spender, amount) {
    return this.approveToken(await this.paymentToken(), spender, amount);
  }
  /**
   * Verify a provider quote before creating or funding a job.
   *
   * Explicit asset selection binds request, response and expected token. The
   * compatibility path without `expectedCurrency` still checks the Commerce
   * default token. Signature, chain and Commerce bindings remain mandatory.
   */
  async verifyNegotiationQuote(envelope, opts) {
    const response = envelope.response;
    if (response === null || typeof response !== "object" || Array.isArray(response)) {
      return { valid: false, reason: "quote response is missing" };
    }
    const responseRecord = response;
    if (responseRecord.accepted !== true) {
      return { valid: false, reason: "quote is not accepted" };
    }
    const terms = responseRecord.terms;
    if (terms === null || typeof terms !== "object" || Array.isArray(terms)) {
      return { valid: false, reason: "quote terms are missing" };
    }
    const termsRecord = terms;
    const price = termsRecord.price;
    if (typeof price !== "string" || !/^(0|[1-9][0-9]*)$/.test(price)) {
      return {
        valid: false,
        reason: "quote price must be a non-negative integer"
      };
    }
    let expectedAddress;
    let responseCurrency;
    try {
      expectedAddress = opts.expectedCurrency === void 0 ? await this.paymentToken() : this.resolveTokenAddress(opts.expectedCurrency);
      if (typeof termsRecord.currency !== "string") throw new Error();
      responseCurrency = getAddress7(termsRecord.currency);
    } catch {
      return { valid: false, reason: "quote currency is invalid" };
    }
    if (responseCurrency !== expectedAddress) {
      return {
        valid: false,
        reason: opts.expectedCurrency === void 0 ? "quote currency does not match payment token" : "quote response currency mismatch"
      };
    }
    const request = envelope.request;
    const requestTerms = request !== null && typeof request === "object" && !Array.isArray(request) ? request.terms : void 0;
    const requestCurrency = requestTerms !== null && typeof requestTerms === "object" && !Array.isArray(requestTerms) ? requestTerms.currency : void 0;
    if (opts.expectedCurrency !== void 0 && requestCurrency === void 0) {
      return { valid: false, reason: "quote request currency is missing" };
    }
    if (requestCurrency !== void 0) {
      try {
        if (typeof requestCurrency !== "string" || this.resolveTokenAddress(requestCurrency) !== expectedAddress) {
          return { valid: false, reason: "quote request currency mismatch" };
        }
      } catch {
        return { valid: false, reason: "quote request currency is invalid" };
      }
    }
    if (envelope.chain_id !== this.network.chainId) {
      return { valid: false, reason: "quote chain_id mismatch" };
    }
    return verifyQuoteSignature({
      envelope,
      provider: getAddress7(opts.expectedProvider),
      publicClient: this.client,
      expectedVerifyingContract: this.commerce.address,
      blockNumber: opts.blockNumber
    });
  }
  // ----------------------------------------------------------------- writes
  /**
   * Create a job with the Router set as evaluator + hook.
   *
   * Parameters mirror `AgenticCommerceUpgradeable.createJob` except
   * `evaluator` / `hook` default to the Router address (the v1 deployment
   * pattern).
   *
   * Pre-flights `expiredAt` against the bound policy's `disputeWindow` to
   * catch the foot-gun where the SDK lets you fund a job that `submit()`
   * will always revert with `SubmissionTooLate()` — see
   * https://github.com/bnb-chain/bnbagent-sdk/issues/41 for details.
   *
   * Pass `skipExpiryCheck: true` to bypass the validation (e.g. for tests
   * that intentionally exercise the revert path).
   */
  async createJob(opts) {
    const {
      provider = ZERO_ADDRESS,
      expiredAt,
      description = "",
      hook,
      skipExpiryCheck = false
    } = opts;
    await this.validateExpiry(expiredAt, skipExpiryCheck);
    return this.commerce.createJob({
      provider,
      evaluator: this.router.address,
      expiredAt,
      description,
      hook: hook ?? this.router.address
    });
  }
  /** Create a routed job bound to a canonical asset or catalog address. */
  async createJobWithToken(opts) {
    const {
      asset,
      provider = ZERO_ADDRESS,
      expiredAt,
      description = "",
      hook,
      skipExpiryCheck = false
    } = opts;
    const token = this.resolveJobCreationToken(asset);
    await this.validateExpiry(expiredAt, skipExpiryCheck);
    return this.commerce.createJobWithToken({
      provider,
      evaluator: this.router.address,
      expiredAt,
      description,
      hook: hook ?? this.router.address,
      token
    });
  }
  async validateExpiry(expiredAt, skipExpiryCheck) {
    if (skipExpiryCheck) return;
    let disputeWindow = null;
    try {
      disputeWindow = await this.policy.disputeWindow();
    } catch (error) {
      console.warn(
        `[ERC8183Client] dispute_window pre-flight failed; create_job proceeding without expiry check: ${describeError(error)}`
      );
    }
    if (disputeWindow !== null) {
      const now = BigInt(Math.floor(Date.now() / 1e3));
      if (expiredAt - now <= disputeWindow) {
        const days = (Number(disputeWindow) / 86400).toFixed(1);
        throw new Error(
          `expired_at (${expiredAt}) is too close to now (${now}). OptimisticPolicy on this network has dispute_window=${disputeWindow}s (${days}d), so the submit deadline (expired_at - dispute_window = ${expiredAt - disputeWindow}) is already in the past or within seconds. provider.submit() would revert with SubmissionTooLate(). Set expired_at >= now + dispute_window + a buffer (e.g. now + ${disputeWindow + 86400n}). Pass skipExpiryCheck=true to bypass this guard.`
        );
      }
    }
  }
  /** Bind the configured policy (or an override) to a job on the Router. */
  async registerJob(jobId, policy) {
    return this.router.registerJob(jobId, policy ?? this.policy.address);
  }
  async setProvider(jobId, provider) {
    return this.commerce.setProvider(jobId, provider);
  }
  async setBudget(jobId, amount) {
    return this.commerce.setBudget(jobId, amount);
  }
  /**
   * Fund a job using its authoritative on-chain payment token.
   *
   * The job token is read before any allowance or approval action. When
   * `expectedToken` is provided, a mismatch raises
   * {@link JobPaymentTokenMismatchError} before funds can move. Missing
   * allowance is approved for exactly `amount` by default; `approveFloor`
   * remains an explicit legacy opt-in.
   *
   * A self-broadcasting backend that owns the allowance lifecycle sets
   * `walletProvider.fundBundlesApproval` to the literal `true` to skip the
   * SDK-side allowance management entirely. The backend may bundle approval
   * or require a trusted admin to pre-provision it.
   */
  async fund(jobId, amount, opts) {
    if (typeof amount !== "bigint") {
      throw new TypeError("amount must be a bigint");
    }
    if (amount < 0n) {
      throw new Error("amount must be >= 0");
    }
    if (opts?.approveFloor !== void 0 && typeof opts.approveFloor !== "bigint") {
      throw new TypeError("approve_floor must be a bigint");
    }
    if (opts?.approveFloor !== void 0 && opts.approveFloor < 0n) {
      throw new Error("approve_floor must be >= 0");
    }
    if (this.walletProvider === null || this.address === null) {
      throw new Error(READ_ONLY_MESSAGE);
    }
    const actualToken = await this.jobPaymentToken(jobId);
    if (opts?.expectedToken !== void 0) {
      const expectedToken = this.resolveTokenAddress(opts.expectedToken);
      if (expectedToken !== actualToken) {
        throw new JobPaymentTokenMismatchError(
          jobId,
          expectedToken,
          actualToken
        );
      }
    }
    if (amount === 0n) {
      return this.commerce.fund(jobId, amount);
    }
    if (this.walletProvider.fundBundlesApproval === true) {
      return this.commerce.fund(jobId, amount);
    }
    const owner = this.address;
    const current = await this.tokenAllowanceFor(
      actualToken,
      owner,
      this.commerce.address
    );
    if (current < amount) {
      const floor = opts?.approveFloor;
      const cap = floor === void 0 || amount > floor ? amount : floor;
      await this.approveToken(actualToken, this.commerce.address, cap);
    }
    return this.commerce.fund(jobId, amount);
  }
  /**
   * Provider submits.
   *
   * `deliverable` is `DeliverableManifest.manifestHash()` — the keccak256
   * of the canonical manifest JSON (32 bytes). Stored on-chain as the
   * ERC-8183 `deliverable` field (bytes32).
   *
   * `optParams` is serialised to canonical JSON UTF-8 bytes and stored
   * on-chain as `optParams`. Must contain `deliverable_url` (the URL where
   * the full manifest JSON can be fetched for verification).
   */
  async submit(jobId, deliverable, optParams) {
    if (!optParams.deliverable_url) {
      throw new Error(
        "opt_params['deliverable_url'] must be a non-empty URL (storage URL or agent HTTP endpoint)"
      );
    }
    const encoded = stringToHex(canonicalJson(optParams));
    return this.commerce.submit(jobId, deliverable, encoded);
  }
  /** Client cancels a job still in Open state (no escrow moved). */
  async cancelOpen(jobId, reason = ZERO_REASON) {
    return this.commerce.reject(jobId, reason);
  }
  async claimRefund(jobId) {
    return this.commerce.claimRefund(jobId);
  }
  /** Permissionless: pull the policy verdict and apply it on-chain. */
  async settle(jobId, evidence = "0x") {
    return this.router.settle(jobId, evidence);
  }
  /** Permissionless: reconcile the Router's in-flight counter for a job
   * that exited via `claimRefund` (audit L03). */
  async markExpired(jobId) {
    return this.router.markExpired(jobId);
  }
  async dispute(jobId) {
    return this.policy.dispute(jobId);
  }
  async voteReject(jobId) {
    return this.policy.voteReject(jobId);
  }
  // ------------------------------------------------------------------ views
  async getJob(jobId) {
    return this.commerce.getJob(jobId);
  }
  async jobPaymentToken(jobId) {
    return getAddress7(await this.commerce.jobPaymentToken(jobId));
  }
  async isPaymentTokenSupported(token) {
    return this.commerce.isPaymentTokenSupported(
      this.resolveTokenAddress(token)
    );
  }
  async getJobStatus(jobId) {
    return (await this.commerce.getJob(jobId)).status;
  }
  /** Public read client used by account-signature verification helpers. */
  get publicClient() {
    return this.client;
  }
  /**
   * Find the block where `JobFunded` economically committed to a quote.
   *
   * Maps the signed quote's timestamp window to block numbers, then makes one
   * indexed log query over that small range. Returns `null` when the job was
   * not funded during the signed window; callers must fail closed.
   */
  async getJobFundedBlock(jobId, window) {
    const current = await this.client.getBlockNumber();
    if (!Number.isSafeInteger(window.negotiatedAt) || !Number.isSafeInteger(window.quoteExpiresAt) || window.negotiatedAt < 0 || window.quoteExpiresAt <= window.negotiatedAt) {
      throw new Error("invalid signed quote time window");
    }
    const head = await this.client.getBlock({ blockNumber: current });
    if (head.timestamp < BigInt(window.negotiatedAt)) {
      return null;
    }
    const fromBlock = await this.firstBlockAtOrAfter(
      BigInt(window.negotiatedAt),
      current
    );
    const toBlock = head.timestamp < BigInt(window.quoteExpiresAt) ? current : await this.firstBlockAtOrAfter(
      BigInt(window.quoteExpiresAt),
      current
    );
    const events = await this.commerce.getJobFundedEvents(
      fromBlock,
      toBlock,
      void 0,
      jobId
    );
    return events[0]?.blockNumber ?? null;
  }
  /** Lowest block whose timestamp is greater than or equal to `timestamp`. */
  async firstBlockAtOrAfter(timestamp, head) {
    let low = 0n;
    let high = head;
    while (low < high) {
      const mid = (low + high) / 2n;
      const block = await this.client.getBlock({ blockNumber: mid });
      if (block.timestamp < timestamp) {
        low = mid + 1n;
      } else {
        high = mid;
      }
    }
    return low;
  }
  /**
   * Return the `deliverable_url` for a submitted job.
   *
   * Reads the `JobInitialised` event emitted by the policy and parses
   * `optParams` JSON to extract `deliverable_url`, returned only when it is
   * a non-empty string. `null` means the job is not submitted yet or its
   * submission carries no usable `deliverable_url`, which is up to the
   * provider.
   *
   * When `hintBlock` is not provided the method self-resolves it from the
   * job's on-chain `submittedAt` (see `resolveSubmitBlock`), so the log
   * query stays a few blocks wide however long ago the job was submitted.
   * Failing to read the chain throws ({@link NetworkError}, or
   * {@link RpcRangeLimitError} for a range/rate limit) instead of returning
   * `null`, including a submitted job whose `JobInitialised` log the RPC
   * does not return.
   */
  async getDeliverableUrl(jobId, opts) {
    if (opts?.hintBlock !== void 0) {
      return this.policy.getDeliverableUrl(jobId, {
        hintBlock: opts.hintBlock
      });
    }
    const hintBlock = await this.resolveSubmitBlock(jobId);
    if (hintBlock === null) {
      return null;
    }
    return this.policy.getDeliverableUrl(jobId, {
      hintBlock,
      requireLog: true
    });
  }
  /**
   * First block of the second in which `jobId` was submitted: binary-searches
   * block timestamps for the job's `submittedAt`. The submission
   * (`JobSubmitted` / `JobInitialised`) is in that block or one of the few
   * after it that share its timestamp. `null` while the job is unsubmitted.
   */
  async resolveSubmitBlock(jobId) {
    const { submittedAt } = await this.getJob(jobId);
    if (submittedAt === 0n) {
      return null;
    }
    return this.firstBlockAtOrAfter(
      submittedAt,
      await this.client.getBlockNumber()
    );
  }
  /** Simulate the verdict the Router would see right now. */
  async getVerdict(jobId, evidence = "0x") {
    return this.policy.check(jobId, evidence);
  }
  /** Number of jobs the Router currently considers in-flight (audit L03). */
  async inflightJobCount() {
    return this.router.inflightJobCount();
  }
  /** Quorum threshold snapshotted at `dispute()` time (audit L08). */
  async disputeQuorumSnapshot(jobId) {
    return BigInt(await this.policy.disputeQuorumSnapshot(jobId));
  }
};

export {
  JobStatus,
  Verdict,
  REASON_APPROVED,
  REASON_REJECTED,
  ZERO_REASON,
  ZERO_ADDRESS,
  CommerceClient,
  ERC8183_ENV_PREFIX,
  getErc8183Config,
  resolveErc8183Network,
  PolicyClient,
  SCHEMA_VERSION,
  DeliverableManifest,
  JobDescription,
  MAX_DESCRIPTION_BYTES,
  DescriptionTooLongError,
  QuoteSigningError,
  ReasonCode,
  TermSpecification,
  NegotiationRequest,
  NegotiationResponse,
  NegotiationResult,
  sanitizeForClaim,
  buildDescriptionContent,
  buildJobDescription,
  parseJobDescription,
  NegotiationHandler,
  signedContent,
  quoteContentError,
  verifyQuoteSignature,
  RouterClient,
  DEFAULT_APPROVE_FLOOR_UNITS,
  ERC8183_PAYMASTER_CHAIN_IDS,
  ERC8183Client
};
