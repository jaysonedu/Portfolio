# Jason Q. Qin

Personal site for Jason Q. Qin.

The site is a single cream graph-paper page. The portrait sits on a post-it note, and the rest of the page is handwritten in pencil. After an admin sign-in, the text on the page can be edited and saved for every visitor.

## Local preview

Static preview, without editing:

```powershell
python -m http.server 8780
```

Then open [http://127.0.0.1:8780](http://127.0.0.1:8780).

Editing preview, with the admin login and saved text:

```powershell
copy .dev.vars.example .dev.vars
npx wrangler pages dev . --port 8788
```

Then open [http://127.0.0.1:8788](http://127.0.0.1:8788), choose **Admin**, and sign in with the password in `.dev.vars`.

## Deploy on Cloudflare Pages

1. Create a Pages project from this GitHub repository.
2. Leave the build command empty and set the output directory to `/`.
3. Create a KV namespace and bind it to the Pages project as `CONTENT`.
4. Add the Pages secrets `ADMIN_PASSWORD` and `SESSION_SECRET`.
5. Add a custom domain in the Pages project.

If you deploy with Wrangler, upload only the public site files so `.dev.vars` stays local.

GitHub Pages can still host the static page, but editing and saving need the Cloudflare Pages Functions and KV binding.

See [docs/cloudflare.md](docs/cloudflare.md) for DNS notes and the admin setup.

## Layout

```
index.html          Home page
404.html            Not-found page
styles.css          Graph-paper and post-it styles
editor.js           Admin login and click-to-edit text
functions/          Save and load edited text
assets/             Portrait and CV PDF
```
