/**
 * Avisa a Bing (y a los buscadores que usan IndexNow) de las URLs del sitemap
 * después de cada publicación. Lo ejecuta Workers Builds tras el deploy.
 * Nunca hace fallar el despliegue.
 */
const HOST = "masquedf.es";
// Clave nueva: Bing seguía rechazando la anterior («UserForbiddedToAccessSite»).
const KEY = "a5cb61331bb87cac2b324517bd3e078c";

try {
  await new Promise((r) => setTimeout(r, 15000)); // que el deploy ya esté sirviendo
  const xml = await (await fetch(`https://${HOST}/sitemap.xml`)).text();
  const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).slice(0, 10000);
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }),
  });
  const detail = res.ok ? "" : ` ${(await res.text()).slice(0, 300)}`;
  console.log(`[indexnow] ${urlList.length} URLs → ${res.status}${detail}`);
} catch (err) {
  console.log("[indexnow] no se pudo avisar:", err?.message ?? err);
}
