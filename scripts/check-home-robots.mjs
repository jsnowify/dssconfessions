// Check production responses before any client-side metadata changes.
const paths = ["/", "/?utm_source=test"];
for (const key of ["to", "search", "id", "confession"]) {
  paths.push(`/?${key}=Sample`, `/?${key}=`);
}

await Promise.all(paths.map(async path => {
  try {
    const response = await fetch(new URL(path, "https://sayit-loud.vercel.app"), {
      redirect: "manual", signal: AbortSignal.timeout(30000),
    });
    const header = response.headers.get("x-robots-tag") || "";
    const html = await response.text();
    const robots = html.match(/<meta\b[^>]*name=["']robots["'][^>]*>/gi) || [];
    const privateQuery = /^\/\?(to|search|id|confession)=/.test(path);
    const directives = header.toLowerCase().split(",").map(value => value.trim());
    const valid = response.status === 200 && response.headers.get("content-type")?.includes("text/html") &&
      (privateQuery ? directives.includes("noindex") && directives.includes("nofollow")
        : !/\b(noindex|none)\b/i.test([header, ...robots].join(" ")));
    console.log(valid ? "PASS" : "FAIL", path, response.status, header || "(no X-Robots-Tag)");
    if (!valid) process.exitCode = 1;
  } catch (error) {
    console.error("FAIL", path, error.message);
    process.exitCode = 1;
  }
}));
