# Jason Q. Qin

Personal site for Jason Q. Qin.

The site is a single cream graph-paper page. The portrait sits on a post-it note, and the rest of the page is handwritten in pencil. On load and scroll, the writing scribbles in.

## Local preview

```powershell
python -m http.server 8780
```

Then open [http://127.0.0.1:8780](http://127.0.0.1:8780).

## Deploy on Cloudflare Pages

1. Create a Pages project from this GitHub repository.
2. Leave the build command empty and set the output directory to `/`.
3. Add a custom domain in the Pages project.

See [docs/cloudflare.md](docs/cloudflare.md) for DNS notes.

## Layout

```
index.html          Home page
404.html            Not-found page
styles.css          Graph-paper and post-it styles
script.js           Scribble-in drawing on load and scroll
assets/             Portrait and CV PDF
```
