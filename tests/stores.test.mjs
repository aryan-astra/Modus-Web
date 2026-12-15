import { test } from "node:test";
import assert from "node:assert/strict";
import { firefoxListing, edgeListing, publicStores, reach } from "../src/lib/stores.ts";

const firefox = {
  guid: "modus@aryan-astra.github.io", slug: "modus-for-chatgpt",
  status: "public", current_version: { version: "4.0.0" },
  average_daily_users: 23, weekly_downloads: 501,
};
const edge = {
  crxId: "kolngiccaklfflimeafljbboclhkookf", storeProductId: "0RDCKG0CVX2Q",
  availability: ["Details", "Purchase"], version: "4.0.0", activeInstallCount: 16,
};

test("hide pending, disabled and unrelated listings", () => {
  assert.equal(firefoxListing({ ...firefox, status: "pending" }), null);
  assert.equal(firefoxListing({ ...firefox, is_disabled: true }), null);
  assert.equal(firefoxListing({ ...firefox, guid: "someone-else" }), null);
  assert.equal(edgeListing({ ...edge, crxId: "another-id" }), null);
  assert.equal(edgeListing({ ...edge, availability: [] }), null);
});

test("count each reported metric once and distinguish unknown from zero", () => {
  const both = { firefox: firefoxListing(firefox), edge: edgeListing(edge) };
  assert.equal(reach(100, both).total, 139);
  assert.equal(reach(null, both).total, 39);
  assert.match(reach(100, both).explanation, /overlap/);
  const pending = { firefox: null, edge: null };
  assert.equal(reach(null, pending), null);
  assert.equal(reach(0, pending).total, 0);
  assert.deepEqual(edgeListing({ ...edge, activeInstallCount: -1 }), { users: null });
  assert.deepEqual(firefoxListing({ ...firefox, average_daily_users: 0 }), { users: 0 });
});

test("each store can launch independently and survive a sibling outage", async t => {
  t.mock.method(globalThis, "fetch", async url => {
    if (url.includes("mozilla.org")) return Response.json(firefox);
    return new Response(null, { status: 404 });
  });
  assert.deepEqual(await publicStores(), { firefox: { users: 23 }, edge: null });
  globalThis.fetch.mock.mockImplementation(async url => {
    if (url.includes("mozilla.org")) throw new Error("offline");
    return Response.json(edge);
  });
  assert.deepEqual(await publicStores(), { firefox: undefined, edge: { users: 16 } });
});
