# zxan.xyz

Personal site of Azaan Husain. Plain HTML, CSS and a little JavaScript: no build step, no frameworks.

## Files
- `index.html` — all content
- `styles.css` — layout, type and the light/dark themes
- `app.js` — theme toggle, mobile menu, active-section nav, the hero terminal typing effect, and the "Recently updated on GitHub" cards
- `assets/favicon.svg`, `Azaan_Husain_Resume.pdf`

## Run it locally
From this folder, start any static server:

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000. Stop it with `Ctrl+C`.

Alternatives: `npx serve .`, or the **Live Server** extension in VS Code (right-click `index.html` → *Open with Live Server*). The `.vscode/launch.json` config expects port 8080, so use `python3 -m http.server 8080` if you launch Chrome from VS Code.

## Notes
- One light theme. Fonts: Archivo (variable width and weight) and JetBrains Mono from Google Fonts; system fonts offline.
- Type sizes are set once as tokens at the top of `styles.css` (`--fs-sm` … `--fs-mega`); change them there.
- Hero: the name letters react to the cursor; the "I build …" line types through the list in `app.js` (`words`). The 3D layer stack (hardware → kernel → eBPF/LSM hook → user space) turns with the cursor, opens on hover and as you scroll, and rotates on its own on touch screens.
- Scroll: headings rise word by word, project panels open from the bottom, drawings float slightly, numbers count up, the experience line fills, and an orange bar under the header tracks progress.
- Project panels tilt in 3D with a soft glare; click one to replay its drawing. The dawes grid is an illustration, not live data.
- Desktop gets a custom cursor ("Replay", "Open", "Copy") and magnetic buttons; touch devices keep normal behaviour.
- All motion is off when the visitor's system asks for reduced motion.

## Publishing on GitHub Pages
Push to the `main` branch of `zxan/zxan.github.io`, then in the repo go to **Settings → Pages** and set the source to *Deploy from a branch → main / (root)*. For the custom domain, add a `CNAME` file containing `zxan.xyz` and point the domain's DNS at GitHub Pages.
