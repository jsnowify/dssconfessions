import { api } from "../hooks";

const KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY?.trim();
const STORAGE = "push-choices";

// iPhone and iPad allow notifications only from the installed app.
export const needsInstall = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
    ? !window.matchMedia("(display-mode: standalone)").matches
    : false;

export const canNotify = () =>
  Boolean(KEY) &&
  (needsInstall() ||
    ("serviceWorker" in navigator && "PushManager" in window && "Notification" in window));

function readChoices() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE));
    return { newPosts: saved?.newPosts === true, watch: Array.isArray(saved?.watch) ? saved.watch : [] };
  } catch {
    return { newPosts: false, watch: [] };
  }
}

export function isOn(confessionId) {
  if (!("Notification" in window) || Notification.permission !== "granted") return false;
  const choices = readChoices();
  return confessionId ? choices.watch.includes(confessionId) : choices.newPosts;
}

async function subscribe() {
  const registration = await navigator.serviceWorker.register("/sw.js");
  await navigator.serviceWorker.ready;
  const existing = await registration.pushManager.getSubscription();
  const options = {
    userVisibleOnly: true,
    applicationServerKey: Uint8Array.from(
      atob(KEY.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0),
    ),
  };
  try {
    return await registration.pushManager.subscribe(options);
  } catch (error) {
    // The site's keys changed since this browser subscribed.
    if (!existing || error.name !== "InvalidStateError") throw error;
    await existing.unsubscribe();
    return registration.pushManager.subscribe(options);
  }
}

// Call from a tap: browsers ignore permission requests made any other way.
export async function setNotify(on, confessionId) {
  if (on && (await Notification.requestPermission()) !== "granted") {
    throw Object.assign(new Error("blocked"), { blocked: true });
  }
  const subscription = await subscribe();
  const { data } = await api.post("/api/push", {
    subscription: subscription.toJSON(),
    ...(confessionId ? { confessionId, watch: on } : { newPosts: on }),
  });
  const choices = readChoices();
  if (confessionId) {
    choices.watch = choices.watch.filter((id) => id !== confessionId);
    if (on) choices.watch.push(confessionId);
  } else {
    choices.newPosts = on;
  }
  try {
    localStorage.setItem(STORAGE, JSON.stringify(choices));
  } catch {
    /* The server already has the choice. */
  }
  if (!data.active) await subscription.unsubscribe();
}
