"use client";

import ProjectScrollScene from "./ProjectScrollScene";
import LinkSentryProject from "./LinkSentryProject";
import { observeWorkReplay } from "../observeWorkReplay";
import { useEffect, useRef, useState } from "react";
import { BrushWater, PetalWater } from "./PetalWater";
import BranchStudy from "../branch-study/page";
import "./work-study.css";

export default function WorkStudy() {
  const project = useRef(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const stage = project.current;
    if (!stage) return;
    const section = stage.closest("#portfolio-work") || stage.parentElement;
    const heading = section?.querySelector(".work-reference-intro h1") || stage;
    const replay = observeWorkReplay(stage, heading, 0.75, setStarted);
    return () => replay.disconnect();
  }, []);

  return (
    <div className="work-study-page">
      <header className="work-study-intro work-reference-intro">
        <div className="work-heading-row">
          <h1>Work</h1>
          <p>
            A selection of my development projects, from travel booking
            platforms to tools for analyzing data.
          </p>
        </div>

        <svg className="work-water-scene" viewBox="0 0 1000 205"
             aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="pond-depth" x1="0" y1="0" x2=".12" y2="1">
              <stop stopColor="#706b66" stopOpacity=".47" />
              <stop offset=".25" stopColor="#89847e" stopOpacity=".28" />
              <stop offset=".72" stopColor="#a29b93" stopOpacity=".13" />
              <stop offset="1" stopColor="#a29b93" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="pond-ends">
              <stop stopColor="black" />
              <stop offset=".035" stopColor="white" />
              <stop offset=".69" stopColor="white" />
              <stop offset="1" stopColor="black" />
            </linearGradient>
            <mask id="pond-mask">
              <rect x="0" y="0" width="1000" height="205" fill="url(#pond-ends)" />
            </mask>
            <filter id="pond-grain" x="-4%" y="-12%" width="108%" height="124%">
              <feTurbulence type="fractalNoise" baseFrequency=".042 .46"
                            numOctaves="3" seed="8" result="paper" />
              <feDisplacementMap in="SourceGraphic" in2="paper" scale="6" />
            </filter>
            <linearGradient id="falling-petal-tone" x2=".7" y2="1">
              <stop stopColor="#fff1ef" />
              <stop offset=".6" stopColor="#eac1c3" />
              <stop offset="1" stopColor="#bc8189" />
            </linearGradient>
          </defs>

                    <defs>
            <linearGradient id="work-shore-depth" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop stopColor="#625e59" stopOpacity=".49" />
              <stop offset=".16" stopColor="#817c77" stopOpacity=".34" />
              <stop offset=".44" stopColor="#9b9690" stopOpacity=".20" />
              <stop offset="1" stopColor="#aaa59e" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="work-reflection-fade" gradientUnits="userSpaceOnUse"
                            x1="0" y1="7" x2="0" y2="36">
              <stop stopColor="white" />
              <stop offset=".5" stopColor="#999" />
              <stop offset="1" stopColor="black" />
            </linearGradient>
            <mask id="work-reflection-mask" maskUnits="userSpaceOnUse"
                  x="0" y="7" width="1000" height="30">
              <rect x="0" y="7" width="1000" height="30" fill="url(#work-reflection-fade)" />
            </mask>
            <filter id="work-reflection-wave" x="-15%" y="-35%" width="130%" height="170%">
              <feTurbulence type="fractalNoise" baseFrequency=".012 .24"
                            numOctaves="2" seed="5" result="waves" />
              <feDisplacementMap in="SourceGraphic" in2="waves" scale="3.5" />
            </filter>
          </defs>

          <BrushWater />
          <g mask="url(#work-reflection-mask)" opacity=".52">
            <g filter="url(#work-reflection-wave)">
              <text className="work-water-word" x="200" y="0"
                    transform="translate(0 8) scale(1 -0.78)"
                    fill="#484540">Work</text>
            </g>
          </g>
<image className="work-water-twig" href="/art/work-blossom-twig.png"
                 x="632" y="12" width="370" height="155" />

          <PetalWater />
        </svg>
      </header>

      <ProjectScrollScene name="a4travels" id="first-project" stageRef={project}>
        {started && <BranchStudy />}
      </ProjectScrollScene>
      <ProjectScrollScene name="linksentry">
        <LinkSentryProject />
      </ProjectScrollScene>
    </div>
  );
}