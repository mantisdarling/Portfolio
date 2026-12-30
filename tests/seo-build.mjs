// Run after next build. Only fetch the local production server, never third-party links.
import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import next from "next";
import html from "next/dist/compiled/node-html-parser/index.js";

const origin = "https://www.mantisdarling.in";
const hostname = "127.0.0.1";
const app = next({ dev: false, hostname });
await app.prepare();
const server = createServer(app.getRequestHandler());
server.listen(0, hostname);
await once(server, "listening");
const local = "http://" + hostname + ":" + server.address().port;

async function get(path) {
  const response = await fetch(local + path, { redirect: "manual", signal: AbortSignal.timeout(15000) });
  assert.equal(response.status, 200, path + " returned " + response.status);
  assert.doesNotMatch(response.headers.get("x-robots-tag") ?? "", /noindex/i);
  return response;
}

async function audit() {
  const xml = await (await get("/sitemap.xml")).text();
  const entries = html.parse(xml).querySelectorAll("url");
  const urls = new Set(entries.map(entry => entry.querySelector("loc").text));
  assert(urls.size > 0 && urls.size === entries.length, "Empty or duplicate sitemap entries");
  const linked = new Set();
  const images = new Set();
  const titles = new Set();
  const descriptions = new Set();
  for (const url of urls) {
    const { origin: site, pathname } = new URL(url);
    assert.equal(site, origin);
    const page = html.parse(await (await get(pathname)).text());
    const attr = (selector, name) => page.querySelector(selector)?.getAttribute(name);
    assert.equal(new URL(attr('link[rel="canonical"]', "href")).href, url);
    assert.equal(page.querySelectorAll("h1").length, 1, url);
    assert.doesNotMatch(attr('meta[name="robots"]', "content") ?? "", /noindex/i);
    const title = page.querySelector("title")?.text;
    const description = attr('meta[name="description"]', "content");
    assert(title && description, "Missing metadata on " + url);
    titles.add(title);
    descriptions.add(description);
    const alternates = page.querySelectorAll("link[hreflang]");
    assert.equal(alternates.length, 4);
    for (const link of alternates) assert(urls.has(new URL(link.getAttribute("href")).href), url);

    const scripts = page.querySelectorAll('script[type="application/ld+json"]');
    assert.equal(scripts.length, 1, url);
    const graph = JSON.parse(scripts[0].rawText)["@graph"];
    const current = graph.find(node => node["@id"] === url + "#page");
    assert.equal(current?.url, url);
    assert.equal(current.inLanguage, attr("html", "lang"));
    assert.equal(current.name, title);
    assert.equal(current.description, description);
    for (const crumb of graph.find(node => node["@type"] === "BreadcrumbList")?.itemListElement ?? []) {
      assert(urls.has(crumb.item), "Invalid breadcrumb on " + url);
    }
    for (const link of page.querySelectorAll("a[href]")) {
      const target = new URL(link.getAttribute("href"), url);
      if (target.origin === origin) linked.add(origin + target.pathname);
    }
    const image = new URL(attr('meta[property="og:image"]', "content"));
    assert.equal(image.origin, origin);
    images.add(image.pathname);
  }
  assert.equal(titles.size, urls.size);
  assert.equal(descriptions.size, urls.size);
  for (const url of urls) assert(linked.has(url), "No incoming link for " + url);
  for (const link of linked) {
    if (!urls.has(link)) await (await get(new URL(link).pathname)).body.cancel();
  }
  for (const image of images) {
    const response = await get(image);
    assert.match(response.headers.get("content-type"), /^image\//);
    await response.body.cancel();
  }
  const pdf = await get("/mantis-dave-cv.pdf");
  assert.match(pdf.headers.get("content-type"), /^application\/pdf/);
  assert.equal(pdf.headers.get("link"), '<' + origin + '/cv>; rel="canonical"');
  await pdf.body.cancel();
  console.log("Verified", urls.size, "pages,", linked.size, "internal targets,", images.size, "preview images and CV canonical.");
}

try {
  await audit();
} finally {
  server.close();
  server.closeAllConnections();
  await app.close();
}
