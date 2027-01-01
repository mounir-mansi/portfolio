import { Link, useParams } from "react-router-dom";
import LegalPage from "./LegalPage";
import { LEGAL, vatMention } from "../../data/legal";

export default function CgvPage() {
  const { lang = "fr" } = useParams();

  return (
    <LegalPage titleKey="legal.terms" updated="16 décembre 2026" noindex>
      <h2>1. Objet</h2>
      <p>
        Les présentes conditions générales de vente s'appliquent aux prestations de création, de refonte et de
        maintenance de sites internet fournies par {LEGAL.brand} ({LEGAL.publisher}, {LEGAL.status}, SIREN{" "}
        {LEGAL.siren}) à des clients professionnels. Toute commande implique l'acceptation de ces conditions.
      </p>

      <h2>2. Maquette gratuite</h2>
      <p>
        La maquette de votre page d'accueil est gratuite et sans engagement. Elle est envoyée dans un délai indicatif
        de 48 heures à compter de notre échange téléphonique, qui permet de recueillir les informations nécessaires
        (activité, besoins, goûts). Elle reste la propriété de {LEGAL.brand}{" "}
        et ne peut pas être utilisée sans commande. Vous n'avez aucune obligation de poursuivre.
      </p>

      <h2>3. Devis et commande</h2>
      <p>
        Un devis est établi gratuitement. La commande devient ferme lorsque vous acceptez le devis par écrit (un
        email suffit) et que le premier versement est réglé.
      </p>

      <h2>4. Prix</h2>
      <p>
        Les prix sont exprimés en euros. {vatMention()}. Les tarifs « à partir de » sont indicatifs : le prix définitif est
        celui du devis accepté. À titre indicatif : site 1 page + Contact à partir de 390 €, site 3 pages à partir de
        490 €, site 5 pages et plus à partir de 990 € (panel admin compris), page supplémentaire 150 €, maintenance à
        19 € par mois.
      </p>

      <h2>5. Paiement</h2>
      <ul>
        <li>Paiement comptant en <strong>2 fois</strong> : <strong>50 %</strong> à la commande, c'est-à-dire après la maquette gratuite, une fois le devis accepté, et <strong>50 %</strong> à la livraison du site, sur facture. Le client peut aussi régler la totalité à la commande.</li>
        <li>Règlement par prélèvement, carte bancaire, virement bancaire ou tout autre moyen convenu par écrit.</li>
        <li>Le site est mis en ligne à la livraison. Jusqu'au paiement du second versement, le client utilise le site dans le cadre de la licence d'usage prévue à l'article 9 ; les droits sont cédés au client à ce moment-là.</li>
      </ul>
      <p>
        Tout retard de paiement entraîne de plein droit des pénalités égales à trois fois le taux d'intérêt légal, ainsi
        que l'indemnité forfaitaire de 40 € pour frais de recouvrement. Aucun escompte n'est accordé pour paiement
        anticipé. Ces règles valent pour le paiement comptant ; la formule en 24 mensualités suit l'article 13.
      </p>

      <h2>6. Délais</h2>
      <p>
        Les délais sont indiqués sur le devis. Ils dépendent de la remise des contenus nécessaires (textes, images,
        accès) et de la rapidité de validation de chaque étape par le client : tout retard de sa part prolonge d'autant
        le délai de livraison.
      </p>

      <h2>7. Obligations du client</h2>
      <p>
        Le client fournit des informations exactes et des contenus dont il détient les droits. Il est responsable des
        textes, images et marques qu'il transmet.
      </p>

      <h2>8. Livraison</h2>
      <p>
        La livraison correspond à la mise en ligne du site. Le client signale toute non-conformité dans le délai prévu
        au devis ; je la corrige alors sans frais.
      </p>

      <h2>9. Propriété intellectuelle</h2>
      <p>
        Jusqu'au paiement intégral, le client dispose d'une licence d'utilisation du site, personnelle, non exclusive et
        non transmissible, pour la promotion de son activité professionnelle. À compter du paiement intégral (second
        versement, 24ᵉ mensualité ou rachat), {LEGAL.brand} lui cède les droits d'exploitation des éléments créés
        spécialement pour lui (maquette retenue, design, textes rédigés, code spécifique) : droit de reproduction, de
        représentation et d'adaptation, pour le monde entier, pour la durée de protection légale de ces droits, et pour
        les besoins de son activité. Les composants tiers et logiciels libres (thèmes, extensions, polices, banques
        d'images) ne sont pas cédés : ils restent soumis à leurs licences. Le client garde ses droits sur les textes,
        images et marques qu'il fournit. Sauf refus écrit du client, {LEGAL.brand} peut citer le projet comme référence.
      </p>
      <p>
        <strong>Mention du prestataire.</strong> Le pied de page du site porte la mention « Site réalisé par ManDev
        Web », avec un lien vers <a href="https://mandev.fr">https://mandev.fr</a>. Cette mention, discrète et intégrée
        au design du site, est conservée tant que le site est utilisé, y compris après la cession des droits. Son
        retrait nécessite l'accord écrit de {LEGAL.brand}.
      </p>

      <h2>10. Nom de domaine</h2>
      <p>
        Le nom de domaine est enregistré au nom du client, qui en est le titulaire. Lorsque je l'achète pour son compte,
        je le lui refacture au prix coûtant. Si le client souscrit la maintenance, l'achat et le renouvellement du nom de
        domaine (un seul par site, extensions courantes comme .fr ou .com) sont offerts tant qu'elle est active. À son
        arrêt, le client prend en charge le renouvellement au prix coûtant, ou transfère le domaine chez lui. Sur simple
        demande par email, je déverrouille le domaine et lui remets le code de transfert sous 48 h ouvrées, sans frais. Le
        client me prévient avant tout transfert afin d'éviter une interruption du site.
      </p>

      <h2>11. Remise du site</h2>
      <p>
        Après le paiement intégral du site (second versement, 24ᵉ mensualité ou rachat), et à tout moment sur simple
        demande, je remets au client, sans frais, les fichiers de son site : dépôt de code privé transféré dans son
        compte GitHub, ou archive, avec les instructions de mise en ligne et, le cas échéant, un export de ses données.
        Avant le paiement intégral, le site reste hébergé chez moi ; le client peut toutefois récupérer à tout moment
        ses textes et ses photos. Les composants techniques réutilisables, non spécifiques au client, restent ma
        propriété ; le client en conserve le droit d'usage pour son site. Après remise des fichiers, je ne garantis pas le
        fonctionnement futur du site si une licence payante expire ou si un composant tiers (thème, extension) n'est plus
        mis à jour.
      </p>

      <h2>12. Maintenance</h2>
      <p>
        La maintenance, à 19 € par mois (trois premiers mois offerts en cas d'achat unique), comprend les sauvegardes et la
        surveillance, les mises à jour de sécurité, une petite modification de contenu par mois (environ 30 minutes),
        non reportable d'un mois sur l'autre, et un support avec réponse sous 48 heures ouvrées (du lundi au vendredi, hors jours fériés). L'hébergement sécurisé et
        le nom de domaine (voir l'article 10) sont offerts avec tout contrat de maintenance. Hors formule en 24
        mensualités, le contrat est sans engagement de durée : il est facturé mensuellement et se renouvelle chaque
        mois, et chaque partie peut y mettre fin par email, sans frais, moyennant un{" "}
        <strong>préavis d'un mois</strong>. Le site reste hébergé jusqu'à la fin du préavis ; le client l'héberge ensuite
        où il le souhaite, avec les fichiers remis selon l'article 11. Les modifications de contenu supplémentaires ne
        sont pas comprises : une petite modification (environ 30 minutes) coûte 30 €, ou 40 € par mois pour 2
        modifications non reportables d'un mois sur l'autre ; les modifications plus importantes, les nouvelles
        fonctionnalités et les refontes font l'objet d'un devis distinct.
      </p>
      <p>
        Après un achat unique, le client qui met fin à la maintenance peut souscrire l'<strong>hébergement seul</strong>,
        à 5 € par mois, sans engagement de durée et avec le même préavis d'un mois. Il comprend l'hébergement sécurisé
        et les sauvegardes automatiques ; il ne comprend ni modification de contenu, ni mise à jour du contenu, ni
        remise en ligne du site en cas d'incident, qui sont faites sur devis ou avec la maintenance. Avec l'hébergement
        seul, la première année du nom de domaine est déjà réglée ; dès l'année suivante, le client paie lui-même le
        renouvellement, au prix coûtant (article 10).
        Le client peut aussi remettre son site en ligne ailleurs, à ses frais, avec les fichiers remis selon
        l'article 11.
      </p>

      <h2>13. Formule en 24 mensualités</h2>
      <p>
        Le client peut régler son site en 24 mensualités au lieu d'un paiement comptant. À titre indicatif : 39 € par
        mois pour un site 1 page + Contact, 49 € par mois pour un site de 3 pages, 69 € par mois pour un site de
        5 pages, 6 € par mois pour chaque page supplémentaire
        et 10 € par mois pour le panel admin sur un site de 3 ou 4 pages. Les options payées en une fois (pack blog,
        emails professionnels) sont facturées à la commande. La mensualité comprend l'hébergement sécurisé, les
        sauvegardes, la surveillance et les mises à jour de sécurité décrits à l'article 12. Elle est prélevée
        automatiquement : le client signe le mandat de prélèvement avant le premier prélèvement et reçoit le contrat
        avant tout paiement.
      </p>
      <ul>
        <li>
          <strong>Licence puis cession des droits.</strong> Pendant le contrat, le client utilise son site dans le cadre
          de la licence d'usage prévue à l'article 9. Les droits d'exploitation lui sont cédés au paiement de la 24ᵉ
          mensualité, ou au rachat. Le nom de domaine est au nom du client dès le premier jour (article 10), ainsi que
          ses textes et ses photos.
        </li>
        <li>
          <strong>Engagement et arrêt avant la fin.</strong> Les 6 premières mensualités sont dues quoi qu'il arrive
          (engagement ferme de 6 mois). Passé ces 6 mois, le client peut mettre fin à la formule par email, moyennant un
          préavis de 30 jours ; les mensualités restent dues jusqu'à la fin du préavis. Le site est alors mis hors ligne
          et les droits prévus à l'article 9 ne sont pas cédés, sauf rachat (voir ci-dessous). Je conserve une sauvegarde
          complète du site pendant 30 jours à compter de la date d'effet, puis je la supprime définitivement.
        </li>
        <li>
          <strong>Rachat.</strong> Tant qu'aucune mensualité n'est impayée, le client peut acquérir les droits avant la
          fin en payant un prix de rachat fixé à l'avance : 60 % des mensualités restant à courir jusqu'à la 24ᵉ. Ce
          prix tient compte de l'hébergement et de la maintenance que je n'ai plus à fournir après le rachat. Aucune
          pénalité supplémentaire n'est appliquée. En cas de résiliation, ce droit reste ouvert, au même prix, pendant le
          préavis puis pendant les 30 jours de conservation de la sauvegarde qui suivent la date d'effet ; passé ce
          délai, la sauvegarde est supprimée et le rachat n'est plus possible. Le
          transfert intervient après l'encaissement intégral du prix. Il porte sur les éléments créés spécialement pour
          le client (article 9). Après le rachat, le client prend ma maintenance (article 12) ou héberge lui-même son
          site avec les fichiers remis selon l'article 11.
        </li>
        <li>
          <strong>Prélèvement refusé.</strong> En cas de prélèvement rejeté, le client est prévenu par email et une
          nouvelle tentative est faite quelques jours plus tard, suivie d'une relance. À partir du deuxième rejet, des
          frais de 13 € sont dus. Si rien n'est réglé, une mise en demeure par lettre recommandée laisse au client 15 jours pour régler ;
          à l'issue de ce délai, le site peut être suspendu.
        </li>
        <li>
          <strong>Suspension.</strong> Le site suspendu est mis hors ligne et affiche une page d'indisponibilité. Je
          préviens alors le client par une seconde notification (email et lettre recommandée) que la sauvegarde sera
          détruite. Une sauvegarde complète (données, images, configuration) est conservée 30 jours à compter de cette
          notification. Le client conserve son nom de domaine, ses textes et ses photos. Avant la destruction, il peut
          demander la restitution de ses textes et de ses photos et un export standard des données collectées par son
          site.
        </li>
        <li>
          <strong>Reprise.</strong> Tant que la sauvegarde est conservée, le client peut remettre son site en ligne en
          réglant la mensualité impayée, les frais de rejet éventuels et 40 € de remise en ligne. Les mois pendant
          lesquels le site était hors ligne ne sont pas facturés, et les 24 mensualités se comptent en mensualités
          payées. Passé ce délai, la sauvegarde est supprimée et le rachat n'est plus possible : le client peut faire
          créer un nouveau site avec ses textes et ses photos.
        </li>
        <li>
          <strong>Après la 24ᵉ mensualité.</strong> Les droits sont cédés au client (article 9). La maintenance peut se poursuivre à 19 € par mois,
          avec un préavis d'un mois, ou le client récupère ses fichiers selon l'article 11.
        </li>
      </ul>

      <h2>14. Responsabilité</h2>
      <p>
        {LEGAL.brand} est tenu à une obligation de moyens. Aucun résultat commercial ni positionnement dans les moteurs
        de recherche n'est garanti. La responsabilité est limitée au montant payé pour la prestation concernée et ne
        couvre pas les interruptions dues à un cas de force majeure ou à un tiers (hébergeur, fournisseur de noms de
        domaine, etc.). Cette limitation ne s'applique pas en cas de faute lourde ou dolosive.
      </p>

      <h2>15. Résiliation avant livraison</h2>
      <p>
        Si le client met fin à la commande avant la livraison, le premier versement reste acquis en contrepartie du
        travail déjà engagé ; le travail réalisé au-delà du premier versement est facturé au prorata de son avancement.
      </p>

      <h2>16. Données personnelles</h2>
      <p>
        Les données collectées sont traitées conformément à la{" "}
        <Link to={`/${lang}/confidentialite`}>politique de confidentialité</Link>. Pour les données collectées par le
        site du client auprès de ses propres clients (formulaires, réservations), le client est responsable de
        traitement et {LEGAL.brand} agit comme sous-traitant : je les héberge pour son compte et je les lui remets en
        export sur demande. À la fin du contrat, je les supprime après leur restitution.
      </p>
      <p>
        Je n'agis que sur instruction du client, et les personnes habilitées à accéder aux données sont tenues à la
        confidentialité. Mes mesures de sécurité : chiffrement des échanges (HTTPS), accès d'administration protégé par
        identifiants, sauvegardes automatiques et mises à jour de sécurité. Mes sous-traitants ultérieurs sont :
        l'hébergeur du serveur, situé dans l'Union européenne, dont je communique le nom au client avant la mise en
        ligne du site, puis en cas de changement ; Cloudflare (DNS et
        réseau de diffusion, stockage d'images selon le projet ; société américaine, les transferts éventuels hors
        Union européenne étant encadrés par des clauses contractuelles types) ; le service d'envoi d'emails du site
        (Brevo ou Resend selon le projet). Je préviens le client avant tout changement de sous-traitant. Je l'aide, dans
        la mesure du possible, à répondre aux demandes d'exercice des droits des personnes concernées et je lui notifie
        toute violation de données dans les meilleurs délais.
      </p>

      <h2>17. Droit applicable et litiges</h2>
      <p>
        Les présentes conditions sont soumises au droit français. En cas de litige, les parties cherchent d'abord une
        solution amiable. À défaut, les tribunaux compétents du ressort de {LEGAL.jurisdiction} sont seuls compétents.
      </p>
    </LegalPage>
  );
}
