/* UniCare — en-tête, pied de page, utilitaires partagés */
(function (g) {
  const LOGO = '<svg class="logo" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="ucg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#14B8A6"/><stop offset="1" stop-color="#0F5F59"/></linearGradient></defs><path d="M14 6h36a10 10 0 0 1 10 10v24a10 10 0 0 1-10 10H28l-10 9v-9h-4A10 10 0 0 1 4 40V16A10 10 0 0 1 14 6z" fill="url(#ucg)"/><path d="M22 16v13a10 10 0 0 0 20 0v-4" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="42" cy="15.5" r="4" fill="#FBBF24"/></svg>';
  const LOGO_WHITE = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 6h36a10 10 0 0 1 10 10v24a10 10 0 0 1-10 10H28l-10 9v-9h-4A10 10 0 0 1 4 40V16A10 10 0 0 1 14 6z" fill="#fff"/><path d="M22 16v13a10 10 0 0 0 20 0v-4" fill="none" stroke="#0F766E" stroke-width="6" stroke-linecap="round"/><circle cx="42" cy="15.5" r="4" fill="#FBBF24"/></svg>';

  const I = {
    home: '<path d="M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
    flag: '<path d="M5 21V4m0 0h11l-2 4 2 4H5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    beaker: '<path d="M9 3h6M10 3v6L4 19a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3l-6-10V3"/>',
    send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    qr: '<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM20 14v.01M14 20h.01M17 17h4v4h-4z"/>',
    camera: '<path d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="4"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    alert: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
    kanban: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>'
  };
  const icon = (n, cls = '') => `<svg class="${cls}" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n] || ''}</svg>`;

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Markdown léger : **gras**, listes, [lien](url), retours à la ligne
  function md(text) {
    const lines = esc(text).split('\n');
    let html = '', list = null;
    const inline = s => s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\[(.+?)\]\(([^)\s]+)\)/g, (m, t, u) => /^(https?:|[\w-]+\.html)/.test(u) ? `<a href="${u}">${t}</a>` : t);
    const close = () => { if (list) { html += `</${list}>`; list = null; } };
    for (const l of lines) {
      let m;
      if ((m = l.match(/^\s*[-•]\s+(.*)/))) { if (list !== 'ul') { close(); html += '<ul>'; list = 'ul'; } html += `<li>${inline(m[1])}</li>`; }
      else if ((m = l.match(/^\s*\d+[.)]\s+(.*)/))) { if (list !== 'ol') { close(); html += '<ol>'; list = 'ol'; } html += `<li>${inline(m[1])}</li>`; }
      else if (!l.trim()) close();
      else { close(); html += `<p>${inline(l)}</p>`; }
    }
    close();
    return html;
  }

  const fmtDate = t => new Date(t).toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  const fmtDay = t => new Date(t).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
  function ago(t) {
    const m = Math.round((Date.now() - t) / 60000);
    if (m < 1) return "à l'instant"; if (m < 60) return `il y a ${m} min`;
    const h = Math.round(m / 60); if (h < 24) return `il y a ${h} h`;
    return `il y a ${Math.round(h / 24)} j`;
  }
  function dur(ms) { const h = ms / 3600e3; return h < 1 ? Math.round(h * 60) + ' min' : h < 48 ? h.toFixed(h < 10 ? 1 : 0).replace('.', ',') + ' h' : (h / 24).toFixed(1).replace('.', ',') + ' j'; }

  function toast(msg) {
    let z = document.querySelector('.toast-zone');
    if (!z) { z = document.createElement('div'); z.className = 'toast-zone'; z.setAttribute('role', 'status'); document.body.appendChild(z); }
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; z.appendChild(t);
    setTimeout(() => t.remove(), 3200);
  }

  const statusBadge = s => { const x = g.UC_DATA.STATUSES[s] || { label: s, cls: '' }; return `<span class="badge ${x.cls}">${x.label}</span>`; };
  const prioBadge = p => `<span class="badge plain pr-${p}">${p}</span>`;
  const catLabel = c => { const x = g.UC_DATA.CATEGORIES[c]; return x ? `${x.icon} ${x.label}` : c; };

  const STUDENT_NAV = [['index.html', 'Accueil', 'home'], ['assistant.html', 'Assistant IA', 'chat'], ['signaler.html', 'Signaler', 'flag'], ['suivi.html', 'Mes tickets', 'search'], ['faq.html', 'FAQ', 'book']];
  const ADMIN_NAV = [['admin.html', 'Tickets', 'list'], ['dashboard.html', 'Tableau de bord', 'chart'], ['tests.html', 'Qualité chatbot', 'beaker'], ['index.html', 'Portail étudiant', 'home']];

  function mount() {
    const body = document.body;
    const area = body.dataset.area || 'student';
    const page = location.pathname.split('/').pop() || 'index.html';
    const sess = g.UC_STORE ? g.UC_STORE.session() : null;

    if (area === 'admin' && (!sess || sess.role !== 'admin')) { location.replace('connexion.html?next=' + encodeURIComponent(page)); return; }

    const nav = (area === 'admin' ? ADMIN_NAV : STUDENT_NAV).map(([h, l, i]) => `<a href="${h}" class="${h === page ? 'active' : ''}"${h === page ? ' aria-current="page"' : ''}>${icon(i)}${l}</a>`).join('');
    const who = sess ? `<span class="role-pill"><span class="lbl">${esc(sess.role === 'admin' ? 'Administration' : sess.name || 'Étudiant·e')}</span><span class="avatar">${esc((sess.name || (sess.role === 'admin' ? 'A' : 'É'))[0].toUpperCase())}</span></span><button class="icon-btn" id="logoutBtn" title="Se déconnecter" aria-label="Se déconnecter">${icon('logout')}</button>`
      : `<a class="btn btn-ghost btn-sm" href="connexion.html">Se connecter</a>`;
    const header = document.createElement('header');
    header.className = 'topbar';
    header.innerHTML = `<div class="container">
      <a class="brand" href="${area === 'admin' ? 'admin.html' : 'index.html'}" aria-label="UniCare, accueil">${LOGO}<span>Uni<b>Care</b><small>${area === 'admin' ? 'Espace administration' : 'Signaler · Suivre · Résoudre'}</small></span></a>
      <nav class="nav" id="mainNav" aria-label="Navigation principale">${nav}</nav>
      <div class="top-right">${who}<button class="icon-btn menu-btn" id="menuBtn" aria-label="Ouvrir le menu" aria-expanded="false">${icon('menu')}</button></div>
    </div>`;
    body.prepend(header);
    header.querySelector('#menuBtn').onclick = e => { const n = header.querySelector('#mainNav'); n.classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', n.classList.contains('open')); };
    const lo = header.querySelector('#logoutBtn');
    if (lo) lo.onclick = () => { g.UC_STORE.setSession(null); location.href = 'index.html'; };

    if (!body.dataset.nofooter) {
      const f = document.createElement('footer');
      f.className = 'site';
      f.innerHTML = `<div class="container"><a class="brand" href="index.html" style="font-size:16px">${LOGO.replace('class="logo"', 'style="width:26px;height:26px"')}<span>Uni<b>Care</b></span></a>
        <span>© 2026 — Prototype MVP réalisé en 5 jours · Projet de management de projet IT</span>
        <nav><a href="faq.html">FAQ</a><a href="affiche.html">Affiche QR</a><a href="projet.html">Le projet</a><a href="admin.html">Espace admin</a></nav></div>`;
      body.appendChild(f);
    }
  }

  g.UC_UI = { LOGO, LOGO_WHITE, icon, esc, md, fmtDate, fmtDay, ago, dur, toast, statusBadge, prioBadge, catLabel, mount };
  document.addEventListener('DOMContentLoaded', mount);
})(window);
