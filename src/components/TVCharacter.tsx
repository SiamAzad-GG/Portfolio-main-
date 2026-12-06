import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import tvAsset from "@/assets/tv-character.png.asset.json";
gsap.registerPlugin(ScrollTrigger);
export function TVCharacter({ motion }: { motion: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 901px)", () => {
      const about = document.querySelector<HTMLElement>("#about");
      const skill = document.querySelector<HTMLElement>("#skill");
      const contact = document.querySelector<HTMLElement>("#contact");
      if (!about || !skill || !contact) return;

      // Timeline units are document pixels, so arrival and departure track
      // the actual section boundaries instead of fractions of the whole page.
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: "#home",
          start: "top top",
          endTrigger: "#contact",
          end: "top top",
          scrub: motion ? 0.35 : true,
          invalidateOnRefresh: true,
          onRefreshInit: () => buildTimeline(),
        },
      });
      function buildTimeline() {
        if (!el || !about || !skill || !contact) return;
        const vh = window.innerHeight;
        const arrive = Math.max(1, about.offsetTop - vh * 0.12);
        const depart = Math.max(arrive, skill.offsetTop - vh * 0.55);
        const hidden = Math.max(depart + 1, skill.offsetTop - vh * 0.05);
        const reappear = Math.max(hidden, contact.offsetTop - vh * 0.65);
        const centerX = window.innerWidth / 2 - (el.offsetLeft + el.offsetWidth / 2);
        const centerY = vh * 0.6 - (el.offsetTop + el.offsetHeight / 2);
        tl.clear()
          .fromTo(
            el,
            { x: 0, y: 0, scale: 1, rotation: -5, opacity: 1, filter: "blur(0px)" },
            { x: centerX, y: centerY, scale: 0.72, rotation: 0, duration: arrive, ease: "none" },
            0,
          )
          .to(
            el,
            {
              y: centerY + vh * 0.3,
              opacity: 0,
              filter: motion ? "blur(10px)" : "blur(0px)",
              duration: hidden - depart,
              ease: "none",
            },
            depart,
          )
          .to(
            el,
            {
              x: window.innerWidth * 0.78 - (el.offsetLeft + el.offsetWidth / 2),
              y: vh * 0.28,
              scale: 0.68,
              opacity: 0.76,
              filter: "blur(0px)",
              duration: Math.max(1, contact.offsetTop - reappear),
              ease: "none",
            },
            reappear,
          );
      }
      buildTimeline();
      const image = el.querySelector("img");
      const refresh = () => ScrollTrigger.refresh();
      image?.addEventListener("load", refresh);
      return () => {
        image?.removeEventListener("load", refresh);
        tl.scrollTrigger?.kill();
        tl.kill();
        gsap.set(el, { clearProps: "transform,translate,rotate,scale,opacity,filter" });
      };
    });
    return () => mm.revert();
  }, [motion]);
  return (
    <div ref={ref} className="tv-character">
      <div className="tv-character-intro">
        <div className="tv-character-depth">
          <img src={tvAsset.url} alt="TV-headed character representing Siam Azad" />
          <div
            className="tv-signal-mask"
            aria-hidden="true"
            style={{ maskImage: `url(${tvAsset.url})`, WebkitMaskImage: `url(${tvAsset.url})` }}
          >
            <i />
          </div>
        </div>
      </div>
    </div>
  );
}
