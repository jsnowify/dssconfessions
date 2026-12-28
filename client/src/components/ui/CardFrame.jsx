import { useEffect, useId, useRef, useState } from "react";

// Draws the theme's outline around its parent at the parent's exact size.
// `inline` puts it in the page, so it shows together with the card instead of
// after a separate image decode. Long feeds keep images, which move cheaper.
export default function CardFrame({ theme, color, large = false, inline = false }) {
  const prefix = "f" + useId().replace(/\W/g, "");
  const ref = useRef(null);
  const [art, setArt] = useState(null);

  useEffect(() => {
    const host = ref.current.parentElement;
    let frames;
    let last = "";
    let active = true;
    const wide = matchMedia("(min-width: 768px)");
    const draw = () => {
      if (!active) return;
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
      const options = { theme, color, w: Math.round(width / scale), h: Math.round(height / scale), scale, lines };
      const [shape, trim] = inline ? frames.inlineFrame(options, prefix) : frames.cardFrame(options);
      setArt({ shape, trim, bleed: frames.FRAME_BLEED * scale, theme });
    };
    const observer = new ResizeObserver(draw);
    import("../../theme/frames").then((loaded) => {
      frames = loaded;
      // The first call comes right after layout, before the card is painted.
      if (active) observer.observe(host);
    }, () => { /* The plain card stays readable without its outline. */ });
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [theme, color, large, inline, prefix]);

  const picture = (source, className) => inline
    ? <span className={className} style={box} aria-hidden="true" dangerouslySetInnerHTML={{ __html: source }} />
    : <img className={className} src={source} style={box} alt="" />;

  const box = art && { inset: -art.bleed, width: `calc(100% + ${art.bleed * 2}px)`, height: `calc(100% + ${art.bleed * 2}px)` };
  return (
    <>
      <span ref={ref} hidden />
      {art ? (
        <>
          {picture(art.shape, "card-frame")}
          {art.trim && picture(art.trim, "card-frame card-frame--trim")}
        </>
      ) : <span className="card-frame card-frame--waiting" />}
    </>
  );
}
