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

  // loupe ring: 120 ticks, every 10th long, plus the 10x mark
  const ring = $('#ring');
  if (ring) {
    let s = '<circle cx="200" cy="200" r="196" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="200" cy="200" r="168" fill="none" stroke="currentColor" stroke-width="3"/>';
    for (let i = 0; i < 120; i++) { const a = i * Math.PI / 60, l = i % 10 ? 7 : 15, c = Math.cos(a), n = Math.sin(a); s += `<line x1="${200 + c * 190}" y1="${200 + n * 190}" x2="${200 + c * (190 - l)}" y2="${200 + n * (190 - l)}" stroke="currentColor" stroke-width="${i % 10 ? 1 : 1.6}"/>`; }
    ring.innerHTML = s;
  }

  // sample card QR: the same link the printed card carries
  const qr = $('#qr');
  if (qr && window.qrcode) { const q = qrcode(0, 'M'); q.addData('https://www.giglab.in/verify.html#GIG-GL-26-12-060013'); q.make(); qr.innerHTML = q.createSvgTag({ cellSize: 2, margin: 0, scalable: true }); }

  // sample report: card or trifold
  const sw = $('.fswitch');
  if (sw) {
    const show = f => { $$('.fswitch button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f)); $$('.fpanel').forEach(p => p.hidden = p.dataset.p !== f); window.ScrollTrigger && ScrollTrigger.refresh(); };
    sw.onclick = e => { const b = e.target.closest('button'); if (b) show(b.dataset.f); };
    show('card');
  }

  if (reduce || !window.gsap) return; // everything is already visible without motion

  gsap.registerPlugin(ScrollTrigger);
  const touch = ScrollTrigger.isTouch === 1; // phones and tablets: native scroll, no Lenis
  ScrollTrigger.config({ ignoreMobileResize: true }); // the address bar hiding must not re-measure the pin
  if (touch) ScrollTrigger.normalizeScroll(true); // keeps the pinned scene steady under a finger flick
  else {
    const lenis = new Lenis({ lerp: 0.12 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const id = a.getAttribute('href'); if (id.length > 1) { e.preventDefault(); lenis.scrollTo(id, { offset: -10 }); } }));
  }

  // the one authored moment: the ruby goes under the loupe and the readings arrive one by one
  // on touch a flick would skip the scene, so it snaps to each step: loupe, readings, result
  const tl = gsap.timeline({ scrollTrigger: { trigger: '#stage', start: 'top top', end: touch ? '+=300%' : '+=230%', pin: true, scrub: 0.6, anticipatePin: 1,
    snap: touch ? { snapTo: 'labelsDirectional', duration: { min: 0.25, max: 0.7 }, delay: 0.08, ease: 'power1.inOut' } : false } });
  tl.addLabel('in').from('.lens', { scale: 0.62, duration: 1, ease: 'power2.out' })
    .from('#ring', { rotation: -75, duration: 1, ease: 'power2.out' }, 0)
    .from('.stone', { scale: 0.8, filter: 'blur(6px)', duration: 1, ease: 'power2.out' }, 0)
    .addLabel('loupe', 1)
    .from('.rd', { opacity: 0, y: 18, duration: 0.5, stagger: 0.32, ease: 'power2.out' }, 0.7)
    .addLabel('read')
    .from('.verdict', { opacity: 0, y: 28, duration: 0.6, ease: 'power3.out' }, '+=0.15')
    .addLabel('result').to({}, { duration: 0.5 }).addLabel('out');

  // the card settles flat as it reaches you
  gsap.from('#rcard', { rotateX: 16, rotateZ: -3, y: 70, ease: 'none', scrollTrigger: { trigger: '#reports', start: 'top 85%', end: 'top 25%', scrub: 0.6 } });
})();

function norm(v) { return String(v || '').toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/^-|-$/g, ''); }
