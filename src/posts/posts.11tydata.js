// The address of a post is its file name: src/posts/my-post.md -> /my-post/
// templateEngineOverride: plain Markdown, so curly brackets typed by an editor can't break the build.
const PAGES = ["about", "bonsai-philosophy", "contact", "cookie-policy", "history-bonsai", "journal", "privacy-policy", "search", "shop"];

export default {
  layout: "layouts/post.njk",
  templateEngineOverride: "md",
  permalink: ({ page }) => `/${page.fileSlug}${PAGES.includes(page.fileSlug) ? "-post" : ""}/`,
};
