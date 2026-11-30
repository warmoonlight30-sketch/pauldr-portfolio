"use client";

import { useEffect } from "react";

const clamp = value => Math.max(0, Math.min(1, value));

export function usePaintedScroll() {
  useEffect(() => {
    const hero = document.querySelector(".painted-hero");
    const intro = document.querySelector("#portfolio-work .work-reference-intro");
    const painting = intro?.querySelector(".work-water-scene");
    if (!hero || !intro || !painting) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    function draw() {
      frame = 0;
      if (reduce.matches) return;

      // Use actual document movement so wheel, touch and scrollbar drags agree.
      const viewport = window.innerHeight;
      const heroBox = hero.getBoundingClientRect();
      const introBox = intro.getBoundingClientRect();

      // Zero at the top. The light fog climbs as the lower hero enters view.
      const fogTravel = clamp(-heroBox.top / Math.max(1, heroBox.height * 0.70));
      const fogEase = fogTravel * fogTravel * (3 - 2 * fogTravel);
      hero.style.setProperty("--paper-fog-front", `${100 - 109 * fogEase}%`);

      // Watch the actual bottom edge, including the skill tags on mobile.
      const exitProgress = clamp((viewport * 0.70 - heroBox.bottom) / (viewport * 0.54));
      const mistStrength = exitProgress * exitProgress * (3 - 2 * exitProgress);
      hero.style.setProperty("--hero-exit-mist", mistStrength.toFixed(3));
      const p = clamp(-heroBox.top / Math.min(heroBox.height, viewport));
      const mobile = window.innerWidth <= 760;
      const travel = Math.min(viewport, 1000);

      // The mist crosses the letters during the first half-screen of scrolling.
      const mist = clamp(p / 0.55);
      hero.style.setProperty("--ridge-fog-y", `${-mist * travel * (mobile ? .10 : .17)}px`);
      hero.style.setProperty("--ridge-fog-opacity", (.34 + mist * .57).toFixed(3));
      hero.style.setProperty("--ink-solid-end", `${86 - mist * 73}%`);
      hero.style.setProperty("--ink-clear-end", `${122 - mist * 60}%`);

      // Relative to the scrolling page, the name drops toward the foreground ridge.
      hero.style.setProperty("--scroll-name-y", `${p * travel * (mobile ? .17 : .27)}px`);
      hero.style.setProperty("--scroll-name-opacity", String(1 - clamp((p - .08) / .60)));
      hero.style.setProperty("--scroll-ridge-y", `${p * travel * (mobile ? .08 : .12)}px`);

      // Move the painting and its effects as one piece to preserve petal alignment.
      const entry = clamp((viewport - introBox.top) / (viewport * .70));
      const remaining = (1 - entry) ** 2;
      painting.style.setProperty("--scroll-water-y", `${remaining * (mobile ? 30 : 64)}px`);
      painting.style.setProperty("--scroll-water-opacity", String(.35 + .65 * entry));
    }

    function queue() {
      if (!frame && !reduce.matches) frame = requestAnimationFrame(draw);
    }

    function reset() {
      hero.style.removeProperty("--paper-fog-front");
      hero.style.removeProperty("--hero-exit-mist");
      cancelAnimationFrame(frame);
      frame = 0;
      for (const property of ["--scroll-name-y", "--scroll-name-opacity", "--scroll-ridge-y", "--ridge-fog-y", "--ridge-fog-opacity", "--ink-solid-end", "--ink-clear-end"]) {
        hero.style.removeProperty(property);
      }
      painting.style.removeProperty("--scroll-water-y");
      painting.style.removeProperty("--scroll-water-opacity");
    }

    function configure() {
      reset();
      draw();
    }

    draw();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    reduce.addEventListener("change", configure);
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      reduce.removeEventListener("change", configure);
      reset();
    };
  }, []);
}