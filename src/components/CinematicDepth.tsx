import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const depthTargets = [
  ".home-copy",
  ".education",
  ".about-copy",
  ".projects-head",
  ".contact-intro",
];

const SURFACE_SELECTOR = [
  ".depth-surface",
  ".nav-pill",
  ".status-pill",
  ".home h1",
  ".education-card",
  ".about-card",
  ".skill-card",
  ".showcase",
  ".project-card",
  ".project-modal",
  ".contact-card",
  ".button-primary",
  ".button-glass:not(.motion-toggle)",
  ".button-icon:not(.is-disabled)",
  ".contact-topic-chip",
  ".admin-quick-link",
  ".admin-lock-card",
  ".admin-row",
].join(", ");

interface SurfaceState {
  targetRx: number;
  targetRy: number;
  targetGx: number;
  targetGy: number;
  targetIx: number;
  targetIy: number;
  targetHover: number;
  rx: number;
  ry: number;
  gx: number;
  gy: number;
  ix: number;
  iy: number;
  hover: number;
}

export function CinematicDepth({ motion }: { motion: boolean }) {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("cinematic-motion", motion);

    if (!motion) {
      root.style.setProperty("--depth-x", "0");
      root.style.setProperty("--depth-y", "0");
      root.style.setProperty("--depth-scroll", "0");
      gsap.set(depthTargets, { clearProps: "transform" });
      return () => root.classList.remove("cinematic-motion");
    }

    const xTo = gsap.quickTo(root, "--depth-x", { duration: 0.9, ease: "power3.out" });
    const yTo = gsap.quickTo(root, "--depth-y", { duration: 0.9, ease: "power3.out" });

    const states = new Map<HTMLElement, SurfaceState>();
    let hoveredElements = new Set<HTMLElement>();
    let rafId = 0;

    const getMaxTilt = (el: HTMLElement) => {
      if (el.matches(".button-icon, .contact-topic-chip, .status-pill, .admin-quick-link")) {
        return { rx: 12, ry: 14 };
      }
      if (el.matches(".button-primary, .button-glass")) {
        return { rx: 9, ry: 11 };
      }
      if (el.matches(".nav-pill")) {
        return { rx: 6, ry: 8 };
      }
      if (el.matches(".home h1")) {
        return { rx: 7, ry: 9 };
      }
      if (el.matches(".showcase")) {
        return { rx: 11, ry: 13 };
      }
      if (el.matches(".project-modal, .contact-card, .about-card")) {
        return { rx: 6.5, ry: 8 };
      }
      return { rx: 8.5, ry: 10.5 };
    };

    const ensureState = (el: HTMLElement): SurfaceState => {
      let st = states.get(el);
      if (!st) {
        st = {
          targetRx: 0,
          targetRy: 0,
          targetGx: 50,
          targetGy: 50,
          targetIx: 0,
          targetIy: 0,
          targetHover: 0,
          rx: 0,
          ry: 0,
          gx: 50,
          gy: 50,
          ix: 0,
          iy: 0,
          hover: 0,
        };
        states.set(el, st);
      }
      return st;
    };

    const tick = () => {
      let hasActive = false;
      const lerp = 0.13;

      states.forEach((st, el) => {
        st.rx += (st.targetRx - st.rx) * lerp;
        st.ry += (st.targetRy - st.ry) * lerp;
        st.gx += (st.targetGx - st.gx) * lerp;
        st.gy += (st.targetGy - st.gy) * lerp;
        st.ix += (st.targetIx - st.ix) * lerp;
        st.iy += (st.targetIy - st.iy) * lerp;
        st.hover += (st.targetHover - st.hover) * lerp;

        el.style.setProperty("--surface-rx", `${st.rx.toFixed(2)}deg`);
        el.style.setProperty("--surface-ry", `${st.ry.toFixed(2)}deg`);
        el.style.setProperty("--glare-x", `${st.gx.toFixed(1)}%`);
        el.style.setProperty("--glare-y", `${st.gy.toFixed(1)}%`);
        el.style.setProperty("--inner-x", st.ix.toFixed(3));
        el.style.setProperty("--inner-y", st.iy.toFixed(3));
        el.style.setProperty("--surface-hover", st.hover.toFixed(3));

        if (el.classList.contains("skill-card")) {
          el.style.setProperty("--card-rx", `${st.rx.toFixed(2)}deg`);
          el.style.setProperty("--card-ry", `${st.ry.toFixed(2)}deg`);
        }

        const settled =
          st.targetHover === 0 &&
          Math.abs(st.rx) < 0.04 &&
          Math.abs(st.ry) < 0.04 &&
          Math.abs(st.hover) < 0.01;

        if (settled) {
          el.style.setProperty("--surface-rx", "0deg");
          el.style.setProperty("--surface-ry", "0deg");
          el.style.setProperty("--inner-x", "0");
          el.style.setProperty("--inner-y", "0");
          el.style.setProperty("--surface-hover", "0");
          if (el.classList.contains("skill-card")) {
            el.style.setProperty("--card-rx", "0deg");
            el.style.setProperty("--card-ry", "0deg");
          }
          states.delete(el);
        } else {
          hasActive = true;
        }
      });

      if (hasActive) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const scheduleTick = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const collectSurfaces = (target: Element | null): Set<HTMLElement> => {
      const found = new Set<HTMLElement>();
      let curr: Element | null = target;
      while (curr && curr !== document.body) {
        if (curr instanceof HTMLElement && curr.matches(SURFACE_SELECTOR)) {
          found.add(curr);
        }
        curr = curr.parentElement;
      }
      return found;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== "mouse") return;
      const x = event.clientX / window.innerWidth;
      const y = event.clientY / window.innerHeight;
      xTo((x - 0.5) * 2);
      yTo((y - 0.5) * 2);

      const nextHovered = collectSurfaces(event.target as Element | null);

      hoveredElements.forEach((el) => {
        if (!nextHovered.has(el)) {
          const st = ensureState(el);
          st.targetRx = 0;
          st.targetRy = 0;
          st.targetIx = 0;
          st.targetIy = 0;
          st.targetHover = 0;
        }
      });

      nextHovered.forEach((surface) => {
        const bounds = surface.getBoundingClientRect();
        if (bounds.width <= 0 || bounds.height <= 0) return;
        const nx = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
        const ny = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
        const max = getMaxTilt(surface);
        const st = ensureState(surface);
        st.targetGx = nx * 100;
        st.targetGy = ny * 100;
        st.targetIx = (nx - 0.5) * 2;
        st.targetIy = (ny - 0.5) * 2;
        st.targetRx = (0.5 - ny) * 2 * max.rx;
        st.targetRy = (nx - 0.5) * 2 * max.ry;
        st.targetHover = 1;
      });

      hoveredElements = nextHovered;
      scheduleTick();
    };

    const onPointerLeaveWindow = () => {
      hoveredElements.forEach((el) => {
        const st = ensureState(el);
        st.targetRx = 0;
        st.targetRy = 0;
        st.targetIx = 0;
        st.targetIy = 0;
        st.targetHover = 0;
      });
      hoveredElements.clear();
      scheduleTick();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeaveWindow);

    const scrollDepth = ScrollTrigger.create({
      trigger: document.body,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => root.style.setProperty("--depth-scroll", self.progress.toFixed(4)),
    });

    const mm = gsap.matchMedia();
    mm.add("(min-width: 901px)", () => {
      depthTargets.forEach((selector, index) => {
        const target = document.querySelector(selector);
        if (!target) return;
        gsap.fromTo(
          target,
          {
            y: 34 + (index % 2) * 12,
            rotateX: index % 2 ? -2.2 : 2.2,
            transformPerspective: 1200,
          },
          {
            y: -34 - (index % 2) * 12,
            rotateX: index % 2 ? 2.2 : -2.2,
            ease: "none",
            scrollTrigger: {
              trigger: target,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.15,
            },
          },
        );
      });
    });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeaveWindow);
      scrollDepth.kill();
      mm.revert();
      root.classList.remove("cinematic-motion");
      root.style.setProperty("--depth-x", "0");
      root.style.setProperty("--depth-y", "0");
      root.style.setProperty("--depth-scroll", "0");
    };
  }, [motion]);

  return (
    <div className="cinematic-depth" aria-hidden="true">
      <div className="depth-camera">
        <div className="depth-plane depth-plane-back" />
        <div className="depth-plane depth-plane-mid" />
        <div className="depth-plane depth-plane-front" />
        <div className="depth-beam depth-beam-one" />
        <div className="depth-beam depth-beam-two" />
        <div className="depth-particles">
          {Array.from({ length: 12 }, (_, index) => (
            <i key={index} style={{ "--particle": index } as React.CSSProperties} />
          ))}
        </div>
      </div>
    </div>
  );
}
