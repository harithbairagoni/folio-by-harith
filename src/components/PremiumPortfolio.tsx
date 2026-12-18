import { Studio, FieldNotes, StudioClose } from "./Studio";
import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCheck,
  FileSpreadsheet,
  Layers3,
  Mail,
  Menu,
  Plus,
  RotateCcw,
  X,
} from "lucide-react";
import "./premium-portfolio.css";
import portfolio from "../../portfolio.json";
import ExperienceStories from "./ExperienceStories";
import "./studio.css";

const spring = { type: "spring" as const, bounce: 0, duration: 0.4 };

type SampleRow = { name: string; city: string; amount: string };
const originalRows: SampleRow[] = [
  { name: "  Ravi ", city: "hyd", amount: "50,000" },
  { name: "sneha", city: "Hyderabad", amount: "₹ 8,500" },
  { name: "RAVI", city: "HYD", amount: "50000" },
  { name: "  Arjun", city: "hyderabad ", amount: "12,000" },
];
function cleanSample(rows: SampleRow[]) {
  const normalized = rows.map((row) => ({
    name: row.name
      .trim()
      .toLowerCase()
      .replace(/^./, (c) => c.toUpperCase()),
    city: /^hyd(erabad)?$/i.test(row.city.trim())
      ? "Hyderabad"
      : row.city.trim(),
    amount: String(Number(row.amount.replace(/[^\d.]/g, ""))),
  }));
  return normalized.filter(
    (row, index, all) =>
      all.findIndex(
        (other) => JSON.stringify(other) === JSON.stringify(row),
      ) === index,
  );
}

function TidyExample() {
  const [cleaned, setCleaned] = useState(false);
  const rows = cleaned ? cleanSample(originalRows) : originalRows;
  return (
    <div className="csv-artifact" id="tidyrow-example" tabIndex={-1}>
      <div className="artifact-toolbar">
        <span>
          <FileSpreadsheet size={16} /> contacts.csv
        </span>
        <span className="sample-tag">Interactive sample</span>
      </div>
      <div className="csv-heading">
        <div>
          <span className="micro-label">A LITTLE LESS MESS</span>
          <h4>
            {cleaned
              ? "A clearer starting point."
              : "Familiar spreadsheet chaos."}
          </h4>
        </div>
        <span className={cleaned ? "csv-status is-clean" : "csv-status"}>
          {cleaned ? <CheckCheck size={18} /> : <Layers3 size={18} />}
          {cleaned ? "Cleaned" : "Original"}
        </span>
      </div>
      <div className="csv-table-wrap">
        <table>
          <caption className="sr-only">
            {cleaned
              ? "Cleaned fictional contact data"
              : "Original fictional contact data"}
          </caption>
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">City</th>
              <th scope="col">Amount</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={`${cleaned}-${index}`}>
                <td>
                  <span className="row-number">{index + 1}</span>
                  <span
                    className={!cleaned && index % 2 === 0 ? "messy-cell" : ""}
                  >
                    {row.name}
                  </span>
                </td>
                <td>{row.city}</td>
                <td>{row.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="csv-rules">
        <span>
          <Check size={13} /> Trim &amp; standardize
        </span>
        <span>
          <Check size={13} /> Normalize values
        </span>
        <span>
          <Check size={13} /> Remove duplicates
        </span>
      </div>
      <div className="csv-footer">
        <span aria-live="polite">
          {cleaned
            ? "3 rows. One duplicate removed."
            : "4 rows. A few things to untangle."}
        </span>
        <button
          className="premium-button green small"
          onClick={() => setCleaned(!cleaned)}
          aria-pressed={cleaned}
        >
          {cleaned ? <RotateCcw size={15} /> : <Plus size={15} />}
          {cleaned ? "Reset sample" : "Clean this sample"}
        </button>
      </div>
      <p className="artifact-disclaimer">
        A local illustration of cleanup rules, using fictional data.
      </p>
    </div>
  );
}

const conversationSteps = [
  {
    name: "Prepare",
    label: "Find a better opening.",
    title: "Go beyond the profile.",
    prompt: "What is the conversation really for?",
    body: "Maya is a fictional product mentor. The goal: understand how she decides which customer problems are worth solving.",
    note: "“What changed your mind about a problem you initially thought was important?”",
    tag: "A question with somewhere to go",
  },
  {
    name: "Rehearse",
    label: "Make your intent clear.",
    title: "A short, human introduction.",
    prompt: "Say why you reached out.",
    body: "“I’m Harith. I’ve worked in plant execution and field research, and I’m now building products. I’d love to learn how you choose what to build next.”",
    note: "Lead with context. Give one example. Make a specific ask.",
    tag: "Sample rehearsal guidance",
  },
  {
    name: "Follow through",
    label: "Remember what mattered.",
    title: "Leave with a next step.",
    prompt: "Turn a conversation into continuity.",
    body: "Meeting note: Maya suggested talking to people who stopped using the product, not only the people who stayed.",
    note: "Next step: interview three former users and share what changed in the problem definition.",
    tag: "A fictional follow-up commitment",
  },
];

function ColdExample() {
  const [step, setStep] = useState(0);
  const reduced = useReducedMotion();
  const current = conversationSteps[step];
  return (
    <div className="cold-artifact" id="coldconnect-example" tabIndex={-1}>
      <div className="cold-window-header">
        <span className="cold-wordmark">ColdConnect</span>
        <span className="sample-tag">Fictional scenario</span>
      </div>
      <div
        className="cold-tabs"
        role="tablist"
        aria-label="Conversation stages"
      >
        {conversationSteps.map((s, i) => (
          <button
            key={s.name}
            id={`cold-tab-${i}`}
            aria-controls="cold-panel"
            aria-selected={step === i}
            role="tab"
            tabIndex={step === i ? 0 : -1}
            onClick={() => setStep(i)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                e.preventDefault();
                const next = (step + (e.key === "ArrowRight" ? 1 : 2)) % 3;
                setStep(next);
                document.getElementById(`cold-tab-${next}`)?.focus();
              }
            }}
          >
            <span>{String(i + 1).padStart(2, "0")}</span>
            {s.name}
            {step === i && <motion.i layoutId="cold-tab" transition={spring} />}
          </button>
        ))}
      </div>
      <div
        id="cold-panel"
        role="tabpanel"
        aria-labelledby={`cold-tab-${step}`}
        className="cold-panel"
        tabIndex={0}
      >
        <div className="contact-avatar">
          M<span />
        </div>
        <div className="fictional-contact">
          <strong>Maya Rao</strong>
          <span>Product mentor · Sample contact</span>
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduced ? undefined : { opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.14 }}
          >
            <p className="micro-label">{current.prompt}</p>
            <h4>{current.title}</h4>
            <p>{current.body}</p>
            <div className="conversation-note">
              <span>{current.tag}</span>
              <p>{current.note}</p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="cold-bottom">
        <span>{current.label}</span>
        <button
          aria-label="Next conversation stage"
          onClick={() => setStep((step + 1) % 3)}
        >
          <ArrowRight size={19} />
        </button>
      </div>
    </div>
  );
}

const books = [
  {
    title: "Zero to One",
    author: "Peter Thiel with Blake Masters",
    cover: "/books/zero-to-one.webp",
    source: "https://www.penguinrandomhouse.com/books/234730/zero-to-one-by-peter-thiel-with-blake-masters/",
    color: "sand",
    thought:
      "What do you notice about a problem that other people might be overlooking?",
    lend: "Someone starting with a question rather than an answer.",
  },
  {
    title: "Positioning",
    author: "Al Ries & Jack Trout",
    cover: "/books/positioning.webp",
    source: "https://books.google.com/books/about/Positioning_The_Battle_for_Your_Mind.html?id=QupddZiRKkUC",
    color: "rust",
    thought:
      "If someone remembers only one thing about your product, what should it be?",
    lend: "Someone trying to make a good idea easier to explain.",
  },
  {
    title: "Dopamine Detox",
    author: "Thibaut Meurisse",
    cover: "/books/dopamine-detox.webp",
    source: "https://books.google.com/books/about/Dopamine_Detox.html?id=0rlmzwEACAAJ",
    color: "forest",
    thought:
      "Notice what repeatedly pulls your attention away from the work you chose.",
    lend: "Someone looking for a little more room to focus.",
  },
  {
    title: "The Power of Your Subconscious Mind",
    author: "Joseph Murphy",
    cover: "/books/subconscious-mind.webp",
    source: "https://www.penguinrandomhouse.com/books/549149/the-power-of-your-subconscious-mind-by-joseph-murphy-phd-dd/",
    color: "cream",
    thought:
      "The things we tell ourselves can shape what we are willing to attempt.",
    lend: "Someone standing at the edge of an unfamiliar beginning.",
  },
];
const principles = [
  ["Start in the field", "I compared what I heard across 15 constituencies with booth-level data before recommending where to focus.", "political-analysis"],
  ["Find the bottleneck", "Reviewing spend on 60 cutting tools narrowed my experiments to seven end mills.", "tata"],
  ["Make ownership visible", "At the plant, every outstanding action had an owner we could check in with the next morning.", "ethanol"],
  ["Make the process repeatable", "At LandSafe, we used the same 30+ checks to review legal, spatial and on-site evidence.", "landsafe"],
  ["Build the missing tool", "I built SheetGPT to let people describe CSV cleanup in everyday language.", "sheetgpt"],
  ["Stay close to the customer", "Selling and delivering LandSafe’s first ₹4 lakh of work showed me which questions a buyer needed the report to answer.", "landsafe"],
];

function Approach() {
  return <section className="approach section-pad">
    <h2>How I approach an unfamiliar problem.</h2>
    <div>{principles.map(([title,example,anchor])=><details key={title}>
      <summary>{title}</summary><p>{example}</p>
      <a href={"#"+anchor}>Explore the work ↗</a>
    </details>)}</div>
  </section>
}

function Achievements() {
  return <section className="honours section-pad">
    <h2>Beyond the job description.</h2>
    <ul>
      <li><b>1st of 10 teams</b>Our jewellery pricing strategy won Fashion Boardroom. We shared a ₹15,000 prize.</li>
      <li><b>Startup Weekend winner</b>I won the entrepreneurship challenge at Masters’ Union and received ₹5,000.</li>
      <li><b>3rd of 150 students</b>I earned a bronze medal in my first year of mechanical engineering at Vasavi.</li>
      <li><b>1,000+ attendees</b>I coordinated more than 50 volunteers to run a technical festival.</li>
      <li><b>Four years as class representative</b>I represented 120+ engineering students and brought department issues to faculty.</li>
    </ul>
    <div className="portfolio-photos">
      <h3>From campus and beyond</h3>
      <div className="portfolio-photo-grid">
        <figure className="portfolio-photo-group">
          <img src="/photos/intake/candid-2.jpg" alt="A large group posing together in an auditorium" loading="lazy" decoding="async" />
          <figcaption>Group photo</figcaption>
        </figure>
        <figure>
          <img src="/photos/intake/startup-weekend-trophy.webp" alt="Masters’ Union Startup Weekend Winner trophy and Certificate of Appreciation" loading="lazy" decoding="async" />
          <figcaption>Startup Weekend Winner trophy at Masters’ Union</figcaption>
        </figure>
        <figure>
          <img src="/photos/intake/candid-4.jpg" alt="Harith and the Fashion Boardroom team onstage with a participation certificate" loading="lazy" decoding="async" />
          <figcaption>With the Fashion Boardroom team</figcaption>
        </figure>
        <figure className="portfolio-photo-portrait">
          <img src="/photos/intake/candid-1.jpg" alt="Harith standing beside another person for a portrait" width="486" height="908" loading="lazy" decoding="async" />
        </figure>
      </div>
    </div>
  </section>
}

function About() {
  const [book, setBook] = useState(0);
  return (
    <section
      id="about"
      className="about-section section-pad"
      data-sc-act="flow"
    >
      <div className="about-story">
        <div className="about-photo">
          <img
            src="/photos/harith-about-headshot.webp"
            alt="Harith in a navy blazer"
            width="1600"
            height="2400"
            loading="lazy"
          />
          <span>A little more human.</span>
        </div>
        <div>
          <p className="section-kicker">THE PERSON BEHIND THE WORK</p>
          <h2>
            I’ve taken a slightly unusual route.
          </h2>
          <p>
            {portfolio.me.bio60}
          </p>
          <p>I like figuring out where work gets stuck. Some days that means getting a lawyer and a surveyor to look at the same map. Other days it means opening my laptop and writing software.</p>
          <p>I’m pursuing the PGP in Technology &amp; Business Management at Masters’ Union in Gurugram. Away from my desk, you’ll find me playing badminton or table tennis.</p>
          <a href={`mailto:${portfolio.contact.email}`} className="underlined-link">
            Email Harith <ArrowUpRight size={17} />
          </a>
        </div>
      </div>
      <figure className="portfolio-stage-photo">
        <img src="/photos/intake/candid-5.jpg" alt="Harith speaking onstage at Masters’ Union" loading="lazy" decoding="async" />
        <figcaption>Speaking at Masters’ Union</figcaption>
      </figure>
      <FieldNotes />
      <div className="bookshelf">
        <div className="shelf-heading">
          <h3>Books I’d lend a friend.</h3>
          <p>A small shelf. A few ideas worth keeping close.</p>
        </div>
        <div className="book-row" aria-label="Select a book">
          {books.map((b, i) => (
            <motion.button
              key={b.title}
              className={`book cover-book ${book === i ? "selected" : ""}`}
              onClick={() => setBook(i)}
              aria-pressed={book === i}
              aria-label={`${b.title} by ${b.author}`}
              animate={{
                y: book === i ? -14 : 0,
                rotateY: book === i ? -8 : 0,
              }}
              transition={{ type: "tween", duration: 0.2, ease: "easeOut" }}
            >
              <img src={b.cover} alt={`${b.title} published book cover`} width="300" height="450" loading="lazy" />
            </motion.button>
          ))}
        </div>
        <div className="book-reflection" aria-live="polite">
          <span>
            READING NOTE <small>Draft reflection</small>
          </span>
          <p>{books[book].thought}</p>
          <span>I’D LEND IT TO</span>
          <p>{books[book].lend}</p>
          <a className="underlined-link" href={books[book].source} target="_blank" rel="noreferrer">Book details <ArrowUpRight size={14} /></a>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <footer id="contact" className="contact-finale" data-sc-act="flow">
      <StudioClose />
      <div className="contact-main">
        <p>THE NEXT CONVERSATION</p>
        <h2>
          What would you take off your plate <span>if you had one more person you could trust?</span>
        </h2>
        <p className="contact-description">
          I’m looking for a Founder’s Office or Strategy &amp; Operations role where I can work directly with a founder, lead cross-functional projects and build the systems a growing team needs.
        </p>
        <a className="premium-button light" href={`mailto:${portfolio.contact.email}`}>
          Let’s talk <ArrowUpRight size={18} />
        </a>
        <a className="contact-address" href={portfolio.contact.resume_url} download="Harith-Bairagoni.pdf">Download résumé ↓</a>
        <a className="contact-address" href={portfolio.contact.linkedin}>LinkedIn ↗</a>
      </div>
      <div className="footer-line">
        <span>
          Harith Bairagoni <small>© 2026</small>
        </span>
        <div>
          <a href={`mailto:${portfolio.contact.email}`}>Email Harith <ArrowUpRight size={14} /></a>
          <a
            href="https://github.com/harithbairagoni"
            target="_blank"
            rel="noreferrer"
          >
            GitHub <ArrowUpRight size={14} />
          </a>
          <a href="/resume.html">Résumé</a>
          <a href="#top">
            Back to top <ArrowUpRight size={14} />
          </a>
        </div>
      </div>
    </footer>
  );
}

export default function PremiumPortfolio() {
  const [menu, setMenu] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const menuPanel = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState("");
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  useEffect(() => {
    let runtime: { destroy: () => void } | undefined;
    const mount = () => {
      const sc = (
        window as Window & {
          ScrollCraft?: { mount: (root: Element) => { destroy: () => void } };
        }
      ).ScrollCraft;
      if (sc) runtime = sc.mount(document.querySelector(".premium-site")!);
    };
    if (document.readyState === "complete") mount();
    else window.addEventListener("load", mount, { once: true });
    return () => {
      window.removeEventListener("load", mount);
      runtime?.destroy();
    };
  }, []);
  useEffect(() => {
    const sections = document.querySelectorAll(
      "main > section[id], main footer[id]",
    );
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-20% 0px -55% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!menu) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    menuPanel.current?.querySelector<HTMLAnchorElement>("a")?.focus();
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(false);
        menuButton.current?.focus();
      }
      if (e.key === "Tab") {
        const nodes = [
          menuButton.current,
          ...Array.from(
            menuPanel.current?.querySelectorAll<HTMLAnchorElement>("a") ?? [],
          ),
        ].filter(Boolean) as HTMLElement[];
        const index = nodes.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && index === 0) {
          e.preventDefault();
          nodes[nodes.length - 1]?.focus();
        } else if (!e.shiftKey && index === nodes.length - 1) {
          e.preventDefault();
          nodes[0]?.focus();
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => {
      document.body.style.overflow = old;
      window.removeEventListener("keydown", handler);
    };
  }, [menu]);
  return (
    <div className="premium-site">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <motion.div
        aria-hidden="true"
        className="reading-progress"
        style={{ scaleX: reduced ? scrollYProgress : progress }}
      />
      <header className={`premium-nav ${menu ? "menu-is-open" : ""}`}>
        <a className="nav-name" href="#top">
          harith<span>.</span>
        </a>
        <nav aria-label="Primary navigation">
          {["Work", "Experience", "About"].map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase()}`}
              aria-current={
                active === item.toLowerCase() ? "location" : undefined
              }
            >
              {item}
            </a>
          ))}
        </nav>
        <a
          href="/resume.html" target="_self"
          className="resume-link"
        >
          Résumé <ArrowRight size={13} />
        </a>
        <a href={`mailto:${portfolio.contact.email}`} className="nav-contact">
          Email Harith <ArrowUpRight size={15} />
        </a>
        <button
          ref={menuButton}
          className="mobile-menu-button"
          aria-label={menu ? "Close navigation" : "Open navigation"}
          aria-expanded={menu}
          aria-controls="mobile-navigation"
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>
      <AnimatePresence>
        {menu && (
          <motion.div
            ref={menuPanel}
            id="mobile-navigation"
            className="mobile-navigation"
            initial={{ opacity: 0, y: reduced ? 0 : -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduced ? 0 : -10 }}
            transition={spring}
          >
            {["Work", "Experience", "About", "Contact"].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                onClick={() => setMenu(false)}
              >
                {item}
                <ArrowUpRight size={24} />
              </a>
            ))}
            <a href="/resume.html" target="_self">
              Résumé <ArrowRight size={22} />
            </a>
            <a href={`mailto:${portfolio.contact.email}`}>
              Email Harith <Mail size={22} />
            </a>
          </motion.div>
        )}
      </AnimatePresence>
      <main id="main">
        <Studio tidy={<TidyExample />} cold={<ColdExample />} />
        <ExperienceStories />
        <Approach />
        <About />
        <Achievements />
        <Contact />
      </main>
    </div>
  );
}
