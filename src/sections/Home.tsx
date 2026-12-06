import { ArrowRight, Mouse } from "lucide-react";
import { SITE } from "@/config/site";
import { Button } from "@/components/ui/button";

export function Home({ go }: { go: (id: string) => void }) {
  return (
    <section id="home" className="section home">
      <div className="home-copy">
        <div className="status-pill">
          <i role="img" aria-label="Active" />
          {SITE.tagline}
        </div>
        <h1 aria-label="Siam Azad">
          <svg
            className="hero-draw-svg"
            viewBox="0 0 820 340"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="heroLoopGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="oklch(0.68 0.19 248 / 0)" />
                <stop offset="20%" stopColor="oklch(0.74 0.18 240 / 0.85)" />
                <stop offset="65%" stopColor="oklch(0.82 0.16 215 / 0.95)" />
                <stop offset="100%" stopColor="oklch(0.86 0.18 195 / 0.9)" />
              </linearGradient>
            </defs>
            <path
              className="hero-draw-path"
              pathLength={1}
              d="M 18 282 C 165 330, 390 315, 515 190 C 595 110, 520 26, 435 58 C 355 88, 395 215, 540 228 C 668 240, 760 155, 782 68"
            />
            <circle className="hero-draw-node node-1" cx="275" cy="292" r="5.5" />
            <circle className="hero-draw-node node-2" cx="468" cy="48" r="6" />
            <circle className="hero-draw-node node-3" cx="655" cy="208" r="5" />
            <g className="hero-draw-pen" transform="translate(782, 68)">
              <path d="M -6 14 L 12 -12 L 18 -6 L -1 18 Z" fill="oklch(0.84 0.16 215)" />
              <circle cx="15" cy="-9" r="4" fill="#fff" />
            </g>
          </svg>
          <span className="hero-line-mask hero-line-mask-top">
            <em className="hero-line-inner hero-line-primary">SIAM</em>
          </span>
          <span className="hero-line-mask hero-line-mask-bottom">
            <strong className="hero-line-inner hero-line-accent">AZAD</strong>
          </span>
        </h1>
        <p>{SITE.intro}</p>
        <div className="home-actions">
          <Button onClick={() => go("project")}>
            View My Projects <ArrowRight size={17} />
          </Button>
          <Button variant="glass" onClick={() => go("contact")}>
            Contact Me
          </Button>
        </div>
      </div>
      <div className="discipline-rail">
        <span>DESIGN</span>
        <span>EDIT</span>
        <span>CODE</span>
        <i />
      </div>
      <button className="scroll-cue" onClick={() => go("about")}>
        <Mouse size={24} />
        <span>Scroll Down</span>
      </button>
    </section>
  );
}
