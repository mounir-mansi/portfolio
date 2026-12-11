import { useEffect, useRef, useState } from "react";
import { Frame, Champ } from "./ui";

// Panel admin : à gauche ce que voient les visiteurs, en dessous les champs qu'on modifie ; le site change en direct.
const COULEURS = [["#c2410c", "Terracotta"], ["#0f766e", "Vert"], ["#1d4ed8", "Bleu"], ["#7c3aed", "Violet"]];

export function PanelAdmin() {
  const [titre, setTitre] = useState("Le goût n'attend pas");
  const [horaires, setHoraires] = useState("Lun–Sam : 11h–23h");
  const [couleur, setCouleur] = useState(COULEURS[0][0]);
  const [publie, setPublie] = useState(true);

  const modifier = (setter) => (e) => { setter(e.target.value); setPublie(false); };
  return (
    <Frame marque="Votre espace admin" sous="Accès protégé par identifiant et mot de passe" initiale="⚙" accent="#4f46e5" note="Démo : modifiez les champs, l'aperçu du site change tout de suite.">
      <div className="fd-form">
        <div className="fd-site" style={{ "--site": couleur }} aria-label="Aperçu de votre site">
          <small>Aperçu de votre site {publie && <em>· en ligne</em>}</small>
          <h3>{titre || "Votre titre"}</h3>
          <p>{horaires || "Vos horaires"}</p>
          <span>Réserver</span>
        </div>
        <Champ label="Titre de la page d'accueil" id="adm-titre"><input id="adm-titre" value={titre} onChange={modifier(setTitre)} maxLength={40} /></Champ>
        <Champ label="Horaires" id="adm-hor"><input id="adm-hor" value={horaires} onChange={modifier(setHoraires)} maxLength={40} /></Champ>
        <p className="fd-label">Couleur du site (sur demande)</p>
        <div className="fd-swatches" role="radiogroup" aria-label="Couleur du site">
          {COULEURS.map(([c, nom]) => <button key={c} type="button" role="radio" aria-checked={couleur === c} aria-label={nom} className={couleur === c ? "is-on" : ""} style={{ background: c }} onClick={() => { setCouleur(c); setPublie(false); }} />)}
        </div>
        <button type="button" className="fd-btn" disabled={publie} onClick={() => setPublie(true)}>{publie ? "✓ Modifications en ligne" : "Enregistrer et mettre en ligne"}</button>
      </div>
    </Frame>
  );
}

// Pack blog : on écrit, on publie, l'article apparaît sur la page d'actualités ; on peut le modifier ou le supprimer.
let dernierArticle = 100;
const nouvelArticle = () => ++dernierArticle;

export function PackBlog() {
  const [articles, setArticles] = useState([
    { id: 1, titre: "Nos nouveautés de l'hiver", extrait: "Trois nouvelles recettes arrivent ce mois-ci, à découvrir en boutique.", date: "il y a 5 jours" },
    { id: 2, titre: "Horaires des fêtes", extrait: "Nous restons ouverts pendant les vacances, voici les jours à retenir.", date: "il y a 2 semaines" },
  ]);
  const [titre, setTitre] = useState("");
  const [texte, setTexte] = useState("");
  const [ok, setOk] = useState("");
  const [edition, setEdition] = useState(null); // identifiant de l'article en cours de modification

  const publier = (e) => {
    e.preventDefault();
    if (titre.trim().length < 3 || texte.trim().length < 10) return;
    const extrait = texte.trim().slice(0, 110) + (texte.trim().length > 110 ? "…" : "");
    if (edition === null) setArticles((a) => [{ id: nouvelArticle(), titre: titre.trim(), extrait, date: "à l'instant" }, ...a]);
    else setArticles((a) => a.map((x) => (x.id === edition ? { ...x, titre: titre.trim(), extrait } : x)));
    setOk(edition === null ? "✓ Article publié sur votre page d'actualités." : "✓ Article modifié.");
    setTitre(""); setTexte(""); setEdition(null);
  };
  const modifier = (a) => { setEdition(a.id); setTitre(a.titre); setTexte(a.extrait); setOk(""); };
  const supprimer = (id) => {
    setArticles((a) => a.filter((x) => x.id !== id));
    if (edition === id) { setEdition(null); setTitre(""); setTexte(""); }
    setOk("✓ Article supprimé.");
  };

  return (
    <Frame marque="Actualités" sous="Votre blog, depuis votre admin" initiale="✎" accent="#0f766e" note="Démo : l'article publié apparaît dans la liste, comme sur votre site.">
      <form className="fd-form" onSubmit={publier}>
        <Champ label="Titre de l'article" id="blog-titre"><input id="blog-titre" value={titre} onChange={(e) => { setTitre(e.target.value); setOk(""); }} maxLength={70} placeholder="Ex. : Notre menu de printemps" /></Champ>
        <Champ label="Texte" id="blog-texte"><textarea id="blog-texte" rows={3} value={texte} onChange={(e) => { setTexte(e.target.value); setOk(""); }} placeholder="Écrivez votre article…" /></Champ>
        <button type="submit" className="fd-btn" disabled={titre.trim().length < 3 || texte.trim().length < 10}>{edition === null ? "Publier l'article" : "Enregistrer la modification"}</button>
        {ok && <p className="fd-thanks" role="status">{ok}</p>}
        <p className="fd-label">Votre page d'actualités</p>
        <ul className="fd-posts">
          {articles.slice(0, 3).map((a) => (
            <li key={a.id} className={edition === a.id ? "is-new" : ""}>
              <strong>{a.titre}</strong><small>{a.date}</small><p>{a.extrait}</p>
              <span className="fd-post-actions">
                <button type="button" className="fd-mini" onClick={() => modifier(a)}>Modifier</button>
                <button type="button" className="fd-mini" onClick={() => supprimer(a.id)}>Supprimer</button>
              </span>
            </li>
          ))}
        </ul>
      </form>
    </Frame>
  );
}

// Modifications : on écrit ce qu'on veut changer, la réponse arrive.
const IDEES = ["Changer mes horaires de vacances", "Ajouter une photo", "Mettre à jour un prix"];

export function Modifications() {
  const [messages, setMessages] = useState([{ id: 0, moi: false, texte: "Bonjour ! Dites-moi ce que vous voulez changer sur votre site." }]);
  const [saisie, setSaisie] = useState("");
  const [attente, setAttente] = useState(0);
  const fin = useRef(null);

  useEffect(() => {
    if (attente === 0) return undefined;
    const id = setTimeout(() => {
      setMessages((m) => [...m, { id: Date.now(), moi: false, texte: "✓ C'est modifié. Vous pouvez vérifier sur votre site." }]);
      setAttente((a) => a - 1);
    }, 1500);
    return () => clearTimeout(id);
  }, [attente]);

  useEffect(() => { fin.current?.scrollIntoView({ block: "nearest" }); }, [messages, attente]);

  const envoyer = (texte) => {
    if (texte.trim().length < 3) return;
    setMessages((m) => [...m, { id: Date.now(), moi: true, texte: texte.trim() }]);
    setSaisie("");
    setAttente((a) => a + 1);
  };

  return (
    <Frame marque="Vos modifications" sous="Une petite modification, environ 30 minutes" initiale="✎" accent="#b45309" note="Démo : la réponse est simulée.">
      <div className="fd-form">
        <div className="fd-chat" aria-live="polite">
          {messages.map((m) => <p key={m.id} className={`fd-bubble${m.moi ? " fd-bubble--me" : ""}`}>{m.texte}</p>)}
          {attente > 0 && <p className="fd-bubble fd-typing" aria-label="Réponse en cours"><i /><i /><i /></p>}
          <span ref={fin} />
        </div>
        <div className="fd-chips">{IDEES.map((t) => <button key={t} type="button" className="fd-chip" onClick={() => envoyer(t)}>{t}</button>)}</div>
        <form className="fd-send" onSubmit={(e) => { e.preventDefault(); envoyer(saisie); }}>
          <input aria-label="Votre message" value={saisie} onChange={(e) => setSaisie(e.target.value)} placeholder="Écrivez votre demande…" />
          <button type="submit" className="fd-btn" disabled={saisie.trim().length < 3}>Envoyer</button>
        </form>
      </div>
    </Frame>
  );
}

// Emails pro : une boîte à votre nom de domaine, on lit et on répond.
const COURRIERS = [
  { id: 1, de: "Mme Martin", objet: "Demande de devis", corps: "Bonjour, pourriez-vous me faire un devis pour une réservation de groupe, le samedi 20 ? Merci d'avance.", heure: "09:12" },
  { id: 2, de: "M. Benali", objet: "Question sur vos horaires", corps: "Bonjour, êtes-vous ouverts le dimanche midi ? Cordialement.", heure: "Hier" },
  { id: 3, de: "Léa Dupont", objet: "Merci pour l'accueil", corps: "Merci pour votre accueil hier soir, nous reviendrons avec plaisir !", heure: "Lun." },
];

export function EmailsPro() {
  const [ouvert, setOuvert] = useState(1);
  const [reponse, setReponse] = useState("");
  const [envoyes, setEnvoyes] = useState([]);
  const mail = COURRIERS.find((c) => c.id === ouvert);

  return (
    <Frame marque="contact@votre-commerce.fr" sous="Votre boîte mail professionnelle" initiale="@" accent="#1d4ed8" note="Démo : la réponse n'est pas envoyée.">
      <div className="fd-form">
        <ul className="fd-inbox">
          {COURRIERS.map((c) => (
            <li key={c.id}><button type="button" className={ouvert === c.id ? "is-on" : ""} aria-pressed={ouvert === c.id} onClick={() => setOuvert(c.id)}>
              <span className="fd-avatar" aria-hidden="true">{c.de[0]}</span><span><strong>{c.de}</strong><small>{c.objet}</small></span><em>{c.heure}</em>
            </button></li>
          ))}
        </ul>
        <article className="fd-mail">
          <h3>{mail.objet}</h3>
          <small>De {mail.de} · à contact@votre-commerce.fr</small>
          <p>{mail.corps}</p>
          {envoyes.includes(mail.id)
            ? <p className="fd-thanks" role="status">✓ Réponse envoyée depuis contact@votre-commerce.fr</p>
            : (
              <form className="fd-send" onSubmit={(e) => { e.preventDefault(); if (reponse.trim().length > 2) { setEnvoyes((x) => [...x, mail.id]); setReponse(""); } }}>
                <input aria-label="Votre réponse" value={reponse} onChange={(e) => setReponse(e.target.value)} placeholder="Répondre…" />
                <button type="submit" className="fd-btn" disabled={reponse.trim().length < 3}>Envoyer</button>
              </form>
            )}
        </article>
      </div>
    </Frame>
  );
}
