const CACHE = "yussxy-v1";
const ICON_URL = "icon-192.png";
const BADGE_URL = "badge-xy-96.png";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.add("./")).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  if (e.request.mode !== "navigate") return;
  e.respondWith(fetch(e.request).catch(() => caches.match("./")));
});

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = { title: "Notifikasi", body: event.data ? event.data.text() : "" };
  }

  const title = data.title || "Notifikasi";
  const options = {
    body: data.body || "",
    icon: ICON_URL,
    badge: BADGE_URL,
    data: { url: data.url || "./" },
    vibrate: [200, 100, 200],
    tag: data.tag || ("yussxy-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6)),
    renotify: true
  };

  const image = data.image || data.foto;
  if (image) options.image = image;

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || "./", self.registration.scope).href;

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if (c.url === url && "focus" in c) return c.focus();
      }
      if (clients.openWindow) return clients.openWindow(url);
    })
  );
});
