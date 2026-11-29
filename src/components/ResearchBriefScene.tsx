import { motion, useTransform, type MotionValue } from "motion/react";
import "./research-brief-scene.css";

export default function ResearchBriefScene({
  beat,
  phase,
}: {
  beat: number;
  phase: MotionValue<number>;
}) {
  const mapScale = useTransform(phase, [0, 0.35, 1.1, 3], [1, 1, 1.23, 1.3]);
  const mapOpacity = useTransform(phase, [0.3, 1.05], [1, 0.16]);
  const scopeOpacity = useTransform(phase, [0.3, 0.78], [1, 0]);
  const noteReveal = useTransform(phase, [0.42, 0.96], [0, 1]);
  const noteY = useTransform(
    phase,
    [0.42, 0.96, 2, 2.88],
    ["9%", "0%", "0%", "-4%"],
  );
  const noteAngle = useTransform(phase, [0.45, 1, 2, 2.85], [-6, -2, -2, 0]);
  const sourceReveal = useTransform(
    phase,
    [1.1, 1.8, 2.22, 2.65],
    [0, 1, 1, 0],
  );
  const briefReveal = useTransform(phase, [2.26, 2.84], [0, 1]);
  const briefSlide = useTransform(phase, [2.18, 2.88], ["102%", "0%"]);
  const findingShift = useTransform(phase, [2.18, 2.88], ["0%", "3%"]);
  const highlight = useTransform(phase, [1.32, 1.95], [0, 1]);
  const implication = useTransform(phase, [2.65, 2.96], [0, 1]);

  return (
    <figure
      className="story-art rastra-film"
      data-beat={beat}
      aria-label="Telangana research and briefing process"
    >
      <motion.img
        className="rastra-geography"
        src="/brand/telangana-map.webp"
        alt="Map of Telangana showing district boundaries"
        width="700"
        height="700"
        loading="lazy"
        style={{ scale: mapScale, opacity: mapOpacity }}
      />
      <motion.div
        className="rastra-scope"
        style={{ opacity: scopeOpacity }}
        aria-hidden={beat !== 0}
      >
        <span className="rastra-kicker">Telangana · 2023</span>
        <strong>15</strong>
        <span>constituencies researched</span>
      </motion.div>
      <motion.div
        className="rastra-paper"
        style={{ opacity: noteReveal, y: noteY, rotate: noteAngle }}
        aria-hidden={beat === 0}
      >
        <motion.div
          className="rastra-incoming-page"
          style={{ x: briefSlide }}
          aria-hidden="true"
        />
        <header>
          <span className="rastra-kicker">Illustrative example</span>
          <strong>{beat === 3 ? "Leadership brief" : "Field notebook"}</strong>
        </header>
        <motion.div className="rastra-finding" style={{ x: findingShift }}>
          <span className="rastra-kicker">
            {beat === 3 ? "Briefing point" : "Observation"}
          </span>
          <p>Two notices give different opening hours.</p>
          <motion.i aria-hidden="true" style={{ scaleX: highlight }} />
        </motion.div>
        <motion.div
          className="rastra-source"
          style={{ opacity: sourceReveal }}
          aria-hidden={beat !== 2}
        >
          <span className="rastra-kicker">Source check</span>
          <p>Compare the dates on the notices with the published schedule.</p>
        </motion.div>
        <motion.div
          className="rastra-implication"
          style={{ opacity: implication }}
          aria-hidden={beat !== 3}
        >
          <span className="rastra-kicker">Implication</span>
          <p>Confirm the current hours before sharing them publicly.</p>
        </motion.div>
        <motion.div
          className="rastra-binding"
          style={{ opacity: briefReveal }}
        />
      </motion.div>
      <figcaption className="rastra-credit">
        {beat === 0 ? "District boundaries shown" : "Recreated research method"}
      </figcaption>
    </figure>
  );
}
