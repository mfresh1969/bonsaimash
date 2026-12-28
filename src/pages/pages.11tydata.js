export default {
  layout: "layouts/page.njk",
  templateEngineOverride: "md",
  permalink: ({ page }) => `/${page.fileSlug}/`,
};
