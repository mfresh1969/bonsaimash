// Menu, search page and Fathom Analytics.
const fathomId = document.currentScript.dataset.fathom;
// Count visits on the real site only, not on the workers.dev preview or a local copy.
if (fathomId && location.hostname === "bonsaimash.com") {
  const s = document.createElement("script");
  s.src = "https://cdn.usefathom.com/script.js";
  s.dataset.site = fathomId;
  document.head.append(s);
}

const menu = document.getElementById("menu");
document.querySelector("[data-menu-open]").addEventListener("click", () => menu.showModal());
menu.addEventListener("click", (e) => {
  if (e.target === menu || e.target.closest("[data-menu-close], a")) menu.close();
});

const results = document.getElementById("search-results");
if (results) {
  const q = (new URLSearchParams(location.search).get("q") || "").trim();
  document.getElementById("q").value = q;
  if (q) {
    const words = q.toLowerCase().split(/\s+/);
    let n = 0;
    for (const item of results.children) {
      const text = item.dataset.text.toLowerCase();
      item.hidden = !words.every((w) => text.includes(w));
      if (!item.hidden) n++;
    }
    document.getElementById("search-count").textContent =
      n ? `${n} ${n === 1 ? "article" : "articles"} found.` : "Nothing found. Try another word.";
  }
}
