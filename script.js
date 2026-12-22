const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 1. Efek mengetik: ubah daftar kata sesuai target posisi */
const words = ['Penetration Tester', 'Security Analyst', 'SOC Analyst'];
const out = document.getElementById('typed');
if (reduce) { out.textContent = words[0]; } else {
  let w = 0, c = 0, del = false;
  (function tick() {
    const word = words[w];
    out.textContent = word.slice(0, c);
    if (!del && c === word.length) { del = true; return setTimeout(tick, 1500); }
    if (del && c === 0) { del = false; w = (w + 1) % words.length; }
    c += del ? -1 : 1;
    setTimeout(tick, del ? 45 : 90);
  })();
}

/* 2. Menu aktif mengikuti bagian yang sedang dilihat */
const links = [...document.querySelectorAll('.nav nav a')];
const secs = links.map((a) => document.querySelector(a.getAttribute('href')));
const spy = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
secs.forEach((s) => spy.observe(s));

/* 3. Muncul saat di-scroll + hitung angka statistik */
const count = (el) => {
  const to = +el.dataset.count; let n = 0;
  if (reduce || !to) { el.textContent = to; return; }
  const id = setInterval(() => { el.textContent = ++n; if (n >= to) clearInterval(id); }, 90);
};
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  e.target.querySelectorAll('[data-count]').forEach(count);
  io.unobserve(e.target);
}), { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

/* 4. Tab Portfolio */
const tabs = document.querySelectorAll('.tabs button');
tabs.forEach((b) => b.addEventListener('click', () => {
  tabs.forEach((x) => x.setAttribute('aria-selected', x === b));
  document.querySelectorAll('.panel').forEach((p) => (p.hidden = p.id !== b.dataset.t));
}));

/* 5. Formulir: membuka aplikasi email. Ganti email tujuan di bawah */
document.getElementById('f').addEventListener('submit', (e) => {
  e.preventDefault();
  const d = new FormData(e.target);
  const body = encodeURIComponent(d.get('m') + '\n\n' + d.get('n') + ' (' + d.get('e') + ')');
  location.href = 'mailto:email@contoh.com?subject=' + encodeURIComponent('Pesan dari portofolio') + '&body=' + body;
});

/* 6. Cahaya mengikuti kursor */
if (!reduce) addEventListener('mousemove', (e) => {
  document.body.style.setProperty('--mx', e.clientX + 'px');
  document.body.style.setProperty('--my', e.clientY + 'px');
});
