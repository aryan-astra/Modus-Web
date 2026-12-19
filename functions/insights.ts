import type { Context } from "./context";
import { actions, milestones } from "../src/lib/metrics";

const headers = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
};

type Row = { day: string; event: string; n: number };
const format = (n: number) => n.toLocaleString("en-US");
const rate = (part: number, total: number) => total ? (100 * part / total).toFixed(1) + "%" : "—";
const labels: Record<string, string> = {
  download: "GitHub releases", github: "GitHub project", donate: "Donate",
  firefox: "Firefox", edge: "Edge", features: "Inside Modus", exports: "PDF & export",
  architecture: "Under the hood", privacy: "Privacy", finish: "Closing section",
};

export function render(rows: Row[], period: number, now = Date.now()) {
  const day = (ago: number) => new Date(now - ago * 86400000).toISOString().slice(0, 10);
  const sum = (key: string, days = period, offset = 0) => {
    const from = day(days + offset - 1), to = day(offset);
    return rows.reduce((n, row) => n + (row.event === key && row.day >= from && row.day <= to ? row.n : 0), 0);
  };
  const visits = sum("visit");
  const change = (days: number) => {
    const previous = sum("visit", days, days);
    const current = sum("visit", days);
    const complete = rows.some(row => row.event === "visit" && row.day <= day(2 * days - 1));
    return `<article><small>${days === 1 ? "Today" : days + " days"}</small><b>${format(current)}</b>
      ${complete && previous ? (current > previous ? "+" : "") + rate(current-previous,previous) + " vs prior period" : "No full comparison yet"}</article>`;
  };
  const dates = Array.from({length: period}, (_,i) => period-1-i);
  const max = Math.max(1, ...dates.map(i => sum("visit",1,i)));
  const bars = dates.map(i => {
    const n = sum("visit",1,i);
    return `<div title="${day(i)} · ${n} visits" style="height:${Math.max(1,100*n/max)}%"></div>`;
  }).join("");
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>Modus · Insights</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
*{box-sizing:border-box}body{background:#0c0e13;color:#f3f5fc;font:15px/1.55 system-ui;margin:0 auto;padding:5vw;max-width:1050px;font-variant-numeric:tabular-nums}
header,nav,.axis,.bars{display:flex;align-items:center;justify-content:space-between;gap:8px}
h1{letter-spacing:-.06em;font-size:clamp(36px,6vw,68px);margin:8px 0}h2{letter-spacing:-.03em;margin:32px 0 8px}
a,small{color:#9fbfff;text-decoration:none}a{padding:6px 10px;border-radius:9px}a[aria-current=true]{background:#283958;color:white}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
article{padding:20px;background:#151924;border-radius:16px;color:#adb6c9;font-size:13px}b{display:block;color:white;font-size:34px;letter-spacing:-.04em}
p,.axis,th{color:#a8b2c3;font-size:14px}.bars{height:140px;align-items:end;border-bottom:1px solid #343b4e;justify-content:center;gap:4px}
.bars div{background:linear-gradient(#a2caff,#466fff);max-width:65px;flex:1;border-radius:4px 4px 0 0}.bars div:hover{background:white}
table{width:100%;border-collapse:collapse}th,td{text-align:right;border-bottom:1px solid #252934;padding:10px 2px}th:first-child,td:first-child{text-align:left}
</style><header><small>MODUS / PRIVATE</small><nav>${[1,7,30].map(n=>`<a aria-current="${n===period}" href="?days=${n}">${n}d</a>`).join("")}</nav></header>
<h1>Site insights</h1><p>${day(period-1)} to ${day(0)} UTC · Today is still in progress</p>
<div class="grid">${[1,7,30].map(change).join("")}<article><small>Install link rate · ${period}d</small><b>${rate(sum("install-intent"), visits)}</b>${sum("install-intent")} of ${visits} visits</article></div>
<h2>Visits</h2><div class="bars">${bars}</div><div class="axis"><span>${day(period-1)}</span><span>Peak · ${max && visits ? max : 0}</span><span>${day(0)}</span></div>
<h2>Outbound clicks</h2><table><tr><th>Destination</th><th>Clicks</th><th>Visits with click</th><th>Rate</th></tr>${actions.map(k=>`<tr><td>${labels[k]}</td><td>${sum(k)}</td><td>${sum("first-"+k)}</td><td>${rate(sum("first-"+k),visits)}</td></tr>`).join("")}</table>
<p>Install intent counts a visit once across releases and both stores. Clicks cannot confirm installations, stars or payments.</p>
<h2>Tour reach</h2><table><tr><th>Section</th><th>Visits</th><th>Of ${sum("tour")} tour visits</th></tr>${milestones.map(k=>`<tr><td>${labels[k]}</td><td>${sum(k)}</td><td>${rate(sum(k),sum("tour"))}</td></tr>`).join("")}</table>
<p>Section links can skip steps. A visit is one tab with a 30-minute inactivity limit. Only aggregate counts are stored. Missing signals, blockers and automated visits can affect rates.</p></html>`;
}

export async function onRequestGet({ env, request }: Context) {
  const url = new URL(request.url);
  if (!env.REPORT_HASH || !env.INSIGHTS || url.origin !== "https://meetmodus.pages.dev")
    return new Response(null, {status: 404, headers});
  let credentials = "";
  try { credentials = atob(request.headers.get("Authorization")?.match(/^Basic (.+)$/i)?.[1] ?? ""); }
  catch { /* challenge malformed headers */ }
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(credentials));
  const hex = Array.from(new Uint8Array(digest), b=>b.toString(16).padStart(2,"0")).join("");
  let diff = 0;
  for (let i=0;i<64;i++) diff |= hex.charCodeAt(i) ^ env.REPORT_HASH.charCodeAt(i);
  if (diff || env.REPORT_HASH.length !== 64) return new Response(null,
    {status:401,headers:{...headers,"WWW-Authenticate":'Basic realm="Modus insights"'}});
  const days = Number(url.searchParams.get("days"));
  const {results} = await env.INSIGHTS.prepare(
    "SELECT day,event,n FROM daily WHERE day>=date('now','-59 days')"
  ).all<Row>();
  return new Response(render(results, [1,7,30].includes(days) ? days : 7),
    {headers:{...headers,"Content-Type":"text/html; charset=utf-8"}});
}
