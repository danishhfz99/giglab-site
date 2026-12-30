(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

  // report number form -> verify page (same hash format the QR codes use: #GIG-GL-26-12-060013)
  const f = $('#vform');
  if (f) f.onsubmit = e => { e.preventDefault(); const n = norm($('#vno').value); if (n) location.href = 'verify.html#' + n; };

  // header goes solid after the hero
  const top = $('#top');
  const solid = () => top.classList.toggle('solid', scrollY > innerHeight * 0.6);
  addEventListener('scroll', solid, { passive: true }); solid();

  // frame-sequence canvas: draws frame i "contain"-fitted, sharp on retina
  function seq(canvas, dir, count, zoom = 1) {
    const imgs = Array.from({ length: count }, (_, i) => { const im = new Image(); im.decoding = 'async'; im.src = `assets/${dir}/${String(i).padStart(3, '0')}.webp`; return im; });
    const ctx = canvas.getContext('2d'); let cur = 0;
    function draw(i) {
      cur = i; let im = imgs[i];
      if (!im.complete || !im.naturalWidth) { for (let k = i; k >= 0; k--) if (imgs[k].complete && imgs[k].naturalWidth) { im = imgs[k]; break; } }
      if (!im.naturalWidth) return;
      const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      const w = Math.round(r.width * d), h = Math.round(r.height * d);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      const fit = (typeof zoom === 'function' ? zoom() : zoom), s = fit < 0 ? w / im.naturalWidth * 0.95 : Math.min(w / im.naturalWidth, h / im.naturalHeight) * fit; // fit<0: fill width (phones)
      const dw = im.naturalWidth * s, dh = im.naturalHeight * s;
      ctx.clearRect(0, 0, w, h); ctx.drawImage(im, (w - dw) / 2, (h - dh) / 2, dw, dh);
    }
    imgs.forEach((im, i) => im.onload = () => { if (i === cur || i === 0) draw(cur); });
    addEventListener('resize', () => draw(cur));
    return { draw, count };
  }

  const spin = seq($('#spin'), 'spin', 84, () => innerWidth > 860 ? 1.4 : -1); // frames are mostly black; zoom in on the card
  const tri = seq($('#tri'), 'tri', 60);
  const lines = $$('.proof .lines span'), steps = $$('.formats li');

  if (reduce || !window.gsap) { spin.draw(83); tri.draw(59); steps.forEach(s => s.classList.add('on')); return; }

  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({ lerp: 0.12 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const id = a.getAttribute('href'); if (id.length > 1) { e.preventDefault(); lenis.scrollTo(id); } }));

  // hero: card turns to face you as you scroll; proof lines swap in thirds
  let shown = 0;
  function show(n) {
    if (n === shown) return;
    gsap.to(lines[shown], { yPercent: n > shown ? -100 : 100, opacity: 0, duration: .5, ease: 'expo.out' });
    gsap.fromTo(lines[n], { yPercent: n > shown ? 100 : -100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .6, ease: 'expo.out' });
    shown = n;
  }
  gsap.set(lines.slice(1), { yPercent: 100, opacity: 0 });
  ScrollTrigger.create({
    trigger: '#hero', start: 'top top', end: '+=180%', pin: true, scrub: true,
    onUpdate: st => { spin.draw(16 + Math.round(st.progress * 67)); show(Math.min(2, Math.floor(st.progress * 3.2))); }
  });

  // reports: trifold opens; the format list follows it
  ScrollTrigger.create({
    trigger: '#reports', start: 'top top', end: '+=160%', pin: true, scrub: true,
    onUpdate: st => { tri.draw(Math.round(st.progress * 59)); const k = Math.min(2, Math.floor(st.progress * 3)); steps.forEach((s, i) => s.classList.toggle('on', i === k)); }
  });
  spin.draw(16); tri.draw(0);
})();

function norm(v) { return String(v || '').toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/^-|-$/g, ''); }
