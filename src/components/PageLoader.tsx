/* From Uiverse.io by csozidev - https://uiverse.io/csozidev/jolly-termite-4
   MIT License, Copyright (c) https://codepen.io/AlexWarnes/pen/jXYYKL */

export default function PageLoader({ fullscreen = true }: { fullscreen?: boolean }) {
  return (
    <div className={fullscreen ? "uv-loader-screen" : "uv-loader-inline"}>
      <div className="uv-spinner-box">
        <div className="uv-configure-border-1">
          <div className="uv-configure-core" />
        </div>
        <div className="uv-configure-border-2">
          <div className="uv-configure-core" />
        </div>
      </div>
    </div>
  );
}
