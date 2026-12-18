import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useInView,
} from "motion/react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  RotateCw,
  LockKeyhole,
  X,
} from "lucide-react";
import LandComparison from "./LandComparison";
import portfolio from "../../portfolio.json";

const projects = [
  {
    name: "LandSafe",
    role: "Intelligence Map · Prototype",
    category: "Simulated property records",
    copy: "I built a map that compares parcel boundaries and turns the findings into a printable report for buyers.",
    link: "https://github.com/harithbairagoni/landsafe-intelligence-map",
    action: "View code",
  },
  {
    name: "STATS",
    role: "Independent developer",
    category: "macOS · Released beta",
    copy: "I built a menu bar utility to check Mac performance and AI usage limits without interrupting my work.",
    link: "https://stats-for-mac.vercel.app",
    action: "Visit STATS",
  },
  {
    name: "SheetGPT",
    role: "Independent developer",
    category: "AI spreadsheet automation",
    copy: "I integrated Gemini so users can describe how to clean a CSV column or classify customer feedback.",
    link: "https://github.com/harithbairagoni/SheetGPT",
    action: "View code",
  },
  {
    name: "ColdConnect",
    role: "Solo builder",
    category: "Interactive example",
    copy: "I built ColdConnect to remember where each conversation ended and plan my next question or follow-up.",
    link: "https://github.com/harithbairagoni/coldconnect",
    action: "View code",
  },
  {
    name: "TidyRow",
    role: "Solo builder",
    category: "Interactive example",
    copy: "I built a tool to prepare sales data for HubSpot and Salesforce. Try cleaning a sample contact list.",
  },
];

const impact = [
  ["₹4 lakh", "Early revenue at LandSafe", "#landsafe"],
  ["40%", "Less time per verification", "#landsafe"],
  ["₹152 Cr", "Ethanol project coordinated", "#ethanol"],
  ["15", "Constituencies researched", "#political-analysis"],
];

function SheetExample() {
  const [classified, setClassified] = useState(false);
  const feedback = [
    ["My order arrived a week late.", "Negative"],
    ["The exchange was easy.", "Positive"],
    ["I ordered the blue version.", "Neutral"],
  ];
  return (
    <div className="sheet-example">
      <small>SheetGPT · Sample output</small>
      <h3>What did customers think?</h3>
      <p>“Label each comment as positive, negative or neutral.”</p>
      <table>
        <thead>
          <tr>
            <th>Feedback</th>
            <th>Sentiment</th>
          </tr>
        </thead>
        <tbody>
          {feedback.map(([text, label]) => (
            <tr key={text}>
              <td>{text}</td>
              <td>{classified ? label : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <button
        aria-pressed={classified}
        onClick={() => setClassified(!classified)}
      >
        {classified ? "Reset sample" : "Show sample labels"}
      </button>
    </div>
  );
}

function Clock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <time className="studio-clock" aria-label="Time in India">
      {time.toLocaleTimeString("en-GB", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
      })}
      <small>IST</small>
    </time>
  );
}

function Pass() {
  const [back, setBack] = useState(false);
  return (
    <div className="pass-hang">
      <div className="pass-turn" data-back={back}>
        <button
          type="button"
          className="pass-face"
          aria-label="Flip operator pass for contact and résumé"
          onClick={() => setBack(true)}
          inert={back}
        >
          <b>
            OPERATOR
            <br />
            PASS
          </b>
          <RotateCw size={15} />
          <strong>CO-FOUNDER · 3 YEARS</strong>
          <img src="/photos/harith-cutout.webp" alt="" />
          <span>Harith Bairagoni</span>
          <small>Mechanical Engineering</small>
          <small>Masters’ Union · Gurugram</small>
          <i>FOUNDER’S OFFICE</i>
        </button>
        <div className="pass-face pass-back" inert={!back}>
          <button onClick={() => setBack(false)} aria-label="Flip pass back">
            <RotateCw size={18} />
          </button>
          <b>
            LET’S
            <br />
            TALK
          </b>
          <a href={"mailto:" + portfolio.contact.email}>Email Harith ↗</a>
          <a href={portfolio.contact.linkedin}>LinkedIn ↗</a>
          <a
            href={portfolio.contact.resume_url}
            download="Harith-Bairagoni.pdf"
          >
            Download PDF ↓
          </a>
        </div>
      </div>
    </div>
  );
}

function StatsFilm({ active }: { active: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (active && !reduced) video.current?.play().catch(() => {});
    else video.current?.pause();
  }, [active, reduced]);
  return (
    <video
      ref={video}
      controls
      loop
      muted
      playsInline
      poster="/studio/stats-film-poster.jpg"
      src="/studio/stats-film.mp4"
      aria-label="STATS for macOS demonstration"
    />
  );
}

export function Studio({ tidy, cold }: { tidy: ReactNode; cold: ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const project = projects[index];
  const phase = useMotionValue(1.9);
  const reduced = useReducedMotion();
  const { scrollYProgress: p } = useScroll({
    target: section,
    offset: ["start start", "end end"],
  });
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const [scene, setScene] = useState("intro");
  useMotionValueEvent(p, "change", (v) =>
    setScene(
      v < 0.13
        ? "intro"
        : v < 0.33
          ? "impact"
          : v < 0.79 || reduced
            ? "work"
            : "exit",
    ),
  );
  const active = scene === "work";
  const fogHost = useRef<HTMLDivElement>(null);
  const showFog = !reduced && (scene === "intro" || scene === "impact");
  // Keep the motion concentrated in the background so the portrait stays crisp.
  const fogOpacity = useTransform(p, [0, 0.2, 0.33], [0.1, 0.06, 0]);

  useEffect(() => {
    const host = fogHost.current;
    if (!showFog || !host || !window.WebGL2RenderingContext) return;
    let cancelled = false;
    let dispose: (() => void) | undefined;
    import("./studioFog")
      .then(({ mountFog }) => {
        if (!cancelled) dispose = mountFog(host);
      })
      .catch(() => {
        // Keep the daylight gradient when the effect or WebGL is unavailable.
        if (!cancelled) host.replaceChildren();
      });
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [showFog]);

  const fade = useTransform(p, [0, 0.02, 0.13, 1], [1, 1, 0, 0]);
  const rise = useTransform(p, [0, 0.3], ["0%", "-25%"]);
  const turn = useTransform(p, [0, 0.28, 0.39, 0.46], [163, 145, 7, 0]);
  const lift = useTransform(p, [0.28, 0.46], [1, 0]);
  const shift = useTransform(p, [0.28, 0.46], ["1.5vw", "0vw"]);
  const scale = useTransform(
    p,
    [0, 0.28, 0.46, 0.68, 0.93],
    [0.47, 0.47, 1, 1, 2.5],
  );
  const workOpacity = useTransform(p, [0.33, 0.46, 0.68, 0.79], [0, 1, 1, 0]);
  const portal = useTransform(p, [0, 0.72, 0.87, 1], [0, 0, 1, 1]);
  const leave = useTransform(p, [0, 0.89, 1], [1, 1, 0]);
  const go = (step: number) =>
    setIndex((current) => (current + step + projects.length) % projects.length);
  useEffect(() => {
    if (!active) return;
    function navigate(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.metaKey ||
        event.ctrlKey ||
        event.target instanceof HTMLVideoElement
      )
        return;
      if (event.key === "ArrowLeft") go(-1);
      if (event.key === "ArrowRight") go(1);
    }
    window.addEventListener("keydown", navigate);
    return () => window.removeEventListener("keydown", navigate);
  }, [active]);
  useEffect(() => {
    function link() {
      const hash = location.hash;
      const projectIndex = projects.findIndex(
        (project) =>
          "#" + project.name.toLowerCase() === hash.replace(/-example$/, "") &&
          hash !== "#landsafe",
      );
      if (projectIndex >= 0) {
        setIndex(projectIndex);
        document.getElementById("work")?.scrollIntoView();
      }
    }
    link();
    window.addEventListener("hashchange", link);
    return () => window.removeEventListener("hashchange", link);
  }, []);
  return (
    <section
      id="top"
      ref={section}
      className="studio"
      aria-label="Harith Bairagoni and selected work"
    >
      <div id="work" />
      <div className="studio-stage" data-scene={scene}>
        <motion.div
          ref={fogHost}
          className="studio-fog"
          aria-hidden="true"
          style={{ opacity: fogOpacity }}
        />
        <div className="studio-bridge" aria-hidden="true">
          The map started with a problem I saw at LandSafe.
        </div>
        <div className="impact" inert={scene !== "impact"}>
          <h2>The work, in numbers.</h2>
          <div>
            {impact.map(([figure, label, href]) => (
              <a key={figure} href={href}>
                <strong>{figure}</strong>
                {label} ↗
              </a>
            ))}
          </div>
          <a href="#work">Explore the products ↓</a>
        </div>
        <motion.div
          className="studio-photo"
          style={{ opacity: reduced ? Number(!active) : fade }}
          inert={scene !== "intro"}
        >
          <motion.h1 style={reduced ? {} : { y: rise }}>
            HARITH <em>Bairagoni</em>
          </motion.h1>
          <img
            className="studio-harith"
            src="/photos/harith-cutout.webp"
            alt="Harith Bairagoni at his desk"
            fetchPriority="high"
          />
          <div className="studio-desk">
            <Clock />
          </div>
          <div className="studio-thesis">
            <strong>Founder’s Office · Strategy &amp; Operations</strong>
            <p>
              I like problems <br />
              without an <br />
              <em>instruction manual.</em>
            </p>
            <div className="studio-bio">
              I co-founded LandSafe, coordinated vendors on a ₹152 crore project
              and researched 15 constituencies. Now at Masters’ Union.
            </div>
            <a href="#work">
              Explore my work <ArrowDown size={17} />
            </a>{" "}
            <a href="/resume.html">View résumé ↗</a>
          </div>
          <Pass />
        </motion.div>
        <motion.div
          className="dive"
          style={
            reduced
              ? { opacity: Number(active) }
              : { x: shift, "--lift": lift, scale, opacity: leave }
          }
          inert={!active}
        >
          <motion.div
            className="machine"
            style={reduced ? {} : { rotateY: turn }}
          >
            <div className="metal-lid" aria-hidden="true">
              <img src="/studio/laptop-lid.webp" alt="" />
            </div>
            <div className="display">
              <div
                className={"display-content project-" + index}
                key={index}
                onTouchStart={(event) => {
                  const point = event.touches[0];
                  swipe.current =
                    event.touches.length === 1 &&
                    !(event.target instanceof HTMLVideoElement)
                      ? { x: point.clientX, y: point.clientY }
                      : null;
                }}
                onTouchEnd={(event) => {
                  if (!swipe.current) return;
                  const point = event.changedTouches[0];
                  const dx = point.clientX - swipe.current.x;
                  const dy = point.clientY - swipe.current.y;
                  swipe.current = null;
                  if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 2))
                    go(dx < 0 ? 1 : -1);
                }}
              >
                {project.name === "LandSafe" && (
                  <LandComparison beat={1} phase={phase} />
                )}
                {project.name === "STATS" && <StatsFilm active={active} />}
                {project.name === "SheetGPT" && <SheetExample />}
                {project.name === "ColdConnect" && cold}
                {project.name === "TidyRow" && tidy}
              </div>
              <motion.div
                className="portal"
                style={{ opacity: reduced ? 0 : portal }}
              />
            </div>
          </motion.div>
        </motion.div>
        <motion.div
          className="studio-cases"
          style={{ opacity: reduced ? Number(active) : workOpacity }}
          inert={!active}
        >
          <div className="work-ticket" aria-live="polite" key={project.name}>
            <h2>{project.name}</h2>
            <span>{project.role}</span>
            <span>{project.category}</span>
          </div>
          <div className="work-brief">
            <strong>
              0{index + 1} / 0{projects.length}
            </strong>
            <p>{project.copy}</p>
            {project.link && (
              <a href={project.link}>
                {project.action}
                <ArrowUpRight size={15} />
              </a>
            )}
          </div>
          <div className="case-actions">
            <button onClick={() => go(-1)} aria-label="Previous project">
              <ArrowLeft />
            </button>
            <a href="#experience">
              My experience <ArrowDown size={16} />
            </a>
            <button onClick={() => go(1)} aria-label="Next project">
              <ArrowRight />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

const photos = [
  [
    "profile-suit.jpg",
    "At work",
    "I started in mechanical engineering. I still like to sketch how the parts fit together before I start building.",
  ],
  [
    "profile-casual.jpg",
    "Between projects",
    "I built ColdConnect to solve a small personal problem. I wanted to remember where each conversation left off.",
  ],
  [
    "plant-poster.webp",
    "On the shop floor",
    "At Tata Sikorsky, testing new machining settings took us from 20 components per tool to 25.",
  ],
];
export function FieldNotes() {
  const [seen, setSeen] = useState<number[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const vault = useRef<HTMLDialogElement>(null);
  return (
    <div className="field-notes">
      <div className="prints">
        {photos.map(([src, label, note], i) => (
          <button
            key={src}
            aria-pressed={flipped.includes(i)}
            onClick={() => {
              if (!seen.includes(i)) setSeen([...seen, i]);
              setFlipped(
                flipped.includes(i)
                  ? flipped.filter((n) => n !== i)
                  : [...flipped, i],
              );
            }}
          >
            <img src={"/photos/" + src} alt="" loading="lazy" />
            <span>
              {label} <RotateCw size={16} />
            </span>
            <em>{note}</em>
          </button>
        ))}
      </div>
      <button
        className="drawer"
        disabled={seen.length < 3}
        onClick={() => vault.current?.showModal()}
      >
        <LockKeyhole size={15} />
        {seen.length < 3
          ? "Flip all three photos to open the desk drawer"
          : "Open the desk drawer"}
      </button>
      <dialog ref={vault}>
        <button
          onClick={() => vault.current?.close()}
          aria-label="Close drawer"
        >
          <X />
        </button>
        <h3>Behind the work</h3>
        <p>
          One question I take from the plant to property verification is “Who
          needs this next?” A drawing is only useful if the contractor can act
          on it. A survey needs to tell the reviewer exactly where to look.
        </p>
        <a href={"mailto:" + portfolio.contact.email}>Compare notes ↗</a>
      </dialog>
    </div>
  );
}

export function StudioClose() {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { amount: 0.45 });
  return (
    <div ref={ref} className="studio-close" data-visible={visible}>
      <Pass />
      <div className="closed-laptop" aria-hidden="true">
        <div className="closed-lid">
          <div className="closed-screen" />
          <div className="closed-back" />
        </div>
        <div className="closed-base" />
      </div>
    </div>
  );
}
