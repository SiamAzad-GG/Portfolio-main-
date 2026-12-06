import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SKILLS } from "@/config/skills";
import pythonAsset from "@/assets/python-cropped.png.asset.json";
import psAsset from "@/assets/photoshop-cropped.png.asset.json";
import aeAsset from "@/assets/after-effects-cropped.png.asset.json";
import n8nAsset from "@/assets/n8n-cropped.png.asset.json";
import illustratorAsset from "@/assets/illustrator.png.asset.json";
import claudeAsset from "@/assets/claude-cropped.png.asset.json";
import javaAsset from "@/assets/java.png.asset.json";
import premiereAsset from "@/assets/premiere-pro.png.asset.json";

// Design canvas: 1672 x 941 (matches /public/debug/skill-reference.png)
const W = 1672;
const H = 941;

type Logo = {
  id: string;
  name: string;
  url?: string;
  w: number;
  h: number;
  file: string;
  cropBottom?: boolean;
  framedAi?: boolean;
  scale?: number;
};
type SkillId = (typeof SKILLS)[number]["id"];

const L = {
  ps: { id: "ps", name: "Photoshop", url: psAsset.url, w: 58, h: 63, file: "photoshop.png" },
  ai: {
    id: "ai",
    name: "Illustrator",
    url: illustratorAsset.url,
    w: 56,
    h: 56,
    file: "illustrator.png",
    framedAi: true,
  },
  n8n: { id: "n8n", name: "n8n", url: n8nAsset.url, w: 106, h: 33, file: "n8n.png" },
  star: { id: "claude", name: "Claude", url: claudeAsset.url, w: 48, h: 50, file: "claude.png" },
  java: {
    id: "java",
    name: "Java",
    url: javaAsset.url,
    w: 52,
    h: 56,
    file: "java.png",
    cropBottom: true,
  },
  py: { id: "py", name: "Python", url: pythonAsset.url, w: 54, h: 57, file: "python.png" },
  ae: {
    id: "ae",
    name: "After Effects",
    url: aeAsset.url,
    w: 56,
    h: 56,
    file: "after-effects.png",
  },
  pr: {
    id: "pr",
    name: "Premiere Pro",
    url: premiereAsset.url,
    w: 52,
    h: 52,
    file: "premiere-pro.png",
    scale: 1.08,
  },
} satisfies Record<string, Logo>;

const cardLogos: Record<SkillId, Logo[]> = {
  visual: [L.ps, L.ai],
  ai: [L.n8n, L.star],
  programming: [L.java, L.py],
  motion: [L.ae, L.pr],
};

// Card boxes in design px (left, top, width, height, 3D perspective rotation)
const cardBox: Record<
  SkillId,
  { x: number; y: number; w: number; h: number; rz: number; ry: number }
> = {
  visual: { x: 132, y: 204, w: 254, h: 186, rz: -8.5, ry: 16 },
  ai: { x: 479, y: 62, w: 292, h: 158, rz: 0, ry: 0 },
  programming: { x: 915, y: 53, w: 292, h: 158, rz: 0, ry: 0 },
  motion: { x: 1300, y: 204, w: 254, h: 186, rz: 8.5, ry: -16 },
};

// Orbit logos (center x, y, width, height, rotation, linked skill)
const orbiters: Array<{
  logo: Logo;
  skill: SkillId;
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
  d: number;
  depth: number;
}> = [
  { logo: L.py, skill: "programming", x: 705, y: 295, w: 96, h: 101, r: 0, d: 5, depth: 1.2 },
  { logo: L.ae, skill: "motion", x: 1149, y: 328, w: 84, h: 84, r: 0, d: 6, depth: 0.9 },
  { logo: L.n8n, skill: "ai", x: 481, y: 481, w: 152, h: 47, r: -26, d: 4.5, depth: 1.35 },
  { logo: L.java, skill: "programming", x: 1070, y: 690, w: 66, h: 72, r: 0, d: 5.5, depth: 1.05 },
];

function LogoImg({
  logo,
  w,
  h,
  className,
  style,
}: {
  logo: Logo;
  w: number;
  h: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  if (!logo.url) {
    return (
      <span
        className={`logo-missing ${className ?? ""}`}
        style={{ width: w, height: h, ...style }}
        title={`MISSING: ${logo.file}`}
      >
        MISSING: {logo.file}
      </span>
    );
  }

  if (logo.cropBottom) {
    // Crop out the bottom "Java" text in java.png so only the 3D cup + steam renders, matching skill-reference.png
    const fullHeight = Math.round(h / 0.765);
    return (
      <span
        className={`logo-crop-wrap ${className ?? ""}`}
        style={{ width: w, height: h, ...style }}
      >
        <img
          src={logo.url}
          alt={logo.name}
          style={{
            width: w,
            height: fullHeight,
            objectFit: "contain",
            objectPosition: "top center",
          }}
        />
      </span>
    );
  }

  if (logo.framedAi) {
    return (
      <span
        className={`logo-ai-frame ${className ?? ""}`}
        style={{ width: w, height: h, ...style }}
      >
        <img
          src={logo.url}
          alt={logo.name}
          style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.34)" }}
        />
      </span>
    );
  }

  return (
    <img
      className={className}
      src={logo.url}
      alt={logo.name}
      style={{
        width: w,
        height: h,
        objectFit: "contain",
        ...(logo.scale ? { transform: `scale(${logo.scale})` } : {}),
        ...style,
      }}
    />
  );
}

function Card({
  id,
  title,
  detail,
  open,
  highlighted,
  toggle,
  onHover,
  stage,
}: {
  id: SkillId;
  title: string;
  detail: string;
  open: boolean;
  highlighted: boolean;
  toggle: () => void;
  onHover: (id: SkillId | null) => void;
  stage: boolean;
}) {
  const b = cardBox[id];
  const stageStyle: React.CSSProperties = {
    left: b.x,
    top: b.y,
    width: b.w,
    minHeight: b.h,
    "--base-rz": `${b.rz}deg`,
    "--base-ry": `${b.ry}deg`,
  } as React.CSSProperties;

  return (
    <button
      type="button"
      className={`skill-card glass depth-surface skill-${id} ${open ? "is-open" : ""} ${highlighted ? "is-linked" : ""}`}
      style={stage ? stageStyle : undefined}
      onClick={toggle}
      onPointerEnter={() => onHover(id)}
      onPointerLeave={() => onHover(null)}
      onFocus={() => onHover(id)}
      onBlur={() => onHover(null)}
      aria-expanded={open}
    >
      <strong>{title}</strong>
      <div className="skill-logos">
        {(cardLogos[id] ?? []).map((logo) => (
          <LogoImg key={logo.file} logo={logo} w={logo.w} h={logo.h} />
        ))}
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.p
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: "auto", marginTop: 12 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          >
            {detail}
          </motion.p>
        )}
      </AnimatePresence>
    </button>
  );
}

export function Skill() {
  const [open, setOpen] = useState<SkillId | null>(null);
  const [hovered, setHovered] = useState<SkillId | null>(null);
  const [k, setK] = useState(1);
  const [mobile, setMobile] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  const activeSkill = hovered ?? open;

  useEffect(() => {
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    addEventListener("keydown", close);
    return () => removeEventListener("keydown", close);
  }, []);

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const updateSize = () => {
      setMobile(window.innerWidth < 768);
      setK(Math.min(el.clientWidth / W, el.clientHeight / H));
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const handleStagePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const sec = sectionRef.current;
    if (!sec) return;
    const rect = sec.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const py = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    sec.style.setProperty("--skill-px", px.toFixed(3));
    sec.style.setProperty("--skill-py", py.toFixed(3));
  };

  const handleStagePointerLeave = () => {
    const sec = sectionRef.current;
    if (!sec) return;
    sec.style.setProperty("--skill-px", "0");
    sec.style.setProperty("--skill-py", "0");
  };

  const cards = SKILLS.map((s) => (
    <Card
      key={s.id}
      id={s.id}
      title={s.title}
      detail={s.detail}
      open={open === s.id}
      highlighted={activeSkill === s.id}
      stage={!mobile}
      toggle={() => setOpen(open === s.id ? null : s.id)}
      onHover={setHovered}
    />
  ));

  return (
    <section
      id="skill"
      ref={sectionRef}
      className="skill"
      data-active-skill={activeSkill ?? undefined}
      onPointerMove={handleStagePointerMove}
      onPointerLeave={handleStagePointerLeave}
    >
      <h2 className="sr-only">Skills</h2>
      {mobile && (
        <div className="skill-mobile-head">
          <span className="section-kicker">MY TOOLKIT</span>
          <h2>
            SKILLS <em>&amp; TOOLS</em>
          </h2>
          <p>Tap any skill card or icon below to inspect details.</p>
        </div>
      )}
      {mobile && <div className="skill-grid">{cards}</div>}
      <div className="skill-stage-wrap" ref={wrap}>
        <div
          className="skill-stage"
          style={{ width: W, height: H, transform: `translate(-50%,-50%) scale(${k})` }}
        >
          <svg className="skill-rings" viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden>
            <defs>
              <filter id="ringGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="nodeGlow" x="-150%" y="-150%" width="400%" height="400%">
                <feGaussianBlur stdDeviation="6" result="blur1" />
                <feGaussianBlur stdDeviation="2" result="blur2" />
                <feMerge>
                  <feMergeNode in="blur1" />
                  <feMergeNode in="blur2" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <linearGradient id="ringStrokeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="oklch(0.78 0.16 240 / 0.85)" />
                <stop offset="50%" stopColor="oklch(0.68 0.18 252 / 0.65)" />
                <stop offset="100%" stopColor="oklch(0.82 0.15 225 / 0.85)" />
              </linearGradient>
            </defs>
            <g
              className="skill-rings-base"
              fill="none"
              stroke="url(#ringStrokeGrad)"
              strokeWidth="2"
              filter="url(#ringGlow)"
            >
              <circle cx="832" cy="553" r="288" />
              <ellipse cx="822" cy="536" rx="452" ry="108" transform="rotate(20.5 822 536)" />
              <ellipse cx="806" cy="472" rx="442" ry="90" transform="rotate(-27.5 806 472)" />
              <ellipse
                cx="145"
                cy="895"
                rx="535"
                ry="165"
                transform="rotate(21 145 895)"
                opacity="0.72"
              />
              <circle cx="1675" cy="535" r="208" opacity="0.68" />
            </g>
            <g
              className="skill-rings-subtle"
              fill="none"
              stroke="url(#ringStrokeGrad)"
              strokeWidth="1.25"
              opacity="0.38"
            >
              <ellipse cx="110" cy="935" rx="445" ry="135" transform="rotate(21 110 935)" />
              <line x1="1450" y1="146" x2="1650" y2="0" />
              <line x1="1548" y1="278" x2="1672" y2="184" />
            </g>
            <g
              className="skill-signal-tracers"
              fill="none"
              strokeWidth="4"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="832" cy="553" r="288" pathLength="100" />
              <ellipse
                cx="822"
                cy="536"
                rx="452"
                ry="108"
                transform="rotate(20.5 822 536)"
                pathLength="100"
              />
              <ellipse
                cx="806"
                cy="472"
                rx="442"
                ry="90"
                transform="rotate(-27.5 806 472)"
                pathLength="100"
              />
              <ellipse
                cx="145"
                cy="895"
                rx="535"
                ry="165"
                transform="rotate(21 145 895)"
                pathLength="100"
              />
              <circle cx="1675" cy="535" r="208" pathLength="100" />
            </g>
            <g className="skill-orbit-nodes" filter="url(#nodeGlow)">
              <circle cx="426" cy="833" r="5" fill="oklch(0.84 0.16 225)" />
              <circle cx="1582" cy="350" r="5.5" fill="oklch(0.84 0.16 225)" />
            </g>
            <g className="skill-dot-grid" fill="oklch(0.68 0.18 245 / 0.45)">
              {Array.from({ length: 3 }, (_, row) =>
                Array.from({ length: 7 }, (_, col) => (
                  <circle key={`${row}-${col}`} cx={40 + col * 28} cy={556 + row * 28} r="2.4" />
                )),
              )}
            </g>
          </svg>

          <button
            type="button"
            className={`skill-nucleus-btn ${activeSkill === "visual" ? "is-energized" : ""}`}
            style={{ left: 741 - 34, top: 583 - 37, width: 68, height: 74 }}
            onClick={() => setOpen(open === "visual" ? null : "visual")}
            onPointerEnter={() => setHovered("visual")}
            onPointerLeave={() => setHovered(null)}
            aria-label="Inspect Visual Builder skill"
          >
            <LogoImg logo={L.ps} w={68} h={74} className="skill-nucleus" />
          </button>

          {orbiters.map((o) => (
            <button
              type="button"
              key={o.logo.file}
              className={`skill-orbiter ${activeSkill === o.skill ? "is-energized" : ""}`}
              style={
                {
                  left: o.x - o.w / 2,
                  top: o.y - o.h / 2,
                  width: o.w,
                  height: o.h,
                  "--orbiter-rot": `${o.r}deg`,
                  "--orbiter-depth": o.depth,
                  animationDuration: `${o.d}s`,
                } as React.CSSProperties
              }
              onClick={() => setOpen(open === o.skill ? null : o.skill)}
              onPointerEnter={() => setHovered(o.skill)}
              onPointerLeave={() => setHovered(null)}
              aria-label={`Inspect ${o.logo.name} skill`}
            >
              <LogoImg logo={o.logo} w={o.w} h={o.h} />
            </button>
          ))}
          {!mobile && cards}
        </div>
      </div>
    </section>
  );
}
