/* UniCare — interface du chatbot (page Assistant + widget flottant) avec mode IA optionnel (LLM gratuit) */
(function (g) {
  const { icon, esc, md, LOGO, LOGO_WHITE, fmtDate, toast } = g.UC_UI;
  const S = g.UC_STORE, BOT = g.UC_BOT, D = g.UC_DATA;

  const PROVIDERS = {
    local:      { label: 'Base vérifiée uniquement (hors ligne)', base: '', model: '' },
    groq:       { label: 'Groq — gratuit (Llama 3.3 70B)', base: 'https://api.groq.com/openai/v1', model: 'llama-3.3-70b-versatile', keyUrl: 'https://console.groq.com/keys' },
    gemini:     { label: 'Google Gemini — gratuit', base: 'https://generativelanguage.googleapis.com/v1beta/openai', model: 'gemini-2.0-flash', keyUrl: 'https://aistudio.google.com/apikey' },
    openrouter: { label: 'OpenRouter — modèles « :free »', base: 'https://openrouter.ai/api/v1', model: 'meta-llama/llama-3.3-70b-instruct:free', keyUrl: 'https://openrouter.ai/keys' },
    xai:        { label: 'xAI Grok', base: 'https://api.x.ai/v1', model: 'grok-3-mini', keyUrl: 'https://console.x.ai' },
    custom:     { label: 'Autre API compatible OpenAI', base: '', model: '' }
  };

  const QUICK = ['Comment signaler un problème Wi-Fi ?', 'Où suivre mon ticket ?', 'Documents pour une attestation ?', 'Le projecteur ne marche pas en salle B12', "Comment contacter l'administration ?", 'Comment signaler une urgence ?'];

  const SYSTEM = `Tu es « l'assistant UniCare », l'assistant officiel du portail étudiant d'une université.
Règles strictes :
1. Réponds en français, de façon claire et concise (120 mots maximum), en t'adressant à l'étudiant avec « vous ».
2. Utilise UNIQUEMENT les informations de la BASE DE CONNAISSANCES ci-dessous. N'invente jamais d'horaire, de numéro, de lieu, de prix ou de procédure.
3. Si la question n'est pas couverte par la base, ou ne concerne pas l'université, réponds exactement et uniquement : ESCALADE
4. Si l'étudiant décrit un problème matériel (Wi-Fi, salle, équipement…), conseille-lui de créer un ticket depuis la page Signaler.
5. Tu peux utiliser **gras** et des listes à tirets.

BASE DE CONNAISSANCES :
`;

  async function askLLM(question, history) {
    const st = S.settings();
    const p = PROVIDERS[st.provider];
    if (!p || st.provider === 'local' || !st.apiKey) return null;
    const base = (st.baseUrl || p.base).replace(/\/$/, '');
    const model = st.model || p.model;
    const messages = [{ role: 'system', content: SYSTEM + BOT.kbContext() }, ...history.slice(-6), { role: 'user', content: question }];
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 20000);
    try {
      const headers = { 'Content-Type': 'application/json', Authorization: 'Bearer ' + st.apiKey };
      if (st.provider === 'openrouter') { headers['HTTP-Referer'] = location.origin === 'null' ? 'http://localhost' : location.origin; headers['X-Title'] = 'UniCare'; }
      const r = await fetch(base + '/chat/completions', { method: 'POST', headers, signal: ctrl.signal, body: JSON.stringify({ model, messages, temperature: 0.1, max_tokens: 400 }) });
      if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + (await r.text()).slice(0, 160));
      const j = await r.json();
      const text = (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content || '').trim();
      return { text, model, provider: st.provider };
    } finally { clearTimeout(timer); }
  }

  function mountChat(root, opts = {}) {
    root.classList.add('chat');
    root.innerHTML = `
      <div class="chat-head">${LOGO}<div><b>Assistant UniCare</b><small id="modeLbl">En ligne · base vérifiée</small></div>
        <div class="spacer"></div>
        <button class="icon-btn" data-act="settings" title="Réglages du mode IA" aria-label="Réglages du mode IA">${icon('gear')}</button>
        <button class="icon-btn" data-act="clear" title="Nouvelle conversation" aria-label="Nouvelle conversation">${icon('trash')}</button>
        ${opts.closable ? `<button class="icon-btn" data-act="close" title="Fermer" aria-label="Fermer l'assistant">${icon('x')}</button>` : ''}
      </div>
      <div class="chat-body" aria-live="polite"></div>
      <div class="chat-suggest"></div>
      <form class="chat-input"><label class="sr-only" for="ci-${opts.id}">Votre message</label>
        <input id="ci-${opts.id}" class="input" autocomplete="off" placeholder="Posez votre question ou décrivez un problème…" maxlength="500">
        <button class="btn btn-primary" aria-label="Envoyer">${icon('send')}</button></form>
      <div class="chat-foot">Réponses issues de la base vérifiée par l'administration · ne partagez pas de données sensibles</div>`;

    const body = root.querySelector('.chat-body');
    const input = root.querySelector('input');
    const suggest = root.querySelector('.chat-suggest');
    const history = []; // pour le LLM
    let flow = null;    // création de ticket guidée

    function updateMode() {
      const st = S.settings();
      const on = st.provider !== 'local' && st.apiKey;
      root.querySelector('#modeLbl').textContent = on ? 'En ligne · base vérifiée + IA (' + (PROVIDERS[st.provider] || {}).label.split(' —')[0] + ')' : 'En ligne · base vérifiée';
    }
    updateMode();

    const scroll = () => { body.scrollTop = body.scrollHeight; };

    function addUser(text) {
      const m = document.createElement('div'); m.className = 'msg user';
      m.innerHTML = `<div class="bubble">${esc(text)}</div>`;
      body.appendChild(m); scroll();
    }

    function addBot(html, { src = 'kb', actions = [], extra = '' } = {}) {
      const m = document.createElement('div'); m.className = 'msg bot';
      const srcLbl = { kb: '<span class="src src-kb">BASE VÉRIFIÉE</span>', ai: '<span class="src src-ai">IA · ancrée sur la base</span>', sys: '<span class="src src-sys">UNICARE</span>' }[src] || '';
      m.innerHTML = `<div class="bubble">${html}</div>${extra}${actions.length ? '<div class="actions"></div>' : ''}<div class="meta">${srcLbl}<span>${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span></div>`;
      if (actions.length) {
        const box = m.querySelector('.actions');
        actions.forEach(a => {
          const el = document.createElement(a.href ? 'a' : 'button');
          el.className = 'chip' + (a.primary ? ' primary' : '');
          el.textContent = a.label;
          if (a.href) { el.href = a.href; } else { el.type = 'button'; el.onclick = () => { if (a.once !== false) box.querySelectorAll('button').forEach(b => b.disabled = true); a.run(); }; }
          box.appendChild(el);
        });
      }
      body.appendChild(m); scroll();
      return m;
    }

    function typing() {
      const t = document.createElement('div'); t.className = 'msg bot';
      t.innerHTML = '<div class="bubble typing" aria-label="L\'assistant écrit"><i></i><i></i><i></i></div>';
      body.appendChild(t); scroll();
      return t;
    }

    const ask = q => ({ label: q.length > 46 ? q.slice(0, 44) + '…' : q, run: () => send(q) });
    const entryActions = e => (e.act || []).map(a => a.href ? { label: a.label, href: a.href } : ask(a.ask));

    function ticketCard(t) {
      const st = D.STATUSES[t.status];
      return `<div class="ticket-card"><div class="row" style="justify-content:space-between"><b class="id">${t.id}</b><span class="badge ${st.cls}">${st.label}</span></div>
        <div style="margin-top:6px">${esc(g.UC_UI.catLabel(t.category))} · ${esc([t.building, t.room].filter(Boolean).join(' — ') || 'Lieu non précisé')}</div>
        <div class="muted small">Priorité <b>${t.priority}</b> (score ${t.score}/10) · ${esc(t.service)}${t.assignee ? ' · ' + esc(t.assignee) : ''}</div>
        <div class="muted small">Mis à jour ${g.UC_UI.ago(t.history[t.history.length - 1].t)}</div></div>`;
    }

    function welcome() {
      const sess = S.session();
      addBot(md(`Bonjour${sess && sess.name ? ' ' + sess.name : ''} 👋 Je suis l'**assistant UniCare**.\nJe réponds à vos questions sur le campus, je peux **créer un ticket** si vous me décrivez un problème, et donner le **statut d'un ticket** (ex. « TCK-0012 »).`), { src: 'sys' });
      renderSuggest(QUICK);
    }

    function renderSuggest(list) {
      suggest.innerHTML = '';
      list.forEach(q => { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = q; b.onclick = () => send(q); suggest.appendChild(b); });
      suggest.style.display = list.length ? 'flex' : 'none';
    }

    // ---------- Création guidée de ticket ----------
    function startFlow(r) {
      flow = { category: r.category || 'equipement', description: r.text, building: r.location ? r.location.building : '', room: r.location ? r.location.room : '' };
      if (!flow.building) return askLocation();
      askUrgency();
    }
    function askLocation() {
      flow.step = 'location';
      addBot(md('**Où se situe le problème ?** Écrivez le bâtiment et la salle (ex. « Bloc B, salle B12 ») ou choisissez :'), { src: 'sys',
        actions: [...D.BUILDINGS.slice(0, 6).map(b => ({ label: b, run: () => { addUser(b); flow.building = b; askUrgency(); } })), { label: 'Annuler', run: cancelFlow }] });
    }
    function askUrgency() {
      flow.step = 'urgency';
      const cat = D.CATEGORIES[flow.category];
      addBot(md(`Ticket **${cat.icon} ${cat.label}** — ${[flow.building, flow.room].filter(Boolean).join(', ')}.\n**Quel est le niveau d'urgence ?**`), { src: 'sys',
        actions: [[1, 'Faible'], [2, 'Moyenne'], [3, 'Élevée'], [4, 'Critique']].map(([v, l]) => ({ label: l, primary: v === 4, run: () => { addUser(l); createTicket(v); } })).concat([{ label: 'Annuler', run: cancelFlow }]) });
    }
    function createTicket(urgency) {
      const impact = flow.category === 'wifi' ? 2 : 1, people = urgency >= 3 ? 2 : 1;
      const sess = S.session();
      const t = S.create({ ...flow, urgency, impact, people, source: 'chatbot', reporter: sess && sess.name });
      flow = null;
      S.log({ q: t.description, type: 'report', id: t.id, source: 'local' });
      addBot(md(`✅ Ticket créé et transmis au **${t.service}**. Gardez ce numéro pour le suivre :`), { src: 'sys', extra: ticketCard(t),
        actions: [{ label: 'Suivre ce ticket', href: 'suivi.html?id=' + t.id }, { label: 'Ajouter une photo', href: 'suivi.html?id=' + t.id }] });
    }
    function cancelFlow() { flow = null; addBot('D\'accord, j\'annule la création du ticket. Autre chose ?', { src: 'sys' }); }

    function escalate(q) {
      const t = S.create({ category: 'administration', building: 'Administration', urgency: 2, impact: 1, people: 1, source: 'chatbot', description: 'Question transmise par l\'assistant : « ' + q + ' »', reporter: (S.session() || {}).name });
      S.log({ q, type: 'escalade', id: t.id, source: 'local' });
      addBot(md(`J'ai transmis votre question à un **conseiller de la Scolarité**. Vous recevrez la réponse dans le suivi du ticket :`), { src: 'sys', extra: ticketCard(t), actions: [{ label: 'Suivre ce ticket', href: 'suivi.html?id=' + t.id }] });
    }

    // ---------- Traitement d'un message ----------
    async function send(text) {
      text = String(text || '').trim();
      if (!text) return;
      input.value = '';
      addUser(text);
      renderSuggest([]);

      if (flow && flow.step === 'location') {
        const loc = BOT.extractLocation(text);
        flow.building = loc && loc.building ? loc.building : text.slice(0, 60);
        flow.room = loc ? loc.room : '';
        return void setTimeout(askUrgency, 250);
      }
      if (flow && flow.step === 'urgency') {
        const n = BOT.norm(text);
        const u = /critiq|tres urgent/.test(n) ? 4 : /elev|urgent|haut/.test(n) ? 3 : /moyen|normal/.test(n) ? 2 : /faibl|pas urgent|bas/.test(n) ? 1 : 0;
        if (u) return void createTicket(u);
        flow = null; // l'étudiant change de sujet
      }

      const tp = typing();
      const r = BOT.understand(text);
      const delay = 350 + Math.min(700, text.length * 8);
      await new Promise(res => setTimeout(res, delay));

      let llm = null, llmErr = null;
      const st = S.settings();
      const llmOn = st.provider !== 'local' && st.apiKey;
      if (llmOn && (r.type === 'fallback' || r.type === 'unsure')) {
        try { llm = await askLLM(text, history); } catch (e) { llmErr = e; console.warn('LLM indisponible, repli sur la base locale :', e); }
      }
      tp.remove();
      history.push({ role: 'user', content: text });

      if (llm && llm.text && !/ESCALADE/i.test(llm.text)) {
        history.push({ role: 'assistant', content: llm.text });
        S.log({ q: text, type: 'faq', id: r.entry ? r.entry.id : null, conf: r.conf, source: 'llm' });
        addBot(md(llm.text), { src: 'ai', actions: r.entry ? entryActions(r.entry) : [{ label: 'Signaler un problème', href: 'signaler.html' }] });
        return;
      }

      const logIt = (type, extra = {}) => S.log({ q: text, type, id: r.entry ? r.entry.id : null, conf: r.conf ? +r.conf.toFixed(3) : null, source: 'local', ...extra });
      let answerText = '';

      switch (r.type) {
        case 'greeting':
          logIt('greeting');
          addBot(md('Bonjour 😊 Comment puis-je vous aider ? Vous pouvez me poser une question ou me décrire un problème sur le campus.'), { src: 'sys' });
          renderSuggest(QUICK.slice(0, 4));
          break;
        case 'thanks':
          logIt('thanks');
          addBot('Avec plaisir ! N\'hésitez pas si vous avez une autre question. 🙌', { src: 'sys' });
          break;
        case 'bye':
          logIt('bye');
          addBot('Bonne journée et bon courage pour vos cours ! 👋', { src: 'sys' });
          break;
        case 'ticket': {
          const t = S.get(r.ticketId);
          logIt('ticket');
          if (t) {
            const last = t.history[t.history.length - 1];
            answerText = `Voici le statut du ticket **${t.id}** : **${D.STATUSES[t.status].label}**.\nDernière mise à jour : ${esc(last.note || D.STATUSES[last.status].label)} (${fmtDate(last.t)}).`;
            addBot(md(answerText), { src: 'sys', extra: ticketCard(t), actions: [{ label: 'Voir le détail', href: 'suivi.html?id=' + t.id }] });
          } else {
            addBot(md(`Je ne trouve aucun ticket **${r.ticketId}**. Vérifiez le numéro (format TCK-0000) ou consultez vos tickets dans **Mes tickets**.`), { src: 'sys', actions: [{ label: 'Mes tickets', href: 'suivi.html' }] });
          }
          break;
        }
        case 'report': {
          logIt('report_offer');
          const cat = D.CATEGORIES[r.category];
          const loc = r.location ? [r.location.building, r.location.room].filter(Boolean).join(', ') : '';
          let txt = `Je suis désolé pour ce désagrément. Je peux créer tout de suite un ticket **${cat.icon} ${cat.label}**${loc ? ' pour **' + esc(loc) + '**' : ''} : il sera transmis au **${cat.service}**.`;
          if (r.category === 'securite') txt = '🚨 **En cas de danger immédiat, appelez le poste de sécurité (poste 100)** ou la Protection civile (198).\n\n' + txt;
          if (r.entry && r.entry.cat !== 'plateforme') {
            const tip = r.entry.a.split('\n').find(l => l.trim() && !/^\s*[-\d]/.test(l));
            if (tip && r.category !== 'securite') txt += `\n\n💡 ${tip}`;
          }
          addBot(md(txt), { src: 'kb', actions: [{ label: 'Oui, créer le ticket', primary: true, run: () => startFlow(r) }, { label: 'Utiliser le formulaire', href: 'signaler.html?cat=' + r.category }, { label: 'Non merci', run: () => addBot('Très bien. Je reste disponible si besoin.', { src: 'sys' }) }] });
          break;
        }
        case 'faq': {
          logIt('faq');
          history.push({ role: 'assistant', content: r.entry.a });
          const acts = entryActions(r.entry);
          if (r.offerReport) acts.unshift({ label: 'Créer le ticket maintenant', primary: true, run: () => startFlow(r) });
          addBot(md(r.entry.a), { src: 'kb', actions: acts });
          if (r.suggestions.length) renderSuggest(r.suggestions.slice(0, 3).map(e => e.q));
          break;
        }
        case 'unsure': {
          logIt('unsure');
          const acts = [{ label: '👍 Oui, merci', run: () => addBot('Parfait ! Autre chose ?', { src: 'sys' }) }, ...r.suggestions.slice(0, 2).map(e => ask(e.q)), { label: 'Parler à un conseiller', run: () => escalate(text) }];
          addBot(md(`Je pense que vous parlez de : **${r.entry.q}**\n\n${r.entry.a}\n\nEst-ce que cela répond à votre question ?`), { src: 'kb', actions: acts });
          break;
        }
        default: {
          logIt('fallback');
          const acts = [{ label: 'Transmettre à un conseiller', primary: true, run: () => escalate(text) }, { label: 'Parcourir la FAQ', href: 'faq.html' }];
          if (r.suggestions && r.suggestions.length && r.conf > 0.18) acts.splice(1, 0, ...r.suggestions.slice(0, 2).map(e => ask(e.q)));
          let txt = "Je n'ai pas de réponse **vérifiée** à cette question, et je préfère ne pas inventer. Je peux la transmettre à un conseiller, ou vous pouvez reformuler.";
          if (llmErr) txt += '\n\n_(Le mode IA est momentanément indisponible : réponse issue de la base locale.)_'.replace(/_/g, '');
          addBot(md(txt), { src: 'sys', actions: acts });
          renderSuggest(QUICK.slice(0, 4));
        }
      }
    }

    // ---------- Réglages IA ----------
    function openSettings() {
      let m = document.getElementById('aiModal');
      if (!m) {
        m = document.createElement('div'); m.className = 'modal'; m.id = 'aiModal';
        m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'aiTitle');
        m.innerHTML = `<div class="modal-box"><header><h3 id="aiTitle" style="margin:0">Mode IA (optionnel)</h3><div class="spacer"></div><button class="icon-btn" data-x aria-label="Fermer">${icon('x')}</button></header>
          <div class="body stack">
            <div class="notice info">Le chatbot fonctionne <b>sans IA</b> grâce à la base vérifiée. Le mode IA ajoute un LLM gratuit pour les questions formulées autrement : il reste <b>ancré sur la base</b> et ne peut pas inventer (sinon : escalade).</div>
            <div class="field"><label for="aiProv">Fournisseur</label><select id="aiProv" class="input">${Object.entries(PROVIDERS).map(([k, p]) => `<option value="${k}">${p.label}</option>`).join('')}</select></div>
            <div class="field" id="fKey"><label for="aiKey">Clé API</label><input id="aiKey" class="input" type="password" autocomplete="off" placeholder="Collez votre clé (stockée seulement dans ce navigateur)"><span class="hint" id="keyHint"></span></div>
            <div class="field" id="fModel"><label for="aiModel">Modèle</label><input id="aiModel" class="input" placeholder="Modèle par défaut"></div>
            <div class="field" id="fBase"><label for="aiBase">URL de l'API</label><input id="aiBase" class="input" placeholder="https://…/v1"></div>
            <div id="aiTest" class="small muted" aria-live="polite"></div>
          </div>
          <footer><button class="btn btn-ghost" data-test>Tester la connexion</button><button class="btn btn-primary" data-save>Enregistrer</button></footer></div>`;
        document.body.appendChild(m);
        const $ = s => m.querySelector(s);
        const sync = () => {
          const k = $('#aiProv').value, p = PROVIDERS[k];
          const local = k === 'local';
          ['#fKey', '#fModel', '#fBase'].forEach(s => $(s).style.display = local ? 'none' : '');
          $('#fBase').style.display = k === 'custom' ? '' : 'none';
          $('#aiModel').placeholder = p.model || 'nom-du-modele';
          $('#keyHint').innerHTML = p.keyUrl ? `Clé gratuite : <a href="${p.keyUrl}" target="_blank" rel="noopener">${p.keyUrl.replace('https://', '')}</a>` : '';
        };
        $('#aiProv').onchange = sync;
        const close = () => m.classList.remove('open');
        $('[data-x]').onclick = close;
        m.addEventListener('click', e => { if (e.target === m) close(); });
        m.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
        const collect = () => ({ provider: $('#aiProv').value, apiKey: $('#aiKey').value.trim(), model: $('#aiModel').value.trim(), baseUrl: $('#aiBase').value.trim() });
        $('[data-save]').onclick = () => { S.saveSettings(collect()); close(); document.querySelectorAll('.chat').forEach(c => c.dispatchEvent(new Event('uc-mode'))); toast('Réglages enregistrés'); };
        $('[data-test]').onclick = async () => {
          const prev = S.settings(); S.saveSettings(collect());
          $('#aiTest').textContent = 'Test en cours…';
          try { const r = await askLLM("Quels sont les horaires de la bibliothèque ?", []); $('#aiTest').innerHTML = r ? `<span class="pass">✓ Connexion réussie</span> (${esc(r.model)}) : « ${esc(r.text.slice(0, 120))}… »` : 'Choisissez un fournisseur et une clé.'; }
          catch (e) { $('#aiTest').innerHTML = `<span class="fail">✗ Échec</span> : ${esc(e.message)}. Le chatbot continuera avec la base vérifiée.`; }
          S.saveSettings(prev);
        };
        m._sync = sync;
      }
      const st = S.settings();
      m.querySelector('#aiProv').value = st.provider; m.querySelector('#aiKey').value = st.apiKey; m.querySelector('#aiModel').value = st.model; m.querySelector('#aiBase').value = st.baseUrl;
      m.querySelector('#aiTest').textContent = '';
      m._sync(); m.classList.add('open'); m.querySelector('#aiProv').focus();
    }

    root.addEventListener('uc-mode', updateMode);
    root.querySelector('form').onsubmit = e => { e.preventDefault(); send(input.value); };
    root.querySelector('[data-act="settings"]').onclick = openSettings;
    root.querySelector('[data-act="clear"]').onclick = () => { body.innerHTML = ''; history.length = 0; flow = null; welcome(); };
    welcome();
    return { send, focus: () => input.focus(), root };
  }

  // ---------- Widget flottant ----------
  function mountWidget() {
    if (document.body.dataset.nowidget) return;
    const w = document.createElement('section'); w.className = 'widget'; w.setAttribute('aria-label', 'Assistant UniCare'); w.hidden = true;
    const fab = document.createElement('button'); fab.className = 'fab'; fab.setAttribute('aria-label', "Ouvrir l'assistant UniCare"); fab.innerHTML = LOGO_WHITE + '<span class="ping"></span>';
    document.body.append(w, fab);
    let chat = null;
    const open = v => {
      if (v && !chat) { chat = mountChat(w, { closable: true, id: 'w' }); w.querySelector('[data-act="close"]').onclick = () => open(false); }
      w.hidden = false;
      requestAnimationFrame(() => w.classList.toggle('open', v));
      fab.setAttribute('aria-expanded', v);
      if (v) { fab.querySelector('.ping') && fab.querySelector('.ping').remove(); setTimeout(() => chat.focus(), 150); } else setTimeout(() => { if (!w.classList.contains('open')) w.hidden = true; }, 220);
    };
    fab.onclick = () => open(!w.classList.contains('open'));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && w.classList.contains('open') && !document.querySelector('.modal.open')) open(false); });
    g.UC_openChat = q => { open(true); if (q) setTimeout(() => chat.send(q), 200); };
  }

  g.UC_CHAT = { mountChat, PROVIDERS };
  document.addEventListener('DOMContentLoaded', mountWidget);
})(window);
