const USER = "zxan";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------- Performance tier ----------
   Every effect exists in both tiers. "low" only swaps the most expensive
   paint work (blur, blend modes, update rate) for plain equivalents.
   The script in <head> applies a saved choice or weak-hardware hints before
   first paint; here a software renderer or slow real frame times also select it. */
const root = document.documentElement;
const FX = { low: root.classList.contains("low-fx") };
function setLowFx() {
  if (FX.low) return;
  FX.low = true;
  root.classList.add("low-fx");
}

/* No GPU: the browser is drawing with a software renderer */
(function detectSoftwareRenderer() {
  if (FX.low) return;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
  if (!gl) return; // WebGL unavailable says nothing about speed; the frame probe decides
  const ext = gl.getExtension("WEBGL_debug_renderer_info");
  const name = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
  const lose = gl.getExtension("WEBGL_lose_context");
  if (lose) lose.loseContext();
  if (/swiftshader|llvmpipe|softpipe|software|basic render|microsoft basic/i.test(name)) setLowFx();
})();

/* Integrated or shared GPU: measure the first second of real frames */
(function probeFrames() {
  if (FX.low || reduceMotion) return;
  const gaps = [];
  let last = 0;
  function tick(t) {
    if (last && t - last < 1000) gaps.push(t - last);
    last = t;
    if (gaps.length < 60) return requestAnimationFrame(tick);
    gaps.sort((a, b) => a - b);
    const slow = gaps.filter((g) => g > 40).length / gaps.length;
    if (gaps[gaps.length >> 1] > 25 || slow > 0.2) setLowFx();
  }
  requestAnimationFrame(tick);
})();

$("#year").textContent = new Date().getFullYear();

/* ---------- Pointer, shared by every effect ---------- */
const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2, moved: false, rev: 0 };
window.addEventListener("pointermove", (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.moved = true; pointer.rev++; }, { passive: true });

/* ---------- Local time ---------- */
(function clock() {
  const el = $("#clock");
  const fmt = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });
  const tick = () => { el.textContent = `${fmt.format(new Date())} IST`; };
  tick(); setInterval(tick, 20000);
})();

/* ---------- Split headings into words for the reveal ---------- */
(function splitWords() {
  $$(".reveal-line").forEach((line) => {
    let wi = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 3) {
          const parts = child.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
            const w = document.createElement("span");
            w.className = "w";
            w.style.setProperty("--wi", wi++);
            w.textContent = p;
            frag.appendChild(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1) {
          walk(child);
        }
      });
    };
    walk(line);
  });
})();

/* ---------- Giant name: per-letter spans ---------- */
const megaChars = (function megaSplit() {
  const mega = $("#mega");
  let i = 0;
  mega.querySelectorAll(".mega-line").forEach((line) => {
    const text = line.textContent.trim();
    line.textContent = "";
    line.setAttribute("aria-hidden", "true");
    [...text].forEach((c) => {
      const s = document.createElement("span");
      s.className = "ch";
      s.textContent = c;
      s.style.setProperty("--i", i++);
      line.appendChild(s);
    });
  });
  return $$("#mega .ch");
})();

/* ---------- Rotating "I build …" ---------- */
(function rotator() {
  const el = $("#rot");
  const words = ["eBPF security tools", "debuggers", "compiler fixes", "research tooling", "solvers that save weeks"];
  if (reduceMotion) return;
  let w = 0, onScreen = true;
  // no need to retype while nobody can see it
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => { onScreen = entries[0].isIntersecting; }).observe(el);
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  (async () => {
    await wait(3000);
    for (;;) {
      while (!onScreen) await wait(500);
      const cur = words[w];
      for (let k = cur.length; k >= 0; k--) { el.textContent = cur.slice(0, k); await wait(26); }
      w = (w + 1) % words.length;
      const next = words[w];
      for (let k = 1; k <= next.length; k++) { el.textContent = next.slice(0, k); await wait(52); }
      await wait(2300);
    }
  })();
})();

/* ---------- Reveals, count-up, experience dots ---------- */
(function reveals() {
  const items = $$(".reveal, .reveal-line, .reveal-clip");
  const passed = $$(".exp-list li");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-in"));
    return;
  }
  const groups = new Map();
  $$(".reveal").forEach((el) => {
    const n = groups.get(el.parentElement) || 0;
    el.style.setProperty("--rd", `${Math.min(n, 5) * 0.08}s`);
    groups.set(el.parentElement, n + 1);
  });
  // a fully clipped element never counts as visible, so clip reveals watch their wrapper
  const targetOf = new Map();
  items.forEach((el) => targetOf.set(el.classList.contains("reveal-clip") ? el.parentElement : el, el));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = targetOf.get(en.target);
      el.classList.add("is-in");
      const num = el.querySelector("[data-count]");
      if (num) countUp(num);
      io.unobserve(en.target);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
  targetOf.forEach((_, watched) => io.observe(watched));

  function countUp(el) {
    const t0 = performance.now();
    const step = (now) => {
      // read the target each frame: live numbers may arrive mid-count
      const end = +el.dataset.count, suffix = el.dataset.suffix || "";
      const p = Math.min((now - t0) / 1500, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString("en-IN") + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
})();

/* =========================================================
   One animation loop for everything that follows the
   pointer or the scroll position.
   ========================================================= */
(function loop() {
  const bar = $("#topbar");
  const progress = $("#progress");
  const navLinks = $$(".nav a");
  const navTargets = navLinks.map((a) => $(a.getAttribute("href")));
  const heroLeft = $("#hero-left");
  const stage = $("#stage"), stack = $("#stack");
  const expTrack = $("#exp-track"), expFill = $("#exp-fill"), expItems = $$(".exp-list li");
  const visuals = $$(".work-visual");

  // cursor
  const useCursor = finePointer && !reduceMotion;
  const ring = $("#cursor"), dot = $("#cursor-dot"), label = $("#cursor-label");
  let rx = pointer.x, ry = pointer.y;
  if (useCursor) {
    document.documentElement.classList.add("has-cursor");
    ring.classList.add("is-hidden"); dot.classList.add("is-hidden");
    document.addEventListener("pointerover", (e) => {
      const t = e.target.closest("[data-cursor], a, button");
      ring.classList.remove("is-link", "is-label");
      if (!t) return;
      if (t.dataset.cursor) { label.textContent = t.dataset.cursor; ring.classList.add("is-label"); }
      else ring.classList.add("is-link");
    });
    document.addEventListener("pointerdown", () => ring.classList.add("is-down"));
    document.addEventListener("pointerup", () => ring.classList.remove("is-down"));
    document.documentElement.addEventListener("pointerleave", () => { ring.classList.add("is-hidden"); dot.classList.add("is-hidden"); });
    document.documentElement.addEventListener("pointerenter", () => { if (pointer.moved) { ring.classList.remove("is-hidden"); dot.classList.remove("is-hidden"); } });
  }

  // The loop only runs while something is actually moving; input events wake it.
  let running = false, relayout = true;
  function wake() { if (!running) { running = true; requestAnimationFrame(frame); } }
  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("pointermove", wake, { passive: true });
  window.addEventListener("resize", wake);
  window.addEventListener("pageshow", wake);
  document.addEventListener("visibilitychange", wake);

  // 3D stack state
  let srx = 58, srz = -38, gap = 44, hoverStack = false, stackSettled = false;
  stage.addEventListener("pointerenter", () => { hoverStack = true; wake(); });
  stage.addEventListener("pointerleave", () => { hoverStack = false; wake(); });

  // magnetic elements
  const magnets = finePointer && !reduceMotion ? $$(".magnetic") : [];
  const magState = magnets.map(() => ({ x: 0, y: 0, tf: "" }));
  let magSettled = true;

  // tilt cards
  const tilt = visuals.map(() => ({ x: 0, y: 0, py: "", active: false, busy: false }));
  if (finePointer && !reduceMotion) {
    visuals.forEach((v, k) => {
      v.addEventListener("pointerenter", () => { tilt[k].active = true; v.classList.add("is-tilting"); wake(); });
      v.addEventListener("pointerleave", () => { tilt[k].active = false; tilt[k].busy = false; tilt[k].x = tilt[k].y = 0; v.classList.remove("is-tilting"); v.style.setProperty("--tx", "0deg"); v.style.setProperty("--ty", "0deg"); });
    });
  }

  // mega letter centres, and where the stack sits on the page
  const megaW = [], megaS = [];
  let centres = [], stageBox = { top: 0, left: 0, w: 0, h: 0 };
  const measure = () => {
    centres = megaChars.map((c) => {
      const r = c.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 + window.scrollY };
    });
    const r = stage.getBoundingClientRect();
    stageBox = { top: r.top + window.scrollY, left: r.left, w: r.width, h: r.height };
    relayout = true;
    wake();
  };
  window.addEventListener("resize", measure);
  setTimeout(measure, 1600);
  if (document.fonts) document.fonts.ready.then(() => setTimeout(measure, 200));

  let lastActive = -2, lastSy = -1, lastVh = -1, lastRev = -1, tick = 0;
  function frame() {
    const sy = window.scrollY, vh = window.innerHeight;
    // "scrolled" also covers resizes and font swaps, which move everything
    const scrolled = sy !== lastSy || vh !== lastVh || relayout;
    const moved = pointer.rev !== lastRev;
    let busy = false;
    relayout = false;

    if (scrolled) {
      const max = document.documentElement.scrollHeight - vh;

      // header + progress + active nav
      bar.classList.toggle("is-scrolled", sy > 10);
      progress.style.transform = `scaleX(${max > 0 ? sy / max : 0})`;
      let a = -1;
      navTargets.forEach((t, idx) => { if (t.getBoundingClientRect().top <= vh * 0.35) a = idx; });
      if (a !== lastActive) { navLinks.forEach((l, idx) => l.classList.toggle("is-active", idx === a)); lastActive = a; }

      // experience progress line
      const er = expTrack.getBoundingClientRect();
      const fill = clamp((vh * 0.6 - er.top) / er.height, 0, 1);
      expFill.style.setProperty("--fill", fill.toFixed(3));
      const fillY = er.top + fill * er.height;
      expItems.forEach((li) => li.classList.toggle("is-passed", li.getBoundingClientRect().top + 30 <= fillY));
    }

    if (!reduceMotion) {
      const heroP = clamp(sy / vh, 0, 1);
      if (scrolled) {
        // hero parallax: text drifts up a little slower than the page
        heroLeft.style.transform = `translate3d(0, ${heroP * -40}px, 0)`;
        heroLeft.style.opacity = String(1 - heroP * 0.5);
      }

      // 3D stack follows the pointer, opens on hover and on scroll
      const stTop = stageBox.top - sy;
      const sway = !finePointer; // turns on its own on touch screens
      if (stTop + stageBox.h > -200 && stTop < vh + 200) {
        if (moved || scrolled || sway || !stackSettled) {
          let nx = clamp((pointer.x - (stageBox.left + stageBox.w / 2)) / (window.innerWidth / 2), -1, 1);
          let ny = clamp((pointer.y - (stTop + stageBox.h / 2)) / (vh / 2), -1, 1);
          if (sway) { const t = performance.now() / 1000; nx = Math.sin(t * 0.45) * 0.7; ny = Math.sin(t * 0.3) * 0.3; }
          const trx = 58 - ny * 14, trz = -38 + nx * 22 - heroP * 30, tgap = (hoverStack ? 78 : 44) + heroP * 70;
          // on a slow machine the self-turning stack updates every other frame
          if (!(FX.low && sway && (tick & 1))) {
            srx = lerp(srx, trx, 0.08);
            srz = lerp(srz, trz, 0.08);
            gap = lerp(gap, tgap, 0.08);
            stackSettled = Math.abs(srx - trx) < 0.02 && Math.abs(srz - trz) < 0.02 && Math.abs(gap - tgap) < 0.05;
            stack.style.setProperty("--rx", `${srx.toFixed(2)}deg`);
            stack.style.setProperty("--rz", `${srz.toFixed(2)}deg`);
            stack.style.setProperty("--gap", `${gap.toFixed(1)}px`);
          }
        }
        if (sway || !stackSettled) busy = true;
      }

      // giant name reacts to the pointer (only while the hero is on screen and the pointer moved)
      if (sy < vh && finePointer && moved && centres.length) {
        const R = Math.max(200, window.innerWidth * 0.16);
        let best = -1, bestD = Infinity;
        megaChars.forEach((c, k) => {
          const d = Math.hypot(pointer.x - centres[k].x, pointer.y + sy - centres[k].y);
          const t = Math.max(0, 1 - d / R);
          const e = t * t * (3 - 2 * t);
          // stepped values: a letter is only re-rendered once its weight really changes
          const w = 800 - Math.round(e * 28) * 20, s = 95 + Math.round(e * 14) * 2;
          if (w !== megaW[k]) { megaW[k] = w; c.style.setProperty("--w", String(w)); }
          if (s !== megaS[k]) { megaS[k] = s; c.style.setProperty("--s", `${s}%`); }
          if (d < bestD) { bestD = d; best = k; }
        });
        megaChars.forEach((c, k) => c.classList.toggle("is-hot", k === best && bestD < R * 0.4));
      }

      // project panels: 3D tilt + glare, and the drawing floats on scroll
      visuals.forEach((v, k) => {
        const tl = tilt[k];
        if (!scrolled && !(tl.active && (moved || tl.busy))) return;
        const r = v.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        if (scrolled) {
          const py = ((r.top + r.height / 2 - vh / 2) / vh * -26).toFixed(1);
          if (py !== tl.py) { tl.py = py; v.style.setProperty("--py", `${py}px`); }
        }
        if (tl.active && (moved || tl.busy)) {
          const px = (pointer.x - r.left) / r.width, py = (pointer.y - r.top) / r.height;
          const tx = (px - 0.5) * 14, ty = (0.5 - py) * 10;
          tl.x = lerp(tl.x, tx, 0.2);
          tl.y = lerp(tl.y, ty, 0.2);
          v.style.setProperty("--tx", `${tl.x.toFixed(2)}deg`);
          v.style.setProperty("--ty", `${tl.y.toFixed(2)}deg`);
          v.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
          v.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
          // keeps easing to its final angle after the pointer stops
          tl.busy = Math.abs(tl.x - tx) > 0.02 || Math.abs(tl.y - ty) > 0.02;
          if (tl.busy) busy = true;
        }
      });

      // magnetic buttons
      if (finePointer && (moved || scrolled || !magSettled)) {
        magSettled = true;
        magnets.forEach((m, k) => {
          const r = m.getBoundingClientRect();
          const dx = pointer.x - (r.left + r.width / 2), dy = pointer.y - (r.top + r.height / 2);
          const inside = Math.hypot(dx, dy) < Math.max(r.width, r.height) * 0.9;
          const st = magState[k];
          st.x = lerp(st.x, inside ? dx * 0.28 : 0, 0.18);
          st.y = lerp(st.y, inside ? dy * 0.28 : 0, 0.18);
          const tf = `translate3d(${st.x.toFixed(2)}px, ${st.y.toFixed(2)}px, 0)`;
          if (tf !== st.tf) { st.tf = tf; m.style.transform = tf; }
          if (Math.abs(st.x) > 0.02 || Math.abs(st.y) > 0.02) magSettled = false;
        });
      }
      if (!magSettled) busy = true;

      // cursor ring
      if (useCursor && pointer.moved) {
        if (dot.classList.contains("is-hidden")) { ring.classList.remove("is-hidden"); dot.classList.remove("is-hidden"); rx = pointer.x; ry = pointer.y; }
        const settled = Math.abs(rx - pointer.x) < 0.1 && Math.abs(ry - pointer.y) < 0.1;
        if (!settled || moved) {
          rx = lerp(rx, pointer.x, 0.2); ry = lerp(ry, pointer.y, 0.2);
          ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
        }
        if (moved) dot.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;
        if (!settled) busy = true;
      }
    }

    lastSy = sy; lastVh = vh; lastRev = pointer.rev; tick++;
    // nothing left to ease: stop until the next scroll, pointer move or resize
    if (busy || scrolled || moved) requestAnimationFrame(frame);
    else running = false;
  }
  measure();
  wake();
})();

/* ---------- Project drawings: play in view, replay on click ---------- */
(function drawings() {
  const works = $$("[data-anim]");
  if (reduceMotion || !works.length) return;
  function play(w) {
    w.classList.remove("is-live");
    void w.offsetWidth;
    w.classList.add("is-live");
    w.querySelectorAll("animate, animateMotion, animateTransform").forEach((a) => {
      try { a.beginElementAt(parseFloat(a.dataset.delay || "0")); } catch (e) {}
    });
  }
  works.forEach((w) => $(".work-visual", w).addEventListener("click", () => play(w)));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      setTimeout(() => play(en.target), 650); // after the panel has opened
      io.unobserve(en.target);
    });
  }, { threshold: 0.45 });
  works.forEach((w) => io.observe(w));
})();

/* ---------- Copy email ---------- */
(function copyEmail() {
  const btn = $("#copy-email"), hint = $("#copy-hint");
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.email);
      hint.textContent = "Copied to clipboard";
    } catch (e) {
      window.location.href = `mailto:${btn.dataset.email}`;
      return;
    }
    btn.classList.add("is-done");
    setTimeout(() => { hint.textContent = "Click to copy"; btn.classList.remove("is-done"); }, 2000);
  });
})();

/* ---------- GitHub ---------- */
const GH = { headers: { Accept: "application/vnd.github+json" } };
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* Live numbers. The HTML carries today's values as a fallback, so the page
   is still correct when the API is unreachable or rate-limited. */
(async function loadStats() {
  const KEY = "zxan-gh-stats", DAY = 86400000;
  const dmdOf = (el) => /dmd/.test(el.dataset.stat);
  const apply = (c) => $$("[data-stat]").forEach((el) => {
    const n = dmdOf(el) ? c.dmd : c.prs;
    if (el.hasAttribute("data-count")) { el.dataset.count = n; el.dataset.suffix = ""; el.textContent = n.toLocaleString("en-IN"); }
    else el.textContent = dmdOf(el) ? `${n} merged` : `(${n} PRs)`;
  });
  let cached = null;
  try { cached = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (cached && Date.now() - cached.at < DAY) apply(cached);
  try {
    const count = async (q) => (await (await fetch(`https://api.github.com/search/issues?per_page=1&q=${encodeURIComponent(q)}`, { headers: GH.headers })).json()).total_count;
    const [dmd, prs] = await Promise.all([
      count(`author:${USER} is:pr is:merged repo:dlang/dmd`),
      count(`author:${USER} is:pr -user:${USER}`), // merged or open, in other people's projects
    ]);
    if (!Number.isFinite(dmd) || !Number.isFinite(prs)) return;
    const live = { dmd, prs, at: Date.now() };
    try { localStorage.setItem(KEY, JSON.stringify(live)); } catch (e) {}
    apply(live);
  } catch (e) { /* keep the fallback numbers */ }
})();

/* ---------- Recently pushed repos (hidden if GitHub is unreachable) ---------- */
// repos with no description on GitHub, in the site's own words
const ABOUT = {
  dawes: "Availability and churn of Tor onion services, measured",
  syscallguard: "Data-exfiltration firewall for Linux, enforced by a BPF LSM hook",
};
(async function loadRepos() {
  try {
    const res = await fetch(`https://api.github.com/users/${USER}/repos?sort=pushed&per_page=100`, { headers: GH.headers });
    if (!res.ok) return;
    const repos = (await res.json())
      .filter((r) => !r.fork && !r.archived && r.name !== `${USER}.github.io`)
      .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))
      .slice(0, 6);
    if (!repos.length) return;
    $("#repo-list").innerHTML = repos.map((r) => `
      <li><a href="${esc(r.html_url)}" rel="noopener" data-cursor="Open">${esc(r.name)}</a>
      <span>${esc(ABOUT[r.name] || r.description || r.language || "")}</span></li>`).join("");
    $("#github").hidden = false;
  } catch (e) { /* stay hidden */ }
})();
