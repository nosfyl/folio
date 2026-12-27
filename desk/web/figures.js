/* What the points can be. A figure is (i, t, o): where point i of N is at t seconds, as
   o = [x, y, brightness], in a box from -1 to 1 across and about -.7 to .7 down. An app
   without a figure here is drawn from its own icon, so a new one needs nothing. */
'use strict';
const FIG = (() => {
  const TAU = Math.PI * 2, { sin, cos, abs, floor, min, max, hypot } = Math;
  const N = innerWidth < 760 ? 2600 : 5400;
  let seed = 7; const rnd = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
  const R = Float32Array.from({ length: N * 4 }, rnd), r = (i, k) => R[i * 4 + k]; // four numbers that belong to each point
  const hash = (a, b) => { const v = sin(a * 127.1 + b * 311.7) * 43758.5453; return v - floor(v); };
  const ease = x => { x = min(1, max(0, x)); return x * x * (3 - 2 * x); };

  // outlines: points spread evenly along lines, each with a brightness and a tag
  const line = (x0, y0, x1, y1, b = .6, k = 0, w = 1) => ({ n: hypot(x1 - x0, y1 - y0) * w, at: u => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u], b, k });
  const rect = (x, y, w, h, b, k, d) => [line(x, y, x + w, y, b, k, d), line(x + w, y, x + w, y + h, b, k, d), line(x + w, y + h, x, y + h, b, k, d), line(x, y + h, x, y, b, k, d)];
  const arc = (x, y, rx, ry = rx, b = .6, k = 0, a = 0, z = TAU, w = 1) => ({ n: (rx + ry) / 2 * abs(z - a) * w, at: u => [x + rx * cos(a + (z - a) * u), y + ry * sin(a + (z - a) * u)], b, k });
  const fill = (x, y, w, h, b, k, d) => ({ n: d, at: (u, i) => [x + w * r(i, 0), y + h * r(i, 1)], b, k });
  function trace(...parts) {
    const segs = parts.flat(9), sum = segs.reduce((n, s) => n + s.n, 0), P = new Float32Array(N * 4), order = Array.from({ length: N }, (_, i) => i).sort((a, b) => r(a, 3) - r(b, 3));
    let s = 0, from = 0;
    for (let j = 0; j < N; j++) { const u = (j + .5) / N * sum; while (s < segs.length - 1 && u > from + segs[s].n) from += segs[s++].n; const i = order[j], q = segs[s].at((u - from) / segs[s].n, i); P.set([q[0], q[1], segs[s].b, segs[s].k], i * 4); }
    return P;
  }
  const still = P => (i, t, o) => { i *= 4; o[0] = P[i]; o[1] = P[i + 1]; o[2] = P[i + 2]; return P[i + 3]; };

  // points taken from a picture, more of them where it's brightest
  function sample(img, box, invert) {
    const S = 150, c = document.createElement('canvas'), w = img.naturalWidth || 256, h = img.naturalHeight || 256, k = S / max(w, h); c.width = c.height = S;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, (S - w * k) / 2, (S - h * k) / 2, w * k, h * k);
    const d = g.getImageData(0, 0, S, S).data, lum = j => (d[j] * .3 + d[j + 1] * .59 + d[j + 2] * .11) * d[j + 3] / 65025;
    const px = [], corner = ((S * 14 + 14) | 0) * 4, bg = invert ? 0 : lum(corner); let sum = 0;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const v = abs(lum((y * S + x) * 4) - bg); if (v > .12) { sum += v; px.push([x, y, v, sum]); } }
    const P = new Float32Array(N * 4); if (!px.length) return P;
    for (let i = 0, a = 0; i < N; i++) { const want = (i + .5) / N * sum; while (a < px.length - 1 && px[a][3] < want) a++; const q = px[a]; P.set([((q[0] + r(i, 0)) / S - .5) * 2 * box, ((q[1] + r(i, 1)) / S - .5) * 2 * box, .3 + q[2] * .45, 0], i * 4); }
    // neighbours in the picture shouldn't be neighbours in time
    for (let i = N - 1; i > 0; i--) { const j = floor(r(i, 2) * (i + 1)), a = P.slice(i * 4, i * 4 + 4); P.copyWithin(i * 4, j * 4, j * 4 + 4); P.set(a, j * 4); }
    return P;
  }

  const F = {};

  F.vantage = () => {
    const win = (x, y, w, h, k, b) => [rect(x, y, w, h, b, k), line(x, y + .1, x + w, y + .1, b * .8, k), [0, 1, 2].map(j => arc(x + w - .06 - j * .055, y + .05, .011, .011, b + .2, k, 0, TAU, 2))];
    const g = still(trace(win(-.96, -.55, .92, .62, 1, .32), win(.12, -.6, .84, .52, 2, .32), win(-.52, -.32, 1.06, .74, 3, .62), fill(-.52, -.32, 1.06, .74, .14, 3, 1.2),
      [0, .012, .024].map(d => [line(-.16 + d, -.06, .01, .24 - d, .72, 4, 1.5), line(.01, .24 - d, .18 - d, -.06, .72, 4, 1.5)]), arc(.01, -.1, .026, .026, 1, 5, 0, TAU, 4)));
    return (i, t, o) => { const k = g(i, t, o), w = min(k, 3); o[0] += sin(t * .5 + w * 2.1) * .018 * (4 - w); o[1] += cos(t * .43 + w * 1.7) * .02 * (4 - w); if (k === 5) o[1] += sin(t * 2) * .012; };
  };

  F.shortwave = () => {
    const B = 58, tall = Array.from({ length: B }, (_, j) => .07 + .5 * abs(sin(j * .19) * .62 + sin(j * .47 + 1) * .3 + sin(j * 1.3) * .14)), notes = [.23, .52, .81];
    return (i, t, o) => {
      const head = t * .045 % 1.1, u = r(i, 0);
      if (i % 40 === 0) { o[0] = -1 + 2 * head; o[1] = -.68 + 1.36 * u; o[2] = head > 1 ? 0 : 1; return; }
      if (i % 40 < 3) { const n = i % 3, at = notes[n], a = r(i, 1) * TAU, lit = head > at && head < at + .16; o[0] = -1 + 2 * at + .035 * cos(a); o[1] = -.66 + n % 2 * .06 + .035 * sin(a); o[2] = lit ? 1 : .5; return; }
      const j = i % B, x = (j + .5) / B, by = max(0, 1 - abs(x - head) * 12); o[0] = -1 + 2 * x + (r(i, 1) - .5) * .014; o[1] = (u * 2 - 1) * tall[j] * (1 + by * .16 * sin(t * 9 + j)); o[2] = x < head ? .62 + by * .3 : .24;
    };
  };

  F.sextant = () => {
    const sight = trace(arc(0, 0, .075, .075, 1), [0, 1, 2, 3].map(q => line(cos(q * TAU / 4) * .05, sin(q * TAU / 4) * .05, cos(q * TAU / 4) * .14, sin(q * TAU / 4) * .14, 1)));
    return (i, t, o) => {
      if (i % 24 === 0) { o[0] = sight[i * 4]; o[1] = sight[i * 4 + 1]; o[2] = .95; return; }
      const d = .13 + .87 * r(i, 0) ** .8, a = (i % 3) * TAU / 3 + Math.log(d * 9) * 2.3 - t * .13 / (.35 + d) + (r(i, 1) - .5) * (r(i, 2) ** 2) * 1.5, big = r(i, 3) > .955;
      o[0] = d * cos(a); o[1] = d * sin(a) * .56; o[2] = big ? .8 + .2 * sin(t * 2 + i) : .2 + .36 * (1 - d) + r(i, 2) * .14;
    };
  };

  F.drift = () => (i, t, o) => {
    const s = floor(i / 9), a = hash(s, 1) * TAU, z = (hash(s, 2) + t * (.07 + hash(s, 3) * .06)) % 1, d = .05 / (1.045 - z) * (1 + (i % 9) * .035 * (.3 + z)); // nine to a streak
    o[0] = d * cos(a); o[1] = d * sin(a) * .9; o[2] = min(1, z * 1.5) * (hash(s, 4) > .82 ? 1 : .62) * min(1, (1.02 - z) * 9) + .04;
  };

  // RemiliaNET's own mark, on a 24 by 24 grid
  const REMILIA = 'M5.1 2.8V9.7a1.7 1.7 0 0 0 3.4 0V1.05A11.5 11.5 0 0 1 15.5 1.05V9.7a1.7 1.7 0 0 0 3.4 0V2.8A11.5 11.5 0 1 1 5.1 2.8ZM2.6 12.6A9.4 9.3 0 0 0 21.4 12.6A9.4 7.6 0 0 1 2.6 12.6Z';
  F.chibi = () => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'), shape = new Path2D(REMILIA), g2 = document.createElement('canvas').getContext('2d'); path.setAttribute('d', REMILIA);
    const long = path.getTotalLength(), put = (x, y) => [-.58 + (x - 12) * .033, -.03 + (y - 12) * .033], edge = Array.from({ length: 900 }, (_, j) => { const q = path.getPointAtLength(j / 900 * long); return put(q.x, q.y); }), body = [];
    for (let j = 0; body.length < 2600 && j < 9000; j++) { const x = hash(j, 21) * 24, y = hash(j, 22) * 24; if (g2.isPointInPath(shape, x, y, 'evenodd')) body.push(put(x, y)); }
    const face = [{ n: long * .033 * 1.5, at: u => edge[min(899, floor(u * 900))], b: .74, k: 0 }, { n: 15, at: (u, i) => body[i % body.length], b: .56, k: 0 }];
    const bars = [.44, .58, .9, .27, .4, .34, .68, .82], X = -.02, W = .1, S = .128;
    const g = still(trace(face,
      line(X - .02, .4, 1, .4, .7), [0, .3, .6, .9].map(y => line(X, .4 - y * .9, 1, .4 - y * .9, .13)), bars.map((_, j) => [rect(X + j * S, 0, W, 1, .62, 10 + j, .7), fill(X + j * S, 0, W, 1, .24, 10 + j, .8)])));
    return (i, t, o) => { const k = g(i, t, o); if (k > 9) { const j = k - 10, h = bars[j] * (.86 + .14 * sin(t * .7 + j * 1.9)); o[1] = .4 - o[1] * h * .86; } };
  };

  F.iron = () => {
    const side = s => [[.4, .13, .42], [.55, .1, .36], [.67, .085, .27], [.775, .075, .13]].map(([x, w, h], j) => rect(s > 0 ? x : -x - w, -h, w, h * 2, .7 - j * .06, 0)).concat(fill(s > 0 ? .4 : -.53, -.42, .13, .84, .22, 0, .5));
    const marks = [0, 1, 2].flatMap(g => [0, 1, 2, 3].map(j => line(-.37 + g * .29 + j * .045, .5, -.385 + g * .29 + j * .045, .64, .9, 1 + g * 5 + j, 2)).concat(line(-.41 + g * .29, .61, -.2 + g * .29, .53, .9, 5 + g * 5, 2)));
    const g = still(trace(side(1), side(-1), rect(-.4, -.045, .8, .09, .62), fill(-.4, -.045, .8, .09, .3, 0, .4), marks));
    return (i, t, o) => { const k = g(i, t, o), rep = t / 2.6; if (!k) { const up = ease(1 - abs(rep % 1 * 2.4 - 1.2)); o[1] -= .05 + up * .15; o[2] += up * .1; } else o[2] = k <= floor(rep + .5) % 17 ? .92 : .13; }; // one rep, one mark
  };

  F.entropy = () => {
    const CW = .36, CH = .4, G = [ // little signs, each a walk round q = 0 to 1
      q => [cos(q * TAU), sin(q * TAU)], q => q < .5 ? [cos(q * 2 * TAU), sin(q * 2 * TAU)] : [.42 * cos(q * 2 * TAU), .42 * sin(q * 2 * TAU)],
      q => { const s = floor(q * 4), f = q * 4 % 1, P = [[0, -1], [1, 0], [0, 1], [-1, 0], [0, -1]]; return [P[s][0] + (P[s + 1][0] - P[s][0]) * f, P[s][1] + (P[s + 1][1] - P[s][1]) * f]; },
      q => { const a = floor(q * 6) * TAU / 6, d = q * 6 % 1; return [d * cos(a), d * sin(a)]; }, q => { const s = floor(q * 3); return [q * 3 % 1 * 2 - 1, (s - 1) * .7]; },
      q => { const s = q < .5 ? 1 : -1, f = abs(q * 2 % 1 * 2 - 1); return [(1 - f) * .8 - .5 + s * .28, (q * 2 % 1) * 1.7 - .85]; }, q => { const a = .9 + q * 4.5; return q < .7 ? [cos(a * 1.1), sin(a * 1.1)] : [.45 + .4 * cos(q * 30), .55 * sin(q * 30)]; }];
    const frame = trace(rect(-.98, -.66, 1.96, 1.32, .5), rect(-1.01, -.69, 2.02, 1.38, .25), [0, 1, 2, 3, 4].flatMap(x => [0, 1, 2].map(y => rect(-.94 + x * .38, -.62 + y * .42, CW, CH, .2, 0, .6))));
    return (i, t, o) => {
      if (i % 3 === 0) { o[0] = frame[i * 4]; o[1] = frame[i * 4 + 1]; o[2] = frame[i * 4 + 2]; return; }
      const j = floor(i / 3) * 2 + i % 3 - 1, c = j % 5, w = floor(j / 5) % 3, T = 5.2, n = floor(t / T), at = t % T, stop = .7 + c * .28, spin = at < stop, q = r(i, 1), row = floor(hash(n, 9) * 3), three = hash(n, 5) > .25;
      let s = floor(hash(c * 3 + w, n) * G.length); if (three && w === row && c > 0 && c < 4) s = floor(hash(n, 2) * G.length);
      if (spin) s = floor(hash(c * 3 + w, n + floor(at * 9)) * G.length);
      const [gx, gy] = G[s](q); let y = gy * .1; if (spin) { y += (at * 3.4 + c * .13) % .36; if (y > .18) y -= .36; }
      const won = three && !spin && at > 2 && w === row && c > 0 && c < 4;
      o[0] = -.94 + CW / 2 + c * .38 + gx * .1; o[1] = -.62 + CH / 2 + w * .42 + y; o[2] = won ? .8 + .2 * sin(at * 8) : spin ? .4 : .66;
    };
  };

  F.savor = () => { // a rolodex, turning over a card at a time
    const K = 5, W = .62, H = .6, Y = .42, T = 2.8;
    const card = trace(rect(-W, 0, W * 2, H, .62, 0), fill(-W, 0, W * 2, H, .13, 0, .7), [[-.2, H, -.2, H + .08], [.2, H, .2, H + .08], [-.2, H + .08, .2, H + .08]].map(q => line(...q, .8, 1, 1.6)),
      [[.44, .1], [.34, -.04], [.24, .04], [.14, -.14]].map(([y, x]) => line(-W + .1, y, x, y, .7, 0)), arc(.4, .39, .075, .095, .85, 0, 0, TAU, 1.6), line(.4, .295, .4, .1, .85, 0, 1.8));
    const axle = trace(rect(-.82, Y - .02, 1.64, .04, .6), [-1, 1].flatMap(s => [.1, .06].map(d => arc(s * .86, Y, d, d, .9))));
    return (i, t, o) => {
      if (i % 9 === 0) { o[0] = axle[i * 4]; o[1] = axle[i * 4 + 1]; o[2] = axle[i * 4 + 2]; return; }
      const j = i % K, turn = floor(t / T) + ease((t % T - 1.5) / 1.3), s = ((j - turn) % K + K + 1) % K - 1; // 0 is the card in front, below that it's falling
      let x = card[i * 4], y = card[i * 4 + 1], b = card[i * 4 + 2]; if (card[i * 4 + 3]) x += [-.36, 0, .34, -.18, .18][j];
      if (s < 0) { const a = -s * Math.PI, near = 1 + sin(a) * y * .3; o[0] = x * near; o[1] = Y - y * cos(a) + sin(a) * y * .12; o[2] = b * min(1, max(0, (1.75 - a) * 1.4)); return; }
      o[0] = x * (1 - s * .045); o[1] = Y - y - s * .085; o[2] = b * (1 - s * .13) * min(1, (K - 1 - s) * 2.5);
      if (s > .02 && y + .085 * min(1, s) < H * cos(max(0, 1 - s) * Math.PI) + .004) o[2] = 0; // behind the next card, until that has fallen
    };
  };

  F.colony = () => { // three empires fill a map, until the month is over and it all begins again
    const S = .118, R3 = Math.sqrt(3), T = 13, cells = [], homes = [[-.6, -.2], [.12, .32], [.62, -.24]];
    for (let q = -9; q < 10; q++) for (let k = -4; k < 5; k++) { const x = S * R3 * (q + k / 2), y = S * 1.5 * k; if (abs(x) < .97 && abs(y) < .62 && abs(x) + abs(y) * .5 < 1.06) cells.push({ x, y }); }
    const by = (x, y) => cells.reduce((b, c) => (hypot(c.x - x, c.y - y) < hypot(b.x - x, b.y - y) ? c : b)), H = homes.map(h => by(...h));
    cells.forEach((c, j) => { const d = H.map(h => hypot(c.x - h.x, c.y - h.y) / (S * R3)), m = min(...d); c.o = d.indexOf(m); c.at = m < .1 ? 0 : m + hash(j, 3) * 1.6; c.near = [0, 1, 2, 3, 4, 5].map(e => { const x = c.x + S * R3 * cos(e * TAU / 6), y = c.y + S * R3 * sin(e * TAU / 6), n = by(x, y); return hypot(n.x - x, n.y - y) < .01 ? n : null; }); });
    return (i, t, o) => {
      const u = t % T, end = ease((u - T + 1.2) / 1.2), g = u * .62 + .2;
      if (i % 11 === 0) { const j = floor(i / 11), h = H[j % 3], a = r(i, 0) * TAU, ring = j % 5 < 2, d = ring ? .086 : .055 * r(i, 1) ** .5; o[0] = h.x + d * cos(a); o[1] = h.y + d * sin(a); o[2] = (ring ? .7 : .95) + .1 * sin(t * 2 + j % 3); return; }
      if (i % 11 === 1) { const j = floor(i / 11), f = j % 4, n = floor(t / 2.6 + f / 4), a = H[floor(hash(n, f) * 3)], c = cells[floor(hash(f, n) * cells.length)], w = ease((t / 2.6 + f / 4) % 1 * 1.25) - r(i, 0) ** 2 * .16, bend = sin(max(0, w) * Math.PI) * .16; o[0] = a.x + (c.x - a.x) * max(0, w); o[1] = a.y + (c.y - a.y) * max(0, w) - bend; o[2] = w < 0 || w > .985 ? 0 : 1 - r(i, 0) * .7; return; } // fleets
      const c = cells[i % cells.length], age = g - c.at, mine = age > 0, v = r(i, 1) * 6, e = floor(v), f = v - e, pop = mine && age < .35 ? 1 - age / .35 : 0, k = S * (.93 + pop * .2);
      if (r(i, 2) > .8) { const a = r(i, 0) * TAU, d = S * .72 * r(i, 3) ** .5; o[0] = c.x + d * cos(a); o[1] = c.y + d * sin(a); o[2] = mine ? (.22 + pop * .7) * (1 - end) : 0; return; }
      const a = (e - .5) * TAU / 6, b = (e + .5) * TAU / 6, n = c.near[e], edge = mine && !(n && n.o === c.o && n.at < g);
      o[0] = c.x + k * (cos(a) + (cos(b) - cos(a)) * f); o[1] = c.y + k * (sin(a) + (sin(b) - sin(a)) * f); o[2] = .13 + (mine ? (edge ? .7 : .12) + pop * .5 : 0) * (1 - end);
    };
  };

  // a floppy, a book, whatever it is: from the icon
  F.icon = img => { const g = still(sample(img, .64)); return (i, t, o) => { g(i, t, o); const b = sin(t * 1.1 + o[0] * 3 + o[1] * 2); o[0] += b * .006; o[1] += cos(t + o[0] * 4) * .008; o[2] += b * .1; }; };
  F.dust = () => (i, t, o) => { const a = r(i, 0) * TAU + t * .05, d = r(i, 1) ** .5 * .6; o[0] = d * cos(a); o[1] = d * sin(a); o[2] = .2 + r(i, 2) * .4; };

  // ~nosfyl's sigil, set into the horizon, under a sky
  const SIGIL = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256"><path d="M0 0C0 70.7 57.3 128 128 128V0Z" fill="#fff" stroke="#000" stroke-width="4"/><path d="M128 .5 0 128.5" stroke="#000" stroke-width="5"/><circle cx="32" cy="32" r="11" fill="#000"/><g transform="translate(128)"><path d="M0 128C70.7 128 128 70.7 128 0H0Z" fill="#fff" stroke="#000" stroke-width="4"/><path d="M22.1 22.6C16 28.8 8 31.9 0 32M44.8 45.3C32.4 57.6 16.2 63.9 0 64M67.4 67.9C48.8 86.5 24.4 95.9 0 96M0 0 128 128" stroke="#000" fill="none" stroke-width="5"/></g></svg>`;
  const star = sky => new Promise(done => {
    const img = new Image(); img.onerror = () => done(F.dust()); img.src = 'data:image/svg+xml,' + encodeURIComponent(SIGIL);
    img.onload = () => {
      const P = sample(img, 1, true);
      done((i, t, o) => {
        const A = sky();
        if (i % 9 < 2) { o[0] = (r(i, 0) * 2 - 1) * A.x; o[1] = -(r(i, 1) ** 1.2) * A.y; o[2] = .16 + r(i, 2) * .5 * (.6 + .4 * sin(t * (.5 + r(i, 3)) + i)); return; }
        const x = P[i * 4], y = P[i * 4 + 1] + 1, k = .36; o[0] = x * k; o[1] = y * k + .012; o[2] = .5 + .26 * sin(hypot(x, y) * 7 - t * 1.3) * (1 - y * .4) + (r(i, 3) > .97 ? .3 : 0);
      });
    };
  });
  return { N, F, star, ease, r };
})();
