# Claims page mockup (temporary)

A mockup of one page of a site, drawn on a copy of its data. It is online until 31 January 2027 and is not the site itself.

- `index.html` and `boot.js` open the page; `app.js`, `app.css` and `data.js` are the page.
- `.github/workflows/end-preview.yml` runs every day. From 1 February 2027 it removes `app.js`, `app.css` and `data.js` and leaves a short note.
- To end it sooner, run `sh ended/take-down.sh` in a clone, then commit and push.

Built from sources kept elsewhere; nothing here is edited by hand.
