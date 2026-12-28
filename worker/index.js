// Serves the static 11ty site (env.ASSETS), plus redirects that _redirects can't express.
const OLD_IMAGE = /^\/wp-content\/uploads\/\d{4}\/\d{2}\/(.+?)(?:-\d+x\d+)?\.(webp|jpe?g|png)$/i;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const canonical = env.CANONICAL_HOST;
    // www -> bare domain. Other hostnames, such as the workers.dev preview, are left alone.
    if (canonical && url.hostname === `www.${canonical}`) {
      url.hostname = canonical;
      url.protocol = "https:";
      return Response.redirect(url.toString(), 301);
    }
    // Old WordPress search: /?s=watering
    if (url.pathname === "/" && url.searchParams.has("s")) {
      const q = url.searchParams.get("s");
      return Response.redirect(`${url.origin}/search/${q ? `?q=${encodeURIComponent(q)}` : ""}`, 301);
    }
    const response = await env.ASSETS.fetch(request);
    // Old picture addresses, in any WordPress size -> the same picture in /assets/img/
    if (response.status === 404) {
      const old = url.pathname.match(OLD_IMAGE);
      if (old) return Response.redirect(`${url.origin}/assets/img/${old[1]}.${old[2]}`, 301);
    }
    return response;
  },
};
