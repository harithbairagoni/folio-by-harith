import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import { createContext } from "react";
export const IntroNameReveal = createContext(true);
import "./portfolio-intro.css";

const seen = "portfolio-scroll-intro-v2";
function eligible() {
  try { return location.pathname === "/" && !location.hash && !sessionStorage.getItem(seen); }
  catch { return false; }
}
function ramp(value: number, from: number, to: number) {
  const x = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return x * x * (3 - 2 * x);
}

export default function PortfolioIntro({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(eligible);
  const reduced = useReducedMotion();
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);
  const [interactive, setInteractive] = useState(false);
  const active = enabled && !reduced;

  useLayoutEffect(() => {
    if (!active) return;
    try { sessionStorage.setItem(seen, "1"); } catch { /* available for this visit */ }
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const root = track.current!;
    const sticky = stage.current!;
    const canvas = surface.current!;
    const ring = sticky.querySelector<HTMLElement>(".sculpture-orbit-one")!;
    let disposed = false;
    let frame = 0;
    let lastTime = -1;
    let paint: ((time: number) => void) | null = null;
    function draw() {
      frame = 0;
      const rect = root.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height - sticky.offsetHeight)));
      const dissolve = ramp(p, .695, .845);
      const settle = ramp(p, .695, .91);
      root.style.setProperty("--paper", String(1 - dissolve));
      root.style.setProperty("--portrait", String(ramp(p, .77, .96)));
      root.style.setProperty("--copy", String(ramp(p, .84, .98)));
      root.style.setProperty("--controls", String(1 - ramp(p, .83, .96)));
      setInteractive(p >= .96);
      // Move the live orbit from the survey parcel to its own native CSS geometry.
      if (p >= .68 && settle < 1) {
        const box = ring.offsetParent as HTMLElement;
        const parent = box.getBoundingClientRect();
        const paper = canvas.getBoundingClientRect();
        const fit = getComputedStyle(canvas).objectFit === "contain" ? Math.min : Math.max;
        const scale = fit(paper.width / 1280, paper.height / 720);
        const x = paper.left + paper.width / 2;
        const y = paper.top + paper.height / 2 + 27 * scale;
        ring.style.translate = `${(x - parent.left - ring.offsetLeft - ring.offsetWidth / 2) * (1 - settle)}px ${(y - parent.top - ring.offsetTop - ring.offsetHeight / 2) * (1 - settle)}px`;
        ring.style.scale = `${1 + (625 * scale / ring.offsetWidth - 1) * (1 - settle)} ${1 + (280 * scale / ring.offsetHeight - 1) * (1 - settle)}`;
        ring.style.borderRadius = `${settle * 50}%`;
        ring.style.transform = `rotate(${-4 - 23 * settle}deg)`;
      } else { ring.style.cssText = ""; }
      const time = p < .222 ? .4 + p / .222 * 1.9 : p < .444 ? 2.3 + (p - .222) / .222 * 2.7 : Math.min(6.6, 5 + (p - .444) / .25 * 1.6);
      if (paint && time !== lastTime) { paint(time); lastTime = time; }
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(draw); }
    import("./intro-artwork.js").then(({ createIntroRenderer }) => {
      if (disposed) return;
      paint = createIntroRenderer(canvas);
      if (paint) draw(); else setEnabled(false);
    }).catch(() => { if (!disposed) setEnabled(false); });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      ring.style.cssText = "";
    };
  }, [active]);

  return <div ref={track} className={active ? "intro-track" : undefined}>
    <div ref={stage} className={active ? "intro-stage" : undefined}>
      <div inert={active && !interactive}><IntroNameReveal.Provider value={!active || interactive}>{children}</IntroNameReveal.Provider></div>
      {active && <>
        <canvas ref={surface} width="1280" height="720" aria-hidden="true" />
        {!interactive && <button className="intro-skip" onClick={() => {
          setEnabled(false);
          requestAnimationFrame(() => document.getElementById("top")?.scrollIntoView({behavior:"instant"}));
        }}>Skip intro →</button>}
        {!interactive && <span className="intro-scroll" aria-hidden="true">Scroll ↓</span>}
      </>}
    </div>
  </div>;
}
