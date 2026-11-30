"use client";

import { useState } from "react";

// Fixed grain keeps the brush marks stable while the petals move.
function grain(i) {
  let bits = (i + 1) >>> 0;
  bits = Math.imul(bits ^ (bits >>> 16), 0x21f0aaad);
  bits = Math.imul(bits ^ (bits >>> 15), 0x735a2d97);
  return ((bits ^ (bits >>> 15)) >>> 0) / 4294967296;
}

export function BrushWater() {
  return (
    <g>
      <defs>
        <linearGradient id="brush-end-fade" x1="0%" x2="100%">
          <stop stopColor="black" />
          <stop offset=".045" stopColor="#eee" />
          <stop offset=".55" stopColor="white" />
          <stop offset=".84" stopColor="#aaa" />
          <stop offset="1" stopColor="black" />
        </linearGradient>
        <mask id="brush-soft-ends" maskUnits="userSpaceOnUse"
              x="160" y="0" width="680" height="125">
          <rect x="165" y="0" width="660" height="125" fill="url(#brush-end-fade)" />
        </mask>
        <filter id="brush-paper-edge" x="-5%" y="-20%" width="110%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency=".065 .29"
                        numOctaves="3" seed="12" result="grain" />
          <feDisplacementMap in="SourceGraphic" in2="grain" scale="3.8" />
        </filter>
      </defs>

      <g mask="url(#brush-soft-ends)">
        <g filter="url(#brush-paper-edge)">
          <path d="M170 13 Q213 6 276 9 T423 7 Q485 9 544 8
                   T700 11 Q767 12 817 17 L801 46 Q721 55 639 62
                   T468 90 Q310 108 198 97 Q178 64 170 13Z"
                fill="url(#work-shore-depth)" />
          {Array.from({ length: 44 }, (_, i) => {
            const y = 9 + i * 0.69;
            const left = 170 + grain(i + 1) * 35;
            const end = 751 + grain(i + 70) * 71;
            const bend = grain(i + 140) * 5 - 2.5;
            return (
              <path key={i}
                d={`M${left} ${y} Q327 ${y - 4 + bend} 485 ${y - 1}
                    T674 ${y + bend} Q744 ${y + 1} ${end} ${y + 4}`}
                fill="none" stroke={i % 4 === 0 ? "#f1efea" : "#716d67"}
                strokeWidth={0.3 + grain(i + 210) * 0.85}
                opacity={(1 - i / 55) * (0.09 + grain(i + 280) * 0.15)} />
            );
          })}
        </g>

        <g fill="none" stroke="#827e78" strokeLinecap="round">
          <path d="M187 49 Q244 53 321 49 T454 48 M577 48 Q651 44 734 48"
                strokeWidth=".65" opacity=".24" />
          <path d="M211 71 Q259 74 304 70 T382 70 M411 71 Q462 68 500 70"
                strokeWidth=".8" opacity=".24" />
          <path d="M340 86 Q404 88 463 85 M568 81 Q620 78 671 81"
                strokeWidth=".65" opacity=".20" />
        </g>
      </g>
    </g>
  );
}

// Departure points follow painted flowers on the existing twig PNG.
const flowers = [[705, 48], [770, 73], [910, 64], [700, 74]];
const landingZones = [[390, 490], [500, 590], [605, 677]];

function makeFlight(flower, zone, variation) {
  const [sx, sy] = flowers[flower];
  const [left, right] = landingZones[zone];
  const ex = left + (right - left) * variation;
  const ey = Math.max(sy + 12, 81 + variation * 14);

  return {
    flower, zone, ex, ey,
    style: {
      "--sx": `${sx}px`, "--sy": `${sy}px`,
      "--mx": `${sx + (ex - sx) * .48}px`,
      "--my": `${sy + (ey - sy) * .34}px`,
      "--ex": `${ex}px`, "--ey": `${ey}px`,
      "--turn": `${variation * 60 - 30}deg`,
    },
  };
}

export function PetalWater() {
  const [flight, setFlight] = useState(() => makeFlight(0, 1, .5));

  function nextFlight() {
    setFlight(previous => {
      const flower = (previous.flower + 1 + Math.floor(Math.random() * 3)) % flowers.length;
      const zone = (previous.zone + 1 + Math.floor(Math.random() * 2)) % landingZones.length;
      return makeFlight(flower, zone, Math.random());
    });
  }

  return (
    <g style={flight.style}>
      <g className="pond-impact-position" transform={`translate(${flight.ex} ${flight.ey})`}>
        <g className="pond-impact" fill="none" stroke="#77716b">
          <ellipse rx="24" ry="3.5" strokeWidth=".9" />
          <ellipse rx="34" ry="5.1" strokeWidth=".7" opacity=".68" />
          <path d="M-45 0 Q-39 -7 -8 -7 M9 -7 Q33 -7 43 -1 M34 4 Q14 9 -14 7"
                strokeWidth=".65" opacity=".45" />
        </g>
      </g>
      <g className="pond-petal" onAnimationIteration={nextFlight}>
        <image href="/art/falling-petal.png" x="-6" y="-6" width="12" height="12" />
      </g>
    </g>
  );
}