/* Accent Familias · cartero (22/12/2026).
   1) Guarda la app en el móvil: se abre al instante, también sin cobertura (después se pone al día sola).
   2) Recibe los avisos aunque la app esté cerrada y SIEMPRE los enseña (si no, el iPhone deja de mandarlos). */
var V = "fam-2026-12-28.3", BASE = ["./", "index.html", "manifest.webmanifest", "manifest-estudiantes.webmanifest", "fam-192.png", "fam-180.png", "logo-accent.png", "logo-accent-blanco.png", "hoja-roja.png", "hoja-blanca.png"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(BASE.map(function (u) { return new Request(u, { cache: "reload" }); })); }).catch(function () {})); self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (l) { return Promise.all(l.filter(function (k) { return /^fam-\d/.test(k) && k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener("fetch", function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  /* 24/12 la página de la app: SIEMPRE la última versión si hay conexión (así nadie se queda con una vieja);
     si tarda más de 3 s o no hay cobertura, la guardada. Imágenes y demás: primero lo guardado. */
  if (u.origin === location.origin && u.pathname.indexOf(new URL("./", location.href).pathname) === 0) {
    var pag = r.mode === "navigate" || /\/(index\.html)?$/.test(u.pathname);
    e.respondWith(caches.open(V).then(function (c) {
      return c.match(r, { ignoreSearch: true }).then(function (g) {
        var red = fetch(pag ? new Request(r.url, { cache: "no-cache", credentials: "same-origin" }) : r).then(function (x) { if (x && x.ok) c.put(r.url.split("?")[0], x.clone()); return x; });
        if (!pag) return g || red.catch(function () { return g; });
        if (!g) return red;
        return Promise.race([red, new Promise(function (ok) { setTimeout(function () { ok(g); }, 3000); })]).catch(function () { return g; });
      });
    }));
    return;
  }
  /* letras de Google: se guardan la primera vez */
  if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(caches.open(V).then(function (c) { return c.match(r).then(function (g) { return g || fetch(r).then(function (x) { c.put(r, x.clone()); return x; }); }); }));
});
self.addEventListener("push", function (e) {
  var d = {};
  try { var j = e.data ? e.data.json() : {}; d = j.data || (j.notification ? { t: j.notification.title, b: j.notification.body } : j) || {}; } catch (x) { d = {}; }
  var ir = /^(chat|hoy|av|cla|wr|rep)$/.test(d.ir) ? d.ir : "hoy";   /* 27/12 «rep»: la pestaña Reports */   /* 27/12 «wr»: el resumen del curso (antes acababa en «hoy» y no se abría) */
  /* 27/12 el numerito del icono (iPhone): los avisos del chat traen cuántos mensajes de la academia hay sin leer */
  if (d.bd !== undefined && d.bd !== "" && self.navigator && self.navigator.setAppBadge) { var nb = parseInt(d.bd, 10) || 0; try { e.waitUntil((nb > 0 ? self.navigator.setAppBadge(Math.min(nb, 999)) : self.navigator.clearAppBadge()).catch(function () {})); } catch (x) {} }
  e.waitUntil(self.registration.showNotification(d.t || "Accent", { body: d.b || "", icon: "fam-192.png", badge: "fam-192.png", tag: d.tag || "fam", renotify: true, data: { ir: ir } })
    .then(function () { return self.clients.matchAll({ type: "window" }); })
    .then(function (l) { l.forEach(function (c) { try { c.postMessage({ accent: "fam", ir: "", tag: d.tag || "" }); } catch (x) {} }); }));
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var ir = (e.notification.data || {}).ir || "hoy";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (l) {
    for (var i = 0; i < l.length; i++) { if ("focus" in l[i]) { try { l[i].postMessage({ accent: "fam", ir: ir }); } catch (x) {} return l[i].focus(); } }
    return self.clients.openWindow("./?ir=" + ir);
  }));
});
