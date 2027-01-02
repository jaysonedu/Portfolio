# Cloudflare custom domain

Cloudflare Pages can host this site, attach a domain you already manage in Cloudflare, and keep the admin text edits.

## Connect the repository

1. Push `main` to GitHub.
2. Create a Cloudflare Pages project from `jaysonedu/Portfolio`.
3. Leave the build command empty and set the output directory to `/`.
4. Confirm the preview URL loads `index.html`.

## Save edited text

1. In Cloudflare, create a KV namespace for the site content.
2. Open the Pages project, then **Settings** → **Bindings**.
3. Add a KV binding named `CONTENT` that points at that namespace.
4. Add these Pages secrets:
   - `ADMIN_PASSWORD`: the password you will type after choosing **Admin**
   - `SESSION_SECRET`: a long random string used to keep the admin session signed
5. Redeploy the Pages project.

If you deploy with Wrangler, upload only the public site files. `wrangler pages deploy .` also publishes `.dev.vars`.

After that, open the live page, choose **Admin**, sign in, edit the text, and save. Visitors then see the saved text.

GitHub Pages can still show the static HTML, but it cannot run the admin login or save edits.

## Attach the domain

1. Open the Pages project and choose **Custom domains**.
2. Enter the hostname, for example `jasonqin.com` or `www.jasonqin.com`.
3. Approve the DNS records Cloudflare proposes.
4. Wait for the certificate to become active, then load the domain over HTTPS.

## DNS checklist

| Record | Name | Target |
| --- | --- | --- |
| CNAME | `www` | `<project>.pages.dev` |
| CNAME | `@` | `<project>.pages.dev` (Cloudflare CNAME flattening) |

If GitHub Pages is still enabled, you can leave it as a fallback for the static page or disable it after the Cloudflare domain is live.
