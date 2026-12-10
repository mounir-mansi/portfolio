import { useState, useSyncExternalStore } from "react";
import "./ExempleSite.css";

// Haut de page des pages « site » : un site de démonstration dans une fenêtre de navigateur (la vidéo se joue une seule fois, à l'arrivée), et trois puces de réassurance.
// Sans animation (mouvement réduit) ou avant le chargement : l'affiche seule.
const REDUIT = "(prefers-reduced-motion: reduce)";
const abonner = (rappel) => {
  const mq = window.matchMedia(REDUIT);
  mq.addEventListener("change", rappel);
  return () => mq.removeEventListener("change", rappel);
};
const mouvementAutorise = () => !window.matchMedia(REDUIT).matches;

export default function ExempleSite({ slug, legende, alt, puces }) {
  const [enLecture, setEnLecture] = useState(false);
  const anime = useSyncExternalStore(abonner, mouvementAutorise, () => false);
  return (
    <figure className="ex-site">
      <div className="ex-fenetre">
        <div className="ex-barre" aria-hidden="true"><i /><i /><i /></div>
        <div className="ex-ecran">
          <img src={`/demos/${slug}.webp`} alt={alt} width="960" height="600" draggable="false" />
          {anime && (
            <video key={slug} className={enLecture ? "is-playing" : ""} autoPlay muted playsInline disablePictureInPicture aria-hidden="true" tabIndex={-1} onPlaying={() => setEnLecture(true)}>
              <source src={`/demos/${slug}-hero.webm`} type="video/webm" />
            </video>
          )}
        </div>
      </div>
      <figcaption>{legende}</figcaption>
      <ul className="ex-puces">
        {puces.map((puce, i) => (
          <li key={puce} style={{ "--i": i }}><span aria-hidden="true">✓</span>{puce}</li>
        ))}
      </ul>
    </figure>
  );
}
