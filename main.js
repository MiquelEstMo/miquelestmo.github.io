// Fragments de trombó: [fitxer, llargada de la barra (0-50) cada 50 ms segons Audio-Visualizer]
const TROMBONES = [
  ['herr-2', [1,20,24,25,33,33,32,34,32,27,24,29,23,30,30,35,37,20,21,10,8,12,19,22,22,22,24,27,30,31,30,32,31,28,27,26,26,23,20,24,20,23,24,26,24,24,28,26,15,16,14,16,18,17,20,20,20,22,15,6,6,9,16,18,19,21,20,21,18,20,20,21,23,23,29,24,21,21,22,22,19,22,23,25,22,25,24,27,24,21,18,18,17,19,16,18,19,15,13,11,11,10,8,5,2,1,1,0,1,1,1,1,0,0,0,0,0,0,0]],
  ['vom-3', [2,15,17,22,22,30,32,29,29,21,28,31,19,22,21,25,22,23,18,12,8,17,22,27,25,25,30,33,28,15,13,20,21,25,23,24,29,30,29,21,17,17,19,20,21,22,30,24,26,28,31,34,37,30,28,24,25,28,26,15,12,21,20,16,16,16,18,19,19,19,20,22,23,26,26,24,26,25,30,22,26,24,21,21,22,23,23,19,18,21,20,18,17,16,14,13,15,17,15,13,12,11,10,10,7,4,3,2,1,1,1,1,0,1,1,0,0,0,0,0]],
  ['coral-3', [0,2,14,13,18,20,29,30,30,18,18,21,30,29,25,33,32,25,12,14,22,20,21,25,27,28,27,17,21,23,25,27,24,25,26,12,9,16,21,18,22,21,21,21,18,20,21,24,23,26,24,22,19,15,22,22,26,32,31,29,23,18,24,25,33,27,26,29,27,23,19,15,20,20,21,22,23,22,18,19,25,26,22,20,25,26,18,14,14,14,17,22,23,20,19,20,23,27,27,32,30,28,28,26,26,24,22,23,21,19,16,17,20,21,21,16,16,16,14,16,16,12,16,13,12,10,10,13,7,3,2,1,1,0,0,0,0,0]],
  ['vom-e', [0,0,1,14,12,16,16,23,19,28,21,26,27,23,24,23,25,23,25,28,25,18,14,16,18,25,25,23,28,24,24,21,20,22,19,19,19,21,20,25,25,18,12,12,16,16,18,20,21,19,22,23,26,20,22,26,24,20,14,9,5,1,0]],
  ['herr-d', [0,10,19,18,20,21,25,25,21,23,28,27,26,28,29,33,36,27,24,16,8,12,20,26,27,27,29,29,27,19,15,15,28,28,25,29,28,26,22,16,13,17,33,24,22,21,22,23,21,21,24,20,17,20,17,13,12,7,1,0,0]],
];

const bar = document.getElementById('bar');
function drawBar(n) {
  bar.style.transform = `scaleX(${n / 50})`;
  bar.style.background = n < 30 ? '#37d67a' : n < 45 ? '#ffd24d' : '#ff5c5c';
}
drawBar(28);

const button = document.querySelector('.try');
const player = new Audio();
player.volume = .65;
let take = -1, frame = 0;

function loop() {
  drawBar(TROMBONES[take][1][Math.floor(player.currentTime / .05)] ?? 0);
  frame = requestAnimationFrame(loop);
}

function stop() {
  cancelAnimationFrame(frame);
  player.pause();
  button.setAttribute('aria-pressed', 'false');
  drawBar(28);
}

button.addEventListener('click', async () => {
  if (button.getAttribute('aria-pressed') === 'true') return stop();
  take = (take + 1) % TROMBONES.length;
  button.setAttribute('aria-pressed', 'true');
  player.src = `assets/audio/trombons_${TROMBONES[take][0]}.mp3`;
  loop();
  try {
    await player.play();
  } catch (err) {
    if (err.name !== 'AbortError') stop();
  }
});
player.addEventListener('ended', stop);

const links = [...document.querySelectorAll('nav a')];
const observer = new IntersectionObserver(entries => {
  for (const e of entries) if (e.isIntersecting)
    links.forEach(a => a.hash === '#' + e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}, { rootMargin: '-25% 0px -65% 0px' });
document.querySelectorAll('main section').forEach(s => observer.observe(s));
