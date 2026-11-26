import {
  X402Signer
} from "./chunk-HM2BJAGQ.js";
import {
  AgentEndpoint,
  ERC8004Agent,
  SCAN_API_URL
} from "./chunk-XWOYMZPR.js";
import {
  ERC8183Client,
  JobStatus,
  Verdict
} from "./chunk-N5DTZPPA.js";
import {
  Paymaster
} from "./chunk-CPSX744G.js";
import "./chunk-UA5S7PLW.js";
import "./chunk-VJ7T6LPW.js";
import {
  AltanaWalletProvider
} from "./chunk-GSXGUPKP.js";
import {
  EVMWalletProvider,
  TWAKProvider,
  TurnkeyWalletProvider,
  WalletProvider,
  confirmTxUnseen,
  resolveFallbackRpcUrls
} from "./chunk-XU5HLIU6.js";
import "./chunk-KB4EELPX.js";
import {
  NETWORKS,
  NonceManager,
  getDefaultReceiptTimeout,
  getRelayUnseenTimeout,
  minGasPriceWei,
  resolveNetwork,
  setDefaultReceiptTimeout,
  setMinGasPriceWei,
  setRelayUnseenTimeout
} from "./chunk-XX4ZGGY2.js";
import {
  PolicyViolation,
  SigningPolicy
} from "./chunk-ZDECP32Q.js";
import "./chunk-MJO7UOWE.js";
import "./chunk-OXNQ6HN7.js";
import {
  ABILoadError,
  BNBAgentError,
  ConfigurationError,
  ContractError,
  ERC8004PartialRegistrationError,
  JobError,
  JobPaymentTokenMismatchError,
  NegotiationError,
  NetworkError,
  RelayFallbackFailedError,
  RelayRejectedError,
  RelaySubmissionUnverifiedError,
  RpcRangeLimitError,
  StorageError,
  TransactionPendingError
} from "./chunk-T2ZZRCEM.js";

// src/core/env.ts
import { existsSync } from "fs";
import { join } from "path";
import { config as loadDotenv } from "dotenv";
function loadEnv(root) {
  const base = root ?? process.cwd();
  const loaded = [];
  for (const name of [".env.local", ".env"]) {
    const path = join(base, name);
    if (existsSync(path)) {
      loadDotenv({ path, override: false });
      loaded.push(path);
    }
  }
  return loaded;
}
export {
  ABILoadError,
  AgentEndpoint,
  AltanaWalletProvider,
  BNBAgentError,
  ConfigurationError,
  ContractError,
  ERC8004Agent,
  ERC8004PartialRegistrationError,
  ERC8183Client,
  EVMWalletProvider,
  JobError,
  JobPaymentTokenMismatchError,
  JobStatus,
  NETWORKS,
  NegotiationError,
  NetworkError,
  NonceManager,
  Paymaster,
  PolicyViolation,
  RelayFallbackFailedError,
  RelayRejectedError,
  RelaySubmissionUnverifiedError,
  RpcRangeLimitError,
  SCAN_API_URL,
  SigningPolicy,
  StorageError,
  TWAKProvider,
  TransactionPendingError,
  TurnkeyWalletProvider,
  Verdict,
  WalletProvider,
  X402Signer,
  confirmTxUnseen,
  getDefaultReceiptTimeout,
  getRelayUnseenTimeout,
  loadEnv,
  minGasPriceWei,
  resolveFallbackRpcUrls,
  resolveNetwork,
  setDefaultReceiptTimeout,
  setMinGasPriceWei,
  setRelayUnseenTimeout
};
