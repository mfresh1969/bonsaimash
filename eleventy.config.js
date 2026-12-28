// 11ty setup for bonsaimash.com (WordPress -> 11ty -> Cloudflare Worker).
// Posts are Markdown files in src/posts, edited in Pages CMS (.pages.yml).
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import categories from "./src/_data/categoryList.json" with { type: "json" };

const CARD_WIDTH = 768;

// Editors upload photos straight from a phone. In the built site (never in the repo) shrink anything over
// 1600px wide, and make a smaller copy of every picture in /assets/img/cards/ for the article cards.
async function prepareImages(dir) {
  const cards = path.join(dir, "cards");
  const names = fs.readdirSync(dir, { recursive: true })
    .filter((n) => /\.(jpe?g|png|webp)$/i.test(n) && !n.startsWith("cards" + path.sep));
  for (const name of names) {
    const file = path.join(dir, name);
    const card = path.join(cards, name);
    fs.mkdirSync(path.dirname(card), { recursive: true });
    try {
      const input = fs.readFileSync(file);
      const { width } = await sharp(input).metadata();
      fs.writeFileSync(card, await sharp(input).rotate().resize({ width: CARD_WIDTH, withoutEnlargement: true }).toBuffer());
      if (width > 1600) fs.writeFileSync(file, await sharp(input).rotate().resize({ width: 1600 }).toBuffer());
    } catch (err) {
      console.warn(`[images] left ${name} as it is: ${err.message}`);
      fs.copyFileSync(file, card);
    }
  }
}

const plain = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
  .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const shorten = (s, max) => (s.length <= max ? s : s.slice(0, max).replace(/\s+\S*$/, "").replace(/[,.;:]$/, "") + "…");

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("src/assets");
  eleventyConfig.addPassthroughCopy({ "src/static": "/" }); // _redirects, _headers, files kept at old addresses

  eleventyConfig.addFilter("absoluteUrl", (p, base) => new URL(p, base).href);
  eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString());
  eleventyConfig.addFilter("rfc822", (d) => new Date(d).toUTCString());
  eleventyConfig.addFilter("ukDate", (d) =>
    new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" }));
  eleventyConfig.addFilter("limit", (a, n) => a.slice(0, n));
  eleventyConfig.addFilter("card", (src) => src.replace("/assets/img/", "/assets/img/cards/"));
  // First paragraph of a post, for search results and sharing
  eleventyConfig.addFilter("summary", (html, max = 155) =>
    shorten(plain((String(html || "").match(/<p>(?!\s*<img)([\s\S]*?)<\/p>/) || ["", ""])[1]), max));
  eleventyConfig.addFilter("categoryUrl", (name) => {
    const found = categories.find((c) => c.name === name);
    return found ? `/category/${found.slug}/` : "/journal/";
  });

  // Newest first
  const posts = (api) => api.getFilteredByGlob("src/posts/*.md").sort((a, b) => b.date - a.date);
  eleventyConfig.addCollection("posts", posts);
  // /journal/ and /category/x/, with /page/2/ and so on, at the same addresses as the old site
  eleventyConfig.addCollection("archives", (api) => {
    const all = posts(api);
    const size = 10;
    const lists = [
      { base: "/journal/", name: "The Journal", journal: true, items: all },
      ...categories.map((c) => ({
        base: `/category/${c.slug}/`, name: c.name,
        items: all.filter((p) => (p.data.categories || []).includes(c.name)),
      })),
    ];
    return lists.flatMap((list) => {
      const pages = Math.max(1, Math.ceil(list.items.length / size));
      const url = (n) => (n === 1 ? list.base : `${list.base}page/${n}/`);
      return Array.from({ length: pages }, (_, i) => ({
        ...list, number: i + 1, url: url(i + 1),
        items: list.items.slice(i * size, (i + 1) * size),
        links: Array.from({ length: pages }, (_, n) => ({ number: n + 1, url: url(n + 1) })),
        prev: i > 0 && url(i), next: i + 1 < pages && url(i + 2),
      }));
    });
  });

  eleventyConfig.addPreprocessor("drafts", "md", (data) => (data.draft ? false : undefined));
  eleventyConfig.on("eleventy.after", ({ directories }) => prepareImages(path.join(directories.output, "assets/img")));

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
