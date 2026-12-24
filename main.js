// Fragments de trombó: [fitxer, llargada de la barra (0-50) cada 50 ms segons Audio-Visualizer]
const TROMBONES = [
  ['vom-e', [0,3,5,6,10,12,12,14,18,24,23,29,30,27,31,29,35,26,32,25,31,32,22,18,22,28,23,22,20,22,24,22,23,24,26,26,27,22,16,13,16,16,19,14,16,14,19,17,24,25,22,23,15,17,10,7,6,1,0]],
  ['herr-d', [0,3,6,13,17,20,23,31,22,25,21,25,28,33,29,33,32,31,28,18,18,12,15,20,23,21,19,23,22,22,18,19,24,30,24,22,25,25,22,15,13,15,20,20,18,20,18,18,25,23,24,30,21,17,15,10,6,5,2,0]],
  ['vom-b', [0,2,4,5,4,8,12,16,15,17,21,26,27,29,27,29,24,28,32,31,32,20,15,21,19,19,17,22,22,22,18,17,18,18,15,11,10,9,2,1,0]],
  ['herr-e', [10,12,18,21,17,18,22,25,28,26,25,31,29,35,33,30,27,24,30,32,26,24,24,25,27,26,29,26,23,25,29,28,31,25,27,23,18,19,15,20,18,19,18,8,7,6,3,2,2,1,1,1,1,0,0,0,0,0,0]],
  ['vom-d', [15,20,16,18,19,18,15,21,21,28,23,27,26,32,29,34,30,38,27,26,26,24,26,24,21,24,22,23,20,19,15,15,15,17,14,13,9,10,10,8,10,9,5,4,3,3,2,2,2,1,1,1,1,1,0,0,0,0,0,0]],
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
