// طلباتي: عامل الخدمة لإشعارات الطلبات الجديدة
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { title: "طلباتي", body: e.data ? e.data.text() : "" }; }
  const n = Number(d.count) || 0;
  e.waitUntil((async () => {
    if (self.navigator && self.navigator.setAppBadge) { try { n ? await self.navigator.setAppBadge(n) : await self.navigator.clearAppBadge(); } catch (_) {} }
    await self.registration.showNotification(d.title || "طلب جديد", {
      body: d.body || "",
      tag: d.tag || "order",
      renotify: true,
      requireInteraction: true,
      vibrate: [300, 120, 300, 120, 500],
      icon: "icon-192.png",
      badge: "icon-192.png",
      lang: "ar",
      dir: "rtl",
      data: { url: d.url || "./" }
    });
  })());
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "./";
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of all) {
      if (c.url.split("#")[0] === url.split("#")[0] && "focus" in c) { try { await c.navigate(url); } catch (_) {} return c.focus(); }
    }
    return self.clients.openWindow(url);
  })());
});
