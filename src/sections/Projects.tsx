import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ExternalLink, Lock, X } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { defaultProjects, loadProjects, normalizeUrl, type Project } from "@/lib/projectsStore";

const baseFilters = ["All", "Design", "Development", "App", "Editing"];


export function Projects({ motionEnabled }: { motionEnabled: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const pin = useRef<ScrollTrigger | null>(null);
  const [projects, setProjects] = useState<Project[]>(() =>
    defaultProjects.filter((p) => p.visible).sort((a, b) => a.order - b.order),
  );
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState<Project | null>(null);
  const [activeImg, setActiveImg] = useState<string>("");

  useEffect(() => {
    const update = () =>
      setProjects(
        loadProjects()
          .filter((p) => p.visible)
          .sort((a, b) => a.order - b.order),
      );
    update();
    addEventListener("portfolio-projects-updated", update);
    addEventListener("storage", update);
    return () => {
      removeEventListener("portfolio-projects-updated", update);
      removeEventListener("storage", update);
    };
  }, []);

  useEffect(() => {
    const close = (e: KeyboardEvent) => e.key === "Escape" && setSelected(null);
    addEventListener("keydown", close);
    return () => removeEventListener("keydown", close);
  }, []);

  const openProject = (p: Project) => {
    setSelected(p);
    setActiveImg(p.thumbnail || p.images?.[0] || "");
  };

  const filters = useMemo(() => {
    const extra = projects.map((p) => p.category).filter((c) => c && !baseFilters.includes(c));
    return [...baseFilters, ...Array.from(new Set(extra))];
  }, [projects]);

  const visible = useMemo(
    () => projects.filter((p) => filter === "All" || p.category === filter),
    [projects, filter],
  );

  useEffect(() => {
    const frame = stage.current;
    const windowEl = viewport.current;
    const strip = rail.current;
    if (!frame || !windowEl || !strip || !motionEnabled) return;
    const media = gsap.matchMedia();
    media.add("(min-height: 540px) and (prefers-reduced-motion: no-preference)", () => {
      const distance = () => Math.max(0, strip.scrollWidth - windowEl.clientWidth);
      if (distance() < 1) return;
      windowEl.scrollLeft = 0;
      frame.dataset.pinned = "true";
      const cards = Array.from(strip.querySelectorAll<HTMLElement>(".work-frame"));
      const paintFoil = (progress: number) => {
        const left = distance() * progress;
        const width = windowEl.clientWidth;
        for (const card of cards) {
          const center = card.offsetLeft + card.offsetWidth / 2;
          const position = (center - left) / width;
          card.style.setProperty("--foil-position", (115 - 130 * position) + "%");
        }
      };
      paintFoil(0);
      const tween = gsap.to(strip, {
        x: () => -distance(), ease: "none",
        scrollTrigger: {
          trigger: frame, pin: true, start: "top top",
          end: () => "+=" + Math.max(1, distance()), scrub: true,
          invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: (trigger) => paintFoil(trigger.progress),
        },
      });
      pin.current = tween.scrollTrigger ?? null;
      return () => {
        delete frame.dataset.pinned;
        pin.current = null;
      };
    });
    ScrollTrigger.refresh();
    return () => media.revert();
  }, [visible, motionEnabled]);

  const selectedImages = useMemo(() => {
    if (!selected) return [];
    const list = [
      ...(selected.thumbnail ? [selected.thumbnail] : []),
      ...(selected.images ?? []),
    ].filter(Boolean);
    return Array.from(new Set(list));
  }, [selected]);

  return (
    <section id="project" className="section projects">
      <div className="work-stage" ref={stage}>
        <header className="work-header">
          <div>
            <span className="section-kicker">Portfolio</span>
            <h2>Selected Work <small>({String(projects.length).padStart(2, "0")})</small></h2>
          </div>
          <div className="filters" aria-label="Project categories">
            {filters.map((f) => (
              <Button key={f} variant={filter === f ? "primary" : "glass"}
                aria-pressed={filter === f}
                onClick={() => {
                  if (filter === f) return;
                  if (pin.current?.isActive) window.scrollTo({ top: pin.current.start, behavior: "instant" });
                  setFilter(f);
                }}>{f}</Button>
            ))}
          </div>
        </header>
        <div className="work-window" ref={viewport}>
          <div className="work-rail" ref={rail}>
            {visible.map((p, i) => (
              <article className="work-frame" key={p.id}>
                <button className="work-open" onClick={() => openProject(p)}
                  onFocus={(event) => {
                    if (!event.currentTarget.matches(":focus-visible") || !pin.current || !viewport.current) return;
                    viewport.current.scrollLeft = 0;
                    const offset = event.currentTarget.parentElement?.offsetLeft ?? 0;
                    window.scrollTo({ top: Math.min(pin.current.end, pin.current.start + offset), behavior: "instant" });
                  }}
                  aria-label={`View ${p.title}`}>
                  <div className="work-mount"
                    onPointerMove={(event) => {
                      if (!motionEnabled || event.pointerType !== "mouse") return;
                      const card = event.currentTarget;
                      const rect = card.parentElement!.getBoundingClientRect();
                      const x = (event.clientX - rect.left) / rect.width - 0.5;
                      const y = (event.clientY - rect.top) / rect.height - 0.5;
                      card.style.setProperty("--tilt-y", x * 9 + "deg");
                      card.style.setProperty("--tilt-x", y * -7 + "deg");
                      card.style.setProperty("--pointer-foil", (50 + x * 100) + "%");
                    }}
                    onPointerLeave={(event) => {
                      for (const key of ["--tilt-x", "--tilt-y", "--pointer-foil"]) event.currentTarget.style.removeProperty(key);
                    }}>
                    <div className="work-meta"><span>{String(i + 1).padStart(2, "0")} / {String(visible.length).padStart(2, "0")}</span><span>{p.category}</span></div>
                    <div className="work-image">
                      {p.thumbnail || p.images?.[0] ? <img src={p.thumbnail || p.images?.[0]} alt="" /> : <span>{p.title}</span>}
                    </div>
                  </div>
                  <div className="work-caption"><h3>{p.title}</h3><ArrowRight size={18} /></div>
                  <div className="work-tags">{p.tags.join(" · ")}</div>
                </button>
              </article>
            ))}
          </div>
          {!visible.length && <p>No projects in this category.</p>}
        </div>
        <div className="work-end"><Link to="/admin" className="admin-quick-link"><Lock size={12} /> Manage Projects</Link></div>
      </div>
      <AnimatePresence>
        {selected && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
          >
            <motion.article
              layoutId={selected.id}
              className="glass project-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <Button variant="icon" onClick={() => setSelected(null)} aria-label="Close">
                <X />
              </Button>
              <span>{selected.category}</span>
              <h3>{selected.title}</h3>

              {selectedImages.length > 0 && (
                <div className="project-modal-media">
                  <div className="project-modal-main-img">
                    <img src={activeImg || selectedImages[0]} alt={selected.title} />
                  </div>
                  {selectedImages.length > 1 && (
                    <div className="project-modal-thumbs">
                      {selectedImages.map((imgUrl, idx) => (
                        <button
                          type="button"
                          key={idx}
                          className={`project-modal-thumb ${
                            (activeImg || selectedImages[0]) === imgUrl ? "is-active" : ""
                          }`}
                          onClick={() => setActiveImg(imgUrl)}
                        >
                          <img src={imgUrl} alt={`${selected.title} ${idx + 1}`} />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <p>{selected.longDescription || selected.description}</p>
              <div className="tags">
                {selected.tags.map((t) => (
                  <small key={t}>{t}</small>
                ))}
              </div>

              <div className="project-modal-links">
                {normalizeUrl(selected.link) !== "#" && (
                  <a
                    className="button button-primary"
                    href={normalizeUrl(selected.link)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {selected.linkLabel || "View Project"} <ArrowRight size={17} />
                  </a>
                )}
                {(selected.extraLinks ?? [])
                  .filter((l) => l.url && normalizeUrl(l.url) !== "#")
                  .map((l, idx) => (
                    <a
                      key={idx}
                      className="button button-glass"
                      href={normalizeUrl(l.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {l.label || "Open Link"} <ExternalLink size={15} />
                    </a>
                  ))}
              </div>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
