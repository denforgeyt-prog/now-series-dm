// Mostra le notifiche di Now Series TV
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("push", e => e.waitUntil((async () => {
  let serie = [];
  try {
    const r = await (await caches.open("ns-notifiche")).match("stato");
    if (r) serie = await r.json();
  } catch (err) {}
  const a = list => list[Math.floor(Math.random() * list.length)];
  const messaggi = [
    "Ti annoi? Gira la roulette e via!",
    "Divano pronto? Manca solo la serie.",
    "Qual è la tua serie preferita? Scoprilo con le sfide!",
    "Stasera cosa si guarda? Lascia decidere alla roulette."
  ];
  if (serie.length) {
    const s = a(serie);
    messaggi.push("Continua la serie che stai guardando!", s + " ti aspetta!", "Un altro episodio di " + s + "?");
  }
  await self.registration.showNotification("Now Series TV", { body: a(messaggi), icon: "icon-192.png" });
})()));

self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil((async () => {
    const aperte = await self.clients.matchAll({ type: "window" });
    return aperte.length ? aperte[0].focus() : self.clients.openWindow("./");
  })());
});
