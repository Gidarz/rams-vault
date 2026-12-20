/* From Uiverse.io by solowzrd - https://uiverse.io/solowzrd/wet-lionfish-63
   MIT License, Copyright (c) solowzrd (solowzrd✨) */

const CHARS = "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲンガギグゲゴザジズゼゾダヂヅデドバビブベボパピプペポ";
// ~5000 chars — suficiente para llenar cualquier pantalla a 34px/celda
const GRID  = Array.from({ length: 72 }, () => CHARS).join("");

export default function KatakanaGrid() {
  return (
    <div className="uv-jp-wrap" aria-hidden="true">
      <div className="uv-jp-matrix">
        {GRID.split("").map((ch, i) => <span key={i}>{ch}</span>)}
      </div>
    </div>
  );
}
