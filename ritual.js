(() => {
  const P = document.createElement("div"); P.className = "portal";
  P.innerHTML = '<i class="p-l"></i><i class="p-r"></i><div class="p-eye"><span></span><img src="assets/favicon.png" alt="" /></div>';
  document.body.append(P);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const openP = () => { P.classList.add("open"); setTimeout(() => { P.style.visibility = "hidden"; }, 1400); };
  window.portalSwap = async (mid) => { P.style.visibility = "visible"; await wait(30); P.classList.remove("open"); await wait(1300); mid(); await wait(300); openP(); };
  setTimeout(openP, 1700);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PH = Array.from({ length: 10 }, (_, i) => `assets/thumbs/moment-${String(i + 1).padStart(2, "0")}.jpg`);
  const SPOTS = [[4,5],[70,4],[2,22],[76,22],[6,66],[72,66],[38,1],[38,80],[4,84],[72,84]];
  const FONT = { A:"010101111101101",B:"110101110101110",C:"011100100100011",D:"110101101101110",E:"111100110100111",F:"111100110100100",G:"011100101101011",H:"101101111101101",I:"111010010010111",J:"001001001101010",K:"101101110101101",L:"100100100100111",M:"101111111101101",N:"110101101101101",O:"010101101101010",P:"110101110100100",Q:"010101101111011",R:"110101110101101",S:"011100010001110",T:"111010010010010",U:"101101101101111",V:"101101101101010",W:"101101111111101",X:"101101010101101",Y:"101101010010010",Z:"111001010100111" };
  const TILES = [...PH, ...Array.from({ length: 5 }, (_, i) => `assets/thumbs/clin-oeil-0${i + 1}.jpg`)];
  const seen = (() => { try { return localStorage.getItem("ritual-seen") === "1"; } catch (e) { return false; } })();
  window.runRitual = (done) => {
    PH.forEach((s) => { new Image().src = s; });
    const o = document.createElement("div"); o.className = "ritual";
    o.innerHTML = `<canvas></canvas><div class="r-photos"></div><div class="r-count" aria-live="polite"></div><h2 class="r-title"><span></span><span></span></h2>${seen ? '<button class="r-skip" type="button">Passer</button>' : ""}`;
    document.body.append(o);
    const cv = o.querySelector("canvas"), cx = cv.getContext("2d"), box = o.querySelector(".r-photos"), num = o.querySelector(".r-count");
    const cols = ["#f2d28a", "#ffffff", "#8fb4f0", "#d9a066"];
    const sprites = cols.map((c) => { const s = document.createElement("canvas"); s.width = s.height = 48; const g = s.getContext("2d"), q = g.createRadialGradient(24, 24, 0, 24, 24, 24);
      q.addColorStop(0, c); q.addColorStop(0.18, c + "cc"); q.addColorStop(1, "#0000"); g.fillStyle = q; g.fillRect(0, 0, 48, 48); g.fillStyle = c; g.beginPath();
      g.moveTo(24, 0); g.quadraticCurveTo(26, 22, 48, 24); g.quadraticCurveTo(26, 26, 24, 48); g.quadraticCurveTo(22, 26, 0, 24); g.quadraticCurveTo(22, 22, 24, 0); g.fill(); return s; });
    const W = (cv.width = innerWidth), H = (cv.height = innerHeight);
    const ps = Array.from({ length: calm ? 0 : innerWidth < 700 ? 70 : 110 }, () => ({ x: Math.random() * W, y: Math.random() * H, v: 0.6 + Math.random() * 2, d: (Math.random() - 0.5) * 0.6, z: 5 + Math.random() * 16, s: sprites[(Math.random() * 4) | 0], t: Math.random() * 6, f: 0.06 + Math.random() * 0.1 }));
    let raf, stop = false;
    const draw = () => {
      cx.clearRect(0, 0, W, H);
      ps.forEach((p) => { p.y += p.v; p.x += p.d; p.t += p.f; if (p.y > H + 20) { p.y = -20; p.x = Math.random() * W; }
        const k = Math.max(0.08, Math.abs(Math.sin(p.t))); cx.globalAlpha = 0.25 + 0.75 * k; const z = p.z * (0.4 + 0.9 * k); cx.drawImage(p.s, p.x - z / 2, p.y - z / 2, z, z); });
      if (!stop) raf = requestAnimationFrame(draw);
    };
    if (!calm) draw();
    const show = (n, i) => {
      num.innerHTML = `<b>${n}</b>`;
      if (PH[i]) { const im = document.createElement("img"); im.src = PH[i]; im.alt = ""; const [x, y] = SPOTS[i];
        im.style.cssText = `left:${x}%;top:${y}%;--r:${(Math.random() * 18 - 9).toFixed(1)}deg`; box.append(im); }
    };
    const type = (el, txt, ms) => new Promise((ok) => { let k = 0; el.classList.add("on");
      const t = setInterval(() => { el.textContent = txt.slice(0, ++k); if (k >= txt.length) { clearInterval(t); el.classList.remove("on"); ok(); } }, ms); });
    const letters = async (host, lines) => {
      const n = Math.max(...lines.map((l) => l.length)); host.classList.add("r-lines");
      host.style.setProperty("--c", Math.max(6, Math.min(24, Math.floor((innerWidth - 40) / (n * 4.2)))) + "px");
      for (const line of lines) { const row = document.createElement("div"); row.className = "r-row"; host.append(row);
        for (const ch of line.toUpperCase()) { const L = document.createElement("div"); L.className = "r-let"; row.append(L); const g = FONT[ch]; if (!g) continue;
          [...g].forEach((bit, i) => { if (bit !== "1") return; const t = document.createElement("i"); t.style.gridArea = `${Math.floor(i / 3) + 1} / ${(i % 3) + 1}`;
            t.style.backgroundImage = `url(${TILES[(Math.random() * TILES.length) | 0]})`; t.style.backgroundPosition = `${(Math.random() * 100) | 0}% ${(Math.random() * 100) | 0}%`; L.append(t);
            setTimeout(() => t.classList.add("in"), (L.children.length - 1) * 30); });
          await new Promise((ok) => setTimeout(ok, 260)); } }
    };
    const finish = () => { if (stop) return; stop = true; cancelAnimationFrame(raf); try { localStorage.setItem("ritual-seen", "1"); } catch (e) {}
      window.portalSwap(() => { o.remove(); done(); }); };
    let n = 10; show(n, 0);
    const tick = setInterval(async () => {
      n--; show(n, 10 - n);
      if (n > 0) return;
      clearInterval(tick); await new Promise((r) => setTimeout(r, 900)); num.innerHTML = "";
      const [a, b] = o.querySelectorAll(".r-title span");
      const R = (window.TEXTES && TEXTES.rituel) || {}; const l2 = R.ligne2 || "ANNIVERSAIRE";
      const cut = innerWidth < 700 && l2.length > 9 ? Math.floor(l2.length / 3) : 0; box.style.opacity = 0.2;
      await letters(a, [R.ligne1 || "JOYEUX", ...(cut ? [l2.slice(0, cut), l2.slice(cut)] : [l2])]); await type(b, R.phrase || "mon bébé d'amour", 90);
      setTimeout(finish, 2600);
    }, 1000);
    const skip = o.querySelector(".r-skip"); if (skip) skip.onclick = () => { clearInterval(tick); finish(); };
  };
})();
