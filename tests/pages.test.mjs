import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { storeLinks } from "../src/lib/stores.ts";

const out = new URL("../out/", import.meta.url);
const read = path => readFileSync(new URL(path, out), "utf8");
const skip = !existsSync(new URL("index.html", out)) && "Run npm run build:pages first";

test("public pages are discoverable without executing the tour", { skip }, () => {
  const sitemap = read("sitemap.xml");
  assert.match(read("robots.txt"), /Sitemap: https:\/\/meetmodus\.pages\.dev\/sitemap\.xml/);
  for (const page of ["", "docs", "privacy", "terms"]) {
    assert.ok(sitemap.includes("<loc>https://meetmodus.pages.dev/" + page + "</loc>"));
    const html = read((page || "index") + ".html").replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
    assert.match(html, /<h1\b/);
    assert.match(html, /href="https:\/\/buymeacoffee\.com\/ryanlovescaffeine"/);
    assert.match(html, /href="https:\/\/github\.com\/aryan-astra\/Modus/);
    if (!page) {
      for (const id of ["features", "exports", "architecture", "privacy"]) {
        assert.ok(html.includes('id="' + id + '"'), "Missing section " + id);
      }
    }
  }
});

test("install links and the interactive workspace render without loading companion audio", { skip }, () => {
  const html = read("index.html").replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
  const mast = html.match(/<header\b[^>]*>[\s\S]*?<\/header>/)?.[0];
  assert.ok(mast);
  for (const [key, url] of Object.entries(storeLinks)) {
    assert.ok(mast.includes('href="' + url + '"'));
    assert.ok(mast.includes('src="/brands/' + key + '.png"'));
    assert.ok(existsSync(new URL("brands/" + key + ".png", out)));
  }
  assert.doesNotMatch(html, /store-banner|class="flight"/);
  assert.match(html, /class="reel"[\s\S]*id="features"[\s\S]*Toss the yarn[\s\S]*id="exports"/);
  assert.match(html, /id="workspace-heading">Inside <em>Modus\.<\/em>/);
  for (const label of ["Activity", "Sidebar", "Selection", "History"])
    assert.ok(html.includes(">" + label + "</button>"));
  assert.match(html, /data-pet="cat"[^>]*aria-pressed="true"/);
  assert.match(html, /data-pet="duck"[^>]*aria-pressed="false"/);
  assert.match(html, /aria-label="Companion sounds" aria-pressed="false"/);
  assert.doesNotMatch(html, /(?:href|src)="[^"]+\.mp3"/);
  for (const file of ["yarn.svg", "sounds/cat-trill.mp3", "sounds/cat-purr.mp3", "sounds/duck.mp3", "sounds/soft-tap.mp3", "sounds/roll.mp3"])
    assert.ok(existsSync(new URL(file, out)));
});

test("initial homepage HTML, styles and modern scripts stay below 225 KiB gzip", { skip }, () => {
  const html = read("index.html");
  const files = new Set();
  for (const [tag] of html.matchAll(/<(?:link|script)\b[^>]*>/g)) {
    if (/nomodule/i.test(tag)) continue;
    const path = tag.match(/(?:href|src)="\/(_next\/static\/[^"]+\.(?:js|css))"/)?.[1];
    if (path) files.add(path);
  }
  assert.ok([...files].some(path => path.endsWith(".js")));
  assert.ok([...files].some(path => path.endsWith(".css")));
  let bytes = gzipSync(html).length;
  for (const path of files) bytes += gzipSync(read(path)).length;
  assert.ok(bytes < 225 * 1024, "Homepage startup grew to " + Math.ceil(bytes / 1024) + " KiB");
});
