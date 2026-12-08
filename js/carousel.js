/* Looping carousel (films section). The row drifts slowly and without stopping, and loops without ever
   rewinding. Visitors can grab it with the mouse or a finger and drag it either way; let go and it carries on
   a little with the throw, then goes back to drifting. It stops while the section is off screen. With reduced
   motion turned on it doesn't drift by itself, but it can still be dragged. */
(() => {
  document.querySelectorAll('[data-carousel]').forEach(root => {
    const track = root.querySelector('.carousel-track');
    const originals = [...track.children];
    const count = originals.length;
    if (count < 2) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const speed = 30; // drift, in pixels per second

    // One copy of every card follows the originals. A full set is always wider than the frame, so the row
    // can wrap around by exactly one set at any moment without a visible jump. Copies are hidden from
    // assistive technology. They are not made inert: inert content ignores the mouse, so a drag started on a
    // copy would be lost. The cards hold nothing focusable, so the copies can't take keyboard focus anyway.
    originals.forEach(item => {
      const copy = item.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      copy.querySelectorAll('[data-reveal]').forEach(el => el.removeAttribute('data-reveal'));
      copy.classList.remove('reveal-pending');
      copy.querySelectorAll('img').forEach(img => { img.loading = 'eager'; });
      track.append(copy);
    });
    track.querySelectorAll('img').forEach(img => { img.draggable = false; });

    // offset: how far the row has moved left, kept within one set of cards.
    let offset = 0, velocity = 0, dragging = false, visible = false, frame = 0, last = 0;
    const loopWidth = () => track.children[count].offsetLeft - track.children[0].offsetLeft;
    function render() {
      const width = loopWidth();
      offset = ((offset % width) + width) % width;
      track.style.transform = `translate3d(${-offset}px, 0, 0)`;
    }

    function tick(now) {
      const seconds = Math.min((now - last) / 1000, .1); // no leap after the tab was in the background
      last = now;
      if (!dragging) {
        if (Math.abs(velocity) > speed) {
          // Still carrying on from a throw: slow down smoothly until back at drifting speed.
          offset += velocity * seconds;
          velocity *= Math.pow(.04, seconds);
        } else {
          velocity = 0;
          if (!reduce.matches) offset += speed * seconds;
        }
      }
      render();
      frame = requestAnimationFrame(tick);
    }
    function start() {
      if (frame || !visible) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start(); else stop();
    }).observe(root);

    // Dragging, with mouse, pen or touch. Vertical page scrolling on touch screens is left to the browser
    // (touch-action: pan-y in the CSS), so only sideways drags reach this. The listeners are on the frame,
    // which stays still, not on the track: the track's own box slides away to the left with the transform,
    // so it isn't under the pointer for most of the loop.
    let startX = 0, startOffset = 0, lastX = 0, lastTime = 0;
    root.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      dragging = true;
      velocity = 0;
      startX = lastX = event.clientX;
      startOffset = offset;
      lastTime = event.timeStamp;
      root.setPointerCapture(event.pointerId);
      root.classList.add('is-dragging');
    });
    root.addEventListener('pointermove', event => {
      if (!dragging) return;
      const seconds = (event.timeStamp - lastTime) / 1000;
      if (seconds > 0) {
        const now = -(event.clientX - lastX) / seconds;
        velocity = Math.max(-3000, Math.min(3000, now * .7 + velocity * .3)); // smoothed, for the throw
      }
      lastX = event.clientX;
      lastTime = event.timeStamp;
      offset = startOffset - (event.clientX - startX);
      render();
    });
    function release(event) {
      if (!dragging) return;
      dragging = false;
      root.classList.remove('is-dragging');
      if (event.timeStamp - lastTime > 120) velocity = 0; // held still before letting go: no throw
    }
    root.addEventListener('pointerup', release);
    root.addEventListener('pointercancel', release);
    root.addEventListener('dragstart', event => event.preventDefault());

    window.addEventListener('resize', render);
    render();
  });
})();
