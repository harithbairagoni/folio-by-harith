import { useEffect, useRef, useState } from "react";
import "./portfolio-intro.css";

const seenKey = "portfolio-opening-reference-seen";

const chapters = [
  { start: 0, title: "RASTRA", description: "Political research" },
  { start: 2.3, title: "Vivek Bio Products", description: "Plant operations" },
  { start: 5, title: "LandSafe", description: "Property verification" },
  { start: 6.8, title: "Harith Bairagoni", description: "Portfolio" },
];

function shouldPlay() {
  try {
    return location.pathname === "/" && !location.hash && window.scrollY < 4 &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches &&
      !sessionStorage.getItem(seenKey);
  } catch {
    return false;
  }
}

export default function PortfolioIntro() {
  const [eligible, setEligible] = useState(shouldPlay);
  const [chapter, setChapter] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const modal = dialog.current;
    const film = video.current;
    if (!eligible || !modal || !film) return;
    let disposed = false;
    const finish = () => {
      if (disposed) return;
      modal.close();
      setEligible(false);
    };
    const start = () => {
      if (!shouldPlay()) return finish();
      try {
        sessionStorage.setItem(seenKey, "1");
        modal.showModal();
      } catch {
        finish();
      }
      window.clearTimeout(deadline);
    };
    const deadline = window.setTimeout(finish, 1200);
    const watchdog = window.setTimeout(finish, 14000);
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    preference.addEventListener("change", finish);
    window.addEventListener("hashchange", finish);
    film.addEventListener("playing", start, { once: true });
    film.play().catch(finish);
    return () => {
      disposed = true;
      window.clearTimeout(deadline);
      window.clearTimeout(watchdog);
      preference.removeEventListener("change", finish);
      window.removeEventListener("hashchange", finish);
      film.removeEventListener("playing", start);
      film.pause();
      modal.close();
    };
  }, [eligible]);

  if (!eligible) return null;
  return <dialog className="portfolio-opening" data-finale={chapter === 3} ref={dialog} aria-label="Portfolio opening film"
    onCancel={() => setEligible(false)}>
    <video ref={video} muted playsInline preload="auto" aria-hidden="true"
      src="/intro/portfolio-opening.mp4?v=2" onEnded={() => setEligible(false)}
      onError={() => setEligible(false)}
      onTimeUpdate={event => {
        const film = event.currentTarget;
        setChapter(chapters.filter(item => film.currentTime >= item.start).length - 1);
        if (film.duration - film.currentTime < .48) dialog.current?.classList.add("opening-exit");
      }} />
    <div className="opening-caption" key={chapter}>
      <span>{chapters[chapter].description}</span>
      <strong>{chapters[chapter].title}</strong>
    </div>
    <button type="button" onClick={() => setEligible(false)}>Skip intro →</button>
  </dialog>;
}
