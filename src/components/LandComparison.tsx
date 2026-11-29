import { useEffect, useId, useState } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";
import "./land-comparison.css";

const registry = "M146 186 305 109 452 163 405 291 221 313Z";
const field = "M146 186 305 109 481 177 428 299 221 313Z";
const discrepancy = "M452 163 481 177 428 299 405 291Z";
const adjoining = [
  "M-30 81 127 16 223 92 146 186 4 167Z",
  "M127 16 230 -41 334 -14 305 109 223 92Z",
  "M334 -14 480 -21 511 58 452 163 305 109Z",
  "M511 58 672 2 715 161 481 177 452 163Z",
  "M481 177 715 161 712 289 559 325 428 299Z",
  "M428 299 559 325 584 467 357 458 405 291Z",
  "M221 313 405 291 357 458 214 487 142 398Z",
  "M4 167 146 186 221 313 142 398 -18 366Z",
];
const parcelColors = ["#d7dbc3", "#e6e4ce", "#d3d9c2", "#e0e2ca"];
const layers = [
  { value: "registry", label: "Registry" },
  { value: "survey", label: "Field survey" },
  { value: "both", label: "Overlay" },
] as const;
type Layer = (typeof layers)[number]["value"];

export default function LandComparison({
  beat,
  phase,
}: {
  beat: number;
  phase: MotionValue<number>;
}) {
  const uid = useId().replace(/:/g, "");
  const [layer, setLayer] = useState<Layer | null>(null);
  useEffect(() => setLayer(null), [beat]);
  const survey = useTransform(phase, [0.18, 0.92], [0, 1]);
  const finding = useTransform(phase, [1, 1.72], [0, 1]);
  const report = useTransform(phase, [2.18, 2.88], [0, 1]);
  const reportY = useTransform(report, [0, 1], [60, 0]);
  const mapX = useTransform(report, [0, 1], ["0%", "-17%"]);
  const zoom = useTransform(phase, [0, 1.1, 2, 3], [0.96, 1.07, 1.07, 0.91]);
  const selected = layer ?? (beat === 0 ? "registry" : "both");
  const discrepancyOpacity = layer ? Number(layer === "both") : finding;
  return (
    <div
      className="story-art land-comparison"
      data-beat={beat}
      aria-label="Illustrative land verification sequence"
    >
      <div className="lc-caption">
        LandSafe <span>/</span> Parcel study
      </div>
      <motion.svg
        className="lc-map"
        viewBox="0 0 640 410"
        style={{ x: mapX, scale: zoom }}
        role="img"
        aria-label="Fictional parcel with a discrepancy along its eastern boundary"
      >
        <defs>
          <pattern
            id={uid + "hatch"}
            width="8"
            height="8"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(30)"
          >
            <path d="M0 0V8" stroke="#ab6819" strokeWidth="3" />
          </pattern>
          <pattern
            id={uid + "rows"}
            width="9"
            height="9"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(26)"
          >
            <path
              d="M0 0V9"
              stroke="#78866a"
              strokeOpacity=".22"
              strokeWidth="1.4"
            />
          </pattern>
        </defs>
        <g stroke="#a9ac94" strokeWidth="1.5">
          {adjoining.map((d, i) => (
            <path key={d} d={d} fill={parcelColors[i % parcelColors.length]} />
          ))}
        </g>
        <path d={adjoining[0]} fill={"url(#" + uid + "rows)"} />
        <path d={adjoining[5]} fill={"url(#" + uid + "rows)"} />
        <path
          d="M-20 348Q85 348 145 373T358 367Q514 331 666 386"
          fill="none"
          stroke="#aba996"
          strokeWidth="11"
        />
        <path
          d="M-20 348Q85 348 145 373T358 367Q514 331 666 386"
          fill="none"
          stroke="#fffae7"
          strokeWidth="8"
        />
        <g
          fill="#77816c"
          fontFamily="monospace"
          fontSize="11"
          letterSpacing="2"
        >
          <text x="65" y="118">
            17/A
          </text>
          <text x="387" y="56">
            19/C
          </text>
          <text x="530" y="244">
            21/A
          </text>
        </g>
        <path d={layer === "survey" ? field : registry} fill="#b5c6a0" />
        <g opacity={layer === "survey" ? 0 : 1}>
          <path
            d={registry}
            fill="none"
            stroke="#335841"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
        </g>
        <motion.g
          style={{ opacity: layer ? Number(layer !== "registry") : survey }}
        >
          <path
            d={field}
            fill="none"
            stroke="#98580b"
            strokeWidth="3"
            strokeDasharray="7 4"
            strokeLinejoin="round"
          />
          <motion.path
            d={discrepancy}
            fill={"url(#" + uid + "hatch)"}
            style={{ opacity: discrepancyOpacity }}
          />
          <motion.g style={{ opacity: discrepancyOpacity }}>
            <path
              d="M464 218 505 151h85"
              fill="none"
              stroke="#86591c"
              strokeWidth="1.5"
            />
            <rect
              x="501"
              y="119"
              width="116"
              height="31"
              rx="3"
              fill="#fff6dc"
              stroke="#c19556"
            />
            <text
              x="559"
              y="139"
              textAnchor="middle"
              fontSize="13"
              fill="#724918"
            >
              Boundary differs
            </text>
          </motion.g>
          <circle
            cx="481"
            cy="177"
            r="5"
            fill="#d99538"
            stroke="#fff6df"
            strokeWidth="2"
          />
        </motion.g>
        <text
          x="299"
          y="216"
          textAnchor="middle"
          fontFamily="Georgia, serif"
          fontStyle="italic"
          fill="#344c37"
          fontSize="24"
        >
          Parcel 18
        </text>
        <text
          x="299"
          y="237"
          textAnchor="middle"
          fill="#485b44"
          fontFamily="monospace"
          fontSize="10"
          letterSpacing="2"
        >
          STUDY AREA
        </text>
      </motion.svg>
      <motion.div
        className="lc-report"
        style={{ opacity: report, y: reportY }}
        aria-hidden={beat !== 3}
      >
        <small>LandSafe / Property review</small>
        <h4>Boundary finding</h4>
        <svg viewBox="335 145 180 175" aria-hidden="true">
          <path d={registry} fill="none" stroke="#42674d" strokeWidth="4" />
          <path
            d={field}
            fill="none"
            stroke="#ac691c"
            strokeWidth="4"
            strokeDasharray="7 4"
          />
          <path d={discrepancy} fill="#df9a39" opacity=".55" />
        </svg>
        <p>Eastern boundary differs between records and survey.</p>
        <strong>Refer for specialist review</strong>
      </motion.div>
      {beat < 3 ? (
        <div
          className="lc-controls"
          role="group"
          aria-label="Compare parcel layers"
        >
          {layers.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={selected === value}
              onClick={() => setLayer(value)}
            >
              {label}
            </button>
          ))}
        </div>
      ) : (
        <div className="lc-result">
          <b>40%</b> shorter verification turnaround
        </div>
      )}
      <div className="lc-note">Illustrative parcel</div>
    </div>
  );
}
