// Audit a local build by default. --live checks only the canonical portfolio host.
import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import next from "next";
import html from "next/dist/compiled/node-html-parser/index.js";

const origin = "https://www.mantisdarling.in";
const hostname = "127.0.0.1";
let base = origin;

async function get(path) {
  const response = await fetch(base + path, { redirect: "manual", signal: AbortSignal.timeout(15000) });
  assert.equal(response.status, 200, path + " returned " + response.status);
  assert.doesNotMatch(response.headers.get("x-robots-tag") ?? "", /noindex/i);
  return response;
}

async function auditProfile(urls) {
  const response = await get("/profile.json");
  assert.match(response.headers.get("content-type"), /^application\/json/);
  const profile = await response.json();
  const projects = [...urls].filter(url => url.startsWith(origin + "/projects/"));
  assert.deepEqual(profile.projects.map(item => item.url).sort(), projects.sort());
  assert(profile.research.some(item => item.org === "The University of Texas at Austin"));
  assert(profile.community.some(item => item.org.includes("VDP")));
  assert(!profile.professionalExperience.some(item => /VDP|NASA|Rubin/.test(item.org)));
  const hackathon = profile.projects.find(item => item.slug === "wonderbroadcast");
  assert.equal(hackathon.credit, "contributor");
  assert.equal(hackathon.role, "Core Contributor");
  assert.match(hackathon.context, /hackathon/i);
  for (const path of ["/llms.txt", "/llms-full.txt"]) {
    const document = await get(path);
    assert.match(document.headers.get("content-type"), /^text\/plain/);
    const text = await document.text();
    assert(text.startsWith("# " + profile.name));
    assert(text.includes(profile.description));
    assert(!text.includes("https://mantisdarling.in"));
    assert(text.includes(origin + "/profile.json"));
    for (const url of Object.values(profile.profiles)) assert(text.includes(url));
    for (const url of Object.values(profile.pages)) assert(urls.has(url) && text.includes(url));
    for (const project of profile.projects) {
      const line = text.split("\n").find(line => line.includes("(" + project.url + ")"));
      assert(line?.includes(project.role), "Missing credit for " + project.title);
      if (project.context) assert(line.includes(project.context));
      if (path === "/llms-full.txt") assert(text.includes(project.repository) && text.includes(project.demo));
    }
  }
  return profile;
}

async function audit() {
  const robots = await (await get("/robots.txt")).text();
  assert(robots.includes("Sitemap: " + origin + "/sitemap.xml"));
  assert.doesNotMatch(robots, /^disallow:\s*\/\s*$/im);
  const xml = await (await get("/sitemap.xml")).text();
  const entries = html.parse(xml).querySelectorAll("url");
  const urls = new Set(entries.map(entry => entry.querySelector("loc").text));
  assert(urls.size > 0 && urls.size === entries.length, "Empty or duplicate sitemap entries");
  const linked = new Set();
  const profile = await auditProfile(urls);
  const images = new Set();
  const titles = new Set();
  const descriptions = new Set();
  for (const entry of entries) {
    const url = entry.querySelector("loc").text;
    assert(Date.parse(entry.querySelector("lastmod")?.text) <= Date.now(), "Invalid sitemap date on " + url);
    const { origin: site, pathname } = new URL(url);
    assert.equal(site, origin);
    const response = await get(pathname);
    const page = html.parse(await response.text());
    const policy = response.headers.get("content-security-policy") ?? "";
    const nonce = policy.match(/(?:^|;)\s*script-src\s+[^;]*'nonce-([^']+)'/)?.[1];
    assert(nonce, "Missing script nonce in policy on " + url);
    const scriptsOnPage = page.querySelectorAll("script");
    assert(scriptsOnPage.some(tag => tag.getAttribute("src")?.includes("/_next/")), "No framework scripts on " + url);
    for (const tag of scriptsOnPage) {
      assert(tag.getAttribute("nonce") === nonce, "Script blocked by CSP on " + url + " (" + (tag.getAttribute("src") || "inline") + ")");
    }
    const attr = (selector, name) => page.querySelector(selector)?.getAttribute(name);
    assert.equal(new URL(attr('link[rel="canonical"]', "href")).href, url);
    assert.equal(page.querySelectorAll("h1").length, 1, url);
    assert.doesNotMatch(attr('meta[name="robots"]', "content") ?? "", /noindex/i);
    const title = page.querySelector("title")?.text;
    const description = attr('meta[name="description"]', "content");
    assert(title && description, "Missing metadata on " + url);
    titles.add(title);
    descriptions.add(description);
    const locale = pathname.match(/^\/(hi|ru)(?:\/|$)/)?.[1] ?? "en";
    const about = origin + (locale === "en" ? "" : "/" + locale) + "/about";
    assert.equal(attr('meta[name="author"]', "content"), profile.name, url);
    assert.equal(attr('link[rel="author"]', "href"), about, url);
    assert.equal(attr("html", "lang"), locale, url);
    const path = pathname.replace(/^\/(hi|ru)(?=\/|$)/, "");
    const suffix = path === "/" ? "" : path;
    if (!suffix) {
      // The alternate encodes are archived in Git and excluded from deployments.
      for (const source of page.querySelectorAll("video source, video[src], video[poster]")) {
        for (const name of ["src", "poster"]) {
          const asset = source.getAttribute(name);
          if (asset) assert(!new URL(asset, url).pathname.startsWith("/videos/web/"),
            "Homepage references an archived video asset on " + url + " (" + asset + ")");
        }
      }
      const excluded = page.querySelector("div[data-nosnippet]");
      assert(excluded?.querySelector('[data-buddy-seat-anchor="hero"]'), "Greeting eligible for snippets on " + url);
      assert(!excluded.querySelector("h1"), "Hidden headline on " + url);
      excluded.remove();
      assert(page.querySelector("main").text.includes(description), "Bio unavailable for snippets on " + url);
    }
    const expected = {
      en: origin + (suffix || "/"), hi: origin + "/hi" + suffix,
      ru: origin + "/ru" + suffix, "x-default": origin + (suffix || "/"),
    };
    for (const source of [page, entry]) {
      const links = source.querySelectorAll("[hreflang]");
      assert.equal(links.length, 4, url);
      const targets = Object.fromEntries(links.map(link => [
        link.getAttribute("hreflang"), new URL(link.getAttribute("href")).href,
      ]));
      assert.deepEqual(targets, expected, "Incorrect language links on " + url);
      for (const target of Object.values(targets)) assert(urls.has(target), target);
    }

    const scripts = page.querySelectorAll('script[type="application/ld+json"]');
    assert.equal(scripts.length, 1, url);
    const graph = JSON.parse(scripts[0].rawText)["@graph"];
    const current = graph.find(node => node["@id"] === url + "#page");
    if (!suffix || suffix === "/about") {
      const person = graph.find(node => node["@id"] === profile.id);
      assert.equal(person.name, profile.name);
      if (locale === "en") assert.equal(person.description, profile.description);
      assert.equal(person.mainEntityOfPage["@id"], about + "#page");
      assert.equal(person.identifier.url, profile.profiles.ORCID);
      assert.equal(person.identifier.value, new URL(profile.profiles.ORCID).pathname.slice(1));
      assert.deepEqual(person.sameAs, Object.values(profile.profiles));
    }
    const project = profile.projects.find(item => item.url === url);
    if (project) {
      const code = current.mainEntity;
      assert.equal(code[project.credit]?.["@id"], profile.id);
      assert.equal(code.codeRepository, project.repository);
      assert.equal(code.url, project.demo);
    }
    assert.equal(current?.url, url);
    assert.equal(current.inLanguage, attr("html", "lang"));
    assert.equal(current.name, title);
    assert.equal(current.description, description);
    for (const crumb of graph.find(node => node["@type"] === "BreadcrumbList")?.itemListElement ?? []) {
      assert(urls.has(crumb.item), "Invalid breadcrumb on " + url);
    }
    for (const link of page.querySelectorAll("a[href]")) {
      const target = new URL(link.getAttribute("href"), url);
      if (target.origin === origin && target.pathname !== pathname) linked.add(origin + target.pathname);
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
  console.log("Verified", urls.size, "pages,", linked.size, "internal targets,", images.size, "preview images, CV canonical and public profiles.");
}

if (process.argv.includes("--live")) {
  await audit();
} else {
  const app = next({ dev: false, hostname });
  await app.prepare();
  const server = createServer(app.getRequestHandler());
  server.listen(0, hostname);
  await once(server, "listening");
  base = "http://" + hostname + ":" + server.address().port;
  try {
    await audit();
  } finally {
    server.close();
    server.closeAllConnections();
    await app.close();
  }
}
