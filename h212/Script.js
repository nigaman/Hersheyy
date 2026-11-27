// ============================================================
//  ★ EDIT HERE ★  (photos, captions, song)
//  1) Put images in  assets/photos/   and song in  assets/music/
//  2) Make the names below match your files EXACTLY (case matters)
//  3) Add or delete photo lines freely; the whole site updates
// ============================================================
const CONFIG = {
  song: {
    file: 'song12.mp3',      // ← YOUR SONG FILE
    title: 'I love you'          // ← shown under the vinyl
  },
  photos: [
      { file: 'WhatsApp Image 2026-11-27 at 10.18.46 PM (1).jpeg', caption: 'The day it all started' },
    { file: 'WhatsApp Image 2026-11-27 at 10.18.48 PM.jpeg', caption: 'The day I proposed you' },  // ← YOUR PHOTO 1
    { file: 'WhatsApp Image 2026-11-27 at 10.18.47 PM.jpeg', caption: 'My girls art at kalaGhoda I was soooo happy ' },  // ← YOUR PHOTO 2
  
    { file: 'WhatsApp Image 2026-11-27 at 10.18.47 PM (5).jpeg', caption: 'I glow more with you' },
    { file: 'WhatsApp Image 2026-11-27 at 10.18.47 PM (2).jpeg', caption: 'The best roadtrip of my life' },
    { file: 'WhatsApp Image 2026-11-27 at 10.18.47 PM (4).jpeg', caption: 'The day you gt the pepperfry job and i was the proudest' }
  ]
};
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const guard = img => img.addEventListener('error', () => img.classList.add('missing'));

  // ---------- PAGE NAVIGATION ----------
  const pages = $$('.page');
  const prevBtn = $('#prevBtn'), nextBtn = $('#nextBtn'), dotsBox = $('#dots');
  let current = 0;
  pages.forEach(() => dotsBox.appendChild(document.createElement('i')));

  function show(n) {
    current = Math.max(0, Math.min(pages.length - 1, n));
    pages.forEach((p, i) => p.classList.toggle('active', i === current));
    $$('i', dotsBox).forEach((d, i) => d.classList.toggle('cur', i === current));
    prevBtn.disabled = current === 0;
    nextBtn.textContent = current === pages.length - 1 ? 'Start over ↺' : 'Next →';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    history.replaceState(null, '', '#page' + (current + 1));
    if (current === 2) playLetter();
  }
  prevBtn.addEventListener('click', () => show(current - 1));
  nextBtn.addEventListener('click', () => show(current === pages.length - 1 ? 0 : current + 1));
  $$('[data-go]').forEach(b => b.addEventListener('click', () => show(Number(b.dataset.go))));
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') nextBtn.click();
    if (e.key === 'ArrowLeft') prevBtn.click();
  });

  // Swipe left/right on phones (ignored on sliders, progress bar, lightbox)
  let sx = 0, sy = 0, skip = false;
  document.addEventListener('touchstart', e => {
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    skip = !!e.target.closest('[data-slideshow], .progress, .lightbox');
  }, { passive: true });
  document.addEventListener('touchend', e => {
    if (skip) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx < 0 && current < pages.length - 1) show(current + 1);
      if (dx > 0 && current > 0) show(current - 1);
    }
  }, { passive: true });

  // ---------- PETALS (background decoration) ----------
  const petals = $('#petals');
  for (let i = 0; i < 14; i++) {
    const p = document.createElement('span');
    p.className = 'petal';
    p.style.left = Math.random() * 100 + '%';
    p.style.animationDuration = 9 + Math.random() * 9 + 's';
    p.style.animationDelay = -Math.random() * 14 + 's';
    p.style.scale = String(0.6 + Math.random() * 0.9);
    petals.appendChild(p);
  }

  // ---------- TAP SPARKLES ----------
  document.addEventListener('pointerdown', e => {
    if (e.target.closest('button, a, summary, .progress, .lightbox')) return;
    const h = document.createElement('span');
    h.className = 'pop'; h.textContent = '♥';
    h.style.left = e.clientX - 8 + 'px'; h.style.top = e.clientY - 8 + 'px';
    document.body.appendChild(h);
    setTimeout(() => h.remove(), 900);
  });

  // ---------- ENVELOPE ----------
  const env = $('.envelope');
  env.addEventListener('click', () => {
    env.classList.add('open');
    $('.reveal-after').hidden = false;
  });

  // ---------- LETTER (lines fade in one by one) ----------
  function playLetter() {
    const lines = $$('.letter .line');
    lines.forEach(l => l.classList.remove('show'));
    lines.forEach((l, i) => setTimeout(() => l.classList.add('show'), 700 + i * 1300));
  }

  // ---------- POLAROIDS ----------
  const grid = $('#polaroids'), box = $('.lightbox');
  CONFIG.photos.forEach((p, i) => {
    const fig = document.createElement('figure');
    fig.className = 'polaroid';
    const frame = document.createElement('div'); frame.className = 'frame';
    const img = document.createElement('img'); img.src = p.file; img.alt = 'Memory ' + (i + 1);
    guard(img); frame.appendChild(img);
    const cap = document.createElement('figcaption'); cap.textContent = p.caption;
    fig.append(frame, cap);
    fig.addEventListener('click', () => {
      if (img.classList.contains('missing')) return;
      $('img', box).src = p.file; $('p', box).textContent = p.caption; box.hidden = false;
    });
    grid.appendChild(fig);
  });
  box.addEventListener('click', () => { box.hidden = true; });

  // ---------- SLIDESHOWS ----------
  $$('[data-slideshow]').forEach(showEl => {
    const wrap = $('.slides', showEl);
    let cur = 0, timer = null;
    CONFIG.photos.forEach((p, i) => {
      const im = document.createElement('img');
      im.src = p.file; im.alt = 'Photo ' + (i + 1);
      guard(im); wrap.appendChild(im);
    });
    const imgs = $$('img', wrap);
    if (!imgs.length) return;
    const go = d => {
      imgs[cur].classList.remove('active');
      cur = (cur + d + imgs.length) % imgs.length;
      imgs[cur].classList.add('active');
    };
    go(0);
    $('[data-prev]', showEl).addEventListener('click', () => go(-1));
    $('[data-next]', showEl).addEventListener('click', () => go(1));
    const pb = $('[data-play]', showEl);
    const start = () => { timer = setInterval(() => go(1), 3500); if (pb) pb.textContent = 'Pause'; };
    const stop  = () => { clearInterval(timer); timer = null; if (pb) pb.textContent = 'Play'; };
    if (pb) pb.addEventListener('click', () => (timer ? stop() : start()));
    start();
  });

  // ---------- MUSIC PLAYER ----------
  const audio = $('#audio'), playBtn = $('#playBtn'), bar = $('#bar'), prog = $('#progress'),
        time = $('#time'), vinyl = $('.vinyl'), note = $('#musicNote');
  audio.src = CONFIG.song.file;
  $('#songTitle').textContent = CONFIG.song.title;
  const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  playBtn.addEventListener('click', () => {
    if (audio.paused) audio.play().catch(() => { note.hidden = false; });
    else audio.pause();
  });
  audio.addEventListener('play', () => { vinyl.classList.add('playing'); playBtn.textContent = '❚❚ Pause'; });
  ['pause', 'ended'].forEach(ev => audio.addEventListener(ev, () => {
    vinyl.classList.remove('playing'); playBtn.textContent = '▶ Play';
  }));
  audio.addEventListener('error', () => { note.hidden = false; });
  audio.addEventListener('timeupdate', () => {
    if (audio.duration) bar.style.width = (audio.currentTime / audio.duration) * 100 + '%';
    time.textContent = fmt(audio.currentTime);
  });
  prog.addEventListener('click', e => {
    const r = prog.getBoundingClientRect();
    if (audio.duration) audio.currentTime = ((e.clientX - r.left) / r.width) * audio.duration;
  });

  // ---------- PROMISE CARDS + COUPONS ----------
  $$('.flip').forEach(c => c.addEventListener('click', () => c.classList.toggle('on')));
  $$('.coupon').forEach(c => c.addEventListener('click', () => {
    c.classList.add('used');
    $('small', c).textContent = 'redeemed ♥';
  }));

  // ---------- FINALE ----------
  const reply = $('.reply'), heartsBox = $('#hearts');
  const say = t => { reply.textContent = t; reply.hidden = false; };
  $('[data-yes]').addEventListener('click', () => {
    say('Thank you. I love you.'); // EDIT: your reply
    for (let i = 0; i < 36; i++) setTimeout(() => {
      const h = document.createElement('span');
      h.textContent = '♥';
      h.style.left = Math.random() * 100 + '%';
      h.style.fontSize = 14 + Math.random() * 28 + 'px';
      heartsBox.appendChild(h); 
      setTimeout(() => h.remove(), 4200);
    }, i * 110);
  });
  $('[data-later]').addEventListener('click', () => say('Im nothing without you, youre laughter, youre smile, youre everything')); // EDIT

  // ---------- SECRET HEART ----------
  const msg = $('.secret-msg');
  $('.secret-heart').addEventListener('click', () => { msg.hidden = !msg.hidden; });

  // ---------- START ----------
  const startPage = parseInt((location.hash.match(/page(\d)/) || [])[1], 10);
  show(startPage ? startPage - 1 : 0);
});