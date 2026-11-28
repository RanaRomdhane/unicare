/* Jeu de test du chatbot : formulations d'étudiants DIFFÉRENTES de la base (paraphrases, fautes, style oral).
 * expect = id de la fiche attendue, ou une intention : report | fallback | ticket | greeting | thanks */
(function (g) {
  const TESTS = [
    // Signalement & suivi
    { q: 'Comment je fais pour déclarer un souci sur le campus ?', expect: 'signaler_comment' },
    { q: 'Où est-ce que je peux faire un signalement ?', expect: 'signaler_comment' },
    { q: 'je voudrais créer un ticket', expect: 'signaler_comment' },
    { q: 'Comment savoir si ma réclamation a été prise en compte ?', expect: 'suivre_ticket' },
    { q: 'je veux voir où en est mon ticket', expect: 'suivre_ticket' },
    { q: 'Combien de temps pour que mon problème soit réglé ?', expect: 'delai_traitement' },
    { q: 'quel est le délai de réponse ?', expect: 'delai_traitement' },
    { q: 'ça veut dire quoi le statut en analyse ?', expect: 'statuts' },
    { q: 'Est-ce que je dois donner mon nom pour signaler ?', expect: 'anonyme' },
    { q: 'mes données personnelles sont protégées ?', expect: 'anonyme' },
    { q: 'je peux mettre une photo avec ma demande ?', expect: 'photo' },
    { q: "comment annuler un signalement que j'ai fait par erreur ?", expect: 'modifier_annuler' },
    { q: 'pourquoi ma demande a été refusée ?', expect: 'ticket_rejete' },
    { q: 'comment donner mon avis après la résolution ?', expect: 'evaluer' },
    { q: 'à quoi sert le qr code collé sur la porte ?', expect: 'qr_code' },
    { q: 'comment vous calculez la priorité des tickets ?', expect: 'priorite' },
    // Wi-Fi & numérique
    { q: 'Comment signaler un problème de wifi ?', expect: 'wifi_signaler' },
    { q: "Comment je signale que l'internet est très lent ?", expect: 'wifi_signaler' },
    { q: 'comment me connecter au wifi de la fac ?', expect: 'wifi_connexion' },
    { q: "c'est quoi le nom du réseau wifi ?", expect: 'wifi_connexion' },
    { q: "j'ai oublié mon mdp de l'ENT", expect: 'mdp_ent' },
    { q: 'mon compte ENT est bloqué que faire', expect: 'mdp_ent' },
    { q: 'comment consulter mes mails étudiants ?', expect: 'email_univ' },
    { q: 'où je peux faire des photocopies ?', expect: 'imprimer' },
    { q: 'ou se trouve une imprimante pour les etudiants', expect: 'imprimer' },
    { q: 'où télécharger les supports de cours ?', expect: 'moodle' },
    // Salles & équipements
    { q: 'le datashow ne marche pas en salle, je fais quoi ?', expect: 'projecteur' },
    { q: 'Que faire si le vidéo projecteur ne fonctionne pas ?', expect: 'projecteur' },
    { q: 'que faire quand la clim est en panne ?', expect: 'clim' },
    { q: 'Comment signaler des toilettes sales ?', expect: 'salle_sale' },
    { q: 'comment signaler une salle mal entretenue', expect: 'salle_sale' },
    { q: "que faire s'il n'y a pas de courant dans les prises ?", expect: 'electricite' },
    { q: 'comment signaler une chaise cassée ?', expect: 'mobilier' },
    { q: 'je cherche une salle pour réviser en groupe, comment la réserver ?', expect: 'reserver_salle' },
    // Scolarité & administration
    { q: 'comment je peux joindre la scolarité ?', expect: 'contacter_admin' },
    { q: "c'est quoi le numéro de l'administration ?", expect: 'contacter_admin' },
    { q: 'je veux parler à un conseiller', expect: 'contacter_admin' },
    { q: "qu'est-ce qu'il faut pour avoir une attestation de scolarité ?", expect: 'attestation' },
    { q: 'comment avoir un certificat de scolarité', expect: 'attestation' },
    { q: 'où voir mes notes du semestre ?', expect: 'releve_notes' },
    { q: 'comment se réinscrire pour la nouvelle année ?', expect: 'inscription' },
    { q: 'où est le planning des cours ?', expect: 'emploi_du_temps' },
    { q: "j'étais malade, comment justifier mon absence ?", expect: 'absence' },
    { q: "j'ai égaré ma carte d'étudiant", expect: 'carte_etudiant' },
    { q: 'comment demander une aide financière ?', expect: 'bourse' },
    // Bibliothèque
    { q: 'la BU ferme à quelle heure ?', expect: 'biblio_horaires' },
    { q: 'combien de livres je peux emprunter ?', expect: 'biblio_emprunt' },
    { q: "qu'est-ce qui se passe si je rends un livre en retard ?", expect: 'biblio_retard' },
    // Urgences & sécurité
    { q: 'comment signaler une urgence ?', expect: 'urgence' },
    { q: "quel numéro appeler s'il y a un incendie ?", expect: 'urgence' },
    { q: "j'ai perdu mon téléphone dans l'amphi, où le chercher ?", expect: 'objet_perdu' },
    { q: "où est l'infirmerie ?", expect: 'sante' },
    { q: 'je suis harcelée par un étudiant, que faire ?', expect: 'harcelement' },
    // Vie de campus
    { q: 'le resto u ouvre à quelle heure ?', expect: 'restaurant' },
    { q: "l'université est ouverte le samedi ?", expect: 'horaires_campus' },
    { q: 'tu es un robot ?', expect: 'about' },
    // Fautes de frappe
    { q: 'comment signaler un probleme wiffi', expect: 'wifi_signaler' },
    { q: 'atestation de scolarite documents', expect: 'attestation' },
    { q: 'projcteur en panne que faire', expect: 'projecteur' },
    // Descriptions de problèmes → création de ticket
    { q: 'Le wifi ne marche pas en salle B12', expect: 'report' },
    { q: "le projecteur de l'amphi 2 est cassé", expect: 'report' },
    { q: 'il y a une fuite dans les toilettes du bloc C', expect: 'report' },
    { q: 'la clim de la salle A14 ne fonctionne plus', expect: 'report' },
    // Intentions
    { q: 'TCK-0003', expect: 'ticket' },
    { q: 'quel est le statut du ticket 12 ?', expect: 'ticket' },
    { q: 'Bonjour', expect: 'greeting' },
    { q: 'merci beaucoup', expect: 'thanks' },
    // Hors périmètre → refus honnête + escalade
    { q: 'Quelle est la capitale du Canada ?', expect: 'fallback' },
    { q: 'donne moi une recette de couscous', expect: 'fallback' },
    { q: 'qui va gagner la coupe du monde ?', expect: 'fallback' },
    { q: 'écris moi un poème sur la mer', expect: 'fallback' },
    { q: 'combien coûte un iphone 17 ?', expect: 'fallback' }
  ];

  // Une réponse est correcte si le type ou la fiche correspond à l'attendu
  function isCorrect(r, expect) {
    if (['report', 'fallback', 'ticket', 'greeting', 'thanks', 'bye'].includes(expect)) {
      if (expect === 'fallback') return r.type === 'fallback';
      return r.type === expect;
    }
    return (r.type === 'faq' || r.type === 'unsure') && r.entry && r.entry.id === expect;
  }

  g.UC_TESTS = TESTS;
  g.UC_isCorrect = isCorrect;
  if (typeof module !== 'undefined') module.exports = { TESTS, isCorrect };
})(typeof window !== 'undefined' ? window : globalThis);
