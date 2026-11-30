"use client";

import { useEffect, useRef } from "react";

export default function HeroLandscapeMotion() {
  const marker = useRef(null);

  useEffect(() => {
    const hero = marker.current.closest(".painted-hero");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const layers = [
      { el: hero.querySelector(".ph-pine"), depth: 9, breeze: 2.4, tilt: 0.7 },
      { el: hero.querySelector(".ph-maple"), depth: 16, breeze: 4, tilt: 1.9 },
      { el: hero.querySelector(".ph-leaves"), depth: 21, breeze: 5, tilt: 0 }
    ].filter(layer => layer.el);

    let visible = false;
    let frame = 0;
    let previous = 0;
    let time = 0;
    let lastMove = -Infinity;
    let targetX = 0, targetY = 0;
    let x = 0, y = 0;

    function move(event) {
      if (event.pointerType === "touch" || reduced.matches) return;
      const box = hero.getBoundingClientRect();
      targetX = 2 * (event.clientX - box.left) / box.width - 1;
      targetY = 2 * (event.clientY - box.top) / box.height - 1;
      lastMove = performance.now();
    }

    function leave() {
      targetX = 0;
      targetY = 0;
    }

    function draw(now) {
      const dt = Math.min((now - previous) / 1000, 0.05);
      previous = now;
      time += dt;

      // After a short pause, the pointer's pull eases back into the breeze.
      const pull = Math.exp(-Math.max(0, now - lastMove - 220) / 850);
      const follow = 1 - Math.exp(-dt * 5);
      x += (targetX * pull - x) * follow;
      y += (targetY * pull - y) * follow;

      for (const { el, depth, breeze, tilt } of layers) {
        const phase = depth * 0.035;
        const wind = Math.sin(time * 0.85 - phase) * 0.7
                   + Math.sin(time * 1.73 - phase) * 0.3;
        const dx = x * depth + wind * breeze;
        const dy = y * depth * 0.48 + Math.sin(time * 0.72 - phase) * breeze * 0.32;
        el.style.translate = `${dx.toFixed(2)}px ${dy.toFixed(2)}px`;
        if (tilt) el.style.rotate = `${((wind + x * 0.65) * tilt).toFixed(2)}deg`;
      }
      frame = requestAnimationFrame(draw);
    }

    function sync() {
      cancelAnimationFrame(frame);
      if (reduced.matches) {
        for (const { el } of layers) {
          el.style.removeProperty("translate");
          el.style.removeProperty("rotate");
        }
      } else if (visible && !document.hidden) {
        previous = performance.now();
        frame = requestAnimationFrame(draw);
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });

    observer.observe(hero);
    hero.addEventListener("pointermove", move, { passive: true });
    hero.addEventListener("pointerleave", leave);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      for (const { el } of layers) {
        el.style.removeProperty("translate");
        el.style.removeProperty("rotate");
      }
    };
  }, []);

  return <span ref={marker} hidden />;
}