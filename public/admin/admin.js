{
const API = '../api/index.php';
// réglages techniques (envoi des e-mails, diagnostic) : visibles seulement sur le PC du développeur
const IS_DEV = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const ADMIN_VERSION = '11'; // même numéro que l'API (DOUNEA_VERSION) et le site (meta dounea-version)
const SITE_URL = '../';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (id, cls = 'ico') => `<svg class="${cls}"><use href="#${id}"/></svg>`;
const fmt = n => String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d, 12); };
const dLong = s => parse(s).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
const dShort = s => parse(s).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
const dTime = s => { const d = new Date(String(s).replace(' ', 'T')); return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) + ' · ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); };
const ST = { attente: ['En attente', 'i-clock'], confirmee: ['Confirmée', 'i-check'], reportee: ['Reportée', 'i-move'], annulee: ['Annulée', 'i-x'], terminee: ['Terminée', 'i-flag'] };
const stBadge = s => `<span class="st ${s}">${ico(ST[s][1])}${ST[s][0]}</span>`;
const lieuTag = l => `<span class="lieu">${ico(l === 'domicile' ? 'i-house' : 'i-door')}${l === 'domicile' ? 'À domicile' : 'Au cabinet'}</span>`;
const PAGES = { accueil: 'Accueil', 'a-propos': 'À propos', tarifs: 'Tarifs & Prestations', contact: 'Contact' };
const waNum = t => { let d = String(t).replace(/\D/g, ''); if (d.startsWith('00')) d = d.slice(2); if (!d.startsWith('229')) d = '229' + d; return d; };
 
let DEMO = false, csrf = null, USER = '', view = 'dashboard', days = 30, filt = { status: '', q: '', presta: '', from: '', to: '' }, calMonth = new Date(), calDay = null;
let PRESTAS = [];
 
/* ================= démonstration (aucune API disponible) ================= */
const Demo = (() => {
  let seed = 20261207; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const pick = a => a[Math.floor(rnd() * a.length)];
  const today = new Date(); today.setHours(12, 0, 0, 0);
  const add = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const P = [
    ['reflexo-0-3', 'presta', 'reflexo', 'Réflexologie plantaire 0-3 ans', 'Pour les tout-petits', '15 min', 3000, null, 5000, null],
    ['reflexo-ado', 'presta', 'reflexo', 'Réflexologie plantaire adolescent', 'Détente et équilibre', '30 min', 5000, null, 7000, null],
    ['reflexo-adulte', 'presta', 'reflexo', 'Réflexologie plantaire adulte', 'Rééquilibrer le corps par les pieds', '1h', 10000, null, 12000, 15000],
    ['massage-dos', 'presta', 'massage', 'Massage dos', 'Relâcher les tensions', '20 min', 4000, null, 6000, null],
    ['massage-jambes', 'presta', 'massage', 'Massage jambes', 'Jambes légères', '10 min', 3000, null, null, null],
    ['massage-complet', 'presta', 'massage', 'Massage complet', 'Détente profonde du corps', '1h', 15000, null, 20000, null],
    ['bilan', 'presta', 'kine', 'Bilan kinésithérapique', 'Évaluer avant de soigner', '1h', 10000, null, 12000, null],
    ['kine', 'presta', 'kine', 'Séance de kinésithérapie', 'Soulager et rééduquer en douceur', '30 min', 8000, 10000, 12000, 15000],
    ['pack-complet', 'pack', 'pack', 'Massage complet', '+ réflexologie plantaire', '2h', 20000, null, 25000, null],
    ['pack-ventouses', 'pack', 'pack', 'Massage dos aux ventouses', '+ réflexologie plantaire', '1h30', 13000, null, 16000, null],
    ['pack-jambes', 'pack', 'pack', 'Massage jambes', '+ réflexologie plantaire', '1h15', 12000, null, 15000, null],
    ['pack-pieds', 'pack', 'pack', 'Bain de pieds', '+ réflexologie plantaire', '1h', 11000, null, 13000, null]
  ].map((r, i) => ({ id: r[0], kind: r[1], cat: r[2], name: r[3], sub: r[4], duration: r[5], cab_min: r[6], cab_max: r[7], dom_min: r[8], dom_max: r[9], star: 0, active: 1, sort: i }));
  const W = [2, 3, 7, 5, 3, 8, 5, 6, 6, 5, 3, 4]; // poids de popularité (fictifs)
  const people = ['Aïcha Dossou', 'Koffi Agossa', 'Mireille Houngbo', 'Rodrigue Sossa', 'Fifamè Gbaguidi', 'Sènan Kpadé', 'Nadège Tossou', 'Gildas Zinsou', 'Prudence Akplogan', 'Josué Mensah', 'Carine Lokossou', 'Hermann Bio', 'Estelle Adjovi', 'Romaric Hounkpè', 'Laure Dah', 'Patrice Ahouandjinou', 'Blandine Sagbo', 'Arnaud Kiki'];
  const quartiers = ['Zogbadjè', 'Godomey', 'Akassato', 'Tankpè', 'Kpota', 'Togba', 'Ouèdo', 'Arconville', 'Houèto', 'Agori'];
  const phones = people.map((_, i) => `01 9${i % 10} ${pad(10 + i * 3)} ${pad(20 + i * 7 % 70)} ${pad(30 + i * 5 % 60)}`);
  const priceTxt = (a, b) => a ? fmt(a) + (b ? ' – ' + fmt(b) : '') + ' FCFA' : '';
  const R = []; let id = 0;
  const pickP = () => { const tot = W.reduce((a, b) => a + b, 0); let x = rnd() * tot; for (let i = 0; i < W.length; i++) { x -= W[i]; if (x <= 0) return P[i]; } return P[0]; };
  for (let back = 42; back >= 0; back--) {
    const n = rnd() < .35 ? 0 : rnd() < .7 ? 1 : 2;
    for (let k = 0; k < n; k++) {
      const c = add(today, -back); c.setHours(8 + Math.floor(rnd() * 13), Math.floor(rnd() * 60));
      const p = pickP(); const pi = Math.floor(rnd() * people.length);
      const lieu = p.dom_min && rnd() < .62 ? 'domicile' : 'cabinet';
      const d = add(c, 1 + Math.floor(rnd() * 9)); const past = d < today;
      let status = past ? (rnd() < .8 ? 'terminee' : 'annulee') : (back <= 2 ? 'attente' : rnd() < .18 ? 'attente' : rnd() < .8 ? 'confirmee' : 'reportee');
      const cren = pick(['Matin', 'Après-midi', 'Soir']);
      const heure = status === 'attente' ? '' : { Matin: pick(['08:30', '09:00', '10:30']), 'Après-midi': pick(['14:00', '15:30', '16:00']), Soir: pick(['18:00', '18:30', '19:00']) }[cren];
      const ref = `DN-${String(c.getFullYear()).slice(2)}${pad(c.getMonth() + 1)}-${pad(++id).padStart(3, '0')}`;
      const ts = `${iso(c)} ${pad(c.getHours())}:${pad(c.getMinutes())}:00`;
      const hist = [{ ts, txt: 'Demande reçue depuis le site' }];
      if (status !== 'attente') hist.push({ ts: `${iso(add(c, 0))} ${pad(Math.min(23, c.getHours() + 1))}:10:00`, txt: 'Statut : Confirmée' });
      if (status === 'reportee') hist.push({ ts, txt: 'Statut : Reportée' });
      if (status === 'terminee') hist.push({ ts: `${iso(d)} 20:00:00`, txt: 'Statut : Terminée' });
      if (status === 'annulee') hist.push({ ts: `${iso(add(d, -1))} 11:00:00`, txt: 'Statut : Annulée' });
      R.push({ id, ref, created_at: ts, updated_at: ts, status, presta_id: p.id, presta_name: p.name + (p.kind === 'pack' ? ' ' + p.sub : ''), lieu, date: iso(d), creneau: cren, heure,
        nom: people[pi], tel: phones[pi], adresse: lieu === 'domicile' ? `Lot ${100 + Math.floor(rnd() * 800)}` : '', ville: lieu === 'domicile' ? 'Abomey-Calavi' : '', quartier: lieu === 'domicile' ? pick(quartiers) : '',
        commentaire: rnd() < .25 ? pick(['Portail bleu après la pharmacie.', 'Douleurs au bas du dos depuis deux semaines.', 'Préférence pour une praticienne.', 'Merci de m’appeler avant de venir.']) : '',
        prix: lieu === 'domicile' ? priceTxt(p.dom_min, p.dom_max) : priceTxt(p.cab_min, p.cab_max), note: '', history: hist });
    }
  }
  // démo : les 2 demandes les plus récentes « en attente » apparaissent comme nouvelles
  R.filter(r => r.status === 'attente').sort((x, y) => y.created_at.localeCompare(x.created_at)).slice(0, 2).forEach(r => { r.seen = 0; });
  const E = {};
  for (let back = 179; back >= 0; back--) {
    const d = add(today, -back), wd = d.getDay();
    const base = 22 + (179 - back) * .14 + (wd === 0 ? -8 : wd === 6 ? -4 : 0) + rnd() * 18;
    const v = Math.max(4, Math.round(base));
    E[iso(d)] = { visitors: v, views: Math.round(v * (2 + rnd())), wa: Math.round(v * (.05 + rnd() * .06)), tel: Math.round(v * (.01 + rnd() * .03)),
      pages: { accueil: Math.round(v * .95), tarifs: Math.round(v * .55), contact: Math.round(v * .35), 'a-propos': Math.round(v * .25) } };
  }
  let auth = false;
  const DM = {}; // démo : images / vidéos remplacées (perdues au rechargement)
  const DS = { wa: '+229 01 42 77 70 77', phone: '(+229) 01 42 77 70 77', mail: 'contact@dounea.com', facebook: 'https://www.facebook.com/share/1fR4HmwkeR/', instagram: 'https://www.instagram.com/dounea_therapeutique', tiktok: 'https://www.tiktok.com/@dounea_kine', linkedin: 'https://www.linkedin.com/in/doun%C3%A9a-undefined-a88242451', notify_email: 'contact@dounea.com', mail_from: '', mail_from_name: 'Dounéa', smtp_host: '', smtp_port: '587', smtp_secure: 'tls', smtp_user: '', smtp_pass_set: false, mail_mode: 'mail' };
  const resaRow = r => JSON.parse(JSON.stringify(r));
  const statsFor = n => {
    const t0 = iso(add(today, -(n - 1))), p0 = iso(add(today, -(2 * n - 1)));
    const inR = (d, a, b) => d >= a && (!b || d < b);
    const sumE = (k, a, b) => Object.entries(E).filter(([d]) => inR(d, a, b)).reduce((s, [, e]) => s + e[k], 0);
    const cntR = (a, b) => R.filter(r => inR(r.created_at.slice(0, 10), a, b)).length;
    const series = []; for (let i = n - 1; i >= 0; i--) { const d = iso(add(today, -i)); series.push({ day: d, visitors: E[d].visitors, views: E[d].views, contacts: E[d].wa + E[d].tel, requests: R.filter(r => r.created_at.startsWith(d)).length }); }
    const pages = {}; Object.entries(E).filter(([d]) => d >= t0).forEach(([, e]) => Object.entries(e.pages).forEach(([k, v]) => pages[k] = (pages[k] || 0) + v));
    const pr = {}; R.filter(r => r.created_at >= t0).forEach(r => pr[r.presta_name] = (pr[r.presta_name] || 0) + 1);
    const status = {}; Object.keys(ST).forEach(s => status[s] = R.filter(r => r.status === s).length);
    const lieu = ['cabinet', 'domicile'].map(l => ({ lieu: l, n: R.filter(r => r.created_at >= t0 && r.lieu === l).length }));
    const td = iso(today);
    return { ok: true, days: n, kpi: { visitors: [sumE('visitors', t0), sumE('visitors', p0, t0)], requests: [cntR(t0), cntR(p0, t0)], whatsapp: [sumE('wa', t0), sumE('wa', p0, t0)], calls: [sumE('tel', t0), sumE('tel', p0, t0)] },
      series, pages: Object.entries(pages).map(([page, n]) => ({ page, n })).sort((a, b) => b.n - a.n),
      presta: Object.entries(pr).map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n).slice(0, 5), status, lieu,
      upcoming: R.filter(r => r.date >= td && ['confirmee', 'reportee'].includes(r.status)).sort((a, b) => (a.date + a.heure).localeCompare(b.date + b.heure)).slice(0, 6).map(resaRow),
      pending: R.filter(r => r.status === 'attente').sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 6).map(resaRow) };
  };
  const now = () => { const d = new Date(); return `${iso(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}:00`; };
  return async (a, b = {}, params = {}) => {
    await new Promise(r => setTimeout(r, 160));
    switch (a) {
      case 'me': return { ok: true, auth, setup: false, user: auth ? 'Gloria' : null, csrf: 'demo' };
      case 'login': if (String(b.user).toLowerCase() === 'demo' && b.password === 'demo1234') { auth = true; return { ok: true, csrf: 'demo', user: 'Gloria' }; } return { ok: false, error: 'Identifiant ou mot de passe incorrect. (Démo : demo / demo1234)' };
      case 'logout': auth = false; return { ok: true };
      case 'stats': return statsFor(+params.days || 30);
      case 'resa': {
        let L = R.slice();
        if (params.status) L = L.filter(r => r.status === params.status);
        if (params.q) { const q = params.q.toLowerCase(); L = L.filter(r => [r.nom, r.tel, r.ref, r.quartier].join(' ').toLowerCase().includes(q)); }
        if (params.presta) L = L.filter(r => r.presta_id === params.presta);
        if (params.from) L = L.filter(r => r.date >= params.from);
        if (params.to) L = L.filter(r => r.date <= params.to);
        return { ok: true, items: L.sort((x, y) => y.created_at.localeCompare(x.created_at)).map(resaRow) };
      }
      case 'resa_update': {
        const r = R.find(x => x.id === b.id); if (!r) return { ok: false, error: 'Réservation introuvable.' };
        if (b.status && b.status !== r.status) { r.status = b.status; r.history.push({ ts: now(), txt: 'Statut : ' + ST[b.status][0] }); }
        if (b.date && b.date !== r.date) { r.date = b.date; r.history.push({ ts: now(), txt: 'Date déplacée au ' + parse(b.date).toLocaleDateString('fr-FR') }); }
        ['creneau', 'heure', 'prix', 'note'].forEach(k => { if (k in b) r[k] = b[k]; });
        r.updated_at = now(); return { ok: true, item: resaRow(r) };
      }
      case 'resa_delete': { const i = R.findIndex(x => x.id === b.id); if (i > -1) R.splice(i, 1); return { ok: true }; }
      case 'clients': {
        const m = {}; R.forEach(r => { const k = r.tel.replace(/\D/g, ''); const c = m[k] || (m[k] = { nom: r.nom, tel: r.tel, quartier: '', ville: '', total: 0, faites: 0, annulees: 0, derniere: '', depuis: r.created_at });
          c.total++; if (r.status === 'terminee') c.faites++; if (r.status === 'annulee') c.annulees++; if (r.date > c.derniere) c.derniere = r.date; if (r.quartier) { c.quartier = r.quartier; c.ville = r.ville; } if (r.created_at < c.depuis) c.depuis = r.created_at; });
        return { ok: true, items: Object.values(m).sort((a, b) => b.derniere.localeCompare(a.derniere)) };
      }
      case 'prestas': return { ok: true, items: JSON.parse(JSON.stringify(P)) };
      case 'presta_save': case 'presta_create': {
        const n = v => v === '' || v == null ? null : +v; if (!(+b.cab_min > 0)) return { ok: false, error: 'Le prix au cabinet est requis.' };
        let p = P.find(x => x.id === b.id);
        if (a === 'presta_create') { let id = String(b.name).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'soin'; let k = id, i = 2; while (P.some(x => x.id === k)) k = id + '-' + i++; p = { id: k, star: 0, sort: P.length }; P.push(p); }
        if (!p) return { ok: false, error: 'Prestation introuvable.' };
        const kind = b.kind === 'pack' ? 'pack' : (b.kind === 'presta' ? 'presta' : p.kind || 'presta');
        Object.assign(p, { kind, cat: kind === 'pack' ? 'pack' : (b.cat || p.cat || 'massage'), name: b.name, sub: b.sub || '', duration: b.duration, cab_min: n(b.cab_min), cab_max: n(b.cab_max), dom_min: n(b.dom_min), dom_max: n(b.dom_max), active: b.active ? 1 : 0 });
        return { ok: true, item: { ...p } }; }
      case 'diag': return { ok: true, version: ADMIN_VERSION, php: 'démo', uploads_dir: '(démonstration)', uploads_exists: true, uploads_writable: true, uploads_count: 0, db_rows: [] };
      case 'media': return { ok: true, media: JSON.parse(JSON.stringify(DM)), max_mb: 64 };
      case 'media_set': if ((b.items || []).length) DM[b.slot] = b.items; else delete DM[b.slot]; return { ok: true, media: JSON.parse(JSON.stringify(DM)) };
      case 'media_reset': delete DM[b.slot]; return { ok: true, media: JSON.parse(JSON.stringify(DM)) };
      case 'settings': return { ok: true, settings: { ...DS } };
      case 'settings_save': Object.assign(DS, b); delete DS.smtp_pass; return { ok: true, settings: { ...DS } };
      case 'mail_test': return { ok: false, error: 'Démonstration : aucun e-mail n’est envoyé.' };
      case 'notif': return { ok: true, pending: R.filter(r => r.status === 'attente').length, items: R.filter(r => r.seen === 0).map(resaRow) };
      case 'seen': R.forEach(r => { if (b.all || (b.ids || []).includes(r.id)) r.seen = 1; }); return { ok: true };
      case 'presta_delete': { const i = P.findIndex(x => x.id === b.id); if (i > -1) P.splice(i, 1); return { ok: true }; }
      case 'password': return { ok: true };
      default: return { ok: false, error: 'Action inconnue.' };
    }
  };
})();
 
/* ================= appels API ================= */
async function call(a, body = null, params = {}) {
  if (DEMO) { const r = await Demo(a, body || {}, params); if (!r.ok) throw new Error(r.error); return r; }
  const qs = new URLSearchParams({ a, ...Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null)) });
  const opt = { credentials: 'same-origin', headers: { 'Content-Type': 'application/json' } };
  if (body) { opt.method = 'POST'; opt.body = JSON.stringify(body); if (csrf) opt.headers['X-CSRF'] = csrf; }
  let res, data;
  try { res = await fetch(`${API}?${qs}`, opt); data = await res.json(); } catch (e) { throw new Error('Connexion au serveur impossible. Vérifiez votre réseau.'); }
  if (res.status === 401 && a !== 'login' && a !== 'setup') { showAuth(false); throw new Error(data.error || 'Session expirée.'); }
  if (!data.ok) throw new Error(data.error || 'Erreur inattendue.');
  if (SITE_ACTIONS.has(a)) siteChanged();
  return data;
}
 
/* Le site ouvert dans ce navigateur se met à jour tout seul après chaque modification
   (images, vidéos, prix, prestations, coordonnées) : voir src/hooks/useAdminApi.js. */
const SITE_ACTIONS = new Set(['media_set', 'media_reset', 'settings_save', 'presta_save', 'presta_create', 'presta_delete']);
const siteBC = 'BroadcastChannel' in window ? new BroadcastChannel('dounea') : null;
function siteChanged() {
  try { if (siteBC) siteBC.postMessage({ type: 'update' }); localStorage.setItem('dounea-update', String(Date.now())); } catch (_) {}
}
function toast(msg) { const t = $('#toast'); $('span', t).textContent = msg; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 2600); }
 
/* ================= connexion ================= */
let setupMode = false;
function showAuth(setup) {
  setupMode = setup; $('#app').classList.add('hidden'); $('#auth').classList.remove('hidden');
  $('#setupCode').classList.toggle('hidden', !setup);
  $('#authTitle').textContent = setup ? 'Créer le compte administrateur' : 'Espace administrateur';
  $('#authSub').textContent = setup ? "Première connexion : saisissez le code d'installation puis choisissez vos identifiants." : "Connectez-vous pour suivre l'activité du site.";
  $('#authBtn').textContent = setup ? 'Créer mon compte' : 'Se connecter';
  $('#a-pass').autocomplete = setup ? 'new-password' : 'current-password';
  if (DEMO) { $('#a-user').value = 'demo'; $('#a-pass').value = 'demo1234'; $('#authHint span').textContent = 'Démonstration : identifiant « demo », mot de passe « demo1234 » (déjà saisis).'; }
}
$('#authForm').addEventListener('submit', async e => {
  e.preventDefault(); const err = $('#authErr'); err.textContent = ''; const btn = $('#authBtn'); btn.disabled = true;
  try {
    const r = await call(setupMode ? 'setup' : 'login', { code: $('#a-code').value, user: $('#a-user').value.trim(), password: $('#a-pass').value });
    csrf = r.csrf; USER = r.user; $('#a-pass').value = ''; startApp();
  } catch (x) { err.textContent = x.message; } finally { btn.disabled = false; }
});
$('#logout').addEventListener('click', async e => { e.preventDefault(); try { await call('logout', {}); } catch (_) {} csrf = null; showAuth(false); });
$('#mAccount').addEventListener('click', () => { location.hash = 'compte'; });
$('#mParams').addEventListener('click', () => { location.hash = 'parametres'; });
 
/* ================= routeur ================= */
const VIEWS = { dashboard: renderDash, reservations: renderResa, calendrier: renderCal, clients: renderClients, tarifs: renderTarifs, medias: renderMedias, parametres: renderParams, compte: renderCompte, prestation: () => renderPresta(vparam) };
let vparam = '';
function startApp() {
  $('#auth').classList.add('hidden'); $('#app').classList.remove('hidden'); $('#who').textContent = USER || 'Administrateur';
  route(); refreshPending(); startNotifs();
}
function route() {
  const h = location.hash.slice(1); vparam = '';
  if (h.startsWith('prestation-')) { view = 'prestation'; vparam = h.slice(11); } else view = VIEWS[h] ? h : 'dashboard';
  const nav = view === 'prestation' ? 'tarifs' : view;
  $$('[data-v]').forEach(a => a.classList.toggle('on', a.dataset.v === nav)); moveInd();
  closeDrawer(); window.scrollTo(0, 0); VIEWS[view]();
}
addEventListener('hashchange', () => { if (!$('#app').classList.contains('hidden')) route(); });
async function refreshPending() {
  try { const r = await call('resa', null, { status: 'attente' }); const n = r.items.length; $$('[data-pending]').forEach(b => { b.textContent = n; b.classList.toggle('hidden', !n); }); } catch (_) {}
}
const main = () => $('#main');
const loading = () => { main().innerHTML = `<div class="top"><div class="skel" style="width:240px;height:34px"></div></div><div class="grid kpis">${'<div class="card"><div class="skel" style="height:90px"></div></div>'.repeat(4)}</div>`; };
const failView = m => { main().innerHTML = `<div class="card empty">${esc(m)} <button class="btn sm ghost" onclick="location.reload()">Réessayer</button></div>`; };
 
/* ================= tableau de bord ================= */
async function renderDash() {
  loading(); let s;
  try { s = await call('stats', null, { days }); } catch (e) { return failView(e.message); }
  const h = new Date().getHours();
  const delta = ([a, b]) => { if (!b) return a ? '<b class="up">nouveau</b> vs période précédente' : 'aucune activité sur la période précédente'; const p = Math.round((a - b) / b * 100); return `<b class="${p >= 0 ? 'up' : 'down'}">${p >= 0 ? '+' : ''}${p} %</b> vs ${days} jours précédents`; };
  const pend = s.status.attente;
  const contacts = [s.kpi.whatsapp[0] + s.kpi.calls[0], s.kpi.whatsapp[1] + s.kpi.calls[1]];
  main().innerHTML = `
  <div class="top"><div><h1>${h < 18 ? 'Bonjour' : 'Bonsoir'} ${esc(USER)}</h1><p>${pend ? `<b>${pend} demande${pend > 1 ? 's' : ''}</b> attend${pend > 1 ? 'ent' : ''} votre réponse.` : 'Aucune demande en attente.'} Activité du site sur les ${days} derniers jours.</p></div>
    <div class="seg" role="group" aria-label="Période">${[7, 30, 90].map(d => `<button data-d="${d}" class="${d === days ? 'on' : ''}">${d} j</button>`).join('')}</div></div>
  <div class="grid kpis">
    <a class="card kpi hot" href="#reservations" data-st="attente" style="text-decoration:none"><div class="l">${ico('i-inbox')}À traiter</div><div class="v" data-count="${pend}">${pend}</div><div class="d">demande${pend > 1 ? 's' : ''} en attente de confirmation</div></a>
    <div class="card kpi"><div class="l">${ico('i-eye')}Visiteurs</div><div class="v" data-count="${s.kpi.visitors[0]}">${fmt(s.kpi.visitors[0])}</div><div class="d">${delta(s.kpi.visitors)}</div></div>
    <div class="card kpi"><div class="l">${ico('i-list')}Demandes reçues</div><div class="v" data-count="${s.kpi.requests[0]}">${fmt(s.kpi.requests[0])}</div><div class="d">${delta(s.kpi.requests)}</div></div>
    <div class="card kpi"><div class="l">${ico('i-wa')}WhatsApp & appels</div><div class="v" data-count="${contacts[0]}">${fmt(contacts[0])}</div><div class="d">${fmt(s.kpi.whatsapp[0])} WhatsApp · ${fmt(s.kpi.calls[0])} appels · ${delta(contacts).replace(/ vs.*/, '')}</div></div>
  </div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card"><h2>Visiteurs par jour <small>${fmt(s.kpi.visitors[0])} sur ${days} j</small></h2><div class="fig" id="chV"><svg></svg><div class="tip"></div></div>
      <h2 style="margin-top:22px">Demandes de réservation par jour <small>${fmt(s.kpi.requests[0])} sur ${days} j</small></h2><div class="fig sm" id="chR"><svg></svg><div class="tip"></div></div></div>
    <div class="card"><h2>À traiter <a href="#reservations" data-st="attente">Tout voir</a></h2><div class="rlist">${s.pending.length ? s.pending.map(itemRow).join('') : '<p class="empty">Rien à traiter pour le moment.</p>'}</div></div>
  </div>
  <div class="grid g3" style="margin-top:16px">
    <div class="card"><h2>Prochains rendez-vous <a href="#calendrier">Calendrier</a></h2><div class="rlist">${s.upcoming.length ? s.upcoming.map(itemRow).join('') : '<p class="empty">Aucun rendez-vous confirmé à venir.</p>'}</div></div>
    <div class="card"><h2>Pages les plus vues</h2>${hbars(s.pages.map(p => [PAGES[p.page] || p.page, p.n]), 'vues')}</div>
    <div class="card"><h2>Soins les plus demandés</h2>${hbars(s.presta.map(p => [p.name, p.n]), 'demandes')}
      <p class="d" style="margin-top:16px;font-size:13px;color:var(--mute)">${s.lieu.map(l => `${l.lieu === 'domicile' ? 'À domicile' : 'Au cabinet'} : <b>${l.n}</b>`).join(' · ') || ''}</p></div>
  </div>`;
  $$('.seg button', main()).forEach(b => b.addEventListener('click', () => { days = +b.dataset.d; renderDash(); }));
  bindItems(); bindStLinks();
  barChart($('#chV'), s.series, 'visitors', '#2E7D3A', 'visiteur');
  barChart($('#chR'), s.series, 'requests', '#B88A1E', 'demande');
}
function hbars(rows, unit) {
  if (!rows.length) return '<p class="empty">Pas encore de données.</p>';
  const max = Math.max(...rows.map(r => r[1]), 1);
  return `<div class="hbars">${rows.map(([l, n]) => `<div class="hb"><span>${esc(l)}</span><b>${fmt(n)}</b><span class="tr" title="${fmt(n)} ${unit}"><i style="width:0" data-w="${Math.max(2, n / max * 100)}%"></i></span></div>`).join('')}</div>`;
}
function itemRow(r) {
  const d = parse(r.date);
  return `<div class="ri" data-id="${r.id}" tabindex="0"><div class="dt"><b>${d.getDate()}</b><small>${d.toLocaleDateString('fr-FR', { month: 'short' })}</small></div>
    <div><div class="who">${esc(r.nom)}${r.seen === 0 ? ' <span class="new">Nouveau</span>' : ''}</div><div class="what">${esc(r.presta_name)} · ${esc(r.creneau)}${r.heure ? ' ' + esc(r.heure) : ''}</div></div>
    <div style="display:grid;justify-items:end;gap:4px">${stBadge(r.status)}${lieuTag(r.lieu)}</div></div>`;
}
const CACHE = new Map();
function bindItems(list) {
  $$('[data-id]', main()).forEach(el => {
    const open = async () => { const id = +el.dataset.id; let r = CACHE.get(id); if (!r) { const all = await call('resa'); all.items.forEach(x => CACHE.set(x.id, x)); r = CACHE.get(id); } if (r) openResa(r); };
    el.addEventListener('click', open); el.addEventListener('keydown', e => { if (e.key === 'Enter') open(); });
  });
}
function bindStLinks() { $$('[data-st]', main()).forEach(a => a.addEventListener('click', () => { filt = { status: a.dataset.st, q: '', presta: '', from: '', to: '' }; })); }
 
function barChart(box, data, key, color, unit) {
  const svg = $('svg', box), tip = $('.tip', box);
  let first = !RM;
  const draw = () => {
    const W = box.clientWidth, H = box.clientHeight, L = 34, B = 22, T = 6; if (!W) return;
    const max = Math.max(...data.map(d => d[key]), 1); const p10 = 10 ** Math.floor(Math.log10(max)), nn = max / p10;
    const top = max <= 4 ? 4 : (nn <= 1 ? 1 : nn <= 2 ? 2 : nn <= 5 ? 5 : 10) * p10; const n = data.length, bw = (W - L) / n, g = Math.min(4, bw * .28);
    const y = v => H - B - (v / top) * (H - B - T);
    let s = '';
    for (let i = 0; i <= 2; i++) { const v = Math.round(top * i / 2), yy = y(v); s += `<line x1="${L}" x2="${W}" y1="${yy}" y2="${yy}" stroke="rgba(25,84,33,.1)"/><text x="${L - 8}" y="${yy + 4}" text-anchor="end" font-size="11" fill="#5d7262">${v}</text>`; }
    const every = n <= 7 ? 1 : n <= 30 ? (W < 520 ? 10 : 5) : (W < 520 ? 30 : 15);
    data.forEach((d, i) => {
      const x = L + i * bw + g / 2, w = Math.max(1, bw - g), v = d[key], yy = y(v), h = H - B - yy, r = Math.min(4, w / 2, h);
      if (v > 0) s += `<path class="${first ? 'bar' : ''}" style="--i:${i}" d="M${x},${H - B}V${yy + r}Q${x},${yy} ${x + r},${yy}H${x + w - r}Q${x + w},${yy} ${x + w},${yy + r}V${H - B}Z" fill="${color}"/>`;
      if ((n - 1 - i) % every === 0) s += `<text x="${x + w / 2}" y="${H - 6}" text-anchor="middle" font-size="11" fill="#5d7262">${parse(d.day).toLocaleDateString('fr-FR', { day: 'numeric', month: n > 7 ? 'short' : undefined, weekday: n <= 7 ? 'short' : undefined })}</text>`;
      s += `<rect x="${L + i * bw}" y="${T}" width="${bw}" height="${H - B - T}" fill="transparent" data-i="${i}"/>`;
    });
    svg.innerHTML = s; setTimeout(() => { first = false; }, 50);
    $$('rect[data-i]', svg).forEach(rc => {
      rc.addEventListener('mouseenter', () => { const d = data[+rc.dataset.i]; tip.innerHTML = `<b>${esc(dLong(d.day))}</b>${fmt(d[key])} ${unit}${d[key] > 1 ? 's' : ''}`; tip.style.left = (+rc.getAttribute('x') + bw / 2) + 'px'; tip.style.top = y(d[key]) + 'px'; tip.style.opacity = 1; rc.setAttribute('fill', 'rgba(202,163,69,.12)'); });
      rc.addEventListener('mouseleave', () => { tip.style.opacity = 0; rc.setAttribute('fill', 'transparent'); });
    });
  };
  const ro = new ResizeObserver(draw); ro.observe(box);
}
 
/* ================= réservations ================= */
async function renderResa() {
  if (!PRESTAS.length) { try { PRESTAS = (await call('prestas')).items; } catch (_) {} }
  main().innerHTML = `
  <div class="top"><div><h1>Réservations</h1><p>Toutes les demandes envoyées depuis le site. Cliquez sur une ligne pour la traiter.</p></div>
    <button class="btn ghost" id="exp">${ico('i-down')}Exporter (CSV)</button></div>
  <div class="chips" id="stChips"></div>
  <div class="filters">
    <div class="search">${ico('i-search')}<input class="inp" id="fq" placeholder="Nom, téléphone, quartier…" value="${esc(filt.q)}"></div>
    <select class="inp" id="fp"><option value="">Toutes les prestations</option>${PRESTAS.map(p => `<option value="${esc(p.id)}" ${p.id === filt.presta ? 'selected' : ''}>${esc(p.name + (p.kind === 'pack' ? ' ' + p.sub : ''))}</option>`).join('')}</select>
    <label class="sr" style="font-size:13px;color:var(--mute)">Du</label><input class="inp" type="date" id="ff" value="${esc(filt.from)}">
    <label style="font-size:13px;color:var(--mute)">au</label><input class="inp" type="date" id="ft" value="${esc(filt.to)}">
  </div>
  <div class="card" style="padding:6px 10px"><div class="tbl-wrap" id="tbl"><div class="skel" style="height:200px;margin:12px"></div></div></div>`;
  $('#exp').addEventListener('click', () => { if (DEMO) return toast("L'export CSV fonctionne une fois le site installé."); location.href = `${API}?a=export`; });
  let tmr; $('#fq').addEventListener('input', e => { clearTimeout(tmr); tmr = setTimeout(() => { filt.q = e.target.value.trim(); loadResa(); }, 250); });
  $('#fp').addEventListener('change', e => { filt.presta = e.target.value; loadResa(); });
  $('#ff').addEventListener('change', e => { filt.from = e.target.value; loadResa(); });
  $('#ft').addEventListener('change', e => { filt.to = e.target.value; loadResa(); });
  loadResa();
}
async function loadResa() {
  let all, list;
  try { all = (await call('resa', null, { ...filt, status: '' })).items; } catch (e) { $('#tbl').innerHTML = `<p class="empty">${esc(e.message)}</p>`; return; }
  all.forEach(x => CACHE.set(x.id, x));
  list = filt.status ? all.filter(r => r.status === filt.status) : all;
  const cnt = s => all.filter(r => r.status === s).length;
  $('#stChips').innerHTML = `<button class="chip ${!filt.status ? 'on' : ''}" data-s="">Toutes <span>${all.length}</span></button>` + Object.keys(ST).map(s => `<button class="chip ${filt.status === s ? 'on' : ''}" data-s="${s}">${ST[s][0]} <span>${cnt(s)}</span></button>`).join('');
  $$('#stChips .chip').forEach(c => c.addEventListener('click', () => { filt.status = c.dataset.s; loadResa(); }));
  $('#tbl').innerHTML = list.length ? `<table class="stack"><thead><tr><th>Client</th><th>Soin</th><th>Rendez-vous</th><th>Statut</th><th class="num">Tarif</th><th>Reçue</th></tr></thead><tbody>${list.map(r => `
    <tr data-id="${r.id}" tabindex="0"><td><b style="font-weight:500">${esc(r.nom)}</b><span class="sub">${esc(r.tel)}</span></td>
    <td class="m-right">${stBadge(r.status)}</td>
    <td>${esc(r.presta_name)}<span class="sub">${lieuTag(r.lieu)}${r.quartier ? ' · ' + esc(r.quartier) : ''}</span></td>
    <td class="m-right"><span style="white-space:nowrap">${esc(dShort(r.date))}</span><span class="sub">${esc(r.creneau)}${r.heure ? ' · ' + esc(r.heure) : ''}</span></td>
    <td class="num m-hide">${esc(r.prix)}</td><td class="m-hide"><span class="sub">${esc(dTime(r.created_at))}</span></td></tr>`).join('')}</tbody></table>`
    : `<p class="empty">Aucune réservation ne correspond à ces filtres.</p>`;
  // Sur grand écran, le statut est la 4e colonne : réordonner les cellules
  if (innerWidth > 700) $$('#tbl tbody tr').forEach(tr => tr.insertBefore(tr.children[1], tr.children[4]));
  bindItems();
}
 
/* ================= notifications : nouvelles demandes =================
 * Toutes les 8 s (et à l'instant si le site est ouvert dans le même navigateur),
 * l'admin demande à l'API les réservations pas encore vues.
 * Chaque nouvelle demande s'affiche dans une carte détaillée (en haut à droite),
 * avec un petit son, le nombre dans l'onglet du navigateur et, si autorisé,
 * une notification du système (même quand l'onglet est en arrière-plan).
 */
const NOTIF = { known: new Set(), timer: null, first: true };
function startNotifs() {
  if (NOTIF.timer) return;
  pollNotifs(); NOTIF.timer = setInterval(pollNotifs, 8000); // vérification toutes les 8 secondes
  document.addEventListener('visibilitychange', () => { if (!document.hidden) pollNotifs(); });
  addEventListener('focus', pollNotifs);
  // même navigateur : le site prévient l'admin à l'instant où une demande est enregistrée
  if ('BroadcastChannel' in window) new BroadcastChannel('dounea').onmessage = e => { if (e.data && e.data.type === 'reservation') setTimeout(pollNotifs, 300); };
  // autorisation des notifications système : demandée au premier clic (exigé par les navigateurs)
  addEventListener('click', () => { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => {}); }, { once: true });
}
async function pollNotifs() {
  if ($('#app').classList.contains('hidden')) return;
  let r; try { r = await call('notif'); } catch (_) { return; }
  $$('[data-pending]').forEach(b => { b.textContent = r.pending; b.classList.toggle('hidden', !r.pending); });
  const fresh = r.items.filter(x => !NOTIF.known.has(x.id));
  r.items.forEach(x => { NOTIF.known.add(x.id); CACHE.set(x.id, x); });
  drawNotifs(r.items);
  if (fresh.length && !NOTIF.first) {
    beep(); refreshView();
    if ('Notification' in window && Notification.permission === 'granted' && document.hidden)
      fresh.forEach(x => { const n = new Notification('Nouvelle demande · ' + x.nom, { body: `${x.nom} · ${x.presta_name}\n${dLong(x.date)} · ${x.creneau}`, icon: '../icons/icon-192.png', tag: 'dn-' + x.id }); n.onclick = () => { focus(); openResa(x); n.close(); }; });
  }
  NOTIF.first = false;
}
function drawNotifs(items) {
  const box = $('#notifs');
  document.title = (items.length ? `(${items.length}) ` : '') + 'Dounéa — Administration';
  box.innerHTML = items.slice(0, 2).map(r => `
    <article class="nt" data-nid="${r.id}">
      <header>${ico('i-bell')}<b>Nouvelle demande</b><span>${esc(dTime(r.created_at))}</span><button class="x" data-nclose aria-label="Marquer comme vue">${ico('i-x')}</button></header>
      <h3>${esc(r.nom)}</h3>
      <dl><dt>Soin</dt><dd>${esc(r.presta_name)}</dd><dt>Rendez-vous</dt><dd>${esc(dLong(r.date))} · ${esc(r.creneau)}${r.heure ? ' · ' + esc(r.heure) : ''}</dd>
        <dt>Lieu</dt><dd>${r.lieu === 'domicile' ? 'À domicile · ' + esc([r.quartier, r.ville].filter(Boolean).join(', ')) : 'Au cabinet'}</dd>
        <dt>Téléphone</dt><dd>${esc(r.tel)}</dd><dt>Tarif</dt><dd>${esc(r.prix || '—')}</dd>${r.commentaire ? `<dt>Note</dt><dd>${esc(r.commentaire)}</dd>` : ''}</dl>
      <footer><button class="btn sm" data-nopen>${ico('i-eye')}Voir la demande</button>${r.pdf ? `<a class="btn sm ghost" href="${esc(r.pdf)}" target="_blank" rel="noopener">${ico('i-pdf')}Bon PDF</a>` : ''}</footer>
    </article>`).join('') + (items.length > 1 ? `<button class="nt-all" data-nall>${items.length > 2 ? `+${items.length - 2} autres · ` : ''}Tout marquer comme vu</button>` : '');
  $$('[data-nid]', box).forEach(el => {
    const r = items.find(x => x.id === +el.dataset.nid);
    $('[data-nopen]', el).addEventListener('click', () => openResa(r));
    $('[data-nclose]', el).addEventListener('click', () => markSeen([r.id]));
  });
  const all = $('[data-nall]', box); if (all) all.addEventListener('click', () => markSeen(items.map(x => x.id), true));
}
async function markSeen(ids, all = false) {
  try { await call('seen', all ? { all: 1 } : { ids }); } catch (_) {}
  ids.forEach(id => { const c = CACHE.get(id); if (c) c.seen = 1; });
  pollNotifs(); refreshView();
}
function beep() { // petit « ding » à deux notes (sans fichier son)
  try {
    const A = new (window.AudioContext || window.webkitAudioContext)(), t = A.currentTime;
    [[880, 0], [1320, .14]].forEach(([f, d]) => { const o = A.createOscillator(), g = A.createGain(); o.frequency.value = f; o.connect(g); g.connect(A.destination);
      g.gain.setValueAtTime(.0001, t + d); g.gain.exponentialRampToValueAtTime(.25, t + d + .02); g.gain.exponentialRampToValueAtTime(.0001, t + d + .35); o.start(t + d); o.stop(t + d + .4); });
  } catch (_) {}
}
 
/* ================= images & vidéos du site =================
 * Chaque « emplacement » (liste dans medias.json, tirée de src/data/medias.js)
 * peut recevoir une nouvelle photo ou vidéo. Les fichiers partent dans le dossier
 * uploads/ du site ; « Rétablir l'original » remet le fichier d'origine.
 * Les photos sont réduites avant l'envoi (1920 px max) ; pour une vidéo, une image
 * d'attente est créée automatiquement à partir de la vidéo.
 */
let MEDIA_DEF = null, MEDIA = {}, MAXMB = 8, mPage = 'Accueil';
const MPAGES = ['Accueil', 'À propos', 'Tarifs', 'Contact'];
const mUrl = p => !p ? '' : /^(blob:|https?:|data:)/.test(p) ? p : SITE_URL + p; // chemins relatifs à la racine du site
const mItems = m => MEDIA[m.key] && MEDIA[m.key].length ? MEDIA[m.key] : (m.type === 'gallery' ? m.items : [{ src: m.src, poster: m.poster }]);
const mChanged = m => !!(MEDIA[m.key] && MEDIA[m.key].length);
const mb = n => (n / 1048576).toFixed(n < 10485760 ? 1 : 0).replace('.', ',');
 
async function renderMedias() {
  main().innerHTML = `<div class="top"><div><h1>Images & vidéos</h1><p>Remplacez les photos et les vidéos du site. Le changement apparaît aussitôt sur le site, même s’il est déjà ouvert.</p></div></div>
  <div class="mbar" style="margin:0 0 14px"><button class="btn sm ghost" id="diagBtn">${ico('i-search')}Diagnostic : pourquoi le site ne change pas ?</button></div><div id="diagBox"></div>
  <div class="chips" id="mchips"></div><div id="mg"><div class="skel" style="height:320px"></div></div>`;
  try {
    if (!MEDIA_DEF) {
      const r = await fetch(SITE_URL + 'medias.json', { cache: 'no-store' });
      if (!r.ok) throw new Error('Cette page n’a pas pu se charger. Réessayez plus tard.');
      MEDIA_DEF = await r.json();
    }
    const r = await call('media'); MEDIA = r.media || {}; MAXMB = r.max_mb || 8;
    if (!PRESTAS.length) { try { PRESTAS = (await call('prestas')).items; } catch (_) {} }
  } catch (e) { return failView(e.message); }
  // packs ajoutés depuis l'admin : une photo chacun
  PRESTAS.filter(p => p.kind === 'pack' && !MEDIA_DEF.some(m => m.key === 'pack-' + p.id))
    .forEach(p => MEDIA_DEF.push({ key: 'pack-' + p.id, page: 'Accueil', label: 'Pack — ' + p.name, type: 'image', src: 'assets/img/huile.jpg' }));
  drawMedias();
  // outil réservé au développeur : visible seulement en local (localhost)
  if (IS_DEV) $('#diagBtn').addEventListener('click', runDiag); else $('#diagBtn').parentNode.remove();
}
 
/* ---------- Diagnostic : vérifie toute la chaîne admin → base MySQL → dossier uploads → site ---------- */
async function runDiag() {
  const box = $('#diagBox'); box.innerHTML = '<div class="card diag"><h3>Diagnostic en cours…</h3></div>';
  const L = []; const add = (ok, txt, help = '') => L.push(`<li class="${ok ? 'ok' : 'ko'}">${ico(ok ? 'i-check' : 'i-x')}<span>${txt}${help ? `<small>${help}</small>` : ''}</span></li>`);
  const siteAbs = new URL(SITE_URL, location.href).href;
  add(true, `Admin version ${ADMIN_VERSION}, ouvert à l’adresse ${esc(location.origin + location.pathname)}`, `Le site correspondant est : ${esc(siteAbs)}. Ouvrez toujours le site à cette adresse-là.`);
  // 1. API (fichiers PHP copiés ?)
  let d = null;
  try { d = await call('diag'); } catch (e) { add(false, 'L’API ne connaît pas le diagnostic : les fichiers PHP de la dernière version ne sont pas sur ce serveur.', 'Recopiez le dossier dist (dont dist/api) dans le dossier du site, ou lancez « npm run xampp ».'); }
  if (d) {
    add(d.version === ADMIN_VERSION, `API version ${esc(d.version)} (PHP ${esc(d.php)})`, d.version === ADMIN_VERSION ? '' : 'Versions différentes : recopiez tout le dossier dist.');
    add(d.uploads_exists && d.uploads_writable, `Dossier des fichiers envoyés : ${esc(d.uploads_dir)}`, !d.uploads_exists ? 'Dossier introuvable : créez un dossier « uploads » à côté de index.html.' : !d.uploads_writable ? 'Dossier en lecture seule : PHP ne peut pas y écrire.' : `${d.uploads_count} fichier(s) dedans.`);
    const miss = d.db_rows.filter(r => !r.ok);
    add(!miss.length, `${d.db_rows.length} fichier(s) choisis dans l’admin (base MySQL)${miss.length ? `, dont ${miss.length} absent(s) du dossier uploads` : ', tous présents'}`, miss.length ? 'Absents : ' + miss.map(r => esc(r.slot + ' → ' + r.file)).join(', ') + '. Renvoyez-les (repère rouge plus bas).' : '');
  }
  // 2. site : bonne version en ligne ?
  try {
    const html = await (await fetch(SITE_URL + 'index.html?diag=' + Date.now(), { cache: 'no-store' })).text();
    const v = (html.match(/name="dounea-version" content="([^"]+)"/) || [])[1];
    add(v === ADMIN_VERSION, v ? `Site version ${esc(v)}` : 'Site d’une ancienne version (avant la 11)', v === ADMIN_VERSION ? '' : 'Le site en ligne n’a pas été remplacé : lancez « npm run build » puis recopiez TOUT le dossier dist (ou « npm run xampp »).');
  } catch (_) { add(false, 'Page du site introuvable à ' + esc(siteAbs)); }
  // 3. ce que le site reçoit réellement
  try {
    const p = await (await fetch(API + '?a=prices&diag=' + Date.now(), { cache: 'no-store' })).json();
    const n = Object.keys(p.media || {}).length;
    add(true, `Le site reçoit ${n} emplacement(s) modifié(s) depuis la base`, n ? Object.entries(p.media).map(([k, v]) => esc(k + ' → ' + v[0].src)).join(', ') : 'Aucun : le site affiche les fichiers d’origine.');
  } catch (_) { add(false, 'L’API des prix / images ne répond pas.'); }
  // 4. ancien cache du navigateur (application installée / service worker)
  let regs = [], keys = [];
  try { regs = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistrations() : []; keys = 'caches' in window ? await caches.keys() : []; } catch (_) {}
  add(!keys.includes('dounea-v1'), regs.length ? `Cache hors connexion du site : ${keys.length ? esc(keys.join(', ')) : 'vide'}` : 'Pas de cache hors connexion', keys.includes('dounea-v1') ? 'Ancien cache présent : cliquez « Vider le cache du site ».' : '');
  box.innerHTML = `<div class="card diag"><h3>Diagnostic</h3><ul>${L.join('')}</ul>
    <div class="mbar"><button class="btn sm" id="diagClear">${ico('i-trash')}Vider le cache du site</button><a class="btn sm ghost" href="${esc(SITE_URL)}" target="_blank" rel="noopener">${ico('i-site')}Ouvrir le site</a><button class="btn sm ghost" id="diagAgain">${ico('i-move')}Relancer</button></div></div>`;
  $('#diagAgain').addEventListener('click', runDiag);
  $('#diagClear').addEventListener('click', async () => {
    try { for (const r of regs) await r.unregister(); for (const k of keys) await caches.delete(k); } catch (_) {}
    siteChanged(); toast('Cache vidé. Rechargez le site (Ctrl+F5).'); runDiag();
  });
}
 
function drawMedias() {
  $('#mchips').innerHTML = MPAGES.map(pg => { const n = MEDIA_DEF.filter(m => m.page === pg).length, c = MEDIA_DEF.filter(m => m.page === pg && mChanged(m)).length;
    return `<button class="chip ${pg === mPage ? 'on' : ''}" data-mp="${esc(pg)}">${esc(pg)} <small>${n}${c ? ' · ' + c + ' modifié' + (c > 1 ? 's' : '') : ''}</small></button>`; }).join('');
  $$('[data-mp]').forEach(b => b.addEventListener('click', () => { mPage = b.dataset.mp; drawMedias(); }));
  const list = MEDIA_DEF.filter(m => m.page === mPage);
  $('#mg').innerHTML = `<p class="hint" style="margin:0 0 16px">${ico('i-info')}<span>Photos : JPG, PNG ou WebP. Vidéos : MP4, ${MAXMB} Mo maximum, courtes et sans son.</span></p>
    ${MEDIA_DEF.some(m => mItems(m).some(x => x.missing)) ? `<p class="hint warn" style="margin:0 0 16px">${ico('i-info')}<span><b>Certaines photos n’ont pas été enregistrées.</b> Renvoyez celles marquées en rouge.</span></p>` : ''}
    <div class="mgrid">${list.map(mCard).join('')}</div>`;
  list.forEach(bindMedia);
}
 
function mPreview(it, type) {
  return type === 'video'
    ? `<video src="${esc(mUrl(it.src))}" ${it.poster ? `poster="${esc(mUrl(it.poster))}"` : ''} muted loop playsinline preload="metadata" onmouseenter="this.play().catch(()=>{})" onmouseleave="this.pause()"></video>`
    : `<img src="${esc(mUrl(it.src))}" alt="" loading="lazy">`;
}
function mCard(m) {
  const items = mItems(m), changed = mChanged(m);
  // fichier enregistré en base mais absent du dossier uploads/ de ce serveur : le site affiche l'original
  const miss = items.some(x => x.missing);
  const tag = miss ? '<span class="mtag miss" title="Le site affiche l’original tant que le fichier n’est pas renvoyé">Fichier absent · à renvoyer</span>'
    : changed ? '<span class="mtag on">Modifiée</span>' : '<span class="mtag">Original</span>';
  const reset = changed ? `<button class="btn sm danger" data-mreset>${ico('i-move')}Rétablir l'original</button>` : '';
  if (m.type === 'gallery') return `<div class="card mcard wide" data-mkey="${esc(m.key)}">
      <div class="mhd"><b>${esc(m.label)}</b>${tag}</div>
      <div class="mgal">${items.map((it, i) => `<figure>${mPreview(it, 'image')}<figcaption>
        <button title="Vers la gauche" data-mleft="${i}" ${i ? '' : 'disabled'}>${ico('i-left')}</button><span>${i + 1}</span>
        <button title="Vers la droite" data-mright="${i}" ${i < items.length - 1 ? '' : 'disabled'}>${ico('i-right')}</button>
        <button title="Retirer" class="del" data-mdel="${i}" ${items.length > 1 ? '' : 'disabled'}>${ico('i-trash')}</button></figcaption></figure>`).join('')}</div>
      <div class="mbar"><label class="btn sm">${ico('i-plus')}Ajouter des photos<input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden data-madd></label>${reset}</div>
      <div class="mprog hidden"><i></i><span></span></div></div>`;
  const it = items[0] || {};
  return `<div class="card mcard" data-mkey="${esc(m.key)}">
      <div class="mprev ${m.type}">${mPreview(it, m.type)}${m.type === 'video' ? `<span class="mkind">${ico('i-play')}Vidéo</span>` : ''}</div>
      <div class="mhd"><b>${esc(m.label)}</b>${tag}</div>
      <div class="mbar"><label class="btn sm">${ico('i-up')}${m.type === 'video' ? 'Remplacer la vidéo' : 'Remplacer la photo'}<input type="file" accept="${m.type === 'video' ? 'video/mp4,video/webm,video/quicktime' : 'image/jpeg,image/png,image/webp'}" hidden data-mfile></label>
        ${m.type === 'video' ? `<label class="btn sm ghost" title="Image affichée pendant le chargement de la vidéo">${ico('i-img')}Image d'attente<input type="file" accept="image/jpeg,image/png,image/webp" hidden data-mposter></label>` : ''}${reset}</div>
      <div class="mprog hidden"><i></i><span></span></div></div>`;
}
 
function bindMedia(m) {
  const el = $(`[data-mkey="${CSS.escape(m.key)}"]`); if (!el) return;
  const prog = $('.mprog', el), bar = $('i', prog), lbl = $('span', prog);
  const busy = (on, txt = '') => { prog.classList.toggle('hidden', !on); el.classList.toggle('busy', on); lbl.textContent = txt; if (!on) bar.style.width = '0'; };
  const onProg = (txt) => (f) => { bar.style.width = Math.round(f * 100) + '%'; lbl.textContent = `${txt} ${Math.round(f * 100)} %`; };
  const save = async (items, msg) => {
    // un fichier qui vient d'être envoyé doit être lisible à l'adresse du site, sinon le site garderait l'original
    const known = new Set(mItems(m).flatMap(x => [x.src, x.poster]));
    for (const it of items) for (const src of [it.src, it.poster]) if (src && src.startsWith('uploads/') && !known.has(src)) await checkReachable(src);
    const r = await call('media_set', { slot: m.key, items }); MEDIA = r.media || {}; toast(msg); drawMedias();
  };
  const run = async (fn) => { try { await fn(); } catch (e) { busy(false); toast(e.message); } };
 
  const f = $('[data-mfile]', el);
  if (f) f.addEventListener('change', () => run(async () => {
    const file = f.files[0]; f.value = ''; if (!file) return;
    if (m.type === 'video') {
      checkFile(file, 'video'); busy(true, 'Envoi…');
      const up = await uploadFile(file, onProg('Envoi de la vidéo…'));
      let poster = null; // image d'attente tirée de la vidéo (si le navigateur sait la lire)
      try { const img = await videoFrame(file); if (img) poster = (await uploadFile(img, onProg('Image d’attente…'))).src; } catch (_) {}
      busy(false); await save([{ src: up.src, poster }], 'Vidéo remplacée. Elle est en ligne sur le site.');
    } else {
      checkFile(file, 'image'); busy(true, 'Préparation…');
      const up = await uploadFile(await shrinkImage(file), onProg('Envoi…'));
      busy(false); await save([{ src: up.src }], 'Photo remplacée. Elle est en ligne sur le site.');
    }
  }));
  const p = $('[data-mposter]', el);
  if (p) p.addEventListener('change', () => run(async () => {
    const file = p.files[0]; p.value = ''; if (!file) return;
    checkFile(file, 'image'); busy(true, 'Préparation…');
    const up = await uploadFile(await shrinkImage(file), onProg('Envoi…'));
    busy(false); await save([{ src: (mItems(m)[0] || {}).src, poster: up.src }], 'Image d’attente mise à jour.');
  }));
  const reset = $('[data-mreset]', el);
  if (reset) reset.addEventListener('click', () => run(async () => {
    if (!reset.dataset.sure) { reset.dataset.sure = 1; reset.lastChild.textContent = 'Confirmer : revenir à l’original'; return; }
    const r = await call('media_reset', { slot: m.key }); MEDIA = r.media || {}; toast('Fichier d’origine rétabli.'); drawMedias();
  }));
  if (m.type !== 'gallery') return;
  // galerie : ajouter, retirer, déplacer
  const cur = () => mItems(m).map(x => ({ src: x.src }));
  const add = $('[data-madd]', el);
  add.addEventListener('change', () => run(async () => {
    const files = [...add.files]; add.value = ''; if (!files.length) return;
    files.forEach(x => checkFile(x, 'image'));
    const list = cur();
    for (let i = 0; i < files.length; i++) { busy(true); const up = await uploadFile(await shrinkImage(files[i]), onProg(`Photo ${i + 1}/${files.length}…`)); list.push({ src: up.src }); }
    busy(false); await save(list, files.length > 1 ? `${files.length} photos ajoutées à la galerie.` : 'Photo ajoutée à la galerie.');
  }));
  $$('[data-mdel]', el).forEach(b => b.addEventListener('click', () => run(async () => { const l = cur(); l.splice(+b.dataset.mdel, 1); await save(l, 'Photo retirée de la galerie.'); })));
  const move = (i, d) => run(async () => { const l = cur(); [l[i], l[i + d]] = [l[i + d], l[i]]; await save(l, 'Ordre de la galerie mis à jour.'); });
  $$('[data-mleft]', el).forEach(b => b.addEventListener('click', () => move(+b.dataset.mleft, -1)));
  $$('[data-mright]', el).forEach(b => b.addEventListener('click', () => move(+b.dataset.mright, 1)));
}
 
/* Vérifie le type et le poids avant l'envoi (message clair plutôt qu'un échec du serveur) */
/* Vérifie qu'un fichier envoyé s'ouvre bien depuis le site (dossier uploads/ accessible) */
async function checkReachable(src) {
  if (DEMO) return;
  let ok = false;
  try { const r = await fetch(mUrl(src) + '?check=' + Date.now(), { method: 'HEAD', cache: 'no-store' }); ok = r.ok; } catch (_) {}
  if (!ok) throw new Error('Le fichier n’a pas pu être mis en ligne. Réessayez.');
}
function checkFile(file, kind) {
  const okTypes = kind === 'video' ? ['video/mp4', 'video/webm', 'video/quicktime'] : ['image/jpeg', 'image/png', 'image/webp'];
  if (file.type && !okTypes.includes(file.type)) throw new Error(kind === 'video' ? 'Choisissez une vidéo MP4 (ou WebM).' : 'Choisissez une photo JPG, PNG ou WebP.');
  if (kind === 'image' && file.size > 40 * 1048576) throw new Error('Cette photo est trop lourde (plus de 40 Mo).');
  if (kind === 'video' && file.size > MAXMB * 1048576) throw new Error(`Cette vidéo fait ${mb(file.size)} Mo : le maximum est ${MAXMB} Mo. Raccourcissez-la ou compressez-la (ex. application gratuite HandBrake).`);
}
/* Photo réduite à 1920 px maximum et recompressée (envoi rapide, site léger) */
function shrinkImage(file, max = 1920) {
  return new Promise((ok) => {
    if (file.size < 400000) return ok(file);
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      c.toBlob(b => { URL.revokeObjectURL(url); ok(b && b.size < file.size ? new File([b], 'photo.jpg', { type: 'image/jpeg' }) : file); }, 'image/jpeg', .85);
    };
    img.onerror = () => { URL.revokeObjectURL(url); ok(file); };
    img.src = url;
  });
}
/* Image d'attente : une image prise dans la vidéo (à 0,5 s) */
function videoFrame(file) {
  return new Promise((ok) => {
    const url = URL.createObjectURL(file), v = document.createElement('video'); let done = false;
    const end = (r) => { if (done) return; done = true; URL.revokeObjectURL(url); ok(r); };
    v.muted = true; v.playsInline = true; v.preload = 'auto';
    v.onloadeddata = () => { v.currentTime = Math.min(.5, (v.duration || 1) / 2); };
    v.onseeked = () => {
      const k = Math.min(1, 1280 / Math.max(v.videoWidth, v.videoHeight || 1)), c = document.createElement('canvas');
      c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k);
      if (!c.width || !c.height) return end(null);
      c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
      c.toBlob(b => end(b ? new File([b], 'poster.jpg', { type: 'image/jpeg' }) : null), 'image/jpeg', .8);
    };
    v.onerror = () => end(null); setTimeout(() => end(null), 8000);
    v.src = url;
  });
}
/* Envoi d'un fichier avec barre de progression */
function uploadFile(file, onProg = () => {}) {
  if (DEMO) { onProg(1); return Promise.resolve({ src: URL.createObjectURL(file), kind: file.type.startsWith('video') ? 'video' : 'image' }); }
  return new Promise((ok, ko) => {
    const x = new XMLHttpRequest();
    x.open('POST', `${API}?a=media_upload`); x.withCredentials = true; if (csrf) x.setRequestHeader('X-CSRF', csrf);
    x.upload.onprogress = e => { if (e.lengthComputable) onProg(e.loaded / e.total); };
    x.onload = () => {
      let j = null; try { j = JSON.parse(x.responseText); } catch (_) {}
      if (x.status === 401) { showAuth(false); return ko(new Error('Session expirée, reconnectez-vous.')); }
      // fichier refusé par PHP avant même le script (post_max_size) : message clair
      if (!j) return ko(new Error(x.status === 413 || /Content-Length|exceeds|too large/i.test(x.responseText) ? `Fichier trop lourd (maximum ${MAXMB} Mo).` : 'Envoi impossible. Réessayez.'));
      j.ok ? ok(j) : ko(new Error(j.error || 'Envoi impossible.'));
    };
    x.onerror = () => ko(new Error('Connexion au serveur impossible.'));
    const fd = new FormData(); fd.append('file', file, file.name || 'fichier'); x.send(fd);
  });
}
 
/* ================= panneau de détail ================= */
function waMsg(r) {
  const first = r.nom.split(' ')[0], when = `le ${dLong(r.date)}${r.heure ? ' à ' + r.heure : ' (' + r.creneau.toLowerCase() + ')'}`;
  const where = r.lieu === 'domicile' ? `à votre domicile (${[r.quartier, r.ville].filter(Boolean).join(', ')})` : 'au cabinet à Abomey-Calavi';
  return {
    attente: `Bonjour ${first}, nous avons bien reçu votre demande pour : ${r.presta_name}. Nous vérifions la disponibilité et revenons vers vous très vite.${r.pdf ? ' Votre bon de réservation (PDF) : ' + r.pdf : ''} — Dounéa`,
    confirmee: `Bonjour ${first}, votre rendez-vous Dounéa est confirmé ${when}, ${where}. Soin : ${r.presta_name}. Tarif : ${r.prix}. À bientôt ! — Dounéa`,
    reportee: `Bonjour ${first}, votre rendez-vous Dounéa (${r.presta_name}) est déplacé ${when}. Ce nouveau créneau vous convient-il ? — Dounéa`,
    annulee: `Bonjour ${first}, nous sommes désolés : votre rendez-vous du ${dLong(r.date)} (${r.presta_name}) est annulé. N'hésitez pas à nous recontacter pour une autre date. — Dounéa`,
    terminee: `Bonjour ${first}, merci pour votre confiance ! Comment vous sentez-vous après votre séance ? Nous restons disponibles pour la suite. — Dounéa`
  }[r.status];
}
function openResa(r) {
  if (r.seen === 0) markSeen([r.id]); // ouverte = plus une « nouvelle » demande
  $('#dHead').innerHTML = `<span class="ref">Reçue le ${esc(dTime(r.created_at))}</span><h2 style="margin:6px 0 8px">${esc(r.nom)}</h2>${stBadge(r.status)}`;
  const kv = [['Soin', r.presta_name], ['Lieu', r.lieu === 'domicile' ? 'À domicile' : 'Au cabinet'], ['Rendez-vous', `${dLong(r.date)} · ${r.creneau}${r.heure ? ' · ' + r.heure : ''}`], ['Téléphone', r.tel]];
  if (r.email) kv.push(['E-mail', r.email]);
  if (r.lieu === 'domicile') kv.push(['Adresse', [r.adresse, r.quartier, r.ville].filter(Boolean).join(', ')]);
  kv.push(['Tarif indicatif', r.prix || '—']); if (r.commentaire) kv.push(['Commentaire', r.commentaire]);
  const btn = (s, label, icon, cls = 'ghost') => r.status === s ? '' : `<button class="btn sm ${cls}" data-set="${s}">${ico(icon)}${label}</button>`;
  $('#dBody').innerHTML = `
    <div class="kv">${kv.map(([k, v]) => `<span>${k}</span><b>${esc(v)}</b>`).join('')}</div>
    <div class="actions"><a class="btn wa" href="https://wa.me/${waNum(r.tel)}?text=${encodeURIComponent(waMsg(r))}" target="_blank" rel="noopener">${ico('i-wa')}Prévenir sur WhatsApp</a><a class="btn ghost" href="tel:${esc(r.tel.replace(/\s/g, ''))}">${ico('i-phone')}Appeler</a>${r.pdf ? `<a class="btn ghost" href="${esc(r.pdf)}" target="_blank" rel="noopener">${ico('i-pdf')}Bon PDF</a>` : ''}</div>
    <p class="hint">${ico('i-info')}<span>Le message WhatsApp est déjà rédigé selon le statut (${ST[r.status][0].toLowerCase()}) : il suffit de l'envoyer.</span></p>
    <div class="sec">Changer le statut</div>
    <div class="actions">${btn('confirmee', 'Confirmer', 'i-check', '')}${btn('reportee', 'Reporter', 'i-move')}${btn('terminee', 'Terminée', 'i-flag')}${btn('annulee', 'Annuler', 'i-x', 'danger')}${btn('attente', 'Remettre en attente', 'i-clock')}</div>
    <div class="resched hidden" id="rs"><div><label class="fl" for="rs-d" style="margin-top:0">Nouvelle date</label><input class="inp" type="date" id="rs-d" value="${esc(r.date)}"></div>
      <div><label class="fl" for="rs-h" style="margin-top:0">Heure</label><input class="inp" type="time" id="rs-h" value="${esc(r.heure)}"></div>
      <div style="grid-column:1/3"><label class="fl" for="rs-c" style="margin-top:0">Créneau</label><select class="inp" id="rs-c">${['Matin', 'Après-midi', 'Soir'].map(c => `<option ${c === r.creneau ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
      <button class="btn" id="rs-ok">Enregistrer le report</button></div>
    <div class="sec">Suivi interne</div>
    <label class="fl" for="d-prix" style="margin-top:0">Tarif convenu (avec déplacement)</label><input class="inp" id="d-prix" value="${esc(r.prix)}">
    <label class="fl" for="d-heure">Heure du rendez-vous</label><input class="inp" type="time" id="d-heure" value="${esc(r.heure)}">
    <label class="fl" for="d-note">Note interne (visible uniquement ici)</label><textarea class="inp" id="d-note" placeholder="Matériel à prévoir, accès, remarques…">${esc(r.note)}</textarea>
    <button class="btn sm" id="d-save" style="margin-top:12px">Enregistrer</button>
    <div class="sec">Historique</div>
    <ul class="hist">${(r.history || []).slice().reverse().map(h => `<li>${esc(h.txt)}<small>${esc(dTime(h.ts))}</small></li>`).join('')}</ul>
    <div style="margin-top:28px;border-top:1px solid var(--line);padding-top:16px"><button class="btn sm danger" id="d-del">${ico('i-trash')}Supprimer cette demande</button></div>`;
  const upd = async (b, msg) => {
    try { const res = await call('resa_update', { id: r.id, ...b }); CACHE.set(r.id, res.item); toast(msg); openResa(res.item); refreshPending(); refreshView(); }
    catch (e) { toast(e.message); }
  };
  $$('[data-set]', $('#dBody')).forEach(b => b.addEventListener('click', () => {
    const s = b.dataset.set;
    if (s === 'reportee') { $('#rs').classList.toggle('hidden'); return; }
    upd({ status: s }, `Statut : ${ST[s][0]}. Pensez à prévenir le client.`);
  }));
  $('#rs-ok').addEventListener('click', () => { const d = $('#rs-d').value; if (!d) return toast('Choisissez une date.'); upd({ status: 'reportee', date: d, heure: $('#rs-h').value, creneau: $('#rs-c').value }, 'Rendez-vous reporté. Pensez à prévenir le client.'); });
  $('#d-save').addEventListener('click', () => upd({ prix: $('#d-prix').value, heure: $('#d-heure').value, note: $('#d-note').value }, 'Modifications enregistrées.'));
  $('#d-del').addEventListener('click', async e => {
    const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.lastChild.textContent = 'Confirmer la suppression définitive'; return; }
    try { await call('resa_delete', { id: r.id }); CACHE.delete(r.id); toast('Demande supprimée.'); closeDrawer(); refreshPending(); refreshView(); } catch (x) { toast(x.message); }
  });
  $('#scrim').classList.add('on'); $('#drawer').classList.add('on'); $('#drawer').setAttribute('aria-hidden', 'false'); setTimeout(() => $('#dClose').focus(), 50);
}
function closeDrawer() { $('#scrim').classList.remove('on'); $('#drawer').classList.remove('on'); $('#drawer').setAttribute('aria-hidden', 'true'); }
$('#dClose').addEventListener('click', closeDrawer); $('#scrim').addEventListener('click', closeDrawer);
addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });
function refreshView() { if (view === 'reservations') loadResa(); else if (view === 'calendrier') drawCal(); else if (view === 'dashboard') renderDash(); else if (view === 'clients') renderClients(); }
 
/* ================= calendrier ================= */
let calItems = [];
async function renderCal() {
  main().innerHTML = `<div class="top"><div><h1>Calendrier</h1><p>Les rendez-vous par date et par statut. Cliquez sur un jour pour le détail.</p></div></div>
  <div class="card"><div class="cal-hd"><button class="iconbtn" id="cp" aria-label="Mois précédent">${ico('i-left')}</button><h2 id="cm"></h2><button class="iconbtn" id="cn" aria-label="Mois suivant">${ico('i-right')}</button><button class="btn sm ghost" id="ct">Aujourd'hui</button></div>
  <div class="cal" id="cal"></div><div class="legend">${Object.keys(ST).map(stBadge).join('')}</div></div>
  <div class="card daylist" id="dl"></div>`;
  $('#cp').addEventListener('click', () => { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() - 1, 1); drawCal(); });
  $('#cn').addEventListener('click', () => { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 1); drawCal(); });
  $('#ct').addEventListener('click', () => { calMonth = new Date(); calDay = iso(new Date()); drawCal(); });
  drawCal();
}
async function drawCal() {
  const y = calMonth.getFullYear(), m = calMonth.getMonth();
  const first = new Date(y, m, 1), start = new Date(y, m, 1 - ((first.getDay() + 6) % 7)), end = new Date(start); end.setDate(start.getDate() + 41);
  try { calItems = (await call('resa', null, { from: iso(start), to: iso(end) })).items; } catch (e) { $('#cal').innerHTML = `<p class="empty">${esc(e.message)}</p>`; return; }
  calItems.forEach(x => CACHE.set(x.id, x));
  $('#cm').textContent = first.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  const td = iso(new Date()); let html = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(d => `<div class="dn">${d}</div>`).join('');
  for (let i = 0; i < 42; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i); const k = iso(d);
    const evs = calItems.filter(r => r.date === k).sort((a, b) => (a.heure || '99').localeCompare(b.heure || '99'));
    html += `<div class="day ${d.getMonth() !== m ? 'out' : ''} ${k === td ? 'today' : ''}" data-day="${k}" tabindex="0" role="button" aria-label="${esc(dLong(k))}, ${evs.length} rendez-vous"><span class="n">${d.getDate()}</span>${evs.slice(0, 3).map(r => `<div class="ev ${r.status}" title="${esc(r.nom + ' — ' + r.presta_name)}">${esc((r.heure ? r.heure + ' ' : '') + r.nom.split(' ')[0])}</div>`).join('')}${evs.length > 3 ? `<span class="more">+${evs.length - 3}</span>` : ''}</div>`;
  }
  $('#cal').innerHTML = html;
  $$('.day[data-day]').forEach(el => { const f = () => { calDay = el.dataset.day; dayList(); }; el.addEventListener('click', f); el.addEventListener('keydown', e => { if (e.key === 'Enter') f(); }); });
  if (!calDay || calDay.slice(0, 7) !== iso(first).slice(0, 7)) calDay = td.slice(0, 7) === iso(first).slice(0, 7) ? td : iso(first);
  dayList();
}
function dayList() {
  const evs = calItems.filter(r => r.date === calDay).sort((a, b) => (a.heure || '99').localeCompare(b.heure || '99'));
  $('#dl').innerHTML = `<h2 style="text-transform:capitalize">${esc(dLong(calDay))} <small>${evs.length} rendez-vous</small></h2><div class="rlist">${evs.length ? evs.map(itemRow).join('') : '<p class="empty">Aucun rendez-vous ce jour-là.</p>'}</div>`;
  bindItems();
}
 
/* ================= clients ================= */
async function renderClients() {
  main().innerHTML = `<div class="top"><div><h1>Clients</h1><p>Regroupés par numéro de téléphone, à partir des demandes reçues.</p></div></div>
  <div class="filters"><div class="search">${ico('i-search')}<input class="inp" id="cq" placeholder="Rechercher un client, un numéro, un quartier…"></div></div>
  <div class="card" style="padding:6px 10px"><div class="tbl-wrap" id="ctbl"><div class="skel" style="height:200px;margin:12px"></div></div></div>`;
  let items; try { items = (await call('clients')).items; } catch (e) { $('#ctbl').innerHTML = `<p class="empty">${esc(e.message)}</p>`; return; }
  const draw = q => {
    const L = items.filter(c => !q || [c.nom, c.tel, c.quartier].join(' ').toLowerCase().includes(q));
    $('#ctbl').innerHTML = L.length ? `<table class="stack"><thead><tr><th>Client</th><th>Quartier</th><th class="num">Demandes</th><th class="num">Réalisées</th><th>Dernier RDV</th><th></th></tr></thead><tbody>${L.map(c => `
      <tr data-tel="${esc(c.tel)}"><td><b style="font-weight:500">${esc(c.nom)}</b><span class="sub">${esc(c.tel)}</span></td><td class="m-hide">${esc(c.quartier || '—')}</td>
      <td class="num m-hide">${c.total}</td><td class="num m-hide">${c.faites}</td><td class="m-right">${esc(dShort(c.derniere))}<span class="sub">${c.total} demande${c.total > 1 ? 's' : ''}</span></td>
      <td><div class="actions" style="flex-wrap:nowrap"><a class="btn sm wa" href="https://wa.me/${waNum(c.tel)}" target="_blank" rel="noopener" aria-label="WhatsApp">${ico('i-wa')}</a><a class="btn sm ghost" href="tel:${esc(String(c.tel).replace(/\s/g, ''))}" aria-label="Appeler">${ico('i-phone')}</a></div></td></tr>`).join('')}</tbody></table>`
      : '<p class="empty">Aucun client pour le moment.</p>';
    $$('#ctbl tr[data-tel]').forEach(tr => tr.addEventListener('click', e => { if (e.target.closest('a')) return; filt = { status: '', q: tr.dataset.tel, presta: '', from: '', to: '' }; location.hash = 'reservations'; }));
  };
  draw(''); $('#cq').addEventListener('input', e => draw(e.target.value.trim().toLowerCase()));
}
 
/* ================= prestations & tarifs ================= */
const CATS = { reflexo: ['Réflexologie plantaire', 'i-foot'], massage: ['Massage', 'i-hand'], kine: ['Kinésithérapie', 'i-body'], pack: ['Pack', 'i-gift'] };
const priceTxt = (a, b) => a ? fmt(a) + (b ? ' – ' + fmt(b) : '') + ' FCFA' : '';
let pFilter = 'all';
async function renderTarifs() {
  main().innerHTML = `<div class="top"><div><h1>Prestations & tarifs</h1><p>Ce que voient les visiteurs sur la page Tarifs du site. Une prestation masquée disparaît du site et du formulaire.</p></div>
    <a class="btn gold" href="#prestation-nouvelle">${ico('i-plus')}Ajouter une prestation</a></div>
  <div class="chips" id="pchips"></div><div id="pg"><div class="skel" style="height:300px"></div></div>`;
  try { PRESTAS = (await call('prestas')).items; } catch (e) { return failView(e.message); }
  drawPrestas();
}
function drawPrestas() {
  const cnt = c => PRESTAS.filter(p => c === 'all' || (c === 'pack' ? p.kind === 'pack' : p.kind !== 'pack' && p.cat === c)).length;
  $('#pchips').innerHTML = [['all', 'Toutes'], ['reflexo', 'Réflexologie'], ['massage', 'Massage'], ['kine', 'Kinésithérapie'], ['pack', 'Packs']]
    .map(([k, l]) => `<button class="chip ${pFilter === k ? 'on' : ''}" data-c="${k}">${l} <span>${cnt(k)}</span></button>`).join('');
  $$('#pchips .chip').forEach(c => c.addEventListener('click', () => { pFilter = c.dataset.c; drawPrestas(); }));
  const L = PRESTAS.filter(p => pFilter === 'all' || (pFilter === 'pack' ? p.kind === 'pack' : p.kind !== 'pack' && p.cat === pFilter));
  const card = p => { const c = CATS[p.kind === 'pack' ? 'pack' : p.cat] || CATS.massage; return `
    <article class="card pcard ${p.active ? '' : 'off'}" data-p="${esc(p.id)}">
      <div class="pc-top"><span class="pc-ic">${ico(c[1])}</span><span class="pc-cat">${esc(c[0])}</span>
        <label class="tog" title="Visible sur le site"><input type="checkbox" ${p.active ? 'checked' : ''} aria-label="Visible sur le site"><i></i></label></div>
      <h3>${esc(p.name)}</h3><p class="pc-sub">${esc(p.sub || '')}</p>
      <div class="pc-meta"><span>${ico('i-clock')}${esc(p.duration)}</span><span class="pc-vis">${p.active ? 'Visible sur le site' : 'Masquée'}</span></div>
      <div class="pc-prices"><div><small>Au cabinet</small><b>${esc(priceTxt(p.cab_min, p.cab_max))}</b></div><div><small>À domicile</small><b>${p.dom_min ? esc(priceTxt(p.dom_min, p.dom_max)) : '<em>Non proposé</em>'}</b></div></div>
      <a class="btn sm ghost pc-edit" href="#prestation-${esc(p.id)}">${ico('i-edit')}Modifier</a>
    </article>`; };
  $('#pg').innerHTML = L.length ? `<div class="pcards">${L.map(card).join('')}<a class="pcard add" href="#prestation-nouvelle"><span>${ico('i-plus')}</span>Ajouter une prestation</a></div>` : '<p class="empty">Aucune prestation dans cette catégorie.</p>';
  $$('.pcard[data-p] .tog input').forEach(t => t.addEventListener('change', async () => {
    const art = t.closest('.pcard'), p = PRESTAS.find(x => x.id === art.dataset.p);
    try { const r = await call('presta_save', { ...p, active: t.checked }); Object.assign(p, r.item); art.classList.toggle('off', !t.checked); $('.pc-vis', art).textContent = t.checked ? 'Visible sur le site' : 'Masquée'; toast(t.checked ? 'Prestation visible sur le site.' : 'Prestation masquée du site.'); }
    catch (e) { t.checked = !t.checked; toast(e.message); }
  }));
}
 
async function renderPresta(id) {
  if (!PRESTAS.length) { try { PRESTAS = (await call('prestas')).items; } catch (e) { return failView(e.message); } }
  const isNew = id === 'nouvelle', p = isNew ? { id: '', kind: 'presta', cat: 'massage', name: '', sub: '', duration: '', cab_min: '', cab_max: '', dom_min: '', dom_max: '', active: 1 } : PRESTAS.find(x => x.id === id);
  if (!p) { main().innerHTML = `<div class="card empty">Prestation introuvable. <a class="btn sm ghost" href="#tarifs">Retour aux prestations</a></div>`; return; }
  const v = x => x ?? '';
  main().innerHTML = `
  <a class="back" href="#tarifs">${ico('i-left')}Prestations & tarifs</a>
  <div class="top"><div><h1>${isNew ? 'Nouvelle prestation' : 'Modifier la prestation'}</h1><p>${isNew ? 'Renseignez le soin et ses tarifs : il apparaîtra sur le site dès l’enregistrement.' : 'Les changements s’affichent sur le site dès l’enregistrement.'}</p></div></div>
  <div class="pedit">
    <form class="card pform" id="pf" novalidate>
      <div class="fsec"><span class="fnum">1</span><h2>Le soin</h2></div>
      <span class="fl">Type</span>
      <div class="segs" id="pkind"><label><input type="radio" name="kind" value="presta" ${p.kind !== 'pack' ? 'checked' : ''}><span>${ico('i-leaf')}Prestation à la carte</span></label><label><input type="radio" name="kind" value="pack" ${p.kind === 'pack' ? 'checked' : ''}><span>${ico('i-gift')}Pack (soins associés)</span></label></div>
      <div id="catBox"><span class="fl">Catégorie <em>*</em></span>
      <div class="segs three">${['reflexo', 'massage', 'kine'].map(c => `<label><input type="radio" name="cat" value="${c}" ${p.cat === c ? 'checked' : ''}><span>${ico(CATS[c][1])}${CATS[c][0].replace(' plantaire', '')}</span></label>`).join('')}</div></div>
      <label class="fl" for="pf-name">Nom de la prestation <em>*</em></label><input class="inp" id="pf-name" name="name" maxlength="80" value="${esc(p.name)}" placeholder="Ex. : Massage aux pierres chaudes">
      <label class="fl" for="pf-sub" id="subLbl">Description courte</label><input class="inp" id="pf-sub" name="sub" maxlength="120" value="${esc(p.sub)}" placeholder="Ex. : Détente profonde du corps">
      <label class="fl" for="pf-dur">Durée <em>*</em></label>
      <div class="durs" id="durs">${['15 min', '30 min', '45 min', '1h', '1h30', '2h'].map(d => `<button type="button" class="chip ${p.duration === d ? 'on' : ''}" data-d="${d}">${d}</button>`).join('')}<input class="inp" id="pf-dur" name="duration" maxlength="20" value="${esc(p.duration)}" placeholder="Autre (ex. 1h15)"></div>
 
      <div class="fsec"><span class="fnum">2</span><h2>Les tarifs</h2><small>en FCFA</small></div>
      <div class="tbox"><div class="tb-hd">${ico('i-door')}<b>Au cabinet</b></div>
        <div class="g2f"><div><label class="fl" for="pf-cm">Prix <em>*</em></label><div class="money"><input class="inp" id="pf-cm" name="cab_min" type="number" min="0" step="500" inputmode="numeric" value="${v(p.cab_min)}" placeholder="10000"><span>FCFA</span></div></div>
        <div class="maxw ${p.cab_max ? '' : 'hidden'}" id="cmaxw"><label class="fl" for="pf-cx">Jusqu’à</label><div class="money"><input class="inp" id="pf-cx" name="cab_max" type="number" min="0" step="500" inputmode="numeric" value="${v(p.cab_max)}"><span>FCFA</span></div></div></div>
        <label class="check"><input type="checkbox" id="cRange" ${p.cab_max ? 'checked' : ''}><span>Prix variable (fourchette)</span></label></div>
      <div class="tbox"><div class="tb-hd">${ico('i-house')}<b>À domicile</b><label class="tog" style="margin-left:auto"><input type="checkbox" id="domOn" ${p.dom_min ? 'checked' : ''} aria-label="Proposé à domicile"><i></i></label></div>
        <div id="domBox" class="${p.dom_min ? '' : 'hidden'}"><div class="g2f"><div><label class="fl" for="pf-dm">Prix <em>*</em></label><div class="money"><input class="inp" id="pf-dm" name="dom_min" type="number" min="0" step="500" inputmode="numeric" value="${v(p.dom_min)}" placeholder="12000"><span>FCFA</span></div></div>
          <div class="maxw ${p.dom_max ? '' : 'hidden'}" id="dmaxw"><label class="fl" for="pf-dx">Jusqu’à</label><div class="money"><input class="inp" id="pf-dx" name="dom_max" type="number" min="0" step="500" inputmode="numeric" value="${v(p.dom_max)}"><span>FCFA</span></div></div></div>
          <label class="check"><input type="checkbox" id="dRange" ${p.dom_max ? 'checked' : ''}><span>Prix variable (selon la distance)</span></label></div>
        <p class="hint" id="domOff" style="${p.dom_min ? 'display:none' : ''}">${ico('i-info')}<span>Non proposé à domicile : le site affichera « Au cabinet uniquement ».</span></p></div>
 
      <div class="fsec"><span class="fnum">3</span><h2>Publication</h2></div>
      <label class="pubrow"><span><b>Visible sur le site</b><small>Affichée sur la page Tarifs et dans le formulaire de réservation.</small></span><span class="tog"><input type="checkbox" id="pf-act" ${p.active ? 'checked' : ''}><i></i></span></label>
      <p class="err" id="pf-err" role="alert"></p>
      <div class="factions"><a class="btn ghost" href="#tarifs">Annuler</a><button class="btn" id="pf-save">${ico('i-check')}${isNew ? 'Ajouter la prestation' : 'Enregistrer'}</button></div>
      ${isNew ? '' : `<div class="dz"><button type="button" class="btn sm danger" id="pf-del">${ico('i-trash')}Supprimer cette prestation</button><small>Les réservations déjà reçues sont conservées.</small></div>`}
    </form>
    <aside class="pprev"><div class="pp-hd"><span>Aperçu sur le site</span><div class="seg" id="ppMode"><button type="button" class="on" data-m="cab">Cabinet</button><button type="button" data-m="dom">Domicile</button></div></div>
      <div class="pp-card" id="pp"></div><p class="hint">${ico('i-eye')}<span>L’aperçu se met à jour pendant la saisie.</span></p></aside>
  </div>`;
  const f = $('#pf'); let pm = 'cab';
  const val = () => ({ kind: ($('input[name=kind]:checked', f) || {}).value, cat: ($('input[name=kind]:checked', f) || {}).value === 'pack' ? 'pack' : (($('input[name=cat]:checked', f) || {}).value || 'massage'), name: $('#pf-name').value.trim(), sub: $('#pf-sub').value.trim(), duration: $('#pf-dur').value.trim(),
    cab_min: $('#pf-cm').value, cab_max: $('#cRange').checked ? $('#pf-cx').value : '', dom_min: $('#domOn').checked ? $('#pf-dm').value : '', dom_max: $('#domOn').checked && $('#dRange').checked ? $('#pf-dx').value : '', active: $('#pf-act').checked });
  const preview = () => {
    const x = val(), c = CATS[x.kind === 'pack' ? 'pack' : x.cat], pr = pm === 'cab' ? priceTxt(+x.cab_min, +x.cab_max) : (x.dom_min ? priceTxt(+x.dom_min, +x.dom_max) : '');
    $('#catBox').classList.toggle('hidden', x.kind === 'pack');
    $('#subLbl').textContent = x.kind === 'pack' ? 'Soin associé (ex. : + réflexologie plantaire)' : 'Description courte';
    $('#pp').className = 'pp-card' + (x.kind === 'pack' ? ' pack' : '') + (x.active ? '' : ' off');
    $('#pp').innerHTML = `<span class="pp-ic">${ico(c[1])}</span><div class="pp-tx"><b>${esc(x.name || 'Nom de la prestation')}</b><small>${esc(x.sub || (x.kind === 'pack' ? '+ soin associé' : 'Description courte'))}</small>
      <span class="pp-du">${ico('i-clock')}${esc(x.duration || 'Durée')}</span></div><div class="pp-pr">${pr ? `<b>${esc(pr.replace(' FCFA', ''))}</b><small>FCFA</small>` : `<em>${pm === 'dom' ? 'Au cabinet uniquement' : 'Prix à saisir'}</em>`}</div>
      <span class="pp-btn">Réserver ${ico('i-right')}</span>${x.active ? '' : '<span class="pp-hid">Masquée du site</span>'}`;
  };
  f.addEventListener('input', preview); f.addEventListener('change', preview);
  $$('#durs .chip').forEach(b => b.addEventListener('click', () => { $('#pf-dur').value = b.dataset.d; $$('#durs .chip').forEach(x => x.classList.toggle('on', x === b)); preview(); }));
  $('#pf-dur').addEventListener('input', () => $$('#durs .chip').forEach(x => x.classList.toggle('on', x.dataset.d === $('#pf-dur').value.trim())));
  $('#cRange').addEventListener('change', e => { $('#cmaxw').classList.toggle('hidden', !e.target.checked); });
  $('#dRange').addEventListener('change', e => { $('#dmaxw').classList.toggle('hidden', !e.target.checked); });
  $('#domOn').addEventListener('change', e => { $('#domBox').classList.toggle('hidden', !e.target.checked); $('#domOff').style.display = e.target.checked ? 'none' : ''; if (e.target.checked) setTimeout(() => $('#pf-dm').focus(), 50); });
  $$('#ppMode button').forEach(b => b.addEventListener('click', () => { pm = b.dataset.m; $$('#ppMode button').forEach(x => x.classList.toggle('on', x === b)); preview(); }));
  preview();
  f.addEventListener('submit', async e => {
    e.preventDefault(); const x = val(), err = $('#pf-err'); err.textContent = '';
    const bad = m => { err.textContent = m; f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); };
    if (x.name.length < 2) return bad('Indiquez le nom de la prestation.');
    if (!x.duration) return bad('Indiquez la durée.');
    if (!(+x.cab_min > 0)) return bad('Indiquez le prix au cabinet.');
    if (x.cab_max && +x.cab_max <= +x.cab_min) return bad('Le prix maximum au cabinet doit être supérieur au prix de départ.');
    if ($('#domOn').checked && !(+x.dom_min > 0)) return bad('Indiquez le prix à domicile, ou désactivez « À domicile ».');
    if (x.dom_max && +x.dom_max <= +x.dom_min) return bad('Le prix maximum à domicile doit être supérieur au prix de départ.');
    const btn = $('#pf-save'); btn.disabled = true;
    try {
      const r = await call(isNew ? 'presta_create' : 'presta_save', { ...x, id: p.id });
      if (isNew) PRESTAS.push(r.item); else Object.assign(p, r.item);
      toast(isNew ? 'Prestation ajoutée : elle est en ligne.' : 'Prestation enregistrée.'); location.hash = 'tarifs';
    } catch (y) { bad(y.message); btn.disabled = false; }
  });
  if (!isNew) $('#pf-del').addEventListener('click', async e => {
    const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.lastChild.textContent = 'Confirmer la suppression définitive'; b.classList.add('pulse'); return; }
    try { await call('presta_delete', { id: p.id }); PRESTAS = PRESTAS.filter(y => y.id !== p.id); toast('Prestation supprimée.'); location.hash = 'tarifs'; } catch (y) { toast(y.message); }
  });
  setTimeout(() => { if (isNew) $('#pf-name').focus(); }, 400);
}
 
/* ================= compte ================= */
function renderCompte() {
  main().innerHTML = `<div class="top"><div><h1>Mon compte</h1><p>Connecté·e en tant que <b>${esc(USER)}</b>. La session se ferme après 4 heures d'inactivité.</p></div></div>
  <div class="grid g2"><form class="card" id="pw" novalidate><h2>Changer le mot de passe</h2>
    <label class="fl" for="pw-o">Mot de passe actuel</label><input class="inp" type="password" id="pw-o" autocomplete="current-password">
    <label class="fl" for="pw-n">Nouveau mot de passe (10 caractères minimum)</label><input class="inp" type="password" id="pw-n" autocomplete="new-password">
    <button class="btn" style="margin-top:18px">Mettre à jour</button><p class="err" id="pw-e"></p></form>
  <div class="card"><h2>Raccourcis</h2><div class="actions" style="flex-direction:column;align-items:flex-start">
    <a class="btn ghost" href="${SITE_URL}" target="_blank" rel="noopener">${ico('i-site')}Voir le site</a>
    <button class="btn danger" id="lo2">${ico('i-out')}Se déconnecter</button></div></div></div>`;
  $('#pw').addEventListener('submit', async e => {
    e.preventDefault(); $('#pw-e').textContent = '';
    try { await call('password', { old: $('#pw-o').value, new: $('#pw-n').value }); toast('Mot de passe mis à jour.'); e.target.reset(); } catch (x) { $('#pw-e').textContent = x.message; }
  });
  $('#lo2').addEventListener('click', () => $('#logout').click());
}
 
/* ================= paramètres : coordonnées, réseaux sociaux, e-mails ================= */
/* Boîtes mail courantes : réglages d'envoi remplis automatiquement (menu Paramètres) */
const MAIL_PROV = {
  none: { label: 'Aucune (envoi automatique)' },
  gmail: { label: 'Gmail', host: 'smtp.gmail.com', port: 587, secure: 'tls', help: 'Mot de passe : utilisez un « mot de passe d’application » créé dans votre compte Google (rubrique Sécurité).' },
  outlook: { label: 'Outlook / Hotmail', host: 'smtp-mail.outlook.com', port: 587, secure: 'tls', help: 'Mot de passe de votre boîte Outlook.' },
  yahoo: { label: 'Yahoo', host: 'smtp.mail.yahoo.com', port: 465, secure: 'ssl', help: 'Mot de passe : utilisez un « mot de passe d’application » créé dans votre compte Yahoo.' },
  other: { label: 'Autre (boîte de l’hébergeur)', help: 'Ces informations vous sont données par votre hébergeur.' },
};
const MAIL_HOSTS = Object.values(MAIL_PROV).map(p => p.host).filter(Boolean);
const provOf = S => !S.smtp_host ? 'none' : Object.keys(MAIL_PROV).find(k => MAIL_PROV[k].host === S.smtp_host) || 'other';
 
async function renderParams() {
  main().innerHTML = `<div class="top"><div><h1>Paramètres</h1><p>Numéros, e-mails et réseaux sociaux utilisés sur le site et pour les messages.</p></div></div><div class="skel" style="height:420px"></div>`;
  let S; try { S = (await call('settings')).settings; } catch (e) { return failView(e.message); }
  const f = (id, label, val, attrs = '', help = '') => `<label class="fl" for="st-${id}">${label}</label><input class="inp" id="st-${id}" name="${id}" value="${esc(val)}" ${attrs}>${help ? `<small class="fhelp">${help}</small>` : ''}`;
  main().innerHTML = `<div class="top"><div><h1>Paramètres</h1><p>Numéros, e-mails et réseaux sociaux utilisés sur le site et pour les messages.</p></div></div>
  <form id="stf" novalidate class="grid g2 params">
    <div class="card"><h2>${ico('i-phone')} Coordonnées affichées sur le site</h2>
      ${f('wa', 'Numéro WhatsApp <em>*</em>', S.wa, 'type="tel" required', 'Reçoit les messages « Envoyer sur WhatsApp » et les clics WhatsApp du site.')}
      ${f('phone', 'Téléphone (appels) <em>*</em>', S.phone, 'type="tel" required', 'Affiché tel quel ; utilisé pour le bouton « Appeler ».')}
      ${f('mail', 'E-mail de contact <em>*</em>', S.mail, 'type="email" required', 'Affiché sur le site ; reçoit les messages « Par e-mail ».')}</div>
    <div class="card"><h2>${ico('i-site')} Réseaux sociaux</h2>
      ${f('facebook', 'Facebook', S.facebook, 'type="url" placeholder="https://…"')}
      ${f('instagram', 'Instagram', S.instagram, 'type="url" placeholder="https://…"')}
      ${f('tiktok', 'TikTok', S.tiktok, 'type="url" placeholder="https://…"')}
      ${f('linkedin', 'LinkedIn', S.linkedin, 'type="url" placeholder="https://…"')}
      <small class="fhelp">Laissez un champ vide pour masquer ce réseau sur le site.</small></div>
    <div class="card"><h2>${ico('i-bell')} Réception des demandes</h2>
      ${f('notify_email', 'E-mail qui reçoit les nouvelles demandes', S.notify_email, 'type="email"', 'Une alerte avec le bon PDF à chaque réservation. Vide = pas d’alerte e-mail.')}
      <div class="dev-only">${f('mail_from', 'Adresse d’expédition', S.mail_from, 'type="email" placeholder="ex. contact@dounea.com"', 'Adresse qui apparaît comme expéditeur des e-mails (au client et à vous). Vide = automatique.')}
      ${f('mail_from_name', 'Nom de l’expéditeur', S.mail_from_name || 'Dounéa', 'maxlength="60"')}
      <div class="mailstate ${S.mail_mode}">${S.mail_mode === 'smtp' ? ico('i-check') + 'E-mails envoyés avec le compte ci-contre.' : ico('i-info') + 'Envoi automatique des e-mails.'}</div></div>
      <button type="button" class="btn sm ghost" id="st-test" style="margin-top:14px">${ico('i-send')}Envoyer un e-mail de test</button><p class="err" id="st-terr" role="alert"></p></div>
    <div class="card dev-only"><h2>${ico('i-key')} Compte d’envoi des e-mails <small>facultatif</small></h2>
      <label class="fl" for="st-prov">Votre boîte mail</label><select class="inp" id="st-prov">${Object.entries(MAIL_PROV).map(([k, p]) => `<option value="${k}" ${k === provOf(S) ? 'selected' : ''}>${p.label}</option>`).join('')}</select>
      <div id="st-acc">
        ${f('smtp_user', 'Adresse e-mail', S.smtp_user, 'type="email" autocomplete="off" placeholder="ex. dounea@gmail.com"')}
        <label class="fl" for="st-smtp_pass">Mot de passe</label><input class="inp" type="password" id="st-smtp_pass" name="smtp_pass" autocomplete="new-password" placeholder="${S.smtp_pass_set ? '•••••••• (déjà enregistré)' : ''}">
        <small class="fhelp" id="st-phelp"></small>
        <div id="st-adv">
          <div class="g2f"><div>${f('smtp_host', 'Serveur', S.smtp_host, 'placeholder="donné par votre hébergeur"')}</div><div>${f('smtp_port', 'Port', S.smtp_port || '587', 'type="number" min="1" max="65535"')}</div></div>
          <label class="fl" for="st-smtp_secure">Sécurité</label><select class="inp" id="st-smtp_secure" name="smtp_secure">${[['tls', 'STARTTLS'], ['ssl', 'SSL'], ['none', 'Aucune']].map(([v, l]) => `<option value="${v}" ${(S.smtp_secure || 'tls') === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
        </div>
        ${S.smtp_pass_set ? '<label class="check"><input type="checkbox" name="smtp_pass_clear"><span>Effacer le mot de passe enregistré</span></label>' : ''}
      </div></div>
    <div class="factions" style="grid-column:1/-1"><p class="err" id="st-err" role="alert"></p><button class="btn" id="st-save">${ico('i-check')}Enregistrer les paramètres</button></div>
  </form>`;
  const form = $('#stf');
  // en ligne (chez la gérante) : on retire les réglages techniques ; ils restent tels qu'enregistrés
  if (!IS_DEV) $$('.dev-only', form).forEach(el => el.remove());
  const values = () => { const o = {}; $$('input[name],select[name]', form).forEach(i => { o[i.name] = i.type === 'checkbox' ? i.checked : i.value.trim(); }); return o; };
 
  // Compte d'envoi : choisir la boîte mail remplit tout seul serveur, port et sécurité
  if (IS_DEV) {
  const prov = $('#st-prov'), host = $('#st-smtp_host'), port = $('#st-smtp_port'), sec = $('#st-smtp_secure');
  const applyProv = (init) => {
    const p = MAIL_PROV[prov.value];
    $('#st-acc').classList.toggle('hidden', prov.value === 'none');
    $('#st-adv').classList.toggle('hidden', prov.value !== 'other');
    $('#st-phelp').textContent = p.help || '';
    if (prov.value === 'none') { host.value = ''; return; }
    if (p.host) { host.value = p.host; port.value = p.port; sec.value = p.secure; }
    else if (!init && MAIL_HOSTS.includes(host.value)) host.value = ''; // « Autre » : on vide le serveur d'un fournisseur
  };
  prov.addEventListener('change', () => applyProv(false)); applyProv(true);
  // sécurité et port vont ensemble
  sec.addEventListener('change', () => { port.value = { tls: 587, ssl: 465, none: 25 }[sec.value]; });
  port.addEventListener('change', () => { const v = { 587: 'tls', 465: 'ssl', 25: 'none' }[port.value]; if (v) sec.value = v; });
  }
  form.addEventListener('submit', async e => {
    e.preventDefault(); $('#st-err').textContent = ''; const b = $('#st-save'); b.disabled = true;
    try { await call('settings_save', values()); toast('Paramètres enregistrés. Ils sont en ligne sur le site.'); renderParams(); }
    catch (x) { $('#st-err').textContent = x.message; } finally { b.disabled = false; }
  });
  $('#st-test').addEventListener('click', async e => {
    const b = e.currentTarget; b.disabled = true; $('#st-terr').textContent = '';
    try { await call('settings_save', values()); const r = await call('mail_test', {}); toast('E-mail de test envoyé à ' + r.to + '. Vérifiez aussi les indésirables.'); }
    catch (x) { $('#st-terr').textContent = x.message; } finally { b.disabled = false; }
  });
}
 
/* ================= animations ================= */
function moveInd() {
  const side = $('.side'); if (!side) return; let ind = $('.ind', side); if (!ind) { ind = document.createElement('span'); ind.className = 'ind'; side.prepend(ind); }
  const a = $('a.on', side); if (!a) { ind.style.opacity = 0; return; }
  ind.style.opacity = 1; ind.style.transform = `translateY(${a.offsetTop}px)`; ind.style.height = a.offsetHeight + 'px';
}
addEventListener('resize', moveInd);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
function countUp(el) {
  const end = +el.dataset.count; if (RM || !end) { el.textContent = fmt(end); return; }
  const t0 = performance.now(), dur = 1100; el.textContent = '0';
  const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4); el.textContent = fmt(end * e); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
new MutationObserver(muts => {
  muts.forEach(m => m.addedNodes.forEach(n => {
    if (n.nodeType !== 1) return;
    if (n.parentElement === main()) { const kids = [...main().children]; n.style.setProperty('--i', kids.indexOf(n)); n.classList.add('in-a'); }
    $$('.grid > *, .pcards > *, .stats > *', n).forEach((c, i) => { c.style.setProperty('--i', Math.min(i, 12)); c.classList.add('in-c'); });
    const rows = n.matches && n.matches('tr, .ri, .day, .hb') ? [n] : $$('tbody tr, .ri, .day, .hb', n);
    rows.forEach(r => { const sib = [...r.parentElement.children].indexOf(r); r.style.setProperty('--r', Math.min(sib, 18)); r.classList.add('in-r'); });
    $$('[data-count]', n).forEach(countUp);
    $$('.hb .tr i[data-w]', n).forEach(i => requestAnimationFrame(() => requestAnimationFrame(() => { i.style.width = i.dataset.w; })));
  }));
}).observe(document.getElementById('main'), { childList: true, subtree: true });
// effet d'onde sur les boutons
document.addEventListener('pointerdown', e => {
  const b = e.target.closest('.btn, .chip, .side a, .tabs a'); if (!b || RM) return;
  const r = b.getBoundingClientRect(), w = document.createElement('span'); w.className = 'ripple';
  const d = Math.max(r.width, r.height) * 2; Object.assign(w.style, { width: d + 'px', height: d + 'px', left: e.clientX - r.left - d / 2 + 'px', top: e.clientY - r.top - d / 2 + 'px' });
  b.appendChild(w); setTimeout(() => w.remove(), 650);
});
 
/* ================= démarrage ================= */
(async () => {
  try { const r = await fetch(`${API}?a=ping`, { credentials: 'same-origin' }); const j = await r.json(); DEMO = !j.ok; } catch (_) { DEMO = true; }
  $('#demo').classList.toggle('hidden', !DEMO);
  try { const me = await call('me'); if (me.auth) { csrf = me.csrf; USER = me.user; startApp(); } else showAuth(!!me.setup); }
  catch (e) { showAuth(false); $('#authErr').textContent = e.message; }
})();
}
 