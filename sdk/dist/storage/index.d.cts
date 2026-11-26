import { S as StorageProvider } from '../storageProvider-DXZ6bKl7.cjs';

/**
 * IPFSStorageProvider — IPFS pinning service storage.
 *
 * Uses an HTTP pinning API (Pinata-compatible `pinJSONToIPFS`) for upload
 * and an IPFS gateway for download/exists. Uses the global `fetch` (Node
 * 20+ has it built in) rather than a dependency, since the TS SDK has no
 * `httpx` equivalent to reach for.
 *
 * Port of `python/bnbagent/storage/ipfs_storage_provider.py`.
 */

/**
 * IPFS storage via HTTP pinning API.
 *
 * @param pinningApiUrl - e.g. "https://api.pinata.cloud/pinning/pinJSONToIPFS"
 * @param pinningApiKey - Bearer token (JWT) for the pinning service
 * @param gatewayUrl - e.g. "https://gateway.pinata.cloud/ipfs/"
 * @param maxUploadBytes - Serialized pin request ceiling (default 8 MiB)
 */
declare class IPFSStorageProvider extends StorageProvider {
    private readonly maxDownloadBytes;
    private readonly downloadTimeoutMs;
    private readonly pinningUrl;
    private readonly apiKey;
    private readonly gateway;
    private readonly maxUploadBytes;
    constructor(pinningApiUrl: string, pinningApiKey: string, gatewayUrl?: string, maxUploadBytes?: number, maxDownloadBytes?: number, downloadTimeoutMs?: number);
    static fromEnv(): IPFSStorageProvider;
    upload(data: Record<string, unknown>, filename?: string): Promise<string>;
    download(url: string): Promise<Record<string, unknown>>;
    exists(url: string): Promise<boolean>;
    /** Convert an `ipfs://` URL to an HTTP gateway URL for browser access. */
    getGatewayUrl(ipfsUrl: string): string;
    static extractCid(url: string): string;
    private static extractJobId;
    private static maxUploadBytesFromEnv;
}

/**
 * LocalStorageProvider — file-system storage for development and testing.
 *
 * Stores deliverable JSON as local files. URLs use the `file://` scheme.
 *
 * Every path derived from caller input (an explicit `filename`, or the
 * remainder of a `file://` URL passed to `download`/`exists`) is resolved
 * and checked against the storage root *including symlink resolution*
 * before any filesystem I/O happens — see {@link resolveExisting}. A
 * string-prefix check on the un-resolved path would be bypassable by a
 * symlink planted inside the storage directory.
 *
 * Port of `python/bnbagent/storage/local_storage_provider.py`.
 */

declare class LocalStorageProvider extends StorageProvider {
    readonly usesFileUrl = true;
    private readonly base;
    constructor(baseDir?: string);
    static fromEnv(): LocalStorageProvider;
    upload(data: Record<string, unknown>, filename?: string): Promise<string>;
    download(url: string): Promise<Record<string, unknown>>;
    exists(url: string): Promise<boolean>;
    private urlToPath;
    /**
     * Resolve `fname` against the storage root and verify the result cannot
     * escape it — via `../` segments, an absolute path, or a symlink planted
     * inside the storage directory.
     */
    private safeJoin;
    private static extractJobId;
}

export { IPFSStorageProvider, LocalStorageProvider, StorageProvider };
