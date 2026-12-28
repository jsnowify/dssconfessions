import React from "react";

// Figma 01 / Signature, node 3:12. Lettering is outlined in the SVG.
export function LogoMark({ size = 32, className = "", decorative = true }) {
  return (
    <img
      src="/logo.svg"
      width={size}
      height={size}
      loading="lazy"
      alt={decorative ? "" : "Say It Loud"}
      className={`logo-mark shrink-0 select-none object-contain ${className}`}
    />
  );
}

export default function Logo({
  variant = "header",
  size,
  className = "",
  showTagline = false,
}) {
  if (variant === "mark-only") {
    return <LogoMark size={size || 32} className={className} decorative={false} />;
  }

  if (variant === "stacked") {
    return (
      <div className={`inline-flex flex-col items-center gap-2 text-center group ${className}`}>
        <LogoMark size={size || 56} decorative={true} />
        <div>
          <span className="font-script font-bold text-3xl md:text-4xl text-(--ink) block leading-none">
            Say It Loud
          </span>
          {showTagline && (
            <span className="text-meta font-medium text-(--primary) uppercase tracking-wider block mt-1">
              Some things are easier to say with a song.
            </span>
          )}
        </div>
      </div>
    );
  }

  if (variant === "footer") {
    return (
      <div className={`inline-flex items-center gap-2 group ${className}`}>
        <LogoMark size={size || 24} decorative={true} />
        <span className="font-script font-bold text-2xl text-(--ink) leading-none">
          Say It Loud
        </span>
      </div>
    );
  }

  // Default: "header"
  return (
    <div className={`inline-flex items-center gap-2.5 group ${className}`}>
      <span className="font-script font-bold text-3xl text-(--ink) leading-none">
        say it loud
      </span>
    </div>
  );
}
