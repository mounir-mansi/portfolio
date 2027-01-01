// IndexNow : prévient Bing (et Yandex, Seznam, Naver) des pages nouvelles ou modifiées, sans attendre leur passage.
// Construire d'abord avec les données de la prod, pour que les pages projets et À propos soient prérendues comme en ligne :
//   PRERENDER_API=https://mandev.fr npm run build      (sous PowerShell : $env:PRERENDER_API="https://mandev.fr"; npm run build)
// Usage, après ce build et AVANT le déploiement :
//   npm run bing                   simulation : liste les pages changées, met à jour le sitemap (lastmod), n'envoie rien
//   npm run bing -- --envoyer      envoie à Bing les pages changées (après mise en ligne du fichier clé et du site)
//   npm run bing -- --envoyer --tout   envoie les 183 adresses du sitemap
// Une page est « changée » quand le HTML prérendu de dist/ n'a plus la même empreinte que dans scripts/pages-etat.json
// (les adresses de scripts et de feuilles de style hachées par Vite sont ignorées, sinon tout changerait à chaque build).
// lastmod du sitemap = date du dernier vrai changement de la page : Bing s'en sert pour décider quoi recrawler.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://mandev.fr";
const HOTE = "mandev.fr";
const ETAT = join(RACINE, "scripts", "pages-etat.json");
const SITEMAP = join(RACINE, "public", "sitemap.xml");
const DIST = join(RACINE, "dist");
const args = new Set(process.argv.slice(2));

const cle = readdirSync(join(RACINE, "public"))
  .map((f) => f.match(/^([0-9a-f]{32})\.txt$/))
  .filter(Boolean)
  .map((m) => m[1])[0];
if (!cle) throw new Error("fichier clé IndexNow absent de public/ (<32 caractères hexadécimaux>.txt)");
const adresseCle = `${SITE}/${cle}.txt`;

const sitemap = () => execFileSync("node", [join(RACINE, "scripts", "generate-sitemap.mjs")], { stdio: "pipe" });
const lireLoc = () => [...readFileSync(SITEMAP, "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

// adresse -> fichier prérendu : https://mandev.fr/fr/services -> dist/fr/services/index.html
const fichierDe = (url) => join(DIST, new URL(url).pathname.replace(/^\/|\/$/g, ""), "index.html");
const empreinte = (fichier) => {
  const html = readFileSync(fichier, "utf8").replace(/<(script|link)\b[^>]*\/assets\/[^>]*>(<\/script>)?/g, "");
  return createHash("sha256").update(html).digest("hex").slice(0, 16);
};

if (!existsSync(join(DIST, "fr", "index.html"))) throw new Error("dist/ absent : lancer « npm run build » d'abord");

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
  if (!avant || avant.hash !== h) { nouvelEtat[url] = { hash: h, lastmod: aujourdhui }; changees.push(url); }
  else nouvelEtat[url] = avant;
}
if (manquantes.length) console.warn(`ATTENTION : ${manquantes.length} adresse(s) du sitemap sans page prérendue dans dist/ (ignorées) :\n  ${manquantes.join("\n  ")}`);

writeFileSync(ETAT, JSON.stringify(nouvelEtat, null, 2) + "\n");
sitemap(); // réécrit le sitemap avec les lastmod
copyFileSync(SITEMAP, join(DIST, "sitemap.xml"));
console.log(`${locs.length} adresses, ${changees.length} nouvelles ou modifiées, sitemap.xml mis à jour (public/ et dist/).`);
if (changees.length && changees.length <= 30) console.log(changees.map((u) => `  ${u}`).join("\n"));

const aEnvoyer = args.has("--tout") ? locs.filter((u) => !manquantes.includes(u)) : changees;
if (!args.has("--envoyer")) {
  console.log(`Simulation : ${aEnvoyer.length} adresse(s) seraient envoyées. Relancer avec --envoyer après la mise en ligne.`);
  process.exit(0);
}
if (!aEnvoyer.length) { console.log("Rien à envoyer."); process.exit(0); }

// Le fichier clé doit répondre en ligne avec la clé exacte, sinon Bing refuse.
const test = await fetch(adresseCle);
if (!test.ok || (await test.text()).trim() !== cle) throw new Error(`${adresseCle} ne répond pas 200 avec la clé : déployer d'abord, puis relancer`);

for (let i = 0; i < aEnvoyer.length; i += 10000) {
  const lot = aEnvoyer.slice(i, i + 10000);
  const rep = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: HOTE, key: cle, keyLocation: adresseCle, urlList: lot }),
  });
  // 200 : reçu ; 202 : reçu, clé en cours de vérification ; 4xx : refusé (403 clé invalide, 422 adresses hors du domaine, 429 trop de demandes)
  console.log(`IndexNow : ${lot.length} adresse(s) -> HTTP ${rep.status}`);
  if (rep.status !== 200 && rep.status !== 202) throw new Error(`IndexNow a refusé l'envoi (HTTP ${rep.status}) : ${(await rep.text()).slice(0, 200)}`);
}
