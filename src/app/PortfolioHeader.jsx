"use client";

import { useEffect, useRef } from "react";
import "./portfolio-header.css";

const links = [
  ["Home", "#hero-top"],
  ["Work", "#portfolio-work"],
  ["Profile", "#hero-profile"],
  ["Skills", "#hero-skills"]
];

function moveContactInk(event, entering) {
  if (event.pointerType === "touch") return;
  const button = event.currentTarget;
  const ink = button.querySelector(".pdr-brush-layer");
  const box = button.getBoundingClientRect();
  const fromLeft = event.clientX < box.left + box.width / 2;
  const outside = `translateX(${fromLeft ? -115 : 115}%)`;
  const active = ink.getAnimations();

  // Keep the current ink position if the pointer reverses mid-sweep.
  const start = active.length
    ? getComputedStyle(ink).transform
    : entering ? outside : "translateX(0%)";

  active.forEach(animation => animation.cancel());
  const end = entering ? "translateX(0%)" : outside;
  ink.style.transform = end;

  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    ink.animate(
      [{ transform: start }, { transform: end }],
      { duration: 540, easing: "cubic-bezier(.25,.08,.28,1)" }
    );
  }
}

export default function PortfolioHeader() {
  const menu = useRef(null);

  function closeMenu() {
    if (menu.current) menu.current.open = false;
  }

  useEffect(() => {
    function outside(event) {
      if (menu.current?.open && !menu.current.contains(event.target)) closeMenu();
    }
    function escape(event) {
      if (event.key === "Escape" && menu.current?.open) {
        closeMenu();
        menu.current.querySelector("summary")?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  function items() {
    return (
      <>
        {links.map(([label, href]) => (
          <a className="pdr-nav-link" key={href} href={href} onClick={closeMenu}>
            <span className="pdr-word-window">
              <span className="pdr-word-track">
                <span>{label}</span>
                <span aria-hidden="true">{label}</span>
              </span>
            </span>
          </a>
        ))}
        <a className="pdr-contact" onPointerEnter={event => moveContactInk(event, true)} onPointerLeave={event => moveContactInk(event, false)} href="mailto:delosreyesjohnpaul30@gmail.com" onClick={closeMenu}>
          <i className="pdr-brush-layer" aria-hidden="true" /><span className="pdr-contact-window">
            <span className="pdr-contact-track">
              <span>Contact</span>
              <span aria-hidden="true">Contact</span>
            </span>
          </span>
        </a>
        <span className="pdr-language" aria-label="English">EN</span>
      </>
    );
  }

  return (
    <div className="pdr-topbar">
      <a className="pdr-logo" href="#hero-top" aria-label="Paul DR home" onClick={closeMenu}>
        <img src="/art/pdr-logo.png" width="44" height="44" alt="" />
      </a>

      <nav className="pdr-wide-nav" aria-label="Main navigation">{items()}</nav>

      <details className="pdr-menu" ref={menu}>
        <summary aria-label="Navigation menu"><i aria-hidden="true" /></summary>
        <nav aria-label="Mobile navigation">{items()}</nav>
      </details>

      <svg className="pdr-filter" width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <filter id="pdr-nav-brush" x="-20%" y="-40%" width="140%" height="180%">
            <feTurbulence type="fractalNoise" baseFrequency=".027 .38"
                          numOctaves="3" seed="8" result="fibres" />
            <feDisplacementMap in="SourceGraphic" in2="fibres" scale="13"
                               xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>
    </div>
  );
}