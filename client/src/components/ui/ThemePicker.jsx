import { useState } from "react";
import Doodle from "./Doodle";
import { COLORS, THEMES, THEME_GROUPS } from "../../theme/themes";

const Tick = () => (
  <span className="style-tick" aria-hidden="true">
    <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
  </span>
);

export default function ThemePicker({ theme, color, onTheme, onColor }) {
  const [group, setGroup] = useState(() => THEME_GROUPS.find(([, ids]) => ids.includes(theme))[0]);
  const ids = THEME_GROUPS.find(([name]) => name === group)[1];
  return (
    <section className="style-picker" aria-labelledby="style-heading">
      <h2 id="style-heading" className="form-section-title"><span>4</span> Style your card</h2>
      <p className="style-label" aria-live="polite"><strong>Theme</strong> {THEMES[theme].name}</p>
      <div className="style-groups" role="group" aria-label="Theme groups">
        {THEME_GROUPS.map(([name]) => (
          <button key={name} type="button" aria-pressed={group === name} className="style-group" onClick={() => setGroup(name)}>
            <span>{name}{group === name && <Doodle kind="underline" />}</span>
          </button>
        ))}
      </div>
      <fieldset className="style-options">
        <legend className="sr-only">{group} themes</legend>
        {ids.map((id) => (
          <label key={id} className="style-option">
            <input type="radio" name="card-theme" value={id} checked={theme === id} onChange={() => onTheme(id)} className="sr-only" />
            <span className="style-swatch">
              <img src={`/themes/thumbs/${id}.svg`} width="82" height="62" alt="" />
              {theme === id && <Tick />}
            </span>
            <span className="style-name">{THEMES[id].name}</span>
          </label>
        ))}
      </fieldset>
      {theme === "default" ? (
        <>
          <p className="style-label"><strong>Color</strong> {COLORS[color].name}</p>
          <fieldset className="style-options">
            <legend className="sr-only">Card color</legend>
            {Object.entries(COLORS).map(([id, { name, tint }]) => (
              <label key={id} className="style-option">
                <input type="radio" name="card-color" value={id} checked={color === id} onChange={() => onColor(id)} className="sr-only" />
                <span className="style-swatch style-swatch--color" style={{ "--tint": tint }}>
                  {color === id && <Tick />}
                </span>
                <span className="style-name">{name}</span>
              </label>
            ))}
          </fieldset>
        </>
      ) : <p className="style-label"><strong>Color</strong> {THEMES[theme].name} has its own colors.</p>}
    </section>
  );
}
