/* Accent · avisos al móvil (Autia Consulting).
   Recibe los avisos aunque la app esté cerrada y SIEMPRE los enseña en pantalla
   (si un aviso no se enseña, el iPhone acaba cortando los avisos de la app). */
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("push", function (e) {
  var d = {};
  try { var j = e.data ? e.data.json() : {}; d = j.data || (j.notification ? { t: j.notification.title, b: j.notification.body } : j) || {}; } catch (x) { d = {}; }
  var tag = d.tag ? String(d.tag) : undefined;
  var ir = { tipo: String(d.tipo || ""), tag: String(d.tag || "") };
  e.waitUntil(self.registration.showNotification(d.t || "Accent", { body: d.b || "", icon: "accent-192.png", tag: tag, renotify: !!tag, data: { url: "./?ir=" + encodeURIComponent(ir.tipo + "|" + ir.tag), ir: ir } }));
});
/* al tocar el aviso: se abre (o se trae delante) la app y va justo a lo que avisa */
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var dt = e.notification.data || {}, ir = dt.ir || { tipo: "", tag: "" };
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (l) {
    for (var i = 0; i < l.length; i++) { if ("focus" in l[i]) { try { l[i].postMessage({ accent: "ir", tipo: ir.tipo, tag: ir.tag }); } catch (x) {} return l[i].focus(); } }
    return self.clients.openWindow(dt.url || "./");
  }));
});
