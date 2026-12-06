import { ArrowRight, Menu, X } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { SITE } from "@/config/site";
import { Button } from "@/components/ui/button";

export function Navbar({ navigate }: { navigate: (id: string) => void }) {
  const [active, setActive] = useState("home");
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const sections = SITE.nav
      .map((n) => document.getElementById(n.id))
      .filter(Boolean) as HTMLElement[];
    const observer = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { threshold: 0.42 },
    );
    sections.forEach((s) => observer.observe(s));
    const scroll = () =>
      setProgress((scrollY / (document.documentElement.scrollHeight - innerHeight)) * 100);
    addEventListener("scroll", scroll, { passive: true });
    return () => {
      observer.disconnect();
      removeEventListener("scroll", scroll);
    };
  }, []);
  const go = (id: string) => {
    navigate(id);
    setOpen(false);
  };
  return (
    <header className="nav-wrap">
      <nav className="nav-pill" aria-label="Main navigation">
        {SITE.nav.map((item) => (
          <button
            className={`nav-link ${active === item.id ? "is-active" : ""}`}
            key={item.id}
            onClick={() => go(item.id)}
          >
            <span className="menu-roll">
              <span className="menu-roll-stack">
                <span className="menu-roll-line">{item.label}</span>
                <span className="menu-roll-line" aria-hidden="true">
                  {item.label}
                </span>
              </span>
            </span>
            {active === item.id && <motion.span layoutId="nav-active" className="nav-active" />}
          </button>
        ))}
        <Button variant="icon" onClick={() => go("contact")} aria-label="Go to contact">
          <ArrowRight size={17} />
        </Button>
        <span className="nav-progress" style={{ width: `${progress}%` }} />
      </nav>
      <Button
        variant="icon"
        className="mobile-menu-button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Toggle menu"
        aria-expanded={open}
      >
        {open ? <X /> : <Menu />}
      </Button>
      {open && (
        <motion.div
          className="mobile-menu"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="mobile-menu-kicker">NAVIGATION</span>
          {SITE.nav.map((item, i) => (
            <motion.button
              key={item.id}
              className={active === item.id ? "is-active" : ""}
              initial={{ y: 18, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => go(item.id)}
            >
              {item.label}
            </motion.button>
          ))}
        </motion.div>
      )}
    </header>
  );
}
