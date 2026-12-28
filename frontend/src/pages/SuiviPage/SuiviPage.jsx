import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import Layout from "../../components/Layout/Layout";
import usePageTitle from "../../utils/usePageTitle";
import useNoindex from "../../utils/useNoindex";
import { apiFetch } from "../../utils/api";
import { CONTACT_EMAIL, CONTACT_PHONE_DISPLAY, CONTACT_PHONE_HREF } from "../../utils/contactInfo";
import { LEGAL } from "../../data/legal";
import FormElements from "./FormElements";
import ValidationEtape from "./ValidationEtape";
import "./SuiviPage.css";

// Page /fr/suivi?c=… : le client suit l'avancement de son projet, sans compte.
// Le lien « c » est fabriqué par Mounir (backend/scripts/lien-suivi.js) ; l'état de chaque étape est dans backend/data/suivi/<client>.json.
// Français seulement, jamais indexée.

const LIBELLES = { fait: "Fait", encours: "En cours", client: "À vous de jouer", avenir: "À venir" };

const dateLongue = (iso) => {
  const d = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? new Date(`${iso}T12:00:00`) : null;
  return d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "";
};

export default function SuiviPage() {
  const { lang = "fr" } = useParams();
  const [params] = useSearchParams();
  const lien = params.get("c");
  const [etat, setEtat] = useState(lien ? "chargement" : "invalide"); // chargement | pret | invalide | erreur
  const [suivi, setSuivi] = useState(null);
  const [message, setMessage] = useState("");
  const lance = useRef(false);
  const [ouvert, setOuvert] = useState(() => typeof window !== "undefined" && window.location.hash === "#elements"); // formulaire replié par défaut

  usePageTitle("Suivi de votre projet");
  useNoindex();

  useEffect(() => {
    if (!lien || lance.current) return;
    lance.current = true;
    (async () => {
      try {
        const res = await apiFetch("/api/suivi", { method: "POST", body: JSON.stringify({ c: lien }) });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.phases) {
          setMessage(data.error || "Le suivi n'a pas pu être chargé.");
          setEtat(res.status === 400 ? "invalide" : "erreur");
          return;
        }
        setSuivi(data);
        setEtat("pret");
      } catch {
        setMessage("Impossible de joindre le serveur. Vérifiez votre connexion et réessayez.");
        setEtat("erreur");
      }
    })();
  }, [lien]);

  const aFaire = suivi ? suivi.phases.flatMap((p) => p.etapes).filter((e) => e.statut === "client") : [];
  const autresAFaire = aFaire.some((e) => e.id !== "elements" && !e.validable);
  const pct = suivi && suivi.total ? Math.round((suivi.faites / suivi.total) * 100) : 0;
  const maj = suivi ? dateLongue(suivi.maj) : "";
  const formAAfficher = Boolean(suivi && (suivi.elementsModifiable || suivi.elements));

  return (
    <Layout>
      <header className="page-head container suivi-head">
        <p className="eyebrow">Suivi de projet</p>
        <h1 className="page-title">{suivi ? suivi.nom : "Suivi de votre projet"}</h1>
        {etat === "chargement" && <p className="page-intro" role="status">Chargement…</p>}
        {etat === "pret" && suivi.message && <p className="page-intro">{suivi.message}</p>}
      </header>

      <div className="page-body container suivi-body">
        {etat === "pret" && (
          <>
            <div className="suivi-avance" role="group" aria-label="Avancement global">
              <p className="suivi-avance-texte">
                <strong>{suivi.faites}</strong> étape{suivi.faites > 1 ? "s" : ""} sur {suivi.total} terminée{suivi.faites > 1 ? "s" : ""}
                {maj && <span> · mis à jour le {maj}</span>}
              </p>
              <div className="suivi-barre" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
                <span style={{ width: `${pct}%` }} />
              </div>
            </div>

            {aFaire.length > 0 && (
              <section className="suivi-action" aria-labelledby="suivi-action-titre">
                <h2 id="suivi-action-titre">À vous de jouer</h2>
                <ul>
                  {aFaire.map((e) => (
                    <li key={e.id}>
                      <strong>{e.titre}</strong>
                      {e.aFaire && <span>{e.aFaire}</span>}
                      {e.lien && <a href={e.lien} target="_blank" rel="noopener noreferrer">Ouvrir la maquette</a>}
                    </li>
                  ))}
                </ul>
                {autresAFaire && (
                  <p>
                    Répondez-moi par e-mail à <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>, je m'occupe du reste.
                  </p>
                )}
              </section>
            )}

            {suivi.phases.map((p) => (
              <section className="suivi-phase" key={p.titre} aria-labelledby={`ph-${p.titre}`}>
                <h2 id={`ph-${p.titre}`}>{p.titre}</h2>
                <ol>
                  {p.etapes.map((e) => {
                    const contenu = (
                      <>
                        <span className="suivi-pastille" aria-hidden="true">{e.statut === "fait" ? "✓" : ""}</span>
                        <span className="suivi-etape-texte">
                          <span className="suivi-etape-titre">{e.titre}</span>
                          {(e.note || e.date) && <span className="suivi-etape-note">{e.note || dateLongue(e.date)}</span>}
                        </span>
                        <span className="suivi-etat">{LIBELLES[e.statut]}</span>
                      </>
                    );
                    // « Éléments à me fournir » : la ligne se déplie et affiche le formulaire juste dessous
                    if (e.id === "elements" && formAAfficher) {
                      return (
                        <li key={e.id} id="ligne-elements" className={`suivi-etape suivi-etape-pliable is-${e.statut}${ouvert ? " is-ouvert" : ""}`}>
                          <button type="button" className="suivi-etape-ligne" aria-expanded={ouvert} aria-controls="elements" onClick={() => setOuvert((o) => !o)}>
                            {contenu}
                            <span className="suivi-chevron" aria-hidden="true" />
                          </button>
                          <div id="elements" hidden={!ouvert}>
                            <FormElements
                              lien={lien}
                              elements={suivi.elements}
                              prerempli={suivi.prerempli}
                              modifiable={suivi.elementsModifiable}
                              onEnregistre={(el) => setSuivi((prec) => ({ ...prec, elements: el }))}
                            />
                          </div>
                        </li>
                      );
                    }
                    // Étape de validation (maquette) : la ligne reste fixe, la réponse du client s'affiche juste dessous
                    if (e.validable && (e.statut === "client" || e.statut === "encours")) {
                      return (
                        <li key={e.id} className={`suivi-etape suivi-etape-pliable is-${e.statut}`}>
                          <div className="suivi-etape-ligne suivi-etape-fixe">{contenu}</div>
                          <div>
                            <ValidationEtape
                              lien={lien}
                              etape={e}
                              reponse={(suivi.validations || {})[e.id] || null}
                              onEnregistre={(id, r) => setSuivi((prec) => ({ ...prec, validations: { ...(prec.validations || {}), [id]: r } }))}
                            />
                          </div>
                        </li>
                      );
                    }
                    return <li key={e.id} className={`suivi-etape is-${e.statut}`}>{contenu}</li>;
                  })}
                </ol>
              </section>
            ))}
          </>
        )}

        {(etat === "invalide" || etat === "erreur") && (
          <div className="suivi-erreur" role="alert">
            <p>{etat === "invalide" ? (message || "Ce lien de suivi est invalide ou a expiré.") : message}</p>
            <p>Écrivez-moi, je vous renvoie un lien : <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> ou <a href={`tel:${CONTACT_PHONE_HREF}`}>{CONTACT_PHONE_DISPLAY}</a>.</p>
          </div>
        )}

        <footer className="suivi-identite">
          <p>
            <strong>{LEGAL.brand}</strong> · {LEGAL.publisher}, {LEGAL.status.toLowerCase()} · SIRET {LEGAL.siret}
          </p>
          <p>
            Une question ? <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> ou <a href={`tel:${CONTACT_PHONE_HREF}`}>{CONTACT_PHONE_DISPLAY}</a>
            {" · "}<Link to={`/${lang}/mentions-legales`}>Mentions légales</Link>
          </p>
        </footer>
      </div>
    </Layout>
  );
}
