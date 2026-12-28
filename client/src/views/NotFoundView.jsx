import "./editorial.css";

export default function NotFoundView() {
  return (
    <article className="editorial text-center">
      <h1 className="font-script font-bold">This page skipped a track</h1>
      <p className="text-body-lg">We couldn’t find it. The link may be mistyped, or the page may have moved.</p>
      <div className="flex flex-wrap justify-center gap-3 mt-6">
        <a className="btn btn-primary px-6 py-3.5 text-button font-bold no-underline" href="/">Go to Home</a>
        <a className="btn btn-paper px-6 py-3.5 text-button font-bold no-underline" href="/browse">Browse Stories</a>
      </div>
    </article>
  );
}
