import { useEffect } from "react";
import gsap from "gsap";

export function SignatureMotion({ motion }: { motion: boolean }) {
  useEffect(() => {
    if (!motion) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const root = document.documentElement;
      const headings = document.querySelectorAll<HTMLElement>(
        ".about h2, .projects h2, .contact h2",
      );
      const sections = document.querySelectorAll<HTMLElement>("main > section");
      const revealed = new WeakSet<Element>();
      const context = gsap.context(() => {
        const playHeroDraw = () => {
          const heroPath = document.querySelector<SVGPathElement>(".hero-draw-path");
          const heroNodes = document.querySelectorAll<SVGCircleElement>(".hero-draw-node");
          const heroPen = document.querySelector<SVGGElement>(".hero-draw-pen");
          if (heroPath) {
            gsap.killTweensOf(heroPath);
            gsap.fromTo(
              heroPath,
              { strokeDashoffset: 1, opacity: 0 },
              {
                strokeDashoffset: 0,
                opacity: 1,
                duration: 1.35,
                delay: 0.12,
                ease: "power3.inOut",
              },
            );
          }
          if (heroNodes.length > 0) {
            gsap.killTweensOf(heroNodes);
            gsap.fromTo(
              heroNodes,
              { scale: 0, opacity: 0, transformOrigin: "50% 50%" },
              {
                scale: 1,
                opacity: 1,
                duration: 0.6,
                stagger: 0.18,
                delay: 0.45,
                ease: "elastic.out(1.2, 0.5)",
              },
            );
          }
          if (heroPen) {
            gsap.killTweensOf(heroPen);
            gsap.fromTo(
              heroPen,
              { scale: 0, rotation: -35, opacity: 0, transformOrigin: "50% 50%" },
              {
                scale: 1,
                rotation: 0,
                opacity: 1,
                duration: 0.7,
                delay: 1.05,
                ease: "back.out(2.4)",
              },
            );
          }
        };

        if (document.documentElement.getAttribute("data-intro") === "done") {
          playHeroDraw();
        }
        window.addEventListener("portfolio-replay-intro", playHeroDraw);

        // Playful, joyful spring reveals when sections enter the viewport
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              const section = entry.target as HTMLElement;
              section.toggleAttribute("data-signal-active", entry.isIntersecting);
              if (!entry.isIntersecting || section.id === "home") return;

              section
                .querySelectorAll<HTMLElement>("h2:not(.sr-only)")
                .forEach((heading, index) => {
                  if (revealed.has(heading)) return;
                  revealed.add(heading);
                  context.add(() =>
                    gsap.fromTo(
                      heading,
                      {
                        opacity: 0.15,
                        y: 26,
                        rotation: index % 2 === 0 ? -2.5 : 2.5,
                        scale: 0.94,
                        clipPath: "inset(0 0 100% 0)",
                      },
                      {
                        opacity: 1,
                        y: 0,
                        rotation: 0,
                        scale: 1,
                        clipPath: "inset(0 0 0% 0)",
                        duration: 0.9,
                        delay: index * 0.12,
                        ease: "back.out(2.1)",
                        clearProps: "opacity,transform,rotate,scale,clipPath",
                      },
                    ),
                  );
                });

              section
                .querySelectorAll<HTMLElement>(
                  ".section-kicker, .projects-head > div > span, .contact-intro > span, .filters .button, .socials .button-icon, .contact-topic-chip",
                )
                .forEach((el, idx) => {
                  if (revealed.has(el)) return;
                  revealed.add(el);
                  context.add(() =>
                    gsap.fromTo(
                      el,
                      { opacity: 0, y: 16, scale: 0.86, rotation: -3 },
                      {
                        opacity: 1,
                        y: 0,
                        scale: 1,
                        rotation: 0,
                        duration: 0.65,
                        delay: 0.08 + idx * 0.055,
                        ease: "back.out(2.2)",
                        clearProps: "opacity,transform,rotate,scale",
                      },
                    ),
                  );
                });
            });
          },
          { threshold: 0.12 },
        );
        sections.forEach((section) => observer.observe(section));
        return () => {
          observer.disconnect();
          window.removeEventListener("portfolio-replay-intro", playHeroDraw);
        };
      });

      // This observer only controls loops; heading tweens are reverted separately.
      const activity = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const el = entry.target as HTMLElement;
          el.toggleAttribute("data-signal-visible", entry.isIntersecting);
        });
      });
      const character = document.querySelector<HTMLElement>(".tv-character");
      if (character) activity.observe(character);

      const buttons = document.querySelectorAll<HTMLElement>(
        ".button-primary, .button-glass:not(.motion-toggle), .button-icon:not(.is-disabled), .showcase, .contact-topic-chip, .admin-quick-link",
      );
      const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
      const setBubbleOrigin = (button: HTMLElement, event: PointerEvent) => {
        const bounds = button.getBoundingClientRect();
        const bx = ((event.clientX - bounds.left) / Math.max(1, bounds.width)) * 100;
        const by = ((event.clientY - bounds.top) / Math.max(1, bounds.height)) * 100;
        button.style.setProperty("--bubble-x", `${bx.toFixed(1)}%`);
        button.style.setProperty("--bubble-y", `${by.toFixed(1)}%`);
      };
      const enter = (event: PointerEvent) => {
        if (!finePointer.matches || event.pointerType !== "mouse") return;
        const button = event.currentTarget as HTMLElement;
        setBubbleOrigin(button, event);
      };
      const move = (event: PointerEvent) => {
        if (!finePointer.matches || event.pointerType !== "mouse") return;
        const button = event.currentTarget as HTMLElement;
        const bounds = button.getBoundingClientRect();
        setBubbleOrigin(button, event);
        const isShowcase = button.classList.contains("showcase");
        const maxX = isShowcase ? 10 : 7;
        const maxY = isShowcase ? 8 : 5;
        button.style.setProperty(
          "--magnet-x",
          `${Math.max(-maxX, Math.min(maxX, (event.clientX - bounds.left - bounds.width / 2) * 0.14))}px`,
        );
        button.style.setProperty(
          "--magnet-y",
          `${Math.max(-maxY, Math.min(maxY, (event.clientY - bounds.top - bounds.height / 2) * 0.18))}px`,
        );
      };
      const reset = (event: PointerEvent) => {
        const button = event.currentTarget as HTMLElement;
        setBubbleOrigin(button, event);
        button.style.removeProperty("--magnet-x");
        button.style.removeProperty("--magnet-y");
      };
      buttons.forEach((button) => {
        button.addEventListener("pointerenter", enter);
        button.addEventListener("pointermove", move);
        button.addEventListener("pointerleave", reset);
      });
      const visibility = () => root.classList.toggle("signature-motion", !document.hidden);
      visibility();
      document.addEventListener("visibilitychange", visibility);
      return () => {
        context.revert();
        activity.disconnect();
        document.removeEventListener("visibilitychange", visibility);
        root.classList.remove("signature-motion");
        sections.forEach((section) => section.removeAttribute("data-signal-active"));
        character?.removeAttribute("data-signal-visible");
        headings.forEach((heading) => gsap.killTweensOf(heading));
        buttons.forEach((button) => {
          button.removeEventListener("pointerenter", enter);
          button.removeEventListener("pointermove", move);
          button.removeEventListener("pointerleave", reset);
          button.style.removeProperty("--magnet-x");
          button.style.removeProperty("--magnet-y");
          button.style.removeProperty("--bubble-x");
          button.style.removeProperty("--bubble-y");
        });
      };
    });
    return () => mm.revert();
  }, [motion]);
  return null;
}
