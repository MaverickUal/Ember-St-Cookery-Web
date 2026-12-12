(() => {
  'use strict';

  /* =========================================================
     1. PROCEDURAL CANVAS OPENING SCENE (RESPONSIVE PC & MOBILE)
     ========================================================= */
  const heroSection = document.getElementById('film');
  const cv = document.getElementById('heroCanvas');
  const ctx = cv.getContext('2d');
  const progEl = document.getElementById('heroProg');
  const stageBadge = document.getElementById('stageBadge');
  const pb = document.getElementById('pp');
  const rp = document.getElementById('rp');

  let W = 0;
  let H = 0;
  let D = 1;
  let sc = 1;

  function resizeCanvas() {
    D = Math.min(window.devicePixelRatio || 1, 2);
    W = heroSection.clientWidth || window.innerWidth;
    H = heroSection.clientHeight || window.innerHeight;
    cv.width = Math.round(W * D);
    cv.height = Math.round(H * D);
  }

  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('orientationchange', resizeCanvas);
  resizeCanvas();

  function rng(s) {
    return () => {
      s |= 0;
      s = (s + 0x6D2B79F5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const R = rng(11);
  const C = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const L = (a, b, t) => a + (b - a) * t;
  const E = (t) => t * t * (3 - 2 * t);
  const S = (t, a, b) => C((t - a) / (b - a));
  const hx = (h) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16));
  const mx = (a, b, t) => {
    const ca = hx(a);
    const cb = hx(b);
    return 'rgb(' + ca.map((x, i) => Math.round(x + (cb[i] - x) * t)).join(',') + ')';
  };

  function mk(w, h, f) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    f(c.getContext('2d'), w, h);
    return c;
  }

  const grain = mk(256, 256, (g, w, h) => {
    const d = g.createImageData(w, h);
    for (let i = 0; i < d.data.length; i += 4) {
      d.data[i] = d.data[i + 1] = d.data[i + 2] = R() * 255;
      d.data[i + 3] = 255;
    }
    g.putImageData(d, 0, 0);
  });

  const wood = mk(540, 680, (g, w, h) => {
    g.fillStyle = '#b98a58';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 300; i++) {
      const y = R() * h;
      g.strokeStyle = `rgba(${R() < 0.5 ? '80,45,20' : '235,195,145'},${0.05 + R() * 0.13})`;
      g.lineWidth = 1 + R() * 3;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(w * 0.3, y + R() * 14 - 7, w * 0.6, y + R() * 14 - 7, w, y + R() * 10 - 5);
      g.stroke();
    }
    g.globalAlpha = 0.1;
    g.drawImage(grain, 0, 0, w, h);
  });

  const pat = ctx.createPattern(grain, 'repeat');

  function sh(b, ox, oy, a) {
    ctx.shadowColor = `rgba(0,0,0,${a})`;
    ctx.shadowBlur = b * sc;
    ctx.shadowOffsetX = ox * sc;
    ctx.shadowOffsetY = oy * sc;
  }

  function nsh() {
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
  }

  function rg(x, y, r0, x2, y2, r1, stops) {
    const g = ctx.createRadialGradient(x, y, r0, x2, y2, r1);
    stops.forEach((s) => g.addColorStop(s[0], s[1]));
    return g;
  }

  const TM = [[-790, -170], [-690, -10], [-780, 150]];
  const bits = [];
  for (let i = 0; i < 60; i++) {
    const type = i < 36 ? 't' : i < 50 ? 'o' : 'g';
    const g = type === 't' ? i % 3 : type === 'o' ? 3 : 4;
    const c = type === 't' ? TM[g] : type === 'o' ? [-600, -215] : [-615, 195];
    const a = R() * 6.28;
    const d = Math.sqrt(R()) * (type === 't' ? 75 : 60);
    const pa = R() * 6.28;
    const pd = Math.sqrt(R()) * 215;
    bits.push({
      type,
      g,
      bx: c[0] + Math.cos(a) * d,
      by: c[1] + Math.sin(a) * d,
      px: Math.cos(pa) * pd,
      py: Math.sin(pa) * pd,
      r: type === 't' ? 14 + R() * 8 : type === 'o' ? 12 : 9,
      rot: R() * 6.28,
      dl: R() * 0.9,
      col: ['#d8321f', '#c42a1a', '#e5472c'][i % 3]
    });
  }

  function strands(n, rmin, rmax) {
    return Array.from({ length: n }, () => ({
      a0: R() * 6.28,
      span: 5 + R() * 4,
      r0: rmin + R() * (rmax - rmin),
      f: 2 + R() * 3,
      ph: R() * 6.28,
      k: R(),
      sq: 0.75 + R() * 0.25
    }));
  }

  const PAN = strands(80, 0.3, 1);
  const PLT = strands(70, 0.12, 0.7);

  function pasta(st, maxR, mix, al) {
    ctx.save();
    ctx.globalAlpha = al;
    ctx.lineCap = 'round';
    st.forEach((s) => {
      const pts = [];
      for (let i = 0; i <= 46; i++) {
        const th = s.a0 + (s.span * i) / 46;
        const r = s.r0 * maxR * (1 + 0.18 * Math.sin(th * s.f + s.ph) + 0.08 * Math.sin(th * 7 + s.ph));
        pts.push([Math.cos(th) * r, Math.sin(th) * r * s.sq]);
      }
      const path = (ox, oy) => {
        ctx.beginPath();
        pts.forEach((p, i) => (i ? ctx.lineTo(p[0] + ox, p[1] + oy) : ctx.moveTo(p[0] + ox, p[1] + oy)));
      };
      ctx.strokeStyle = 'rgba(0,0,0,.32)';
      ctx.lineWidth = 9;
      path(3, 5);
      ctx.stroke();

      ctx.strokeStyle = mx('#ecc86a', '#d4502a', mix * (0.55 + 0.45 * s.k));
      ctx.lineWidth = 8;
      path(0, 0);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255,243,205,.38)';
      ctx.lineWidth = 2;
      path(-1.5, -2);
      ctx.stroke();
    });
    ctx.restore();
  }

  function leaf(len, w, rot) {
    ctx.save();
    ctx.rotate(rot);
    const g = ctx.createLinearGradient(0, 0, 0, -len);
    g.addColorStop(0, '#2b6e2e');
    g.addColorStop(1, '#68b650');
    ctx.fillStyle = g;
    sh(8, 3, 5, 0.45);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(w, -len * 0.3, w * 0.8, -len * 0.85, 0, -len);
    ctx.bezierCurveTo(-w * 0.8, -len * 0.85, -w, -len * 0.3, 0, 0);
    ctx.fill();
    nsh();
    ctx.strokeStyle = 'rgba(220,255,200,.45)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(0, -len * 0.9);
    ctx.stroke();
    ctx.restore();
  }

  function tom(x, y, r) {
    ctx.save();
    ctx.translate(x, y);
    sh(24, 8, 14, 0.5);
    ctx.fillStyle = rg(-r * 0.3, -r * 0.35, r * 0.05, 0, 0, r, [
      [0, '#ff8e6c'],
      [0.4, '#e2391f'],
      [1, '#8a110c']
    ]);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, 7);
    ctx.fill();
    nsh();

    ctx.fillStyle = '#3d8a35';
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate(i * 1.256);
      ctx.beginPath();
      ctx.ellipse(r * 0.14, 0, r * 0.16, r * 0.05, 0, 0, 7);
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = rg(-r * 0.38, -r * 0.42, 0, -r * 0.38, -r * 0.42, r * 0.3, [
      [0, 'rgba(255,255,255,.7)'],
      [1, 'rgba(255,255,255,0)']
    ]);
    ctx.beginPath();
    ctx.arc(-r * 0.38, -r * 0.42, r * 0.3, 0, 7);
    ctx.fill();
    ctx.restore();
  }

  function half(x, y, r, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    sh(16, 5, 9, 0.45);
    ctx.fillStyle = rg(0, 0, r * 0.1, 0, 0, r, [
      [0, '#ff9a78'],
      [0.7, '#e8452b'],
      [1, '#a3180f']
    ]);
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.62, 0, 0, 7);
    ctx.fill();
    nsh();

    ctx.fillStyle = '#f5d98c';
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.ellipse(Math.cos(i * 0.9) * r * 0.45, Math.sin(i * 0.9) * r * 0.2, 3, 5, i, 0, 7);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBit(b, x, y, s, al, cook) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(b.rot);
    ctx.scale(s, s);
    ctx.globalAlpha = al;
    sh(5, 2, 3, 0.4);
    if (b.type === 't') {
      ctx.fillStyle = rg(-b.r * 0.3, -b.r * 0.3, 1, 0, 0, b.r * 1.3, [
        [0, mx('#ff8a68', '#a8321a', cook)],
        [1, mx(b.col, '#6f130b', cook * 0.7)]
      ]);
      ctx.beginPath();
      ctx.ellipse(0, 0, b.r * 1.25, b.r * 0.85, 0, 0, 7);
      ctx.fill();
    } else if (b.type === 'o') {
      ctx.strokeStyle = mx('#f2e6cc', '#c98c3c', cook);
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, b.r, 0, 2.3);
      ctx.stroke();
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, b.r * 0.6, 0.2, 2.1);
      ctx.stroke();
    } else {
      ctx.fillStyle = mx('#f6edc8', '#d9a94f', cook);
      ctx.beginPath();
      ctx.ellipse(0, 0, b.r * 0.95, b.r * 0.55, 0, 0, 7);
      ctx.fill();
    }
    ctx.restore();
  }

  // Responsive camera keyframes adapting zoom for portrait phones vs wide PC screens
  const K = [
    [0, -700, 1.35],
    [3.6, -700, 1.3],
    [5.4, 0, 1.05],
    [12, 0, 1.15],
    [14, 700, 1],
    [17.5, 700, 0.86]
  ];

  function cam(t) {
    const isPortrait = W < H;
    const aspectScale = isPortrait ? 0.84 : W >= 1100 ? 1.04 : 0.96;

    for (let i = 0; i < K.length - 1; i++) {
      if (t <= K[i + 1][0]) {
        const u = E(S(t, K[i][0], K[i + 1][0]));
        return [L(K[i][1], K[i + 1][1], u), L(K[i][2], K[i + 1][2], u) * aspectScale];
      }
    }
    const lastKey = K[K.length - 1];
    return [lastKey[1], lastKey[2] * aspectScale];
  }

  function updateStageBadge(t) {
    if (!stageBadge) return;
    if (t < 4.5) {
      stageBadge.textContent = '01 · Mise en Place & Knife Work';
    } else if (t < 10.2) {
      stageBadge.textContent = '02 · Sweating Aromatics & Simmer';
    } else if (t < 13.4) {
      stageBadge.textContent = '03 · Emulsifying Pasta & Sauce';
    } else {
      stageBadge.textContent = '04 · Plating, Basil & Parmigiano';
    }
  }

  let bub = [];
  let stm = [];
  let t = 0;
  let playing = false;
  let inViewport = true;
  let last = performance.now();
  const TOTAL = 18;

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (playing && inViewport && t < TOTAL) {
      t = Math.min(TOTAL, t + dt);
    }

    ctx.setTransform(D, 0, 0, D, 0, 0);
    ctx.fillStyle = '#14110f';
    ctx.fillRect(0, 0, W, H);

    const [cx, z] = cam(t);
    const k = (Math.min(W, H) / 900) * z;
    sc = k * D;
    const cxx = cx + Math.sin(t * 0.7) * 7;
    const cyy = Math.sin(t * 0.9) * 6;
    ctx.setTransform(k * D, 0, 0, k * D, D * (W / 2 - cxx * k), D * (H / 2 - cyy * k));

    const c = S(t, 0.3, 3.6);
    const heat = S(t, 4.6, 5.8) * (1 - S(t, 13.4, 14.2));

    // Countertop surface
    ctx.fillStyle = rg(-100, 0, 100, -100, 0, 1500, [
      [0, '#2a2622'],
      [1, '#0f0d0c']
    ]);
    ctx.fillRect(-1800, -1000, 3600, 2000);

    // Subtle tabletop mise-en-place props visible on wide desktop screens
    ctx.save();
    sh(22, 6, 12, 0.5);
    ctx.fillStyle = rg(-360, -290, 8, -360, -290, 56, [
      [0, '#6a7c32'],
      [0.8, '#3b4a18'],
      [1, '#1d240b']
    ]);
    ctx.beginPath();
    ctx.arc(-360, -290, 54, 0, 7);
    ctx.fill();
    nsh();
    ctx.fillStyle = '#b98a58';
    ctx.beginPath();
    ctx.arc(-360, -290, 14, 0, 7);
    ctx.fill();

    // Sea salt ramekin near plate
    sh(18, 5, 10, 0.45);
    ctx.fillStyle = '#33302d';
    ctx.beginPath();
    ctx.arc(410, -270, 44, 0, 7);
    ctx.fill();
    nsh();
    ctx.fillStyle = '#edeae2';
    ctx.beginPath();
    ctx.arc(410, -270, 34, 0, 7);
    ctx.fill();
    ctx.restore();

    // Cutting board
    ctx.save();
    sh(40, 10, 22, 0.6);
    ctx.beginPath();
    ctx.roundRect(-970, -340, 540, 680, 22);
    ctx.fillStyle = '#8a5e36';
    ctx.fill();
    nsh();
    ctx.clip();
    ctx.drawImage(wood, -970, -340);
    ctx.strokeStyle = 'rgba(50,25,8,.7)';
    ctx.lineWidth = 14;
    ctx.stroke();
    ctx.restore();

    // Board produce
    if (t < 5) {
      ctx.save();
      ctx.globalAlpha = 1;
      TM.forEach((p, i) => {
        const q = C(c * 3 - i);
        if (q < 0.3) {
          tom(p[0], p[1], 62);
        } else if (q < 0.75) {
          const g = (q - 0.3) * 60;
          half(p[0] - g, p[1], 58, 0.3);
          half(p[0] + g, p[1], 58, 3.4);
        }
      });

      const oa = 1 - S(c, 0.45, 0.7);
      if (oa > 0) {
        ctx.globalAlpha = oa;
        sh(18, 6, 10, 0.5);
        ctx.fillStyle = rg(-12, -12, 5, 0, 0, 60, [
          [0, '#f1e6d6'],
          [0.5, '#b98ab0'],
          [1, '#7d4a76']
        ]);
        ctx.beginPath();
        ctx.arc(-600, -215, 56, 0, 7);
        ctx.fill();
        nsh();
      }

      const ga = 1 - S(c, 0.5, 0.75);
      if (ga > 0) {
        ctx.globalAlpha = ga;
        [[-640, 190], [-610, 205], [-585, 185]].forEach((p) => {
          sh(8, 3, 5, 0.4);
          ctx.fillStyle = '#f3ead0';
          ctx.beginPath();
          ctx.ellipse(p[0], p[1], 18, 28, 0.5, 0, 7);
          ctx.fill();
        });
        nsh();
      }
      ctx.restore();

      ctx.save();
      ctx.translate(-560, 70);
      leaf(80, 28, 0.6);
      ctx.restore();
      ctx.save();
      ctx.translate(-540, 110);
      leaf(70, 25, 1.1);
      ctx.restore();
    }

    // Gas burner flame & cast-iron skillet
    const flick = 0.85 + 0.15 * Math.sin(t * 23);
    if (heat > 0) {
      ctx.fillStyle = rg(0, 0, 300, 0, 0, 480, [
        [0, `rgba(255,140,40,${0.6 * heat * flick})`],
        [1, 'rgba(255,90,0,0)']
      ]);
      ctx.beginPath();
      ctx.arc(0, 0, 480, 0, 7);
      ctx.fill();

      for (let i = 0; i < 40; i++) {
        const f = 0.6 + 0.4 * Math.sin(t * 19 + i * 2.3);
        const len = Math.max(2, 70 * f * heat);
        ctx.save();
        ctx.rotate((i / 40) * 6.283);
        ctx.translate(332, 0);
        const fg = ctx.createLinearGradient(0, 0, len, 0);
        fg.addColorStop(0, 'rgba(110,170,255,.95)');
        fg.addColorStop(0.35, 'rgba(255,175,60,.8)');
        fg.addColorStop(1, 'rgba(255,90,20,0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.ellipse(len / 2, 0, len / 2 + 1, 9, 0, 0, 7);
        ctx.fill();
        ctx.restore();
      }
    }

    ctx.save();
    ctx.rotate(0.62);
    const hg = ctx.createLinearGradient(0, -32, 0, 32);
    hg.addColorStop(0, '#4a4a4a');
    hg.addColorStop(0.5, '#1e1e1e');
    hg.addColorStop(1, '#101010');
    sh(20, 6, 12, 0.5);
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.roundRect(300, -32, 380, 64, 22);
    ctx.fill();
    nsh();
    ctx.fillStyle = '#8a8a8a';
    [340, 380].forEach((x) => {
      ctx.beginPath();
      ctx.arc(x, 0, 7, 0, 7);
      ctx.fill();
    });
    ctx.restore();

    sh(40, 10, 20, 0.6);
    ctx.fillStyle = rg(-60, -60, 200, 0, 0, 340, [
      [0.8, '#383838'],
      [0.93, '#707070'],
      [1, '#1c1c1c']
    ]);
    ctx.beginPath();
    ctx.arc(0, 0, 336, 0, 7);
    ctx.fill();
    nsh();

    ctx.fillStyle = rg(-90, -90, 20, 0, 0, 310, [
      [0, '#2b2b2b'],
      [0.6, '#171717'],
      [1, '#0a0a0a']
    ]);
    ctx.beginPath();
    ctx.arc(0, 0, 302, 0, 7);
    ctx.fill();

    ctx.fillStyle = 'rgba(205,145,35,.1)';
    ctx.beginPath();
    ctx.arc(0, 0, 298, 0, 7);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,.14)';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(0, 0, 268, 3.5, 4.5);
    ctx.stroke();

    // Simmering tomato sauce
    const sa = E(S(t, 5.8, 9.8));
    if (sa > 0 && t < 14.5) {
      ctx.fillStyle = rg(0, 0, 10, 0, 0, 70 + sa * 215, [
        [0, `rgba(222,80,36,${0.92 * sa})`],
        [0.7, `rgba(170,28,16,${0.85 * sa})`],
        [1, 'rgba(150,25,12,0)']
      ]);
      ctx.beginPath();
      ctx.arc(0, 0, 290, 0, 7);
      ctx.fill();

      ctx.fillStyle = `rgba(230,170,50,${0.25 * sa})`;
      for (let i = 0; i < 9; i++) {
        ctx.beginPath();
        ctx.ellipse(Math.cos(i * 2.1) * 150, Math.sin(i * 1.7) * 130, 26, 13, i, 0, 7);
        ctx.fill();
      }
    }

    // Chopped aromatics & tomatoes
    const cook = S(t, 5.6, 11);
    const stir = Math.sin(t * 1.4) * 0.5;
    bits.forEach((b, i) => {
      let al;
      let x;
      let y;
      let s = 1;
      const u = E(S(t, 3.7 + b.dl * 0.6, 5.2 + b.dl * 0.7));

      if (t < 3.7 + b.dl * 0.6) {
        al = b.type === 't' ? (b.g < 3 ? C((c * 3 - b.g - 0.3) / 0.35) : 0) : S(c, 0.45 + b.dl * 0.1, 0.75);
        x = b.bx;
        y = b.by;
      } else {
        al = 1;
        const a = stir * (0.4 + (i % 5) * 0.12) * S(t, 5.5, 6.5);
        const px = b.px * Math.cos(a) - b.py * Math.sin(a);
        const py = b.px * Math.sin(a) + b.py * Math.cos(a);
        x = L(b.bx, px, u) + (u > 0.99 ? Math.sin(t * 25 + i) * 1.4 : 0);
        y = L(b.by, py, u) + (u > 0.99 ? Math.cos(t * 27 + i) * 1.4 : 0);
        s = 1 + Math.sin(u * Math.PI) * 0.35;
        al *= 1 - 0.45 * S(t, 10.2, 11.6);
      }
      if (t > 14.5) al = 0;
      if (al > 0.01) drawBit(b, x, y, s, al, cook);
    });

    // Pasta tossed in pan
    const pp = E(S(t, 10.2, 11.7));
    if (pp > 0 && t < 14.5) {
      ctx.save();
      ctx.rotate(Math.sin(t * 3.2) * 0.2 * S(t, 11.2, 12.2) * (1 - S(t, 12.8, 13.4)));
      const sz = L(1.25, 1, pp);
      ctx.scale(sz, sz);
      pasta(PAN, 235, S(t, 11, 12.8), pp);
      ctx.restore();
    }

    // Wooden spatula
    const sp = S(t, 5.2, 5.9) * (1 - S(t, 12.6, 13.3));
    if (sp > 0) {
      const a = t * 2.4;
      const sx = Math.cos(a) * 110;
      const sy = Math.sin(a) * 80;
      const off = (1 - sp) * 400;
      ctx.save();
      ctx.globalAlpha = sp;
      const hh = ctx.createLinearGradient(sx, sy, sx + 400, sy + 300);
      hh.addColorStop(0, '#c98f55');
      hh.addColorStop(1, '#8a5a2e');
      sh(14, 6, 12, 0.55);
      ctx.strokeStyle = hh;
      ctx.lineWidth = 26;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx + off, sy + off * 0.75);
      ctx.lineTo(sx + 420 + off, sy + 315 + off * 0.75);
      ctx.stroke();

      ctx.translate(sx + off, sy + off * 0.75);
      ctx.rotate(a + 0.8);
      ctx.fillStyle = '#d49c60';
      ctx.beginPath();
      ctx.roundRect(-55, -38, 110, 76, 16);
      ctx.fill();
      nsh();
      ctx.fillStyle = 'rgba(255,230,190,.25)';
      ctx.beginPath();
      ctx.roundRect(-50, -34, 100, 20, 10);
      ctx.fill();
      ctx.restore();
    }

    // Simmer bubbles
    if (playing && inViewport && t > 5.7 && t < 12.8) {
      for (let i = 0; i < 3; i++) {
        const a = R() * 6.28;
        const d = Math.sqrt(R()) * 270;
        bub.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, l: 0, m: 0.35 + R() * 0.4, r: 3 + R() * 7 });
      }
    }
    bub = bub.filter((b) => (b.l += playing && inViewport ? dt : 0) < b.m);
    bub.forEach((b) => {
      const u = b.l / b.m;
      const r = b.r * (0.6 + u);
      ctx.strokeStyle = `rgba(255,235,200,${0.7 * (1 - u)})`;
      ctx.lineWidth = 1.8;
      ctx.fillStyle = `rgba(255,215,140,${0.18 * (1 - u)})`;
      ctx.beginPath();
      ctx.arc(b.x, b.y, r, 0, 7);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = `rgba(255,255,255,${0.8 * (1 - u)})`;
      ctx.beginPath();
      ctx.arc(b.x - r * 0.3, b.y - r * 0.3, r * 0.22, 0, 7);
      ctx.fill();
    });

    // Porcelain serving plate
    ctx.save();
    ctx.translate(700, 0);
    sh(50, 12, 26, 0.65);
    ctx.fillStyle = rg(-80, -80, 50, 0, 0, 310, [
      [0, '#ffffff'],
      [0.85, '#e6e4de'],
      [1, '#bdbbb4']
    ]);
    ctx.beginPath();
    ctx.arc(0, 0, 310, 0, 7);
    ctx.fill();
    nsh();

    ctx.fillStyle = rg(-30, -30, 60, 0, 0, 235, [
      [0, '#f4f3ee'],
      [0.8, '#e9e7e0'],
      [1, '#d2d0c8']
    ]);
    ctx.beginPath();
    ctx.arc(0, 0, 235, 0, 7);
    ctx.fill();

    const pl = E(S(t, 12.8, 14));
    if (pl > 0) {
      ctx.save();
      const ps = L(1.18, 1, pl);
      ctx.scale(ps, ps);
      ctx.globalAlpha = pl;
      ctx.fillStyle = rg(0, 10, 10, 0, 10, 150, [
        [0, 'rgba(0,0,0,.35)'],
        [1, 'rgba(0,0,0,0)']
      ]);
      ctx.beginPath();
      ctx.arc(0, 10, 150, 0, 7);
      ctx.fill();

      pasta(PLT, 205, 0.85, 1);
      ctx.fillStyle = rg(0, 0, 5, 0, 0, 70, [
        [0, 'rgba(200,45,25,.95)'],
        [1, 'rgba(160,25,15,0)']
      ]);
      ctx.beginPath();
      ctx.arc(0, 0, 70, 0, 7);
      ctx.fill();
      ctx.restore();

      [[-30, -10, -0.4], [10, -25, 0.5], [25, 15, 1.5], [-15, 20, 3.4]].forEach((p, i) => {
        const a = S(t, 14.2 + i * 0.25, 14.9 + i * 0.25);
        if (a > 0) {
          ctx.save();
          ctx.translate(p[0], p[1]);
          ctx.scale(a, a);
          leaf(62, 22, p[2]);
          ctx.restore();
        }
      });

      const rpRng = rng(5);
      for (let i = 0; i < 46; i++) {
        const a = rpRng() * 6.28;
        const d = Math.sqrt(rpRng()) * 115;
        const al = S(t, 14.6 + i * 0.03, 15.3 + i * 0.03);
        if (al > 0) {
          ctx.save();
          ctx.globalAlpha = al;
          ctx.translate(Math.cos(a) * d, Math.sin(a) * d);
          ctx.rotate(rpRng() * 6);
          ctx.fillStyle = '#f5e9bd';
          sh(3, 1, 2, 0.4);
          ctx.fillRect(-7, -2, 14, 4);
          ctx.restore();
        }
      }
      nsh();

      const rqRng = rng(9);
      for (let i = 0; i < 40; i++) {
        const a = rqRng() * 6.28;
        const d = Math.sqrt(rqRng()) * 120;
        if (S(t, 15, 15.6) > 0) {
          ctx.fillStyle = 'rgba(20,15,10,.8)';
          ctx.fillRect(Math.cos(a) * d, Math.sin(a) * d, 2.5, 2.5);
        }
      }
    }
    ctx.restore();

    // Rising steam
    if (playing && inViewport && t > 6 && t < 13.8 && stm.length < 60) {
      for (let i = 0; i < 2; i++) {
        const a = R() * 6.28;
        const d = Math.sqrt(R()) * 230;
        stm.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, l: 0, m: 2 + R(), vx: R() * 30 - 10, r: 40 + R() * 40 });
      }
    }
    stm = stm.filter((s) => (s.l += playing && inViewport ? dt : 0) < s.m);
    stm.forEach((s) => {
      const u = s.l / s.m;
      ctx.fillStyle = rg(s.x + s.vx * s.l, s.y - 70 * s.l, 0, s.x + s.vx * s.l, s.y - 70 * s.l, s.r * (1 + u * 1.5), [
        [0, `rgba(255,255,255,${0.2 * Math.sin(u * Math.PI)})`],
        [1, 'rgba(255,255,255,0)']
      ]);
      ctx.beginPath();
      ctx.arc(s.x + s.vx * s.l, s.y - 70 * s.l, s.r * (1 + u * 1.5), 0, 7);
      ctx.fill();
    });

    // Chef's knife
    const kn = 1 - S(t, 3.4, 4.2);
    if (kn > 0) {
      const kk = Math.min(2, Math.floor(c * 3));
      const lt = C(c * 3 - kk);
      const p = TM[kk];
      const kx = p[0] - 70 + lt * 140;
      const ky = p[1] + Math.max(0, Math.sin(t * 14)) * -6 - S(t, 3.4, 4.2) * 500;
      const ks = 1 + 0.04 * Math.sin(t * 14);

      ctx.save();
      ctx.translate(kx, ky);
      ctx.rotate(0.1);
      ctx.scale(ks, ks);
      sh(18, 12, 20, 0.5);
      const bg = ctx.createLinearGradient(-40, 0, 40, 0);
      bg.addColorStop(0, '#f2f4f6');
      bg.addColorStop(0.7, '#aeb4ba');
      bg.addColorStop(1, '#6e747a');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(-40, -170);
      ctx.lineTo(36, -170);
      ctx.lineTo(40, 140);
      ctx.lineTo(-40, 140);
      ctx.closePath();
      ctx.fill();
      nsh();

      ctx.fillStyle = 'rgba(255,255,255,.5)';
      ctx.fillRect(-36, -166, 5, 300);
      ctx.fillStyle = '#1d1b1a';
      ctx.beginPath();
      ctx.roundRect(-34, 140, 68, 160, 16);
      ctx.fill();
      ctx.fillStyle = '#9a9a9a';
      [165, 215, 265].forEach((y) => {
        ctx.beginPath();
        ctx.arc(0, y, 5, 0, 7);
        ctx.fill();
      });
      ctx.restore();
    }

    // Film grade, vignette & grain
    ctx.setTransform(D, 0, 0, D, 0, 0);
    ctx.fillStyle = rg(W * 0.5, H * 0.5, Math.min(W, H) * 0.25, W * 0.5, H * 0.5, Math.max(W, H) * 0.75, [
      [0, 'rgba(0,0,0,0)'],
      [1, 'rgba(0,0,0,.72)']
    ]);
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = rg(W * 0.2, H * 0.1, 0, W * 0.2, H * 0.1, Math.max(W, H), [
      [0, 'rgba(255,190,120,.16)'],
      [1, 'rgba(255,190,120,0)']
    ]);
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.globalCompositeOperation = 'overlay';
    ctx.globalAlpha = 0.16;
    ctx.translate(R() * 256, R() * 256);
    ctx.fillStyle = pat;
    ctx.fillRect(-256, -256, W + 512, H + 512);
    ctx.restore();

    const fo = 1 - S(t, 0, 0.9);
    if (fo > 0) {
      ctx.fillStyle = `rgba(0,0,0,${fo})`;
      ctx.fillRect(0, 0, W, H);
    }

    if (progEl) {
      progEl.style.width = `${(t / TOTAL) * 100}%`;
    }
    updateStageBadge(t);

    if (playing && t < TOTAL) frameId = requestAnimationFrame(frame);
    if (t >= TOTAL) { playing = false; pb.textContent = "Play"; }
  }

  const filmDialog = document.getElementById('filmDialog');
  let frameId = 0;

  function playFilm() {
    cancelAnimationFrame(frameId);
    if (t >= TOTAL) t = 0;
    playing = true;
    pb.textContent = 'Pause';
    last = performance.now();
    frameId = requestAnimationFrame(frame);
  }

  // A resized canvas is blank, so repaint it when the reel is paused
  window.addEventListener('resize', () => {
    if (filmDialog.open && !playing) frame(performance.now());
  });
  filmDialog.addEventListener('click', (e) => { if (e.target === filmDialog) filmDialog.close(); });

  document.getElementById('watch').addEventListener('click', () => {
    filmDialog.showModal();
    resizeCanvas();
    playFilm();
  });
  pb.addEventListener('click', () => {
    if (!playing) return playFilm();
    cancelAnimationFrame(frameId);
    playing = false;
    pb.textContent = 'Play';
  });
  rp.addEventListener('click', () => {
    t = 0;
    bub = [];
    stm = [];
    playFilm();
  });
  document.getElementById('closeFilm').addEventListener('click', () => filmDialog.close());
  filmDialog.addEventListener('close', () => {
    playing = false;
    cancelAnimationFrame(frameId);
  });

  /* =========================================================
     2. BACKUP DRAWINGS (shown only if a photo fails to load)
     ========================================================= */
  function artSVG(key) {
    const r = rng(key.length * 97 + key.charCodeAt(0));
    const at = (rad) => {
      const a = r() * 6.283;
      const d = Math.sqrt(r()) * rad;
      return [200 + Math.cos(a) * d, 150 + Math.sin(a) * d];
    };
    const many = (n, rad, f) => Array.from({ length: n }, () => f(...at(rad), Math.round(r() * 360))).join('');
    const leaf = (x, y, a) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0C14-6 26-20 0-34C-26-20-14-6 0 0Z" fill="#5c9a4a"/>`;
    const disc = (x, y, rad, fill) => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${fill}"/>`;
    const plate = disc(200, 160, 128, 'rgba(0,0,0,.18)') + disc(200, 150, 128, '#fffaf6') + disc(200, 150, 100, '#f1e7e8');
    const art = {
      pomodoro: () => plate +
        many(70, 45, (x, y, a) => `<ellipse cx="${x}" cy="${y}" rx="${28 + a % 22}" ry="${12 + a % 14}" transform="rotate(${a} ${x} ${y})" fill="none" stroke="${a % 3 ? '#f0b64f' : '#dd6b32'}" stroke-width="5"/>`) +
        many(7, 55, (x, y) => disc(x, y, 12, '#d2362c') + disc(x - 3, y - 4, 3, '#ff9a80')) +
        leaf(186, 160, -50) + leaf(204, 154, 40) + leaf(196, 172, 170) +
        many(30, 65, (x, y, a) => `<rect x="${x}" y="${y}" width="8" height="3" rx="1" transform="rotate(${a} ${x} ${y})" fill="#fff3c4"/>`),
      focaccia: () => `<rect x="62" y="56" width="276" height="200" rx="26" fill="#5b3a2e"/><rect x="74" y="62" width="252" height="180" rx="30" fill="#e3a448"/><rect x="88" y="74" width="224" height="156" rx="26" fill="#f2c269"/>` +
        [0, 1, 2].map((j) => [0, 1, 2, 3].map((i) => `<ellipse cx="${122 + i * 52 + (j % 2) * 8}" cy="${104 + j * 48}" rx="15" ry="11" fill="#c98532"/>`).join('')).join('') +
        many(46, 105, (x, y, a) => `<path d="M${x} ${y}l13 3" transform="rotate(${a} ${x} ${y})" stroke="#4d7a3f" stroke-width="4" stroke-linecap="round"/>`) +
        many(34, 100, (x, y) => disc(x, y, 2.4, '#fff')),
      ryeCookies: () => [[145, 112], [262, 118], [198, 202]].map(([x, y]) => disc(x, y + 7, 64, 'rgba(0,0,0,.2)') + disc(x, y, 64, '#9a6540') + disc(x, y, 52, '#ad764c') +
        Array.from({ length: 9 }, () => { const a = r() * 6.28; const d = r() * 45; return `<rect x="${x + Math.cos(a) * d - 7}" y="${y + Math.sin(a) * d - 6}" width="15" height="12" rx="4" fill="#3c1f18"/>`; }).join('')).join(''),
      shakshuka: () => `<rect x="300" y="134" width="90" height="30" rx="14" fill="#2c2430"/>` + disc(200, 158, 128, 'rgba(0,0,0,.2)') + disc(200, 150, 128, '#2c2430') + disc(200, 150, 112, '#c4412c') +
        many(28, 90, (x, y, a) => disc(x, y, 6 + a % 10, a % 2 ? '#a92f24' : '#e0663a')) +
        [[160, 118], [246, 134], [185, 196]].map(([x, y]) => disc(x, y, 34, '#fff6ea') + disc(x + 3, y + 2, 15, '#ffb327') + disc(x - 2, y - 3, 4, '#ffe29a')).join('') +
        many(38, 98, (x, y, a) => disc(x, y, a % 4 + 1.5, a % 3 ? '#6b9c47' : '#fffdf4')),
      milkBread: () => `<rect x="62" y="218" width="276" height="28" rx="12" fill="#8a5a3c"/>` +
        [108, 200, 292].map((x) => `<path d="M${x - 50} 224V140C${x - 50} 62 ${x + 50} 62 ${x + 50} 140V224Z" fill="#c77b33"/><path d="M${x - 40} 224V142C${x - 40} 80 ${x + 40} 80 ${x + 40} 142V224Z" fill="#e39a45"/><path d="M${x - 24} 108Q${x} 88 ${x + 20} 102" fill="none" stroke="#ffd08a" stroke-width="9" stroke-linecap="round"/>`).join(''),
      choux: () => plate + [[155, 122], [250, 128], [200, 192]].map(([x, y]) => disc(x, y + 5, 46, 'rgba(0,0,0,.18)') + disc(x, y, 46, '#d99543') + disc(x, y - 4, 38, '#edb45e') +
        `<path d="M${x - 40} ${y + 8}q10 14 20 0t20 0t20 0t20 0" fill="none" stroke="#fff8e6" stroke-width="12" stroke-linecap="round"/>`).join('') +
        many(60, 92, (x, y) => disc(x, y, 1.8, '#fff'))
    };
    return `<svg class="art" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${art[key]()}</svg>`;
  }

  // Real photos come first; a drawing appears only if a photo cannot load
  document.querySelectorAll('[data-art]').forEach((box) => {
    const img = box.querySelector('img');
    const fallback = () => {
      img.remove();
      box.insertAdjacentHTML('afterbegin', artSVG(box.dataset.art));
    };
    if (img.complete && !img.naturalWidth) fallback();
    else img.addEventListener('error', fallback, { once: true });
  });

  /* =========================================================
     3. THEME, NAVIGATION, SCROLL EFFECTS
     ========================================================= */
  const $ = (id) => document.getElementById(id);
  const $$ = (sel) => [...document.querySelectorAll(sel)];
  const root = document.documentElement;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const themeToggle = $('themeToggle');
  const labelTheme = () => themeToggle.setAttribute('aria-label', `Switch to ${root.dataset.theme === 'dark' ? 'light' : 'dark'} theme`);
  themeToggle.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('ember-theme', root.dataset.theme); } catch (e) { /* storage blocked */ }
    labelTheme();
  });
  labelTheme();

  const navToggle = $('navToggle');
  const drawer = $('mobileDrawer');
  function setMenu(open) {
    drawer.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  navToggle.addEventListener('click', () => setMenu(!drawer.classList.contains('open')));
  $$('.mobile-link').forEach((link) => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('click', (e) => { if (!$('siteHeader').contains(e.target)) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('open')) {
      setMenu(false);
      navToggle.focus();
    }
  });

  const sections = $$('section[id]');
  function onScroll() {
    const max = root.scrollHeight - window.innerHeight;
    $('scrollBar').style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    $('siteHeader').classList.toggle('scrolled', window.scrollY > 40);
    $('toTop').classList.toggle('show', window.scrollY > 700);
    let current = 'opening';
    sections.forEach((sec) => { if (sec.getBoundingClientRect().top <= 160) current = sec.id; });
    if (max > 0 && window.scrollY >= max - 2) current = sections[sections.length - 1].id;
    $$('.nav-link').forEach((l) => l.classList.toggle('active', l.getAttribute('href') === `#${current}`));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
  $('toTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }));

  if ('IntersectionObserver' in window) {
    const seen = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      seen.unobserve(en.target);
    }), { rootMargin: '0px 0px -40px' });
    $$('.reveal').forEach((el, i) => {
      el.style.setProperty('--d', `${(i % 3) * 90}ms`);
      seen.observe(el);
    });
  } else {
    $$('.reveal').forEach((el) => el.classList.add('in'));
  }

  if (!calm) {
    // Hero parallax and card spotlight follow the pointer
    const stage = $('stage');
    stage.addEventListener('pointermove', (e) => {
      const b = stage.getBoundingClientRect();
      stage.style.setProperty('--px', ((e.clientX - b.left) / b.width - 0.5).toFixed(3));
      stage.style.setProperty('--py', ((e.clientY - b.top) / b.height - 0.5).toFixed(3));
    });
    stage.addEventListener('pointerleave', () => {
      stage.style.setProperty('--px', 0);
      stage.style.setProperty('--py', 0);
    });
    $$('.recipe-card, .editorial-card').forEach((card) => card.addEventListener('pointermove', (e) => {
      const b = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - b.left}px`);
      card.style.setProperty('--my', `${e.clientY - b.top}px`);
    }));
    $$('[data-count]').forEach((el) => {
      const end = Number(el.dataset.count);
      const start = performance.now();
      const step = (now) => {
        el.textContent = Math.round(end * Math.min(1, (now - start) / 1100));
        if (now - start < 1100) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  /* =========================================================
     4. RECIPE DATA
     Each ingredient: [metric amount, unit, US amount, US unit, name]
     ========================================================= */
  const RECIPES = {
    pomodoro: {
      category: 'Stovetop, 20 minutes',
      title: 'Skillet Pomodoro & Aged Parmigiano',
      yield: [2, 'servings'],
      ing: [
        [220, 'g', 8, 'oz', 'bronze-die spaghetti or tagliolini'],
        [450, 'g', 1, 'lb', 'ripe plum or vine tomatoes, diced'],
        [80, 'g', 0.5, 'cup', 'red onion, finely diced'],
        [3, '', 3, '', 'garlic cloves, thinly sliced'],
        [45, 'ml', 3, 'tbsp', 'extra-virgin olive oil'],
        [45, 'g', 0.5, 'cup', 'Parmigiano-Reggiano, finely grated'],
        [12, '', 12, '', 'basil leaves'],
        'Freshly cracked black pepper, to taste'
      ],
      steps: [
        ['Warm the oil in a wide cast-iron skillet over medium-low heat. Sweat the onion and garlic until translucent, not browned.', 4],
        ['Add the tomatoes and a pinch of salt. Simmer over medium heat until jammy.', 9],
        ['Boil the pasta in salted water until 2 minutes short of al dente. Save a cup of the pasta water.'],
        ['Move the pasta into the skillet with a splash of pasta water. Off the heat, toss hard with the cheese and torn basil until glossy.']
      ]
    },
    focaccia: {
      category: 'Baking, about 3½ hours',
      title: '78% Hydration Rosemary Focaccia',
      yield: [1, '23×33 cm (9×13 in) pan'],
      ing: [
        [500, 'g', 4, 'cup', 'bread flour (12.5%+ protein)'],
        [390, 'g', 1.667, 'cup', 'warm water (27°C / 80°F)'],
        [11, 'g', 2, 'tsp', 'fine sea salt'],
        [4, 'g', 1.25, 'tsp', 'instant dry yeast'],
        [45, 'g', 3.5, 'tbsp', 'olive oil (a third for the dough, the rest for the pan)'],
        [2, '', 2, '', 'rosemary sprigs'],
        'Flaky sea salt, for the top'
      ],
      steps: [
        ['Whisk the water, yeast and a third of the oil. Stir in the flour and salt until no dry pockets remain. Cover and rest.', 30],
        ['Do 3 sets of wet-hand coil folds, 25 minutes apart, until smooth and elastic.', 25],
        ['Move to an oiled pan, stretch gently to the corners and proof until bubbly, 60–75 minutes.', 60],
        ['Dimple deeply with oiled fingers, scatter rosemary and salt, and bake at {temp} until deep golden, 20–24 minutes.', 20]
      ],
      temp: ['230°C', '450°F']
    },
    ryeCookies: {
      category: 'Pastry, 45 minutes',
      title: 'Brown Butter & Dark Rye Sablés',
      yield: [18, 'cookies'],
      ing: [
        [170, 'g', 0.75, 'cup', 'unsalted butter, to brown'],
        [150, 'g', 0.75, 'cup', 'dark brown sugar, packed'],
        [65, 'g', 0.333, 'cup', 'caster sugar'],
        [1, '', 1, '', 'large egg'],
        [1, '', 1, '', 'egg yolk'],
        [140, 'g', 1.125, 'cup', 'plain (all-purpose) flour'],
        [85, 'g', 0.667, 'cup', 'dark rye flour'],
        [3, 'g', 0.5, 'tsp', 'baking soda'],
        [3, 'g', 0.5, 'tsp', 'fine sea salt'],
        [180, 'g', 6, 'oz', '70% dark chocolate, chopped'],
        'Smoked sea salt, to finish'
      ],
      steps: [
        ['Melt the butter over medium heat, swirling until the milk solids are golden and smell nutty. Cool.', 10],
        ['Whisk the sugars, egg and yolk into the butter until glossy and pale.'],
        ['Fold in both flours, the baking soda, fine salt and chocolate.'],
        ['Scoop 45 g (3 tbsp) balls onto lined trays. Bake at {temp} for 11–13 minutes until the edges set, then top with smoked salt.', 11]
      ],
      temp: ['180°C', '350°F']
    },
    shakshuka: {
      category: 'Stovetop, 35 minutes',
      title: 'Smoky Skillet Shakshuka',
      yield: [2, 'servings'],
      ing: [
        [30, 'ml', 2, 'tbsp', 'olive oil'],
        [1, '', 1, '', 'onion, sliced'],
        [1, '', 1, '', 'red pepper, sliced'],
        [3, '', 3, '', 'garlic cloves, sliced'],
        [1, 'tsp', 1, 'tsp', 'ground cumin'],
        [2, 'tsp', 2, 'tsp', 'smoked paprika'],
        [400, 'g', 14, 'oz', 'canned chopped tomatoes'],
        [4, '', 4, '', 'eggs'],
        [40, 'g', 0.333, 'cup', 'feta, crumbled'],
        'Parsley, chilli flakes and salt, to taste'
      ],
      steps: [
        ['Cook the onion and pepper in the oil until soft.', 10],
        ['Stir in the garlic and spices for 1 minute.', 1],
        ['Add the tomatoes and salt. Simmer until thick.', 10],
        ['Make hollows, crack in the eggs, cover and cook gently until the whites and yolks reach your liking (firm for food safety).', 8],
        ['Scatter with feta and parsley and serve with bread.']
      ]
    },
    milkBread: {
      category: 'Baking, about 4 hours',
      title: 'Soft Tangzhong Milk Bread',
      yield: [1, '23×13 cm (9×5 in) loaf'],
      ing: [
        [25, 'g', 3, 'tbsp', 'bread flour, for the paste'],
        [125, 'g', 0.5, 'cup', 'milk, for the paste'],
        [350, 'g', 2.75, 'cup', 'bread flour'],
        [50, 'g', 0.25, 'cup', 'sugar'],
        [7, 'g', 1.25, 'tsp', 'fine salt'],
        [7, 'g', 2.25, 'tsp', 'instant dry yeast'],
        [1, '', 1, '', 'large egg'],
        [60, 'g', 0.25, 'cup', 'milk, for the dough'],
        [40, 'g', 3, 'tbsp', 'soft butter']
      ],
      steps: [
        ['Whisk the paste flour and milk over low heat until thick like pudding. Cool.'],
        ['Knead the paste with everything except the butter, then work in the butter until stretchy.', 12],
        ['Cover and let rise until doubled.', 75],
        ['Divide in three, roll up each piece and set in a greased tin. Proof until just above the rim.', 50],
        ['Brush with milk and bake at {temp} for 30–35 minutes. Cool before slicing.', 30]
      ],
      temp: ['180°C', '350°F']
    },
    choux: {
      category: 'Pastry, 75 minutes',
      title: 'Vanilla Cream Choux Puffs',
      yield: [18, 'puffs'],
      ing: [
        [125, 'g', 0.5, 'cup', 'water'],
        [125, 'g', 0.5, 'cup', 'milk'],
        [115, 'g', 0.5, 'cup', 'butter'],
        [5, 'g', 1, 'tsp', 'sugar'],
        [3, 'g', 0.5, 'tsp', 'salt'],
        [140, 'g', 1.125, 'cup', 'plain flour'],
        [250, 'g', 5, '', 'eggs, beaten'],
        [300, 'ml', 1.25, 'cup', 'cold whipping cream'],
        [30, 'g', 0.25, 'cup', 'icing sugar'],
        [1, 'tsp', 1, 'tsp', 'vanilla extract']
      ],
      steps: [
        ['Bring the water, milk, butter, sugar and salt to a boil.'],
        ['Off the heat, stir in the flour, then cook until a film forms on the pan.', 2],
        ['Cool slightly and beat in the eggs a little at a time until the paste falls in a V shape.'],
        ['Pipe mounds and bake at {temp1} without opening the oven.', 15],
        ['Lower to {temp2} and bake until crisp and deep golden. Pierce each and cool.', 20],
        ['Whip the cream with icing sugar and vanilla, and pipe into the shells.']
      ],
      temp1: ['200°C', '400°F'],
      temp2: ['170°C', '340°F']
    }
  };

  /* =========================================================
     5. RECIPE SEARCH + FILTERS
     ========================================================= */
  let category = 'All recipes';
  const search = $('recipeSearch');
  function applyFilters() {
    const q = search.value.trim().toLowerCase();
    let count = 0;
    $$('.recipe-card').forEach((card) => {
      const recipe = RECIPES[card.querySelector('[data-recipe]').dataset.recipe];
      const text = `${card.textContent} ${recipe.ing.map((i) => (typeof i === 'string' ? i : i[4])).join(' ')}`.toLowerCase();
      card.hidden = (category !== 'All recipes' && category !== card.dataset.category) || !text.includes(q);
      if (!card.hidden) {
        count++;
        card.classList.add('in');
      }
    });
    $('resultCount').textContent = `${count} ${count === 1 ? 'recipe' : 'recipes'}`;
    $('emptyState').hidden = count > 0;
  }
  function setCategory(name) {
    category = name;
    $$('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === name)));
    applyFilters();
  }
  $$('[data-filter]').forEach((b) => b.addEventListener('click', () => setCategory(b.dataset.filter)));
  search.addEventListener('input', applyFilters);
  $('clearSearch').addEventListener('click', () => {
    search.value = '';
    setCategory('All recipes');
  });

  /* =========================================================
     6. KITCHEN TIMER
     ========================================================= */
  let total = 600;
  let left = 600;
  let endAt = 0;
  let tick = 0;
  let audio = null;
  const clockText = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  function paintTimer() {
    const running = tick !== 0;
    $('clock').textContent = left ? clockText(left) : 'Time’s up';
    $('timerStart').textContent = running ? 'Pause' : left && left < total ? 'Resume' : 'Start';
    const chip = $('timerChip');
    chip.hidden = !(running || (left === 0));
    chip.textContent = left ? `⏱ ${clockText(left)}` : '⏰ Time’s up';
    chip.classList.toggle('done', left === 0);
  }
  function beep() {
    if (!audio) return;
    [0, 0.35, 0.7].forEach((d) => {
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.25, audio.currentTime + d);
      g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + d + 0.28);
      o.connect(g).connect(audio.destination);
      o.start(audio.currentTime + d);
      o.stop(audio.currentTime + d + 0.3);
    });
  }
  function stopTimer() {
    clearInterval(tick);
    tick = 0;
  }
  function runTimer() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC && !audio) audio = new AC();
    if (audio) audio.resume();
    if (!left) left = total;
    stopTimer();
    endAt = Date.now() + left * 1000;
    tick = setInterval(() => {
      left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      if (!left) {
        stopTimer();
        beep();
      }
      paintTimer();
    }, 250);
    paintTimer();
  }
  function setTimer(min) {
    const m = Math.min(600, Math.max(1, Math.round(Number(min)) || 1));
    stopTimer();
    total = left = m * 60;
    paintTimer();
  }
  $('timerStart').addEventListener('click', () => {
    if (!tick) return runTimer();
    stopTimer();
    paintTimer();
  });
  $('timerReset').addEventListener('click', () => {
    stopTimer();
    left = total;
    paintTimer();
  });
  $('timerMin').addEventListener('input', (e) => { if (e.target.value) setTimer(e.target.value); });
  $$('[data-min]').forEach((b) => b.addEventListener('click', () => {
    $('timerMin').value = b.dataset.min;
    setTimer(b.dataset.min);
  }));
  $('timerChip').addEventListener('click', () => {
    $('clock').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    if (!left) {
      left = total;
      paintTimer();
    }
  });
  paintTimer();

  /* =========================================================
     7. RECIPE DIALOG: UNITS, SCALING, CHECKLIST, STEP TIMERS
     ========================================================= */
  const modal = $('recipeModal');
  let key = 'pomodoro';
  let unit = 'metric';
  let scale = 1;
  const done = new Set();

  function amount(value, u) {
    if (u === 'g' || u === 'ml') return String(Math.round(value * 10) / 10);
    const whole = Math.floor(value + 0.01);
    const rest = value - whole;
    const fracs = [[0, ''], [0.125, '⅛'], [0.25, '¼'], [0.333, '⅓'], [0.375, '⅜'], [0.5, '½'], [0.625, '⅝'], [0.667, '⅔'], [0.75, '¾'], [0.875, '⅞'], [1, '']];
    const [f, sym] = fracs.reduce((a, b) => (Math.abs(b[0] - rest) < Math.abs(a[0] - rest) ? b : a));
    const n = whole + (f === 1 ? 1 : 0);
    return `${n || ''}${sym}` || '0';
  }

  function renderRecipe() {
    const r = RECIPES[key];
    const us = unit === 'us';
    $('modalCategory').textContent = r.category;
    $('modalTitle').textContent = r.title;
    const made = r.yield[0] * scale;
    const label = made === 1 ? r.yield[1].replace(/s$/, '') : r.yield[1];
    const pans = r.yield[0] === 1 && made !== 1 ? r.yield[1].replace('pan', 'pans').replace('loaf', 'loaves') : label;
    $('modalNote').textContent = `Makes ${amount(made, '')} × ${pans}.${scale !== 1 ? ' Cooking times stay about the same if you keep the same pan and portion sizes.' : ''}`.replace(/Makes (\d+) × (servings?|cookies?|puffs?)/, 'Makes $1 $2');

    const row = (id, text) => `<li><label><input type="checkbox" data-id="${id}"${done.has(id) ? ' checked' : ''}><span>${text}</span></label></li>`;
    $('modalIngredients').innerHTML = r.ing.map((i, n) => {
      if (typeof i === 'string') return row(`${key}-i${n}`, i);
      const [q, u] = us ? [i[2], i[3]] : [i[0], i[1]];
      const unitText = u === 'cup' && q * scale > 1 ? 'cups' : u;
      return row(`${key}-i${n}`, `<b>${amount(q * scale, u)} ${unitText}</b> ${i[4]}`);
    }).join('');

    $('modalSteps').innerHTML = r.steps.map(([text, min], n) => {
      const t = text.replace(/\{(temp\d?)\}/g, (m, k) => r[k][us ? 1 : 0]);
      const timer = min ? `<button type="button" class="step-timer" data-step="${min}">Start ${min}-minute timer</button>` : '';
      const id = `${key}-s${n}`;
      return `<li><label><input type="checkbox" data-id="${id}"${done.has(id) ? ' checked' : ''}><span>${t}</span></label>${timer}</li>`;
    }).join('');
  }

  $$('[data-recipe]').forEach((btn) => btn.addEventListener('click', () => {
    key = btn.dataset.recipe;
    scale = 1;
    press('.scale-btn', (b) => b.dataset.scale === '1');
    renderRecipe();
    modal.showModal();
    modal.querySelector('.modal-card').scrollTop = 0;
  }));

  function press(sel, match) {
    $$(sel).forEach((b) => {
      b.classList.toggle('active', match(b));
      b.setAttribute('aria-pressed', String(match(b)));
    });
  }
  $$('.unit-btn').forEach((btn) => btn.addEventListener('click', () => {
    unit = btn.dataset.unit;
    press('.unit-btn', (b) => b === btn);
    renderRecipe();
  }));
  $$('.scale-btn').forEach((btn) => btn.addEventListener('click', () => {
    scale = Number(btn.dataset.scale);
    press('.scale-btn', (b) => b === btn);
    renderRecipe();
  }));
  modal.addEventListener('change', (e) => {
    if (!e.target.dataset.id) return;
    done[e.target.checked ? 'add' : 'delete'](e.target.dataset.id);
  });
  modal.addEventListener('click', (e) => {
    if (e.target === modal) return modal.close();
    const b = e.target.closest('.step-timer');
    if (!b) return;
    $('timerMin').value = b.dataset.step;
    setTimer(b.dataset.step);
    runTimer();
    $$('.step-timer').forEach((x) => { x.textContent = `Start ${x.dataset.step}-minute timer`; });
    b.textContent = 'Timer running';
  });
  $('modalClose').addEventListener('click', () => modal.close());

  /* =========================================================
     8. BAKER'S CALCULATOR
     ========================================================= */
  const fields = ['inFlour', 'inWater', 'inSalt', 'inYeast', 'inFat'].map($);
  const presets = $$('.preset-btn');

  function updateCalc() {
    const notes = [];
    const [flour, water, salt, yeast, fat] = fields.map((f) => {
      const v = parseFloat(f.value);
      const max = Number(f.max);
      if (!(v >= 0)) return 0;
      if (v > max) {
        notes.push(`${f.closest('label').querySelector('span').textContent} is capped at ${max}.`);
        return max;
      }
      return v;
    });
    const grams = [flour, flour * water / 100, flour * salt / 100, flour * yeast / 100, flour * fat / 100];
    ['outFlour', 'outWater', 'outSalt', 'outYeast', 'outFat'].forEach((id, i) => {
      $(id).textContent = `${i === 2 || i === 3 ? grams[i].toFixed(1) : Math.round(grams[i])} g`;
    });
    $('outTotal').textContent = `${Math.round(grams.reduce((a, b) => a + b, 0))} g`;
    if (!flour) notes.push('Enter a flour weight to see amounts.');
    if (presets[3].classList.contains('active')) notes.push('For brioche, the “water” is usually eggs and milk.');
    $('calcNote').textContent = notes.join(' ');
  }
  fields.forEach((f) => f.addEventListener('input', () => {
    presets.forEach((b) => b.classList.remove('active'));
    updateCalc();
  }));
  presets.forEach((btn) => btn.addEventListener('click', () => {
    presets.forEach((b) => b.classList.toggle('active', b === btn));
    ['flour', 'water', 'salt', 'yeast', 'fat'].forEach((k, i) => { fields[i].value = btn.dataset[k]; });
    updateCalc();
  }));
  updateCalc();

  /* =========================================================
     9. CUPS <-> GRAMS
     ========================================================= */
  const item = $('convItem');
  const cups = $('convCups');
  const grams = $('convGrams');
  const toGrams = () => { grams.value = cups.value === '' ? '' : Math.round(Math.max(0, cups.value) * item.value); };
  item.addEventListener('change', toGrams);
  cups.addEventListener('input', toGrams);
  grams.addEventListener('input', () => {
    cups.value = grams.value === '' ? '' : Math.round(Math.max(0, grams.value) / item.value * 100) / 100;
  });
})();
