// Notifications only. This worker never intercepts or caches page requests.
self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data?.json() || {};
  } catch {
    // Still show something: browsers revoke permission after silent pushes.
  }
  const reply = data.type === "reply";
  event.waitUntil(
    self.registration.showNotification(
      reply ? "Someone replied with a song" : "A new confession just dropped",
      {
        body: reply ? "Open the confession to hear it." : "Tap to read it and hear the song.",
        icon: "/icon-192.png?v=sil-3",
        badge: "/favicon-32.png",
        // New confessions replace each other instead of piling up.
        tag: reply ? data.url : "new-confession",
        renotify: reply,
        data: { url: data.url },
      },
    ),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || "/", self.location.origin);
  if (url.origin === self.location.origin) event.waitUntil(self.clients.openWindow(url.href));
});
