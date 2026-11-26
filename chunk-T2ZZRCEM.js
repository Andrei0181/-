// src/errors.ts
var BNBAgentError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "BNBAgentError";
  }
};
var ContractError = class extends BNBAgentError {
  constructor(message) {
    super(message);
    this.name = "ContractError";
  }
};
var StorageError = class extends BNBAgentError {
  constructor(message) {
    super(message);
    this.name = "StorageError";
  }
};
var ConfigurationError = class extends BNBAgentError {
  constructor(message) {
    super(message);
    this.name = "ConfigurationError";
  }
};
var ABILoadError = class extends BNBAgentError {
  constructor(message) {
    super(message);
    this.name = "ABILoadError";
  }
};
var NetworkError = class extends BNBAgentError {
  constructor(message) {
    super(message);
    this.name = "NetworkError";
  }
};
var RpcRangeLimitError = class extends NetworkError {
  constructor(message) {
    super(message);
    this.name = "RpcRangeLimitError";
  }
};
var JobError = class extends BNBAgentError {
  constructor(message) {
    super(message);
    this.name = "JobError";
  }
};
var JobPaymentTokenMismatchError = class extends JobError {
  constructor(jobId, expectedToken, actualToken) {
    super(
      `job ${jobId} payment token mismatch: expected ${expectedToken}, got ${actualToken}`
    );
    this.jobId = jobId;
    this.expectedToken = expectedToken;
    this.actualToken = actualToken;
    this.name = "JobPaymentTokenMismatchError";
  }
  jobId;
  expectedToken;
  actualToken;
};
var NegotiationError = class extends BNBAgentError {
  constructor(message) {
    super(message);
    this.name = "NegotiationError";
  }
};
var TransactionPendingError = class extends BNBAgentError {
  constructor(txHash, timeoutSeconds, message) {
    super(
      message || `Transaction ${txHash} not confirmed within ${timeoutSeconds}s; reconcile this hash before any rebroadcast.`
    );
    this.txHash = txHash;
    this.timeoutSeconds = timeoutSeconds;
    this.name = "TransactionPendingError";
  }
  txHash;
  timeoutSeconds;
  /**
   * Where in the relay-observability state machine this timeout sits:
   * `"public_tx_pending"` (default — wait, do not re-send the nonce) or
   * `"receipt_timeout_but_tx_visible"` (a relay hash the RPC has seen but
   * that never mined within the timeout — likely stuck in the mempool;
   * escalate rather than retry).
   */
  relayStatus = "public_tx_pending";
};
var RelaySubmissionUnverifiedError = class extends BNBAgentError {
  constructor(txHash, timeoutSeconds, message) {
    super(
      message || `Relay returned transaction ${txHash}, but the chain RPC never observed it within ${timeoutSeconds}s. This matches a known MegaFuel relay failure mode (a hash is returned but the tx is never broadcast, seen most often on testnet). To bypass sponsorship and self-pay gas, set BNBAGENT_USE_PAYMASTER=0 or pass resolveNetwork a NetworkConfig with usePaymaster: false.`
    );
    this.txHash = txHash;
    this.timeoutSeconds = timeoutSeconds;
    this.name = "RelaySubmissionUnverifiedError";
  }
  txHash;
  timeoutSeconds;
  relayStatus = "relay_submission_unverified";
  /**
   * Verdict of the multi-RPC secondary confirmation that ran before this
   * error was acted on: `"confirmed-unseen"` (fallback RPCs corroborate),
   * `"inconclusive"` (the quorum was unavailable or conflicting), or
   * `"not-checked"`.
   * Assigned by the executor after the error is raised by the receipt wait.
   */
  secondaryRpcResult = "not-checked";
};
var RelayFallbackFailedError = class extends RelaySubmissionUnverifiedError {
  constructor(txHash, timeoutSeconds, fallbackReason, options) {
    super(
      txHash,
      timeoutSeconds,
      `Relay returned transaction ${txHash} but never broadcast it, and the self-pay fallback could not be sent: ${fallbackReason}. Fund the wallet (tBNB faucet on testnet) and retry, or wait for the relay to recover.`
    );
    this.fallbackReason = fallbackReason;
    this.name = "RelayFallbackFailedError";
    if (options?.cause !== void 0) {
      this.cause = options.cause;
    }
  }
  fallbackReason;
};
var RelayRejectedError = class extends BNBAgentError {
  constructor(reason, definite, options) {
    super(
      definite ? `Relay rejected the sponsored transaction: ${reason}. No nonce was consumed; the transaction can be safely retried or self-paid.` : `Relay submission failed before acknowledgment: ${reason}. It is unknown whether the relay accepted the transaction \u2014 do not blindly resubmit; verify wallet nonce state first.`
    );
    this.reason = reason;
    this.definite = definite;
    this.name = "RelayRejectedError";
    this.rpcErrorCode = options?.rpcErrorCode;
    if (options?.cause !== void 0) {
      this.cause = options.cause;
    }
  }
  reason;
  definite;
  relayStatus = "relay_rejected";
  rpcErrorCode;
};
var ERC8004PartialRegistrationError = class extends BNBAgentError {
  constructor(agentId, agentUri, cause, txHash = null, retryable = true) {
    let msg = `agent registered (agent_id=${agentId}) but agent_uri/registrations completion failed: ${cause}.`;
    msg += retryable ? " Retry setAgentURI / `bag erc8004 update-endpoint`." : " Reconcile the relay transaction before retrying setAgentURI / `bag erc8004 update-endpoint`.";
    if (txHash) {
      msg += ` pending tx_hash=${txHash}`;
    }
    super(msg);
    this.agentId = agentId;
    this.agentUri = agentUri;
    this.cause = cause;
    this.txHash = txHash;
    this.retryable = retryable;
    this.name = "ERC8004PartialRegistrationError";
  }
  agentId;
  agentUri;
  cause;
  txHash;
  retryable;
};

// src/core/envUtil.ts
function getEnv(key, defaultValue, prefix = "") {
  const fullKey = `${prefix}${key}`;
  const value = process.env[fullKey];
  if (value === void 0 || value === "") {
    return defaultValue;
  }
  return value;
}

export {
  getEnv,
  BNBAgentError,
  ContractError,
  StorageError,
  ConfigurationError,
  ABILoadError,
  NetworkError,
  RpcRangeLimitError,
  JobError,
  JobPaymentTokenMismatchError,
  NegotiationError,
  TransactionPendingError,
  RelaySubmissionUnverifiedError,
  RelayFallbackFailedError,
  RelayRejectedError,
  ERC8004PartialRegistrationError
};
