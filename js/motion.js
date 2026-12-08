/* One-time reveals: no perpetual animation loop and no hidden content without JS. */
(() => {
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (preference.matches || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.remove('reveal-pending');
      if (entry.target.classList.contains('layers-motion')) entry.target.classList.add('layers-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0, rootMargin: '0px 0px 30px 0px' });
  document.querySelectorAll('[data-reveal]').forEach(element => {
    // Above-the-fold content appears immediately and never waits for an observer.
    if (element.getBoundingClientRect().top < window.innerHeight) return;
    element.classList.add('reveal-pending'); observer.observe(element);
  });
  const materialLayers = document.querySelector('.material-diagram');
  if (materialLayers && materialLayers.getBoundingClientRect().top >= window.innerHeight) {
    materialLayers.classList.add('layers-motion');
    observer.observe(materialLayers);
  }
  function revealAll() {
    document.querySelectorAll('.reveal-pending').forEach(el => el.classList.remove('reveal-pending'));
    materialLayers?.classList.add('layers-visible');
    observer.disconnect();
  }
  preference.addEventListener('change', event => { if (event.matches) revealAll(); });
  window.addEventListener('beforeprint', revealAll);
})();

/* Hero bags: shift gently as the mouse moves, against the mouse's direction, which gives a sense of depth
   (the same idea as the Pixy hero artwork). Each bag moves by its data-depth: the coffee bag behind moves
   least, the apple pouch in front most. Mouse and trackpad only, and never with reduced motion.
   The up-and-down drift is a CSS animation on the picture inside, so the two movements don't clash. */
(() => {
  const movers = [...document.querySelectorAll('.hero-float-move')];
  if (!movers.length || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const depths = movers.map(mover => parseFloat(mover.dataset.depth) || 1);
  const hero = movers[0].closest('.hero');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reach = { x: 24, y: 16 }; // furthest a bag of depth 1 moves from its place, in pixels
  const target = { x: 0, y: 0 }, now = { x: 0, y: 0 };
  let frame = 0;
  function step() {
    // Ease toward the target a little each frame, so the bag trails the mouse smoothly.
    now.x += (target.x - now.x) * .07;
    now.y += (target.y - now.y) * .07;
    movers.forEach((mover, i) => {
      mover.style.transform = `translate3d(${(now.x * depths[i]).toFixed(2)}px, ${(now.y * depths[i]).toFixed(2)}px, 0)`;
    });
    frame = Math.abs(target.x - now.x) + Math.abs(target.y - now.y) > .05 ? requestAnimationFrame(step) : 0;
  }
  function aim(x, y) {
    target.x = x; target.y = y;
    if (!frame) frame = requestAnimationFrame(step);
  }
  // Listened for on the whole page, not just the hero: the fixed top bar sits over the hero, and moving onto
  // it would otherwise count as leaving the hero and snap the bag back to the middle.
  document.addEventListener('pointermove', event => {
    if (reduce.matches || event.pointerType !== 'mouse') return;
    if (hero.getBoundingClientRect().bottom < 0) return; // hero scrolled out of view: nothing to move
    aim(-(event.clientX / window.innerWidth - .5) * 2 * reach.x, -(event.clientY / window.innerHeight - .5) * 2 * reach.y);
  });
  document.documentElement.addEventListener('mouseleave', () => aim(0, 0)); // the mouse left the window
  reduce.addEventListener('change', event => { if (event.matches) aim(0, 0); });
})();
