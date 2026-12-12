// Tells IndexNow (Bing, Yandex, Naver, Seznam, Yep) which pages changed, so
// they recrawl now instead of whenever. Run it after a deploy is live:
//
//   node scripts/indexnow.mjs                      every URL in both sitemaps
//   node scripts/indexnow.mjs <url> [<url> ...]    just these pages
//
// The key is public by design: each host serves it at /<key>.txt (the file is
// in public/ here and in vits/web/public/), which proves we own the host.
// Only ping pages that really changed; IndexNow is not for daily re-sends.

const KEY = "de9048e4cff943078ad8b68a2b5e024c";
const SITEMAPS = [
  "https://www.vevaar.com/sitemap.xml",
  "https://vits.vevaar.com/sitemap.xml",
];

async function urlsFromSitemaps() {
  const all = [];
  for (const sm of SITEMAPS) {
    const res = await fetch(sm);
    if (!res.ok) {
      console.warn(`skip ${sm}: HTTP ${res.status}`);
      continue;
    }
    const xml = await res.text();
    for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) all.push(m[1].trim());
  }
  return all;
}

const urls = process.argv.length > 2 ? process.argv.slice(2) : await urlsFromSitemaps();

// IndexNow takes one host per request, so group the URLs by host.
const byHost = new Map();
for (const u of urls) {
  const host = new URL(u).host;
  if (!byHost.has(host)) byHost.set(host, []);
  byHost.get(host).push(u);
}

for (const [host, list] of byHost) {
  const keyLocation = `https://${host}/${KEY}.txt`;
  const check = await fetch(keyLocation);
  const served = check.ok ? (await check.text()).trim() : "";
  if (served !== KEY) {
    console.warn(`skip ${host}: ${keyLocation} is not serving the key yet (deploy first)`);
    continue;
  }
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host, key: KEY, keyLocation, urlList: list }),
  });
  // 200 = received, 202 = received and key check pending; anything else is an error.
  console.log(`${host}: ${list.length} URLs -> HTTP ${res.status} ${res.statusText}`);
  if (res.status >= 400) console.log(await res.text());
}
