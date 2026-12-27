/* Accent · avisos al móvil.
   Recibe los avisos aunque la app esté cerrada y SIEMPRE los enseña en pantalla
   (si un aviso no se enseña, el iPhone acaba cortando los avisos de la app). */
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("push", function (e) {
  var d = {};
  try { var j = e.data ? e.data.json() : {}; d = j.data || (j.notification ? { t: j.notification.title, b: j.notification.body } : j) || {}; } catch (x) { d = {}; }
  var tag = d.tag ? String(d.tag) : undefined;
  var ir = { tipo: String(d.tipo || ""), tag: String(d.tag || "") };
  var acu = { dv: String(d.dv || ""), ac: String(d.ac || "") };
  /* 27/12 el numerito del icono (iPhone): los avisos de administración traen cuántos mensajes de Chats hay sin leer */
  var pb = Promise.resolve();
  if (d.bd !== undefined && d.bd !== "" && self.navigator && self.navigator.setAppBadge) { var nb = parseInt(d.bd, 10) || 0; try { pb = (nb > 0 ? self.navigator.setAppBadge(Math.min(nb, 999)) : self.navigator.clearAppBadge()).catch(function () {}); } catch (x) {} }
  e.waitUntil(pb);
  e.waitUntil(self.registration.showNotification(d.t || "Accent", { body: d.b || "", icon: "accent-192.png", tag: tag, renotify: !!tag, data: { url: "./?ir=" + encodeURIComponent(ir.tipo + "|" + ir.tag), ir: ir, acu: acu } })
    .then(function () { return acuse(acu, "mostrado", ir.tag); })
    .then(function () { return self.clients.matchAll({ type: "window" }); })
    .then(function (l) { (l || []).forEach(function (c) { try { c.postMessage({ accent: "push", tipo: ir.tipo, tag: ir.tag }); } catch (x) {} }); }));   /* 27/12 la app abierta se pone al día al momento (Chats y su numerito) */
});
/* le dice a la app que el aviso ha salido en pantalla (o que lo han tocado): así administración sabe si a cada uno le llegan */
function acuse(acu, ev, tag) {
  if (!acu || !/^dv_[A-Za-z0-9]{8,40}$/.test(acu.dv) || !/^https:\/\/script\.google\.com\/macros\/s\/[^\s"]+\/exec$/.test(acu.ac)) return Promise.resolve();
  return fetch(acu.ac, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ op: "acuse", dv: acu.dv, ev: ev, tag: String(tag || "").slice(0, 60) }) }).catch(function () {});
}
/* al tocar el aviso: se abre (o se trae delante) la app y va justo a lo que avisa */
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var dt = e.notification.data || {}, ir = dt.ir || { tipo: "", tag: "" };
  e.waitUntil(acuse(dt.acu, "tocado", ir.tag));
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (l) {
    for (var i = 0; i < l.length; i++) { if ("focus" in l[i]) { try { l[i].postMessage({ accent: "ir", tipo: ir.tipo, tag: ir.tag }); } catch (x) {} return l[i].focus(); } }
    return self.clients.openWindow(dt.url || "./");
  }));
});
