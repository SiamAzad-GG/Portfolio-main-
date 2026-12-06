import { useEffect } from "react";

const boxes = ".glass, .showcase, .status-pill, .nav-pill, .button:not(.is-disabled), .tags small";
const entrances =
  ".education-card, .about-card, .skill-card, .project-card, .showcase, .contact-card, .project-modal";

/** Independent translate/scale animation preserves scroll and layout transforms. */
export function BoxBounce({ motion }: { motion: boolean }) {
  useEffect(() => {
    if (!motion || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const animations = new Map<HTMLElement, Animation>();
    const seen = new WeakSet<Element>();
    const bounce = (element: HTMLElement, press = false) => {
      if (element.matches(":disabled, .is-disabled") || element.closest(".is-disabled")) return;
      animations.get(element)?.cancel();
      const small = element.matches(".button, .tags small, .status-pill, .contact-topic-chip");
      const lift = small ? "-3px" : "-5px";
      const animation = element.animate(
        [
          { translate: "0 0", scale: "1 1", offset: 0 },
          {
            translate: press ? "0 2px" : `0 ${lift}`,
            scale: press ? "0.985 0.985" : "1.016 1.016",
            offset: 0.35,
          },
          { translate: "0 -1px", scale: "1.004 1.004", offset: 0.72 },
          { translate: "0 0", scale: "1 1", offset: 1 },
        ],
        { duration: press ? 380 : 540, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
      );
      animations.set(element, animation);
      animation.onfinish = () => {
        if (animations.get(element) === animation) animations.delete(element);
      };
    };
    const closest = (target: EventTarget | null) =>
      target instanceof Element ? target.closest<HTMLElement>(boxes) : null;
    const hover = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const element = closest(event.target);
      if (
        !element ||
        (event.relatedTarget instanceof Node && element.contains(event.relatedTarget))
      )
        return;
      bounce(element);
    };
    const press = (event: PointerEvent) => {
      const element = closest(event.target);
      if (
        element &&
        !(event.target instanceof Element && event.target.closest("input, textarea, select"))
      )
        bounce(element, true);
    };
    const focus = (event: FocusEvent) => {
      const element = closest(event.target);
      if (element?.matches(":focus-visible")) bounce(element);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || !(entry.target instanceof HTMLElement)) return;
          bounce(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.25 },
    );
    const discover = () =>
      document.querySelectorAll(entrances).forEach((element) => {
        if (seen.has(element)) return;
        seen.add(element);
        observer.observe(element);
      });
    discover();
    const updates = new MutationObserver(discover);
    updates.observe(document.body, { childList: true, subtree: true });
    document.addEventListener("pointerover", hover);
    document.addEventListener("pointerdown", press);
    document.addEventListener("focusin", focus);
    return () => {
      observer.disconnect();
      updates.disconnect();
      document.removeEventListener("pointerover", hover);
      document.removeEventListener("pointerdown", press);
      document.removeEventListener("focusin", focus);
      animations.forEach((animation) => animation.cancel());
    };
  }, [motion]);
  return null;
}
