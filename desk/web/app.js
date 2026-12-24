'use strict';
(async () => {
  const $ = s => document.querySelector(s), { N, F, star, ease, r } = FIG, { sin, cos, min, max, floor, PI } = Math;
  const h = (tag, o = {}, ...kids) => { const e = document.createElement(tag); for (const k in o) k.startsWith('on') ? e.addEventListener(k.slice(2), o[k]) : o[k] != null && e.setAttribute(k, o[k]); e.append(...kids.flat().filter(x => x != null)); return e; };
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), phone = () => innerWidth < 760;
  const web = u => /^https:\/\//.test(u || '') ? u : null;

  let D; try { const q = await fetch('/folio/apps.json'); if (!q.ok) throw 0; D = await q.json(); } catch { $('#sum').textContent = 'The list of apps didn’t load. Reload to try again.'; D = { ship: '~nosfyl', apps: [] }; }
  const apps = D.apps, W = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
  $('h1 a').textContent = D.ship.length > 28 ? D.ship.slice(0, 7) + '_' + D.ship.slice(-6) : D.ship; document.title = 'Folio · ' + D.ship;
  if (apps.length) $('#sum').replaceChildren(`${W[apps.length] || apps.length} app${apps.length > 1 ? 's' : ''} for a computer you own.`, h('a', { href: 'https://urbit.org', target: '_blank', rel: 'noopener' }, 'What’s Urbit?'));

  /* ---- the words ---- */
  async function copy(b, s) {
    try { await navigator.clipboard.writeText(s); } catch { const a = h('textarea', { style: 'position:fixed;opacity:0' }); a.value = s; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); b.focus(); }
    b.classList.add('ok'); b.lastChild.textContent = 'Copied'; clearTimeout(b.wait); b.wait = setTimeout(() => { b.classList.remove('ok'); b.lastChild.textContent = 'Copy'; }, 1600);
  }
  const parts = [$('#star')];
  for (const a of apps) {
    const cmd = `|install ${D.ship} %${a.desk}`, meta = h('div', { class: 'meta' }, web(a.source) ? h('a', { href: a.source, target: '_blank', rel: 'noopener' }, 'Source') : null, h('span', { title: 'Updated' }, `${a.version}, ${new Date(a.updated * 1000).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}`));
    const s = h('section', { class: 'app', id: a.desk }, h('div', {}, h('h2', {}, '%' + a.desk), h('p', {}, a.info), h('button', { class: 'get', title: 'Paste it in your ship’s dojo', onclick: e => copy(e.currentTarget, cmd) }, h('code', {}, cmd), h('i', { 'aria-live': 'polite' }, 'Copy')), meta));
    $('main').append(s); parts.push(s);
    // it has a page outside /apps: a link, if that's open to anyone
    if (a.page && /^\/(?!\/)/.test(a.page)) fetch(a.page, { redirect: 'manual', credentials: 'omit' }).then(q => { if (q.ok) meta.prepend(h('a', { href: a.page, target: '_blank' }, 'Open')); }).catch(() => { });
  }
  const go = i => parts[max(0, min(parts.length - 1, i))].scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' });
  const link = (i, ...kids) => h('a', { href: i ? '#' + apps[i - 1].desk : '#', onclick: e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); go(i); } }, ...kids);
  const rail = parts.map((_, i) => link(i, h('span', {}, i ? '%' + apps[i - 1].desk : D.ship), h('i'))); if (apps.length) $('#rail').append(...rail);

  /* ---- orbits: rings from the middle out, apps spread over the sky ---- */
  const step = [1, 2, 3, 5, 7].filter(k => { let a = apps.length, b = k; while (b) [a, b] = [b, a % b]; return a === 1; }).pop() || 1; // neighbours in the sky aren't neighbours in orbit
  const moons = apps.map((a, i) => { const el = link(i + 1, h('span', {}, '%' + a.desk)); $('#orbits').append(el); return { el, ring: (i * step + 1) % apps.length, at: apps.length > 1 ? 24 + i * 132 / (apps.length - 1) : 60 }; });

  /* ---- the points ---- */
  const cv = $('#sky'), g = cv.getContext('2d'); let w, H, dpr, spots = [];
  const TONE = Array.from({ length: 24 }, (_, i) => { const b = i / 23, m = (a, z, k) => a.map((v, j) => Math.round(v + (z[j] - v) * k)); return `rgb(${b < .62 ? m([4, 14, 4], [44, 254, 16], (b / .62) ** 1.15) : m([44, 254, 16], [232, 255, 228], (b - .62) / .38)})`; });
  const glow = document.createElement('canvas'); glow.width = glow.height = 32; { const q = glow.getContext('2d'), c = q.createRadialGradient(16, 16, 0, 16, 16, 16); c.addColorStop(0, '#2cfe1030'); c.addColorStop(1, '#2cfe1000'); q.fillStyle = c; q.fillRect(0, 0, 32, 32); }
  function size() {
    w = innerWidth; H = innerHeight; dpr = min(2, devicePixelRatio || 1); cv.width = w * dpr; cv.height = H * dpr;
    const side = phone() ? { x: w * .47, y: H * .27, s: min(w * .42, H * .3) } : { x: w * .69, y: H * .5, s: min(w * .262, H * .56) };
    spots = parts.map((_, i) => i ? side : { x: w / 2, y: H * (phone() ? .55 : .6), s: phone() ? min(w * .92, H * .5) : min(w * .47, H * .8) });
  }
  size();
  const sky = () => ({ x: w / 2 / spots[0].s, y: spots[0].y / spots[0].s }), figs = parts.map(() => F.dust());
  star(sky).then(f => { figs[0] = f; if (calm.matches) draw(); });
  apps.forEach((a, i) => { // the first look needs only its own; the rest a moment later
    if (Object.hasOwn(F, a.desk) && a.desk !== 'icon' && a.desk !== 'dust') setTimeout(() => { figs[i + 1] = F[a.desk](); if (calm.matches) draw(); }, 30 * i);
    else { const img = new Image(); img.onload = () => { figs[i + 1] = F.icon(img); if (calm.matches) draw(); }; img.src = '/folio/icon/' + a.desk; }
  });

  const born = performance.now(), A = [0, 0, 0], B = [0, 0, 0], mouse = { x: 0, y: 0, tx: 0, ty: 0 }; let now = -1, tops = [], use = N, took = 0, runs = 0;
  const measure = () => { tops = parts.map(p => p.offsetTop); };
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse.tx = e.clientX / w - .5; mouse.ty = e.clientY / H - .5; } });
  function draw() {
    const t = calm.matches ? 3 : (performance.now() - born) / 1000 + 3, y = scrollY; let i = 0; while (i < tops.length - 1 && y >= tops[i + 1] - 1) i++;
    const f = i < tops.length - 1 ? max(0, min(1, (y - tops[i]) / (tops[i + 1] - tops[i]))) : 0, p = i + f, m = calm.matches ? +(f > .5) : max(0, min(1, (f - .12) / .76)), on = Math.round(p);
    if (on !== now) { now = on; rail.forEach((a, k) => { a.classList.toggle('on', k === on); k === on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); history.replaceState(history.state, '', on ? '#' + apps[on - 1].desk : location.pathname); }
    mouse.x += (mouse.tx - mouse.x) * .06; mouse.y += (mouse.ty - mouse.y) * .06;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#020502'; g.fillRect(0, 0, w, H);
    const s0 = spots[i], s1 = spots[min(i + 1, spots.length - 1)], here = i === 0 ? 1 - ease(m * 1.5) : 0; heavens(t, here);
    const from = figs[i], to = m > 0 && i + 1 < figs.length ? figs[i + 1] : null, born1 = calm.matches ? 1 : ease((t - 3) / 1.8), dot = phone() ? 1.4 : max(1.5, min(2.4, w / 780));
    for (let k = 0; k < use; k++) {
      from(k, t, A); let x = s0.x + A[0] * s0.s, yy = s0.y + A[1] * s0.s, b = A[2];
      if (to) {
        const e = ease(m * 1.55 - r(k, 3) * .55);
        if (e > 0) { to(k, t, B); const x1 = s1.x + B[0] * s1.s, y1 = s1.y + B[1] * s1.s, up = sin(e * PI), dx = x1 - x, dy = y1 - yy, z = (r(k, 2) - .5) * .7 * up; x += dx * e - dy * z + (r(k, 0) - .5) * 60 * up; yy += dy * e + dx * z + (r(k, 1) - .5) * 60 * up; b += (B[2] - b) * e; b *= 1 - up * .3; }
      }
      if (born1 < 1) { const q = 1 - ease(born1 * 1.6 - r(k, 1) * .6); x += (r(k, 0) - .5) * w * q * .5; yy -= r(k, 2) * H * .5 * q; b *= 1 - q; }
      const deep = (r(k, 2) - .5) * 5; x += mouse.x * (14 + deep); yy += mouse.y * (10 + deep);
      if (b < .03 || x < -4 || yy < -4 || x > w + 4 || yy > H + 4) continue;
      const c = min(23, floor(b * 23.9)); if (b > .86) g.drawImage(glow, x - 9, yy - 9, 18, 18);
      g.fillStyle = TONE[c]; const z = b > .86 ? dot * 1.35 : dot; g.fillRect(x - z / 2, yy - z / 2, z, z);
    }
  }
  function heavens(t, k) { // rings, horizon and the apps on them
    const s = spots[0], ox = mouse.x * 14, oy = mouse.y * 10, n = apps.length; $('#orbits').style.visibility = k > .02 ? '' : 'hidden'; if (k <= .02) return;
    const most = min(s.y - 34, phone() ? H * .46 : H * .55), wide = min(w * (phone() ? .47 : .455), s.s * 1.25), ring = i => { const q = n > 1 ? i / (n - 1) : .5; return [s.s * .47 + (wide - s.s * .47) * q, s.s * .3 + (most - s.s * .3) * q]; };
    g.save(); g.lineWidth = 1; g.strokeStyle = '#2cfe10';
    for (let i = 0; i < n; i++) { const [a, b] = ring(i); g.globalAlpha = k * .3; g.beginPath(); g.ellipse(s.x + ox, s.y + oy, a, b, 0, PI, 0); g.stroke(); g.globalAlpha = k * .07; g.beginPath(); g.ellipse(s.x + ox, s.y + oy, a, b, 0, 0, PI); g.stroke(); }
    const d = g.createLinearGradient(0, s.y - 90, 0, s.y); d.addColorStop(0, '#2cfe1000'); d.addColorStop(1, '#2cfe1024'); g.globalAlpha = k; g.fillStyle = d; g.fillRect(0, s.y - 90 + oy, w, 90); g.globalAlpha = k * .35; g.fillStyle = '#2cfe10'; g.fillRect(0, s.y + oy, w, 1); g.restore();
    for (const [i, o] of moons.entries()) {
      const [a, b] = ring(o.ring), q = (o.at + 5 * sin(t * .11 + i * 1.7)) * PI / 180, x = s.x + ox + a * cos(q), y = s.y + oy - b * sin(q), left = x > w - 24 - (o.wide ||= o.el.offsetWidth || 90) || (cos(q) < -.2 && x > o.wide + 24);
      o.el.classList.toggle('l', left); o.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; o.el.style.opacity = k;
    }
  }
  measure(); addEventListener('resize', () => { size(); for (const o of moons) o.wide = 0; measure(); if (calm.matches) draw(); });
  document.fonts && document.fonts.ready.then(() => { for (const o of moons) o.wide = 0; measure(); if (calm.matches) draw(); });
  if (calm.matches) addEventListener('scroll', draw, { passive: true });
  const at = apps.findIndex(a => '#' + a.desk === location.hash) + 1; if (at) parts[at].scrollIntoView({ behavior: 'instant' });
  addEventListener('hashchange', () => { const i = apps.findIndex(a => '#' + a.desk === location.hash) + 1; go(i); });
  addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[e.key]; if (!d || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); go(Math.round(now) + d); });
  const loop = () => {
    if (!calm.matches) { const z = performance.now(); draw(); took += performance.now() - z; if (++runs === 40) { if (took / runs > 11 && use > 1800) use = floor(use * .75); took = runs = 0; } } // a slow machine gets fewer points
    requestAnimationFrame(loop);
  }; draw(); loop();
})();
