// IndexNow : prévient Bing (et Yandex, Seznam, Naver) des pages nouvelles ou modifiées, sans attendre leur passage.
//
// MODE SERVEUR (automatique) : « node scripts/indexnow.mjs --serveur », appelé à la fin du bloc de déploiement du VPS, après le build.
//   - compare le HTML prérendu de dist/ à ~/indexnow-etat.json (hors de git : ne gêne jamais « git pull ») ;
//   - écrit dist/sitemap.xml avec les vraies dates lastmod ;
//   - envoie à Bing les seules pages changées (rien si aucune) ;
//   - ne fait JAMAIS échouer le déploiement : une erreur s'affiche en avertissement, code de sortie 0.
//   Premier passage : l'état est repris de scripts/pages-etat.json (dates déjà commitées).
//
// MODE PC (manuel) : construire d'abord avec les données de la prod, pour que les pages projets et À propos soient prérendues comme en ligne :
//   PRERENDER_API=https://mandev.fr npm run build      (sous PowerShell : $env:PRERENDER_API="https://mandev.fr"; npm run build)
//   npm run bing                       simulation : liste les pages changées, met à jour public/sitemap.xml, n'envoie rien
//   npm run bing -- --envoyer          envoie les pages changées
//   npm run bing -- --envoyer --tout   envoie toutes les adresses du sitemap
//
// Une page est « changée » quand le HTML prérendu n'a plus la même empreinte que dans l'état
// (les adresses de scripts et de feuilles de style hachées par Vite sont ignorées, sinon tout changerait à chaque build).
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://mandev.fr";
const HOTE = "mandev.fr";
const ETAT_DEPOT = join(RACINE, "scripts", "pages-etat.json");
const DIST = join(RACINE, "dist");
const SITEMAP_DIST = join(DIST, "sitemap.xml");
const args = new Set(process.argv.slice(2));
const SERVEUR = args.has("--serveur");
const ETAT = SERVEUR ? process.env.INDEXNOW_ETAT || join(homedir(), "indexnow-etat.json") : ETAT_DEPOT;

// adresse -> fichier prérendu : https://mandev.fr/fr/services -> dist/fr/services/index.html
const fichierDe = (url) => join(DIST, new URL(url).pathname.replace(/^\/|\/$/g, ""), "index.html");
const empreinte = (fichier) => {
  const html = readFileSync(fichier, "utf8").replace(/<(script|link)\b[^>]*\/assets\/[^>]*>(<\/script>)?/g, "");
  return createHash("sha256").update(html).digest("hex").slice(0, 16);
};
// Le sitemap est toujours généré vers dist/ (jamais dans public/ sur le serveur : fichier suivi par git)
const sitemap = () => execFileSync("node", [join(RACINE, "scripts", "generate-sitemap.mjs")], {
  stdio: "pipe",
  env: { ...process.env, SITEMAP_SORTIE: SITEMAP_DIST, SITEMAP_ETAT: ETAT },
});
const lireLoc = () => [...readFileSync(SITEMAP_DIST, "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

async function principal() {
  const cle = readdirSync(join(RACINE, "public")).map((f) => f.match(/^([0-9a-f]{32})\.txt$/)).filter(Boolean).map((m) => m[1])[0];
  if (!cle) throw new Error("fichier clé IndexNow absent de public/ (<32 caractères hexadécimaux>.txt)");
  const adresseCle = `${SITE}/${cle}.txt`;
  if (!existsSync(join(DIST, "fr", "index.html"))) throw new Error("dist/ absent : lancer « npm run build » d'abord");

  // Premier passage sur le serveur : reprendre les dates déjà commitées
  if (SERVEUR && !existsSync(ETAT) && existsSync(ETAT_DEPOT)) copyFileSync(ETAT_DEPOT, ETAT);

  sitemap(); // liste à jour des adresses (lastmod de l'état précédent)
  const etat = existsSync(ETAT) ? JSON.parse(readFileSync(ETAT, "utf8")) : {};
  const aujourdhui = new Date().toISOString().slice(0, 10);
  const locs = lireLoc();
  const changees = [];
  const manquantes = [];
  const nouvelEtat = {};
  for (const url of locs) {
    const f = fichierDe(url);
    if (!existsSync(f)) { manquantes.push(url); continue; }
    const h = empreinte(f);
    const avant = etat[url];
    if (!avant || avant.hash !== h) { nouvelEtat[url] = { hash: h, lastmod: aujourdhui, envoye: false }; changees.push(url); }
    else nouvelEtat[url] = avant;
  }
  if (manquantes.length) console.warn(`ATTENTION : ${manquantes.length} adresse(s) du sitemap sans page prérendue dans dist/ (ignorées) :\n  ${manquantes.join("\n  ")}`);

  writeFileSync(ETAT, JSON.stringify(nouvelEtat, null, 2) + "\n");
  sitemap(); // réécrit le sitemap avec les lastmod
  if (!SERVEUR) copyFileSync(SITEMAP_DIST, join(RACINE, "public", "sitemap.xml"));
  console.log(`${locs.length} adresses, ${changees.length} nouvelles ou modifiées, dist/sitemap.xml à jour${SERVEUR ? "" : " (et public/sitemap.xml)"}.`);
  if (changees.length && changees.length <= 30) console.log(changees.map((u) => `  ${u}`).join("\n"));

  // Pages à envoyer : les changées de ce passage + celles dont un envoi précédent a échoué (envoye === false ; absent = déjà envoyé)
  const enAttente = locs.filter((u) => nouvelEtat[u]?.envoye === false);
  const aEnvoyer = args.has("--tout") ? locs.filter((u) => !manquantes.includes(u)) : enAttente;
  if (!SERVEUR && !args.has("--envoyer")) {
    console.log(`Simulation : ${aEnvoyer.length} adresse(s) seraient envoyées. Relancer avec --envoyer après la mise en ligne.`);
    return;
  }
  if (!aEnvoyer.length) { console.log("IndexNow : rien à envoyer."); return; }

  // Le fichier clé doit répondre en ligne avec la clé exacte, sinon Bing refuse.
  const test = await fetch(adresseCle, { signal: AbortSignal.timeout(10000) });
  if (!test.ok || (await test.text()).trim() !== cle) throw new Error(`${adresseCle} ne répond pas 200 avec la clé : déployer d'abord, puis relancer`);

  for (let i = 0; i < aEnvoyer.length; i += 10000) {
    const lot = aEnvoyer.slice(i, i + 10000);
    const rep = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: HOTE, key: cle, keyLocation: adresseCle, urlList: lot }),
      signal: AbortSignal.timeout(15000),
    });
    // 200 : reçu ; 202 : reçu, clé en cours de vérification ; 4xx : refusé (403 clé invalide, 422 adresses hors du domaine, 429 trop de demandes)
    console.log(`IndexNow : ${lot.length} adresse(s) -> HTTP ${rep.status}`);
    if (rep.status !== 200 && rep.status !== 202) throw new Error(`IndexNow a refusé l'envoi (HTTP ${rep.status}) : ${(await rep.text()).slice(0, 200)}`);
    for (const u of lot) if (nouvelEtat[u]) nouvelEtat[u].envoye = true;
    writeFileSync(ETAT, JSON.stringify(nouvelEtat, null, 2) + "\n");
  }
}

try {
  await principal();
} catch (e) {
  if (!SERVEUR) throw e;
  // Sur le serveur : un problème IndexNow ne doit jamais faire échouer le déploiement. Les pages changées seront renvoyées
  // au prochain déploiement seulement si l'état n'a pas été écrit ; sinon Bing les reprend via le sitemap.
  console.warn(`AVERTISSEMENT IndexNow (le déploiement reste réussi) : ${e.message}`);
}
