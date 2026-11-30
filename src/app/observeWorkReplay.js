// Scroll positions are measured against the viewport on desktop and touch.
export function observeWorkReplay(target, resetMarker, enterAt, show) {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let visible;
  let frame = 0;

  function measure() {
    frame = 0;
    const height = window.innerHeight;
    const reached = target.getBoundingClientRect().top <= height * enterAt;
    const backAtHero = resetMarker.getBoundingClientRect().top >= height + 8;
    const next = motion.matches || reached || (visible === true && !backAtHero);
    if (next !== visible) {
      visible = next;
      show(next);
    }
  }

  function queue() {
    if (!frame) frame = window.requestAnimationFrame(measure);
  }

  measure();
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  window.addEventListener("pageshow", queue);
  motion.addEventListener("change", queue);
  const size = new ResizeObserver(queue);
  size.observe(document.documentElement);

  return {
    disconnect() {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      window.removeEventListener("pageshow", queue);
      motion.removeEventListener("change", queue);
      size.disconnect();
      window.cancelAnimationFrame(frame);
    },
  };
}
