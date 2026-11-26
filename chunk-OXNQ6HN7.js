// src/networks/addresses.ts
import { getAddress as toChecksumAddress } from "viem";
var BSC_MAINNET_CHAIN_ID = 56;
var BSC_TESTNET_CHAIN_ID = 97;
var PAYMENT_TOKEN_EIP712_NAME = "United Stables";
var PAYMENT_TOKEN_EIP712_VERSION = "1";
var RAW = {
  [BSC_TESTNET_CHAIN_ID]: {
    paymentToken: "0xc70B8741B8B07A6d61E54fd4B20f22Fa648E5565",
    treasury: "0x1001b2C085345f388778A975648aA50bcfd0D134",
    commerceProxy: "0xa206c0517b6371c6638cd9e4a42cc9f02a33b0de",
    commerceImpl: "0x153783ddbdf5233c591965f04644b1df2d1a7815",
    routerProxy: "0xd7d36d66d2f1b608a0f943f722d27e3744f66f25",
    routerImpl: "0x40c0254610d92f1eb9c2d7d5d2114bc4c99d935e",
    policy: "0xd6a4217588f6b1f5657a92a3e94e6422ad771cea"
  },
  [BSC_MAINNET_CHAIN_ID]: {
    paymentToken: "0xcE24439F2D9C6a2289F741120FE202248B666666",
    treasury: "0x000000000000000000000000000000000000dEaD",
    commerceProxy: "0xea4daa3100a767e86fded867729ae7446476eba6",
    commerceImpl: "0xd5f9b570c96b5d67702d508c0bfb8b3b09209787",
    routerProxy: "0x51895229e12f9876011789b04f8698af06ccd6da",
    routerImpl: "0xf0cf8f47e5c035f16247ff16e9f367e477ee5007",
    policy: "0x9c01845705b3078aa2e8cff7520a6376fd766de5"
  }
};
function build() {
  const out = {};
  for (const [chainIdStr, raw] of Object.entries(RAW)) {
    const chainId = Number(chainIdStr);
    const checksummed = Object.fromEntries(
      Object.entries(raw).map(([field, addr]) => [
        field,
        toChecksumAddress(addr)
      ])
    );
    out[chainId] = Object.freeze(checksummed);
  }
  return Object.freeze(out);
}
var BNB_CHAIN_ADDRESSES = build();
function getAddress(chainId) {
  const deployed = BNB_CHAIN_ADDRESSES[chainId];
  if (deployed === void 0) {
    const known = Object.keys(BNB_CHAIN_ADDRESSES).map(Number).sort((a, b) => a - b);
    throw new Error(
      `no BNB Chain deployment registered for chain_id=${chainId}; known: [${known.join(", ")}]`
    );
  }
  return deployed;
}
function knownPaymentTokens() {
  const out = /* @__PURE__ */ new Set();
  for (const [chainId, deploy] of Object.entries(BNB_CHAIN_ADDRESSES)) {
    out.add(`${chainId}:${deploy.paymentToken}`);
  }
  return out;
}

export {
  BSC_MAINNET_CHAIN_ID,
  BSC_TESTNET_CHAIN_ID,
  PAYMENT_TOKEN_EIP712_NAME,
  PAYMENT_TOKEN_EIP712_VERSION,
  BNB_CHAIN_ADDRESSES,
  getAddress,
  knownPaymentTokens
};
