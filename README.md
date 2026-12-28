# Bonsai Mash (bonsaimash.com)

Static rebuild of the old WordPress/Bricks site with [11ty](https://www.11ty.dev/), hosted on a Cloudflare Worker with static assets.

## Editing

Posts and the About page photos: https://app.pagescms.org/github/mfresh1969/bonsaimash/main (set up in `.pages.yml`). Saving publishes in about a minute.

| What | Where |
|---|---|
| Posts (one Markdown file each, file name = web address) | `src/posts/` |
| Contact, policies, shop, history, philosophy | `src/pages/` |
| Home, About | `src/index.njk`, `src/about.njk` |
| Categories (also list new ones in `.pages.yml`) | `src/_data/categoryList.json` |
| Menu, Fathom ID, Brevo form address | `src/_data/site.json` |
| Look and feel | `src/assets/css/site.css` |
| Old URL redirects, headers, files kept at old addresses (guide PDF, logos) | `src/static/`, `worker/index.js` |

Fathom only loads on bonsaimash.com, so previews are not counted.

## Local preview

```bash
npm install
npm start            # 11ty only, http://localhost:8080
npm run preview      # 11ty + Worker, http://localhost:8787
```

## Go live

DNS is prepared in the MediaFresh Cloudflare account. Email stays with Krystal: keep the MX, SPF, DKIM, `mail` and `webmail` records.

1. Change the nameservers to lauryn.ns.cloudflare.com and miguel.ns.cloudflare.com, and wait for the zone to be active.
2. Delete the old website records: A `bonsaimash.com` and CNAME `www`.
3. Uncomment `routes` in `wrangler.jsonc` and push.
4. Turn on Always Use HTTPS, then check pages, redirects, mail DNS, the newsletter form and Fathom.
