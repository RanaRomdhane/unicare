/*
 * UniCare — moteur de compréhension du chatbot (100 % local, sans serveur).
 * Pipeline : normalisation → expressions → synonymes → racinisation → correction des fautes
 * → score hybride (similarité TF-IDF par formulation + couverture des mots-clés) → seuil de confiance.
 * Hors périmètre : refus honnête + escalade vers un conseiller (jamais de réponse inventée).
 */
(function (g) {
  const KB = g.UC_KB;

  const STOP = new Set(('a au aux avec ce ces cet cette dans de des du elle en et eux il ils je la le les leur lui ma mais me meme mes moi mon ne nos notre nous on ou par pas pour qu que qui sa se ses son sur ta te tes toi ton tu un une vos votre vous c d j l m n s t y est suis es sont etre ete ai as avons avez ont avoir fait faire faut peut peux puis veux voudrais aimerais svp stp sil plait alors donc comment quoi quel quelle quels quelles quand combien ca cela ceci tres bien aussi encore deja besoin aide aider dois doit dire savoir sais voir trouver chez mettre si est-ce estce y-a il-y-a etait sera seront va vais aller fais fait faisons trouve situe savoir donne donner donnez moi la-bas ici the it is what how where can i my of to do to for and or').split(' '));

  // Expressions multi-mots → jeton unique (appliquées sur le texte normalisé)
  const PHRASES = [
    [/\bwi ?fi\b|\bwiifi\b|\bwify\b|\bwiffi\b|\bwiffy\b/g, ' wifi '],
    [/\bmots? de passe?\b|\bmdp\b|\bpassword\b/g, ' motdepasse '],
    [/\bemplois? du temps\b|\bedt\b/g, ' edt '],
    [/\b(?:ne|n) (?:s )?(?:marche|marchent|fonctionne|fonctionnent|allume|allument|demarre|charge|repond|capte|connecte|projette|refroidit|chauffe)\w* (?:pas|plus|jamais)\b/g, ' panne '],
    [/\b(?:marche|marchent|fonctionne|fonctionnent|capte|allume)\w* (?:pas|plus)\b/g, ' panne '],
    [/\bpas d ?(wifi|internet|reseau|connexion|courant|electricite|lumiere|image|eau)\b/g, ' panne $1 '],
    [/\bhors service\b|\bhs\b/g, ' panne '],
    [/\bcombien de (?:temps|jours|heures)\b/g, ' delai '],
    [/\bdonnees personnelles\b|\bvie privee\b/g, ' anonyme '],
    [/\bpieces? jointes?\b/g, ' photo '],
    [/\bcartes? (?:d )?etudiante?s?\b/g, ' carteetudiant '],
    [/\bqr ?codes?\b|\bcodes? qr\b/g, ' qrcode '],
    [/\bobjets? (?:perdus?|trouves?)\b/g, ' objetperdu '],
    [/\bcours en ligne\b|\be ?learning\b/g, ' moodle '],
    [/\baides? financieres?\b/g, ' bourse '],
    [/\breleves? de notes?\b/g, ' relevenotes '],
    [/\bprise? en (?:compte|charge)\b/g, ' traitement '],
    [/\bmal entretenue?s?\b/g, ' proprete '],
    [/\bfait (?:trop )?chaud\b/g, ' chaud '],
    [/\bfait (?:trop )?froid\b/g, ' froid '],
    [/\bweek ?end\b/g, ' weekend '],
    [/\bun conseiller\b|\bune personne\b|\bun humain\b|\bun agent\b/g, ' conseiller '],
    [/\bje me suis trompee?\b/g, ' corriger ']
  ];

  // Synonymes mot → forme canonique
  const SYN = {
    internet: 'wifi', reseau: 'wifi', reseaux: 'wifi', eduroam: 'wifi', connexion: 'wifi', wlan: 'wifi',
    videoprojecteur: 'projecteur', videoprojecteurs: 'projecteur', datashow: 'projecteur', beamer: 'projecteur', retroprojecteur: 'projecteur', projo: 'projecteur', proj: 'projecteur', projecteurs: 'projecteur',
    clim: 'climatisation', climatiseur: 'climatisation', climatiseurs: 'climatisation', chauffage: 'climatisation', radiateur: 'climatisation', radiateurs: 'climatisation', ventilation: 'climatisation', climatisations: 'climatisation',
    certificat: 'attestation', certificats: 'attestation', attestations: 'attestation',
    biblio: 'bibliotheque', bu: 'bibliotheque', mediatheque: 'bibliotheque', bibliotheques: 'bibliotheque',
    resto: 'restaurant', cantine: 'restaurant', restau: 'restaurant', ru: 'restaurant', cafeteria: 'restaurant', refectoire: 'restaurant', manger: 'repas',
    declarer: 'signaler', reporter: 'signaler', remonter: 'signaler', signalement: 'signaler', signalements: 'signaler', signale: 'signaler', declaration: 'signaler', report: 'signaler',
    suivi: 'suivre', suivre: 'suivre', avancement: 'suivre', track: 'suivre',
    horaires: 'horaire', heure: 'horaire', heures: 'horaire', ouvre: 'ouverte', ouvert: 'ouverte', ouverture: 'ouverte', ferme: 'ferme', fermeture: 'ferme',
    contacter: 'contact', joindre: 'contact', appeler: 'contact', telephone: 'contact', numero: 'contact', contacts: 'contact',
    mail: 'email', mails: 'email', courriel: 'email', emails: 'email', messagerie: 'email', gmail: 'email', outlook: 'email',
    emprunter: 'emprunt', emprunts: 'emprunt', preter: 'emprunt', pret: 'emprunt', livres: 'livre', ouvrage: 'livre', ouvrages: 'livre', bouquin: 'livre',
    perdue: 'perdu', perdus: 'perdu', egare: 'perdu', egaree: 'perdu', volee: 'perdu', vole: 'perdu',
    urgent: 'urgence', urgente: 'urgence', urgences: 'urgence', grave: 'urgence', dangereux: 'danger', dangereuse: 'danger',
    feu: 'incendie', fumee: 'incendie', flammes: 'incendie',
    notes: 'note', resultats: 'resultat', bulletin: 'resultat',
    noter: 'evaluer', evaluation: 'evaluer', satisfait: 'satisfaction', avis: 'evaluer',
    sale: 'proprete', sales: 'proprete', propre: 'proprete', nettoyage: 'proprete', nettoyer: 'proprete', dechets: 'proprete', poubelles: 'poubelle', salete: 'proprete', toilettes: 'toilette', wc: 'toilette', sanitaires: 'toilette',
    imprimante: 'imprimer', imprimantes: 'imprimer', impression: 'imprimer', photocopie: 'imprimer', photocopies: 'imprimer', photocopieuse: 'imprimer', scanner: 'imprimer', imprimer: 'imprimer',
    chaise: 'mobilier', chaises: 'mobilier', table: 'mobilier', tables: 'mobilier', banc: 'mobilier', bancs: 'mobilier', bureau_: 'mobilier', meuble: 'mobilier',
    prise: 'electricite', prises: 'electricite', electrique: 'electricite', electriques: 'electricite', courant: 'electricite', lumiere: 'electricite', lampe: 'electricite', eclairage: 'electricite',
    absent: 'absence', absences: 'absence', justificatif: 'justifier',
    reinscrire: 'inscription', inscrire: 'inscription', reinscription: 'inscription', inscriptions: 'inscription',
    planning: 'edt', calendrier: 'edt',
    harcele: 'harcelement', harcelee: 'harcelement', agresse: 'agression', agressee: 'agression', menaces: 'menace', menace: 'menace',
    malade: 'sante', blesse: 'sante', blessee: 'sante', infirmiere: 'infirmerie', docteur: 'medecin', mal: 'sante',
    delais: 'delai', longtemps: 'delai', rapidement: 'delai',
    anonymat: 'anonyme', confidentialite: 'confidentiel', confidentielle: 'confidentiel', identite: 'nom',
    photos: 'photo', image: 'photo', images: 'photo', capture: 'photo',
    annulation: 'annuler', supprimer: 'annuler', retirer: 'annuler', modification: 'modifier', changer: 'modifier', corriger: 'modifier', editer: 'modifier',
    rejet: 'rejete', refuse: 'rejete', refusee: 'rejete', rejetee: 'rejete', refus: 'rejete',
    prioritaire: 'priorite', priorites: 'priorite', prioriser: 'priorite', priorisez: 'priorite',
    reservation: 'reserver', reserve: 'reserver',
    tickets: 'ticket', demandes: 'demande', requete: 'demande', reclamations: 'reclamation', plainte: 'reclamation',
    cassee: 'casse', casses: 'casse', cassees: 'casse', brise: 'casse', abime: 'casse', abimee: 'casse', endommage: 'casse', endommagee: 'casse', defectueux: 'casse', defectueuse: 'casse',
    coupe: 'panne', coupee: 'panne', coupure: 'panne', pannes: 'panne', bug: 'panne', plante: 'panne', mort: 'panne', bloque: 'panne',
    probleme: 'probleme', problemes: 'probleme', souci: 'probleme', soucis: 'probleme', incident: 'incident', incidents: 'incident',
    statuts: 'statut', etat: 'statut', etapes: 'etape',
    universite: 'campus', fac: 'campus', faculte: 'campus',
    robot: 'robot', bot: 'robot', chatbot: 'robot', ia: 'robot', assistant: 'robot',
    repas: 'repas', dejeuner: 'repas', diner: 'repas', menu: 'repas',
    rendre: 'retard', rends: 'retard', amende: 'penalite', penalites: 'penalite'
  };

  function norm(s) {
    return (' ' + String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[’'`]/g, ' ').replace(/[^a-z0-9#\s-]/g, ' ').replace(/-/g, ' ').replace(/\s+/g, ' ') + ' ');
  }

  function applyPhrases(s) {
    for (const [re, rep] of PHRASES) s = s.replace(re, rep);
    return s;
  }

  function stem(w) {
    if (w.length <= 4) return w;
    const suf = ['ements', 'ement', 'ations', 'ation', 'ateurs', 'ateur', 'ables', 'able', 'euses', 'euse', 'eurs', 'eur', 'ees', 'ee', 'es', 'er', 'ez', 's', 'e', 'x'];
    for (const s of suf) {
      if (w.endsWith(s) && w.length - s.length >= 4) { w = w.slice(0, -s.length); break; }
    }
    return w.slice(0, 6);
  }

  // Mot brut → jeton canonique (avant racinisation)
  function canon(w) { return SYN[w] || w; }

  function rawTokens(text) {
    return applyPhrases(norm(text)).trim().split(' ').filter(w => w && !STOP.has(w) && !/^\d+$/.test(w));
  }

  // ----- Index -----
  const docs = KB.map(e => {
    const phrases = [e.q, ...e.v].map(p => rawTokens(p).map(w => stem(canon(w))));
    const kw = new Set(e.k.flatMap(k => rawTokens(k).map(w => stem(canon(w)))));
    const all = new Set([...phrases.flat(), ...kw]);
    return { e, phrases: phrases.map(p => new Set(p)), kw, all };
  });
  const N = docs.length;
  const df = new Map();
  docs.forEach(d => d.all.forEach(t => df.set(t, (df.get(t) || 0) + 1)));
  const idf = t => Math.log(1 + N / (df.get(t) || 0.5));
  const MAX_IDF = Math.log(1 + N / 0.5);

  // Vocabulaire brut pour la correction des fautes de frappe
  const rawVocab = new Map(); // mot brut canonique → racine
  KB.forEach(e => [e.q, ...e.v, ...e.k].forEach(p => rawTokens(p).forEach(w => { const c = canon(w); rawVocab.set(c, stem(c)); rawVocab.set(w, stem(c)); })));
  Object.keys(SYN).forEach(w => rawVocab.set(w, stem(SYN[w])));
  const stemSet = new Set(df.keys());

  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    const m = a.length, n = b.length; let prev = Array.from({ length: n + 1 }, (_, i) => i);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  }

  const fixCache = new Map();
  function toStem(w) {
    const c = canon(w), s = stem(c);
    if (stemSet.has(s) || w.length < 6) return { s, known: stemSet.has(s) };
    if (fixCache.has(w)) return fixCache.get(w);
    const maxD = w.length >= 9 ? 2 : 1;
    let best = null, bd = 9;
    for (const [rw, rs] of rawVocab) {
      if (!stemSet.has(rs) || rw[0] !== w[0] || rw.length < 5) continue;
      const d = lev(w, rw);
      if (d < bd) { bd = d; best = rs; if (d === 0) break; }
    }
    const r = bd <= maxD ? { s: best, known: true, fixed: true } : { s, known: false };
    fixCache.set(w, r);
    return r;
  }

  // ----- Extraction d'entités -----
  function extractLocation(text) {
    const n = norm(text);
    let m = n.match(/\b(salle|amphi|amphitheatre|labo|laboratoire|bureau)\s*(?:n ?)?([a-z]?\s?-?\d{1,3}[a-z]?)\b/);
    if (m) {
      const kind = { amphitheatre: 'Amphi', amphi: 'Amphi', labo: 'Labo', laboratoire: 'Labo', bureau: 'Bureau', salle: 'Salle' }[m[1]];
      return { room: (kind + ' ' + m[2].replace(/[\s-]/g, '').toUpperCase()), building: guessBuilding(m[2], m[1]) };
    }
    m = n.match(/\b([abc])\s?-?(\d{1,3})\b/);
    if (m) return { room: 'Salle ' + m[1].toUpperCase() + m[2], building: 'Bloc ' + m[1].toUpperCase() };
    m = n.match(/\bbloc\s([abc])\b/);
    if (m) return { room: '', building: 'Bloc ' + m[1].toUpperCase() };
    if (/\bbibliotheque|\bbu\b|\bbiblio\b/.test(n)) return { room: '', building: 'Bibliothèque' };
    if (/\brestaurant|\bresto\b|\bcantine\b/.test(n)) return { room: '', building: 'Restaurant universitaire' };
    if (/\bamphi/.test(n)) return { room: '', building: 'Amphithéâtres' };
    return null;
  }
  function guessBuilding(code, kind) {
    if (/amphi/.test(kind)) return 'Amphithéâtres';
    const l = String(code).trim()[0];
    return /[abc]/.test(l) ? 'Bloc ' + l.toUpperCase() : '';
  }

  function stripLocation(text) {
    return norm(text).replace(/\b(salle|amphi|amphitheatre|labo|laboratoire|bureau)\s*(?:n ?)?[a-z]?\s?-?\d{1,3}[a-z]?\b/g, ' $1 ')
      .replace(/\b[abc]\s?-?\d{1,3}\b/g, ' ').replace(/\bbloc\s[abc]\b/g, ' ');
  }

  const CAT_SIGNALS = [
    ['wifi', ['wifi', 'motdep']],
    ['securite', ['incend', 'urgenc', 'danger', 'fuite', 'agress', 'securi']],
    ['equipement', ['projec', 'electr', 'imprim', 'mobili', 'climat', 'chaud', 'froid', 'hdmi', 'ordina', 'casse']],
    ['salle', ['propre', 'toilet', 'poubel', 'salle']],
    ['bibliotheque', ['biblio', 'livre']],
    ['restauration', ['restau', 'repas']],
    ['administration', ['attest', 'inscri', 'bourse', 'releve', 'note', 'scolar', 'admini']]
  ];
  const PROBLEM = new Set(['panne', 'casse', 'probleme', 'incident', 'fuite', 'proprete', 'lent', 'chaud', 'froid', 'urgence', 'danger', 'incendie', 'poubelle', 'inonde', 'odeur'].map(w => stem(w)));
  const QUESTION_RE = /^\s*(comment|que |quoi|ou |quand|pourquoi|combien|est ce|puis je|peut on|peux tu|faut il|quel|quelle|a quoi|qu est|dois je|y a t il)/;

  function detectCategory(stems) {
    for (const [cat, sig] of CAT_SIGNALS) if (stems.some(s => sig.some(p => s.startsWith(p)))) return cat;
    return null;
  }

  // ----- Intentions conversationnelles -----
  const GREET = /^(bonjour|bonsoir|salut|hello|hey|coucou|salam|aslema|hi|yo|bjr|slt|cc)\b/;
  const THANKS = /\b(merci|thanks|thank you|parfait|super|genial|top|cool|ok merci|d accord merci)\b/;
  const BYE = /\b(au revoir|bye|a bientot|a plus|bonne journee|bonne soiree|ciao)\b/;
  const TICKET_RE = /\b(?:tck|ticket)\s*[-#n°:]*\s*(\d{1,5})\b/i;

  function score(qStems) {
    const qset = [...new Set(qStems.map(x => x.s))];
    const w = t => (stemSet.has(t) ? idf(t) : MAX_IDF * 0.55);
    const qWeight = qset.reduce((a, t) => a + w(t), 0) || 1;
    const qNorm = Math.sqrt(qset.reduce((a, t) => a + w(t) ** 2, 0)) || 1;
    return docs.map(d => {
      let best = 0;
      for (const p of d.phrases) {
        if (!p.size) continue;
        let dot = 0, pn = 0;
        p.forEach(t => { const x = idf(t); pn += x * x; if (qset.includes(t)) dot += x * x; });
        const cos = dot / (qNorm * Math.sqrt(pn));
        if (cos > best) best = cos;
      }
      let cov = 0, kw = 0;
      qset.forEach(t => { if (d.all.has(t)) cov += w(t); if (d.kw.has(t)) kw += w(t); });
      const s = 0.5 * best + 0.3 * (cov / qWeight) + 0.2 * (kw / qWeight);
      return { e: d.e, s, cov: cov / qWeight };
    }).sort((a, b) => b.s - a.s);
  }

  const T_HIGH = 0.42, T_LOW = 0.27;

  function understand(text) {
    const raw = String(text || '').trim();
    const n = norm(raw).trim();
    const res = { text: raw };
    if (!n) return { ...res, type: 'empty' };

    const tm = raw.match(TICKET_RE);
    if (tm) return { ...res, type: 'ticket', ticketId: 'TCK-' + tm[1].padStart(4, '0') };

    const toks = rawTokens(stripLocation(raw));
    const stems = toks.map(toStem);
    const st = stems.map(x => x.s);

    if (GREET.test(n) && toks.filter(t => !GREET.test(t)).length <= 1) return { ...res, type: 'greeting' };
    if (THANKS.test(n) && toks.length <= 3) return { ...res, type: 'thanks' };
    if (BYE.test(n) && toks.length <= 3) return { ...res, type: 'bye' };

    const location = extractLocation(raw);
    const category = detectCategory(st);
    const hasProblem = st.some(s => PROBLEM.has(s));
    const isQuestion = QUESTION_RE.test(n) || raw.includes('?') || /\b(que faire|quoi faire|je fais quoi|comment faire|on fait quoi)\b/.test(n);

    if (!stems.length) return { ...res, type: 'fallback', reason: 'empty', location, category };

    const ranked = score(stems);
    const top = ranked[0];
    const second = ranked[1];
    const conf = top.s;
    const suggestions = ranked.slice(1, 4).filter(r => r.s > 0.15).map(r => r.e);
    const reportable = !!(category && hasProblem && category !== 'administration');
    const out = { ...res, location, category, hasProblem, isQuestion, conf, top: top.e, suggestions, ranked: ranked.slice(0, 5).map(r => ({ id: r.e.id, s: +r.s.toFixed(3) })) };

    // Description d'un problème (affirmation) → création de ticket en priorité
    if (reportable && !isQuestion) return { ...out, type: 'report', entry: conf >= T_LOW ? top.e : null };

    if (top.cov < 0.34) return reportable ? { ...out, type: 'report', entry: null } : { ...out, type: 'fallback' };
    if (conf >= T_HIGH || (conf >= T_LOW && top.cov >= 0.5 && conf - (second ? second.s : 0) > 0.04)) {
      return { ...out, type: 'faq', entry: top.e, offerReport: reportable };
    }
    if (conf >= T_LOW) return { ...out, type: 'unsure', entry: top.e, offerReport: reportable };
    if (reportable) return { ...out, type: 'report', entry: null };
    return { ...out, type: 'fallback' };
  }

  // Score de priorité (utilisé par le formulaire et le chatbot)
  function priority(urgency, impact, people) {
    const s = (+urgency || 1) + (+impact || 1) + (+people || 1);
    const label = s >= 9 ? 'Critique' : s >= 7 ? 'Élevée' : s >= 5 ? 'Moyenne' : 'Faible';
    return { score: s, label };
  }

  // Contexte compact de la base pour un LLM (RAG simple)
  function kbContext(entries) {
    return (entries || KB).map(e => `### ${e.q}\n${e.a.replace(/\*\*/g, '')}`).join('\n\n');
  }

  const API = { understand, priority, extractLocation, kbContext, norm, KB, T_HIGH, T_LOW };
  g.UC_BOT = API;
  if (typeof module !== 'undefined') module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
