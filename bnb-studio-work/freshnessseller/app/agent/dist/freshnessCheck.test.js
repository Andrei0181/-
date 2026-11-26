import test from "node:test";
import assert from "node:assert/strict";
import { evaluateFreshness, checkFreshness, } from "./freshnessCheck.js";
const NOW = 1_800_000_000_000;
test("fresh trade is allowed", () => {
    const result = evaluateFreshness(NOW - 60_000, NOW);
    assert.equal(result.status, "FRESH");
    assert.equal(result.purchaseAllowed, true);
    assert.equal(result.ageSeconds, 60);
});
test("trade exactly at TTL boundary is allowed", () => {
    const result = evaluateFreshness(NOW - 300_000, NOW);
    assert.equal(result.status, "FRESH");
    assert.equal(result.purchaseAllowed, true);
});
test("trade older than TTL is rejected", () => {
    const result = evaluateFreshness(NOW - 301_000, NOW);
    assert.equal(result.status, "STALE_NO_CHARGE");
    assert.equal(result.purchaseAllowed, false);
});
test("future timestamp is rejected", () => {
    const result = evaluateFreshness(NOW + 10_000, NOW);
    assert.equal(result.status, "SOURCE_UNAVAILABLE");
    assert.equal(result.purchaseAllowed, false);
});
test("invalid timestamp is rejected", () => {
    const result = evaluateFreshness(0, NOW);
    assert.equal(result.status, "SOURCE_UNAVAILABLE");
    assert.equal(result.purchaseAllowed, false);
});
test("Binance response is parsed using exchange trade time", async () => {
    const fetchMock = async (input) => {
        const url = new URL(String(input));
        assert.equal(url.hostname, "api.binance.com");
        assert.equal(url.pathname, "/api/v3/trades");
        assert.equal(url.searchParams.get("symbol"), "BTCUSDT");
        assert.equal(url.searchParams.get("limit"), "1");
        return new Response(JSON.stringify([{ time: Date.now() - 30_000 }]), { status: 200, headers: { "content-type": "application/json" } });
    };
    const result = await checkFreshness("btcusdt", fetchMock);
    assert.equal(result.symbol, "BTCUSDT");
    assert.equal(result.status, "FRESH");
    assert.equal(result.purchaseAllowed, true);
    assert.ok(result.eventTimestampMs);
});
test("Binance network failure fails closed", async () => {
    const fetchMock = async () => {
        throw new Error("simulated network failure");
    };
    const result = await checkFreshness("BTCUSDT", fetchMock);
    assert.equal(result.status, "SOURCE_UNAVAILABLE");
    assert.equal(result.purchaseAllowed, false);
});
test("invalid symbol is rejected before network request", async () => {
    let called = false;
    const fetchMock = async () => {
        called = true;
        throw new Error("must not be called");
    };
    const result = await checkFreshness("BTC/USDT", fetchMock);
    assert.equal(result.status, "SOURCE_UNAVAILABLE");
    assert.equal(result.purchaseAllowed, false);
    assert.equal(called, false);
});
//# sourceMappingURL=freshnessCheck.test.js.map