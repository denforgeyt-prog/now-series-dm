// Mostra le notifiche di Now Series TV
const SERVER = "https://ancient-snow-fe52.denforgeyt.workers.dev";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

// C'è un consiglio di un amico in attesa per questo telefono?
async function consiglio() {
  try {
    const sub = await self.registration.pushManager.getSubscription();
    const r = await fetch(SERVER + "/push-info", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ endpoint: sub.endpoint }) });
    const j = await r.json();
    return j.sender || j.ceoLike ? j : null;
  } catch (err) { return null; }
}

self.addEventListener("push", e => e.waitUntil((async () => {
  const c = await consiglio();
  if (c && c.ceoLike) return self.registration.showNotification("❤️ Piaciuta al CEO!",
    { body: "La tua recensione di " + c.title + " è piaciuta al CEO dell'app.", icon: "icon-192.png" });
  if (c) return self.registration.showNotification("🍿 " + c.sender + (c.movie ? " ti ha consigliato un film" : " ti ha consigliato una serie"),
    { body: c.title + ": vai subito a scoprirla!", icon: "icon-192.png" });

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
