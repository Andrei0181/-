import {
  MAX_RETRIES,
  RETRY_BASE_DELAY,
  estimateGasLimit,
  isRateLimitError,
  rpcErrorReason,
  sendSelfPayTx,
  sleep
} from "./chunk-XX4ZGGY2.js";
import {
  RelayRejectedError
} from "./chunk-T2ZZRCEM.js";

// src/core/paymaster.ts
import { bytesToHex, getAddress, numberToHex } from "viem";
var RPC_TIMEOUT_MS = 3e4;
var PaymasterRequestError = class extends Error {
  constructor(message, kind, code) {
    super(message);
    this.kind = kind;
    this.code = code;
    this.name = "PaymasterRequestError";
  }
  kind;
  code;
};
function toHex(value, defaultValue = "0x0") {
  if (value === null || value === void 0) {
    return defaultValue;
  }
  if (typeof value === "bigint" || typeof value === "number") {
    return numberToHex(value);
  }
  if (value instanceof Uint8Array) {
    return value.length > 0 ? bytesToHex(value) : defaultValue;
  }
  if (typeof value === "string") {
    if (value.startsWith("0x")) {
      return value;
    }
    return value.length > 0 ? `0x${value}` : defaultValue;
  }
  return defaultValue;
}
function toAddressHex(address, defaultValue = "0x0") {
  if (!address) {
    return defaultValue;
  }
  try {
    return getAddress(address);
  } catch (error) {
    console.warn(
      `Invalid address '${address}', using default '${defaultValue}': ${error}`
    );
    return defaultValue;
  }
}
var Paymaster = class {
  /**
   * The paymaster endpoint. Public (mirrors Python's `paymaster_url`):
   * self-broadcasting wallets forward it to their own broadcast machinery
   * (e.g. twak's `--paymaster-url`) instead of sending through this client.
   */
  paymasterUrl;
  debug;
  /**
   * @param paymasterUrl - URL of the paymaster service.
   * @param debug - Enable verbose debug logging (default: false).
   */
  constructor(paymasterUrl, debug = false) {
    this.paymasterUrl = paymasterUrl;
    this.debug = debug;
    if (this.debug) {
      console.debug(`Initialized Paymaster with URL: ${paymasterUrl}`);
    }
  }
  /**
   * POST a JSON-RPC 2.0 request to the paymaster service.
   *
   * Throws on a non-2xx HTTP response, on a network/transport error (the
   * underlying `fetch` rejection propagates unchanged), and when the
   * response body carries a JSON-RPC `error` object.
   */
  async makeRpcRequest(method, params, options) {
    const requestId = options?.requestId ?? 1;
    const payload = {
      jsonrpc: "2.0",
      id: requestId,
      method,
      params
    };
    const mergedHeaders = {
      ...options?.headers ?? {}
    };
    if (!("Content-Type" in mergedHeaders)) {
      mergedHeaders["Content-Type"] = "application/json";
    }
    if (this.debug) {
      console.debug(`Making RPC request: ${method} to ${this.paymasterUrl}`);
    }
    let response;
    try {
      response = await fetch(this.paymasterUrl, {
        method: "POST",
        headers: mergedHeaders,
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(RPC_TIMEOUT_MS)
      });
    } catch (error) {
      console.error(`Failed to make RPC request: ${error}`);
      throw error;
    }
    if (!response.ok) {
      throw new PaymasterRequestError(
        `HTTP error ${response.status}${response.statusText ? `: ${response.statusText}` : ""}`,
        "http",
        response.status
      );
    }
    const result = await response.json();
    if (result.error) {
      const errorMsg = result.error.message ?? "Unknown error";
      const errorCode = result.error.code ?? -1;
      console.error(`RPC error [${errorCode}]: ${errorMsg}`);
      if (result.error.data) {
        console.error(`Error data: ${JSON.stringify(result.error.data)}`);
      }
      throw new PaymasterRequestError(
        `RPC error [${errorCode}]: ${errorMsg}`,
        "rpc",
        errorCode
      );
    }
    return result;
  }
  /**
   * Get the transaction count (nonce) for an address.
   *
   * @param address - Ethereum address (0x prefix optional; checksummed
   * before sending).
   * @param block - Block number or tag (default: "latest").
   */
  async ethGetTransactionCount(address, block = "latest") {
    const prefixed = address.startsWith("0x") ? address : `0x${address}`;
    const checksummed = getAddress(prefixed);
    const result = await this.makeRpcRequest("eth_getTransactionCount", [
      checksummed,
      block
    ]);
    const nonceHex = result.result;
    if (nonceHex === void 0 || nonceHex === null) {
      throw new Error(
        "Failed to get transaction count: missing 'result' field"
      );
    }
    const nonce = Number.parseInt(nonceHex, 16);
    if (this.debug) {
      console.debug(`Transaction count for ${checksummed}: ${nonce}`);
    }
    return nonce;
  }
  /**
   * Send a signed raw transaction to the paymaster service.
   *
   * @param signedTransaction - Signed transaction hex string (0x prefix
   * optional).
   * @param txOptions - Extra values forwarded as HTTP headers on the
   * request (e.g. a sponsorship API key).
   * @returns The transaction hash.
   */
  async ethSendRawTransaction(signedTransaction, txOptions) {
    const prefixed = signedTransaction.startsWith("0x") ? signedTransaction : `0x${signedTransaction}`;
    let result;
    try {
      result = await this.makeRpcRequest("eth_sendRawTransaction", [prefixed], {
        headers: txOptions
      });
    } catch (error) {
      if (error instanceof PaymasterRequestError && error.kind === "rpc") {
        const ambiguous = /already known|known transaction|nonce too low/iu.test(
          rpcErrorReason(error)
        );
        throw new RelayRejectedError(error.message, !ambiguous, {
          rpcErrorCode: error.code,
          cause: error
        });
      }
      throw new RelayRejectedError(
        error instanceof Error ? error.message : String(error),
        false,
        { cause: error }
      );
    }
    const txHash = result.result;
    if (txHash === void 0 || txHash === null) {
      throw new RelayRejectedError(
        "Failed to send raw transaction: missing 'result' field",
        false
      );
    }
    return txHash;
  }
  /**
   * Check whether a transaction is sponsorable by the paymaster.
   *
   * Unlike the other RPC methods, a missing `result` field is not an
   * error here — it is logged and treated as "not sponsorable" (`false`).
   * A JSON-RPC `error` object still throws (via `makeRpcRequest`).
   */
  async isSponsorable(tx) {
    const toHexAddr = toAddressHex(tx.to);
    const fromHexAddr = toAddressHex(tx.from);
    const valueHex = toHex(tx.value ?? 0);
    const dataHex = toHex(tx.data ?? "");
    const gasHex = toHex(tx.gas ?? 0);
    if (this.debug) {
      console.debug(
        `Checking if transaction is sponsorable: ${toHexAddr}, ${fromHexAddr}, ${valueHex}, ${dataHex}, ${gasHex}`
      );
    }
    const result = await this.makeRpcRequest("pm_isSponsorable", [
      {
        to: toHexAddr,
        from: fromHexAddr,
        value: valueHex,
        data: dataHex,
        gas: gasHex
      }
    ]);
    const sponsorship = result.result;
    if (sponsorship === void 0 || sponsorship === null) {
      console.error("Invalid response: missing 'result' field");
      return false;
    }
    return sponsorship.sponsorable ?? false;
  }
};

// src/core/contractBase.ts
import {
  encodeFunctionData,
  getAbiItem
} from "viem";
var READ_ONLY_MESSAGE = "wallet_provider is required for write operations (client is read-only)";
var ContractBase = class {
  address;
  client;
  abi;
  walletProvider;
  paymaster;
  receiptTimeout;
  intentExecutor = null;
  constructor(opts) {
    this.address = opts.address;
    this.client = opts.client;
    this.abi = opts.abi;
    this.walletProvider = opts.walletProvider ?? null;
    this.paymaster = opts.paymaster ?? null;
    this.receiptTimeout = opts.receiptTimeout ?? null;
  }
  /**
   * Call a read function with retry on rate limit (`429`/"too many
   * requests"); any other error propagates immediately.
   */
  async callWithRetry(fn) {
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
  /**
   * Run an {@link Intent} through the wallet's executor.
   *
   * This is the write path for clients migrated to the intent seam: the
   * wallet decides how the intent executes (a pure signer wraps itself in a
   * local build/sign/broadcast executor; a self-broadcasting wallet runs the
   * semantic operation itself). The executor is built lazily and cached for
   * the lifetime of this instance.
   */
  async executeIntent(intent) {
    if (!this.walletProvider) {
      throw new Error(READ_ONLY_MESSAGE);
    }
    if (!this.intentExecutor) {
      this.intentExecutor = this.walletProvider.makeExecutor({
        client: this.client,
        paymaster: this.paymaster,
        receiptTimeout: this.receiptTimeout
      });
    }
    return this.intentExecutor.execute(intent);
  }
  /**
   * Build, sign, and send a transaction with nonce management and retry.
   *
   * `gas` undefined (default) estimates the limit on-chain with a 20%
   * buffer; pass an explicit `gas` to skip estimation entirely. Delegates to
   * `./txSender.js`'s shared self-pay core once the ABI-specific calldata
   * and gas limit are resolved.
   */
  async sendTx(req) {
    const walletProvider = this.walletProvider;
    if (!walletProvider) {
      throw new Error(READ_ONLY_MESSAGE);
    }
    const value = req.value ?? 0n;
    const skipPreflight = req.skipPreflight ?? false;
    const account = walletProvider.address;
    const data = encodeFunctionData({
      abi: this.abi,
      functionName: req.functionName,
      args: req.args
    });
    const gas = req.gas ?? await estimateGasLimit(
      this.client,
      { account, to: this.address, data, value, skipPreflight },
      { logPrefix: "[ContractBase]" }
    );
    return sendSelfPayTx({
      client: this.client,
      walletProvider,
      to: this.address,
      data,
      value,
      gas,
      skipPreflight,
      logPrefix: "[ContractBase]"
    });
  }
  /**
   * Thin wrapper over `publicClient.getLogs` scoped to this contract's
   * address, resolving `eventName` against the ABI and forwarding an
   * optional indexed-argument filter.
   */
  async readEvents(opts) {
    const eventAbi = getAbiItem({ abi: this.abi, name: opts.eventName });
    if (!eventAbi || eventAbi.type !== "event") {
      throw new Error(
        `readEvents: no event named "${opts.eventName}" on this contract's ABI`
      );
    }
    const logs = await this.client.getLogs({
      address: this.address,
      event: eventAbi,
      args: opts.args,
      fromBlock: opts.fromBlock,
      toBlock: opts.toBlock ?? "latest"
    });
    return logs.map((log) => {
      const decoded = log;
      return {
        eventName: decoded.eventName ?? opts.eventName,
        args: decoded.args ?? {},
        address: decoded.address,
        blockNumber: decoded.blockNumber,
        blockHash: decoded.blockHash,
        transactionHash: decoded.transactionHash,
        logIndex: decoded.logIndex,
        removed: decoded.removed
      };
    });
  }
};

export {
  Paymaster,
  READ_ONLY_MESSAGE,
  ContractBase
};
