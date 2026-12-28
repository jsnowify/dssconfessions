import { useEffect, useRef, useState } from "react";

// Draws the theme's outline around its parent at the parent's exact size.
export default function CardFrame({ theme, color, large = false }) {
  const ref = useRef(null);
  const [art, setArt] = useState(null);

  useEffect(() => {
    const host = ref.current.parentElement;
    let frames;
    let last = "";
    let active = true;
    const wide = matchMedia("(min-width: 768px)");
    const draw = () => {
      if (!frames || !active) return;
      const width = host.offsetWidth;
      const height = host.offsetHeight;
      if (!width || !height) return;
      const scale = large && wide.matches ? 1.2 : 1;
      let lines;
      if (theme === "notebook") {
        const text = host.querySelector(".read-text");
        const pitch = parseFloat(getComputedStyle(text).lineHeight) / scale;
        const top = text.offsetTop / scale;
        lines = { pitch, base: pitch * 0.77, mY: top, mB: top + text.offsetHeight / scale };
      }
      const key = [width, height, scale, lines?.pitch, lines?.mY, lines?.mB].join();
      if (key === last) return;
      last = key;
      const [shape, trim] = frames.cardFrame({
        theme, color, w: Math.round(width / scale), h: Math.round(height / scale), scale, lines,
      });
      setArt({ shape, trim, bleed: frames.FRAME_BLEED * scale, theme });
    };
    const observer = new ResizeObserver(draw);
    observer.observe(host);
    import("../../theme/frames").then((loaded) => {
      frames = loaded;
      draw();
    }, () => { /* The plain card stays readable without its outline. */ });
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [theme, color, large]);

  const box = art && { inset: -art.bleed, width: `calc(100% + ${art.bleed * 2}px)`, height: `calc(100% + ${art.bleed * 2}px)` };
  return (
    <>
      <span ref={ref} hidden />
      {art ? (
        <>
          <img className="card-frame" src={art.shape} style={box} alt="" />
          {art.trim && <img className="card-frame card-frame--trim" src={art.trim} style={box} alt="" />}
        </>
      ) : <span className="card-frame card-frame--waiting" />}
    </>
  );
}
