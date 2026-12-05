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
- One light theme: bone paper, graphite ink and a single ochre accent in two tones (`--accent` for text on paper, `--accent-bright` for fills and for the dark contact section), set once at the top of `styles.css`. Fonts: Archivo (variable width and weight) and JetBrains Mono from Google Fonts; system fonts offline.
- Type sizes are set once as tokens at the top of `styles.css` (`--fs-sm` … `--fs-mega`); change them there.
- Hero: the name letters react to the cursor; the "I build …" line types through the list in `app.js` (`words`). The 3D layer stack (hardware → kernel → eBPF/LSM hook → user space) turns with the cursor, opens on hover and as you scroll, and rotates on its own on touch screens.
- Scroll: headings rise word by word, project panels open from the bottom, drawings float slightly, numbers count up, the experience line fills, and an orange bar under the header tracks progress.
- Project panels tilt in 3D with a soft glare; click one to replay its drawing. The dawes grid is an illustration, not live data.
- Desktop gets a custom cursor ("Replay", "Open", "Copy") and magnetic buttons; touch devices keep normal behaviour.
- All motion is off when the visitor's system asks for reduced motion.
- The counts that come from GitHub are fetched when the page loads: pull requests merged into dlang/dmd, and pull requests merged or opened in other people's projects. They fill the numbers row, the "(… PRs)" label and the "… merged" label, and are cached in the browser for a day. The values written in `index.html` are the fallback for when the API can't be reached, so update them there if the API changes. The MythX and allocation-time numbers aren't on GitHub and are typed by hand.
- "Recently pushed on GitHub" lists up to six of the most recently pushed public repositories that aren't forks, and stays hidden if GitHub can't be reached. Repositories without a description on GitHub get one from `ABOUT` in `app.js`.
- Performance: the site picks between two tiers, and both keep every section, drawing and effect. The low-cost tier is for machines with an integrated or shared GPU, or none at all. It replaces the header's background blur, the blend mode on the panel glare and the blur under the 3D stack with plain equivalents, and updates the self-turning stack on touch screens every other frame.
- The tier is chosen automatically: a saved choice first, then hardware hints (4 GB of memory or less, two cores or fewer, data saver), then a software renderer such as SwiftShader or llvmpipe, then the frame times of the first second. To choose by hand, open the site once with `?fx=low` or `?fx=full`; the choice is saved in the browser and automatic switching is then left alone. Remove it with `localStorage.removeItem("zxan-fx")` in the browser console.
- The animation loop only runs while something is moving. Scrolling, moving the pointer or resizing starts it, and it stops once every easing has settled.

## Publishing on GitHub Pages
Push to the `main` branch of `zxan/zxan.github.io`, then in the repo go to **Settings → Pages** and set the source to *Deploy from a branch → main / (root)*. For the custom domain, add a `CNAME` file containing `zxan.xyz` and point the domain's DNS at GitHub Pages.
