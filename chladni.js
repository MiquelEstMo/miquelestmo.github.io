// Figures de Chladni: la sorra d'una placa que vibra s'acumula on no es mou.
// Els punts alternen entre una figura i el nom.
(() => {
  const TEXT = 'miquel';
  const MODES = [[3, 5], [1, 4], [2, 7], [5, 6], [3, 8]];
  const CYCLE = 12, NAME_AT = 6;      // segons
  const W = 920, H = 400, STEP = 1 / 60;
  const button = document.getElementById('chladni');
  const canvas = button.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const count = innerWidth < 600 ? 5000 : 9000;
  const points = Array.from({ length: count }, () => [Math.random() * 2, Math.random()]);
  const jitter = s => (Math.random() - .5) * s;
  let targets, time = 0, last = 0, frame = 0, visible = false, paused = false;

  function makeTargets() {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.font = '600 215px Mono, monospace';
    g.textAlign = 'center';
    g.fillText(TEXT, W / 2, 265);
    const data = g.getImageData(0, 0, W, H).data, inside = [];
    for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2)
      if (data[(y * W + x) * 4 + 3] > 128) inside.push([x / W * 2, y / H]);
    targets = points.map(() => inside[Math.random() * inside.length | 0]);
  }

  // Amplitud de la vibració al punt (x, y) per al mode (a, b)
  function plate(a, b, x, y) {
    const c = (n, v) => Math.cos(n * Math.PI * v);
    return c(a, x) * c(b, y) - c(b, x) * c(a, y);
  }

  function step() {
    time += STEP;
    const k = time % CYCLE;
    const [a, b] = MODES[Math.floor(time / CYCLE) % MODES.length];
    points.forEach((p, i) => {
      if (k > NAME_AT) {
        p[0] += (targets[i][0] - p[0]) * .07 + jitter(.002);
        p[1] += (targets[i][1] - p[1]) * .07 + jitter(.003);
        return;
      }
      const s = Math.abs(plate(a, b, p[0], p[1])) * (k < .8 ? .12 : .04) + (k < .4 ? .05 : .0006);
      p[0] += jitter(s);
      p[1] += jitter(s);
      if (p[0] < 0 || p[0] > 2) p[0] = Math.random() * 2;
      if (p[1] < 0 || p[1] > 1) p[1] = Math.random();
    });
  }

  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = devicePixelRatio || 1;
    if (canvas.width !== Math.round(w * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const size = w < 500 ? 1.1 : 1.4;
    points.forEach((p, i) => {
      ctx.fillStyle = i % 5 ? '#bfe9d2' : '#37d67a';
      ctx.fillRect(p[0] / 2 * w, p[1] * h, size, size);
    });
  }

  function loop(now) {
    let elapsed = Math.min((now - last) / 1000, .1);
    if (elapsed >= STEP * .9) {
      last = now;
      for (; elapsed >= STEP * .9; elapsed -= STEP) step();
      draw();
    }
    frame = requestAnimationFrame(loop);
  }

  function update() {
    cancelAnimationFrame(frame);
    if (still.matches) {
      points.forEach((p, i) => { [p[0], p[1]] = targets[i]; });
      draw();
    } else if (visible && !paused) {
      last = performance.now();
      frame = requestAnimationFrame(loop);
    }
  }

  document.fonts.load('600 215px Mono').catch(() => {}).then(() => {
    makeTargets();
    button.addEventListener('click', () => {
      paused = !paused;
      button.setAttribute('aria-pressed', String(paused));
      update();
    });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; update(); }).observe(button);
    new ResizeObserver(draw).observe(canvas);
    still.addEventListener('change', update);
  });
})();
