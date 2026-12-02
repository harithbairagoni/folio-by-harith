import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import "./portfolio-intro.css";

export default function PortfolioIntro() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const [failed, setFailed] = useState(false);
  const [finale, setFinale] = useState(false);

  useEffect(() => {
    const track = section.current;
    const surface = canvas.current;
    if (!track || !surface || reduced || failed) return;
    let disposed = false;
    let frame = 0;
    let paint: ((time: number) => void) | null = null;
    let previous = -1;

    function draw() {
      frame = 0;
      if (!paint) return;
      const bounds = track!.getBoundingClientRect();
      const distance = bounds.height - track!.firstElementChild!.clientHeight;
      const progress = Math.min(1, Math.max(0, -bounds.top / Math.max(1, distance)));
      if (progress === previous) return;
      previous = progress;
      const time = progress * 10;
      paint(time);
      setFinale(time >= 6.8);
      track!.style.setProperty("--intro-progress", String(progress));
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    import("./intro-artwork.js").then(({ createIntroRenderer }) => {
      if (disposed) return;
      paint = createIntroRenderer(surface);
      if (!paint) return setFailed(true);
      draw();
    }).catch(() => { if (!disposed) setFailed(true); });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [reduced, failed]);

  if (reduced || failed) return null;
  return <section className="intro-track" aria-label="Career introduction" ref={section}>
    <div className="intro-stage" data-finale={finale}>
      <canvas ref={canvas} width="1280" height="720" aria-hidden="true" />
      <a className="intro-skip" href="#top">Skip to portfolio →</a>
      <span className="intro-scroll" aria-hidden="true">Scroll ↓</span>
      <div className="intro-meter" aria-hidden="true" />
    </div>
  </section>;
}
