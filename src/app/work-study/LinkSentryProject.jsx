"use client";

import { useEffect, useRef, useState } from "react";
import ProjectCard from "../branch-study/ProjectCard";
import "./linksentry-project.css";

const art = "/images/linksentry/linksentry-";
const flower = "/art/blossom-stages.png";


// Percentages follow the painted twig tips on the original 3:1 image.
const branchWidth = 2048;
const branchHeight = 682;

// x, y = where the base of the flower touches the painted twig.
// Size is the width of the sprite cell in original artwork pixels.
// Angle follows the twig; delay groups nearby flowers into a loose sequence.
const blooms = [
  // Short fork rising on the left of the knot.
  [557, 314, 51, -56, 1.20],
  [646, 255, 37, -18, 1.42],
  [713, 222, 58,  36, 1.57],

  // Upper fork: leave the tallest point bare.
  [885,  42, 47,  24, 1.90],
  [930, 131, 31, -12, 1.68],
  [980, 130, 56,  55, 2.03],

  // A single flower on the short spur just above the knot.
  [831, 379, 62,  34, 1.04],

  // Hanging sprig: flowers tilt outward and down with the wood.
  [1631, 500, 39,  37, 0.78],
  [1611, 575, 49, 139, 0.94],
  [1838, 505, 55,  42, 0.42],
  [1860, 610, 37, 145, 0.56],
  [1920, 563, 32,  54, 0.26],
  [1985, 598, 47, 100, 0.35],
];

// Coordinates are measured on the original 2048 × 682 branch.
// Each entry is [stem x, stem y, image width, angle, mirror, bloom delay].
const clusterImage = "/art/blossom-cluster.png";
const clusterSprigs = [
  [557, 314, 82, -49,  1, 1.48], // short left-facing twig
  [885,  42, 73,  23, -1, 1.95], // high fork, lighter spray
  [803, 399, 59, -12,  1, 1.65], // small spray where the spur meets the knot
  [1611, 575, 78, 142, -1, 1.10], // hangs below the right fork
  [1838, 505, 93,  39,  1, 0.82], // fullest spray, on the upward tip
];

const clusterTips = new Set(clusterSprigs.map(([x, y]) => `${x},${y}`));
const singleBlooms = blooms.filter(([x, y]) => !clusterTips.has(`${x},${y}`));

const linkSentryCard = {
  title: "LinkSentry",
  category: "Security \u00b7 Phishing link checker",
  icon: "\u2315",
  description: "Check a link before opening it. LinkSentry explains what threat reports, DNS records, and hosting details reveal about a URL.",
  tags: ["Next.js", "FastAPI", "Python"],
  screenshot: `${art}home.png`,
  alt: "LinkSentry homepage with its URL scanner and reputation, DNS, and hosting checks",
  href: `${art}home.png`,
  action: "View project preview",
  linkLabel: "Open the LinkSentry homepage preview",
  newTab: true,
};

export default function LinkSentryProject() {
  const section = useRef(null);
  const [cardPlaying, setCardPlaying] = useState(false);

  useEffect(() => {
    const node = section.current;
    if (!node) return;

    const scene = node.querySelector(".ls-scene");
    if (!scene) return;

    let played = false;
    const artworkObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || played) return;
      played = true;
      node.dataset.motion = "playing";
      setCardPlaying(true);
    }, { rootMargin: "-8% 0px -28% 0px" });

    const exitObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting || !played) return;
      played = false;
      node.dataset.motion = "ready";
      setCardPlaying(false);
      artworkObserver.unobserve(scene);
      artworkObserver.observe(scene);
    });

    artworkObserver.observe(scene);
    exitObserver.observe(node);

    return () => {
      artworkObserver.disconnect();
      exitObserver.disconnect();
    };
  }, []);

  return (
    <section className="ls-project" ref={section} aria-labelledby="ls-title">
      <div className="ls-scene" aria-hidden="true">
        <div className="ls-ink-envelope"><div className="ls-ink-art">
        <img className="ls-branch" src={`${art}branch.png`} alt="" />
        {singleBlooms.map(([x, y, width, angle, delay]) => (
          <span className="ls-bloom" key={x} style={{
            left: `${100 * x / branchWidth}%`,
            top: `${100 * y / branchHeight}%`,
            width: `${100 * width / branchWidth}%`,
            transformOrigin: "48% 88%",
            transform: `translate(-48%, -88%) rotate(${angle}deg)`,
            "--delay": `${delay}s`,
          }}>
            <span className="ls-flower-stages" style={{ backgroundImage: `url("${flower}")` }}>
              <i className="ls-petals ls-bud" />
              <i className="ls-petals ls-half" />
              <i className="ls-petals ls-open" />
            </span>
          </span>
        ))}
        {clusterSprigs.map(([x, y, width, angle, mirror, delay]) => (
          <span
            key={`cluster-${x}-${y}`}
            className="ls-cluster-sprig"
            style={{
              left: `${100 * x / branchWidth}%`,
              top: `${100 * y / branchHeight}%`,
              width: `${100 * width / branchWidth}%`,
              transform: `translate(-50%, -91%) rotate(${angle}deg) scaleX(${mirror})`,
              "--sprig-delay": `${delay}s`,
            }}
          >
            <img src={clusterImage} alt="" />
          </span>
        ))}
        <img className="ls-bird" src={`${art}bird.png`} alt="" />
        <img className="ls-cat" src={`${art}cat.png`} alt="" />
        </div></div>
      </div>

      <div className="ls-card-slot">
        <ProjectCard project={linkSentryCard} playing={cardPlaying} titleId="ls-title" />
      </div>
    </section>
  );
}