import {
  canonicalJson
} from "./chunk-UA5S7PLW.js";
import {
  StorageError,
  getEnv
} from "./chunk-T2ZZRCEM.js";

// src/storage/storageProvider.ts
import { keccak256, toBytes } from "viem";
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
    return keccak256(toBytes(canonicalJson(data)), "bytes");
  }
  /** Compute keccak256 of raw content string (for requestHash / responseHash). */
  static computeContentHash(content) {
    return keccak256(toBytes(content), "bytes");
  }
};

// src/storage/localStorageProvider.ts
import {
  chmodSync,
  existsSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  statSync,
  writeFileSync
} from "fs";
import { basename, dirname, isAbsolute, join, resolve, sep } from "path";
import { bytesToHex } from "@noble/hashes/utils";
function resolveExisting(candidate) {
  const remainder = [];
  let current = candidate;
  while (!existsSync(current)) {
    const parent = dirname(current);
    if (parent === current) break;
    remainder.unshift(basename(current));
    current = parent;
  }
  const real = realpathSync(current);
  return remainder.length > 0 ? join(real, ...remainder) : real;
}
var LocalStorageProvider = class _LocalStorageProvider extends StorageProvider {
  usesFileUrl = true;
  base;
  constructor(baseDir = ".agent-data") {
    super();
    this.base = baseDir;
    try {
      mkdirSync(this.base, { recursive: true });
      chmodSync(this.base, 448);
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
      fname = jobId ? `job-${jobId}.json` : `${bytesToHex(StorageProvider.computeHash(data))}.json`;
    }
    const filepath = this.safeJoin(fname);
    try {
      writeFileSync(filepath, content, "utf-8");
      chmodSync(filepath, 384);
    } catch (e) {
      throw new StorageError(`Failed to save file: ${e.message}`);
    }
    return `file://${filepath}`;
  }
  async download(url) {
    const path = this.urlToPath(url);
    let content;
    try {
      content = readFileSync(path, "utf-8");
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
      return statSync(path).isFile();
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
    const candidate = isAbsolute(fname) ? resolve(fname) : resolve(this.base, fname);
    const real = resolveExisting(candidate);
    const baseReal = realpathSync(this.base);
    if (real !== baseReal && !real.startsWith(baseReal + sep)) {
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

export {
  StorageProvider,
  LocalStorageProvider
};
