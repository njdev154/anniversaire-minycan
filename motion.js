(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calm) return; // aucune animation ajoutée si l'appareil demande de réduire les mouvements
  document.documentElement.classList.add("js-motion");
  const main = document.querySelector("main");
  if (!main) return;

  // 1. Titres mot par mot
  const split = (node, idx) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((t) => {
          if (!t) return;
          if (/^\s+$/.test(t)) return frag.append(" ");
          const w = document.createElement("span"); w.className = "w"; w.setAttribute("aria-hidden", "true");
          const i = document.createElement("span"); i.className = "wi"; i.style.setProperty("--i", idx.n++); i.textContent = t;
          w.append(i); frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== "BR") split(n, idx);
    });
  };
  const titles = [...main.querySelectorAll("h1, h2")];
  titles.forEach((h) => { h.setAttribute("aria-label", h.textContent.replace(/\s+/g, " ").trim()); split(h, { n: 0 }); });

  // 2. Observateur commun : titres + lignes de la lettre
  const lines = [...main.querySelectorAll(".letter-paper p")];
  lines.forEach((p, k) => p.style.transitionDelay = `${(k % 3) * 90}ms`);
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add(e.target.matches("h1, h2") ? "words-in" : "line-in");
    io.unobserve(e.target);
  }), { threshold: 0.35 });
  [...titles, ...lines].forEach((el) => io.observe(el));

  // 3. Bandeau défilant sous l'accueil
  const hero = document.getElementById("accueil");
  if (hero) {
    const unit = ["Minycan", "19 ans", "04.12.26", "Ma princesse", "Joyeux anniversaire"].map((t) => `<span>${t}</span><i>✦</i>`).join("");
    const m = document.createElement("div"); m.className = "marquee"; m.setAttribute("aria-hidden", "true");
    m.innerHTML = `<div class="marquee-track">${unit.repeat(4)}</div>`;
    hero.after(m);
  }

  // 4. Cœurs et étincelles dans les scènes sombres et pêche
  const colors = ["#8a5a3b", "#d0a56a", "#5b8bd6"];
  main.querySelectorAll(".night-surface, .peach-surface").forEach((s) => {
    const layer = document.createElement("div"); layer.className = "float-layer"; layer.setAttribute("aria-hidden", "true");
    for (let k = 0; k < 9; k++) {
      const b = document.createElement("span"); b.className = "float-bit"; b.textContent = k % 3 ? "♥" : "✦";
      b.style.cssText = `--x:${Math.random() * 96}%;--s:${0.7 + Math.random() * 1.1}rem;--c:${colors[k % 3]};--d:${11 + Math.random() * 10}s;--dl:${-Math.random() * 18}s;--dx:${(Math.random() - 0.5) * 80}px`;
      layer.append(b);
    }
    s.prepend(layer);
  });

  // 5. Qualités décalées
  main.querySelectorAll(".trait").forEach((t, k) => t.style.setProperty("--k", k));

  // 6. Parallaxe douce (propriété `translate`, sans toucher aux transform existants)
  const px = [...main.querySelectorAll(".hero-portrait, .portrait-frame, .childhood-first, .childhood-second, .finale-photo")];
  const speeds = px.map((_, k) => (k % 2 ? -0.05 : 0.07));
  let tick = false;
  const run = () => {
    const vh = innerHeight;
    px.forEach((el, k) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      el.style.translate = `0 ${((r.top + r.height / 2 - vh / 2) * speeds[k]).toFixed(1)}px`;
    });
    tick = false;
  };
  addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(run); } }, { passive: true });
  run();
})();

// Photos en fond + surnoms (hors réduction de mouvement : le fichier s'arrête plus haut dans ce cas)
(() => {
  const P = (n) => `assets/photos/moment-${n}.jpg`;
  const plan = { portrait: [["03", "2%", "55%", "8"]], "depuis-le-debut": [["05", "80%", "5%", "-7"]], souvenirs: [["09", "-3%", "40%", "-9"], ["01", "84%", "60%", "7"]],
    "petites-folies": [["07", "82%", "8%", "8"]], lettre: [["10", "-4%", "30%", "-8"], ["04", "86%", "65%", "6"]], voix: [["06", "4%", "58%", "-6"]], final: [["08", "-3%", "10%", "7"]] };
  const nicks = Object.assign({ accueil: "mon bébé d'amour", portrait: "ma princesse", "depuis-le-debut": "ma précieuse", souvenirs: "ma vie", "petites-folies": "mon gros bébé", lettre: "ma maman", voix: "mon bébé", final: "mon amour" }, (window.TEXTES && TEXTES.surnoms) || {});
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.querySelectorAll(".bg-photo,.nick").forEach((x) => x.classList.add("pop")); io.unobserve(e.target); } }), { threshold: 0.2 });
  document.querySelectorAll("main > section").forEach((s) => {
    (plan[s.id] || []).forEach(([n, x, y, r]) => { const im = document.createElement("img"); im.className = "bg-photo"; im.src = P(n); im.alt = ""; im.loading = "lazy";
      im.style.cssText = `left:${x};top:${y};--r:${r}deg`; s.append(im); });
    if (nicks[s.id]) { const t = document.createElement("span"); t.className = "nick"; t.textContent = nicks[s.id]; s.append(t); }
    io.observe(s);
  });
})();

// Fond vitrine (accueil + finale), logo et pouls du compte à rebours, halo du pointeur
(() => {
  const f = [...Array.from({ length: 10 }, (_, i) => `moment-${String(i + 1).padStart(2, "0")}`), ...Array.from({ length: 5 }, (_, i) => `clin-oeil-0${i + 1}`)];
  const mosaic = (sec, light) => {
    if (!sec) return; const m = document.createElement("div"); m.className = "mosaic" + (light ? " light" : ""); m.setAttribute("aria-hidden", "true");
    for (let c = 0; c < 4; c++) { const col = document.createElement("div"); col.className = "m-col"; col.style.setProperty("--t", `${55 + c * 14}s`);
      const set = Array.from({ length: 6 }, (_, k) => f[(c * 4 + k * 3) % f.length]); const html = set.map((n) => `<img src="assets/photos/${n}.jpg" alt="" loading="lazy" />`).join("");
      col.innerHTML = html + html; m.append(col); }
    sec.prepend(m);
  };
  mosaic(document.getElementById("accueil")); mosaic(document.getElementById("final"), true);
  const w = document.getElementById("waitingScreen");
  if (w) { const l = document.createElement("div"); l.className = "w-logo"; l.innerHTML = '<img src="assets/favicon.png" alt="" />'; w.prepend(l);
    const s = document.getElementById("seconds"); if (s) new MutationObserver(() => { s.classList.remove("tick"); void s.offsetWidth; s.classList.add("tick"); }).observe(s, { childList: true, characterData: true, subtree: true }); }
  if (matchMedia("(hover:hover)").matches) { const g = document.createElement("div"); g.className = "glow"; document.body.append(g);
    addEventListener("pointermove", (e) => { g.style.setProperty("--mx", e.clientX + "px"); g.style.setProperty("--my", e.clientY + "px"); }, { passive: true }); }
})();

// Cœur fait de photos : les photos viennent se placer une à une
(() => {
  const stage = document.getElementById("heartStage"); if (!stage) return;
  const cols = 15, rows = 14, f = [...Array.from({ length: 10 }, (_, i) => `moment-${String(i + 1).padStart(2, "0")}`), ...Array.from({ length: 5 }, (_, i) => `clin-oeil-0${i + 1}`)]; let k = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = ((c + 0.5) / cols) * 2.6 - 1.3, y = 1.25 - ((r + 0.5) / rows) * 2.5; if ((x * x + y * y - 1) ** 3 - x * x * y ** 3 > 0) continue;
    const im = document.createElement("img"); im.src = `assets/photos/${f[(k * 7) % f.length]}.jpg`; im.alt = ""; im.loading = "lazy"; k++;
    im.style.cssText = `left:${(c / cols) * 100}%;top:${(r / rows) * 100}%;width:${100 / cols}%;height:${100 / rows}%;--dx:${((Math.random() - 0.5) * 300) | 0}%;--dy:${((Math.random() - 0.5) * 300) | 0}%;--rr:${((Math.random() - 0.5) * 360) | 0}deg;--dl:${(Math.random() * 1.4).toFixed(2)}s`;
    stage.append(im); }
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { stage.classList.add("built"); setTimeout(() => stage.classList.add("beat"), 2800); o.disconnect(); } }, { threshold: 0.4 }).observe(stage);
})();
