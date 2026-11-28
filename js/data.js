/* UniCare — données de référence : catégories, lieux, base de connaissances vérifiée */
(function (g) {
  const CATEGORIES = {
    wifi:           { label: 'Wi-Fi & réseau',     icon: '📶', service: 'Service informatique (DSI)', color: '#0EA5E9' },
    salle:          { label: 'Salle & propreté',   icon: '🧹', service: "Service d'entretien",        color: '#8B5CF6' },
    equipement:     { label: 'Équipement',         icon: '🔌', service: 'Service technique',          color: '#F59E0B' },
    administration: { label: 'Administration',     icon: '📄', service: 'Scolarité',                  color: '#10B981' },
    bibliotheque:   { label: 'Bibliothèque',       icon: '📚', service: 'Bibliothèque universitaire', color: '#EC4899' },
    securite:       { label: 'Sécurité',           icon: '🛡️', service: 'Poste de sécurité',          color: '#EF4444' },
    restauration:   { label: 'Restauration',       icon: '🍽️', service: 'Restaurant universitaire',   color: '#64748B' }
  };

  const BUILDINGS = ['Bloc A', 'Bloc B', 'Bloc C', 'Amphithéâtres', 'Bibliothèque', 'Administration', 'Restaurant universitaire', 'Foyer / extérieur'];

  const STATUSES = {
    nouveau:  { label: 'Reçu',       cls: 'st-new' },
    analyse:  { label: 'En analyse', cls: 'st-analyse' },
    en_cours: { label: 'En cours',   cls: 'st-progress' },
    resolu:   { label: 'Résolu',     cls: 'st-done' },
    rejete:   { label: 'Rejeté',     cls: 'st-rejected' }
  };

  const URGENCY = { 1: 'Faible', 2: 'Moyenne', 3: 'Élevée', 4: 'Critique' };
  const IMPACT = { 1: 'Une personne', 2: 'Une salle / un groupe', 3: 'Un bâtiment / tout le campus' };
  const PEOPLE = { 1: '1 personne', 2: '2 à 20 personnes', 3: 'Plus de 20 personnes' };
  // Délai cible (SLA) en heures par niveau de priorité
  const SLA = { Critique: 4, 'Élevée': 24, Moyenne: 72, Faible: 120 };

  const AGENTS = {
    'Service informatique (DSI)': ['Karim (DSI)', 'Sami (DSI)'],
    "Service d'entretien": ['Équipe entretien A', 'Équipe entretien B'],
    'Service technique': ['Hatem (technicien)', 'Mouna (technicienne)'],
    'Scolarité': ['Guichet scolarité 1', 'Guichet scolarité 2'],
    'Bibliothèque universitaire': ['Accueil BU'],
    'Poste de sécurité': ['Agent de sécurité'],
    'Restaurant universitaire': ['Gérance restaurant']
  };

  /*
   * Base de connaissances vérifiée.
   * id: identifiant · cat: rubrique · q: question de référence · v: formulations alternatives
   * k: mots-clés forts · a: réponse (markdown léger) · act: actions proposées
   */
  const KB_CATS = {
    plateforme: 'Signalement & suivi',
    numerique: 'Wi-Fi & numérique',
    salles: 'Salles & équipements',
    scolarite: 'Scolarité & administration',
    bibliotheque: 'Bibliothèque',
    urgences: 'Urgences & sécurité',
    campus: 'Vie de campus'
  };

  const KB = [
    // ---------- Signalement & suivi ----------
    { id: 'signaler_comment', cat: 'plateforme', q: 'Comment signaler un problème ?',
      v: ['je veux signaler un probleme', 'declarer un incident', 'faire un signalement', 'ou signaler une panne', 'creer un ticket', 'comment faire une reclamation', 'deposer une plainte pour un probleme sur le campus'],
      k: ['signaler', 'incident', 'ticket', 'reclamation', 'declarer'],
      a: "Pour signaler un problème, ouvrez la page **Signaler**. Ça prend moins de 60 secondes :\n- choisissez la catégorie (Wi-Fi, salle, équipement, administration…)\n- indiquez le bâtiment, la salle et l'urgence\n- décrivez le problème et ajoutez une photo si vous voulez\n\nVous recevez tout de suite un **numéro de ticket** (ex. TCK-0042) pour suivre la demande. Vous pouvez aussi me décrire le problème ici et je crée le ticket pour vous.",
      act: [{ label: 'Signaler un problème', href: 'signaler.html' }] },

    { id: 'suivre_ticket', cat: 'plateforme', q: 'Où puis-je suivre mon ticket ?',
      v: ['suivre mon signalement', 'voir le statut de ma demande', 'ou en est ma demande', 'est ce que mon probleme a ete pris en compte', 'consulter mon ticket', 'mes tickets', 'suivi de ma reclamation'],
      k: ['suivi', 'suivre', 'statut', 'ticket', 'demande', 'traitement'],
      a: "Ouvrez la page **Suivre mon ticket** et saisissez votre numéro (ex. **TCK-0042**). Vous voyez le statut actuel, le service affecté et l'historique.\n\nVous pouvez aussi m'écrire directement le numéro, par exemple « TCK-0042 », et je vous donne son statut.",
      act: [{ label: 'Suivre un ticket', href: 'suivi.html' }] },

    { id: 'delai_traitement', cat: 'plateforme', q: 'Combien de temps faut-il pour traiter un signalement ?',
      v: ['delai de traitement', 'quand mon probleme sera resolu', 'en combien de temps vous repondez', 'temps de reponse', 'delai de resolution', 'ca prend combien de jours'],
      k: ['delai', 'traitement', 'resolution', 'reponse'],
      a: "Le délai cible dépend de la priorité calculée automatiquement :\n- **Critique** : 4 h\n- **Élevée** : 24 h\n- **Moyenne** : 3 jours\n- **Faible** : 5 jours\n\nAu-delà de ce délai, le ticket est marqué **En retard** et l'administration est alertée.",
      act: [{ label: 'Suivre un ticket', href: 'suivi.html' }] },

    { id: 'statuts', cat: 'plateforme', q: 'Que signifient les statuts des tickets ?',
      v: ['signification des statuts', 'que veut dire en analyse', 'difference entre recu et en cours', 'etapes de traitement d un ticket', 'cycle de vie du ticket'],
      k: ['statut', 'etape', 'analyse', 'recu'],
      a: "Un ticket passe par ces étapes :\n- **Reçu** : votre signalement est enregistré\n- **En analyse** : le responsable le vérifie et l'affecte à un service\n- **En cours** : le service compétent intervient\n- **Résolu** : le problème est réglé et vous pouvez noter le service\n- **Rejeté** : la demande est hors périmètre ou en double (le motif est toujours indiqué)",
      act: [] },

    { id: 'anonyme', cat: 'plateforme', q: 'Puis-je signaler anonymement ? Mes données sont-elles protégées ?',
      v: ['signalement anonyme', 'faut il donner mon nom', 'protection de mes donnees personnelles', 'est ce confidentiel', 'mon email est obligatoire', 'vie privee'],
      k: ['anonyme', 'confidentiel', 'nom', 'donnees'],
      a: "Oui. UniCare ne demande **ni nom ni e-mail obligatoires** : un pseudonyme suffit. Le numéro de ticket sert à suivre la demande. Les informations sont utilisées uniquement pour traiter le problème.",
      act: [] },

    { id: 'photo', cat: 'plateforme', q: 'Puis-je ajouter une photo à mon signalement ?',
      v: ['joindre une image', 'envoyer une photo du probleme', 'ajouter une capture', 'mettre une piece jointe'],
      k: ['photo', 'image', 'joindre'],
      a: "Oui, la photo est **facultative** mais très utile : sur le formulaire **Signaler**, utilisez le champ « Photo » (depuis votre téléphone ou votre ordinateur). Elle aide le service à comprendre et à prioriser plus vite.",
      act: [{ label: 'Signaler avec une photo', href: 'signaler.html' }] },

    { id: 'modifier_annuler', cat: 'plateforme', q: 'Comment modifier ou annuler un signalement ?',
      v: ['annuler mon ticket', 'supprimer ma demande', 'corriger mon signalement', 'je me suis trompe dans mon ticket', 'changer les informations de mon ticket'],
      k: ['annuler', 'modifier', 'supprimer', 'corriger'],
      a: "Sur la page **Suivre mon ticket**, saisissez votre numéro : tant que le ticket est **Reçu**, vous pouvez ajouter une précision ou l'annuler. Une fois en traitement, ajoutez simplement un commentaire : le service le verra.",
      act: [{ label: 'Ouvrir le suivi', href: 'suivi.html' }] },

    { id: 'ticket_rejete', cat: 'plateforme', q: 'Pourquoi mon ticket a-t-il été rejeté ?',
      v: ['ma demande a ete refusee', 'ticket rejete pourquoi', 'motif de rejet', 'signalement refuse'],
      k: ['rejete', 'refuse', 'motif'],
      a: "Un ticket est rejeté s'il est **en double** (le problème est déjà signalé), **hors périmètre** de l'université ou **incomplet**. Le motif est affiché dans le suivi du ticket. Vous pouvez refaire un signalement avec plus de détails.",
      act: [{ label: 'Voir mon ticket', href: 'suivi.html' }] },

    { id: 'evaluer', cat: 'plateforme', q: 'Comment évaluer le service après résolution ?',
      v: ['donner mon avis', 'noter la resolution', 'satisfaction du service', 'laisser une note', 'evaluation du traitement'],
      k: ['evaluer', 'avis', 'satisfaction', 'noter'],
      a: "Quand votre ticket passe à **Résolu**, ouvrez-le dans **Suivre mon ticket** : vous pouvez donner une note de **0 à 10** et un commentaire. Ces notes alimentent le taux de satisfaction suivi par l'administration.",
      act: [{ label: 'Évaluer un ticket', href: 'suivi.html' }] },

    { id: 'qr_code', cat: 'plateforme', q: 'À quoi sert le QR code affiché dans les salles ?',
      v: ['scanner le qr code', 'affiche qr code salle', 'code qr signalez en 30 secondes'],
      k: ['qrcode', 'scanner', 'affiche'],
      a: "Le QR code « **Un problème dans cette salle ? Scannez et signalez** » ouvre directement le formulaire UniCare depuis votre téléphone. Vous signalez en 30 secondes, sans chercher le bon contact.",
      act: [{ label: "Voir l'affiche QR", href: 'affiche.html' }] },

    { id: 'priorite', cat: 'plateforme', q: 'Comment la priorité de mon ticket est-elle calculée ?',
      v: ['score de priorite', 'pourquoi mon ticket est en priorite faible', 'comment vous priorisez les demandes', 'qui passe en premier'],
      k: ['priorite', 'score', 'prioriser'],
      a: "Chaque ticket reçoit un **score de priorité** automatique :\n**Score = Urgence (1-4) + Impact (1-3) + Personnes concernées (1-3)**\n- 9-10 : Critique\n- 7-8 : Élevée\n- 5-6 : Moyenne\n- 3-4 : Faible\n\nExemple : Wi-Fi coupé dans une salle d'examen = Critique ; chaise cassée = Faible.",
      act: [] },

    // ---------- Wi-Fi & numérique ----------
    { id: 'wifi_signaler', cat: 'numerique', q: 'Comment signaler un problème Wi-Fi ?',
      v: ['le wifi ne marche pas', 'pas de connexion internet en salle', 'reseau tres lent', 'wifi coupe dans l amphi', 'je n arrive pas a capter le wifi', 'internet ne fonctionne pas'],
      k: ['wifi', 'internet', 'reseau', 'lent', 'capter'],
      a: "Pour un problème Wi-Fi :\n1. Vérifiez que vous êtes sur le réseau **UniCare-Campus** et redémarrez le Wi-Fi de votre appareil.\n2. Si ça ne marche toujours pas, signalez-le en catégorie **Wi-Fi & réseau** en précisant le **bâtiment et la salle**.\n\nLe ticket part directement au **Service informatique (DSI)**. Si plusieurs étudiants sont touchés (ex. salle d'examen), choisissez une urgence élevée.",
      act: [{ label: 'Signaler un problème Wi-Fi', href: 'signaler.html?cat=wifi' }] },

    { id: 'wifi_connexion', cat: 'numerique', q: 'Comment se connecter au Wi-Fi du campus ?',
      v: ['nom du reseau wifi', 'code wifi', 'identifiants wifi', 'acceder au wifi de l universite', 'mot de passe du wifi'],
      k: ['wifi', 'connecter', 'reseau', 'code'],
      a: "Connectez-vous au réseau **UniCare-Campus** avec vos **identifiants ENT** (même identifiant et même mot de passe que l'espace numérique). Le réseau **UniCare-Invités** est réservé aux visiteurs (2 h). En cas d'échec, contactez la DSI au **Bloc A, bureau A-04**.",
      act: [] },

    { id: 'mdp_ent', cat: 'numerique', q: "J'ai oublié mon mot de passe ENT, que faire ?",
      v: ['mot de passe oublie', 'reinitialiser mon mot de passe', 'je n arrive pas a me connecter a l ent', 'compte bloque', 'changer mon mot de passe'],
      k: ['motdepasse', 'oublie', 'ent', 'reinitialiser', 'compte'],
      a: "Sur la page de connexion de l'ENT, cliquez sur **« Mot de passe oublié »** : un lien est envoyé sur votre messagerie étudiante. Si votre compte est bloqué, présentez-vous à la **DSI (Bloc A, bureau A-04)** avec votre carte étudiant, du lundi au vendredi de 8h30 à 16h.",
      act: [] },

    { id: 'email_univ', cat: 'numerique', q: 'Comment accéder à ma messagerie étudiante ?',
      v: ['adresse email universitaire', 'boite mail etudiante', 'consulter mes mails de l universite', 'webmail'],
      k: ['email', 'messagerie', 'webmail'],
      a: "Votre adresse est de la forme **prenom.nom@etudiant.universite.demo**. Accédez-y depuis l'ENT (rubrique **Messagerie**) avec vos identifiants ENT. Vous pouvez aussi la configurer sur votre téléphone.",
      act: [] },

    { id: 'imprimer', cat: 'numerique', q: 'Où puis-je imprimer sur le campus ?',
      v: ['imprimante etudiant', 'faire des photocopies', 'impression de documents', 'scanner un document'],
      k: ['imprimer', 'photocopie', 'impression'],
      a: "Des imprimantes en libre-service se trouvent à la **bibliothèque (rez-de-chaussée)** et au **Bloc B, salle B-01**. L'impression se paie avec la carte étudiant (0,100 DT la page N&B). Imprimante en panne ? Signalez-la en catégorie **Équipement**.",
      act: [{ label: 'Signaler une imprimante en panne', href: 'signaler.html?cat=equipement' }] },

    { id: 'moodle', cat: 'numerique', q: 'Comment accéder aux cours en ligne ?',
      v: ['plateforme moodle', 'telecharger les supports de cours', 'cours en ligne', 'ou trouver les cours'],
      k: ['moodle', 'support', 'plateforme'],
      a: "Les supports de cours sont sur la plateforme **Moodle**, accessible depuis l'ENT avec vos identifiants. Si un cours manque, contactez directement l'enseignant ou le secrétariat du département.",
      act: [] },

    // ---------- Salles & équipements ----------
    { id: 'projecteur', cat: 'salles', q: 'Que faire si le projecteur ne fonctionne pas ?',
      v: ['projecteur casse', 'le videoprojecteur ne s allume pas', 'datashow en panne', 'pas d image sur le projecteur', 'probleme de projection en salle', 'cable hdmi manquant'],
      k: ['projecteur', 'hdmi', 'projection'],
      a: "Vérifiez d'abord que le projecteur est **branché**, que la **source (HDMI)** est bonne et que la télécommande a des piles. Si le problème continue, signalez-le en catégorie **Équipement** avec le numéro de salle : le **Service technique** intervient en priorité pendant les cours.",
      act: [{ label: 'Signaler le projecteur', href: 'signaler.html?cat=equipement' }] },

    { id: 'clim', cat: 'salles', q: 'La climatisation ou le chauffage est en panne, que faire ?',
      v: ['il fait trop chaud dans la salle', 'il fait froid en classe', 'climatiseur ne marche pas', 'radiateur en panne'],
      k: ['climatisation', 'chaud', 'froid'],
      a: "Signalez-le en catégorie **Équipement** en précisant la salle et le nombre de personnes concernées. Le **Service technique** planifie l'intervention ; si la salle devient inutilisable, l'administration peut déplacer le cours.",
      act: [{ label: 'Signaler la climatisation', href: 'signaler.html?cat=equipement' }] },

    { id: 'salle_sale', cat: 'salles', q: 'Comment signaler une salle sale ou mal entretenue ?',
      v: ['la salle est sale', 'toilettes sales', 'poubelles pleines', 'probleme de proprete', 'nettoyage de la salle'],
      k: ['proprete', 'toilette', 'poubelle'],
      a: "Signalez-le en catégorie **Salle & propreté** avec le lieu exact (bâtiment, étage, salle). Une photo aide beaucoup. Le ticket part au **Service d'entretien**, qui intervient en général dans la journée.",
      act: [{ label: 'Signaler un problème de propreté', href: 'signaler.html?cat=salle' }] },

    { id: 'electricite', cat: 'salles', q: 'Les prises électriques ne fonctionnent pas, que faire ?',
      v: ['pas de courant dans la salle', 'prise en panne', 'je ne peux pas charger mon ordinateur', 'lumiere en panne', 'coupure d electricite'],
      k: ['prise', 'electricite', 'lumiere', 'courant'],
      a: "Signalez-le en catégorie **Équipement** en précisant la salle et l'emplacement des prises. ⚠️ Si vous voyez des fils dénudés, des étincelles ou une odeur de brûlé, éloignez-vous et appelez le **poste de sécurité (poste 100)**.",
      act: [{ label: 'Signaler une panne électrique', href: 'signaler.html?cat=equipement' }] },

    { id: 'mobilier', cat: 'salles', q: 'Comment signaler une chaise ou une table cassée ?',
      v: ['chaise cassee', 'table abimee', 'mobilier endommage', 'banc casse dans l amphi'],
      k: ['mobilier', 'chaise', 'table'],
      a: "Signalez-le en catégorie **Équipement** avec la salle. Ce type de demande a souvent une priorité **faible** (sauf si c'est dangereux) et est traité sous 5 jours par le Service technique.",
      act: [{ label: 'Signaler du mobilier', href: 'signaler.html?cat=equipement' }] },

    { id: 'reserver_salle', cat: 'salles', q: 'Comment réserver une salle de travail ?',
      v: ['reserver une salle pour reviser', 'salle de travail en groupe', 'reservation de salle', 'salle libre pour etudier'],
      k: ['reserver', 'reservation', 'reviser'],
      a: "Les salles de travail de groupe se réservent à l'**accueil de la bibliothèque** ou par e-mail à **bu@universite.demo**, jusqu'à 7 jours à l'avance, pour 2 h maximum. Les salles de cours libres sont affichées chaque matin au Bloc A.",
      act: [] },

    // ---------- Scolarité & administration ----------
    { id: 'contacter_admin', cat: 'scolarite', q: "Comment contacter l'administration ?",
      v: ['joindre la scolarite', 'numero de telephone de l administration', 'adresse email de la scolarite', 'parler a un conseiller', 'horaires de la scolarite', 'bureau de la scolarite'],
      k: ['contact', 'administration', 'scolarite', 'conseiller'],
      a: "La **Scolarité** est au **bâtiment Administration, guichets 1 et 2**, du lundi au vendredi de **8h30 à 16h** (vendredi jusqu'à 12h30).\n- E-mail : **scolarite@universite.demo**\n- Téléphone : **poste 210**\n\nPour une demande écrite suivie, vous pouvez aussi créer un ticket en catégorie **Administration**.",
      act: [{ label: 'Créer une demande administrative', href: 'signaler.html?cat=administration' }] },

    { id: 'attestation', cat: 'scolarite', q: 'Quels documents faut-il pour une attestation de scolarité ?',
      v: ['demander une attestation', 'certificat de scolarite', 'obtenir une attestation d inscription', 'papier pour prouver que je suis etudiant'],
      k: ['attestation', 'certificat'],
      a: "Pour une **attestation de scolarité**, il faut :\n- votre **carte étudiant** (ou une pièce d'identité)\n- votre **numéro d'inscription**\n- être **inscrit pour l'année en cours** (frais réglés)\n\nDemande au guichet de la Scolarité ou en ligne sur l'ENT (rubrique **Mes documents**). Délai : **48 h**.",
      act: [{ label: 'Contacter la scolarité', ask: "Comment contacter l'administration ?" }] },

    { id: 'releve_notes', cat: 'scolarite', q: 'Comment obtenir mon relevé de notes ?',
      v: ['consulter mes notes', 'resultats des examens', 'bulletin de notes', 'mes resultats du semestre'],
      k: ['relevenotes', 'note', 'resultat', 'bulletin'],
      a: "Vos **notes** sont publiées sur l'ENT (rubrique **Résultats**) après la délibération. Le **relevé de notes officiel** se demande à la Scolarité (délai 3 jours ouvrables). En cas d'erreur de note, faites une demande de vérification dans les 5 jours suivant la publication.",
      act: [] },

    { id: 'inscription', cat: 'scolarite', q: "Comment s'inscrire ou se réinscrire ?",
      v: ['reinscription en ligne', 'dossier d inscription', 'date limite d inscription', 'frais d inscription'],
      k: ['inscription', 'reinscription', 'frais'],
      a: "L'**inscription et la réinscription** se font en ligne sur l'ENT pendant la période annoncée (en général juillet–septembre). Vous payez les frais en ligne puis déposez les pièces demandées à la Scolarité. Un problème avec le dossier ? Créez un ticket **Administration**.",
      act: [{ label: 'Demande administrative', href: 'signaler.html?cat=administration' }] },

    { id: 'emploi_du_temps', cat: 'scolarite', q: 'Où trouver mon emploi du temps ?',
      v: ['planning des cours', 'emploi du temps du semestre', 'horaire des cours', 'changement de salle', 'calendrier des examens'],
      k: ['edt', 'planning', 'calendrier'],
      a: "L'**emploi du temps** est disponible sur l'ENT (rubrique **Planning**) et affiché au **Bloc A**. Les changements de salle de dernière minute y sont mis à jour. Le **calendrier des examens** est publié 3 semaines avant la session.",
      act: [] },

    { id: 'absence', cat: 'scolarite', q: 'Comment justifier une absence ?',
      v: ['j etais malade', 'certificat medical absence', 'absence a un examen', 'justificatif d absence'],
      k: ['absence', 'justifier', 'justificatif'],
      a: "Déposez votre **justificatif** (certificat médical, convocation officielle…) à la Scolarité dans un délai de **48 h** après le retour. Pour une absence à un examen, le justificatif doit être déposé sous **72 h** pour demander une session de rattrapage.",
      act: [] },

    { id: 'carte_etudiant', cat: 'scolarite', q: "J'ai perdu ma carte étudiant, que faire ?",
      v: ['carte etudiant perdue', 'refaire ma carte etudiant', 'duplicata de carte', 'badge perdu', 'carte volee'],
      k: ['carteetudiant', 'duplicata', 'badge'],
      a: "Déclarez la perte à la **Scolarité** pour bloquer la carte, puis demandez un **duplicata** (5 DT, photo d'identité). Délai : environ **1 semaine**. Pensez aussi à vérifier aux **objets trouvés** (poste de sécurité, entrée principale).",
      act: [] },

    { id: 'bourse', cat: 'scolarite', q: 'Comment faire une demande de bourse ?',
      v: ['demande de bourse', 'aide financiere etudiant', 'quand est versee la bourse', 'retard de bourse'],
      k: ['bourse', 'financiere'],
      a: "Les demandes de **bourse** se font en ligne pendant la période annoncée par l'office des œuvres universitaires. Pour un retard de versement ou un dossier bloqué, contactez le **bureau des bourses** (bâtiment Administration, guichet 3) ou créez un ticket **Administration**.",
      act: [{ label: 'Demande administrative', href: 'signaler.html?cat=administration' }] },

    // ---------- Bibliothèque ----------
    { id: 'biblio_horaires', cat: 'bibliotheque', q: 'Quels sont les horaires de la bibliothèque ?',
      v: ['quand ouvre la bibliotheque', 'la bu est ouverte le samedi', 'heure de fermeture de la bibliotheque'],
      k: ['bibliotheque', 'horaire', 'ouverte'],
      a: "La **bibliothèque** est ouverte du **lundi au vendredi de 8h à 19h** et le **samedi de 8h à 13h**. Pendant les examens, elle ferme à **21h** en semaine.",
      act: [] },

    { id: 'biblio_emprunt', cat: 'bibliotheque', q: 'Comment emprunter des livres à la bibliothèque ?',
      v: ['combien de livres je peux emprunter', 'duree d emprunt', 'prolonger un emprunt', 'pret de livres'],
      k: ['emprunt', 'livre', 'prolonger'],
      a: "Avec votre **carte étudiant**, vous pouvez emprunter **3 livres pour 15 jours**, renouvelable une fois (à l'accueil ou sur le catalogue en ligne), sauf si le livre est réservé.",
      act: [] },

    { id: 'biblio_retard', cat: 'bibliotheque', q: "Que se passe-t-il si je rends un livre en retard ?",
      v: ['penalite de retard livre', 'amende bibliotheque', 'livre perdu bibliotheque', 'suspension de pret'],
      k: ['retard', 'penalite', 'amende'],
      a: "En cas de retard, le prêt est **suspendu** autant de jours que le retard. Un livre perdu ou abîmé doit être **remplacé**. Aucune attestation de fin d'année n'est délivrée tant qu'un livre n'est pas rendu.",
      act: [] },

    // ---------- Urgences & sécurité ----------
    { id: 'urgence', cat: 'urgences', q: 'Comment signaler une urgence ?',
      v: ['c est urgent', 'situation dangereuse', 'il y a un incendie', 'fuite d eau importante', 'numero d urgence du campus', 'appeler la securite'],
      k: ['urgence', 'danger', 'incendie', 'fuite', 'securite'],
      a: "🚨 **En cas de danger immédiat** (incendie, blessé, fuite importante) : appelez le **poste de sécurité (poste 100)** ou la **Protection civile (198)**, puis éloignez-vous.\n\nPour un problème urgent sans danger immédiat, créez un ticket avec l'urgence **Critique** : il est traité en moins de **4 h**.",
      act: [{ label: 'Signaler en urgence', href: 'signaler.html?cat=securite&urg=4' }] },

    { id: 'objet_perdu', cat: 'urgences', q: "J'ai perdu un objet, où le chercher ?",
      v: ['objets trouves', 'j ai oublie mon sac', 'telephone perdu sur le campus', 'perdu mes cles'],
      k: ['objetperdu', 'perdu', 'oublie', 'sac'],
      a: "Les **objets trouvés** sont centralisés au **poste de sécurité** (entrée principale), du lundi au samedi de 8h à 18h. Munissez-vous d'une pièce d'identité. Les objets sont conservés 1 mois.",
      act: [] },

    { id: 'sante', cat: 'urgences', q: 'Où se trouve l\'infirmerie en cas de malaise ?',
      v: ['je me sens mal', 'infirmerie du campus', 'voir un medecin', 'quelqu un a fait un malaise', 'blesse'],
      k: ['sante', 'infirmerie', 'malaise', 'medecin'],
      a: "L'**infirmerie** est au **rez-de-chaussée du Bloc C**, de 8h à 17h. En cas de malaise grave, appelez le **poste de sécurité (poste 100)** ou le **SAMU (190)** et restez auprès de la personne.",
      act: [] },

    { id: 'harcelement', cat: 'urgences', q: 'Comment signaler un harcèlement ou une agression ?',
      v: ['je suis harcele', 'victime d agression', 'discrimination sur le campus', 'comportement inapproprie', 'menace'],
      k: ['harcelement', 'agression', 'discrimination', 'menace'],
      a: "Vous n'êtes pas seul·e. Vous pouvez contacter **en toute confidentialité** la **cellule d'écoute** (Bloc C, bureau C-12, **ecoute@universite.demo**). En cas de danger immédiat, appelez le **poste de sécurité (poste 100)** ou la **police (197)**. Ce type de situation n'est pas traité par ticket public, pour protéger votre vie privée.",
      act: [] },

    // ---------- Vie de campus ----------
    { id: 'restaurant', cat: 'campus', q: 'Quels sont les horaires du restaurant universitaire ?',
      v: ['a quelle heure ouvre le restaurant', 'ou acheter les tickets de resto', 'menu de la cantine', 'heure du dejeuner au restaurant', 'prix du repas'],
      k: ['restaurant', 'repas', 'dejeuner', 'menu', 'horaire'],
      a: "Le **restaurant universitaire** sert le déjeuner de **11h30 à 14h** et le dîner de **18h30 à 20h**. Les tickets s'achètent au guichet du restaurant (0,200 DT le repas) avec la carte étudiant. Un problème d'hygiène ? Signalez-le en catégorie **Restauration**.",
      act: [{ label: 'Signaler un problème au restaurant', href: 'signaler.html?cat=restauration' }] },

    { id: 'horaires_campus', cat: 'campus', q: "Quels sont les horaires d'ouverture du campus ?",
      v: ['a quelle heure ferme l universite', 'le campus est ouvert le week end', 'la fac est ouverte le samedi', 'heure d ouverture des batiments'],
      k: ['campus', 'horaire', 'ouverture', 'ferme'],
      a: "Le **campus** est ouvert du **lundi au samedi de 7h30 à 20h**. Il est fermé le dimanche et les jours fériés. Les bâtiments de cours ferment à 19h.",
      act: [] },

    { id: 'about', cat: 'campus', q: "Qu'est-ce que UniCare ?",
      v: ['qui es tu', 'tu es un robot', 'que peux tu faire', 'a quoi sert cette plateforme', 'presente toi'],
      k: ['unicare', 'robot', 'plateforme'],
      a: "Je suis l'**assistant UniCare** 🤖. Je réponds aux questions fréquentes à partir d'une **base de connaissances vérifiée** par l'administration, et je peux :\n- **créer un ticket** si vous me décrivez un problème\n- donner le **statut d'un ticket** (ex. « TCK-0042 »)\n- vous **orienter** vers le bon service si je n'ai pas la réponse.",
      act: [] }
  ];

  g.UC_DATA = { CATEGORIES, BUILDINGS, STATUSES, URGENCY, IMPACT, PEOPLE, SLA, AGENTS, KB_CATS };
  g.UC_KB = KB;
})(typeof window !== 'undefined' ? window : globalThis);
