const canvas = document.getElementById('plot');
const ctx = canvas.getContext('2d');
const css = getComputedStyle(document.documentElement);
const color = name => css.getPropertyValue('--' + name).trim();
const NAMES = Object.keys(SPECTRA);
const FMIN = 20, FMAX = 20000, DB_MIN = -140, DB_MAX = -20;
const buttons = [...document.querySelectorAll('[data-sound]')];
let audioCtx, analyser, bins, player, gain, playing = null, frame = 0;

function draw() {
  const w = canvas.clientWidth, h = canvas.clientHeight, dpr = devicePixelRatio || 1;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const L = 38, R = w - 8, T = 18, B = h - 26;
  const x = f => L + Math.log(f / FMIN) / Math.log(FMAX / FMIN) * (R - L);
  const y = db => B - (Math.max(DB_MIN, Math.min(DB_MAX, db)) - DB_MIN) / (DB_MAX - DB_MIN) * (B - T);

  ctx.font = '12px Mono, monospace';
  ctx.lineWidth = 1;
  ctx.strokeStyle = color('line');
  ctx.fillStyle = color('text');
  ctx.textAlign = 'right';
  for (let db = DB_MIN; db <= DB_MAX; db += 40) {
    ctx.beginPath(); ctx.moveTo(L, y(db)); ctx.lineTo(R, y(db)); ctx.stroke();
    ctx.fillText(db, L - 6, y(db) + 4);
  }
  ctx.textAlign = 'left';
  ctx.fillText('dBFS', L, 11);
  ctx.textAlign = 'center';
  for (const [f, label] of [[100, '100'], [1000, '1k'], [10000, '10k']]) ctx.fillText(label, x(f), h - 6);
  ctx.textAlign = 'left'; ctx.fillText('20', L, h - 6);
  ctx.textAlign = 'right'; ctx.fillText('Hz', R, h - 6);

  if (playing && analyser) {
    analyser.getFloatFrequencyData(bins);
    const step = audioCtx.sampleRate / analyser.fftSize;
    ctx.beginPath(); ctx.moveTo(L, B);
    for (let px = L; px <= R; px += 2) {
      const at = p => FMIN * Math.pow(FMAX / FMIN, (p - L) / (R - L)) / step;
      const from = Math.floor(at(px)), to = Math.max(from + 1, Math.ceil(at(px + 2)));
      let max = DB_MIN;
      for (let i = from; i < to && i < bins.length; i++) max = Math.max(max, bins[i]);
      ctx.lineTo(px, y(max));
    }
    ctx.lineTo(R, B); ctx.closePath();
    ctx.globalAlpha = .35; ctx.fillStyle = color(playing); ctx.fill(); ctx.globalAlpha = 1;
  }

  ctx.lineJoin = 'round';
  for (const name of NAMES) {
    ctx.globalAlpha = !playing || playing === name ? 1 : .2;
    ctx.lineWidth = playing === name ? 2.5 : 1.75;
    ctx.strokeStyle = color(name);
    ctx.beginPath();
    for (const [f, db] of SPECTRA[name]) ctx.lineTo(x(f), y(db));
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// Fragments de trombó: [fitxer, llargada de la barra (0-50) cada 50 ms segons Audio-Visualizer]
const TROMBONES = [
  ['vom-e', [0,3,5,6,10,12,12,14,18,24,23,29,30,27,31,29,35,26,32,25,31,32,22,18,22,28,23,22,20,22,24,22,23,24,26,26,27,22,16,13,16,16,19,14,16,14,19,17,24,25,22,23,15,17,10,7,6,1,0]],
  ['herr-d', [0,3,6,13,17,20,23,31,22,25,21,25,28,33,29,33,32,31,28,18,18,12,15,20,23,21,19,23,22,22,18,19,24,30,24,22,25,25,22,15,13,15,20,20,18,20,18,18,25,23,24,30,21,17,15,10,6,5,2,0]],
  ['vom-b', [0,2,4,5,4,8,12,16,15,17,21,26,27,29,27,29,24,28,32,31,32,20,15,21,19,19,17,22,22,22,18,17,18,18,15,11,10,9,2,1,0]],
  ['herr-e', [10,12,18,21,17,18,22,25,28,26,25,31,29,35,33,30,27,24,30,32,26,24,24,25,27,26,29,26,23,25,29,28,31,25,27,23,18,19,15,20,18,19,18,8,7,6,3,2,2,1,1,1,1,0,0,0,0,0,0]],
  ['vom-d', [15,20,16,18,19,18,15,21,21,28,23,27,26,32,29,34,30,38,27,26,26,24,26,24,21,24,22,23,20,19,15,15,15,17,14,13,9,10,10,8,10,9,5,4,3,3,2,2,2,1,1,1,1,1,0,0,0,0,0,0]],
];
let take = -1;
const bar = document.getElementById('bar');
function drawBar(n) {
  bar.style.transform = `scaleX(${n / 50})`;
  bar.style.background = n < 30 ? '#37d67a' : n < 45 ? '#ffd24d' : '#ff5c5c';
}
drawBar(28);

function loop() { draw(); if (playing === 'trombone') drawBar(TROMBONES[take][1][Math.floor(player.currentTime / .05)] ?? 0); frame = requestAnimationFrame(loop); }

function stop() {
  cancelAnimationFrame(frame);
  if (player) player.pause();
  playing = null;
  drawBar(28);
  buttons.forEach(b => b.setAttribute('aria-pressed', 'false'));
  draw();
}

async function play(name) {
  stop();
  if (!audioCtx) {
    audioCtx = new AudioContext();
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 8192;
    analyser.smoothingTimeConstant = .75;
    bins = new Float32Array(analyser.frequencyBinCount);
    player = new Audio();
    gain = audioCtx.createGain();
    const source = audioCtx.createMediaElementSource(player);
    source.connect(analyser);
    source.connect(gain).connect(audioCtx.destination);
    player.addEventListener('ended', stop);
  }
  playing = name;
  buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sound === name)));
  try {
    await audioCtx.resume();
    if (playing !== name) return;
    gain.gain.value = name === 'trombone' ? .65 : .6;
    if (name === 'trombone') {
      take = (take + 1) % TROMBONES.length;
      player.src = `assets/audio/trombons_${TROMBONES[take][0]}.mp3`;
    } else {
      player.src = `assets/audio/example_${name}.wav`;
    }
    await player.play();
    if (playing === name) { cancelAnimationFrame(frame); loop(); }
  } catch (err) {
    if (err.name === 'AbortError') return;
    stop();
    document.getElementById('status').textContent = "No s'ha pogut reproduir el so.";
  }
}

buttons.forEach(b => b.addEventListener('click', () => playing === b.dataset.sound ? stop() : play(b.dataset.sound)));
new ResizeObserver(draw).observe(canvas);
document.fonts.ready.then(draw);

const links = [...document.querySelectorAll('nav a')];
const observer = new IntersectionObserver(entries => {
  for (const e of entries) if (e.isIntersecting)
    links.forEach(a => a.hash === '#' + e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}, { rootMargin: '-25% 0px -65% 0px' });
document.querySelectorAll('main section').forEach(s => observer.observe(s));
