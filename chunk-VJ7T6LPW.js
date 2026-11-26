// src/utils/publicHttp.ts
import { lookup as dnsLookup } from "dns/promises";
import * as http from "http";
import * as https from "https";
import { BlockList, isIP } from "net";
import { performance } from "perf_hooks";
var BLOCKED_HOSTNAMES = /* @__PURE__ */ new Set([
  "metadata.google.internal",
  "metadata.goog",
  "169.254.169.254"
]);
var MAX_AGENT_URI_BYTES = 1 * 1024 * 1024;
var DNS_TIMEOUT_MS = 5e3;
var HTTP_TIMEOUT_MS = 1e4;
var cachedBlockList = null;
var pendingDns = 0;
async function resolveHost(host) {
  if (isIP(host)) return [{ address: host, family: isIP(host) }];
  if (pendingDns >= 16) throw new Error("Public DNS resolver is busy");
  pendingDns++;
  try {
    return await dnsLookup(host, { all: true });
  } finally {
    pendingDns--;
  }
}
function getBlockList() {
  if (cachedBlockList) {
    return cachedBlockList;
  }
  const bl = new BlockList();
  bl.addSubnet("10.0.0.0", 8, "ipv4");
  bl.addSubnet("172.16.0.0", 12, "ipv4");
  bl.addSubnet("192.168.0.0", 16, "ipv4");
  bl.addSubnet("127.0.0.0", 8, "ipv4");
  bl.addSubnet("169.254.0.0", 16, "ipv4");
  bl.addSubnet("100.64.0.0", 10, "ipv4");
  bl.addSubnet("0.0.0.0", 8, "ipv4");
  bl.addSubnet("240.0.0.0", 4, "ipv4");
  bl.addAddress("255.255.255.255", "ipv4");
  bl.addSubnet("192.0.0.0", 24, "ipv4");
  bl.addSubnet("192.0.2.0", 24, "ipv4");
  bl.addSubnet("198.18.0.0", 15, "ipv4");
  bl.addSubnet("198.51.100.0", 24, "ipv4");
  bl.addSubnet("203.0.113.0", 24, "ipv4");
  bl.addAddress("::1", "ipv6");
  bl.addSubnet("fc00::", 7, "ipv6");
  bl.addSubnet("fe80::", 10, "ipv6");
  bl.addSubnet("224.0.0.0", 4, "ipv4");
  bl.addSubnet("192.88.99.0", 24, "ipv4");
  bl.addSubnet("2001::", 23, "ipv6");
  bl.addSubnet("2001:db8::", 32, "ipv6");
  bl.addSubnet("2002::", 16, "ipv6");
  bl.addSubnet("3fff::", 20, "ipv6");
  cachedBlockList = bl;
  return bl;
}
function unmapIpv4(address) {
  const match = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(address);
  return match ? match[1] : address;
}
function isBlockedIp(ip) {
  if (ip.includes("%") || !isIP(ip)) return true;
  const unmapped = unmapIpv4(ip);
  const type = unmapped.includes(":") ? "ipv6" : "ipv4";
  if (unmapped === "169.254.169.254") {
    return true;
  }
  if (type === "ipv6") {
    const allowed = new BlockList();
    allowed.addSubnet("2000::", 3, "ipv6");
    allowed.addSubnet("::ffff:0:0", 96, "ipv6");
    if (!allowed.check(unmapped, "ipv6")) return true;
  }
  return getBlockList().check(unmapped, type);
}
function fetchViaResolvedIp(params) {
  const {
    isHttps,
    resolvedIp,
    port,
    path,
    hostname,
    hostHeader,
    maxBytes,
    timeoutMs
  } = params;
  return new Promise((resolve) => {
    let settled = false;
    const finish = (value) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve(value);
      }
    };
    const mod = isHttps ? https : http;
    const req = mod.request(
      {
        host: resolvedIp,
        port,
        path: path || "/",
        method: "GET",
        headers: { Host: hostHeader, "Accept-Encoding": "identity" },
        timeout: timeoutMs,
        agent: false,
        // Connect to the DNS-resolved IP (preventing a rebind between the
        // check and the request) while still presenting the original
        // hostname for TLS server-name/cert-hostname validation.
        ...isHttps ? { servername: hostname } : {}
      },
      (res) => {
        const status = res.statusCode ?? 0;
        if (status < 200 || status >= 300) {
          res.destroy();
          finish(null);
          return;
        }
        if ((res.headers["content-encoding"] ?? "identity") !== "identity") {
          res.destroy();
          finish(null);
          return;
        }
        const contentLength = res.headers["content-length"];
        if (contentLength && (!/^\d+$/.test(contentLength) || Number(contentLength) > maxBytes)) {
          res.destroy();
          finish(null);
          return;
        }
        const chunks = [];
        let total = 0;
        res.on("data", (chunk) => {
          if (settled) return;
          total += chunk.length;
          if (total > maxBytes) {
            res.destroy();
            finish(null);
            return;
          }
          chunks.push(chunk);
        });
        res.on("end", () => finish(Buffer.concat(chunks)));
        res.on("error", () => finish(null));
        res.on("aborted", () => finish(null));
        res.on("close", () => finish(null));
      }
    );
    req.on("timeout", () => {
      req.destroy();
      finish(null);
    });
    req.on("error", () => finish(null));
    const timer = setTimeout(() => {
      req.destroy();
      finish(null);
    }, timeoutMs);
    req.end();
  });
}
async function fetchPublicJson(agentUri, opts = {}) {
  const maxBytes = opts.maxBytes ?? MAX_AGENT_URI_BYTES;
  const timeoutMs = opts.timeoutMs ?? HTTP_TIMEOUT_MS;
  if (!Number.isSafeInteger(maxBytes) || maxBytes <= 0 || !Number.isFinite(timeoutMs) || timeoutMs <= 0)
    return null;
  const deadline = performance.now() + timeoutMs;
  if (agentUri.length > 4096 || Array.from(agentUri).some(
    (c) => c.charCodeAt(0) <= 32 || c.charCodeAt(0) === 127 || c === "\\"
  ))
    return null;
  let parsed;
  try {
    parsed = new URL(agentUri);
  } catch {
    return null;
  }
  if (!["http:", "https:"].includes(parsed.protocol) || parsed.username || parsed.password || parsed.port === "0")
    return null;
  const hostname = parsed.hostname.replace(/^\[|\]$/g, "").replace(/\.$/, "");
  if (!hostname) {
    return null;
  }
  if (BLOCKED_HOSTNAMES.has(hostname.toLowerCase())) {
    return null;
  }
  let resolvedIp;
  let dnsTimer;
  try {
    const timeout = new Promise((_, reject) => {
      dnsTimer = setTimeout(
        () => reject(new Error("dns lookup timed out")),
        Math.min(DNS_TIMEOUT_MS, timeoutMs)
      );
    });
    const results = await Promise.race([resolveHost(hostname), timeout]);
    if (results.length === 0 || results.some((r) => isBlockedIp(r.address))) {
      return null;
    }
    resolvedIp = results[0].address;
  } catch {
    return null;
  } finally {
    clearTimeout(dnsTimer);
  }
  const isHttps = parsed.protocol === "https:";
  const port = parsed.port ? Number(parsed.port) : isHttps ? 443 : 80;
  const hostHeader = parsed.host;
  if (performance.now() >= deadline) return null;
  try {
    const body = await fetchViaResolvedIp({
      isHttps,
      resolvedIp,
      port,
      path: `${parsed.pathname}${parsed.search}`,
      hostname,
      hostHeader,
      maxBytes,
      timeoutMs: deadline - performance.now()
    });
    if (body === null) {
      return null;
    }
    const data = JSON.parse(body.toString("utf-8"));
    return data !== null && typeof data === "object" && !Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}
function publicGatewayUrl(url, gateway) {
  if (!url.startsWith("ipfs://")) return url;
  const cid = url.slice(7);
  if (cid.length > 128 || !/^(Qm[1-9A-HJ-NP-Za-km-z]{44}|b[a-z2-7]{58,})$/.test(cid))
    throw new Error("Invalid IPFS CID");
  const parsed = new URL(gateway);
  if (parsed.search || parsed.hash) throw new Error("Invalid IPFS gateway");
  return `${gateway.replace(/\/+$/, "")}/${cid}`;
}

export {
  fetchPublicJson,
  publicGatewayUrl
};
