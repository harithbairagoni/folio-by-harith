import { useEffect, useRef, useState } from "react";
import "./portfolio-intro.css";

const seenKey = "portfolio-opening-seen";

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
    const deadline = window.setTimeout(finish, 650);
    const watchdog = window.setTimeout(finish, 5000);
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
  return <dialog className="portfolio-opening" ref={dialog} aria-label="Portfolio opening film"
    onCancel={() => setEligible(false)}>
    <video ref={video} muted playsInline preload="auto" aria-hidden="true"
      src="/intro/portfolio-opening.mp4" onEnded={() => setEligible(false)}
      onError={() => setEligible(false)}
      onTimeUpdate={event => {
        const film = event.currentTarget;
        if (film.duration - film.currentTime < .48) dialog.current?.classList.add("opening-exit");
      }} />
    <button type="button" onClick={() => setEligible(false)}>Skip intro →</button>
  </dialog>;
}
