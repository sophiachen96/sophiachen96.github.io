// The wheat at both sides of every page. When the home page opens, it moves in the wind while petals
// blow past, then it settles and softens as the words fade in. After that it stays completely still.
function wheat(opening) {
  const root = document.documentElement;
  const HOLD = .4, END = 1.5;                // seconds: when the wheat starts to settle, and when it is still
  // The same numbers every time, so that the wheat is identical on each page and each visit
  let seed = 7; const R = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const W = innerWidth, H = innerHeight, phone = W < 641, U = Math.min(H / 800, 1.25), TAU = 6.2832, REST = phone ? .2 : .3, TALL = .66;   // REST: how strong the still wheat is. TALL: how high all the wheat grows
  const r = (a, b) => a + (b - a) * R(), mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)), rgb = (c, a = 1) => `rgba(${c},${a})`;
  const box = document.createElement('div');
  box.className = 'wind'; box.style.height = H + 'px'; box.setAttribute('aria-hidden', 'true');

  // Two sheets, like a camera: far (hazy and soft) and near (in focus).
  // The soft one is simply painted small and stretched, which is quick on every device.
  const sheet = scale => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W * scale; c.height = H * scale; x.scale(c.width / W, c.height / H); box.append(c); return x; };
  const sharp = Math.min(devicePixelRatio || 1, 1.5);
  const far = sheet(.5), mid = sheet(sharp);
  document.body.prepend(box);

  // One ear of wheat, painted once and reused. Light comes from the upper right.
  const HAZE = [252, 228, 196];
  function ear(len, bend, haze, res) {
    const c = document.createElement('canvas'), S = len * 2.3; c.width = c.height = Math.ceil(S * res);
    const x = c.getContext('2d'); x.scale(res, res); x.translate(S / 2, S * .92); x.lineCap = 'round';
    const at = q => { const a = bend * q; return [Math.sin(a) * q * len * .5 + bend * q * q * len * .1, -q * len * (1 - bend * bend * q * .12), a]; };
    const tone = v => mix(v, HAZE, haze), dark = tone([176, 118, 58]), body = tone([218, 166, 88]), glow = tone([250, 222, 158]), hair = tone([232, 190, 118]);
    const rows = 12, g = len * .125;
    // whiskers first, so that the grains sit on top of them
    for (let i = 1; i <= rows; i++) for (const d of [-1, 1]) {
      const [X, Y, a] = at(i / rows * .94), v = a + d * r(.1, .34), l = len * r(.55, .85) * (1 - i / rows * .25);
      x.strokeStyle = rgb(d > 0 ? glow : hair, r(.45, .8)); x.lineWidth = len * .0085;
      x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + Math.sin(v) * l * .5, Y - Math.cos(v) * l * .5, X + Math.sin(v + d * .1) * l, Y - Math.cos(v + d * .1) * l); x.stroke();
    }
    const grain = (X, Y, a, s, w, lit) => {
      x.save(); x.translate(X, Y); x.rotate(a);
      const f = x.createLinearGradient(-w, 0, w, -s * .6); f.addColorStop(0, rgb(mix(dark, body, lit * .5))); f.addColorStop(.5, rgb(mix(body, glow, lit * .35))); f.addColorStop(1, rgb(glow));
      x.fillStyle = f; x.beginPath(); x.moveTo(0, s * .3); x.bezierCurveTo(-w, 0, -w * .8, -s * .6, w * .1, -s); x.bezierCurveTo(w * .9, -s * .5, w, 0, 0, s * .3); x.fill();
      x.strokeStyle = rgb(dark, .28); x.lineWidth = len * .006; x.stroke(); x.restore();
    };
    for (let i = 0; i < rows; i++) {
      const q = i / rows, [X, Y, a] = at(q), fat = Math.sin(Math.PI * (.2 + q * .68)), s = g * (1.05 + r(-.08, .08)) * (.72 + .36 * fat), w = s * .36, o = g * .3 * fat;
      grain(X - Math.cos(a) * o, Y - Math.sin(a) * o, a - .36 + r(-.06, .06), s, w, r(0, .3));
      grain(X + Math.cos(a) * o, Y + Math.sin(a) * o, a + .36 + r(-.06, .06), s, w, r(.7, 1));
      grain(X, Y - g * .22, a + r(-.08, .08), s * .92, w * .9, r(.35, .7));
    }
    const [X, Y, a] = at(.98); grain(X, Y, a, g * .8, g * .24, .8);
    return { c, S };
  }
  const ears = (haze, res) => Array.from({ length: 7 }, (_, i) => ear(70, .12 + i * .13, haze, res));
  const EARS = [ears(.58, 1), ears(.24, 1.6 * sharp)];

  // The wheat grows only at the two sides: thick and tall at the edge, thinning out towards the open middle
  const n1 = r(0, 9), n2 = r(0, 9), SIDE = phone ? .2 : .21;
  const grow = (n, lo, hi, size, k, haze) => Array.from({ length: Math.round(n / 2) * 2 }, (_, i, half = Math.round(n / 2)) => {
    // Stalks come in pairs, one on each side at about the same distance from the edge, so both sides stay even
    const d = (((i >> 1) + r(.1, .9)) / half) ** 1.5 * r(.85, 1.25), p = i % 2 ? 1.012 - d * SIDE : -.012 + d * SIDE, h = r(lo, hi) * Math.max(.35, 1.18 - .72 * d) * TALL * U, tint = r(0, 1);
    // Every stalk settles its own way: some to the left, some nearly straight, some to the right
    const tilt = R() < .25 ? r(-.06, .06) : r(.1, .42) * (R() < .5 ? -1 : 1), flip = tilt < 0 ? -1 : 1;
    return { X: p * W, h, e: size * r(.8, 1.15) * .86 * U / 70, pic: EARS[k][R() * (flip < 0 ? 5 : 7) | 0], flip, lean: tilt, s: r(-1, 1), flex: r(.85, 1.2), w: size * .026 * U,
      col: rgb(mix(mix([196, 146, 78], [222, 178, 104], tint), HAZE, haze)), leaf: R() < .45 ? { q: r(.25, .6), d: R() < .5 ? -1 : 1, l: r(.22, .4) } : 0 };
  }).sort((a, b) => b.h - a.h);
  const m = phone ? .42 : Math.min(1.25, W / 1280);
  const field = [[far, grow(110 * m, 190, 300, 34, 0, .55)], [mid, grow(58 * m, 150, 290, 58, 1, .18)]];

  const petals = Array.from({ length: phone ? 24 : 54 }, () => ({ X: r(-.75, .9) * W, Y: r(.15, .9) * H, s: r(4, 10) * U, v: r(.16, .36) * Math.max(W, 700), a: r(0, TAU), w: r(-2, 2), col: ['236,170,190', '222,176,208', '240,196,214'][R() * 3 | 0] }));

  // Wind: slow gusts rolling from left to right, with a small shiver on top
  const wind = (X, t) => { const p = X / Math.max(W, 700); return .5 + .34 * Math.sin(t * 2.1 - p * 4.2 + n1) + .16 * Math.sin(t * 3.7 - p * 9 + n2); };
  function stalk(x, o, t, gust) {
    const push = wind(o.X, t) * o.flex, lean = o.lean * (1 - .7 * gust) + gust * (.34 * push + .012 * Math.sin(t * 9 + o.s * 9)), nod = gust * .3 * wind(o.X, t - .22) * o.flex;
    const h = o.h * (1 - lean * lean * .4), ax = o.X, ay = H + 14, cx = ax + lean * o.h * .22, cy = H - h * .6, tx = ax + lean * o.h, ty = H - h;
    x.strokeStyle = o.col; x.beginPath(); x.moveTo(ax, ay); x.quadraticCurveTo(cx, cy, tx, ty);
    x.lineWidth = o.w; x.stroke();
    if (o.leaf) {
      const { q, d, l } = o.leaf, X = (1 - q) ** 2 * ax + 2 * q * (1 - q) * cx + q * q * tx, Y = (1 - q) ** 2 * ay + 2 * q * (1 - q) * cy + q * q * ty, L = l * o.h, ex = X + (d * .5 + lean * 1.3 + nod * .6) * L, ey = Y - L * (.62 - nod * .5);
      x.fillStyle = o.col; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + d * L * .08, Y - L * .62, ex, ey); x.quadraticCurveTo(X + d * L * .08 + o.w * 2.4, Y - L * .5, X, Y + o.w * 3); x.fill();
    }
    const S = o.pic.S * o.e; x.save(); x.translate(tx, ty); x.rotate(Math.atan2(tx - cx, cy - ty) + nod * .55 + o.s * .06); x.scale(o.flip, 1); x.drawImage(o.pic.c, -S / 2, -S * .92, S, S); x.restore();
  }
  // Warm haze between the layers, so that the stalks melt into light near the ground
  const haze = (x, a, high) => { for (const X of [0, W]) { const wide = W * SIDE * 1.15, g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(255,232,200,${a})`); g.addColorStop(1, 'rgba(255,236,206,0)'); x.save(); x.translate(X, H); x.scale(wide, H * high); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); } };
  function petal(x, o, t) {
    x.save(); x.translate(o.X + o.v * t, o.Y + Math.sin(t * 1.9 + o.a) * 24 * U - t * 16 * U); x.rotate(o.a + o.w * t); x.scale(o.s * (.45 + .3 * Math.sin(t * 2.6 + o.a)), o.s);
    x.fillStyle = `rgba(${o.col},.7)`; x.beginPath(); x.moveTo(.15, -1.25); x.bezierCurveTo(1, -.5, .85, .6, .05, 1); x.bezierCurveTo(-.7, .55, -.75, -.35, .15, -1.25); x.fill(); x.restore();
  }

  const ease = v => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
  function paint(t, gust, blown) {
    for (const [x, stalks] of field) { x.clearRect(0, 0, W, H); for (const o of stalks) stalk(x, o, t, gust); if (x === far) haze(x, .85, .34); if (x === mid) haze(x, .7, .22); }
    if (blown > 0) { mid.globalAlpha = blown; for (const o of petals) petal(mid, o, t); mid.globalAlpha = 1; }
  }
  const still = () => { box.style.opacity = REST; paint(END, 0, 0); };
  // A new window size gets newly placed wheat
  const resized = () => { if (Math.abs(innerWidth - W) > 1) { removeEventListener('resize', resized); ended = true; box.remove(); wheat(false); } };
  let ended = false; addEventListener('resize', resized);
  if (!opening) return still();

  let last, t = 0, hurry = 1;
  // Scrolling, tapping or typing skips ahead, so nobody has to wait for it
  const skip = () => { root.classList.add('now'); t = Math.max(t, HOLD); hurry = 3; };
  const on = ['wheel', 'touchmove', 'pointerdown', 'keydown'];
  on.forEach(e => addEventListener(e, skip, { passive: true, once: true }));
  requestAnimationFrame(function frame(now) {
    if (ended) return;
    if (last === undefined) last = now;
    t += Math.min(.1, (now - last) / 1000) * hurry; last = now;
    if (t >= END) { on.forEach(e => removeEventListener(e, skip)); return still(); }
    const settle = ease((t - HOLD) / (END - HOLD));
    box.style.opacity = ease(t / .25) * (1 - (1 - REST) * settle);
    paint(t, (.35 + .65 * ease(t / .35)) * (1 - settle), 1 - ease((t - HOLD) / .9));
    requestAnimationFrame(frame);
  });
}
wheat(document.documentElement.classList.contains('open'));
