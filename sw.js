/* Accent · avisos al móvil (Autia Consulting).
   Recibe los avisos aunque la app esté cerrada y SIEMPRE los enseña en pantalla
   (si un aviso no se enseña, el iPhone acaba cortando los avisos de la app). */
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("push", function (e) {
  var d = {};
  try { var j = e.data ? e.data.json() : {}; d = j.data || (j.notification ? { t: j.notification.title, b: j.notification.body } : j) || {}; } catch (x) { d = {}; }
  var tag = d.tag ? String(d.tag) : undefined;
  e.waitUntil(self.registration.showNotification(d.t || "Accent", { body: d.b || "", icon: "accent-192.png", tag: tag, renotify: !!tag, data: { url: "./" } }));
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (l) {
    for (var i = 0; i < l.length; i++) { if ("focus" in l[i]) return l[i].focus(); }
    return self.clients.openWindow("./");
  }));
});
