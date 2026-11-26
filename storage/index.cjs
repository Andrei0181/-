"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/storage/index.ts
var storage_exports = {};
__export(storage_exports, {
  IPFSStorageProvider: () => IPFSStorageProvider,
  LocalStorageProvider: () => LocalStorageProvider,
  StorageProvider: () => StorageProvider
});
module.exports = __toCommonJS(storage_exports);

// src/core/envUtil.ts
function getEnv(key, defaultValue, prefix = "") {
  const fullKey = `${prefix}${key}`;
  const value = process.env[fullKey];
  if (value === void 0 || value === "") {
    return defaultValue;
  }
  return value;
}

// src/errors.ts
var BNBAgentError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "BNBAgentError";
  }
};
var StorageError = class extends BNBAgentError {
  constructor(message) {
    super(message);
    this.name = "StorageError";
  }
};

// src/storage/storageProvider.ts
var import_viem2 = require("viem");

// src/core/canonicalJson.ts
var import_viem = require("viem");
function sortValue(v) {
  if (Array.isArray(v)) return v.map(sortValue);
  if (v !== null && typeof v === "object") {
    const out = {};
    for (const k of Object.keys(v).sort()) {
      out[k] = sortValue(v[k]);
    }
    return out;
  }
  if (typeof v === "number" && !Number.isFinite(v)) {
    throw new TypeError(
      `canonicalJson: non-finite numbers are not allowed (got ${v})`
    );
  }
  return v;
}
function canonicalJson(value) {
  return JSON.stringify(sortValue(value)).replace(
    /[\u007f-\uffff]/g,
    (ch) => `\\u${ch.charCodeAt(0).toString(16).padStart(4, "0")}`
  );
}

// src/storage/storageProvider.ts
var StorageProvider = class {
  /**
   * Set to `true` on providers whose `upload()` returns a `file://` URL.
   *
   * The SDK uses this flag at startup to require an externally reachable
   * agent URL and to know that the deliverable must be served through the
   * agent's own endpoint (instead of an externally reachable storage URL).
   */
  usesFileUrl = false;
  /** Compute keccak256 of canonical JSON for on-chain verification. */
  static computeHash(data) {
    return (0, import_viem2.keccak256)((0, import_viem2.toBytes)(canonicalJson(data)), "bytes");
  }
  /** Compute keccak256 of raw content string (for requestHash / responseHash). */
  static computeContentHash(content) {
    return (0, import_viem2.keccak256)((0, import_viem2.toBytes)(content), "bytes");
  }
};

// src/storage/ipfsStorageProvider.ts
var DEFAULT_PINNING_URL = "https://api.pinata.cloud/pinning/pinJSONToIPFS";
var DEFAULT_GATEWAY_URL = "https://gateway.pinata.cloud/ipfs/";
var DEFAULT_MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
var CID_RE = /^(Qm[1-9A-HJ-NP-Za-km-z]{44}|b[a-z2-7]{58,})$/;
var IPFSStorageProvider = class _IPFSStorageProvider extends StorageProvider {
  constructor(pinningApiUrl, pinningApiKey, gatewayUrl = DEFAULT_GATEWAY_URL, maxUploadBytes = DEFAULT_MAX_UPLOAD_BYTES, maxDownloadBytes = 8 * 1024 * 1024, downloadTimeoutMs = 3e4) {
    super();
    this.maxDownloadBytes = maxDownloadBytes;
    this.downloadTimeoutMs = downloadTimeoutMs;
    if (!Number.isInteger(maxUploadBytes) || maxUploadBytes <= 0) {
      throw new Error("maxUploadBytes must be a positive integer");
    }
    this.pinningUrl = pinningApiUrl;
    this.apiKey = pinningApiKey;
    this.gateway = gatewayUrl.replace(/\/+$/, "");
    this.maxUploadBytes = maxUploadBytes;
    if (!Number.isSafeInteger(maxDownloadBytes) || maxDownloadBytes <= 0)
      throw new Error("maxDownloadBytes must be a positive integer");
    if (!Number.isFinite(downloadTimeoutMs) || downloadTimeoutMs <= 0)
      throw new Error("downloadTimeoutMs must be positive and finite");
  }
  maxDownloadBytes;
  downloadTimeoutMs;
  pinningUrl;
  apiKey;
  gateway;
  maxUploadBytes;
  static fromEnv() {
    const apiKey = getEnv("STORAGE_API_KEY");
    if (!apiKey) {
      throw new Error("STORAGE_API_KEY required for IPFSStorageProvider");
    }
    return new _IPFSStorageProvider(
      getEnv("STORAGE_API_URL", DEFAULT_PINNING_URL),
      apiKey,
      getEnv("STORAGE_GATEWAY_URL", DEFAULT_GATEWAY_URL),
      _IPFSStorageProvider.maxUploadBytesFromEnv(),
      Number(getEnv("STORAGE_MAX_DOWNLOAD_BYTES", String(8 * 1024 * 1024)))
    );
  }
  async upload(data, filename) {
    const headers = {
      Authorization: `Bearer ${this.apiKey}`,
      "Content-Type": "application/json"
    };
    let pinName;
    if (filename) {
      pinName = filename.replaceAll(".json", "");
    } else {
      const jobId = _IPFSStorageProvider.extractJobId(data);
      pinName = jobId ? `erc8183-job-${jobId}` : "deliverable";
    }
    const payload = {
      pinataContent: data,
      pinataMetadata: { name: pinName }
    };
    const body = JSON.stringify(payload);
    const bodyBytes = Buffer.byteLength(body);
    if (bodyBytes > this.maxUploadBytes) {
      throw new StorageError(
        `IPFS upload payload is ${bodyBytes} bytes; limit is ${this.maxUploadBytes} bytes`
      );
    }
    const resp = await fetch(this.pinningUrl, {
      method: "POST",
      headers,
      body,
      signal: AbortSignal.timeout(6e4)
    });
    if (!resp.ok) {
      throw new StorageError(
        `Pinning request failed: ${resp.status} ${resp.statusText}`
      );
    }
    const result = await resp.json();
    const cid = result.IpfsHash ?? result.cid;
    if (!cid) {
      throw new StorageError(
        `Unexpected pinning response: ${JSON.stringify(result)}`
      );
    }
    const ipfsUrl = `ipfs://${cid}`;
    return ipfsUrl;
  }
  async download(url) {
    const cid = _IPFSStorageProvider.extractCid(url);
    const gatewayUrl = `${this.gateway}/${cid}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.downloadTimeoutMs);
    let reader;
    const abort = () => {
      void reader?.cancel().catch(() => {
      });
    };
    controller.signal.addEventListener("abort", abort, { once: true });
    try {
      const resp = await fetch(gatewayUrl, {
        signal: controller.signal,
        redirect: "error"
      });
      if (!resp.ok) {
        throw new StorageError(
          `Gateway request failed: ${resp.status} ${resp.statusText}`
        );
      }
      const length = Number(resp.headers.get("content-length"));
      if (length > this.maxDownloadBytes) {
        await resp.body?.cancel();
        throw new StorageError("IPFS download exceeds byte limit");
      }
      if (!resp.body) throw new StorageError("IPFS download has no body");
      reader = resp.body.getReader();
      const chunks = [];
      let size = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (controller.signal.aborted)
          throw new StorageError("IPFS download timed out");
        if (done) break;
        size += value.byteLength;
        if (size > this.maxDownloadBytes)
          throw new StorageError("IPFS download exceeds byte limit");
        chunks.push(value);
      }
      const data = JSON.parse(
        Buffer.concat(chunks, size).toString("utf8")
      );
      if (!data || typeof data !== "object" || Array.isArray(data))
        throw new StorageError("IPFS download must be a JSON object");
      return data;
    } finally {
      clearTimeout(timer);
      controller.signal.removeEventListener("abort", abort);
      await reader?.cancel().catch(() => {
      });
    }
  }
  async exists(url) {
    const cid = _IPFSStorageProvider.extractCid(url);
    const gatewayUrl = `${this.gateway}/${cid}`;
    try {
      const resp = await fetch(gatewayUrl, {
        method: "HEAD",
        signal: AbortSignal.timeout(1e4)
      });
      return resp.status === 200;
    } catch {
      return false;
    }
  }
  /** Convert an `ipfs://` URL to an HTTP gateway URL for browser access. */
  getGatewayUrl(ipfsUrl) {
    const cid = _IPFSStorageProvider.extractCid(ipfsUrl);
    return `${this.gateway}/${cid}`;
  }
  static extractCid(url) {
    let cid;
    if (url.startsWith("ipfs://")) {
      cid = url.slice(7);
    } else if (url.includes("/ipfs/")) {
      cid = url.split("/ipfs/").pop();
    } else {
      cid = url;
    }
    cid = cid.replace(/^\/+|\/+$/g, "");
    if (!CID_RE.test(cid)) {
      throw new StorageError(`Invalid IPFS CID format: ${cid}`);
    }
    return cid;
  }
  static extractJobId(data) {
    const job = data.job;
    if (job && typeof job === "object" && !Array.isArray(job)) {
      return job.id;
    }
    return void 0;
  }
  static maxUploadBytesFromEnv() {
    const raw = getEnv("STORAGE_MAX_UPLOAD_BYTES");
    if (!raw) {
      return DEFAULT_MAX_UPLOAD_BYTES;
    }
    const value = Number(raw);
    return Number.isInteger(value) && value > 0 ? value : DEFAULT_MAX_UPLOAD_BYTES;
  }
};

// src/storage/localStorageProvider.ts
var import_node_fs = require("fs");
var import_node_path = require("path");
var import_utils = require("@noble/hashes/utils");
function resolveExisting(candidate) {
  const remainder = [];
  let current = candidate;
  while (!(0, import_node_fs.existsSync)(current)) {
    const parent = (0, import_node_path.dirname)(current);
    if (parent === current) break;
    remainder.unshift((0, import_node_path.basename)(current));
    current = parent;
  }
  const real = (0, import_node_fs.realpathSync)(current);
  return remainder.length > 0 ? (0, import_node_path.join)(real, ...remainder) : real;
}
var LocalStorageProvider = class _LocalStorageProvider extends StorageProvider {
  usesFileUrl = true;
  base;
  constructor(baseDir = ".agent-data") {
    super();
    this.base = baseDir;
    try {
      (0, import_node_fs.mkdirSync)(this.base, { recursive: true });
      (0, import_node_fs.chmodSync)(this.base, 448);
    } catch (e) {
      throw new StorageError(
        `Failed to create storage directory '${baseDir}': ${e.message}`
      );
    }
  }
  static fromEnv() {
    return new _LocalStorageProvider(
      getEnv("STORAGE_LOCAL_PATH", ".agent-data")
    );
  }
  async upload(data, filename) {
    let content;
    try {
      content = canonicalJson(data);
    } catch (e) {
      throw new StorageError(
        `Failed to serialize data to JSON: ${e.message}`
      );
    }
    let fname;
    if (filename) {
      fname = filename.endsWith(".json") ? filename : `${filename}.json`;
    } else {
      const jobId = _LocalStorageProvider.extractJobId(data);
      fname = jobId ? `job-${jobId}.json` : `${(0, import_utils.bytesToHex)(StorageProvider.computeHash(data))}.json`;
    }
    const filepath = this.safeJoin(fname);
    try {
      (0, import_node_fs.writeFileSync)(filepath, content, "utf-8");
      (0, import_node_fs.chmodSync)(filepath, 384);
    } catch (e) {
      throw new StorageError(`Failed to save file: ${e.message}`);
    }
    return `file://${filepath}`;
  }
  async download(url) {
    const path = this.urlToPath(url);
    let content;
    try {
      content = (0, import_node_fs.readFileSync)(path, "utf-8");
    } catch (e) {
      const err = e;
      if (err.code === "ENOENT") {
        throw new StorageError(`File not found: ${path}`);
      }
      throw new StorageError(`Failed to read file '${path}': ${err.message}`);
    }
    try {
      return JSON.parse(content);
    } catch (e) {
      throw new StorageError(
        `Invalid JSON in file '${path}': ${e.message}`
      );
    }
  }
  async exists(url) {
    const path = this.urlToPath(url);
    try {
      return (0, import_node_fs.statSync)(path).isFile();
    } catch (e) {
      const err = e;
      if (err.code !== "ENOENT") {
        console.warn(
          `Error checking file existence for '${path}': ${err.message}`
        );
      }
      return false;
    }
  }
  urlToPath(url) {
    const raw = url.startsWith("file://") ? url.slice(7) : url;
    return this.safeJoin(raw);
  }
  /**
   * Resolve `fname` against the storage root and verify the result cannot
   * escape it — via `../` segments, an absolute path, or a symlink planted
   * inside the storage directory.
   */
  safeJoin(fname) {
    const candidate = (0, import_node_path.isAbsolute)(fname) ? (0, import_node_path.resolve)(fname) : (0, import_node_path.resolve)(this.base, fname);
    const real = resolveExisting(candidate);
    const baseReal = (0, import_node_fs.realpathSync)(this.base);
    if (real !== baseReal && !real.startsWith(baseReal + import_node_path.sep)) {
      throw new StorageError(
        "Path traversal blocked: path is outside storage directory"
      );
    }
    return real;
  }
  static extractJobId(data) {
    const job = data.job;
    if (job && typeof job === "object" && !Array.isArray(job)) {
      return job.id;
    }
    return void 0;
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  IPFSStorageProvider,
  LocalStorageProvider,
  StorageProvider
});
