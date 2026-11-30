import PortfolioScroll from "./PortfolioScroll";
import PaintedHero from "./PaintedHero";
import WorkStudy from "./work-study/page";
import "./portfolio-hero.css";

export default function Home() {
  return (
    <>
      <PortfolioScroll />
      <PaintedHero />

      <div id="portfolio-work">
        <WorkStudy />
      </div>
    </>
  );
}