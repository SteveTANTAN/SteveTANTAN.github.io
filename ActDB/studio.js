// An isometric pixel workstation, drawn on a small integer grid.
(() => {
  const canvas = document.querySelector('#studio');
  const ctx = canvas.getContext('2d');
  const ink = '#191735',
    edge = '#373156',
    deep = '#272243',
    shadow = '#675f92';
  const mid = '#9791be',
    lilac = '#c9c6ea',
    body = '#e8e6fa',
    light = '#fffcf3';
  const violet = '#7250fa',
    sky = '#b699ff',
    purple = '#4f37ce',
    mint = '#55fab7';
  const gold = '#ffb535',
    orange = '#f26c43';
  // Local coordinate spaces keep the control panels and keycaps on their surfaces.
  const identity = (x, y) => [x, y];
  let plane = identity;
  const point = (x, y) => plane(x, y).map(Math.round);
  function box(x, y, w, h, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  }
  function stroke(a, b, c, w) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      steps = Math.max(Math.abs(dx), Math.abs(dy), 1);
    for (let i = 0; i <= steps; i++)
      box(Math.round(a[0] + (i * dx) / steps), Math.round(a[1] + (i * dy) / steps), w, w, c);
  }
  function line(c, w, ...coords) {
    let a = point(coords[0], coords[1]);
    for (let i = 2; i < coords.length; i += 2) {
      const b = point(coords[i], coords[i + 1]);
      stroke(a, b, c, w);
      a = b;
    }
  }
  function poly(color, coords, outline = null, w = 1) {
    const p = [];
    for (let i = 0; i < coords.length; i += 2) p.push(point(coords[i], coords[i + 1]));
    const ys = p.map((a) => a[1]);
    for (let y = Math.min(...ys); y <= Math.max(...ys); y++) {
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i],
          b = p[(i + 1) % p.length];
        if ((a[1] <= y && b[1] > y) || (a[1] > y && b[1] <= y))
          xs.push(Math.round(a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1])));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i < xs.length; i += 2) box(xs[i], y, xs[i + 1] - xs[i] + 1, 1, color);
    }
    if (outline) for (let i = 0; i < p.length; i++) stroke(p[i], p[(i + 1) % p.length], outline, w);
  }
  function rect(x, y, w, h, color, border = null, r = 0, s = 1) {
    poly(
      color,
      [
        x + r,
        y,
        x + w - r,
        y,
        x + w,
        y + r,
        x + w,
        y + h - r,
        x + w - r,
        y + h,
        x + r,
        y + h,
        x,
        y + h - r,
        x,
        y + r,
      ],
      border,
      s,
    );
  }
  function cable(...pts) {
    line(ink, 4, ...pts);
    line(shadow, 1, ...pts.map((v) => v + 1));
  }
  function sparkle(x, y, r, c) {
    const a = Math.round(r * 0.32);
    poly(
      c,
      [
        x,
        y - r,
        x + a,
        y - a,
        x + r,
        y,
        x + a,
        y + a,
        x,
        y + r,
        x - a,
        y + a,
        x - r,
        y,
        x - a,
        y - a,
      ],
      ink,
    );
    line(light, 1, x - 1, y - 2, x - 1, y);
  }
  function ground() {
    poly(
      '#d5d0fb',
      [
        13, 161, 143, 106, 352, 145, 352, 152, 301, 184, 242, 207, 213, 228, 143, 250, 22, 231, 8,
        223, 46, 198, 61, 194, 80, 181,
      ],
    );
    poly('#aaa2db', [70, 169, 126, 141, 259, 133, 334, 150, 284, 183, 211, 215, 74, 193]);
    poly('#8278b7', [85, 171, 157, 142, 296, 160, 199, 206, 86, 190]);
    for (let i = 0; i < 104; i++)
      for (let j = 0; j < 4; j++) {
        box(69 + i * 2, 193 + Math.floor(i * 0.31) + j * 2, 1, 1, '#8a83b8');
        box(138 + i * 2, 247 - Math.floor(i * 0.83) + j * 2, 1, 1, '#a69bda');
      }
    cable(
      287,
      148,
      336,
      155,
      342,
      161,
      342,
      167,
      337,
      172,
      309,
      187,
      299,
      187,
      285,
      184,
      280,
      180,
      283,
      176,
      291,
      172,
      304,
      172,
      317,
      177,
      319,
      182,
      316,
      188,
      299,
      196,
      281,
      196,
      213,
      185,
    );
    cable(125, 181, 93, 175, 60, 176, 46, 181, 46, 187, 53, 191, 82, 195, 101, 204);
    cable(
      220,
      225,
      227,
      214,
      240,
      204,
      250,
      204,
      258,
      209,
      258,
      214,
      253,
      217,
      247,
      217,
      241,
      213,
      241,
      205,
      248,
      198,
      274,
      186,
      274,
      179,
      269,
      176,
      238,
      174,
    );
  }
  function tower() {
    plane = (x, y) => [246 + x, 99 + y + x * 0.15];
    rect(6, 64, 52, 9, deep, ink, 2, 2);
    for (let k = 2; k >= 0; k--) {
      let y = k * 23;
      poly(mid, [60, y, 94, y - 20, 96, y - 18, 96, y + 1, 60, y + 22], ink, 2);
      poly(light, [0, y, 35, y - 20, 95, y - 20, 60, y], ink, 2);
      line(lilac, 2, 11, y - 3, 34, y - 16, 82, y - 16);
      rect(0, y, 61, 23, shadow, ink, 2, 2);
      rect(1, y + 1, 59, 18, body, null, 1);
      line(light, 2, 2, y + 1, 57, y + 1);
      rect(4, y + 4, 53, 13, deep, ink, 1, 1);
      rect(7, y + 6, 31, 8, edge, null);
      for (let j = 0; j < 12; j++) line(ink, 1, 9 + j * 2, y + 7, 9 + j * 2, y + 13);
      line(shadow, 1, 7, y + 6, 36, y + 6);
      rect(42, y + 8, 3, 3, k === 1 ? gold : mint);
      rect(50, y + 8, 3, 3, mid);
      for (let j = 0; j < 9; j++) line(edge, 1, 70 + j * 2, y + 2 - j, 70 + j * 2, y + 13 - j);
      line(lilac, 1, 64, y + 3, 94, y - 14);
      line(shadow, 2, 64, y + 18, 94, y + 1);
    }
    plane = identity;
  }
  function computer() {
    // Bottom drive enclosure and feet
    plane = (x, y) => [60 + x, 154 + y + 0.15 * x];
    poly(deep, [7, 24, 153, 24, 187, 3, 187, 9, 151, 31, 7, 31], ink, 2);
    poly(mid, [150, 1, 205, -32, 205, -8, 150, 26], ink, 2);
    poly(body, [0, 0, 55, -33, 205, -33, 150, 0], ink, 2);
    rect(0, 0, 151, 26, lilac, ink, 2, 2);
    rect(1, 1, 149, 22, light, null, 1);
    rect(2, 4, 146, 18, body);
    line(mid, 1, 4, 22, 146, 22);
    for (let i = 0; i < 12; i++) line(edge, 1, 8 + i * 3, 8, 8 + i * 3, 16);
    rect(56, 8, 8, 8, violet, ink, 1);
    line(sky, 1, 57, 9, 62, 9);
    rect(80, 6, 61, 14, lilac, edge, 1);
    rect(84, 9, 49, 3, ink);
    rect(123, 15, 11, 2, mid, ink);
    rect(85, 15, 5, 1, mint, edge);
    for (let i = 0; i < 15; i++) line(edge, 1, 161 + i * 2, 1 - i * 1.2, 161 + i * 2, 12 - i * 1.2);
    line(shadow, 2, 154, 22, 202, -7);
    rect(16, -11, 120, 9, shadow, ink, 1, 2);
    line(mid, 2, 19, -5, 131, -5);
    // Monitor housing
    plane = (x, y) => [68 + x, 43 + y + x * 0.15];
    poly(mid, [126, 2, 174, -24, 185, -23, 191, -17, 191, 70, 186, 77, 137, 106, 126, 101], ink, 2);
    poly('#aaa6cd', [139, 5, 184, -20, 189, -16, 189, 67, 139, 96]);
    poly(lilac, [1, 3, 5, -2, 53, -30, 180, -30, 188, -25, 136, 6], ink, 2);
    poly(body, [9, 0, 53, -27, 179, -27, 134, 0]);
    line(light, 2, 7, 0, 53, -27, 176, -27);
    for (let i = 0; i < 11; i++) line(mid, 1, 76 + i * 6, -9, 97 + i * 6, -21);
    for (let i = 0; i < 11; i++) line(light, 1, 76 + i * 6, -8, 97 + i * 6, -20);
    line(edge, 1, 151, -1, 151, 95);
    line(body, 1, 152, -1, 152, 93);
    for (let i = 0; i < 11; i++) {
      line(edge, 1, 159 + i * 2.45, 8 - i * 1.45, 159 + i * 2.45, 34 - i * 1.45);
      line(lilac, 1, 160 + i * 2.45, 8 - i * 1.45, 160 + i * 2.45, 34 - i * 1.45);
    }
    for (let i = 0; i < 22; i++) {
      const x = 155 + i * 1.5,
        y = 84 - i * 0.9;
      for (let j = 0; j < 5; j++)
        if ((i + j) % 2 === 0) line(shadow, 1, x, y - j * 2, x, y - j * 2);
    }
    line(shadow, 3, 141, 100, 186, 73, 189, 69);
    rect(0, 0, 139, 107, mid, ink, 5, 2);
    rect(1, 1, 136, 102, light, null, 4);
    rect(3, 4, 132, 99, body, null, 3);
    poly(lilac, [1, 96, 8, 101, 130, 101, 135, 96, 135, 103, 130, 105, 6, 105]);
    line(light, 1, 5, 2, 131, 2);
    line(light, 1, 2, 5, 2, 95);
    rect(9, 9, 121, 80, shadow, edge, 5);
    poly(mid, [12, 12, 127, 12, 123, 18, 19, 18, 17, 82, 11, 86]);
    poly(light, [11, 85, 20, 78, 123, 78, 128, 84, 124, 88, 15, 88]);
    poly(lilac, [120, 16, 128, 12, 128, 84, 120, 80]);
    rect(15, 14, 109, 70, ink, ink, 6, 2);
    rect(17, 16, 105, 66, '#191d3f', null, 6);
    rect(19, 18, 101, 61, '#23274d', null, 5);
    for (let j = 0; j < 27; j++) line('#1d2042', 1, 19, 22 + 2 * j, 120, 22 + 2 * j);
    poly('#34375a', [21, 25, 26, 20, 70, 20, 58, 24, 27, 24, 21, 30]);
    // Tiny bezel controls
    rect(10, 94, 9, 5, purple, edge);
    rect(11, 94, 2, 4, sky);
    line(edge, 1, 22, 95, 33, 95);
    line(mid, 1, 22, 98, 29, 98);
    for (let k = 0; k < 2; k++) rect(99 + 8 * k, 94, 5, 4, mid, edge, 1);
    rect(118, 93, 9, 6, lilac, ink, 1);
    rect(120, 95, 4, 2, mint);
    plane = identity;
  }
  function keyboard() {
    plane = (x, y) => [17 + x * 0.95, 218 + y + x * 0.15];
    poly(shadow, [0, 0, 42, -28, 177, -28, 177, -21, 134, 7, 0, 7], ink, 2);
    poly(body, [0, 0, 42, -29, 177, -29, 134, 0], ink, 2);
    line(light, 2, 3, 0, 134, 0);
    line(mid, 3, 2, 3, 133, 3);
    line(ink, 1, 135, 2, 135, 5);
    for (let row = 0; row < 4; row++) {
      let keys = [
        [9, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 12],
        [12, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 17],
        [15, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 14],
        [10, 10, 9, 47, 9, 9, 10],
      ][row];
      let x = 40 - row * 9,
        y = -25 + row * 6;
      keys.push(8, 8);
      keys.forEach((w, k) => {
        const color =
          k === 0 && row === 0
            ? orange
            : k === keys.length - 3 && row === 2
              ? violet
              : k >= keys.length - 2
                ? mid
                : w > 8 && w < 24
                  ? lilac
                  : light;
        poly(
          shadow,
          [x - 6, y + 3, x + w - 6, y + 3, x + w, y, x + w, y + 2, x + w - 6, y + 5, x - 6, y + 5],
          ink,
        );
        poly(color, [x, y - 2, x + w - 1, y - 2, x + w - 7, y + 2, x - 6, y + 2], edge);
        x += w + 1;
      });
    }
    plane = (x, y) => [x + 14, y];
    poly('#9389ca', [176, 225, 207, 215, 219, 220, 219, 227, 202, 240, 179, 237]);
    poly(
      lilac,
      [176, 227, 194, 215, 205, 215, 216, 219, 216, 225, 200, 236, 183, 234, 176, 231],
      ink,
      2,
    );
    poly(light, [177, 226, 195, 214, 206, 214, 215, 218, 199, 230, 181, 230], ink);
    line(mid, 1, 182, 228, 199, 228, 212, 219);
    line(edge, 1, 188, 219, 207, 223);
    line(edge, 1, 204, 215, 197, 220);
    plane = identity;
  }
  function plant() {
    plane = (x, y) => [39 + x, 141 + y];
    poly('#f48951', [-15, 0, 15, 0, 12, 20, 8, 23, -9, 23, -13, 20], ink, 2);
    poly('#cb593f', [7, 2, 15, 1, 11, 20, 6, 22]);
    line('#ffcd87', 3, -10, 8, -9, 18);
    rect(-18, -3, 35, 9, '#ffae60', ink, 2, 2);
    line('#ffe598', 2, -15, -1, 4, -1);
    rect(-14, -4, 28, 5, edge, ink, 1);
    const leaf = (coords, c) => poly(c, coords, ink, 1);
    leaf([-5, -6, -10, -24, -6, -44, -1, -53, 5, -41, 7, -25, 4, -5], '#48c79e');
    line('#c1f674', 2, -5, -39, -2, -47, -2, -22);
    leaf([0, -7, 7, -33, 20, -44, 18, -28, 6, -8], '#80dc74');
    leaf([-1, -6, -11, -27, -21, -35, -29, -36, -26, -23, -17, -14, -7, -6], '#8ede72');
    line('#d4fb84', 2, -25, -33, -15, -25, -10, -16);
    leaf([-3, -2, -19, -19, -31, -20, -24, -9, -9, -2], '#36a987');
    leaf([0, -2, 7, -19, 23, -27, 27, -25, 18, -12, 4, -2], '#41b284');
    line('#c3f769', 2, 9, -15, 21, -24);
    leaf([-1, -1, -8, -17, -6, -28, 0, -23, 4, -10, 3, -2], '#a5ea66');
    leaf([4, -1, 15, -13, 23, -12, 17, -5, 8, -1], '#8de069');
    plane = identity;
  }
  // Cache the still layers. Only the screen, indicator lamps and floating scope change.
  function backdrop() {
    ground();
    tower();
    computer();
    keyboard();
    plant();
    sparkle(48, 52, 8, gold);
    sparkle(23, 77, 4, sky);
    sparkle(279, 218, 8, sky);
    sparkle(302, 207, 4, gold);
    sparkle(332, 23, 6, gold);
  }
  function display(t) {
    plane = (x, y) => [68 + x, 43 + y + x * 0.15];
    const float = Math.round(Math.sin(t * 1.8) * 1.5);
    for (let i = 2; i >= 0; i--) {
      const x = 44,
        y = 27 + i * 10 + float;
      const cap = (offset, c) =>
        poly(
          c,
          [
            x,
            y + offset,
            x + 4,
            y + offset - 4,
            x + 12,
            y + offset - 6,
            x + 25,
            y + offset - 6,
            x + 34,
            y + offset - 4,
            x + 38,
            y + offset,
            x + 35,
            y + offset + 4,
            x + 27,
            y + offset + 6,
            x + 12,
            y + offset + 6,
            x + 4,
            y + offset + 4,
          ],
          ink,
        );
      poly(
        '#27cd9a',
        [
          x,
          y,
          x + 38,
          y,
          x + 38,
          y + 9,
          x + 34,
          y + 13,
          x + 26,
          y + 15,
          x + 12,
          y + 15,
          x + 4,
          y + 13,
          x,
          y + 9,
        ],
        ink,
        2,
      );
      poly('#158879', [x + 29, y, x + 37, y, x + 37, y + 9, x + 32, y + 12, x + 29, y + 12]);
      cap(0, i === 0 ? '#95ffce' : mint);
      line('#bdffe1', 2, x + 4, y + 6, x + 4, y + 9);
      line(mint, 2, x + 8, y + 7, x + 8, y + 11);
      line(mint, 2, x + 19, y + 10, x + 22, y + 10);
      if (!i) line(light, 1, x + 4, y, x + 10, y - 3, x + 19, y - 4);
    }
    // Magnifier
    const x = 81 + Math.round(4 * Math.sin(t * 1.1)),
      y = 51 + Math.round(3 * Math.cos(t * 1.5));
    line(ink, 7, x + 6, y + 6, x + 16, y + 16);
    line(gold, 4, x + 9, y + 9, x + 17, y + 17);
    line(light, 1, x + 10, y + 9, x + 17, y + 16);
    rect(x - 11, y - 11, 22, 22, '#e9e1ff', ink, 7, 2);
    rect(x - 8, y - 8, 16, 16, violet, ink, 5);
    line(sky, 2, x - 6, y, x - 2, y - 5, x + 4, y - 5);
    line(light, 2, x - 5, y, x - 2, y - 4);
    line(mint, 1, 24, 67, 28, 70, 24, 73);
    if (t % 1.4 < 0.85) line(mint, 2, 31, 73, 37, 73);
    for (let i = 0; i < 4; i++)
      line(i % 2 ? '#9384fb' : '#61cbc0', 1, 99, 24 + i * 3, 112 - (i % 3) * 4, 24 + i * 3);
    plane = identity;
    for (let i = 0; i < 3; i++) if (Math.sin(t * 3 + i * 7) > 0) box(296, 115 + i * 23, 4, 3, mint);
    const top = 22 + Math.round(3 * Math.sin(t * 1.35));
    plane = (x, y) => [235 + x, top + y];
    rect(7, 6, 77, 54, shadow, ink, 2, 2);
    rect(0, 0, 78, 54, light, ink, 2, 2);
    rect(1, 1, 76, 10, violet, ink);
    line(sky, 1, 3, 2, 76, 2);
    line(light, 2, 5, 5, 9, 5);
    for (let i = 0; i < 2; i++) rect(60 + i * 8, 4, 4, 4, i ? gold : body, ink);
    for (let i = 0; i < 4; i++) line('#e6e1fa', 1, 5, 18 + i * 9, 73, 18 + i * 9);
    for (let i = 0; i < 8; i++) line('#e6e1fa', 1, 8 + 9 * i, 14, 8 + 9 * i, 50);
    const graph = [
      6, 34, 14, 34, 18, 30, 22, 34, 30, 34, 34, 19, 40, 45, 46, 28, 51, 34, 58, 34, 62, 31, 67, 34,
      72, 34,
    ];
    line(violet, 2, ...graph);
    const at = 6 + ((Math.floor(t * 20) + 45) % 66);
    for (let i = 2; i < graph.length; i += 2)
      if (at <= graph[i]) {
        const y =
          graph[i - 1] +
          ((graph[i + 1] - graph[i - 1]) * (at - graph[i - 2])) / (graph[i] - graph[i - 2]);
        rect(at - 2, y - 2, 5, 5, mint, ink, 1);
        break;
      }
    plane = identity;
  }
  backdrop();
  const base = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const control = document.querySelector('#motion');
  let paused = motion.matches,
    onscreen = true,
    timer,
    ticks = 0;
  function draw() {
    ctx.putImageData(base, 0, 0);
    display(ticks / 12);
    if (!paused) ticks++;
  }
  function sync() {
    clearInterval(timer);
    control.setAttribute('aria-label', paused ? 'Play illustration' : 'Pause illustration');
    control.dataset.paused = String(paused);
    if (!paused && onscreen && !document.hidden) timer = setInterval(draw, 1000 / 12);
  }
  control.onclick = () => {
    paused = !paused;
    sync();
  };
  motion.addEventListener('change', () => {
    paused = motion.matches;
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  draw();
  sync();
  new IntersectionObserver((entries) => {
    onscreen = entries[0].isIntersecting;
    sync();
  }).observe(canvas);
})();
