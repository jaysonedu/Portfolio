# Jason Q. Qin — Portfolio

Personal site for Jason Q. Qin, Computer Science at Columbia University.

The site is a static chalkboard-themed portfolio: grayscale, black and white, and ready to host on Cloudflare Pages or GitHub Pages. Content is drawn from the research CV.

## Local preview

No build step is required.

```powershell
python -m http.server 8080
```

Then open [http://127.0.0.1:8080](http://127.0.0.1:8080).

```bash
python3 -m http.server 8080
```

## Deploy on Cloudflare Pages

1. In the Cloudflare dashboard, open **Workers & Pages** and create a Pages project from this GitHub repository.
2. Use these build settings:
   - Framework preset: **None**
   - Build command: leave empty
   - Build output directory: `/`
3. After the first deploy, open the project’s **Custom domains** tab and add your domain.
4. If the domain already uses Cloudflare DNS, Pages will create the needed records. Otherwise add a `CNAME` from your hostname to `<project>.pages.dev`.

`wrangler.toml` is included if you prefer the Wrangler CLI:

```powershell
npx wrangler pages deploy . --project-name jason-qin-portfolio
```

## Custom domain notes

- Apex domains (`example.com`) and `www` can both be attached in Pages.
- Keep the repository root as the published directory so `index.html`, `404.html`, and `assets/` stay at the site root.
- `_headers` sets basic security headers on Cloudflare Pages.

## GitHub Pages

This repository can also be served from GitHub Pages using the `main` branch root. Cloudflare Pages is the recommended host when attaching a custom domain through Cloudflare.

## Layout

```
index.html          Home, experience, research, projects, contact
404.html            Not-found page
styles.css          Chalkboard design system
script.js           Navigation and section highlighting
assets/             Portrait and CV PDF
_headers            Cloudflare Pages headers
wrangler.toml       Optional Wrangler Pages config
```
