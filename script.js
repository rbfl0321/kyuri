const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('#nav');
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  nav.classList.toggle('open', open);
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', '메뉴 열기');
}));

if (window.gsap && window.ScrollTrigger && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.timeline().from('.brand, .header nav a', { y: -18, opacity: 0, stagger: .08, duration: .7 })
    .from('.hero .eyebrow', { y: 20, opacity: 0, duration: .5 }, '-=.2')
    .from('.hero h1 > span', { y: 110, opacity: 0, stagger: .16, duration: 1.05, ease: 'power3.out' }, '-=.25')
    .from('.hero-bottom', { opacity: 0, y: 20, duration: .7 }, '-=.4');
  gsap.to('.hero-orbit', { rotation: 180, y: 180, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } });
  gsap.to('.sun-disc', { x: 95, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: 1 } });
  gsap.utils.toArray('.about-intro, .identity, .bio-grid > div, .section-head, .skill-grid article, .approach h2, .approach-steps > div, .works-heading, .project, .contact > p, .contact-link').forEach(el => {
    gsap.from(el, { y: 55, opacity: 0, duration: .9, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
  gsap.utils.toArray('.project-visual').forEach(el => gsap.from(el, { scale: .9, duration: 1.1, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
}

// Based on the pointer-following line field from the previous Gyuri reference.
(() => {
  const hero = document.querySelector('.hero');
  const canvas = hero?.querySelector('.line-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const pointer = { x: 0, y: 0 };
  const eased = { x: 0, y: 0 };
  const settings = { gap: 28, minLength: 4, maxLength: 21, influence: 300, ease: .085 };
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0, height = 0, points = [], frame = 0;

  function resize() {
    const rect = hero.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!pointer.x && !pointer.y) pointer.x = width * .58, pointer.y = height * .45;
    if (!eased.x && !eased.y) eased.x = pointer.x, eased.y = pointer.y;
    points = [];
    const columns = Math.ceil(width / settings.gap) + 1;
    const rows = Math.ceil(height / settings.gap) + 1;
    const ox = (width - (columns - 1) * settings.gap) / 2;
    const oy = (height - (rows - 1) * settings.gap) / 2;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < columns; col++) points.push({ x: ox + col * settings.gap, y: oy + row * settings.gap });
    }
    drawFrame();
  }

  function drawFrame() {
    eased.x += (pointer.x - eased.x) * settings.ease;
    eased.y += (pointer.y - eased.y) * settings.ease;
    ctx.clearRect(0, 0, width, height);
    ctx.lineCap = 'round';
    points.forEach(point => {
      const dx = eased.x - point.x;
      const dy = eased.y - point.y;
      const strength = Math.max(0, 1 - Math.hypot(dx, dy) / settings.influence);
      const half = (settings.minLength + strength * (settings.maxLength - settings.minLength)) / 2;
      const angle = Math.atan2(dy, dx);
      const vx = Math.cos(angle) * half;
      const vy = Math.sin(angle) * half;
      ctx.beginPath();
      ctx.moveTo(point.x - vx, point.y - vy);
      ctx.lineTo(point.x + vx, point.y + vy);
      ctx.strokeStyle = `rgba(255,255,227,${.16 + strength * .66})`;
      ctx.lineWidth = 1 + strength * .8;
      ctx.stroke();
    });
  }

  function animate() {
    drawFrame();
    frame = requestAnimationFrame(animate);
  }
  function updatePointer(event) {
    const rect = hero.getBoundingClientRect();
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
    if (reduceMotion.matches) drawFrame();
  }
  function start() { if (!frame && !reduceMotion.matches) frame = requestAnimationFrame(animate); }
  function stop() { cancelAnimationFrame(frame); frame = 0; }
  hero.addEventListener('pointermove', updatePointer);
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  reduceMotion.addEventListener('change', () => reduceMotion.matches ? (stop(), drawFrame()) : start());
  resize();
  start();
})();
