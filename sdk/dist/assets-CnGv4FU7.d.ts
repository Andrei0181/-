/** Canonical payment-asset catalog for supported BNB Chain networks. */
declare const AssetId: Readonly<{
    readonly U: "U";
    readonly TEST_U: "TEST_U";
    readonly USD1: "USD1";
    readonly BINANCE_PEG_USDC: "BINANCE_PEG_USDC";
    readonly BINANCE_PEG_USDT: "BINANCE_PEG_USDT";
    readonly TEST_USDC: "TEST_USDC";
    readonly TEST_USDT: "TEST_USDT";
}>;
type AssetId = (typeof AssetId)[keyof typeof AssetId];
type AssetAlias = "U" | "USD1" | "USDC" | "USDT";
type B402TransferMethod = "eip3009" | "permit2-exact";
type PaymentAssetAvailability = "active" | "placeholder";
interface EIP3009Domain {
    readonly name: string;
    readonly version: string;
}
interface B402Kind {
    readonly method: B402TransferMethod;
    readonly name: string;
    readonly version: string;
}
interface PaymentAsset {
    readonly chainId: number;
    readonly assetId: AssetId;
    readonly symbol: string;
    readonly address: `0x${string}`;
    readonly decimals: number;
    /** B402 execution address; omitted when it matches the ERC-8183 address. */
    readonly b402Address?: `0x${string}`;
    /** B402 execution decimals; omitted when they match the ERC-8183 decimals. */
    readonly b402Decimals?: number;
    /** Omitted availability preserves the legacy active-asset behavior. */
    readonly availability?: PaymentAssetAvailability;
    readonly b402Methods: readonly B402TransferMethod[];
    /**
     * Optional for source compatibility with pre-kind object literals.
     * AssetCatalog rejects omission and returns CatalogPaymentAsset instead.
     */
    readonly b402Kinds?: readonly B402Kind[];
    readonly eip3009Domain: EIP3009Domain | null;
    readonly isDefault: boolean;
}
/** A catalog-validated asset with complete B402 kind identities. */
interface CatalogPaymentAsset extends PaymentAsset {
    readonly availability: PaymentAssetAvailability;
    readonly b402Kinds: readonly B402Kind[];
    readonly b402Address: `0x${string}`;
    readonly b402Decimals: number;
}
/** A catalog asset projected to the address and decimals used on B402. */
interface B402PaymentAsset extends Omit<CatalogPaymentAsset, "address" | "decimals"> {
    readonly address: `0x${string}`;
    readonly decimals: number;
}
declare class PaymentAssetUnavailableError extends Error {
    readonly chainId: number;
    readonly assetId: AssetId;
    constructor(chainId: number, assetId: AssetId);
}
declare function parseAssetId(value: string): AssetId;
/** Fail-closed lookup index keyed by network, canonical id, and address. */
declare class AssetCatalog {
    #private;
    constructor(assets: readonly PaymentAsset[]);
    get(chainId: number, assetId: AssetId | string): CatalogPaymentAsset;
    getMetadata(chainId: number, assetId: AssetId | string): CatalogPaymentAsset;
    byAddress(chainId: number, inputAddress: string): CatalogPaymentAsset;
    getB402(chainId: number, assetId: AssetId | string): B402PaymentAsset;
    byB402Address(chainId: number, inputAddress: string): B402PaymentAsset;
    list(chainId: number): readonly CatalogPaymentAsset[];
}
declare const ASSET_CATALOG: AssetCatalog;
declare function resolveAssetAlias(chainId: number, alias: string): AssetId;
declare function getAsset(chainId: number, assetId: AssetId | string): CatalogPaymentAsset;
/** Return validated metadata, including diagnostic placeholder entries. */
declare function getAssetMetadata(chainId: number, assetId: AssetId | string): CatalogPaymentAsset;
declare function getAssetByAddress(chainId: number, address: string): CatalogPaymentAsset;
declare function getB402Asset(chainId: number, assetId: AssetId | string): B402PaymentAsset;
declare function getB402AssetByAddress(chainId: number, address: string): B402PaymentAsset;
declare function listAssets(chainId: number): readonly CatalogPaymentAsset[];
/**
 * EIP-712 domain keys for active catalog assets verified for EIP-3009.
 *
 * This deliberately derives from the asset catalog instead of the legacy
 * deployment-address registry: only assets declaring both a verified domain
 * and the EIP-3009 B402 route may enter a signing allowlist.
 */
declare function knownEip3009PaymentTokens(): ReadonlySet<string>;
declare function toAssetAtomic(chainId: number, assetId: AssetId | string, amount: string): bigint;

export { AssetId as A, type B402Kind as B, type CatalogPaymentAsset as C, type EIP3009Domain as E, type PaymentAsset as P, ASSET_CATALOG as a, type AssetAlias as b, AssetCatalog as c, type B402PaymentAsset as d, type B402TransferMethod as e, type PaymentAssetAvailability as f, PaymentAssetUnavailableError as g, getAsset as h, getAssetByAddress as i, getAssetMetadata as j, getB402Asset as k, getB402AssetByAddress as l, knownEip3009PaymentTokens as m, listAssets as n, parseAssetId as p, resolveAssetAlias as r, toAssetAtomic as t };
