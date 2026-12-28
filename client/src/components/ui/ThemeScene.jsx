const DESKTOP = "(min-width: 1024px)";

function Layer({ folder, layer, suffix = "", type, className, style }) {
  return (
    <picture>
      <source media={DESKTOP} srcSet={`${folder}/d-${layer}${suffix}.${type}`} />
      <img className={className} style={style} src={`${folder}/m-${layer}${suffix}.${type}`} alt="" decoding="async" />
    </picture>
  );
}

// Hanging decorations. Flipped copies continue the garland past the drawing's edge.
export function ThemeSky({ theme }) {
  if (theme.id === "notebook") return (
    <div className="scene-layer scene-sky scene-paper" style={theme.rule && { "--rule": theme.rule }} aria-hidden="true">
      <Layer folder={theme.folder} layer="sky" type="svg" className="scene-art" />
      <Garland theme={theme} />
    </div>
  );
  if (theme.plain || theme.id === "vinyl") return null;
  return (
    <div className="scene-layer scene-sky" aria-hidden="true">
      <Layer folder={theme.folder} layer="sky" type="svg" className="scene-art" />
      {theme.bunting && <Garland theme={theme} />}
    </div>
  );
}

function Garland({ theme }) {
  return ["left", "right"].map((side) => (
    <div key={side} className={`scene-garland scene-garland--${side}`} style={{ "--bunting": theme.bunting / 1280 }}>
      <Layer folder={theme.folder} layer="sky" type="svg" className="scene-art" />
    </div>
  ));
}

// The ground and landmarks, lined up with the bottom edge of the card.
export function ThemeLand({ theme }) {
  const art = theme.plain ? null : { folder: theme.folder, layer: "art", type: "svg" };
  const ground = { folder: theme.folder, layer: "ground", suffix: theme.groundSuffix, type: "webp" };
  return (
    <div
      className="scene-layer scene-land"
      aria-hidden="true"
      style={{ "--land-d": (theme.land - 734) / 1280, "--land-m": (theme.landPhone - 694) / 390 }}
    >
      <Layer {...ground} className="scene-ground scene-ground--left" />
      <Layer {...ground} className="scene-ground scene-ground--right" />
      <Layer {...ground} className="scene-ground" />
      {theme.city && <Layer {...art} className="scene-art scene-city scene-city--left" />}
      {theme.city && <Layer {...art} className="scene-art scene-city scene-city--right" />}
      {art && <Layer {...art} className="scene-art" />}
    </div>
  );
}
