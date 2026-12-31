# Jason Q. Qin

Personal site for Jason Q. Qin.

The site is a single page with a cream chalkboard background, a short bio, and lists of work, research, and contact links.

## Local preview

```powershell
python -m http.server 8765
```

Then open [http://127.0.0.1:8765](http://127.0.0.1:8765).

## Deploy on Cloudflare Pages

1. Create a Pages project from this GitHub repository.
2. Leave the build command empty and set the output directory to `/`.
3. Add a custom domain in the Pages project.

See [docs/cloudflare.md](docs/cloudflare.md) for DNS notes.

## Layout

```
index.html          Home page
404.html            Not-found page
styles.css          Cream chalkboard page styles
assets/             Portrait and CV PDF
```
