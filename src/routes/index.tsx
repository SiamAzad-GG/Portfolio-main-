import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SITE } from "@/config/site";
import { Background } from "@/components/Background";
import { CinematicDepth } from "@/components/CinematicDepth";
import { BoxBounce } from "@/components/BoxBounce";
import { SignatureMotion } from "@/components/SignatureMotion";
import { CursorGlow } from "@/components/CursorGlow";
import { MotionToggle } from "@/components/MotionToggle";
import { WelcomeIntro } from "@/components/WelcomeIntro";
import { Navbar } from "@/components/Navbar";
import { TVCharacter } from "@/components/TVCharacter";
import { Home } from "@/sections/Home";
import { About } from "@/sections/About";
import { Skill } from "@/sections/Skill";
import { Projects } from "@/sections/Projects";
import { Contact, Footer } from "@/sections/Contact";
gsap.registerPlugin(ScrollTrigger);
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: SITE.title },
      { name: "description", content: SITE.description },
      { property: "og:title", content: SITE.title },
      { property: "og:description", content: SITE.description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});
function Index() {
  const scrollEngine = useRef<Lenis | null>(null);
  const shutter = useRef<HTMLDivElement>(null);
  const transition = useRef<gsap.core.Timeline | null>(null);
  const [motion, setMotion] = useState(true);
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) setMotion(false);
  }, []);
  useEffect(() => {
    if (!motion) return;
    const lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 1 });
    scrollEngine.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      transition.current?.revert();
      transition.current = null;
      gsap.ticker.remove(tick);
      scrollEngine.current = null;
      lenis.destroy();
    };
  }, [motion]);

  const navigate = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    transition.current?.revert();
    transition.current = null;
    const engine = scrollEngine.current;
    if (!engine || !motion || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (engine) engine.scrollTo(id === "home" ? 0 : target, { immediate: true });
      else target.scrollIntoView({ behavior: "instant" });
      return;
    }
    const screens = Math.abs(target.getBoundingClientRect().top) / window.innerHeight;
    const curtain = shutter.current;
    if (curtain && screens > 1.5 && (id === "home" || id === "contact")) {
      const panels = curtain.children;
      const timeline = gsap.timeline();
      transition.current = timeline;
      timeline.set(curtain, { visibility: "visible" })
        .fromTo(panels, { scaleY: 0 }, {
          scaleY: 1, duration: 0.28, ease: "power2.in",
        })
        .call(() => {
          engine.scrollTo(id === "home" ? 0 : target, { immediate: true });
          ScrollTrigger.update();
        })
        .to(panels, { scaleY: 0, duration: 0.48, ease: "power3.out" }, "+=0.06")
        .set(curtain, { visibility: "hidden" });
      return;
    }
    engine.scrollTo(id === "home" ? 0 : target, {
      duration: Math.min(1.65, 0.55 + screens * 0.22),
      easing: (t) => (1 - Math.cos(Math.PI * t)) / 2,
    });
  };
  return (
    <>
      <WelcomeIntro motionEnabled={motion} />
      <Background motion={motion} />
      <CinematicDepth motion={motion} />
      <BoxBounce motion={motion} />
      <SignatureMotion motion={motion} />
      <div className="channel-shutter" ref={shutter} aria-hidden="true"><i /><i /></div>
      <Navbar navigate={navigate} />
      <TVCharacter motion={motion} />
      <main>
        <Home go={navigate} />
        <About />
        <Skill />
        <Projects motionEnabled={motion} />
        <Contact />
      </main>
      <Footer />
      <MotionToggle enabled={motion} onToggle={() => setMotion((v) => !v)} />
      <CursorGlow enabled={motion} />
    </>
  );
}

