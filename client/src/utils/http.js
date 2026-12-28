// A small JSON client over fetch. Failed requests throw an error shaped like
// { response: { status, data } }, or { code: "ECONNABORTED" } after a timeout.
const baseURL = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/+$/, "") || "";

export const isCancel = (error) => error?.name === "AbortError";

async function request({ url, method = "GET", params, data, headers, signal, timeout = 35000 }) {
  const query = new URLSearchParams(Object.entries(params || {}).filter(([, value]) => value != null)).toString();
  const controller = new AbortController();
  const cancel = () => controller.abort();
  if (signal?.aborted) cancel();
  signal?.addEventListener("abort", cancel, { once: true });
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    cancel();
  }, timeout);
  try {
    const response = await fetch(baseURL + url + (query ? "?" + query : ""), {
      method: method.toUpperCase(),
      headers: { Accept: "application/json", ...(data === undefined ? {} : { "Content-Type": "application/json" }), ...headers },
      body: data === undefined ? undefined : JSON.stringify(data),
      signal: controller.signal,
    });
    const text = await response.text();
    let body = text;
    try { body = JSON.parse(text); } catch { /* An error page is not JSON. */ }
    if (response.ok) return { data: body, status: response.status };
    throw Object.assign(new Error("Request failed with status " + response.status), {
      response: { status: response.status, data: body },
    });
  } catch (error) {
    if (timedOut) throw Object.assign(new Error("Request timed out"), { code: "ECONNABORTED" });
    throw error;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", cancel);
  }
}

export const api = {
  request,
  get: (url, options) => request({ ...options, url }),
  post: (url, data, options) => request({ ...options, url, data, method: "POST" }),
};
