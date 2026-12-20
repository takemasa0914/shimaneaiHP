#!/usr/bin/env node
// Local checks for the static HTML conventions used by this site. Node.js 20+.
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");
const origin = "https://shimaneai.com";
const files = new Set(readdirSync(root, { recursive: true }).map(f => f.split(sep).join("/")));
const read = name => readFileSync(join(root, name), "utf8");
const errors = [];
const seen = new Map();
const pages = new Map();
const locs = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
if (new Set(locs).size !== locs.length) errors.push("sitemap.xml のURLが重複しています");
const robots = read("robots.txt");
if (!robots.includes("Sitemap: " + origin + "/sitemap.xml") || /^Disallow:\s*\/\s*$/im.test(robots))
  errors.push("robots.txt のサイトマップまたはクロール制限を確認してください");

for (const file of files) {
  if (!file.endsWith(".html") || file === "404.html") continue;
  const html = read(file);
  const route = file === "index.html" ? "/" : "/" + file.slice(0, -5);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  pages.set(route, { html, ids: new Set(ids), links: new Set() });
  if (ids.length !== new Set(ids).size) errors.push(route + " id が重複しています");
  if (!locs.includes(origin + route)) errors.push(route + " サイトマップ未掲載");
}
for (const url of locs) {
  if (!url.startsWith(origin + "/") || !pages.has(url.slice(origin.length)))
    errors.push("サイトマップに対象ページがありません " + url);
}

for (const [route, { html, links }] of pages) {
  const fail = msg => errors.push(route + " " + msg);
  function one(key, pattern, expected) {
    const values = [...html.matchAll(pattern)];
    if (values.length !== 1) return fail(key + " が " + values.length + " 件");
    const value = values[0][1]?.trim();
    if (expected !== undefined && value !== expected) fail(key + " が正規URLと不一致");
    if (key === "title" || key === "description") {
      if (!value) fail(key + " が空欄");
      const id = key + "/" + value;
      if (seen.has(id)) fail(key + " が " + seen.get(id) + " と重複");
      seen.set(id, route);
    }
  }
  one("title", /<title>([^<]*)<\/title>/gi);
  one("description", /<meta\s+name="description"\s+content="([^"]*)"/gi);
  one("canonical", /<link\s+rel="canonical"\s+href="([^"]*)"/gi, origin + route);
  one("og:url", /<meta\s+property="og:url"\s+content="([^"]*)"/gi, origin + route);
  one("h1", /<h1\b/gi);
  one("GA4", /<script\b[^>]*\ssrc="\/site-metrics\.js"/gi);
  if (route === "/") one("Search Console", /<meta\s+name="google-site-verification"\s+content="[^"]+"/gi);
  if (/<meta\b[^>]*\b(?:noindex|nofollow)\b[^>]*>/i.test(html)) fail("検索の制限を確認");
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
    try { JSON.parse(json); } catch { fail("JSON-LD の構文エラー"); }
  }
  for (const [tag] of html.matchAll(/<img\b[^>]*>/gi))
    if (!/\salt="/i.test(tag)) fail("alt 属性なし " + tag.slice(0, 90));

  // The site uses root-relative paths and fragment links. Do not fetch external URLs.
  for (const [, attr, raw] of html.matchAll(/\s(href|src|data-landscape)="([^"]+)"/gi)) {
    const href = raw.startsWith(origin + "/") ? raw.slice(origin.length) : raw;
    if (/^(?:[a-z]+:|\/\/)/i.test(href)) continue;
    if (!/^[\/#?]/.test(href)) { fail("ルート相対URLを使用してください " + raw); continue; }
    const [path, hash] = href.split("#");
    const dest = path.split("?")[0] || route;
    if (pages.has(dest)) {
      if (attr === "href") links.add(dest);
      if (hash && !pages.get(dest).ids.has(hash)) fail("ページ内リンク切れ " + raw);
    } else if (!files.has(dest.slice(1))) fail("参照先なし " + raw);
  }
}
const reached = new Set(["/"]);
for (const route of reached)
  for (const dest of pages.get(route)?.links || []) reached.add(dest);
for (const route of pages.keys())
  if (!reached.has(route)) errors.push("トップからたどれません " + route);

if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else console.log("SEO OK: " + pages.size + " pages");
