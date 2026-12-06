import { useEffect, useRef, useState } from "react";

export function CursorGlow({ enabled }: { enabled: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string>("");

  useEffect(() => {
    if (!enabled || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    if (!el) return;

    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let cx = tx;
    let cy = ty;
    let raf = 0;

    const tick = () => {
      const dx = tx - cx;
      const dy = ty - cy;
      cx += dx * 0.22;
      cy += dy * 0.22;
      const speed = Math.min(Math.hypot(dx, dy) * 0.012, 0.28);
      const angle = Math.atan2(dy, dx) * (180 / Math.PI);
      el.style.setProperty(
        "transform",
        `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${label ? 0 : angle.toFixed(1)}deg) scale(${(1 + speed).toFixed(3)}, ${(1 - speed * 0.45).toFixed(3)})`,
      );
      raf = requestAnimationFrame(tick);
    };

    const move = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      const target = e.target instanceof Element ? e.target : null;
      if (!target) {
        setLabel("");
        return;
      }
      if (target.closest(".project-card, .showcase")) {
        setLabel("VIEW ↗");
      } else if (target.closest(".skill-card, .skill-orbiter, .skill-nucleus-btn")) {
        setLabel("EXPLORE ✦");
      } else if (target.closest(".contact-card .button-primary")) {
        setLabel("CHAT 💬");
      } else {
        setLabel("");
      }
    };

    addEventListener("mousemove", move, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      removeEventListener("mousemove", move);
      cancelAnimationFrame(raf);
    };
  }, [enabled, label]);

  return enabled ? (
    <div ref={ref} className={`cursor-glow ${label ? "has-label" : ""}`} aria-hidden="true">
      {label && <span>{label}</span>}
    </div>
  ) : null;
}
