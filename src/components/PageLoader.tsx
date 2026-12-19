/* From Uiverse.io by chase2k25 - https://uiverse.io/chase2k25/bitter-dragon-32
   MIT License, Copyright (c) chase2k25 (chandu.exe) */

const FACES = [
  { num: "01", label: "Vault",   cls: "uv-face-1" },
  { num: "02", label: "Sorteo",  cls: "uv-face-2" },
  { num: "03", label: "Suerte",  cls: "uv-face-3" },
  { num: "04", label: "Ram's",   cls: "uv-face-4" },
  { num: "05", label: "¡Gana!",  cls: "uv-face-5" },
  { num: "06", label: "Acceso",  cls: "uv-face-6" },
] as const;

export default function PageLoader({ fullscreen = true }: { fullscreen?: boolean }) {
  return (
    <div className={fullscreen ? "uv-cube-screen" : "uv-cube-inline"}>
      <div className="uv-cube-container">
        <div className="uv-cube-action-rays" />

        <div className="uv-cube-pop-burst">
          <div className="uv-cube-word">VAULT!</div>
        </div>

        <div className="uv-cube-stage">
          <div className="uv-cube-body">
            {FACES.map(({ num, label, cls }) => (
              <div key={num} className={`uv-cube-face ${cls}`}>
                <span className="uv-panel-num">{num}</span>
                <span className="uv-panel-label">{label}</span>
              </div>
            ))}
          </div>
          <div className="uv-cube-shadow" />
        </div>
      </div>
    </div>
  );
}
