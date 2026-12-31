# Cloudflare custom domain

This site is static. Cloudflare Pages can host it and attach a domain you already manage in Cloudflare.

## Connect the repository

1. Push `main` to GitHub.
2. Create a Cloudflare Pages project from `jaysonedu/Portfolio`.
3. Leave the build command empty and set the output directory to `/`.
4. Confirm the preview URL loads `index.html`.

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

If GitHub Pages is still enabled, you can leave it as a fallback or disable it after the Cloudflare domain is live.
