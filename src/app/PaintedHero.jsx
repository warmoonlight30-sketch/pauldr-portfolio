import PortfolioHeader from "./PortfolioHeader";
import HeroLandscapeMotion from "./HeroLandscapeMotion";
import SkillTagMotion from "./SkillTagMotion";
import "./painted-hero.css";
import "./portfolio-type.css";

const tags = [{"src":"/art/tag-data.webp","label":"data"},{"src":"/art/tag-fullstack.webp","label":"fullstack"},{"src":"/art/tag-mining.webp","label":"mining"},{"src":"/art/tag-mobile.webp","label":"mobile"}];

export default function PaintedHero() {
  return (
    <header className="painted-hero" id="hero-top">
      <HeroLandscapeMotion />
      <PortfolioHeader />
      <div className="ph-name-window"><h1><span className="ph-name-copy">PAUL DR</span><span className="ph-name-copy" aria-hidden="true">PAUL DR</span></h1></div>
      <img className="ph-mountains" src="/art/hero-mountains.png" alt="" />
      <img className="ph-pine" src="/art/hero-pine-left.png" alt="" />
      <img className="ph-maple" src="/art/hero-maple-corner.png" alt="" />

      <div className="ph-leaves" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5, 6].map(i => (
          <span key={i}><img src="/art/hero-maple-leaf.png" alt="" /></span>
        ))}
      </div>

      <div className="ph-caption" id="hero-profile">
        <span className="ph-role">Full-stack developer &middot; Data mining</span>
        <h2>I build websites and tools for everyday work.</h2>
        <p>I’m John Paul Delos Reyes, a freelance developer. I build travel booking platforms, staff dashboards, and tools for analyzing data.</p>
        <a href="#portfolio-work">View my work <span aria-hidden="true">↓</span></a>
      </div>

      <div id="hero-skills" className="ph-skills" role="group" aria-label="My skills">
        <SkillTagMotion />
        <img className="ph-branch" src="/art/hero-skills-branch.png" alt="" />
        {tags.map(tag => (
          <img key={tag.src} className="ph-tag" src={tag.src} alt={tag.label} />
        ))}
      </div>
    </header>
  );
}