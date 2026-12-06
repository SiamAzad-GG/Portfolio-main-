import { RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

type IntroPhase = "idle" | "counting" | "lifting" | "done";

const CURTAIN_EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];

// Accelerates smoothly through the middle and eases softly into 100
function easeCounterProgress(t: number): number {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

export function WelcomeIntro({ motionEnabled }: { motionEnabled: boolean }) {
  const [phase, setPhase] = useState<IntroPhase>("counting");
  const [count, setCount] = useState(0);
  const [runId, setRunId] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const timersRef = useRef<number[]>([]);
  const rafRef = useRef<number>(0);

  const clearScheduled = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    clearScheduled();

    if (reducedMotion || !motionEnabled) {
      root.setAttribute("data-intro", "done");
      setPhase("done");
      setCount(100);
      return;
    }

    root.setAttribute("data-intro", "loading");
    setPhase("counting");
    setCount(0);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const introDuration = 1600; // 0.0s - 1.6s: Smooth extended Intro Beat
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const linear = Math.min(1, elapsed / introDuration);
      const eased = easeCounterProgress(linear);
      setCount(Math.min(100, Math.round(eased * 100)));

      if (linear < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setCount(100);
      }
    };

    rafRef.current = requestAnimationFrame(tick);

    // 1.8s: Brief poise at 100%, then Curtain Lift begins (1.8s - 2.42s)
    const liftTimer = window.setTimeout(() => {
      setPhase("lifting");
      document.body.style.overflow = prevOverflow;
    }, 1800);

    // 2.02s: Overlapping Hero Reveal begins as curtain sweeps upward
    const revealTimer = window.setTimeout(() => {
      root.setAttribute("data-intro", "revealing");
      window.dispatchEvent(new CustomEvent("portfolio-replay-intro"));
    }, 2020);

    // 2.75s: Sequence settles completely
    const doneTimer = window.setTimeout(() => {
      root.setAttribute("data-intro", "done");
      setPhase("done");
    }, 2750);

    timersRef.current.push(liftTimer, revealTimer, doneTimer);

    return () => {
      clearScheduled();
      document.body.style.overflow = prevOverflow;
    };
  }, [runId, reducedMotion, motionEnabled, clearScheduled]);

  const handleReplay = () => {
    if (reducedMotion || !motionEnabled) return;
    if (window.scrollY > 4) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
    setRunId((id) => id + 1);
  };

  const formattedCount = String(count).padStart(2, "0");

  return (
    <>
      <AnimatePresence>
        {phase !== "done" && !reducedMotion && motionEnabled && (
          <motion.div
            key={runId}
            className="welcome-preloader"
            role="status"
            aria-live="polite"
            aria-label={`Loading portfolio ${count}%`}
            initial={{ y: "0%" }}
            animate={{ y: phase === "lifting" ? "-100%" : "0%" }}
            exit={{ y: "-100%" }}
            transition={{
              duration: 0.62,
              ease: CURTAIN_EASE,
            }}
          >
            <div className="welcome-preloader-inner">
              <div className="welcome-top-bar">
                <span className="welcome-mono">SIAM AZAD // PORTFOLIO</span>
                <span className="welcome-mono welcome-status">
                  <i aria-hidden="true" />
                  STUDIO EDITION
                </span>
              </div>

              <motion.div
                className="welcome-center"
                animate={{
                  opacity: phase === "lifting" ? 0 : 1,
                  y: phase === "lifting" ? 18 : 0,
                }}
                transition={{ duration: 0.32, ease: CURTAIN_EASE }}
              >
                <div className="welcome-monogram" aria-hidden="true">
                  <span>SA</span>
                </div>

                <div className="welcome-counter-wrap">
                  <span className="welcome-counter">{formattedCount}</span>
                  <span className="welcome-percent">%</span>
                </div>

                <div className="welcome-progress-track" aria-hidden="true">
                  <div
                    className="welcome-progress-fill"
                    style={{ transform: `scaleX(${count / 100})` }}
                  />
                </div>
              </motion.div>

              <div className="welcome-bottom-bar">
                <span className="welcome-mono">DESIGN · EDIT · CODE</span>
                <span className="welcome-mono">LOADING EXPERIENCE</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!reducedMotion && motionEnabled && (
        <Button
          variant="glass"
          className="replay-intro-btn"
          onClick={handleReplay}
          disabled={phase !== "done"}
          title="Replay welcome animation"
        >
          <RotateCcw size={14} />
          <span>Replay Intro</span>
        </Button>
      )}
    </>
  );
}
