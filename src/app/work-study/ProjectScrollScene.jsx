"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import "./project-scroll-scene.css";

function hasOverflowAncestor(track) {
  for (let el = track.parentElement; el && el !== document.documentElement; el = el.parentElement) {
    if (/^(auto|scroll|hidden|overlay)$/.test(getComputedStyle(el).overflowY)) return true;
  }
  return false;
}

export default function ProjectScrollScene({ name, id, stageRef, children }) {
  const trackRef = useRef(null);
  const panelRef = useRef(null);
  const [visit, setVisit] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    const panel = panelRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const narrow = window.matchMedia("(max-width: 767px)");
    const travel = name === "a4travels";
    let armed = true;
    let fallback = hasOverflowAncestor(track);
    let frame = 0;

    function px(property, value) {
      const next = value.toFixed(2) + "px";
      if (track.style.getPropertyValue(property) !== next) track.style.setProperty(property, next);
    }

    function update() {
      frame = 0;
      const height = document.documentElement.clientHeight;
      const panelHeight = panel.offsetHeight;
      const card = panel.querySelector(".work-card");
      const fits = !card || card.offsetHeight <= height - 16;
      const hold = reduced.matches || !fits ? 0 : height * (narrow.matches ? 0.9 : 1.35);
      const inset = Math.min(0, height - panelHeight);
      const top = track.getBoundingClientRect().top;
      const used = Math.min(hold, Math.max(0, inset - top));
      const progress = hold > 0 ? used / hold : 0;
      const rise = height * (narrow.matches ? 0.06 : 0.09);

      px("--work-hold", hold);
      px("--work-pin-top", inset);
      px("--work-pin-offset", fallback ? used : 0);
      const easedProgress = progress * progress * (3 - 2 * progress);
      px("--work-branch-y", -rise * easedProgress);
      const mode = !hold ? "flow" : fallback ? "offset" : "sticky";
      if (track.dataset.pinMode !== mode) track.dataset.pinMode = mode;

      // LinkSentry already re-arms its own card and blossoms on full exit.
      // For A4Travels, a new visit restarts the original BranchStudy subtree.
      if (travel) {
        const bottom = top + panelHeight + hold;
        const visible = Math.min(bottom, height) - Math.max(top, 0);
        if (visible <= 0) armed = true;
        if (armed && visible >= Math.min(height * 0.12, 120)) {
          armed = false;
          if (!reduced.matches && !panel.contains(document.activeElement)) setVisit(n => n + 1);
        }
        track.toggleAttribute("data-replay-waiting", armed && !reduced.matches);
      }
    }

    function queue() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }
    function resize() {
      fallback = hasOverflowAncestor(track);
      queue();
    }

    update();
    const sizes = new ResizeObserver(queue);
    sizes.observe(panel);
    sizes.observe(document.documentElement);
    window.addEventListener("scroll", queue, { passive: true, capture: true });
    window.addEventListener("resize", resize);
    window.addEventListener("pageshow", resize);
    reduced.addEventListener("change", queue);
    return () => {
      sizes.disconnect();
      window.removeEventListener("scroll", queue, true);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pageshow", resize);
      reduced.removeEventListener("change", queue);
      window.cancelAnimationFrame(frame);
    };
  }, [name]);

  return (
    <div ref={trackRef} id={id} className="work-scroll-track" data-project={name}>
      <div ref={panelRef} className="work-scroll-panel">
        <div ref={stageRef} className={name === "a4travels" ? "work-study-stage" : undefined}>
          <Fragment key={visit}>{children}</Fragment>
        </div>
      </div>
    </div>
  );
}
