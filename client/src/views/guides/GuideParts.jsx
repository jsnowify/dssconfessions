import { CREATOR_INFO } from "../../seo/identity";
import { LINK_TEXT, RELATED } from "../../content/related";

export function Breadcrumb({ label }) {
  return (
    <nav aria-label="Breadcrumb" className="text-body-sm mb-4">
      <a className="inline-flex items-center min-h-11" href="/">Home</a>
      <span aria-hidden="true"> / </span>
      <span aria-current="page">{label}</span>
    </nav>
  );
}

export function Byline({ dateModified, lang }) {
  return (
    <p className="text-meta text-(--ink-soft)">
      {lang === "tl" ? "Isinulat ni" : "By"} <a href="/about">{CREATOR_INFO.name}</a>. {lang === "tl" ? "Huling binago:" : "Updated"} <time dateTime={dateModified}>
        {new Date(dateModified).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" })}
      </time>
    </p>
  );
}

export function Related({ path, lang }) {
  return (
    <nav aria-labelledby="related-heading" className="editorial-related">
      <h2 id="related-heading">{lang === "tl" ? "Basahin mo rin" : "Related songs and guides"}</h2>
      <ul>
        {RELATED[path].map((href) => (
          <li key={href} lang={lang && href !== path ? "en" : undefined}><a className="inline-flex min-h-11 items-center" href={href}>{LINK_TEXT[href]}</a></li>
        ))}
      </ul>
    </nav>
  );
}
