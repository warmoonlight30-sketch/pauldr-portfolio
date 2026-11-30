"use client";

import { useEffect, useId, useRef, useState } from "react";
import "./project-card.css";


function moveLandscape(event) {
  if (event.pointerType === "touch") return;
  const art = event.currentTarget;
  const box = art.getBoundingClientRect();
  const x = Math.max(-1, Math.min(1, 2 * (event.clientX - box.left) / box.width - 1));
  const y = Math.max(-1, Math.min(1, 2 * (event.clientY - box.top) / box.height - 1));
  art.style.setProperty("--mountain-x", `${x * 7}px`);
  art.style.setProperty("--mountain-y", `${y * 3}px`);
  art.style.setProperty("--laptop-x", `${x * 2.5}px`);
  art.style.setProperty("--laptop-y", `${y * 1.5}px`);
}

function settleLandscape(event) {
  for (const name of ["--mountain-x", "--mountain-y", "--laptop-x", "--laptop-y"]) {
    event.currentTarget.style.removeProperty(name);
  }
}

function sweepFooter(event, entering) {
  if (event.pointerType === "touch") return;
  const link = event.currentTarget;
  const stroke = link.querySelector(".work-brush-shape");
  const box = link.getBoundingClientRect();
  const side = event.clientX < box.left + box.width / 2 ? -1 : 1;
  const outside = `translateX(${side * 116}%)`;
  const previous = stroke.getAnimations();
  const start = previous.length
    ? getComputedStyle(stroke).transform
    : entering ? outside : "translateX(0%)";

  previous.forEach(animation => animation.cancel());
  const end = entering ? "translateX(0%)" : outside;
  stroke.style.transform = end;

  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    stroke.animate(
      [{ transform: start }, { transform: end }],
      { duration: 800, easing: "cubic-bezier(.22,.08,.34,1)" }
    );
  }
}

const travelProject = {
  title: "A4Travels",
  category: "Travel \u00b7 Booking platform",
  icon: "\u2708",
  description: "Explore destinations, reserve group trips, and request visa assistance through one travel booking platform.",
  tags: ["Web development", "Next.js", "Booking system"],
  screenshot: "/art/a4travels-home.png",
  alt: "A4Travels homepage with travel packages and visa assistance",
  href: "https://a4travels.com",
  action: "Visit the website",
  linkLabel: "Visit the A4Travels website",
};

export default function ProjectCard({
  project = travelProject,
  playing,
  titleId,
}) {
  const card = useRef(null);
  const brushId = useId();
  const [entered, setEntered] = useState(false);
  const controlled = playing !== undefined;
  const scenePlaying = controlled ? playing : entered;
  const [cardReady, setCardReady] = useState(false);

  useEffect(() => {
    if (!scenePlaying) {
      setCardReady(false);
      return;
    }

    let active = true;
    const frame = window.requestAnimationFrame(() => {
      const element = card.current;
      const linkSentry = element?.closest(".ls-project");
      const wood = linkSentry
        ? linkSentry.querySelector(".ls-ink-envelope")
        : element?.closest("#first-project")?.querySelector(".branch");

      // Include animations on the wood and its pseudo-elements only.
      // Flower animations target their own elements.
      const branchReveals = (wood?.getAnimations({ subtree: true }) ?? [])
        .filter(({ effect, playState }) => {
          const target = effect?.target;
          return (target === wood || target?.element === wood)
            && playState === "running"
            && Number.isFinite(effect.getComputedTiming().endTime);
        });

      Promise.allSettled(branchReveals.map(animation => animation.finished))
        .then(() => {
          if (active) setCardReady(true);
        });
    });

    return () => {
      active = false;
      window.cancelAnimationFrame(frame);
    };
  }, [scenePlaying]);

  useEffect(() => {
    if (controlled || !card.current) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setEntered(true);
        observer.disconnect();
      }
    }, { threshold: 0.15 });

    observer.observe(card.current);
    return () => observer.disconnect();
  }, [controlled]);

  const destination = {
    href: project.href,
    target: project.newTab ? "_blank" : undefined,
    rel: project.newTab ? "noreferrer" : undefined,
  };

  return (
    <article ref={card} className="work-card" data-visible={scenePlaying && cardReady}>
      <a className="work-visual"
         {...destination}
         aria-label={project.linkLabel}
         onPointerEnter={moveLandscape}
         onPointerMove={moveLandscape}
         onPointerLeave={settleLandscape}>
        <div className="work-laptop">
          <div className="work-screen">
            <img src={project.screenshot} alt={project.alt} />
          </div>
          <div className="work-laptop-base" />
        </div>
      </a>

      <div className="work-copy">
        <div className="work-meta">
          <span aria-hidden="true">{project.icon}</span>
          <span>{project.category}</span>
        </div>
        <h2 id={titleId}>{project.title}</h2>
        <p>{project.description}</p>
        <ul className="work-tags" aria-label="Project details">
          {project.tags.map(tag => <li key={tag}>{tag}</li>)}
        </ul>
      </div>

      <a className="work-link"
         {...destination}
         onPointerEnter={event => sweepFooter(event, true)}
         onPointerLeave={event => sweepFooter(event, false)}>
        <svg className="work-brush" viewBox="0 0 600 60"
             preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <defs>
            <filter id={brushId} x="-15%" y="-40%" width="130%" height="180%"
                    colorInterpolationFilters="sRGB">
              <feTurbulence type="fractalNoise" baseFrequency=".009 .55"
                            numOctaves="2" seed="9" result="grain" />
              <feDisplacementMap in="SourceGraphic" in2="grain" scale="29"
                                 xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>
          <g className="work-brush-shape">
            <path d="M -18 -16 Q -52 25 -20 76 H 620 Q 654 41 618 -16 Z"
                  fill="#101010" filter={`url(#${brushId})`} />
          </g>
        </svg>
        <span className="work-link-label">
          <span className="work-label-track">
            <span>{project.action}</span>
            <span aria-hidden="true">{project.action}</span>
          </span>
        </span>
        <span className="work-link-arrow" aria-hidden="true">{"\u2197"}</span>
      </a>
    </article>
  );
}