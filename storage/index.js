import {
  LocalStorageProvider,
  StorageProvider
} from "../chunk-LQZSPWOW.js";
import "../chunk-UA5S7PLW.js";
import {
  StorageError,
  getEnv
} from "../chunk-T2ZZRCEM.js";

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
export {
  IPFSStorageProvider,
  LocalStorageProvider,
  StorageProvider
};
