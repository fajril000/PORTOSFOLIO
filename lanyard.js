/* Lanyard interaktif: tali berfisika (Verlet) + kartu yang bisa ditarik dan dilempar */
(function () {
const lan = document.getElementById('lan');
const card = document.getElementById('idc');
if (!lan || !card) return;
const svg = lan.querySelector('.rope');
const [r1, r2, r3] = svg.querySelectorAll('path');
const hook = svg.querySelector('.hook');
const tip = lan.querySelector('.tip');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const N = 6;                 // jumlah ruas tali
  const GRAVITY = 0.6;         // naikkan agar kartu terasa lebih berat
  const FRICTION = 0.992;      // turunkan agar ayunan cepat berhenti
let pts, L, D, W, grabbed = null, raf = 0, last = 0, acc = 0, running = false;

function init() {
    W = lan.clientWidth;
    const narrow = matchMedia('(max-width: 820px)').matches;
    const hero = lan.closest('.hero');
    // titik gantung: di atas hero (layar lebar) atau pin pendek (layar sempit)
    const top = narrow ? -70 : Math.max(hero.getBoundingClientRect().top - lan.getBoundingClientRect().top - 30, -360);
    const endY = 28;           // ujung tali saat kartu diam
    L = (endY - top) / N;
    D = card.offsetHeight / 2;
    pts = [];
    for (let i = 0; i <= N; i++) { const y = top + L * i; pts.push({ x: W / 2, y, px: W / 2, py: y }); }
    const c = { x: W / 2, y: endY + D, px: W / 2, py: endY + D };
    pts.push(c);
    pts[0].pin = true;
    if (!reduce) { c.px -= 14; pts[N].px -= 5; }   // dorongan awal supaya berayun
}

function step() {
    pts.forEach((p) => {
    if (p.pin) return;
    if (p.grab) { p.px = p.x; p.py = p.y; p.x = p.tx; p.y = p.ty; return; }
      const vx = Math.max(-30, Math.min(30, (p.x - p.px) * FRICTION));
      const vy = Math.max(-30, Math.min(30, (p.y - p.py) * FRICTION));
    p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + GRAVITY;
    });
    for (let k = 0; k < 24; k++) {
    for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], rest = i < N ? L : D;
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-4, diff = (d - rest) / d;
        const wa = a.pin || a.grab ? 0 : 1, wb = b.pin || b.grab ? 0 : 1, s = wa + wb;
        if (!s) continue;
        a.x += (dx * diff * wa) / s; a.y += (dy * diff * wa) / s;
        b.x -= (dx * diff * wb) / s; b.y -= (dy * diff * wb) / s;
    }
    }
}

function draw() {
    const P = pts[N], C = pts[N + 1];
    const ang = Math.atan2(-(C.x - P.x), C.y - P.y);
    card.style.transform = 'translate(' + (P.x - W / 2) + 'px,' + P.y + 'px) rotate(' + ang + 'rad)';
    let d = 'M' + pts[0].x + ' ' + pts[0].y;
    for (let i = 1; i < N; i++) {
    d += ' Q' + pts[i].x + ' ' + pts[i].y + ' ' + (pts[i].x + pts[i + 1].x) / 2 + ' ' + (pts[i].y + pts[i + 1].y) / 2;
    }
    d += ' L' + P.x + ' ' + P.y;
    r1.setAttribute('d', d); r2.setAttribute('d', d); r3.setAttribute('d', d);
    hook.setAttribute('cx', pts[0].x); hook.setAttribute('cy', pts[0].y);
}

function loop(t) {
    raf = requestAnimationFrame(loop);
    acc += Math.min(t - last, 50); last = t;
    while (acc >= 16.67) { step(); acc -= 16.67; }
    draw();
}
function start() { if (running) return; running = true; last = performance.now(); acc = 0; raf = requestAnimationFrame(loop); }
function stop() { running = false; cancelAnimationFrame(raf); }

  /* tarik dan lempar */
card.addEventListener('pointerdown', (e) => {
    const r = lan.getBoundingClientRect(), C = pts[N + 1];
    grabbed = { ox: e.clientX - r.left - C.x, oy: e.clientY - r.top - C.y };
    C.grab = true; C.tx = C.x; C.ty = C.y;
    card.setPointerCapture(e.pointerId);
    card.classList.add('grabbing');
    if (tip) tip.classList.add('gone');
    e.preventDefault();
});
card.addEventListener('pointermove', (e) => {
    if (!grabbed) return;
    const r = lan.getBoundingClientRect(), C = pts[N + 1], A = pts[0];
    let x = e.clientX - r.left - grabbed.ox, y = e.clientY - r.top - grabbed.oy;
    const max = N * L + D - 2, dx = x - A.x, dy = y - A.y, d = Math.hypot(dx, dy);
    if (d > max) { x = A.x + (dx / d) * max; y = A.y + (dy / d) * max; }  // tali tidak bisa melar
    C.tx = x; C.ty = y;
});
const release = () => {
    if (!grabbed) return;
    pts[N + 1].grab = false; grabbed = null; card.classList.remove('grabbing');
};
card.addEventListener('pointerup', release);
card.addEventListener('pointercancel', release);

  /* keyboard: Enter atau Spasi memberi dorongan */
card.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    pts[N + 1].px += (Math.random() < 0.5 ? -1 : 1) * 22;
});

init(); draw();
new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? start() : stop()))).observe(lan);
let tm;
addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(() => { init(); draw(); }, 200); });
})();
