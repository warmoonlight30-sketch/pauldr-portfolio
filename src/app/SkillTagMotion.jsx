"use client";

import { useEffect, useRef } from "react";
import { watchSkillTagAnchors } from "./skillTagAnchors";

const degrees = 180 / Math.PI;

function clamp(value, limit) {
  return Math.max(-limit, Math.min(limit, value));
}

export default function SkillTagMotion() {
  const marker = useRef(null);

  useEffect(() => {
    const group = marker.current.parentElement;
    const states = Array.from(group.querySelectorAll(".ph-tag"), (tag, index) => ({
      tag, angle: 0, speed: 0, phase: index * 1.4,
      drag: null, wasDraggable: tag.getAttribute("draggable")
    }));
    const stopAnchors = watchSkillTagAnchors(group, states);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const controller = new AbortController();
    const options = { signal: controller.signal };
    let visible = false;
    let frame = 0;
    let previous = 0;
    let clock = 0;

    function paint(state) {
      state.tag.style.rotate = `${state.angle.toFixed(2)}deg`;
    }

    function tick(now) {
      const dt = Math.min((now - previous) / 1000, 0.032);
      previous = now;
      clock += dt;

      for (const state of states) {
        if (state.drag) continue;
        const breeze = 1.8 * Math.sin(clock * 1.35 + state.phase)
                     + 1.2 * Math.sin(clock * 0.8);
        // Gravity pulls the paper beneath its pin. Damping slows each return.
        const gravity = -32 * degrees * Math.sin((state.angle - breeze) / degrees);
        state.speed += (gravity - 2.8 * state.speed) * dt;
        state.angle += state.speed * dt;
        paint(state);
      }
      frame = requestAnimationFrame(tick);
    }

    function sync() {
      cancelAnimationFrame(frame);
      if (reduced.matches) {
        for (const state of states) {
          if (!state.drag) {
            state.angle = 0;
            state.speed = 0;
            paint(state);
          }
        }
      } else if (visible && !document.hidden) {
        previous = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }

    for (const state of states) {
      const tag = state.tag;
      tag.draggable = false;
      tag.style.animation = "none";

      function grab(event) {
        if (event.button !== 0 || state.drag) return;

        const box = group.getBoundingClientRect();
        const pinX = box.left + tag.offsetLeft + tag.offsetWidth * (state.pinX ?? 0.5);
        const pinY = box.top + tag.offsetTop + tag.offsetHeight * (state.pinY ?? 0.01);
        const pointerAngle = Math.atan2(pinX - event.clientX, event.clientY - pinY) * degrees;

        // Remember where the paper was grabbed so it doesn't jump on press.
        state.drag = {
          id: event.pointerId, pinX, pinY, offset: state.angle - pointerAngle,
          lastTime: performance.now()
        };
        state.speed = 0;
        tag.setPointerCapture(event.pointerId);
        tag.dataset.held = "true";
        event.preventDefault();
      }

      function pull(event) {
        const drag = state.drag;
        if (!drag || drag.id !== event.pointerId) return;

        const dx = drag.pinX - event.clientX;
        const dy = event.clientY - drag.pinY;
        if (Math.hypot(dx, dy) < 6) return;

        const now = performance.now();
        const angle = clamp(Math.atan2(dx, dy) * degrees + drag.offset, 80);
        const dt = Math.max((now - drag.lastTime) / 1000, 0.004);
        const velocity = clamp((angle - state.angle) / dt, 360);
        const blend = 1 - Math.exp(-dt / 0.035);
        state.speed += (velocity - state.speed) * blend;
        state.angle = angle;
        drag.lastTime = now;
        paint(state);
      }

      function release(event) {
        const drag = state.drag;
        if (!drag || drag.id !== event.pointerId) return;

        // A pause before release removes the flick, but preserves the lean.
        const pause = performance.now() - drag.lastTime;
        state.speed *= Math.exp(-pause / 65);
        if (event.type === "pointercancel") state.speed = 0;

        state.drag = null;
        delete tag.dataset.held;
        if (tag.hasPointerCapture(event.pointerId)) {
          tag.releasePointerCapture(event.pointerId);
        }
        if (reduced.matches) {
          state.angle = 0;
          state.speed = 0;
          paint(state);
        }
      }

      tag.addEventListener("pointerdown", grab, options);
      tag.addEventListener("pointermove", pull, options);
      tag.addEventListener("pointerup", release, options);
      tag.addEventListener("pointercancel", release, options);
      tag.addEventListener("lostpointercapture", release, options);
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(group);
    reduced.addEventListener("change", sync, options);
    document.addEventListener("visibilitychange", sync, options);

    return () => {
      stopAnchors();
      controller.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      for (const { tag, wasDraggable, drag } of states) {
        if (drag && tag.hasPointerCapture(drag.id)) tag.releasePointerCapture(drag.id);
        delete tag.dataset.held;
        tag.style.removeProperty("animation");
        tag.style.removeProperty("rotate");
        if (wasDraggable === null) tag.removeAttribute("draggable");
        else tag.setAttribute("draggable", wasDraggable);
      }
    };
  }, []);

  return <span hidden ref={marker} />;
}