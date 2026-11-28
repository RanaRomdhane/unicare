/* UniCare — stockage local (simule Google Sheets) : tickets, journal du chatbot, réglages */
(function (g) {
  const D = g.UC_DATA;
  const K = { tickets: 'uc_tickets_v1', mine: 'uc_my_tickets', logs: 'uc_chat_logs', settings: 'uc_settings', session: 'uc_session' };
  const H = 3600e3;

  const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { console.warn('Stockage plein', e); return false; } };

  function priority(u, i, p) {
    const s = (+u || 1) + (+i || 1) + (+p || 1);
    return { score: s, label: s >= 9 ? 'Critique' : s >= 7 ? 'Élevée' : s >= 5 ? 'Moyenne' : 'Faible' };
  }

  // ---------- Données de démonstration (générateur déterministe) ----------
  function seed() {
    let x = 20261128;
    const rnd = () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648;
    const pick = a => a[Math.floor(rnd() * a.length)];
    const samples = {
      wifi: ['Wi-Fi coupé depuis ce matin', 'Connexion très lente, impossible de charger Moodle', 'Le réseau UniCare-Campus n\'apparaît pas', 'Déconnexions toutes les 5 minutes'],
      salle: ['Salle sale après le TD de la veille', 'Poubelles pleines dans le couloir', 'Toilettes hors d\'usage au 1er étage', 'Tableau blanc impossible à effacer'],
      equipement: ['Projecteur qui ne s\'allume pas', 'Climatisation en panne, 32°C dans la salle', 'Plusieurs prises sans courant', 'Chaise cassée au 3e rang', 'Imprimante bloquée (bourrage papier)'],
      administration: ['Attestation demandée il y a 10 jours, toujours rien', 'Erreur sur mon relevé de notes', 'Emploi du temps non mis à jour', 'Problème de réinscription en ligne'],
      bibliotheque: ['Catalogue en ligne inaccessible', 'Lampes de lecture en panne en salle 2', 'Livre réservé introuvable'],
      securite: ['Porte de secours bloquée', 'Éclairage du parking en panne le soir', 'Fuite d\'eau près du tableau électrique'],
      restauration: ['File d\'attente trop longue, guichet unique ouvert', 'Problème d\'hygiène sur les plateaux', 'Distributeur d\'eau en panne']
    };
    const bByCat = { wifi: ['Bloc A', 'Bloc B', 'Bloc C', 'Amphithéâtres', 'Bibliothèque'], salle: ['Bloc A', 'Bloc B', 'Bloc C', 'Amphithéâtres'], equipement: ['Bloc A', 'Bloc B', 'Bloc C', 'Amphithéâtres'], administration: ['Administration'], bibliotheque: ['Bibliothèque'], securite: ['Foyer / extérieur', 'Bloc C', 'Bloc A'], restauration: ['Restaurant universitaire'] };
    const weights = ['wifi', 'wifi', 'wifi', 'equipement', 'equipement', 'equipement', 'salle', 'salle', 'administration', 'administration', 'bibliotheque', 'securite', 'restauration'];
    const now = Date.now();
    const out = [];
    for (let i = 1; i <= 46; i++) {
      const cat = pick(weights);
      const building = pick(bByCat[cat]);
      const room = /Bloc/.test(building) ? building.slice(-1) + (Math.floor(rnd() * 3) + 1) + String(Math.floor(rnd() * 20) + 1).padStart(2, '0') : building === 'Amphithéâtres' ? 'Amphi ' + (Math.floor(rnd() * 4) + 1) : '';
      const urgency = 1 + Math.floor(rnd() * 4), impact = 1 + Math.floor(rnd() * 3), people = 1 + Math.floor(rnd() * 3);
      const pr = priority(urgency, impact, people);
      const ageH = Math.floor(rnd() * 21 * 24) + 1;
      const created = now - ageH * H;
      const service = D.CATEGORIES[cat].service;
      // Statut selon l'ancienneté
      let status;
      const r = rnd();
      if (ageH > 120) status = r < 0.82 ? 'resolu' : r < 0.9 ? 'rejete' : 'en_cours';
      else if (ageH > 24) status = r < 0.5 ? 'resolu' : r < 0.75 ? 'en_cours' : r < 0.9 ? 'analyse' : 'nouveau';
      else status = r < 0.25 ? 'en_cours' : r < 0.5 ? 'analyse' : 'nouveau';
      const t = {
        id: 'TCK-' + String(i).padStart(4, '0'), createdAt: created, category: cat, building, room,
        description: pick(samples[cat]), urgency, impact, people, score: pr.score, priority: pr.label,
        status, service, assignee: status === 'nouveau' ? '' : pick(D.AGENTS[service]),
        reporter: pick(['Étudiant·e anonyme', 'Yasmine B.', 'Amine K.', 'Sarra M.', 'Anonyme', 'Omar T.', 'Ines R.']),
        source: pick(['formulaire', 'formulaire', 'qr', 'chatbot']), photo: null, rating: null, ratingComment: '', rejectReason: '',
        history: [{ t: created, status: 'nouveau', note: 'Signalement enregistré', by: 'Système' }]
      };
      const steps = { analyse: ['analyse'], en_cours: ['analyse', 'en_cours'], resolu: ['analyse', 'en_cours', 'resolu'], rejete: ['analyse', 'rejete'] }[status] || [];
      let tt = created;
      const resolveSpan = { Critique: 3, 'Élevée': 20, Moyenne: 50, Faible: 90 }[pr.label] * (0.5 + rnd() * 1.2) * H;
      steps.forEach((s, k) => {
        tt += (s === 'resolu' ? resolveSpan * 0.6 : resolveSpan * 0.2);
        tt = Math.min(tt, now - 60e3);
        const note = { analyse: 'Ticket vérifié et affecté à ' + service, en_cours: 'Intervention planifiée', resolu: 'Problème résolu', rejete: 'Doublon d\'un ticket existant' }[s];
        t.history.push({ t: tt, status: s, note, by: s === 'analyse' ? 'Responsable UniCare' : t.assignee || service });
      });
      if (status === 'resolu') { t.resolvedAt = tt; if (rnd() < 0.8) { t.rating = Math.min(10, Math.max(3, Math.round(6 + rnd() * 4.6))); } }
      if (status === 'rejete') t.rejectReason = 'Doublon d\'un ticket existant';
      out.push(t);
    }
    out.sort((a, b) => a.createdAt - b.createdAt).forEach((t, k) => { t.id = 'TCK-' + String(k + 1).padStart(4, '0'); });
    return out;
  }

  function seedLogs() {
    const now = Date.now(), ids = g.UC_KB ? g.UC_KB.map(e => e.id) : [];
    let x = 7; const rnd = () => (x = (x * 16807) % 2147483647) / 2147483647;
    return Array.from({ length: 120 }, () => {
      const r = rnd();
      const type = r < 0.78 ? 'faq' : r < 0.86 ? 'report' : r < 0.93 ? 'ticket' : 'fallback';
      return { t: now - Math.floor(rnd() * 14 * 24) * H, type, id: type === 'faq' ? ids[Math.floor(rnd() * ids.length)] : null, source: 'local', q: '' };
    });
  }

  function tickets() {
    let t = read(K.tickets, null);
    if (!t) { t = seed(); write(K.tickets, t); if (!read(K.logs, null)) write(K.logs, seedLogs()); }
    return t;
  }
  const save = t => write(K.tickets, t);
  const get = id => tickets().find(t => t.id.toUpperCase() === String(id).trim().toUpperCase());

  function nextId(list) {
    const max = list.reduce((m, t) => Math.max(m, parseInt(t.id.slice(4), 10) || 0), 0);
    return 'TCK-' + String(max + 1).padStart(4, '0');
  }

  function create(data) {
    const list = tickets();
    const pr = priority(data.urgency, data.impact, data.people);
    const t = {
      id: nextId(list), createdAt: Date.now(), category: data.category, building: data.building || '', room: data.room || '',
      description: (data.description || '').trim(), urgency: +data.urgency || 2, impact: +data.impact || 1, people: +data.people || 1,
      score: pr.score, priority: pr.label, status: 'nouveau', service: D.CATEGORIES[data.category].service, assignee: '',
      reporter: (data.reporter || '').trim() || 'Anonyme', source: data.source || 'formulaire', photo: data.photo || null,
      rating: null, ratingComment: '', rejectReason: '',
      history: [{ t: Date.now(), status: 'nouveau', note: 'Signalement enregistré' + (data.source === 'chatbot' ? ' via l\'assistant' : ''), by: 'Système' }]
    };
    list.push(t);
    if (!save(list) && t.photo) { t.photo = null; save(list); }
    const mine = read(K.mine, []); mine.unshift(t.id); write(K.mine, mine.slice(0, 50));
    return t;
  }

  function update(id, patch, note, by) {
    const list = tickets();
    const t = list.find(x => x.id === id);
    if (!t) return null;
    const prevStatus = t.status;
    Object.assign(t, patch);
    if (patch.urgency || patch.impact || patch.people) Object.assign(t, (p => ({ score: p.score, priority: p.label }))(priority(t.urgency, t.impact, t.people)));
    if (patch.status && patch.status !== prevStatus) {
      if (patch.status === 'resolu') t.resolvedAt = Date.now();
      t.history.push({ t: Date.now(), status: patch.status, note: note || '', by: by || 'Responsable UniCare' });
    } else if (note) {
      t.history.push({ t: Date.now(), status: t.status, note, by: by || 'Responsable UniCare', comment: true });
    }
    save(list);
    return t;
  }

  // ---------- Règles automatiques (équivalent des automatisations Trello) ----------
  function flags(t, now = Date.now()) {
    const f = [];
    const open = t.status !== 'resolu' && t.status !== 'rejete';
    const due = t.createdAt + (D.SLA[t.priority] || 72) * H;
    if (open && t.priority === 'Critique') f.push({ k: 'urgent', label: 'Urgent' });
    if (open && now > due) f.push({ k: 'late', label: 'En retard' });
    else if (open && t.status === 'nouveau' && now - t.createdAt > 24 * H) f.push({ k: 'late', label: 'Non traité 24 h' });
    if (open && !t.assignee) f.push({ k: 'assign', label: 'À affecter' });
    return f;
  }
  const dueAt = t => t.createdAt + (D.SLA[t.priority] || 72) * H;

  // ---------- Scénario "panne Wi-Fi avant les examens" ----------
  function simulateOutage() {
    const rooms = ['A101', 'A104', 'A112', 'B201', 'B204', 'B210', 'C301', 'C305', 'Amphi 1', 'Amphi 2', 'Amphi 3', 'Amphi 4'];
    const made = rooms.map((r, i) => {
      const building = r.startsWith('Amphi') ? 'Amphithéâtres' : 'Bloc ' + r[0];
      const t = create({ category: 'wifi', building, room: r.startsWith('Amphi') ? r : 'Salle ' + r, urgency: 4, impact: 3, people: 3,
        description: 'Wi-Fi totalement coupé — examen prévu cet après-midi', reporter: 'Étudiant·e (scénario examens)', source: i % 3 ? 'qr' : 'chatbot' });
      return t.id;
    });
    const mine = read(K.mine, []).filter(id => !made.includes(id)); write(K.mine, mine);
    return made.length;
  }

  function reset() { localStorage.removeItem(K.tickets); localStorage.removeItem(K.logs); localStorage.removeItem(K.mine); tickets(); }

  // ---------- Journal du chatbot ----------
  function log(entry) { const l = read(K.logs, []); l.push({ t: Date.now(), ...entry }); write(K.logs, l.slice(-1000)); }
  const logs = () => read(K.logs, []);

  // ---------- Réglages & session ----------
  const settings = () => Object.assign({ provider: 'local', apiKey: '', model: '', baseUrl: '' }, read(K.settings, {}));
  const saveSettings = s => write(K.settings, s);
  const session = () => read(K.session, null);
  const setSession = s => s ? write(K.session, s) : localStorage.removeItem(K.session);

  g.UC_STORE = { tickets, save, get, create, update, flags, dueAt, priority, simulateOutage, reset, log, logs, settings, saveSettings, session, setSession, myTickets: () => read(K.mine, []), H };
})(window);
