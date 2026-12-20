/* From Uiverse.io by solowzrd - https://uiverse.io/solowzrd/wet-lionfish-63
   MIT License, Copyright (c) solowzrd (solowzrd✨) */

const CHARS = "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲンガギグゲゴザジズゼゾダヂヅデドバビブベボパピプペポ";
const GRID  = Array.from({ length: 9 }, () => CHARS).join("").slice(0, 630);

export default function KatakanaGrid() {
  return (
    <div className="uv-jp-wrap" aria-hidden="true">
      <div className="uv-jp-matrix">
        {GRID.split("").map((ch, i) => <span key={i}>{ch}</span>)}
      </div>
    </div>
  );
}
