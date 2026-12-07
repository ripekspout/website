/* Looping carousel (films section). Every few seconds the row slides one card along, and it loops without ever
   rewinding. A swipe on a touch screen, or a drag with the mouse, moves it by hand. It waits while the section is
   off screen or the tab is hidden. With reduced motion turned on, the cards change in place instead of sliding. */
(() => {
  document.querySelectorAll('[data-carousel]').forEach(root => {
    const track = root.querySelector('.carousel-track');
    const originals = [...track.children];
    const count = originals.length;
    if (count < 2) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const delay = 3500;

    // One copy of every card follows the originals. When the row has slid onto the copy of the first card it
    // jumps back to the real first card, which looks identical. Copies are hidden from assistive technology.
    originals.forEach(item => {
      const copy = item.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      copy.inert = true;
      copy.querySelectorAll('[data-reveal]').forEach(el => el.removeAttribute('data-reveal'));
      copy.classList.remove('reveal-pending');
      copy.querySelectorAll('img').forEach(img => { img.loading = 'eager'; });
      track.append(copy);
    });

    let index = 0;
    const step = () => track.children[1].offsetLeft - track.children[0].offsetLeft;
    function place(animate) {
      track.style.transition = animate && !reduce.matches ? '' : 'none';
      track.style.transform = `translateX(${-index * step()}px)`;
      if (!animate || reduce.matches) void track.offsetWidth; // apply the jump before anything else moves
    }
    // Back on the real cards after landing on a copy (or after a slide that never finished, as in a hidden tab).
    function wrap() {
      if (index >= count) { index -= count; place(false); }
    }
    function go(direction) {
      wrap();
      if (direction < 0 && index === 0) { index = count; place(false); } // step back onto the copies first
      index += direction;
      place(true);
      if (reduce.matches) wrap();
    }
    track.addEventListener('transitionend', event => { if (event.target === track) wrap(); });

    // Autoplay, only while at least a third of the carousel is on screen and the tab is visible.
    let visible = false, timer;
    function schedule() {
      clearInterval(timer);
      if (visible && !document.hidden) timer = setInterval(() => go(1), delay);
    }
    document.addEventListener('visibilitychange', schedule);
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); }, { threshold: .3 }).observe(root);

    // Swipe or drag sideways to move one card. Vertical page scrolling is left to the browser (touch-action: pan-y).
    let startX = null;
    track.addEventListener('pointerdown', event => { startX = event.clientX; });
    track.addEventListener('pointerup', event => {
      if (startX === null) return;
      const moved = event.clientX - startX;
      startX = null;
      if (Math.abs(moved) < 40) return;
      go(moved < 0 ? 1 : -1);
      schedule(); // a full wait before the next automatic slide
    });
    track.addEventListener('pointercancel', () => { startX = null; });
    track.addEventListener('dragstart', event => event.preventDefault()); // dragging a photo shouldn't pick it up

    window.addEventListener('resize', () => place(false));
    place(false);
  });
})();
