// src/core/canonicalJson.ts
import { keccak256, toBytes } from "viem";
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
function keccakOfText(text) {
  return keccak256(toBytes(text));
}
function keccakOfCanonicalJson(value) {
  return keccakOfText(canonicalJson(value));
}

export {
  canonicalJson,
  keccakOfText,
  keccakOfCanonicalJson
};
