"use client";

import { observeWorkReplay } from "./observeWorkReplay";
import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import "./portfolio-scroll.css";

import { usePaintedScroll } from "./usePaintedScroll";

export default function PortfolioScroll() {
  // Replay the Work lettering after the whole intro leaves the viewport.
  useEffect(() => {
    const intro = document.querySelector("#portfolio-work .work-reference-intro");
    const row = intro?.querySelector(".work-heading-row");
    if (!intro || !row) return;

    let played = false;
    function measure() {
      const box = intro.getBoundingClientRect();
      const textBoxes = Array.from(row.querySelectorAll("h1, p"))
        .map((element) => element.getBoundingClientRect())
        .filter((rect) => rect.width > 0 && rect.height > 0);
      const height = window.innerHeight;

      if (box.bottom <= 0 || box.top >= height) {
        played = false;
      } else if (textBoxes.some((rect) => rect.top <= height * 0.94 && rect.bottom > 0)) {
        played = true;
      }
      const state = played ? "playing" : "ready";
      if (intro.dataset.inkReplay !== state) intro.dataset.inkReplay = state;
    }

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(intro);
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    window.addEventListener("pageshow", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
      window.removeEventListener("pageshow", measure);
      delete intro.dataset.inkReplay;
    };
  }, []);

  usePaintedScroll();
  useEffect(() => {
    const intro = document.querySelector("#portfolio-work .work-reference-intro");
    const title = intro?.querySelector("h1");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(hover: hover) and (pointer: fine)");

    let scroll;
    let observer;

    function reveal() {
      
      if (intro) intro.dataset.scrollReveal = "visible";
      observer?.disconnect();
    }

    function configure() {
      scroll?.destroy();
      scroll = undefined;
      observer?.disconnect();

      if (reduce.matches) {
        reveal();
        return;
      }

      if (desktop.matches) {
        scroll = new Lenis({
          autoRaf: true,
          smoothWheel: true,
          syncTouch: false,
          lerp: 0.085,
          wheelMultiplier: 1,
          anchors: true
        });
      }

      if (!intro || !title) return;
      observer = observeWorkReplay(title, title, 0.88, (visible) => {
        intro.dataset.scrollReveal = visible ? "visible" : "waiting";
      });
    }

    configure();
    reduce.addEventListener("change", configure);
    desktop.addEventListener("change", configure);

    return () => {
      scroll?.destroy();
      observer?.disconnect();
      reduce.removeEventListener("change", configure);
      desktop.removeEventListener("change", configure);
      if (intro) delete intro.dataset.scrollReveal;
    };
  }, []);

  return null;
}