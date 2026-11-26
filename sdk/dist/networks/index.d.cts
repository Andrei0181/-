export { a as ASSET_CATALOG, b as AssetAlias, c as AssetCatalog, A as AssetId, B as B402Kind, d as B402PaymentAsset, e as B402TransferMethod, C as CatalogPaymentAsset, E as EIP3009Domain, P as PaymentAsset, f as PaymentAssetAvailability, g as PaymentAssetUnavailableError, h as getAsset, i as getAssetByAddress, j as getAssetMetadata, k as getB402Asset, l as getB402AssetByAddress, m as knownEip3009PaymentTokens, n as listAssets, p as parseAssetId, r as resolveAssetAlias, t as toAssetAtomic } from '../assets-CnGv4FU7.cjs';

/**
 * On-chain address registry for BNB Chain deployments.
 *
 * Source of truth for U-token (United Stables) payment-token deployments
 * plus the surrounding Pieverse commerce/router/policy proxies on
 * bsc-testnet (97) and bsc-mainnet (56). Addresses originate from the
 * operator's deployment manifest; EIP-712 domain (`name="United Stables"` /
 * `version="1"`) was verified on-chain against the live `DOMAIN_SEPARATOR()`
 * of both deployments.
 *
 * Only `paymentToken` is an EIP-712 verifyingContract (EIP-3009
 * `TransferWithAuthorization`). The remaining addresses are direct-call
 * targets and are exposed here purely as a lookup convenience — they are
 * **not** added to any signing allowlist by default.
 */
declare const BSC_MAINNET_CHAIN_ID = 56;
declare const BSC_TESTNET_CHAIN_ID = 97;
declare const PAYMENT_TOKEN_EIP712_NAME = "United Stables";
declare const PAYMENT_TOKEN_EIP712_VERSION = "1";
/** Snapshot of one network's contract deployment. */
interface DeployedAddresses {
    readonly paymentToken: `0x${string}`;
    readonly treasury: `0x${string}`;
    readonly commerceProxy: `0x${string}`;
    readonly commerceImpl: `0x${string}`;
    readonly routerProxy: `0x${string}`;
    readonly routerImpl: `0x${string}`;
    readonly policy: `0x${string}`;
}
declare const BNB_CHAIN_ADDRESSES: Record<number, DeployedAddresses>;
/**
 * Return the deployment snapshot for `chainId`.
 *
 * @throws {Error} if `chainId` is not a known BNB Chain deployment.
 */
declare function getAddress(chainId: number): DeployedAddresses;
/**
 * `"chainId:checksumAddress"` keys of every registered payment token.
 *
 * Compatibility API for callers that still use the deployment registry.
 * `SigningPolicy.strictDefault()` derives its domain allowlist from the active
 * asset catalog's verified EIP-3009 metadata instead, so this set must not be
 * used to infer every strict-signing domain.
 *
 * A fresh `Set` is built on every call, so mutating the returned instance
 * never leaks back into the registry.
 */
declare function knownPaymentTokens(): ReadonlySet<string>;

export { BNB_CHAIN_ADDRESSES, BSC_MAINNET_CHAIN_ID, BSC_TESTNET_CHAIN_ID, type DeployedAddresses, PAYMENT_TOKEN_EIP712_NAME, PAYMENT_TOKEN_EIP712_VERSION, getAddress, knownPaymentTokens };
