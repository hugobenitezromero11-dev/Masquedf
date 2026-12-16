/**
 * Avisa a Bing (y a los buscadores que usan IndexNow) de las URLs del sitemap
 * después de cada publicación. Lo ejecuta Workers Builds tras el deploy.
 * Nunca hace fallar el despliegue.
 */
const HOST = "masquedf.es";
const KEY = "d9c4318dd91f8224f39dbe50592e9b01";

try {
  await new Promise((r) => setTimeout(r, 15000)); // que el deploy ya esté sirviendo
  const xml = await (await fetch(`https://${HOST}/sitemap.xml`)).text();
  const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).slice(0, 10000);
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }),
  });
  console.log(`[indexnow] ${urlList.length} URLs → ${res.status}`);
} catch (err) {
  console.log("[indexnow] no se pudo avisar:", err?.message ?? err);
}
