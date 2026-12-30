/* =========================================================
   Visra Capital Group, interactions
   ========================================================= */
(function () {
  "use strict";

  /* ---------- never run inside another site's frame (frame-guard.js hides the page) ---------- */
  if (window.top !== window.self) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- text the script itself produces, per page language ---------- */
  const isArabic = (document.documentElement.lang || "").toLowerCase().startsWith("ar");
  const T = isArabic
    ? {
        openMenu: "فتح القائمة", closeMenu: "إغلاق القائمة",
        nameErr: "يرجى إدخال اسمكم الكامل.",
        emailEmpty: "يرجى إدخال بريدكم الإلكتروني.",
        emailBad: "يرجى إدخال بريد إلكتروني صحيح.",
        messageErr: "يرجى إخبارنا بالمزيد (10 أحرف على الأقل).",
        hub: "دبي",
        copied: "تم نسخ البريد الإلكتروني", linkCopied: "تم نسخ الرابط", copyFail: "تعذّر النسخ — يرجى النسخ يدويًا",
        localTime: "التوقيت المحلي الآن", timeLocale: "ar-u-nu-latn",
        subject: "استفسار خاص",
        fName: "الاسم", fCompany: "الشركة / المكتب العائلي", fEmail: "البريد الإلكتروني", fInterest: "مجال الاهتمام",
      }
    : {
        openMenu: "Open menu", closeMenu: "Close menu",
        nameErr: "Please enter your full name.",
        emailEmpty: "Please enter your email.",
        emailBad: "Please enter a valid email address.",
        messageErr: "Please tell us a little more (at least 10 characters).",
        hub: "DUBAI",
        copied: "Email address copied", linkCopied: "Link copied", copyFail: "Could not copy — please copy it by hand",
        localTime: "Local time now", timeLocale: "en-GB",
        subject: "Private enquiry",
        fName: "Name", fCompany: "Company / family office", fEmail: "Email", fInterest: "Area of interest",
      };

  /* ---------- current year ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- header: solid on scroll ---------- */
  const header = document.querySelector(".site-header");
  if (header) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- header: reading progress, current section, gliding highlight ---------- */
  const bar = document.querySelector(".scroll-progress span");
  const nav = document.querySelector(".nav");
  const glider = document.querySelector(".nav__glider");
  const navLinks = [...document.querySelectorAll('.nav__menu a[href^="#"]:not(.nav__cta)')];
  // every section is tracked, including the ones with no menu link of their own,
  // so the highlight clears there instead of staying on the previous link
  const spySections = [...document.querySelectorAll("main > section")];
  const linkFor = (id) => navLinks.find((a) => a.getAttribute("href") === `#${id}`) || null;
  let activeLink = null, hoverLink = null, currentId = "";

  const placeGlider = () => {
    if (!glider || !nav) return;
    const target = hoverLink || activeLink;
    if (!target || !target.offsetWidth) { glider.classList.remove("is-on"); return; }
    const n = nav.getBoundingClientRect(), r = target.getBoundingClientRect();
    glider.style.width = `${r.width}px`;
    glider.style.height = `${r.height}px`;
    glider.style.transform = `translate(${r.left - n.left}px, ${r.top - n.top}px)`;
    glider.classList.add("is-on");
  };

  const updateHeader = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    // current section = the last one whose top has passed 40% of the viewport
    const line = window.innerHeight * 0.4;
    let section = null;
    spySections.forEach((s) => { if (s.getBoundingClientRect().top <= line) section = s; });
    currentId = (section && section.id) || "";
    const current = currentId ? linkFor(currentId) : null;
    if (current !== activeLink) {
      if (activeLink) { activeLink.classList.remove("is-active"); activeLink.removeAttribute("aria-current"); }
      activeLink = current;
      if (activeLink) { activeLink.classList.add("is-active"); activeLink.setAttribute("aria-current", "location"); }
      placeGlider();
    }
  };
  updateHeader();
  window.addEventListener("scroll", () => requestAnimationFrame(updateHeader), { passive: true });
  window.addEventListener("resize", () => { updateHeader(); placeGlider(); });
  navLinks.forEach((a) => a.addEventListener("pointerenter", () => { hoverLink = a; placeGlider(); }));
  if (nav) nav.addEventListener("pointerleave", () => { hoverLink = null; placeGlider(); });
  // switching language keeps your place: open the other page at the same section
  document.querySelectorAll('a[hreflang][href$=".html"]').forEach((a) => {
    const base = a.getAttribute("href");
    // re-check the position at click time rather than trusting the last scroll update
    a.addEventListener("click", () => { updateHeader(); a.setAttribute("href", currentId ? `${base}#${currentId}` : base); });
  });

  // the links animate in on load; measure again once they've settled
  setTimeout(placeGlider, 1300);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeGlider);

  /* ---------- mobile nav ---------- */
  const toggle = document.querySelector(".nav__toggle");
  const menu = document.getElementById("nav-menu");
  if (toggle && menu) {
    const setMenu = (open) => {
      menu.classList.toggle("is-open", open);
      document.documentElement.classList.toggle("is-menu-open", open);   // the full-screen menu holds the page still behind it
      toggle.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? T.closeMenu : T.openMenu);
    };
    toggle.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
    // tapping anywhere outside the open menu closes it, as does growing to the desktop layout
    document.addEventListener("click", (e) => {
      if (menu.classList.contains("is-open") && !e.target.closest(".nav")) setMenu(false);
    });
    window.addEventListener("resize", () => { if (window.innerWidth > 900 && menu.classList.contains("is-open")) setMenu(false); });
  }

  /* ---------- scroll reveal ---------- */
  // NOTE: the hero is above the fold, it gets a pure-CSS entrance instead of
  // JS reveal, so it's never hidden on load (avoids the blank-hero flash).
  const revealTargets = [
    [".section-head", 0],
    [".contact__intro", 0], [".contact__formwrap", 1],
    [".footer__grid", 0], [".reach", 0], [".ornament", 0], [".faq__list", 1],
  ];
  const groups = [".tenet", ".service", ".focus-card", ".step"];

  const toReveal = new Set();
  revealTargets.forEach(([sel, d]) =>
    document.querySelectorAll(sel).forEach((el) => { el.dataset.delay = String(d); toReveal.add(el); })
  );
  groups.forEach((sel) =>
    document.querySelectorAll(sel).forEach((el, i) => { el.dataset.delay = String(i % 4); toReveal.add(el); })
  );
  toReveal.forEach((el) => el.classList.add("reveal"));

  // portfolio icons trace themselves in: normalise every stroke to length 1
  // (plain selector list, not :is(), older iOS Safari throws on it, which would stop the reveal below)
  document.querySelectorAll(".focus-card__ico path, .focus-card__ico rect, .focus-card__ico circle")
    .forEach((s) => s.setAttribute("pathLength", "1"));

  if (prefersReduced || !("IntersectionObserver" in window)) {
    toReveal.forEach((el) => el.classList.add("is-visible", "is-settled"));
  } else {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add("is-visible");
        // after the entrance, drop any stagger delay so hover responds instantly
        setTimeout(() => el.classList.add("is-settled"), 1700);
        obs.unobserve(el);
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -8% 0px" });
    toReveal.forEach((el) => io.observe(el));
  }

  /* ---------- pause always-on ornaments while their section is off screen ---------- */
  // the skyline's twinkling windows, the hero logo's gleam, the enquiry card's orbiting border
  if ("IntersectionObserver" in window) {
    const offWatch = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.target.classList.toggle("is-off", !e.isIntersecting));
    });
    document.querySelectorAll(".skyline, .hero, .contact").forEach((el) => offWatch.observe(el));
  }

  /* ---------- gold dividers that draw themselves between sections ---------- */
  if ("IntersectionObserver" in window) {
    const sepIO = new IntersectionObserver((entries, obs) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); obs.unobserve(e.target); } });
      // threshold 0 (not 1): a 1px line can anti-alias below full visibility on
      // hi-DPI screens, so "fully visible" may never fire, "any part visible" always does
    }, { threshold: 0, rootMargin: "0px 0px -18% 0px" });
    ["services", "intelligence", "portfolio", "process", "faq", "contact"].forEach((id) => {
      const sec = document.getElementById(id);
      if (!sec || !sec.parentNode) return;
      const sep = document.createElement("span");
      sep.className = "sep"; sep.setAttribute("aria-hidden", "true");
      sec.parentNode.insertBefore(sep, sec);
      if (prefersReduced) sep.classList.add("is-in"); else sepIO.observe(sep);
    });
  }

  /* ---------- hero: living constellation ---------- */
  // Gold points drift and link up when close; near the cursor they lean in.
  // Paused off-screen / in background tabs; one static frame for reduced motion.
  const net = document.querySelector(".hero__net");
  const hero = document.querySelector(".hero");
  if (net && hero && net.getContext) {
    const ctx = net.getContext("2d");
    const LINK = 130, PULL = 170;
    const mouse = { x: 0, y: 0, on: false };
    let w = 0, h = 0, pts = [], raf = 0, inView = true;

    const seed = () => {
      const r = net.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      net.width = Math.round(w * dpr); net.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(80, (w * h) / 15000));
      pts = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.12, vy: (Math.random() - 0.5) * 0.12,
        ox: 0, oy: 0, r: Math.random() * 1.2 + 0.6,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < -20) p.x = w + 20; else if (p.x > w + 20) p.x = -20;
        if (p.y < -20) p.y = h + 20; else if (p.y > h + 20) p.y = -20;
        // ease an offset toward the cursor rather than moving the point itself,
        // so the field bends around the pointer and relaxes back afterwards
        let tx = 0, ty = 0;
        if (mouse.on) {
          const dx = mouse.x - p.x, dy = mouse.y - p.y, d = Math.hypot(dx, dy);
          if (d < PULL) { const f = (1 - d / PULL) * 0.28; tx = dx * f; ty = dy * f; }
        }
        p.ox += (tx - p.ox) * 0.07; p.oy += (ty - p.oy) * 0.07;
      }
      ctx.lineWidth = 0.7;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], ax = a.x + a.ox, ay = a.y + a.oy;
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j], dx = ax - (b.x + b.ox), dy = ay - (b.y + b.oy);
          const d2 = dx * dx + dy * dy;
          if (d2 < LINK * LINK) {
            ctx.strokeStyle = `rgba(201, 162, 90, ${(1 - Math.sqrt(d2) / LINK) * 0.24})`;
            ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(b.x + b.ox, b.y + b.oy); ctx.stroke();
          }
        }
        if (mouse.on) {
          const d = Math.hypot(mouse.x - ax, mouse.y - ay);
          if (d < PULL) {
            ctx.strokeStyle = `rgba(232, 206, 143, ${(1 - d / PULL) * 0.3})`;
            ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
          }
        }
      }
      ctx.fillStyle = "rgba(232, 206, 143, 0.8)";
      for (const p of pts) { ctx.beginPath(); ctx.arc(p.x + p.ox, p.y + p.oy, p.r, 0, Math.PI * 2); ctx.fill(); }
    };

    const loop = () => { draw(); raf = requestAnimationFrame(loop); };
    const start = () => { if (!raf && inView && !document.hidden) raf = requestAnimationFrame(loop); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };

    seed();
    if (prefersReduced) {
      draw();
    } else {
      new IntersectionObserver(([e]) => { inView = e.isIntersecting; inView ? start() : stop(); }).observe(hero);
      document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
      hero.addEventListener("pointermove", (e) => {
        const r = net.getBoundingClientRect();
        mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.on = true;   // a finger bends the field too
      });
      hero.addEventListener("pointerleave", () => (mouse.on = false));
      // a touch has no "leave": release the field when the finger lifts or the page starts scrolling
      ["pointerup", "pointercancel"].forEach((ev) => hero.addEventListener(ev, (e) => { if (e.pointerType !== "mouse") mouse.on = false; }));
      start();
    }
    let lastW = w;
    if ("ResizeObserver" in window) new ResizeObserver(() => {
      // re-seed on width changes only (mobile URL-bar height jitter shouldn't reshuffle)
      const nw = net.getBoundingClientRect().width;
      if (Math.abs(nw - lastW) > 1) { lastW = nw; seed(); if (prefersReduced) draw(); }
    }).observe(net);
  }

  /* ---------- cursor spotlight on cards ---------- */
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".spot").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
      el.addEventListener("pointerleave", () => {
        el.style.removeProperty("--mx");
        el.style.removeProperty("--my");
      });
    });
  }

  /* ---------- intelligence: decorative market chart (for looks only) ----------
     Rising 3D gold towers linked by a glowing line, no numbers or axes -
     a markets motif, not real data. Paused off-screen / hidden; static if reduced. */
  const chart = document.querySelector(".market .chart");
  if (chart && chart.getContext && chart.parentElement) {
    const xc = chart.getContext("2d");
    const xhost = chart.parentElement;
    let cw = 0, ch = 0, xraf = 0, xIn = false, lastAdd = 0, growStart = 0;
    const N = 16;
    let data = [], wig = 0;
    // each tower carries only its own wiggle; the climb comes from its position,
    // so the row always rises left → right with natural ups and downs
    const step = () => { wig = wig * 0.35 + (Math.random() - 0.5) * 0.2; return wig; };
    const seed = () => { data = []; wig = 0; for (let i = 0; i <= N; i++) data.push(step()); };
    const xsize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = xhost.getBoundingClientRect(); cw = r.width; ch = r.height;
      chart.width = Math.round(cw * dpr); chart.height = Math.round(ch * dpr);
      xc.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const quad = (pts, fill) => {
      xc.fillStyle = fill; xc.beginPath(); xc.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) xc.lineTo(pts[i], pts[i + 1]);
      xc.closePath(); xc.fill();
    };
    const ease = (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
    const draw = (slide) => {
      xc.clearRect(0, 0, cw, ch);
      const now = performance.now();
      const gap = cw / N, bw = gap * 0.56;
      const dz = Math.max(10, Math.min(gap * 0.38, ch * 0.07));
      const dzx = dz, dzy = -dz * 0.9;              // depth toward the upper-right
      const floorY = ch * 0.8, topY = ch * 0.12, span = floorY - topY;
      // floor plane + a faint back grid
      quad([0, floorY, cw, floorY, cw + dzx, floorY + dzy, dzx, floorY + dzy], "rgba(201, 162, 90, 0.06)");
      xc.strokeStyle = "rgba(232, 206, 143, 0.05)"; xc.lineWidth = 1;
      for (let g = 1; g <= 4; g++) { const y = floorY - (span * g) / 4 + dzy; xc.beginPath(); xc.moveTo(dzx, y); xc.lineTo(cw + dzx, y); xc.stroke(); }
      // a light band sweeps across the towers every few seconds
      const sweepX = prefersReduced ? -9999 : ((now / 1000) % 5.5) / 5.5 * (cw + gap * 6) - gap * 3;
      const towers = [];
      let k = 0;
      for (let i = 0; i <= N; i++) {
        if (data[i] == null) continue;
        const x = (i + 0.5) * gap - slide * gap;
        if (x < -gap || x > cw + gap) continue;
        // first time in view, the towers rise out of the floor one after another
        const g = prefersReduced ? 1 : (growStart ? ease((now - growStart - k * 60) / 1100) : 0);
        k++;
        const h = Math.max(0.08, Math.min(0.96, 0.18 + 0.66 * (x / cw) + data[i])) * g;
        towers.push({ x, yt: floorY - h * span, h: h * span });
      }
      // soft reflections on the floor, drawn first so they sit beneath (one shared gradient)
      const rMax = (ch - floorY) * 0.7;
      const rg = xc.createLinearGradient(0, floorY, 0, floorY + rMax);
      rg.addColorStop(0, "rgba(201, 162, 90, 0.2)"); rg.addColorStop(1, "rgba(201, 162, 90, 0)");
      xc.fillStyle = rg;
      towers.forEach(({ x, h }) => { const rh = Math.min(h * 0.7, rMax); if (rh >= 1) xc.fillRect(x - bw / 2, floorY, bw, rh); });
      const tops = [];
      towers.forEach(({ x, yt }) => {
        const l = x - bw / 2, r = x + bw / 2;
        if (floorY - yt < 0.5) return;
        const fg = xc.createLinearGradient(0, yt, 0, floorY);
        fg.addColorStop(0, "rgba(236, 210, 146, 0.9)"); fg.addColorStop(1, "rgba(150, 110, 48, 0.28)");
        quad([r, yt, r, floorY, r + dzx, floorY + dzy, r + dzx, yt + dzy], "rgba(104, 78, 34, 0.72)");   // side
        quad([l, yt, r, yt, r + dzx, yt + dzy, l + dzx, yt + dzy], "rgba(250, 238, 200, 0.92)");      // top
        quad([l, yt, r, yt, r, floorY, l, floorY], fg);                                               // front
        // the sweeping light passing over the front face
        const s = 1 - Math.abs(x - sweepX) / (gap * 1.8);
        if (s > 0) quad([l, yt, r, yt, r, floorY, l, floorY], `rgba(255, 248, 225, ${(s * 0.32).toFixed(3)})`);
        // bright rim where the light catches the top edges
        xc.strokeStyle = "rgba(255, 246, 220, 0.85)"; xc.lineWidth = 1.2;
        xc.beginPath(); xc.moveTo(l, yt); xc.lineTo(r, yt); xc.lineTo(r + dzx, yt + dzy); xc.stroke();
        tops.push({ x: x + dzx / 2, y: yt + dzy / 2 });
      });
      if (tops.length < 2) return;
      // glowing line linking the tower tops: a wide soft stroke under a thin bright one
      // (same look as a blur glow, at a fraction of the cost)
      xc.lineJoin = "round"; xc.lineCap = "round";
      xc.beginPath(); tops.forEach((p, n) => (n ? xc.lineTo(p.x, p.y) : xc.moveTo(p.x, p.y)));
      xc.strokeStyle = "rgba(243, 226, 176, 0.18)"; xc.lineWidth = 9; xc.stroke();
      xc.strokeStyle = "rgba(248, 236, 200, 0.92)"; xc.lineWidth = 2.5; xc.stroke();
      // pulsing beacon on the newest tower
      const last = tops[tops.length - 1];
      const pulse = prefersReduced ? 1 : 0.6 + 0.4 * Math.sin(now * 0.004);
      const gd = xc.createRadialGradient(last.x, last.y, 0, last.x, last.y, 18 * pulse + 6);
      gd.addColorStop(0, "rgba(243, 226, 176, 0.95)"); gd.addColorStop(1, "rgba(243, 226, 176, 0)");
      xc.fillStyle = gd; xc.beginPath(); xc.arc(last.x, last.y, 18 * pulse + 6, 0, Math.PI * 2); xc.fill();
      xc.fillStyle = "#fbf1d0"; xc.beginPath(); xc.arc(last.x, last.y, 3.2, 0, Math.PI * 2); xc.fill();
    };
    let lastDraw = 0;
    const frame = (now) => {
      if (!lastAdd) lastAdd = now;
      if (now - lastAdd > 1400) { data.push(step()); data.shift(); lastAdd = now; }
      // ~30 frames a second is plenty for this slow drift and halves the work
      if (now - lastDraw > 32) { draw(Math.min(1, (now - lastAdd) / 1400)); lastDraw = now; }
      xraf = requestAnimationFrame(frame);
    };
    const xrun = () => { if (!xraf && xIn && !document.hidden) xraf = requestAnimationFrame(frame); };
    const xhalt = () => { cancelAnimationFrame(xraf); xraf = 0; };
    seed(); xsize();
    if (prefersReduced) { draw(0); }
    else {
      new IntersectionObserver(([e]) => { xIn = e.isIntersecting; if (xIn && !growStart) growStart = performance.now(); xIn ? xrun() : xhalt(); }, { threshold: 0.25 }).observe(xhost);
      document.addEventListener("visibilitychange", () => (document.hidden ? xhalt() : xrun()));
    }
    if ("ResizeObserver" in window) new ResizeObserver(() => { xsize(); if (prefersReduced || !xraf) draw(0); }).observe(xhost);
  }

  /* ---------- intelligence pipeline ---------- */
  const pipe = document.querySelector(".pipeline");
  const rail = pipe && pipe.querySelector(".pipeline__rail");
  const fill = pipe && pipe.querySelector(".pipeline__fill");
  const stages = pipe ? [...pipe.querySelectorAll(".stage")] : [];
  const wave = pipe && pipe.querySelector(".pipeline__wave");
  let pipeGeo = null;

  if (wave) {
    // periodic over 1200 units so a -1200 translate loops seamlessly
    const params = [[34, 2, 0.4, 14, 5, 1.9], [26, 3, 2.2, 18, 4, 0.3], [40, 1, 4.1, 10, 7, 2.8]];
    wave.querySelectorAll("path").forEach((path, i) => {
      const [a1, k1, p1, a2, k2, p2] = params[i];
      let d = "";
      for (let x = 0; x <= 2400; x += 10) {
        const t = (x / 1200) * Math.PI * 2;
        const y = 120 + a1 * Math.sin(k1 * t + p1) + a2 * Math.sin(k2 * t + p2);
        d += `${x ? "L" : "M"}${x} ${y.toFixed(1)}`;
      }
      path.setAttribute("d", d);
    });
  }

  // offsetLeft/Top ignore transforms, so the unlit cards' translate doesn't skew the rail
  const measurePipe = () => {
    if (!pipe || stages.length < 2) return;
    const centre = (s) => {
      const n = s.querySelector(".stage__node");
      return [s.offsetLeft + n.offsetLeft + n.offsetWidth / 2, s.offsetTop + n.offsetTop + n.offsetHeight / 2];
    };
    const pts = stages.map(centre);
    const [x0, y0] = pts[0], [x1, y1] = pts[pts.length - 1];
    const vertical = Math.abs(y1 - y0) > Math.abs(x1 - x0);
    // right-to-left pages run the row from right to left: measure by distance, fill from the right
    const rtl = !vertical && x1 < x0;
    pipe.classList.toggle("is-vertical", vertical);
    pipe.classList.toggle("is-rtl", rtl);
    const len = vertical ? y1 - y0 : Math.abs(x1 - x0);
    Object.assign(rail.style, vertical
      ? { left: `${x0 - 0.5}px`, top: `${y0}px`, width: "1px", height: `${len}px` }
      : { left: `${Math.min(x0, x1)}px`, top: `${y0 - 0.5}px`, width: `${len}px`, height: "1px" });
    if (wave && !vertical) wave.style.top = `${y0 - 95}px`;
    pipeGeo = { vertical, len, start: vertical ? y0 : x0, at: pts.map(([x, y]) => (vertical ? y - y0 : Math.abs(x - x0))) };
  };

  const updatePipe = () => {
    if (!pipeGeo || prefersReduced) return;
    const vh = window.innerHeight;
    const top = pipe.getBoundingClientRect().top;
    // horizontal: sweep across while the row rises from 82% to 37% of the viewport;
    // vertical: the fill follows a reading line at 62% of the viewport
    const p = pipeGeo.vertical
      ? (vh * 0.62 - (top + pipeGeo.start)) / pipeGeo.len
      : (vh * 0.82 - top) / (vh * 0.45);
    const k = Math.max(0, Math.min(1, p));
    fill.style.transform = pipeGeo.vertical ? `scaleY(${k})` : `scaleX(${k})`;
    stages.forEach((s, i) => s.classList.toggle("is-lit", k * pipeGeo.len >= pipeGeo.at[i] - 1));
  };

  if (pipe) {
    measurePipe();
    if (prefersReduced) {
      fill.style.transform = "none";
      stages.forEach((s) => s.classList.add("is-lit"));
    } else {
      pipe.classList.add("is-live");
      updatePipe();
    }
  }

  /* ---------- manifesto: slow gold-on-black liquid wash ---------- */
  // A few soft gold currents drift on slow sine paths and add together over black,
  // reading as a gentle flowing liquid behind the text. Paused off-screen / hidden.
  const liquid = document.querySelector(".manifesto .liquid");
  if (liquid && liquid.getContext && liquid.parentElement) {
    const lctx = liquid.getContext("2d");
    const lhost = liquid.parentElement;
    let lw = 0, lh = 0, lraf = 0, lIn = false;
    const blobs = [
      { ax: 0.30, ay: 0.20, sx: 0.11, sy: 0.08, px: 0.0, py: 1.1, r: 0.62, a: 0.14 },
      { ax: 0.26, ay: 0.24, sx: 0.08, sy: 0.13, px: 2.1, py: 3.4, r: 0.52, a: 0.11 },
      { ax: 0.34, ay: 0.16, sx: 0.14, sy: 0.07, px: 4.2, py: 0.6, r: 0.46, a: 0.10 },
      { ax: 0.20, ay: 0.26, sx: 0.06, sy: 0.11, px: 1.3, py: 5.0, r: 0.58, a: 0.09 },
    ];
    const lsize = () => {
      // soft gradients only: half resolution is visually identical and paints a quarter of the pixels
      const dpr = 0.5;
      const r = lhost.getBoundingClientRect();
      lw = r.width; lh = r.height;
      liquid.width = Math.round(lw * dpr); liquid.height = Math.round(lh * dpr);
      lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const ldraw = (t) => {
      lctx.clearRect(0, 0, lw, lh);
      lctx.globalCompositeOperation = "lighter";
      const base = Math.max(lw, lh);
      for (const b of blobs) {
        const x = lw * (0.5 + b.ax * Math.sin(t * b.sx + b.px));
        const y = lh * (0.5 + b.ay * Math.sin(t * b.sy + b.py));
        const R = base * b.r;
        const g = lctx.createRadialGradient(x, y, 0, x, y, R);
        g.addColorStop(0, `rgba(201, 162, 90, ${b.a})`);
        g.addColorStop(0.5, `rgba(166, 124, 56, ${(b.a * 0.4).toFixed(3)})`);
        g.addColorStop(1, "rgba(201, 162, 90, 0)");
        lctx.fillStyle = g;
        lctx.fillRect(0, 0, lw, lh);
      }
      lctx.globalCompositeOperation = "source-over";
    };
    let lLast = 0;
    // the drift is very slow, so ~30 frames a second looks the same and halves the work
    const lframe = (now) => { if (now - lLast > 32) { ldraw(now * 0.001); lLast = now; } lraf = requestAnimationFrame(lframe); };
    const lrun = () => { if (!lraf && lIn && !document.hidden) lraf = requestAnimationFrame(lframe); };
    const lhalt = () => { cancelAnimationFrame(lraf); lraf = 0; };
    lsize();
    if (prefersReduced) {
      ldraw(2.0);
    } else {
      new IntersectionObserver(([e]) => { lIn = e.isIntersecting; lIn ? lrun() : lhalt(); }, { threshold: 0 }).observe(lhost);
      document.addEventListener("visibilitychange", () => (document.hidden ? lhalt() : lrun()));
    }
    if ("ResizeObserver" in window) new ResizeObserver(() => { lsize(); if (prefersReduced || !lraf) ldraw(2.0); }).observe(lhost);
  }

  /* ---------- manifesto: words brighten as you scroll ---------- */
  const manifesto = document.querySelector(".manifesto__text");
  let words = [];
  if (manifesto) {
    [...manifesto.childNodes].forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        // split on ordinary whitespace only, so &nbsp; keeps "care -" together
        node.textContent.split(/([ \t\r\n]+)/).forEach((tok) => {
          if (!tok) return;
          if (/^[ \t\r\n]+$/.test(tok)) { frag.append(tok); return; }
          const s = document.createElement("span"); s.className = "w"; s.textContent = tok; frag.append(s);
        });
        node.replaceWith(frag);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        node.classList.add("w");
      }
    });
    words = [...manifesto.querySelectorAll(".w")];
    if (prefersReduced) words.forEach((el) => el.classList.add("is-lit"));
  }
  const updateManifesto = () => {
    if (!words.length || prefersReduced) return;
    const r = manifesto.getBoundingClientRect(), vh = window.innerHeight;
    const p = (vh * 0.85 - r.top) / (r.height + vh * 0.3);
    const lit = Math.round(Math.max(0, Math.min(1, p)) * words.length * 1.1);
    words.forEach((el, i) => el.classList.toggle("is-lit", i < lit));
  };

  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const clamp = (v, lo = -1, hi = 1) => Math.max(lo, Math.min(hi, v));

  /* ---------- hero medallion: 3D lean + layered parallax + gleam ---------- */
  const medal = document.querySelector(".medallion");
  if (medal && hero && !prefersReduced) {
    let turning = false;
    const turn = () => {
      turning = false;
      const gone = window.scrollY / Math.max(1, hero.offsetHeight);
      if (gone <= 1.1) medal.style.setProperty("--turn", `${(gone * 70).toFixed(2)}deg`);
    };
    window.addEventListener("scroll", () => { if (!turning) { turning = true; requestAnimationFrame(turn); } }, { passive: true });
  }


  if (medal && hero && finePointer && !prefersReduced) {
    const layers = [...medal.querySelectorAll("[data-depth]")].map((el) => [el, +el.dataset.depth]);
    const shine = medal.querySelector(".medallion__shine");
    let tx = 0, ty = 0, cx = 0, cy = 0, mraf = 0;
    const tick = () => {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      medal.style.transform = `rotateX(${(-cy * 6).toFixed(2)}deg) rotateY(${(cx * 6).toFixed(2)}deg)`;
      layers.forEach(([el, d]) => { el.style.translate = `${(cx * d * 16).toFixed(1)}px ${(cy * d * 16).toFixed(1)}px`; });
      if (shine) shine.style.setProperty("--sx", cx.toFixed(3));
      mraf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.001 ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => { if (!mraf) mraf = requestAnimationFrame(tick); };
    hero.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = medal.getBoundingClientRect();
      tx = clamp((e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2));
      ty = clamp((e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2));
      medal.classList.add("is-tracking");
      kick();
    });
    hero.addEventListener("pointerleave", () => { tx = ty = 0; medal.classList.remove("is-tracking"); kick(); });
  }

  /* ---------- cards: 3D tilt with inner parallax ---------- */
  // The card presses away under the cursor; the numeral / icon drift at a different
  // rate than the text, which reads as depth. Pointer devices only.
  if (finePointer && !prefersReduced) {
    document.querySelectorAll(".service, .focus-card, .stage__card, .tenet, .step").forEach((card) => {
      const big = card.classList.contains("service");
      // tenets and steps are open text, not solid cards, tilt them more gently
      const soft = card.classList.contains("tenet") || card.classList.contains("step");
      const max = big ? 1.6 : soft ? 1 : 2.2, lift = big ? -4 : soft ? -2 : -3;   // a gentle lean, not a tilt
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const px = clamp(((e.clientX - r.left) / r.width) * 2 - 1);
        const py = clamp(((e.clientY - r.top) / r.height) * 2 - 1);
        const m = max * Math.min(1, 600 / r.width);   // wide, stacked cards tilt less
        card.classList.add("is-tilting");
        card.style.transform = `perspective(1100px) rotateX(${(-py * m).toFixed(2)}deg) rotateY(${(px * m).toFixed(2)}deg) translateY(${lift}px)`;
        card.style.setProperty("--px", px.toFixed(3));
        card.style.setProperty("--py", py.toFixed(3));
      });
      card.addEventListener("pointerleave", () => {
        card.classList.remove("is-tilting");
        card.style.transform = "";
        card.style.removeProperty("--px");
        card.style.removeProperty("--py");
      });
    });
  }

  /* ---------- global reach: 3D dotted globe ---------- */
  // Rebuilt from the flat map's own dot rows, so the SVG stays the no-JS fallback.
  const reach = document.querySelector(".reach");
  const globe = reach && reach.querySelector(".reach__globe");
  const landPath = reach && reach.querySelector(".reach__land");
  if (globe && landPath && globe.getContext) {
    const g = globe.getContext("2d");
    const RAD = Math.PI / 180;

    // land mask: 160 × 60 cells of 2.25°, rows from 78°N
    const land = new Set();
    for (const [, x, y, len] of landPath.getAttribute("d").matchAll(/M([\d.]+) ([\d.]+)h([\d.]+)/g)) {
      const i0 = +x - 0.5, j = +y - 0.5, n = Math.round(+len - 0.5);
      for (let i = i0; i <= i0 + n; i++) land.add(j * 160 + i);
    }
    const isLand = (lat, lon) => {
      const j = Math.round((78 - lat) / 2.25), i = Math.floor((lon + 180) / 2.25);
      return j >= 0 && j < 60 && land.has(j * 160 + (((i % 160) + 160) % 160));
    };
    const vec = (lat, lon) => {
      const p = lat * RAD, l = lon * RAD;
      return [Math.cos(p) * Math.sin(l), Math.sin(p), Math.cos(p) * Math.cos(l)];
    };

    // evenly spaced points (Fibonacci sphere), kept where there's land
    const pts = [];
    const N = 12000, golden = Math.PI * (3 - Math.sqrt(5));
    for (let k = 0; k < N; k++) {
      const lat = Math.asin(1 - (2 * k + 1) / N) / RAD;
      const lon = (((k * golden) / RAD) % 360) - 180;
      if (isLand(lat, lon)) pts.push(...vec(lat, lon));
    }
    const dots = new Float32Array(pts);

    // arcs from Dubai, lifted off the surface in proportion to their length
    const HUB = [25.2, 55.3];
    const DEST = [[51.5, -0.1], [40.7, -74], [22.3, 114.2], [1.3, 103.8], [-26.2, 28], [-33.9, 151.2], [-23.5, -46.6]];
    const hubV = vec(...HUB);
    const arcs = DEST.map(([la, lo]) => {
      const b = vec(la, lo);
      const w = Math.acos(clamp(hubV[0] * b[0] + hubV[1] * b[1] + hubV[2] * b[2]));
      const path = [];
      for (let s = 0; s <= 60; s++) {
        const t = s / 60, k0 = Math.sin((1 - t) * w) / Math.sin(w), k1 = Math.sin(t * w) / Math.sin(w);
        const alt = 1 + 0.085 * w * Math.sin(Math.PI * t);
        path.push([(k0 * hubV[0] + k1 * b[0]) * alt, (k0 * hubV[1] + k1 * b[1]) * alt, (k0 * hubV[2] + k1 * b[2]) * alt]);
      }
      return { end: b, path };
    });

    let S = 0, R = 0, dpr = 1;
    let lon0 = HUB[1], lat0 = 22;
    let offLon = 0, offLat = 0, vel = 0, dragging = false, lastX = 0, lastY = 0, idleSince = 0;
    let t0 = performance.now(), arcsFrom = null, graf = 0, gInView = false;

    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      S = globe.getBoundingClientRect().width;
      globe.width = Math.round(S * dpr); globe.height = Math.round(S * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      R = S * 0.38;
    };

    // rotate so (lat0, lon0) faces the viewer; returns [x, y, z] with z toward us
    const view = (v) => {
      const cl = Math.cos(lon0 * RAD), sl = Math.sin(lon0 * RAD);
      const ct = Math.cos(lat0 * RAD), st = Math.sin(lat0 * RAD);
      const x = v[0] * cl - v[2] * sl, z1 = v[0] * sl + v[2] * cl;
      return [x, v[1] * ct - z1 * st, v[1] * st + z1 * ct];
    };

    const draw = (now) => {
      const c = S / 2;
      g.clearRect(0, 0, S, S);

      // atmosphere + body
      const halo = g.createRadialGradient(c, c, R * 0.92, c, c, R * 1.28);
      halo.addColorStop(0, "rgba(201, 162, 90, 0.16)"); halo.addColorStop(1, "rgba(201, 162, 90, 0)");
      g.fillStyle = halo; g.beginPath(); g.arc(c, c, R * 1.28, 0, Math.PI * 2); g.fill();
      const body = g.createRadialGradient(c - R * 0.35, c - R * 0.4, R * 0.1, c, c, R);
      body.addColorStop(0, "rgba(201, 162, 90, 0.10)"); body.addColorStop(1, "rgba(9, 9, 11, 0.9)");
      g.fillStyle = body; g.beginPath(); g.arc(c, c, R, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "rgba(232, 206, 143, 0.22)"; g.lineWidth = 1; g.stroke();

      // land dots, bucketed by depth so we set fillStyle only a few times
      // (same maths as view(), inlined, this runs for ~3,000 points a frame)
      const buckets = [[], [], [], [], [], []];
      const cl = Math.cos(lon0 * RAD), sl = Math.sin(lon0 * RAD);
      const ct = Math.cos(lat0 * RAD), st = Math.sin(lat0 * RAD);
      for (let i = 0; i < dots.length; i += 3) {
        const vx = dots[i], vy = dots[i + 1], vz = dots[i + 2];
        const x = vx * cl - vz * sl, z1 = vx * sl + vz * cl;
        const y = vy * ct - z1 * st, z = vy * st + z1 * ct;
        buckets[z < 0 ? 0 : 1 + Math.min(4, Math.floor(z * 5))].push(c + x * R, c - y * R, z);
      }
      buckets.forEach((b, bi) => {
        g.fillStyle = bi === 0 ? "rgba(232, 206, 143, 0.05)" : `rgba(232, 206, 143, ${0.16 + bi * 0.12})`;
        for (let i = 0; i < b.length; i += 3) {
          const s = bi === 0 ? 1 : 1 + b[i + 2] * 1.3;
          g.fillRect(b[i] - s / 2, b[i + 1] - s / 2, s, s);
        }
      });

      // arcs: drawn in on first view, then a bright pulse travels each one
      const secs = (now - t0) / 1000;
      const since = arcsFrom === null ? -1 : (now - arcsFrom) / 1000;
      g.lineCap = "round";
      arcs.forEach((a, ai) => {
        const prog = prefersReduced ? 1 : clamp((since - 0.2 - ai * 0.15) / 1.5, 0, 1);
        if (prog <= 0) return;
        const eased = 1 - Math.pow(1 - prog, 3);
        const last = Math.round(eased * (a.path.length - 1));
        const P = a.path.map(view);
        const seen = (p) => p[2] > 0 || p[0] * p[0] + p[1] * p[1] > 1;
        // two passes: the stretch in front of the globe bright, the part curving
        // round the back (still outside the silhouette) faint
        g.lineWidth = 1.2;
        [[true, "rgba(232, 206, 143, 0.75)"], [false, "rgba(232, 206, 143, 0.2)"]].forEach(([front, col]) => {
          g.strokeStyle = col; g.beginPath();
          let pen = false;
          for (let s = 0; s <= last; s++) {
            const p = P[s];
            if (!seen(p) || (p[2] > 0) !== front) {
              // keep the join seamless where the arc crosses the limb
              if (pen && seen(p)) g.lineTo(c + p[0] * R, c - p[1] * R);
              pen = false; continue;
            }
            const X = c + p[0] * R, Y = c - p[1] * R;
            pen ? g.lineTo(X, Y) : g.moveTo(X, Y); pen = true;
          }
          g.stroke();
        });
        if (prog >= 1 && !prefersReduced) {
          const h = Math.floor((((secs * 0.35 + ai * 0.37) % 1)) * (P.length - 1));
          const p = P[h];
          if (seen(p)) {
            g.fillStyle = "rgba(255, 245, 220, 0.95)";
            g.beginPath(); g.arc(c + p[0] * R, c - p[1] * R, 1.8, 0, Math.PI * 2); g.fill();
          }
        }
        if (prog >= 1) {
          const e = view(a.end);
          if (e[2] > 0) {
            g.fillStyle = "rgba(232, 206, 143, 0.95)";
            g.beginPath(); g.arc(c + e[0] * R, c - e[1] * R, 2.2, 0, Math.PI * 2); g.fill();
          }
        }
      });

      // Dubai: glow, pulse ring, label
      const hp = view(hubV);
      if (hp[2] > 0) {
        const X = c + hp[0] * R, Y = c - hp[1] * R;
        const glow = g.createRadialGradient(X, Y, 0, X, Y, 16);
        glow.addColorStop(0, "rgba(232, 206, 143, 0.55)"); glow.addColorStop(1, "rgba(232, 206, 143, 0)");
        g.fillStyle = glow; g.beginPath(); g.arc(X, Y, 16, 0, Math.PI * 2); g.fill();
        if (!prefersReduced) {
          const ph = (secs % 2.6) / 2.6;
          g.strokeStyle = `rgba(232, 206, 143, ${0.6 * (1 - ph)})`; g.lineWidth = 1;
          g.beginPath(); g.arc(X, Y, 3 + ph * 16, 0, Math.PI * 2); g.stroke();
        }
        g.fillStyle = "#f3e2b0"; g.beginPath(); g.arc(X, Y, 3, 0, Math.PI * 2); g.fill();
        g.font = isArabic ? '600 13px "IBM Plex Sans Arabic", "Segoe UI", sans-serif' : "600 10px Inter, system-ui, sans-serif";
        if ("letterSpacing" in g) g.letterSpacing = isArabic ? "0px" : "2px";
        g.textAlign = "left";   // the canvas inherits the page direction; keep the label to the hub's right
        g.fillStyle = "rgba(243, 239, 230, 0.92)";
        g.fillText(T.hub, X + 9, Y - 8);
      }
    };

    const frame = (now) => {
      const secs = (now - t0) / 1000;
      if (!dragging) {
        offLon += vel; vel *= 0.94;
        if (now - idleSince > 2500) {
          // ease back to the home sway, taking the short way round
          offLon = ((((offLon + 180) % 360) + 360) % 360) - 180;
          offLon *= 0.975; offLat *= 0.95;
        }
      }
      // gentle sway either side of the Gulf, so Dubai always stays on the near side
      lon0 = HUB[1] + 60 * Math.sin(secs * 0.14) + offLon;
      lat0 = 22 + offLat;
      draw(now);
      graf = requestAnimationFrame(frame);
    };
    const run = () => { if (!graf && gInView && !document.hidden && !prefersReduced) graf = requestAnimationFrame(frame); };
    const halt = () => { cancelAnimationFrame(graf); graf = 0; };

    reach.classList.add("has-globe");
    size();
    if (prefersReduced) draw(performance.now());

    new IntersectionObserver(([e]) => {
      gInView = e.isIntersecting;
      if (gInView && arcsFrom === null) arcsFrom = performance.now();
      gInView ? run() : halt();
    }, { threshold: 0.15 }).observe(globe);
    document.addEventListener("visibilitychange", () => (document.hidden ? halt() : run()));
    if ("ResizeObserver" in window) new ResizeObserver(() => { size(); if (prefersReduced || !graf) draw(performance.now()); }).observe(globe);

    globe.addEventListener("pointerdown", (e) => {
      dragging = true; vel = 0; lastX = e.clientX; lastY = e.clientY;
      globe.setPointerCapture(e.pointerId); globe.classList.add("is-dragging");
    });
    globe.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      const k = 180 / (Math.PI * R);           // one globe radius of drag ≈ 57°
      offLon -= dx * k; vel = -dx * k;
      offLat = clamp(offLat + dy * k, -35, 35);
      if (prefersReduced) { lon0 = HUB[1] + offLon; lat0 = 22 + offLat; draw(performance.now()); }
    });
    const release = () => { dragging = false; idleSince = performance.now(); globe.classList.remove("is-dragging"); };
    globe.addEventListener("pointerup", release);
    globe.addEventListener("pointercancel", release);
  }

  /* ---------- phone: swipeable card rows with progress dots ---------- */
  // On phones the service and sector grids scroll sideways (CSS). The card nearest
  // the centre of its row is marked .is-focus and its dot is lit.
  if ("IntersectionObserver" in window) {
    document.querySelectorAll(".service-grid, .focus-grid").forEach((row) => {
      const cards = [...row.children];
      if (cards.length < 2) return;
      const dots = document.createElement("div");
      dots.className = "dots"; dots.setAttribute("aria-hidden", "true");
      cards.forEach(() => dots.append(document.createElement("i")));
      row.after(dots);
      row.classList.add("has-dots");
      const ratio = new Map();
      const pick = () => {
        // on wider screens the row is an ordinary grid: nothing is "centred", so nothing is singled out
        if (row.scrollWidth <= row.clientWidth + 4) {
          cards.forEach((c) => c.classList.remove("is-focus"));
          return;
        }
        let best = 0, bestR = -1;
        cards.forEach((c, i) => { const r = ratio.get(c) || 0; if (r > bestR) { bestR = r; best = i; } });
        cards.forEach((c, i) => c.classList.toggle("is-focus", i === best));
        [...dots.children].forEach((d, i) => d.classList.toggle("is-on", i === best));
      };
      // how much of each card is visible inside the row decides which one is "centred"
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => ratio.set(e.target, e.intersectionRatio));
        pick();
      }, { root: row, threshold: [0, 0.25, 0.5, 0.75, 0.9, 1] });
      cards.forEach((c) => io.observe(c));
      window.addEventListener("resize", pick);
      pick();
    });

    /* ---------- touch: the item in the middle of the screen takes the hover look ---------- */
    const band = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.target.classList.toggle("is-focus", e.isIntersecting));
    }, { rootMargin: "-38% 0px -38% 0px" });
    document.querySelectorAll(".tenet, .step").forEach((el) => band.observe(el));
  }

  /* ---------- questions: answers glide open and shut ---------- */
  // The <details> element still does the work (keyboard, screen readers, no-script);
  // this only eases its height between the closed and open sizes.
  if (!prefersReduced && typeof Element.prototype.animate === "function") {
    document.querySelectorAll(".faq__item").forEach((item) => {
      const summary = item.querySelector("summary");
      if (!summary) return;
      let anim = null, timer = 0, closing = false;
      summary.addEventListener("click", (e) => {
        e.preventDefault();
        const from = item.offsetHeight;            // wherever it is now, even mid-glide
        clearTimeout(timer);
        if (anim) anim.cancel();
        closing = item.open && !closing;
        item.open = true;                          // kept open while gliding shut, so the text stays visible
        item.classList.toggle("is-closing", closing);
        const border = item.offsetHeight - item.clientHeight;
        const to = closing ? summary.offsetHeight + border : item.offsetHeight;
        item.style.overflow = "hidden";
        anim = item.animate({ height: [`${from}px`, `${to}px`] }, { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
        timer = setTimeout(() => {
          anim.cancel(); anim = null;
          if (closing) item.open = false;
          closing = false;
          item.classList.remove("is-closing");
          item.style.overflow = "";
        }, 420);
      });
    });
  }

  /* ---------- touch: a gold light under the finger ---------- */
  document.querySelectorAll(".spot").forEach((el) => {
    let timer = 0;
    el.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse") return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
      el.classList.add("is-touched");
      clearTimeout(timer);
      timer = setTimeout(() => {
        el.classList.remove("is-touched");
        el.style.removeProperty("--mx"); el.style.removeProperty("--my");
      }, 900);
    });
  });

  /* ---------- client conveniences ---------- */
  // Small confirmation message, announced to screen readers too.
  const toastEl = document.querySelector(".toast");
  let toastTimer = 0;
  const toast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 2400);
  };

  // Copy text to the clipboard; falls back to the older method where the new one is unavailable.
  const copyText = (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      // if the browser refuses (permissions, embedded views), try the older method before giving up
      return navigator.clipboard.writeText(text).catch(() => legacyCopy(text));
    }
    return legacyCopy(text);
  };
  const legacyCopy = (text) => {
    return new Promise((resolve, reject) => {
      const ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px;";
      document.body.append(ta); ta.select(); ta.setSelectionRange(0, text.length);
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
      ta.remove();
      ok ? resolve() : reject(new Error("copy failed"));
    });
  };
  const flash = (btn) => { btn.classList.add("is-done"); setTimeout(() => btn.classList.remove("is-done"), 1800); };

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      copyText(btn.dataset.copy).then(() => { toast(T.copied); flash(btn); }, () => toast(T.copyFail));
    });
  });

  // Share: the device's own share sheet where there is one, otherwise copy the link.
  document.querySelectorAll("[data-share]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const url = window.location.href.split("#")[0];
      if (navigator.share) {
        navigator.share({ title: document.title, url }).catch(() => {});   // closing the sheet is not an error
      } else {
        copyText(url).then(() => { toast(T.linkCopied); flash(btn); }, () => toast(T.copyFail));
      }
    });
  });

  // Print / save as PDF. Answers in the FAQ are opened for the printout and closed again after.
  document.querySelectorAll("[data-print]").forEach((btn) => btn.addEventListener("click", () => window.print()));
  let reopened = [];
  window.addEventListener("beforeprint", () => {
    reopened = [...document.querySelectorAll("details:not([open])")];
    reopened.forEach((d) => { d.open = true; });
  });
  window.addEventListener("afterprint", () => { reopened.forEach((d) => { d.open = false; }); reopened = []; });

  // Dubai local time, so clients elsewhere know what time it is for the firm.
  const timeEl = document.querySelector("[data-dubai-time]");
  if (timeEl && window.Intl && Intl.DateTimeFormat) {
    try {
      const fmt = new Intl.DateTimeFormat(T.timeLocale, { timeZone: "Asia/Dubai", hour: "2-digit", minute: "2-digit", hour12: false });
      const label = document.createTextNode(`${T.localTime} · `), clock = document.createElement("b");
      timeEl.append(label, clock);
      const tick = () => { clock.textContent = fmt.format(new Date()); };
      tick(); setInterval(tick, 20000);
      timeEl.hidden = false;
    } catch (err) { /* very old browsers without time-zone support simply do not show it */ }
  }

  // Back to top: appears after a screen and a half of scrolling.
  const toTop = document.querySelector(".to-top");
  if (toTop) {
    let waiting = false;
    const updateTop = () => { waiting = false; toTop.classList.toggle("is-on", window.scrollY > window.innerHeight * 1.5); };
    window.addEventListener("scroll", () => { if (!waiting) { waiting = true; requestAnimationFrame(updateTop); } }, { passive: true });
    toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" }));
    updateTop();
  }

  /* ---------- phone: floating call-to-action ---------- */
  // Appears once the hero has scrolled away; steps aside when the contact form
  // (or the footer below it) is on screen, where it would only be in the way.
  const floatCta = document.querySelector(".float-cta");
  const contactSection = document.getElementById("contact");
  if (floatCta && hero && contactSection) {
    let pending = false;
    const updateFloat = () => {
      pending = false;
      const pastHero = hero.getBoundingClientRect().bottom < 80;
      const atContact = contactSection.getBoundingClientRect().top < window.innerHeight * 0.75;
      floatCta.classList.toggle("is-on", pastHero && !atContact);
    };
    window.addEventListener("scroll", () => { if (!pending) { pending = true; requestAnimationFrame(updateFloat); } }, { passive: true });
    updateFloat();
  }

  /* ---------- section guide ---------- */
  // Large screens: a column of dots down the side, the current section lit.
  // Smaller screens: a small button above "back to top" that opens the same list.
  // It appears once the opening screen has scrolled away.
  const secnav = document.querySelector(".secnav");
  if (secnav) {
    const secToggle = secnav.querySelector(".secnav__toggle");
    const secLinks = [...secnav.querySelectorAll('a[href^="#"]')];
    const setGuide = (open) => {
      secnav.classList.toggle("is-open", open);
      if (secToggle) secToggle.setAttribute("aria-expanded", String(open));
    };
    if (secToggle) secToggle.addEventListener("click", () => setGuide(!secnav.classList.contains("is-open")));
    secLinks.forEach((a) => a.addEventListener("click", () => setGuide(false)));
    document.addEventListener("click", (e) => { if (secnav.classList.contains("is-open") && !e.target.closest(".secnav")) setGuide(false); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && secnav.classList.contains("is-open")) { setGuide(false); if (secToggle) secToggle.focus(); }
    });
    let guideWaiting = false;
    const updateGuide = () => {
      guideWaiting = false;
      const on = hero ? hero.getBoundingClientRect().bottom < 80 : true;
      secnav.classList.toggle("is-on", on);
      if (!on && secnav.classList.contains("is-open")) setGuide(false);
      secLinks.forEach((a) => {
        if (a.getAttribute("href") === "#" + currentId) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      });
    };
    window.addEventListener("scroll", () => { if (!guideWaiting) { guideWaiting = true; requestAnimationFrame(updateGuide); } }, { passive: true });
    window.addEventListener("resize", () => { setGuide(false); updateGuide(); });
    updateGuide();
  }

  /* ---------- Vera: guided concierge ----------
     A scripted concierge, no server, no keys, nothing stored. Her answers are
     drawn from the content already on this page, and every path leads gently to
     a private enquiry. Built as a shell so a real AI backend can be added later. */
  const veraRoot = document.querySelector(".vera-root");
  if (veraRoot) {
    const fab      = veraRoot.querySelector(".vera-fab");
    const logEl    = veraRoot.querySelector(".vera__log");
    const chipsEl  = veraRoot.querySelector(".vera__chips");
    const closeBtn = veraRoot.querySelector(".vera__close");
    const restart  = veraRoot.querySelector(".vera__restart");

    const EN = {
      fab: "Ask Vera", title: "Vera", role: "Visra concierge", close: "Close", restart: "Start over",
      note: "I share what's published on this site. For anything specific, a partner will reply to your enquiry personally.",
      greeting: "Good to meet you — I'm Vera, the concierge for Visra Capital Group. How can I help you today?",
      emailDone: "Done — I've copied visracapitalMD@gmail.com to your clipboard.",
      emailFail: "You can reach us at visracapitalMD@gmail.com.",
      start: ["what", "who", "ai", "contact"],
      topics: {
        what: { chip: "What Visra does", user: "What does Visra do?",
          a: "Visra brings four disciplines under one standard of care — private equity, wealth management, trading & markets, and family office — each guided by our own intelligence and by seasoned partners. Which would you like to explore?",
          next: ["pe", "wealth", "trading", "family"] },
        pe: { chip: "Private equity", user: "Tell me about private equity.", interest: "Private Equity",
          a: "We take meaningful positions in companies with real potential and guide management to compound value — from first diligence to a disciplined exit, with AI-powered sourcing informing every step.",
          next: ["contact", "what"] },
        wealth: { chip: "Wealth management", user: "Tell me about wealth management.", interest: "Wealth Management",
          a: "A bespoke plan for every client, shaped around your goals and your appetite for risk, and monitored around the clock by our market intelligence.",
          next: ["contact", "what"] },
        trading: { chip: "Trading & markets", user: "Tell me about trading and markets.", interest: "Trading & Markets",
          a: "The discipline of systematic trading applied to every mandate — how each position is entered, hedged, and unwound as conditions shift.",
          next: ["contact", "what"] },
        family: { chip: "Family office", user: "Tell me about family office services.", interest: "Family Office",
          a: "A single point of trust for everything beyond the portfolio — from governance and succession to the day-to-day details of family life.",
          next: ["contact", "what"] },
        who: { chip: "Who you work with", user: "Who do you work with?",
          a: "High-net-worth individuals and family offices, wherever they are in the world. We work with a limited number of clients, by introduction and enquiry.",
          next: ["confidential", "contact"] },
        ai: { chip: "How you use AI", user: "How do you use AI?",
          a: "A single proprietary system surfaces opportunities, monitors risk continuously, and proposes how allocations should adapt. It informs our partners' judgment — it never replaces it. Every final call is made by people.",
          next: ["approach", "contact"] },
        approach: { chip: "Your approach", user: "What's your approach?",
          a: "Three convictions guide us: machine precision with human judgment, alignment for the long term, and a firm built in the UAE but global in reach.",
          next: ["where", "contact"] },
        where: { chip: "Where you're based", user: "Where are you based?",
          a: "We're structured in the United Arab Emirates and headquartered in Dubai — a modern, remote-first firm serving clients worldwide.",
          next: ["contact"] },
        confidential: { chip: "Is it confidential?", user: "Is my enquiry confidential?",
          a: "Entirely. Every enquiry is treated in strict confidence, and we never share your details. The form here simply opens your own email app — nothing is stored on this website.",
          next: ["contact"] },
        contact: { chip: "Speak to the team", user: "I'd like to get in touch.",
          a: "The best next step is a short private enquiry — tell us a little about what you're building toward, and a partner will respond personally. Shall I take you to the form?",
          next: ["__form", "__email"] },
        __form: { chip: "Take me to the form" },
        __email: { chip: "Copy the email" },
      },
    };

    const AR = {
      fab: "اسألوا فيرا", title: "فيرا", role: "مساعِدة فيسرا", close: "إغلاق", restart: "من البداية",
      note: "أشارك ما هو منشور على هذا الموقع. ولأي أمر خاص، سيردّ عليكم أحد الشركاء شخصيًا.",
      greeting: "سعدتُ بلقائكم — أنا فيرا، مساعِدة فيسرا كابيتال غروب. كيف يمكنني مساعدتكم؟",
      emailDone: "تم — نسختُ العنوان visracapitalMD@gmail.com إلى الحافظة.",
      emailFail: "يمكنكم مراسلتنا على visracapitalMD@gmail.com.",
      start: ["what", "who", "ai", "contact"],
      topics: {
        what: { chip: "ماذا تقدّم فيسرا", user: "ماذا تقدّم فيسرا؟",
          a: "تجمع فيسرا أربعة تخصصات تحت معيار واحد من العناية: الملكية الخاصة، وإدارة الثروات، والتداول والأسواق، والمكتب العائلي — يقودها ذكاؤنا الخاص وخبرة شركائنا. أيّها تودّون استكشافه؟",
          next: ["pe", "wealth", "trading", "family"] },
        pe: { chip: "الملكية الخاصة", user: "حدّثيني عن الملكية الخاصة.", interest: "الملكية الخاصة",
          a: "نستحوذ على حصص مؤثّرة في شركات ذات إمكانات حقيقية، ونرافق إداراتها لتنمية القيمة — من الفحص الأوّلي حتى التخارج المنضبط، مع ذكاء يدعم كل خطوة.",
          next: ["contact", "what"] },
        wealth: { chip: "إدارة الثروات", user: "حدّثيني عن إدارة الثروات.", interest: "إدارة الثروات",
          a: "خطة خاصة لكل عميل، تُصاغ حول أهدافكم وقدرتكم على تحمّل المخاطر، وتراقبها على مدار الساعة منظومتنا لتحليل الأسواق.",
          next: ["contact", "what"] },
        trading: { chip: "التداول والأسواق", user: "حدّثيني عن التداول والأسواق.", interest: "التداول والأسواق",
          a: "انضباط التداول المنهجي مطبَّقًا على كل تفويض — كيف يُفتح كل مركز ويُتحوَّط له ويُغلق مع تغيّر الظروف.",
          next: ["contact", "what"] },
        family: { chip: "المكتب العائلي", user: "حدّثيني عن خدمات المكتب العائلي.", interest: "المكتب العائلي",
          a: "نقطة ثقة واحدة لكل ما هو أبعد من المحفظة — من الحوكمة وتعاقب الأجيال إلى تفاصيل الحياة العائلية اليومية.",
          next: ["contact", "what"] },
        who: { chip: "من تخدمون", user: "من تعملون معهم؟",
          a: "أفراد ومكاتب عائلية من أصحاب الثروات العالية، أينما كانوا في العالم. نعمل مع عدد محدود من العملاء، عبر التعريف والاستفسار المباشر.",
          next: ["confidential", "contact"] },
        ai: { chip: "كيف تستخدمون الذكاء الاصطناعي", user: "كيف تستخدمون الذكاء الاصطناعي؟",
          a: "منظومة واحدة خاصة بنا ترصد الفرص، وتراقب المخاطر باستمرار، وتقترح كيف يتكيّف توزيع الأصول. إنها تدعم حكم شركائنا ولا تحلّ محلّه — فكل قرار نهائي يتّخذه إنسان.",
          next: ["approach", "contact"] },
        approach: { chip: "منهجكم", user: "ما منهجكم؟",
          a: "تقودنا ثلاث قناعات: دقّة الآلة مع حكم الإنسان، والمواءمة على المدى الطويل، وشركة بُنيت في الإمارات لكنها عالمية الأفق.",
          next: ["where", "contact"] },
        where: { chip: "أين مقرّكم", user: "أين مقرّكم؟",
          a: "نحن شركة حديثة مؤسَّسة في دولة الإمارات العربية المتحدة ومقرّها دبي، نعمل عن بُعد ونخدم العملاء حول العالم.",
          next: ["contact"] },
        confidential: { chip: "هل الأمر سرّي", user: "هل استفساري سرّي؟",
          a: "تمامًا. يُعامَل كل استفسار بسرّية تامة، ولا نشارك بياناتكم أبدًا. النموذج هنا يفتح تطبيق بريدكم فحسب — ولا يُخزَّن شيء على هذا الموقع.",
          next: ["contact"] },
        contact: { chip: "التحدث إلى الفريق", user: "أودّ التواصل.",
          a: "أفضل خطوة تالية استفسار خاص موجز — حدّثونا قليلًا عمّا تسعون إليه، وسيردّ عليكم أحد الشركاء شخصيًا. هل آخذكم إلى النموذج؟",
          next: ["__form", "__email"] },
        __form: { chip: "خذيني إلى النموذج" },
        __email: { chip: "انسخي البريد" },
      },
    };

    const V = isArabic ? AR : EN;

    veraRoot.querySelector(".vera-fab__label").textContent = V.fab;
    fab.setAttribute("aria-label", V.fab);
    veraRoot.querySelector(".vera__name").textContent = V.title;
    veraRoot.querySelector(".vera__role").textContent = V.role;
    closeBtn.setAttribute("aria-label", V.close);
    veraRoot.querySelector(".vera__note").textContent = V.note;
    restart.textContent = V.restart;
    veraRoot.hidden = false;

    const scrollDown = () => { logEl.scrollTop = logEl.scrollHeight; };

    const addMsg = (who, text) => {
      const row = document.createElement("div");
      row.className = "vera__msg vera__msg--" + who;
      if (who === "vera") {
        const mono = document.createElement("span");
        mono.className = "vera__mono"; mono.setAttribute("aria-hidden", "true");
        row.append(mono);
      }
      const bubble = document.createElement("div");
      bubble.className = "vera__bubble"; bubble.textContent = text;
      row.append(bubble); logEl.append(row); scrollDown();
      return row;
    };

    const addTyping = () => {
      const row = document.createElement("div");
      row.className = "vera__msg vera__msg--vera";
      const mono = document.createElement("span");
      mono.className = "vera__mono"; mono.setAttribute("aria-hidden", "true");
      const bubble = document.createElement("div"); bubble.className = "vera__bubble";
      const dots = document.createElement("span"); dots.className = "vera__dots";
      dots.append(document.createElement("i"), document.createElement("i"), document.createElement("i"));
      bubble.append(dots); row.append(mono, bubble); logEl.append(row); scrollDown();
      return row;
    };

    let lastInterest = "";
    let gen = 0;         // bumped on restart so a pending reply can't land in a fresh chat
    let busy = false;

    const choose = (id) => { fn.choose(id); };   // forward ref so chip buttons can call it
    const renderChips = (ids) => {
      chipsEl.replaceChildren();
      (ids || V.start).forEach((id) => {
        const t = V.topics[id];
        if (!t) return;
        const btn = document.createElement("button");
        btn.type = "button"; btn.className = "vera__chip"; btn.textContent = t.chip;
        btn.addEventListener("click", () => choose(id));
        chipsEl.append(btn);
      });
    };

    const goToEnquiry = () => {
      const contact = document.getElementById("contact");
      if (!contact) return;
      if (lastInterest) {
        const r = document.querySelector('input[name="interest"][value="' + lastInterest + '"]');
        if (r) r.checked = true;
      }
      // Land on the form card itself, on phones it sits well below the section's intro.
      const target = document.querySelector(".contact__formwrap") || contact;
      const y = target.getBoundingClientRect().top + window.scrollY - (header ? header.offsetHeight : 0) - 20;
      window.scrollTo({ top: y, behavior: prefersReduced ? "auto" : "smooth" });
      const name = document.getElementById("name");
      if (name) setTimeout(() => { try { name.focus({ preventScroll: true }); } catch (e) { name.focus(); } }, prefersReduced ? 0 : 560);
    };

    const fn = {};
    fn.choose = (id) => {
      const t = V.topics[id];
      if (!t) return;
      if (t.interest) lastInterest = t.interest;

      if (id === "__form") { addMsg("user", t.chip); close(); goToEnquiry(); return; }
      if (id === "__email") {
        addMsg("user", t.chip); chipsEl.replaceChildren();
        copyText("visracapitalMD@gmail.com").then(
          () => { toast(T.copied); addMsg("vera", V.emailDone); renderChips(["__form", "what"]); },
          () => { toast(T.copyFail); addMsg("vera", V.emailFail); renderChips(["__form"]); }
        );
        return;
      }
      if (busy) return;
      addMsg("user", t.user); chipsEl.replaceChildren();
      const reveal = () => { addMsg("vera", t.a); renderChips(t.next); busy = false; };
      if (prefersReduced) { reveal(); return; }
      busy = true;
      const mine = gen;
      const typing = addTyping();
      setTimeout(() => {
        if (mine !== gen) { busy = false; return; }   // chat was reset while typing
        typing.remove(); reveal();
      }, 440 + Math.min(950, t.a.length * 11));
    };

    let greeted = false;
    const open = () => {
      veraRoot.classList.add("is-open");
      fab.setAttribute("aria-expanded", "true");
      fab.classList.remove("is-hint");
      if (!greeted) { greeted = true; addMsg("vera", V.greeting); renderChips(V.start); }
      setTimeout(() => closeBtn.focus(), prefersReduced ? 0 : 320);
    };
    function close() {
      veraRoot.classList.remove("is-open");
      fab.setAttribute("aria-expanded", "false");
    }

    fab.addEventListener("click", () => (veraRoot.classList.contains("is-open") ? close() : open()));
    closeBtn.addEventListener("click", () => { close(); fab.focus(); });
    restart.addEventListener("click", () => {
      gen += 1; busy = false; lastInterest = "";
      logEl.replaceChildren(); addMsg("vera", V.greeting); renderChips(V.start);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && veraRoot.classList.contains("is-open")) { close(); fab.focus(); }
    });

    // Any screen size: step aside while the opening text, a form, or a link you need is
    // underneath her. Wide screens have room beside the page, so she simply stays put.
    const needed = [...document.querySelectorAll(".hero__copy, .contact__formwrap, .contact a, .site-footer .wrap")];
    let checking = false;
    const makeWay = () => {
      checking = false;
      let away = false;
      if (!veraRoot.classList.contains("is-open")) {
        // where she rests, worked out from the layout so her own animation never affects it
        const w = fab.offsetWidth, h = fab.offsetHeight, x = fab.offsetLeft, y = fab.offsetTop, gap = 6;
        away = needed.some((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.left < x + w + gap && r.right > x - gap && r.top < y + h + gap && r.bottom > y - gap;
        });
      }
      fab.classList.toggle("is-away", away);
    };
    const askWay = () => { if (!checking) { checking = true; requestAnimationFrame(makeWay); } };
    window.addEventListener("scroll", askWay, { passive: true });
    window.addEventListener("resize", askWay, { passive: true });
    window.addEventListener("load", askWay);
    makeWay();

    // one gentle nudge per page view if she's left unopened (nothing is saved)
    setTimeout(() => {
      askWay();   // the opening animation has settled by now
      if (!veraRoot.classList.contains("is-open")) {
        fab.classList.add("is-hint");
        setTimeout(() => fab.classList.remove("is-hint"), 6000);
      }
    }, 3600);
  }

  /* ---------- shared scroll / resize loop ---------- */
  let ticking = false;
  const onFrame = () => { ticking = false; updatePipe(); updateManifesto(); };
  const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(onFrame); } };
  if (!prefersReduced) {
    window.addEventListener("scroll", request, { passive: true });
    updateManifesto();
  }
  // re-measure whenever the pipeline reflows (resize, web fonts arriving, etc.)
  if (pipe && "ResizeObserver" in window) new ResizeObserver(() => { measurePipe(); request(); }).observe(pipe);

  /* ---------- contact form validation ---------- */
  const form = document.getElementById("contact-form");
  if (!form) return;
  const success = document.getElementById("form-success");
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const validators = {
    name: (v) => v.trim().length >= 2 || T.nameErr,
    email: (v) => (v.trim() === "" ? T.emailEmpty : emailRe.test(v.trim()) || T.emailBad),
    message: (v) => v.trim().length >= 10 || T.messageErr,
  };

  const validateField = (input) => {
    const rule = validators[input.name];
    if (!rule) return true;
    const result = rule(input.value);
    const field = input.closest(".field");
    const err = field.querySelector(".field__err");
    if (result === true) {
      field.classList.remove("is-invalid");
      input.removeAttribute("aria-invalid");
      if (err) err.textContent = "";
      return true;
    }
    field.classList.add("is-invalid");
    input.setAttribute("aria-invalid", "true");
    if (err) err.textContent = result;
    return false;
  };

  Object.keys(validators).forEach((name) => {
    const input = form.elements[name];
    if (!input) return;
    input.addEventListener("blur", () => validateField(input));
    input.addEventListener("input", () => {
      if (input.closest(".field").classList.contains("is-invalid")) validateField(input);
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    let firstInvalid = null;
    Object.keys(validators).forEach((name) => {
      const input = form.elements[name];
      if (input && !validateField(input)) { ok = false; firstInvalid = firstInvalid || input; }
    });
    if (!ok) { if (firstInvalid) firstInvalid.focus(); return; }

    // No server: hand the enquiry to the visitor's own email app, addressed to the firm.
    // Nothing is sent until they press send there, and no third party sees it.
    const val = (name) => ((form.elements[name] && form.elements[name].value) || "").trim();
    const lines = [`${T.fName}: ${val("name")}`];
    if (val("company")) lines.push(`${T.fCompany}: ${val("company")}`);
    lines.push(`${T.fEmail}: ${val("email")}`);
    if (val("interest")) lines.push(`${T.fInterest}: ${val("interest")}`);
    lines.push("", val("message"));
    const to = form.dataset.to || "visracapitalMD@gmail.com";
    const mailto = `mailto:${to}?subject=${encodeURIComponent(`${T.subject} — ${val("name")}`)}&body=${encodeURIComponent(lines.join("\n"))}`;

    success.hidden = false;
    // stamp the seal (restart the animation if they send another enquiry)
    const wrap = form.closest(".contact__formwrap");
    if (wrap) { wrap.classList.remove("is-sealed"); void wrap.offsetWidth; wrap.classList.add("is-sealed"); }
    // bring the top of the card into view, so the seal stamp and the message are seen together
    const target = wrap || success;
    const y = target.getBoundingClientRect().top + window.scrollY - (header ? header.offsetHeight : 0) - 56;
    window.scrollTo({ top: y, behavior: prefersReduced ? "auto" : "smooth" });
    // the form keeps what they typed, in case the email app didn't open and they want to try again
    window.location.href = mailto;
  });
})();
