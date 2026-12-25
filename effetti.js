// Effetti condivisi da home e siti-web-pisa.html
(() => {
  const fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // barra in alto: quanta pagina hai già letto
  const barra = document.createElement('div');
  barra.className = 'progress-bar';
  barra.setAttribute('aria-hidden', 'true');
  document.body.prepend(barra);
  function aggiorna() {
    const max = document.documentElement.scrollHeight - innerHeight;
    barra.style.transform = `scaleX(${max > 0 ? Math.min(Math.max(scrollY / max, 0), 1) : 0})`;
  }
  addEventListener('scroll', aggiorna, { passive: true });
  // l'altezza cambia anche aprendo una FAQ, non solo ridimensionando
  if ('ResizeObserver' in window) new ResizeObserver(aggiorna).observe(document.body);
  addEventListener('resize', aggiorna);
  aggiorna();

  if (fermo) return;

  // schede: un riflesso segue il puntatore (solo mouse)
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.service-card').forEach(card => card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    }, { passive: true }));
  }

  // pagina locale: comparsa allo scroll (la home ha già la sua)
  if (document.body.classList.contains('local') && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(voci => voci.forEach(v => {
      if (!v.isIntersecting) return;
      v.target.classList.add('revealed');
      io.unobserve(v.target);
    }), { rootMargin: '0px 0px -10% 0px' });
    document.querySelectorAll('.block > h2, .block > p, .block > .btn, .service-card, .local-list li, .steps li, .faq details').forEach(el => {
      const inGruppo = el.matches('.service-card, li, details');
      el.style.setProperty('--reveal-delay', `${inGruppo ? [...el.parentElement.children].indexOf(el) * 80 : 0}ms`);
      el.classList.add('reveal');
      io.observe(el);
    });
  }
})();
