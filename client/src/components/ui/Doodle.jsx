import { MARKS } from "./doodle-paths";

// Ink takes the text colour. The colour underneath sits slightly off the line.
export default function Doodle({ kind = "star", className = "" }) {
  const mark = MARKS[kind];
  return (
    <svg
      className={`doodle ${className}`}
      aria-hidden="true"
      viewBox={kind === "underline" ? "0 0 220 24" : "0 0 64 64"}
      preserveAspectRatio={kind === "underline" ? "none" : undefined}
    >
      {mark.fill && <path className="doodle__fill" d={mark.fill} />}
      <path fill="currentColor" d={mark.ink} />
    </svg>
  );
}
