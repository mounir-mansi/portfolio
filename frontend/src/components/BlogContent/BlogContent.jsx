import { Link } from "react-router-dom";
import { parseInline, typoFr } from "../../utils/markdown";
import { CarteFidelite, FicheGoogle } from "./Illustrations";
import "./BlogContent.css";

// Texte avec mise en forme (gras, italique, code, liens). Les liens commençant par « / » restent dans le site.
function Inline({ jetons }) {
  return jetons.map((j, i) => {
    if (j.type === "gras") return <strong key={i}><Inline jetons={j.enfants} /></strong>;
    if (j.type === "italique") return <em key={i}><Inline jetons={j.enfants} /></em>;
    if (j.type === "code") return <code key={i}>{j.texte}</code>;
    if (j.type === "lien") {
      return j.href.startsWith("/")
        ? <Link key={i} to={j.href}>{j.texte}</Link>
        : <a key={i} href={j.href} target="_blank" rel="noopener noreferrer">{j.texte}</a>;
    }
    return j.texte;
  });
}

const T = ({ texte }) => <Inline jetons={parseInline(typoFr(texte))} />;

// « Étape 4. Les données clients », « Étape 4 : Les tests » ou « 4. Les tests » → { n: "4", titre: "Les tests", lu: "Étape 4. " } ;
// null pour un titre ordinaire
const decouperEtape = (texte) => {
  const m = texte.match(/^(Étape )?(\d+)\s*[.:]\s+(.+)$/);
  return m ? { n: m[2], titre: m[3], lu: m[1] ? `Étape ${m[2]}. ` : `${m[2]}. ` } : null;
};

// Icônes d'encadré : tracés simples, même épaisseur, couleur du texte
const ICONES = {
  retenir: (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" /><path d="m8.5 12.5 2.5 2.5 4.5-5" />
    </svg>
  ),
  attention: (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3.5 21 19.5H3z" /><path d="M12 10v4.5M12 17.2v.1" />
    </svg>
  ),
  note: (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8v.1" />
    </svg>
  ),
  exemple: (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 5.5h16v10.5H9.5L5.5 20v-4H4z" /><path d="M8 10h8M8 13h5" />
    </svg>
  ),
};

// Sommaire intégré au texte, juste avant la première section : une liste de liens vers les titres de l'article
function Sommaire({ titres }) {
  return (
    <nav className="blog-sommaire" aria-labelledby="blog-sommaire-titre">
      <p id="blog-sommaire-titre" className="blog-sommaire-titre">Dans cet article</p>
      <ol>
        {titres.map((t) => {
          const etape = decouperEtape(t.texte);
          return (
            <li key={t.id}>
              <a href={`#${t.id}`}>
                <span className={`blog-som-n${etape ? "" : " blog-som-n--point"}`} aria-hidden="true">{etape ? etape.n : ""}</span>
                <span><T texte={etape ? etape.titre : t.texte} /></span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

// Questions fréquentes : une liste dépliable où l'on voit toutes les questions d'un coup d'œil.
// Les réponses restent dans le HTML de la page (lisibles par Google même repliées).
function FaqListe({ items }) {
  return (
    <div className="blog-faq">
      {items.map((it) => (
        <details key={it.q}>
          <summary><span><T texte={it.q} /></span></summary>
          <div className="blog-faq-reponse"><p><T texte={it.a} /></p></div>
        </details>
      ))}
    </div>
  );
}

// Paragraphes « **Question ?** Réponse » qui suivent le titre « Questions fréquentes » (même repérage que extraireFaq)
const RE_QUESTION = /^\*\*([^*]+\?)\*\*\s*(.+)$/;
function questionsFrequentes(blocs) {
  const debut = blocs.findIndex((b) => b.type === "titre" && /questions fréquentes/i.test(b.texte));
  if (debut === -1) return null;
  const items = [];
  let j = debut + 1;
  for (; j < blocs.length && blocs[j].type === "paragraphe"; j++) {
    const m = blocs[j].texte.match(RE_QUESTION);
    if (!m) break;
    items.push({ q: m[1].trim(), a: m[2].trim() });
  }
  return items.length ? { debut: debut + 1, fin: j, items } : null;
}

// Corps d'un article : le titre de la page est le seul H1, les titres « ### » du texte deviennent des H2, « #### » des H3
export default function BlogContent({ blocs }) {
  const titres = blocs.filter((b) => b.type === "titre" && b.niveau === 3);
  const premier = blocs.findIndex((b) => b.type === "titre");
  const faq = questionsFrequentes(blocs);

  return blocs.map((b, i) => {
    if (faq && i >= faq.debut && i < faq.fin) return i === faq.debut ? <FaqListe key="faq" items={faq.items} /> : null;
    const sommaire = i === premier && titres.length >= 4 ? <Sommaire key="sommaire" titres={titres} /> : null;
    let bloc = null;

    if (b.type === "titre") {
      const Tag = `h${Math.min(6, Math.max(2, b.niveau - 1))}`;
      const etape = b.niveau === 3 ? decouperEtape(b.texte) : null;
      bloc = etape ? (
        <Tag key={i} id={b.id} className="blog-etape">
          <span className="blog-etape-n" aria-hidden="true">{etape.n}</span>
          <span><span className="sr-only">{etape.lu}</span><T texte={etape.titre} /></span>
        </Tag>
      ) : <Tag key={i} id={b.id}><T texte={b.texte} /></Tag>;
    } else if (b.type === "paragraphe") {
      bloc = <p key={i}><T texte={b.texte} /></p>;
    } else if (b.type === "illustration") {
      bloc = b.nom === "fiche-google" ? <FicheGoogle key={i} /> : <CarteFidelite key={i} />;
    } else if (b.type === "encadre") {
      bloc = (
        <aside key={i} className={`blog-encadre blog-encadre--${b.variante}`} role="note">
          <span className="blog-encadre-icone">{ICONES[b.variante] || ICONES.note}</span>
          <div className="blog-encadre-texte">
            {b.paragraphes.map((p, j) => <p key={j}><T texte={p} /></p>)}
          </div>
        </aside>
      );
    } else if (b.type === "liste") {
      const avecCases = b.items.some((it) => it.coche !== null);
      const Tag = b.ordonnee ? "ol" : "ul";
      const classe = avecCases ? "blog-checklist" : b.variante === "frise" ? "blog-frise" : undefined;
      bloc = (
        <Tag key={i} className={classe}>
          {b.items.map((it, j) => (
            <li key={j}>
              {avecCases && <span className="blog-box" aria-hidden="true" />}
              <span><T texte={it.texte} /></span>
            </li>
          ))}
        </Tag>
      );
    } else if (b.type === "tableau") {
      bloc = (
        <div key={i} className={`blog-table${b.entetes.length <= 2 ? " blog-table--court" : ""}`} role="region" aria-label="Tableau comparatif" tabIndex={0}>
          <table>
            <thead>
              <tr>{b.entetes.map((h, j) => <th key={j} scope="col"><T texte={h || "Critère"} /></th>)}</tr>
            </thead>
            <tbody>
              {b.lignes.map((ligne, k) => (
                <tr key={k}>
                  {ligne.map((c, j) => (j === 0 ? <th key={j} scope="row"><T texte={c} /></th> : <td key={j} data-label={b.entetes[j]}><T texte={c} /></td>))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    return sommaire ? [sommaire, bloc] : bloc;
  });
}
