# Tom Thammavong · Portfolio site

Static site (HTML, CSS, JS, no build step) for GitHub Pages.

```
index.html        page content (all text comes from the CV)
styles.css        design tokens, layout, light + dark mode
main.js           scroll reveals, count-up numbers, dashboard tabs, copy email
assets/           dashboard images (webp) and the downloadable CV
.nojekyll         tells GitHub Pages to serve files as-is
```

## Before publishing: fill in 3 links

LinkedIn, GitHub and Kaggle links are set in the Contact section of `index.html`.

Also note that `assets/CV_Tom_Thammavong.pdf` contains your phone number. If you don't want it public, export a copy of the CV without it and replace the file.

## Add your work photos

The Experience roadmap has 4 photo slots. Put your pictures in `assets/experience/` with these names and they appear automatically (4:3 landscape JPGs look best, about 1200 px wide):

| File | Suggested picture |
|---|---|
| `xaysana-1.jpg` | Presenting the Big Data master plan |
| `xaysana-2.jpg` | Team or stakeholder workshop |
| `asiamax-1.jpg` | On the mine site |
| `asiamax-2.jpg` | Lab work or ore samples |

The Education roadmap has 6 more slots, in `assets/education/`:

| File | Suggested picture |
|---|---|
| `ieee-1.jpg` | Your IEEE IPSS certificate |
| `ieee-2.jpg` | You at the programme at HCMUT |
| `nuol-1.jpg` | NUOL campus or faculty building |
| `nuol-2.jpg` | Lab, thesis or graduation |
| `speaking-1.jpg` | CoRe Speaking Contest, you on stage |
| `speaking-2.jpg` | CoRe Speaking Contest, certificate or award |
| `debrecen-1.jpg` | University of Debrecen main building |
| `debrecen-2.jpg` | Physics institute, lab or classmates |

Then update the matching `data-alt` text in `index.html` so it describes your real photo. Empty slots show a dashed "Add photo" box, so fill all four before going live.

## Preview locally

Double-click `index.html`, or run `python -m http.server` in this folder and open http://localhost:8000.

## Publish on GitHub Pages (username.github.io)

1. Sign in to GitHub. Note your exact username (GitHub usernames can't contain `_`, so check the one on your profile page).
2. Create a new **public** repository named exactly `<username>.github.io`.
3. On the repo page click **Add file → Upload files**, drag in everything inside this `portfolio-site` folder (not the folder itself, so `index.html` sits at the top level), and click **Commit changes**.
4. Go to **Settings → Pages**. Under *Build and deployment* choose **Deploy from a branch**, branch `main`, folder `/ (root)`, then **Save**.
5. After a minute or two the site is live at `https://<username>.github.io`.

To update later, upload the changed files again (or use `git push`). Every commit to `main` redeploys automatically.

Optional: to use a custom domain, add it under Settings → Pages → Custom domain and follow GitHub's DNS instructions.
