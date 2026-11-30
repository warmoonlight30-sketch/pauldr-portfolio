import ProjectCard from "./ProjectCard";
/* Slower blossom timing */
// Positions are measured on the 2048 × 682 branch painting.
// Each row is [x, y, size as % of branch width, delay in seconds, tilt in degrees].
const blossomPoints = [
  [ 370,  23, 2.6, 0.80, -18],
  [ 478,  37, 3.1, 1.03,   8],
  [ 710,  62, 2.4, 1.32,  22],

  [1022, 324, 2.6, 1.43, -26],
  [1134, 212, 4.0, 1.15,   0],
  [1192, 240, 2.3, 1.58,  18],
  [1266, 255, 3.0, 1.76,   9],
  [1345, 262, 2.5, 1.94,  28],

  [1960, 320, 3.0, 2.12,  20],
];

export default function BranchStudy() {
  return (
    <main className="scene">
      <div className="branch" aria-hidden="true">
        <div className="flower-map">
      {[
        /* Additional blossom sprigs */
        { x: 76,   y: 172, width: 3.3, tilt: -28, delay: 0.80 },
        { x: 338,  y: 108, width: 3.6, tilt: -36, delay: 1.05 },
        { x: 597,  y: 116, width: 2.8, tilt:  32, delay: 1.25 },
        { x: 792,  y: 59,  width: 2.5, tilt:  38, delay: 1.40 },
        { x: 872,  y: 429, width: 4.8, tilt: -16, delay: 1.65 },
        { x: 1294, y: 289, width: 3.4, tilt:  27, delay: 2.00 },
        { x: 2010, y: 428, width: 3.1, tilt: -12, delay: 2.25 },
        { x: 170,  y: 210, width: 4.6, tilt: -17, delay: 0.9 },
        { x: 668,  y: 305, width: 5.8, tilt:   9, delay: 1.4 },
        { x: 1190, y: 380, width: 4.1, tilt:  24, delay: 1.9 },
      ].map(({ x, y, width, tilt, delay }) => (
        <span
          key={`cluster-${x}`}
          aria-hidden="true"
          className="blossom-cluster"
          style={{
            left: `${100 * x / 2048}%`,
            top: `${100 * y / 682}%`,
            width: `${width}%`,
            transform: `translate(-49%, -90%) rotate(${tilt}deg)`,
            animationDelay: `${delay * 2}s`,
          }}
        />
      ))}
      <style>{`
        .blossom-cluster {
          position: absolute;
          display: block;
          aspect-ratio: 1;
          transform-origin: 49% 90%;
          background: url('/art/blossom-cluster.png') center / contain no-repeat;
          pointer-events: none;
        }
        @media (prefers-reduced-motion: no-preference) {
          .blossom-cluster {
            animation: sprig-appear 1700ms ease-out both;
          }
          @keyframes sprig-appear {
            from { opacity: 0; }
            to   { opacity: 1; }
          }
        }
      `}</style>
          {blossomPoints.map(([x, y, size, delay, tilt]) => (
            <div
              key={x}
              className="twig-flower"
              style={{
                left: `${(x / 2048) * 100}%`,
                top: `${(y / 682) * 100}%`,
                width: `${size}%`,
                transformOrigin: "50% 88%",
                transform: `translate(-50%, -88%) rotate(${tilt}deg)`,
              }}
            >
              {["bud", "half-open", "open"].map((pose) => (
                <span
                  key={pose}
                  className={`pose ${pose}`}
                  style={{ animationDelay: `${delay * 2}s` }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <ProjectCard />

      <style>{`
        .scene {
          position: relative;
          min-height: 100svh;
          overflow: hidden;
          background: #e6e5e2;
          color: #171717;
          font-family: Arial, sans-serif;
        }

        .branch {
          position: absolute;
          inset: 0;
          background: url("/art/branch.png") left 56% / 100% auto no-repeat;
        }

        @media (prefers-reduced-motion: no-preference) {
          .branch {
            mask-image: linear-gradient(to right, black 42%, transparent 50%);
            mask-size: 250% 100%;
            mask-repeat: no-repeat;
            animation: revealBranch 1.8s ease-out both;
          }
        }

        @keyframes revealBranch {
          from { mask-position: 100% 0; }
          to   { mask-position:   0% 0; }
        }

        /* Match the branch PNG's proportions and its background position. */
        .flower-map {
          position: absolute;
          top: 56%;
          left: 0;
          width: 100%;
          aspect-ratio: 2048 / 682;
          transform: translateY(-56%);
          pointer-events: none;
        }

        .twig-flower {
          position: absolute;
          left: 55.37%;
          top: 31.1%;
          width: 4%;
          aspect-ratio: 1;
          transform: translate(-50%, -88%);
        }

        .twig-flower .pose {
          position: absolute;
          inset: 0;
          background: url("/art/blossom-stages.png") no-repeat;
          background-size: 300.3% auto;
          opacity: 0;
        }

        .twig-flower .bud       { background-position: 0.4% top; }
        .twig-flower .half-open { background-position: 48.5% top; }
        .twig-flower .open      { background-position: 97.9% top; opacity: 1; }

        @media (prefers-reduced-motion: no-preference) {
          .twig-flower .pose {
            animation-duration: 3.2s;
            animation-delay: 2.3s;
            animation-timing-function: ease-in-out;
            animation-fill-mode: both;
          }
          .twig-flower .bud       { animation-name: showBud; }
          .twig-flower .half-open { animation-name: showHalfOpen; }
          .twig-flower .open      { animation-name: showOpen; }

          @keyframes showBud {
            0% { opacity: 0; }
            12%, 30% { opacity: 1; }
            50%, 100% { opacity: 0; }
          }
          @keyframes showHalfOpen {
            0%, 30% { opacity: 0; }
            50%, 62% { opacity: 1; }
            82%, 100% { opacity: 0; }
          }
          @keyframes showOpen {
            0%, 62% { opacity: 0; }
            82%, 100% { opacity: 1; }
          }
        }

        @media (max-width: 600px) {
          .flower-map { width: 150%; }
        }

        .project {
          position: absolute;
          top: 50%;
          right: 6%;
          transform: translateY(-50%);
          box-sizing: border-box;
          width: min(29vw, 440px);
          aspect-ratio: 4 / 5;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          padding: clamp(18px, 2vw, 32px);
          border: 1px solid #65645f;
          background: #f7f6f2;
        }

        .project p {
          margin: 0 0 6px;
          font-size: 11px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }

        .project h1 {
          margin: 0;
          font-size: clamp(28px, 3vw, 48px);
          font-weight: 500;
          line-height: 1;
          letter-spacing: -0.05em;
        }

        @media (max-width: 600px) {
          .branch { background-size: 150% auto; }
          @media (prefers-reduced-motion: no-preference) {
          .branch {
            mask-image: linear-gradient(to right, black 42%, transparent 50%);
            mask-size: 250% 100%;
            mask-repeat: no-repeat;
            animation: revealBranch 1.8s ease-out both;
          }
        }

        @keyframes revealBranch {
          from { mask-position: 100% 0; }
          to   { mask-position:   0% 0; }
        }

        /* Match the branch PNG's proportions and its background position. */
        .flower-map {
          position: absolute;
          top: 56%;
          left: 0;
          width: 100%;
          aspect-ratio: 2048 / 682;
          transform: translateY(-56%);
          pointer-events: none;
        }

        .twig-flower {
          position: absolute;
          left: 55.37%;
          top: 31.1%;
          width: 4%;
          aspect-ratio: 1;
          transform: translate(-50%, -88%);
        }

        .twig-flower .pose {
          position: absolute;
          inset: 0;
          background: url("/art/blossom-stages.png") no-repeat;
          background-size: 300.3% auto;
          opacity: 0;
        }

        .twig-flower .bud       { background-position: 0.4% top; }
        .twig-flower .half-open { background-position: 48.5% top; }
        .twig-flower .open      { background-position: 97.9% top; opacity: 1; }

        @media (prefers-reduced-motion: no-preference) {
          .twig-flower .pose {
            animation-duration: 3.2s;
            animation-delay: 2.3s;
            animation-timing-function: ease-in-out;
            animation-fill-mode: both;
          }
          .twig-flower .bud       { animation-name: showBud; }
          .twig-flower .half-open { animation-name: showHalfOpen; }
          .twig-flower .open      { animation-name: showOpen; }

          @keyframes showBud {
            0% { opacity: 0; }
            12%, 30% { opacity: 1; }
            50%, 100% { opacity: 0; }
          }
          @keyframes showHalfOpen {
            0%, 30% { opacity: 0; }
            50%, 62% { opacity: 1; }
            82%, 100% { opacity: 0; }
          }
          @keyframes showOpen {
            0%, 62% { opacity: 0; }
            82%, 100% { opacity: 1; }
          }
        }

        @media (max-width: 600px) {
          .flower-map { width: 150%; }
        }

        .project { top: 59%; right: 5%; width: 44vw; }
        }
      `}</style>
    </main>
  );
}
