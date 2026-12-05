const USER = "zxan";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
const lerp = (a, b, t) => a + (b - a) * t;

$("#year").textContent = new Date().getFullYear();

/* ---------- Pointer, shared by every effect ---------- */
const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2, moved: false };
window.addEventListener("pointermove", (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.moved = true; }, { passive: true });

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
  let w = 0;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  (async () => {
    await wait(3000);
    for (;;) {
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
    const end = +el.dataset.count, suffix = el.dataset.suffix || "", t0 = performance.now();
    const step = (now) => {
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

  // 3D stack state
  let srx = 58, srz = -38, gap = 44, hoverStack = false;
  stage.addEventListener("pointerenter", () => { hoverStack = true; });
  stage.addEventListener("pointerleave", () => { hoverStack = false; });

  // magnetic elements
  const magnets = finePointer && !reduceMotion ? $$(".magnetic") : [];
  const magState = magnets.map(() => ({ x: 0, y: 0 }));

  // tilt cards
  const tilt = visuals.map(() => ({ x: 0, y: 0, active: false }));
  if (finePointer && !reduceMotion) {
    visuals.forEach((v, k) => {
      v.addEventListener("pointerenter", () => { tilt[k].active = true; v.classList.add("is-tilting"); });
      v.addEventListener("pointerleave", () => { tilt[k].active = false; v.classList.remove("is-tilting"); v.style.setProperty("--tx", "0deg"); v.style.setProperty("--ty", "0deg"); });
    });
  }

  // mega letter centres
  let centres = [];
  const measure = () => {
    centres = megaChars.map((c) => {
      const r = c.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 + window.scrollY };
    });
  };
  window.addEventListener("resize", measure);
  setTimeout(measure, 1600);
  if (document.fonts) document.fonts.ready.then(() => setTimeout(measure, 200));

  let lastActive = -2;
  function frame() {
    const sy = window.scrollY, vh = window.innerHeight;
    const max = document.documentElement.scrollHeight - vh;

    // header + progress + active nav
    bar.classList.toggle("is-scrolled", sy > 10);
    progress.style.transform = `scaleX(${max > 0 ? sy / max : 0})`;
    let a = -1;
    navTargets.forEach((t, idx) => { if (t.getBoundingClientRect().top <= vh * 0.35) a = idx; });
    if (a !== lastActive) { navLinks.forEach((l, idx) => l.classList.toggle("is-active", idx === a)); lastActive = a; }

    if (!reduceMotion) {
      // hero parallax: text drifts up a little slower than the page
      const heroP = clamp(sy / vh, 0, 1);
      heroLeft.style.transform = `translate3d(0, ${heroP * -40}px, 0)`;
      heroLeft.style.opacity = String(1 - heroP * 0.5);

      // 3D stack follows the pointer, opens on hover and on scroll
      const sr = stage.getBoundingClientRect();
      let nx = clamp((pointer.x - (sr.left + sr.width / 2)) / (window.innerWidth / 2), -1, 1);
      let ny = clamp((pointer.y - (sr.top + sr.height / 2)) / (vh / 2), -1, 1);
      if (!finePointer) { const t = performance.now() / 1000; nx = Math.sin(t * 0.45) * 0.7; ny = Math.sin(t * 0.3) * 0.3; }
      srx = lerp(srx, 58 - ny * 14, 0.08);
      srz = lerp(srz, -38 + nx * 22 - heroP * 30, 0.08);
      gap = lerp(gap, (hoverStack ? 78 : 44) + heroP * 70, 0.08);
      stack.style.setProperty("--rx", `${srx.toFixed(2)}deg`);
      stack.style.setProperty("--rz", `${srz.toFixed(2)}deg`);
      stack.style.setProperty("--gap", `${gap.toFixed(1)}px`);

      // giant name reacts to the pointer (only while the hero is on screen)
      if (sy < vh && pointer.moved && finePointer && centres.length) {
        const R = Math.max(200, window.innerWidth * 0.16);
        let best = -1, bestD = Infinity;
        megaChars.forEach((c, k) => {
          const d = Math.hypot(pointer.x - centres[k].x, pointer.y + sy - centres[k].y);
          const t = Math.max(0, 1 - d / R);
          const e = t * t * (3 - 2 * t);
          c.style.setProperty("--w", String(Math.round(800 - e * 560)));
          c.style.setProperty("--s", `${Math.round(95 + e * 28)}%`);
          if (d < bestD) { bestD = d; best = k; }
        });
        megaChars.forEach((c, k) => c.classList.toggle("is-hot", k === best && bestD < R * 0.4));
      }

      // project panels: 3D tilt + glare, and the drawing floats on scroll
      visuals.forEach((v, k) => {
        const r = v.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        const centre = (r.top + r.height / 2 - vh / 2) / vh;
        v.style.setProperty("--py", `${(centre * -26).toFixed(1)}px`);
        if (tilt[k].active) {
          const px = (pointer.x - r.left) / r.width, py = (pointer.y - r.top) / r.height;
          tilt[k].x = lerp(tilt[k].x, (px - 0.5) * 14, 0.2);
          tilt[k].y = lerp(tilt[k].y, (0.5 - py) * 10, 0.2);
          v.style.setProperty("--tx", `${tilt[k].x.toFixed(2)}deg`);
          v.style.setProperty("--ty", `${tilt[k].y.toFixed(2)}deg`);
          v.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
          v.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
        }
      });

      // magnetic buttons
      magnets.forEach((m, k) => {
        const r = m.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const dx = pointer.x - cx, dy = pointer.y - cy;
        const reach = Math.max(r.width, r.height) * 0.9;
        const inside = Math.hypot(dx, dy) < reach;
        magState[k].x = lerp(magState[k].x, inside ? dx * 0.28 : 0, 0.18);
        magState[k].y = lerp(magState[k].y, inside ? dy * 0.28 : 0, 0.18);
        m.style.transform = `translate3d(${magState[k].x.toFixed(2)}px, ${magState[k].y.toFixed(2)}px, 0)`;
      });

      // cursor ring
      if (useCursor && pointer.moved) {
        if (dot.classList.contains("is-hidden")) { ring.classList.remove("is-hidden"); dot.classList.remove("is-hidden"); rx = pointer.x; ry = pointer.y; }
        rx = lerp(rx, pointer.x, 0.2); ry = lerp(ry, pointer.y, 0.2);
        ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
        dot.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;
      }
    }

    // experience progress line
    const er = expTrack.getBoundingClientRect();
    const fill = clamp((vh * 0.6 - er.top) / er.height, 0, 1);
    expFill.style.setProperty("--fill", fill.toFixed(3));
    const fillY = er.top + fill * er.height;
    expItems.forEach((li) => li.classList.toggle("is-passed", li.getBoundingClientRect().top + 30 <= fillY));

    requestAnimationFrame(frame);
  }
  measure();
  requestAnimationFrame(frame);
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

/* ---------- Recently pushed repos (hidden if GitHub is unreachable) ---------- */
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
(async function loadRepos() {
  try {
    const res = await fetch(`https://api.github.com/users/${USER}/repos?sort=pushed&per_page=100`, { headers: { Accept: "application/vnd.github+json" } });
    if (!res.ok) return;
    const repos = (await res.json())
      .filter((r) => !r.fork && !r.archived && r.name !== `${USER}.github.io`)
      .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))
      .slice(0, 6);
    if (!repos.length) return;
    $("#repo-list").innerHTML = repos.map((r) => `
      <li><a href="${esc(r.html_url)}" rel="noopener" data-cursor="Open">${esc(r.name)}</a>
      <span>${esc(r.description || r.language || "")}</span></li>`).join("");
    $("#github").hidden = false;
  } catch (e) { /* stay hidden */ }
})();
