// Pixel art, drawn from the palette in css/site.css. No libraries.
{
  const css = getComputedStyle(document.documentElement);
  const id = n => document.getElementById(n);

  // The art is built from small cubes, like toy bricks, and seen from a corner.
  // x runs down to the right, y down to the left, z up. One cube is 4 pixels wide.
  const NAMES = ['', 'grass', 'leaf', 'soil', 'wood', 'floor', 'parcel', 'tape', 'skin', 'shirt', 'cat', 'black', 'white', 'blue', 'sky', 'steel', 'ice', 'navy', 'cyan', 'yellow', 'red'];
  const RGB = NAMES.map(n => {
    const h = css.getPropertyValue('--' + n).trim();
    return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  });
  const model = (X, Y, Z, floor) => {
    const color = new Uint8Array(X * Y * Z), tag = new Uint8Array(X * Y * Z);
    const at = (x, y, z) => (z += floor, x < 0 || y < 0 || z < 0 || x >= X || y >= Y || z >= Z) ? -1 : (z * Y + y) * X + x;
    // Put a box of cubes at x, y, z. The color is a name, or a function of the place.
    const box = (x, y, z, w, d, h, name, t = 0) => {
      for (let k = z; k < z + h; k++) for (let j = y; j < y + d; j++) for (let i = x; i < x + w; i++) {
        const q = at(i, j, k);
        if (q >= 0) { color[q] = NAMES.indexOf(typeof name === 'function' ? name(i, j, k) : name); tag[q] = t; }
      }
    };
    const has = (x, y, z) => { const q = at(x, y, z); return q >= 0 && color[q] > 0; };
    // Draw onto a canvas. skip: a tag to leave out. glow: a lamp at [x, y, z], everything else gets darker. night: darker still.
    // Returns the pixels of each tagged thing, so they can be drawn again on their own.
    const draw = (el, ox, oy, { skip = 0, glow = null, night = false } = {}) => {
      const c = el.getContext('2d'), W = el.width, H = el.height, img = c.createImageData(W, H), who = new Uint8Array(W * H);
      const solid = (x, y, z) => has(x, y, z) && !(skip && tag[at(x, y, z)] === skip);
      const set = (px, py, rgb, f, t) => {
        if (px < 0 || py < 0 || px >= W || py >= H) return;
        const o = py * W + px;
        for (let i = 0; i < 3; i++) img.data[o * 4 + i] = f <= 1 ? rgb[i] * f : rgb[i] + (255 - rgb[i]) * (f - 1);
        img.data[o * 4 + 3] = 255; who[o] = t;
      };
      // From back to front, so near cubes cover far ones
      for (let z = -floor; z < Z - floor; z++) for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) {
        if (!solid(x, y, z)) continue;
        const top = !solid(x, y, z + 1), left = !solid(x, y + 1, z), right = !solid(x + 1, y, z);
        if (!top && !left && !right) continue;
        const q = at(x, y, z), rgb = RGB[color[q]], px = ox + (x - y) * 2, py = oy + x + y - z * 2;
        let dark = night ? .5 : 1;
        if (glow) dark = .5 + (night ? .85 : .75) * Math.max(0, 1 - Math.hypot(x - glow[0], y - glow[1], z - glow[2]) / 30);
        if (top) {
          let f = 1.14;
          for (let i = 1; i < 26; i++) if (solid(x + Math.floor(i * .55), y + Math.floor(i * .3), z + i)) { f = .8; break; }
          if (solid(x - 1, y, z + 1) || solid(x, y - 1, z + 1)) f = Math.min(f, .92) * .92;
          f *= dark;
          set(px - 1, py - 1, rgb, f, tag[q]); set(px, py - 1, rgb, f, tag[q]);
          for (let i = -2; i < 2; i++) set(px + i, py, rgb, f, tag[q]);
        }
        const l = .86 * dark * (solid(x, y + 1, z - 1) ? .9 : 1), r = .66 * dark * (solid(x + 1, y, z - 1) ? .9 : 1);
        for (let j = 1; j < 3; j++) {
          if (left) { set(px - 2, py + j, rgb, l, tag[q]); set(px - 1, py + j, rgb, l, tag[q]); }
          if (right) { set(px, py + j, rgb, r, tag[q]); set(px + 1, py + j, rgb, r, tag[q]); }
        }
      }
      c.putImageData(img, 0, 0);
      const parts = {};
      who.forEach((t, o) => { if (t) (parts[t] ||= []).push([o % W, Math.floor(o / W), ...img.data.slice(o * 4, o * 4 + 3)]); });
      return parts;
    };
    return { box, has, draw };
  };

  // The developer, standing on the month board
  const climber = id('climber');
  if (climber) {
    const { box, draw } = model(14, 14, 24, 0);
    climber.width = 30; climber.height = 54;
    box(4, 3, 0, 3, 3, 1, 'white'); box(4, 7, 0, 3, 3, 1, 'white');
    box(4, 3, 1, 2, 3, 5, 'navy'); box(4, 7, 1, 2, 3, 5, 'navy'); box(4, 3, 5, 2, 7, 1, 'navy');
    box(3, 3, 6, 4, 7, 6, 'shirt'); box(4, 2, 7, 2, 1, 5, 'shirt'); box(4, 10, 7, 2, 1, 5, 'shirt'); box(4, 2, 6, 2, 1, 1, 'skin'); box(4, 10, 6, 2, 1, 1, 'skin');
    box(2, 3, 12, 7, 7, 7, 'skin'); box(1, 3, 15, 6, 7, 5, 'black'); box(2, 3, 18, 8, 7, 2, 'black'); box(1, 3, 12, 2, 7, 4, 'black');
    box(8, 4, 14, 1, 1, 2, 'black'); box(8, 7, 14, 1, 1, 2, 'black'); box(3, 10, 13, 3, 1, 4, 'blue'); box(4, 10, 17, 1, 1, 4, 'blue'); box(4, 2, 20, 1, 9, 1, 'blue');
    draw(climber, 15, 36);
  }

  // Month board: draw the keys, and keep the time in the current job up to date (the page itself holds the values of December 2026)
  const keys = id('keys');
  if (keys) {
    const d = new Date(), month = t => { const [y, m] = t.split('-').map(Number); return y * 12 + m - 1; };
    const now = Math.max(d.getFullYear() * 12 + d.getMonth(), month('2026-12'));   // a clock that is behind changes nothing
    const say = (n, w) => n ? n + ' ' + w + (n > 1 ? 's' : '') : '';
    document.querySelectorAll('[data-from]').forEach(e => {
      const n = now - month(e.dataset.from) + 1;                                   // first and last month included
      e.textContent = [say(Math.floor(n / 12), 'year'), say(n % 12, 'month')].filter(Boolean).join(' ');
    });
    const jobs = [...document.querySelectorAll('.career a')].map(el => ({ el, a: month(el.dataset.start), b: el.dataset.end ? month(el.dataset.end) : now, c: el.style.getPropertyValue('--c') }));
    const first = Math.min(...jobs.map(j => j.a)), y0 = Math.floor(first / 12), years = Math.floor(now / 12) - y0 + 1;
    const put = (tag, row, col, html = '') => {
      const e = document.createElement(tag);
      e.style.gridArea = row + '/' + col; e.innerHTML = html; keys.append(e);
      return e;
    };
    keys.style.setProperty('--years', years);
    [...'JFMAMJJASOND'].forEach((l, i) => put('span', i + 1, 1, l));
    for (let y = 0; y < years; y++) put('span', 13, y + 2, `<u>20</u>${(y0 + y) % 100}`).className = 'year';
    for (let t = first; t <= now; t++) {
      const e = put('i', t % 12 + 1, Math.floor(t / 12) - y0 + 2), on = jobs.filter(j => t >= j.a && t <= j.b);
      if (!on.length) e.className = 'off';
      // A month shared by two jobs is split between them
      else e.style.background = on.length > 1 ? `linear-gradient(135deg,${on[1].c} 50%,${on[0].c} 50%)` : on[0].c;
      on.forEach(j => (j.keys ||= new Set()).add(e));
    }
    // Pointing at a job, or at the company, lights up its months
    const light = set => keys.querySelectorAll('i').forEach(e => e.classList.toggle('low', !!set && !set.has(e)));
    const watch = (el, set) => {
      el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') light(set); }); el.addEventListener('pointerleave', () => light());
      el.addEventListener('focus', () => { if (el.matches(':focus-visible')) light(set); }); el.addEventListener('blur', () => light());
    };
    jobs.forEach(j => watch(j.el, j.keys));
    const company = document.querySelector('.company');
    watch(company.querySelector('p'), new Set(jobs.filter(j => company.contains(j.el)).flatMap(j => [...j.keys])));
  }

  // Home page: a small room on an island
  const cv = id('scene');
  if (cv) {
    const W = cv.width = 200, H = cv.height = 164, N = 50, c = cv.getContext('2d');
    const cat = id('cat'), lamp = id('lamp'), say = id('say');
    const CAT = 1, LAMP = 2, LED = 3;
    const { box, has, draw } = model(N, N, 40, 7);
    let seed = 3;
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

    // Ground
    box(0, 0, -7, N, N, 4, (x, y, z) => (x * 3 + y * 5 + z * 7 + 49) % 11 ? 'soil' : 'wood');
    box(0, 0, -3, N, N, 2, 'leaf'); box(0, 0, -1, N, N, 1, 'grass');
    box(12, 10, -1, 30, 28, 1, (x, y) => Math.floor(y / 3) % 2 ? 'floor' : 'parcel');
    // Two walls, a window and shelves
    box(12, 8, 0, 30, 2, 24, (x, y, z) => z < 22 ? 'white' : 'blue'); box(10, 8, 0, 2, 30, 24, (x, y, z) => z < 22 ? 'white' : 'blue');
    box(17, 9, 9, 11, 1, 9, (x, y, z) => x === 17 || x === 22 || x === 27 || z === 9 || z === 17 ? 'navy' : 'cyan');
    box(12, 15, 8, 4, 18, 1, 'wood'); box(12, 15, 15, 4, 18, 1, 'wood');
    [[16, 4, 'blue'], [18, 5, 'black'], [20, 3, 'red'], [22, 5, 'cyan'], [26, 4, 'yellow'], [28, 5, 'blue'], [30, 3, 'black']].forEach(([y, h, k]) => box(12, y, 9, 3, 2, h, k));
    box(12, 17, 16, 3, 3, 3, 'soil'); box(12, 16, 19, 4, 5, 3, (x, y, z) => (x + y + z) % 3 ? 'leaf' : 'grass'); box(12, 26, 16, 3, 5, 4, 'parcel'); box(12, 28, 16, 3, 1, 4, 'tape');
    // Rug, desk, laptop, cup and lamp
    box(19, 19, -1, 20, 14, 1, (x, y) => x === 19 || x === 38 || y === 19 || y === 32 ? 'blue' : 'sky');
    box(29, 17, 8, 8, 17, 1, 'wood');
    [[29, 17], [36, 17], [29, 33], [36, 33]].forEach(([x, y]) => box(x, y, 0, 1, 1, 8, 'soil'));
    box(29, 22, 9, 4, 8, 1, 'ice'); box(33, 22, 9, 1, 8, 6, 'white'); box(34, 25, 11, 1, 2, 2, 'blue');
    box(31, 32, 9, 2, 2, 2, 'white'); box(33, 18, 9, 2, 2, 1, 'black', LAMP); box(33, 18, 10, 1, 1, 5, 'black', LAMP); box(32, 17, 14, 3, 3, 2, 'yellow', LAMP);
    // Chair and developer
    box(17, 22, 0, 1, 1, 1, 'black'); box(20, 25, 0, 1, 1, 4, 'black'); box(18, 25, 0, 5, 1, 1, 'black'); box(20, 23, 0, 1, 5, 1, 'black'); box(17, 22, 4, 7, 7, 1, 'black'); box(16, 22, 4, 1, 7, 9, 'black');
    box(19, 23, 5, 6, 5, 3, 'navy'); box(24, 23, 1, 2, 2, 5, 'navy'); box(24, 26, 1, 2, 2, 5, 'navy'); box(24, 23, 0, 3, 2, 1, 'white'); box(24, 26, 0, 3, 2, 1, 'white');
    box(18, 23, 8, 4, 5, 7, 'shirt'); box(19, 28, 9, 7, 1, 3, 'shirt'); box(19, 22, 9, 7, 1, 3, 'shirt'); box(26, 28, 9, 2, 1, 2, 'skin'); box(26, 22, 9, 2, 1, 2, 'skin');
    box(17, 22, 15, 7, 7, 7, 'skin'); box(16, 22, 18, 6, 7, 5, 'black'); box(17, 22, 21, 8, 7, 2, 'black'); box(16, 22, 15, 2, 7, 4, 'black');
    box(23, 23, 17, 1, 1, 2, 'black'); box(23, 26, 17, 1, 1, 2, 'black'); box(18, 29, 16, 3, 1, 4, 'blue'); box(19, 29, 20, 1, 1, 4, 'blue'); box(19, 21, 23, 1, 9, 1, 'blue');
    // Server rack
    box(34, 10, 0, 7, 6, 17, 'black');
    for (let z = 2; z < 16; z += 3) {
      box(34, 16, z, 7, 1, 2, 'black'); box(41, 11, z, 1, 4, 2, 'black');
      [35, 37, 39].forEach(x => box(x, 16, z, 1, 1, 1, z === 8 && x === 37 ? 'yellow' : 'grass', LED));
    }
    // Parcels, stones and mailbox
    [[12, 40, 0, 7, 7, 6], [20, 41, 0, 6, 6, 5], [13, 41, 6, 5, 5, 4]].forEach(([x, y, z, w, d, h]) => {
      box(x, y, z, w, d, h, 'parcel'); box(x + (w >> 1), y, z, 1, d, h, 'tape'); box(x, y + (d >> 1), z + h - 1, w, 1, 1, 'tape');
    });
    [[30, 40], [31, 44], [30, 47]].forEach(([x, y]) => box(x, y, -1, 4, 2, 1, 'ice'));
    box(45, 41, 0, 1, 1, 8, 'soil'); box(44, 39, 8, 3, 5, 4, 'blue'); box(44, 44, 9, 3, 1, 2, 'black'); box(47, 40, 10, 1, 1, 4, 'red');
    // Trees and flowers
    const ball = (x, y, z, r, light) => {
      for (let k = Math.floor(z - r); k <= z + r; k++) for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++)
        if ((i - x) ** 2 + (j - y) ** 2 + (k - z) ** 2 <= r * r) box(i, j, k, 1, 1, 1, rnd() < light ? 'grass' : 'leaf');
    };
    box(4, 40, 0, 2, 2, 10, 'soil'); ball(4.5, 40.5, 14, 5.5, .06); ball(6, 42, 19, 3.6, .3);
    box(4, 4, 0, 2, 2, 14, 'soil'); ball(4.5, 4.5, 19, 6.2, .06); ball(6, 6, 25, 4, .3);
    box(45, 4, 0, 1, 1, 5, 'soil'); ball(45, 4, 7, 3.4, .1);
    for (let i = 0; i < 26; i++) {
      const x = Math.floor(rnd() * N), y = Math.floor(rnd() * N);
      if (!has(x, y, 0) && !(x >= 12 && x < 42 && y >= 8 && y < 38)) box(x, y, 0, 1, 1, 1, ['white', 'yellow', 'leaf', 'leaf'][i % 4]);
    }
    // Cat
    box(28, 35, 0, 3, 5, 3, 'cat', CAT); box(28, 39, 2, 3, 3, 3, 'cat', CAT); box(28, 41, 5, 1, 1, 1, 'cat', CAT); box(30, 41, 5, 1, 1, 1, 'cat', CAT); box(29, 34, 2, 1, 1, 4, 'cat', CAT);
    box(28, 41, 3, 1, 1, 1, 'black', CAT); box(30, 41, 3, 1, 1, 1, 'black', CAT); box(29, 41, 2, 1, 1, 1, 'tape', CAT);

    const back = document.createElement('canvas'), full = document.createElement('canvas');
    back.width = full.width = W; back.height = full.height = H;
    // In the dark theme it is night on the island: stars around it, and the lamp starts lit
    const root = document.documentElement, isNight = () => root.dataset.theme === 'dark';
    let parts, tick = 0, hop = 0, night = isNight(), lit = night;
    const stars = Array.from({ length: 34 }, () => [Math.floor(rnd() * W), Math.floor(rnd() * 90)]);
    const paint = () => {
      c.clearRect(0, 0, W, H);
      if (night) stars.forEach(([x, y], i) => { c.fillStyle = css.getPropertyValue((i + tick) % 9 ? '--sky' : '--white'); c.fillRect(x, y, 1, 1); });
      c.drawImage(back, 0, 0);
      // Lights on the rack take turns going dark
      parts[LED].forEach(([x, y]) => { if (((x >> 2) * 7 + (y >> 2) * 5 + tick) % 6 === 0) { c.fillStyle = css.getPropertyValue('--steel'); c.fillRect(x, y, 1, 1); } });
      parts[CAT].forEach(([x, y, r, g, b]) => { c.fillStyle = `rgb(${r},${g},${b})`; c.fillRect(x, y - hop, 1, 1); });
    };
    const build = () => {
      const glow = lit ? [33, 18, 14] : null;
      parts = draw(full, 100, 50, { glow, night });
      draw(back, 100, 50, { glow, night, skip: CAT });
      lamp.setAttribute('aria-pressed', lit);
      paint();
    };
    build();
    new MutationObserver(() => { if (night !== isNight()) { night = lit = isNight(); build(); } }).observe(root, { attributeFilter: ['data-theme'] });

    // Click targets over the cat and the lamp, and the speech bubble under the cat
    const place = (el, list, low) => {
      const xs = list.map(p => p[0]), ys = list.map(p => p[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs) + 1, y0 = Math.min(...ys), y1 = Math.max(...ys) + 1;
      el.style.left = (x0 + x1) / 2 / W * 100 + '%';
      el.style.top = (low ? y1 + 3 : (y0 + y1) / 2) / H * 100 + '%';
      if (!low) { el.style.width = (x1 - x0) / W * 100 + '%'; el.style.height = (y1 - y0) / H * 100 + '%'; }
    };
    place(cat, parts[CAT]); place(lamp, parts[LAMP]); place(say, parts[CAT], true);

    const still = matchMedia('(prefers-reduced-motion: reduce)');
    setInterval(() => { if (!document.hidden && !still.matches && scrollY < innerHeight) { tick++; paint(); } }, 450);

    const lines = ['Meow.', 'I review all the code here.', 'Needs more fish.', 'Now try the lamp.'];
    let said = 0, jumping = false;
    cat.addEventListener('click', () => {
      say.textContent = lines[said++ % lines.length];
      if (still.matches || jumping) return;
      jumping = true;
      [4, 7, 8, 7, 4, 0].forEach((y, i) => setTimeout(() => { hop = y; if (!y) jumping = false; paint(); }, i * 60));
    });
    lamp.addEventListener('click', () => { lit = !lit; build(); });
  }
}
