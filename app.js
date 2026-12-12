(function () {
'use strict';

/* ---------- Données ---------- */
var KEY = 'nizam.v1';
var APP_VERSION = '2026-12-12-a';
var PRAYERS = [
  ['fajr', 'Fajr', '04:45'],
  ['dhuhr', 'Dhohr', '12:05'],
  ['asr', 'Asr', '15:20'],
  ['maghrib', 'Maghrib', '17:55'],
  ['isha', 'Icha', '19:10']
];
var PLAN = [
  'Clarifier le résultat final voulu',
  'Lister tout ce qu\u2019il faut faire',
  'Faire une première version simple',
  'Tester et corriger',
  'Terminer et publier'
];

var DOMAINS = [
  ['solaire', 'Solaire', [
    'Relancer 3 clients qui attendent un devis',
    'Préparer le devis du prochain client',
    'Mettre à jour la liste de prix du matériel solaire',
    'Appeler un ancien client pour prendre de ses nouvelles',
    'Publier une photo ou une vidéo d’une installation réalisée',
    'Vérifier le stock de matériel de Barkey Light'
  ]],
  ['contenu', 'Contenu', [
    'Écrire le script d’une vidéo courte',
    'Tourner et publier une vidéo TikTok',
    'Répondre aux messages des apprenants sur WhatsApp',
    'Planifier les contenus de la semaine',
    'Préparer la prochaine leçon d’Albidaya',
    'Préparer un exercice pour English Next Level'
  ]],
  ['formation', 'Formation', [
    'Suivre une leçon de formation pendant 30 minutes',
    'Pratiquer une compétence technique pendant 30 minutes',
    'Noter 3 choses apprises aujourd’hui',
    'Tester un nouvel outil et noter ce qu’il apporte',
    'Terminer un module de formation commencé'
  ]],
  ['oral', 'Oral', [
    'Parler 1 minute sur un sujet pris au hasard',
    'Lire un texte à voix haute pendant 5 minutes en soignant le ton',
    'Répéter une intervention devant le miroir',
    'Apprendre 3 mots nouveaux et les utiliser dans une phrase',
    'Résumer à voix haute ce que tu as appris aujourd’hui'
  ]],
  ['lecture', 'Lecture', [
    'Lire 20 minutes sans téléphone',
    'Noter une citation du livre en cours',
    'Résumer en 3 phrases ce que tu as lu',
    'Choisir le prochain livre à lire'
  ]],
  ['foi', 'Foi', [
    'Réviser un passage du Coran pendant 15 minutes',
    'Adhkar du matin',
    'Adhkar du soir'
  ]],
  ['sante', 'Santé', [
    'Marcher 20 minutes',
    'Préparer les 3 priorités de demain',
    'Faire le point de la semaine (15 minutes)',
    'Se coucher à heure fixe ce soir'
  ]]
];
var STEP_SUG = [
  ['Écrire en une phrase le résultat final', 'Noter pour qui et pourquoi tu fais ce projet', 'Fixer une date limite réaliste'],
  ['Noter toutes les actions sans les trier (10 minutes)', 'Regrouper les actions en grandes étapes', 'Choisir les 3 premières actions à faire'],
  ['Travailler 25 minutes sans corriger', 'Faire la première partie, même imparfaite', 'Terminer une version simple et incomplète'],
  ['Montrer le résultat à une personne et noter ses remarques', 'Corriger les 3 problèmes principaux', 'Faire une dernière relecture'],
  ['Préparer ce qu’il faut pour publier', 'Publier', 'Annoncer le résultat']
];
var GENERIC_STEP = [
  'Définir la prochaine action concrète',
  'Travailler 25 minutes dessus',
  'Noter ce qui te bloque et une solution possible'
];
var curSug = [], sugCtx = null, sugDom = 'all';
var ACC_TYPES = [['cash', 'Espèces', '💵'], ['mobile', 'Mobile Money', '📱'], ['bank', 'Banque', '🏦'], ['save', 'Épargne', '🐖'], ['other', 'Autre', '👛']];
var DEF_CATS = [
  ['exp', 'Alimentation', '🍽️'], ['exp', 'Transport', '🚗'], ['exp', 'Logement', '🏠'], ['exp', 'Factures', '💡'],
  ['exp', 'Téléphone et data', '📱'], ['exp', 'Santé', '💊'], ['exp', 'Formation', '📚'], ['exp', 'Matériel professionnel', '🧰'],
  ['exp', 'Dons et sadaqa', '🤲'], ['exp', 'Loisirs', '🎉'], ['exp', 'Vêtements', '👕'], ['exp', 'Frais', '🏷️'], ['exp', 'Autre dépense', '🧾'],
  ['inc', 'Barkey Light', '☀️'], ['inc', 'Ventes numériques', '💻'], ['inc', 'Prestations', '💼'], ['inc', 'Cadeau', '🎁'], ['inc', 'Autre revenu', '💰']
];
var EMOJIS = ['🍽️', '🚗', '🏠', '💡', '📱', '💊', '📚', '🧰', '🤲', '🎉', '👕', '☀️', '💻', '💼', '🎁', '💰', '🛒', '✈️', '🐖', '🏷️'];

function defaults() {
  var p = {};
  PRAYERS.forEach(function (x) { p[x[0]] = x[2]; });
  return { tasks: [], projects: [], settings: { notif: false, name: 'Aboubakar', prayers: p }, notified: {}, money: defaultMoney() };
}
function load() {
  var d = defaults();
  try {
    var s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.tasks) {
      d.tasks = s.tasks || [];
      d.projects = s.projects || [];
      d.notified = s.notified || {};
      d.money = normMoney(s.money);
      if (s.settings) {
        d.settings.notif = !!s.settings.notif;
        if (s.settings.name != null) d.settings.name = s.settings.name;
        d.settings.prayers = Object.assign(d.settings.prayers, s.settings.prayers || {});
      }
    }
  } catch (e) {}
  return d;
}
var S = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); return true; }
  catch (e) { toast('Stockage plein : fais une sauvegarde dans Réglages'); return false; }
}

/* ---------- Outils ---------- */
var $ = function (s) { return document.querySelector(s); };
var pad = function (n) { return String(n).padStart(2, '0'); };
var ymd = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
var today = function () { return ymd(new Date()); };
var parse = function (s) { var a = s.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); };
var addDays = function (s, n) { var d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
var fr = function (s) {
  var t = parse(s).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  return t.charAt(0).toUpperCase() + t.slice(1);
};
var frShort = function (s) { return parse(s).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }); };
var uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
var esc = function (s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
};
function toast(m) {
  var t = $('#toast');
  t.textContent = m; t.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(function () { t.classList.remove('show'); }, 2800);
}
function occurs(t, d) {
  if (t.repeat === 'daily') return d >= t.date;
  if (t.repeat === 'weekly') return d >= t.date && parse(d).getDay() === parse(t.date).getDay();
  return t.date === d;
}
var byTime = function (a, b) {
  return (a.time || '99:99').localeCompare(b.time || '99:99') || a.title.localeCompare(b.title);
};
function prog(p) {
  var ts = S.tasks.filter(function (t) { return t.projectId === p.id && t.repeat === 'none'; });
  var k = ts.filter(function (t) { return t.done[t.date]; }).length;
  return { n: ts.length, k: k, pct: ts.length ? Math.round(100 * k / ts.length) : 0 };
}

/* ---------- État de l'interface ---------- */
var tab = 'today', curProj = null, viewDate = today();

/* ---------- Vues ---------- */
function row(t, d, late) {
  var done = !!t.done[d];
  var p = t.projectId && S.projects.filter(function (x) { return x.id === t.projectId; })[0];
  return '<div class="task ' + (done ? 'done' : '') + '">' +
    '<button class="chk" data-act="toggle" data-id="' + t.id + '" data-d="' + d + '" aria-label="Terminer">' + (done ? '✓' : '') + '</button>' +
    '<div class="tbody" data-act="edit" data-id="' + t.id + '">' +
    '<div class="ttitle">' + (t.prayerKey ? '🕌 ' : '') + esc(t.title) + '</div>' +
    '<div class="tmeta">' +
    (t.time ? '<span class="time">' + t.time + '</span>' : '') +
    (late ? '<span class="late">En retard · ' + frShort(t.date) + '</span>' : '') +
    (t.repeat === 'daily' ? '<span>chaque jour</span>' : t.repeat === 'weekly' ? '<span>chaque semaine</span>' : '') +
    (p ? '<span class="tag">' + esc(p.name) + '</span>' : '') +
    '</div></div></div>';
}

function vProjToday(p, d) {
  var ts = S.tasks.filter(function (t) { return t.projectId === p.id; });
  var tod = ts.filter(function (t) { return occurs(t, d); }).sort(byTime);
  var late = ts.filter(function (t) { return t.repeat === 'none' && t.date < d && !t.done[t.date]; });
  var nxt = ts.filter(function (t) { return t.repeat === 'none' && t.date > d && !t.done[t.date]; })
    .sort(function (a, b) { return a.date.localeCompare(b.date); })[0];
  var pr = prog(p), body;
  if (tod.length || late.length) {
    body = late.map(function (t) { return row(t, t.date, true); }).join('') +
           tod.map(function (t) { return row(t, d); }).join('');
  } else {
    body = '<div class="warn">Aucune tâche prévue aujourd\u2019hui pour ce projet.' +
      (nxt ? ' Prochaine : ' + esc(nxt.title) + ' (' + frShort(nxt.date) + ').' : ' Planifie ta prochaine action maintenant.') + '</div>';
  }
  return '<div class="card proj"><div class="phead" data-act="openproj" data-id="' + p.id + '"><b>' + esc(p.name) +
    '</b><span class="mut">' + pr.k + '/' + pr.n + '</span></div><div class="bar"><i style="width:' + pr.pct + '%"></i></div>' +
    body + '<button class="link" data-act="newtask" data-p="' + p.id + '">+ tâche pour ce projet</button></div>';
}

function greet() { var h = new Date().getHours(); return h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir'; }
function doneCount(d) { return S.tasks.filter(function (t) { return occurs(t, d) && t.done[d]; }).length; }
function streak() {
  var d = today(), n = 0;
  if (!doneCount(d)) d = addDays(d, -1);
  while (n < 400 && doneCount(d) > 0) { n++; d = addDays(d, -1); }
  return n;
}
function weekData() {
  var out = [], t = today();
  for (var i = 6; i >= 0; i--) { var d = addDays(t, -i); out.push({ d: d, n: doneCount(d) }); }
  return out;
}
function until(time, hm) {
  var m = minutes(time) - minutes(hm);
  return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + pad(m % 60) : '');
}
function coverOf(p) { return (p.photos && p.photos[p.cover || 0]) || ''; }
function hue(s) { var n = 0; for (var i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) % 360; return n; }
function phStyle(name) {
  var h = hue(name);
  return 'background:linear-gradient(135deg,hsl(' + h + ',60%,45%),hsl(' + ((h + 40) % 360) + ',65%,33%))';
}
var prayersOpen = false;

function vPrayers(d) {
  var ps = S.tasks.filter(function (t) { return t.prayerKey && occurs(t, d); }).sort(byTime);
  if (!ps.length) {
    return '<div class="card"><b>🕌 Prières</b><p class="mut small">Ajoute tes 5 prières pour les suivre ici chaque jour.</p>' +
      '<button class="btn" data-act="prayeron">Ajouter les 5 prières</button></div>';
  }
  var now = new Date(), hm = pad(now.getHours()) + ':' + pad(now.getMinutes());
  var dn = ps.filter(function (t) { return t.done[d]; }).length;
  var nx = ps.filter(function (t) { return !t.done[d] && t.time >= hm; })[0];
  var sub = nx ? 'Prochaine : ' + esc(nx.title) + ' à ' + nx.time + ' (dans ' + until(nx.time, hm) + ')'
    : dn === ps.length ? 'Les ' + ps.length + ' prières du jour sont faites.' : 'Il reste des prières non cochées.';
  return '<div class="card prayer-card"><div class="phead" data-act="togglepray"><div><b>🕌 Prières · ' + dn + '/' + ps.length + '</b>' +
    '<div class="mut small">' + sub + '</div></div><span class="chev">' + (prayersOpen ? '▴' : '▾') + '</span></div>' +
    '<div class="dots">' + ps.map(function (t) { return '<i class="dot' + (t.done[d] ? ' on' : '') + '"></i>'; }).join('') + '</div>' +
    (prayersOpen ? ps.map(function (t) { return row(t, d); }).join('') : '<div class="mut small tap" data-act="togglepray">Touche pour voir les prières</div>') + '</div>';
}

function projCard(p) {
  var pr = prog(p), c = coverOf(p), d = today();
  var nT = S.tasks.filter(function (t) { return t.projectId === p.id && occurs(t, d); }).length;
  return '<div class="pc" data-act="openproj" data-id="' + p.id + '">' +
    (c ? '<img src="' + esc(c) + '" alt="">' : '<div class="ph" style="' + phStyle(p.name) + '">' + esc(p.name.charAt(0).toUpperCase()) + '</div>') +
    '<div class="pb"><b>' + esc(p.name) + '</b><div class="bar"><i style="width:' + pr.pct + '%"></i></div>' +
    '<span class="mut small">' + pr.pct + '% · ' + nT + ' tâche' + (nT > 1 ? 's' : '') + ' aujourd’hui</span></div></div>';
}

function vToday() {
  var d = today(), now = new Date(), hm = pad(now.getHours()) + ':' + pad(now.getMinutes());
  var all = S.tasks.filter(function (t) { return occurs(t, d); });
  var done = all.filter(function (t) { return t.done[d]; }).length;
  var pct = all.length ? Math.round(100 * done / all.length) : 0;
  var act = S.projects.filter(function (p) { return !p.done; });
  var wk = weekData();
  var wkTotal = wk.reduce(function (s, x) { return s + x.n; }, 0);
  var mx = Math.max.apply(null, wk.map(function (x) { return x.n; }).concat([1]));

  var h = '<section class="hero2"><div class="hl"><div class="hi">' + greet() + (S.settings.name ? ', ' + esc(S.settings.name) : '') + '</div>' +
    '<div class="hd">' + fr(d) + '</div><div class="hs">' + done + ' sur ' + all.length + ' tâches faites aujourd’hui</div></div>' +
    '<div class="ring ring-w" style="--p:' + pct + '"><span>' + pct + '%</span></div>' +
    '<div class="hstats"><div><b>' + streak() + '</b><span>jours de suite</span></div>' +
    '<div><b>' + act.length + '</b><span>projets en cours</span></div>' +
    '<div><b>' + wkTotal + '</b><span>faites en 7 jours</span></div></div></section>';

  h += vPrayers(d);

  var pend = all.filter(function (t) { return !t.prayerKey && !t.done[d]; }).sort(byTime);
  var nxt = pend.filter(function (t) { return t.time && t.time >= hm; })[0] || pend.filter(function (t) { return !t.time; })[0] || pend[0];
  if (nxt) {
    h += '<div class="card next"><div class="mut small">À faire maintenant</div><div class="phead"><div><b>' + esc(nxt.title) + '</b>' +
      (nxt.time ? '<div class="mut small">' + nxt.time + '</div>' : '') + '</div>' +
      '<button class="btn orange sm" data-act="toggle" data-id="' + nxt.id + '" data-d="' + d + '">Fait ✓</button></div></div>';
  } else if (all.length && done === all.length) {
    h += '<div class="card next ok"><b>Journée accomplie ✓</b><div class="mut small">Toutes tes tâches du jour sont faites.</div></div>';
  }

  h += '<div class="card"><div class="phead"><b>Cette semaine</b><span class="mut small">' + wkTotal + ' tâches faites</span></div><div class="wk">' +
    wk.map(function (x) {
      var l = parse(x.d).toLocaleDateString('fr-FR', { weekday: 'narrow' }).toUpperCase();
      return '<div class="wc"><div class="wbar"><i style="height:' + Math.round(100 * x.n / mx) + '%"></i></div><span class="' + (x.d === d ? 'now' : '') + '">' + l + '</span><em>' + x.n + '</em></div>';
    }).join('') + '</div></div>';

  h += '<button class="btn orange" data-act="suggest">💡 Suggérer une tâche</button>';

  var free = S.tasks.filter(function (t) { return !t.projectId && !t.prayerKey; });
  var list = free.filter(function (t) { return occurs(t, d); }).sort(byTime);
  var over = free.filter(function (t) { return t.repeat === 'none' && t.date < d && !t.done[t.date]; })
    .sort(function (a, b) { return a.date.localeCompare(b.date); });
  if (over.length) h += '<h3>En retard</h3><div class="card">' + over.map(function (t) { return row(t, t.date, true); }).join('') + '</div>';
  h += '<h3>Ma journée</h3>';
  h += list.length
    ? '<div class="card">' + list.map(function (t) { return row(t, d); }).join('') + '</div>'
    : '<div class="card empty">Rien de prévu. Appuie sur + pour ajouter une tâche.</div>';

  h += '<h3>Mes projets</h3>';
  if (!act.length) {
    h += '<div class="card empty">Aucun projet. Crée-en un dans l’onglet Projets : Nizam te montrera quoi faire chaque jour.</div>';
  } else {
    h += '<div class="car">' + act.map(projCard).join('') + '</div>';
    h += '<h3>Projets : à faire aujourd’hui</h3>' + act.map(function (p) { return vProjToday(p, d); }).join('');
  }
  return h;
}

function vTasks() {
  var list = S.tasks.filter(function (t) { return occurs(t, viewDate); }).sort(byTime);
  var isToday = viewDate === today();
  return '<div class="nav"><button data-act="navd" data-n="-1">‹</button><div class="d">' + fr(viewDate) +
    (isToday ? '<div class="mut small">Aujourd\u2019hui</div>' : '<div><button class="link" data-act="gotoday">Revenir à aujourd\u2019hui</button></div>') +
    '</div><button data-act="navd" data-n="1">›</button></div>' +
    (list.length
      ? '<div class="card">' + list.map(function (t) { return row(t, viewDate); }).join('') + '</div>'
      : '<div class="card empty">Aucune tâche ce jour-là.</div>');
}

function vProjects() {
  var act = S.projects.filter(function (p) { return !p.done; });
  var fin = S.projects.filter(function (p) { return p.done; });
  var card = function (p) {
    var pr = prog(p), c = coverOf(p);
    return '<div class="card proj prow" data-act="openproj" data-id="' + p.id + '">' +
      (c ? '<img class="pth" src="' + esc(c) + '" alt="">' : '<div class="pth" style="' + phStyle(p.name) + '">' + esc(p.name.charAt(0).toUpperCase()) + '</div>') +
      '<div class="pbody"><div class="phead"><b>' + esc(p.name) + '</b><span class="mut">' + pr.pct + '%</span></div>' +
      '<div class="bar"><i style="width:' + pr.pct + '%"></i></div>' +
      '<div class="mut small">' + (p.goal ? esc(p.goal) : 'Pas encore d’objectif précis') +
      (p.deadline ? ' · échéance ' + frShort(p.deadline) : '') + '</div></div></div>';
  };
  var h = '<button class="btn" data-act="newproj">+ Nouveau projet</button>' +
    '<button class="btn orange" data-act="aiplan">✨ Plan sur mesure avec Claude</button><h3>En cours</h3>';
  h += act.length ? act.map(card).join('') : '<div class="card empty">Aucun projet pour l’instant.</div>';
  if (fin.length) h += '<h3>Terminés</h3>' + fin.map(card).join('');
  return h;
}

function vProject(id) {
  var p = S.projects.filter(function (x) { return x.id === id; })[0];
  if (!p) { curProj = null; return vProjects(); }
  var pr = prog(p);
  var ts = S.tasks.filter(function (t) { return t.projectId === id; });
  var rw = function (t) { return row(t, t.repeat === 'none' ? t.date : today()); };
  var c = coverOf(p);
  var h = '<button class="link" data-act="backproj">‹ Projets</button>' +
    (c ? '<img class="banner" src="' + esc(c) + '" alt="">' : '') +
    '<section class="card"><h2>' + esc(p.name) + '</h2>' +
    (p.goal ? '<p>' + esc(p.goal) + '</p>' : '') +
    (p.deadline ? '<p class="mut">Échéance : ' + fr(p.deadline) + '</p>' : '') +
    '<div class="bar"><i style="width:' + pr.pct + '%"></i></div>' +
    '<div class="mut small">' + pr.k + ' sur ' + pr.n + ' tâches terminées</div>' +
    '<button class="link" data-act="editproj" data-id="' + id + '">Modifier le projet</button></section>';
  var ph = p.photos || [];
  h += '<div class="card"><div class="phead"><b>Photos</b><span class="mut small">' + ph.length + '/12</span></div>' +
    (ph.length
      ? '<div class="pgrid">' + ph.map(function (s, i) {
          return '<img src="' + esc(s) + '" alt="" data-act="viewphoto" data-id="' + id + '" data-i="' + i + '">';
        }).join('') + '</div>'
      : '<div class="mut small">Ajoute des photos pour illustrer ton projet : inspiration, avancement, résultat.</div>') +
    (ph.length < 12 ? '<label class="btn ghost" style="text-align:center">+ Ajouter des photos<input type="file" accept="image/*" multiple data-photo="' + id + '" style="display:none"></label>' : '') +
    '</div>';
  if (!p.steps.length) {
    h += '<div class="card tip"><b>Pas encore de plan ?</b><p class="mut">Pars d’un plan simple en 5 étapes. Tu pourras le changer ensuite.</p>' +
      '<button class="btn orange" data-act="plan" data-id="' + id + '">Utiliser un plan de départ</button></div>';
  }
  p.steps.forEach(function (s, i) {
    var st = ts.filter(function (t) { return t.stepId === s.id; }).sort(function (a, b) { return (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')); });
    h += '<div class="card"><div class="phead"><b>' + (i + 1) + '. ' + esc(s.title) + '</b>' +
      '<button class="x" data-act="delstep" data-id="' + id + '" data-s="' + s.id + '" aria-label="Supprimer l’étape">×</button></div>' +
      (st.length ? st.map(rw).join('') : '<div class="mut small">Aucune tâche pour cette étape.</div>') +
      '<button class="link" data-act="newtask" data-p="' + id + '" data-s="' + s.id + '">+ tâche</button>' +
      '<button class="link" data-act="stepsug" data-id="' + id + '" data-s="' + s.id + '">💡 Suggérer</button></div>';
  });
  var freeTs = ts.filter(function (t) { return !t.stepId || !p.steps.some(function (s) { return s.id === t.stepId; }); });
  if (freeTs.length) h += '<div class="card"><b>Autres tâches</b>' + freeTs.map(rw).join('') + '</div>';
  h += '<button class="btn ghost" data-act="addstep" data-id="' + id + '">+ Ajouter une étape</button>' +
    '<div class="row2"><button class="btn ghost" data-act="doneproj" data-id="' + id + '">' + (p.done ? 'Rouvrir' : 'Marquer terminé') + '</button>' +
    '<button class="btn danger" data-act="delproj" data-id="' + id + '">Supprimer</button></div>';
  return h;
}

function vSettings() {
  var sup = 'Notification' in window;
  var perm = sup ? Notification.permission : 'non supporté';
  var state = !sup ? 'Ton navigateur ne gère pas les notifications.' :
    perm === 'granted' && S.settings.notif ? 'Rappels activés (appli ouverte ou en arrière-plan).' :
    perm === 'denied' ? 'Bloquées : autorise-les dans les réglages de Chrome pour ce site.' : 'Pas encore activés.';
  var h = '<div class="card"><b>Démo</b><p class="mut small">Remplis l’appli avec des exemples (projets, photos, prières, statistiques) pour tout essayer. ' +
    'Tes vraies données sont gardées à part et reviennent quand tu quittes la démo.</p>' +
    (isDemo() ? '<button class="btn danger" data-act="quitdemo">Quitter la démo</button>' : '<button class="btn orange" data-act="startdemo">Voir la démo</button>') + '</div>';
  h += '<div class="card"><b>Ton prénom</b><input type="text" data-name="1" value="' + esc(S.settings.name || '') + '" placeholder="Ex : Aboubakar"></div>';
  h += '<div class="card"><b>Rappels</b><p class="mut small">' + state + '</p>' +
    '<p class="small mut">Une appli web ne peut pas garantir un rappel quand elle est fermée. Pour les moments importants, ajoute-les aussi à l’agenda du téléphone.</p>' +
    '<button class="btn" data-act="notifon">Activer les rappels</button>' +
    '<button class="btn ghost" data-act="notiftest">Tester un rappel</button></div>';
  h += '<div class="card"><b>Les 5 prières</b><p class="mut small">Règle les heures selon ton lieu. Elles se mettent à jour dans tes tâches.</p>';
  PRAYERS.forEach(function (x) {
    h += '<div class="prayer"><span>🕌 ' + x[1] + '</span><input type="time" data-prayer="' + x[0] + '" value="' + S.settings.prayers[x[0]] + '"></div>';
  });
  h += '<button class="btn" data-act="prayeron">Ajouter les prières à mes tâches</button>' +
    '<button class="btn ghost" data-act="prayerics">Ajouter à l’agenda du téléphone</button></div>';
  h += '<div class="card"><b>Sauvegarde</b><p class="mut small">Tes données restent sur ce téléphone. Fais une sauvegarde de temps en temps.</p>' +
    '<button class="btn ghost" data-act="export">Exporter mes données</button>' +
    '<label class="btn ghost" style="text-align:center">Importer une sauvegarde<input type="file" id="imp" accept="application/json" style="display:none"></label></div>';
  h += '<div class="card"><b>Importer un plan</b><p class="mut small">Ajoute un projet et ses tâches depuis un fichier de plan, sans rien supprimer de tes données actuelles.</p>' +
    '<label class="btn orange" style="text-align:center">Importer un plan (ajouter)<input type="file" id="impplan" accept="application/json" style="display:none"></label></div>';
  h += '<div class="card mut small">Nizam : tâches, projets, prières, rappels et photos. À venir : concentration, lecture, oral, culture et formation.<br>Version installée : ' + APP_VERSION + '</div>';
  return h;
}

var TITLES = { today: null, tasks: 'Mes tâches', projects: 'Mes projets', settings: 'Réglages' };
function render() {
  if (moneyMode) { renderMoney(); return; }
  document.body.classList.remove('money');
  setMoneyBtn(false);
  var v = $('#view');
  if (tab === 'today') v.innerHTML = vToday();
  else if (tab === 'tasks') v.innerHTML = vTasks();
  else if (tab === 'projects') v.innerHTML = curProj ? vProject(curProj) : vProjects();
  else v.innerHTML = vSettings();
  if (isDemo()) v.innerHTML = demoBar() + v.innerHTML;
  document.querySelectorAll('.tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === tab); });
  $('#fab').style.display = tab === 'settings' ? 'none' : 'flex';
  $('#sub').textContent = tab === 'today' ? fr(today()) : TITLES[tab];
}

/* ---------- Fenêtre modale ---------- */
function openSheet(html) { $('#sheet').innerHTML = html; $('#modal').classList.add('show'); }
function closeSheet() { $('#modal').classList.remove('show'); $('#sheet').innerHTML = ''; }

function stepOptions(pid, sel) {
  var p = S.projects.filter(function (x) { return x.id === pid; })[0];
  var o = '<option value="">Aucune</option>';
  if (p) p.steps.forEach(function (s) { o += '<option value="' + s.id + '"' + (s.id === sel ? ' selected' : '') + '>' + esc(s.title) + '</option>'; });
  return o;
}

function openTask(t, pre) {
  var isNew = !t;
  var x = t || { title: (pre && pre.title) || '', date: tab === 'tasks' ? viewDate : today(), time: '', repeat: 'none',
    projectId: (pre && pre.p) || '', stepId: (pre && pre.s) || '' };
  var prs = S.projects.filter(function (p) { return !p.done || p.id === x.projectId; });
  var popt = '<option value="">Aucun</option>' + prs.map(function (p) {
    return '<option value="' + p.id + '"' + (p.id === x.projectId ? ' selected' : '') + '>' + esc(p.name) + '</option>';
  }).join('');
  openSheet('<h2>' + (isNew ? 'Nouvelle tâche' : 'Modifier la tâche') + '</h2>' +
    '<form id="tform" data-id="' + (x.id || '') + '">' +
    '<label>Titre<input name="title" required value="' + esc(x.title) + '" placeholder="Ex : Lire 20 minutes"></label>' +
    '<div class="two"><label>Date<input type="date" name="date" required value="' + x.date + '"></label>' +
    '<label>Heure (facultatif)<input type="time" name="time" value="' + (x.time || '') + '"></label></div>' +
    '<label>Répétition<select name="repeat">' +
    '<option value="none"' + (x.repeat === 'none' ? ' selected' : '') + '>Une seule fois</option>' +
    '<option value="daily"' + (x.repeat === 'daily' ? ' selected' : '') + '>Chaque jour</option>' +
    '<option value="weekly"' + (x.repeat === 'weekly' ? ' selected' : '') + '>Chaque semaine</option></select></label>' +
    '<label>Projet<select name="projectId">' + popt + '</select></label>' +
    '<label>Étape du projet<select name="stepId">' + stepOptions(x.projectId, x.stepId) + '</select></label>' +
    '<button class="btn" type="submit">Enregistrer</button>' +
    (x.id ? '<button class="btn ghost" type="button" data-act="taskics" data-id="' + x.id + '">Ajouter à l\u2019agenda du téléphone</button>' +
            '<button class="btn danger" type="button" data-act="deltask" data-id="' + x.id + '">Supprimer</button>' : '') +
    '</form>');
}

function openProject(p) {
  var x = p || { name: '', goal: '', deadline: '' };
  openSheet('<h2>' + (p ? 'Modifier le projet' : 'Nouveau projet') + '</h2>' +
    '<form id="pform" data-id="' + (p ? p.id : '') + '">' +
    '<label>Nom du projet<input name="name" required value="' + esc(x.name) + '" placeholder="Ex : Mon livre, Ma chaîne YouTube"></label>' +
    '<label>Résultat final voulu<textarea name="goal" rows="3" placeholder="Que veux-tu avoir à la fin ?">' + esc(x.goal) + '</textarea></label>' +
    '<label>Échéance (facultatif)<input type="date" name="deadline" value="' + (x.deadline || '') + '"></label>' +
    '<button class="btn" type="submit">Enregistrer</button></form>');
}

/* ---------- Démo ---------- */
function isDemo() { try { return localStorage.getItem('nizam.demo') === '1'; } catch (e) { return false; } }
function demoBar() {
  return '<div class="demo-bar"><span>Mode démo : tes vraies données sont gardées à part.</span><button data-act="quitdemo">Quitter la démo</button></div>';
}
function svgPhoto(a, b, kind, label) {
  var shapes = {
    sun: '<circle cx="610" cy="130" r="70" fill="#FFD27A"/><polygon points="120,360 330,300 400,380 190,440" fill="#12356B" opacity=".85"/><polygon points="420,300 630,250 700,320 490,380" fill="#12356B" opacity=".85"/>',
    book: '<rect x="140" y="110" width="220" height="280" rx="14" fill="#fff" opacity=".92"/><rect x="380" y="110" width="220" height="280" rx="14" fill="#fff" opacity=".78"/><rect x="170" y="160" width="160" height="14" fill="' + a + '"/><rect x="170" y="195" width="130" height="14" fill="' + a + '"/>',
    mic: '<rect x="330" y="80" width="140" height="230" rx="70" fill="#fff" opacity=".92"/><rect x="392" y="320" width="16" height="70" fill="#fff"/><rect x="330" y="385" width="140" height="16" rx="8" fill="#fff"/>',
    video: '<rect x="150" y="90" width="500" height="290" rx="26" fill="#fff" opacity=".92"/><polygon points="360,170 360,300 470,235" fill="' + a + '"/>'
  };
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient></defs>' +
    '<rect width="800" height="500" fill="url(#g)"/>' + shapes[kind] +
    '<text x="40" y="465" font-size="40" font-family="sans-serif" font-weight="700" fill="#fff">' + label + '</text></svg>';
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
function buildDemo() {
  var T = today(), D = function (n) { return addDays(T, n); };
  var now = new Date(), hm = pad(now.getHours()) + ':' + pad(now.getMinutes());
  var d = defaults();
  d.settings.name = S.settings.name;
  d.settings.prayers = Object.assign({}, S.settings.prayers);
  var mk = function (title, day, time, repeat, o) {
    var t = Object.assign({ id: uid(), title: title, date: day, time: time || '', repeat: repeat || 'none', projectId: '', stepId: '', done: {} }, o || {});
    d.tasks.push(t); return t;
  };
  var fill = function (t, from, to, skip) {
    for (var i = from; i <= to; i++) { if (!skip || !skip(i)) t.done[D(i)] = 1; }
  };
  // Les 5 prières, avec un historique de 14 jours
  PRAYERS.forEach(function (x, k) {
    var t = mk(x[1], D(-13), d.settings.prayers[x[0]], 'daily', { prayerKey: x[0] });
    fill(t, -13, -1, function (i) { return (i + k * 3) % 9 === 0; });
    if (t.time <= hm) t.done[T] = 1;
  });
  // Habitudes du quotidien
  var h1 = mk('Adhkar du matin', D(-13), '06:00', 'daily'); fill(h1, -13, 0);
  var h2 = mk('Parler 1 minute sur un sujet au hasard', D(-13), '07:30', 'daily'); fill(h2, -13, 0, function (i) { return i === -2; });
  var h3 = mk('Lire 20 minutes', D(-13), '21:00', 'daily'); fill(h3, -13, -1, function (i) { return i === -5; });
  var w1 = mk('Faire le point de la semaine', D(-7), '18:00', 'weekly'); w1.done[D(-7)] = 1;
  mk('Appeler le fournisseur de panneaux', D(0), '10:00');
  mk('Relancer 3 clients qui attendent un devis', D(-1), '');

  var step = function (title) { return { id: uid(), title: title }; };
  var pt = function (p, si, title, day, time, isDone) {
    var t = mk(title, D(day), time, 'none', { projectId: p.id, stepId: p.steps[si].id });
    if (isDone) t.done[t.date] = 1;
    return t;
  };

  var p1 = { id: uid(), name: 'Livre : l’art de parler en public', goal: 'Écrire et publier mon premier guide d’art oratoire', deadline: D(30), done: false, cover: 0,
    steps: PLAN.map(function (s) { return step(s); }),
    photos: [svgPhoto('#1B4F9C', '#12356B', 'book', 'Mon livre'), svgPhoto('#F28C28', '#D9741A', 'mic', 'Art oratoire'), svgPhoto('#2E9E6B', '#1B4F9C', 'book', 'Chapitres')] };
  pt(p1, 0, 'Écrire en une phrase le résultat final', -6, '', 1);
  pt(p1, 0, 'Fixer une date limite réaliste', -5, '', 1);
  pt(p1, 1, 'Noter toutes les actions (10 minutes)', -3, '', 1);
  pt(p1, 1, 'Regrouper les actions en grandes parties', -1, '', 1);
  pt(p1, 1, 'Choisir les 3 premiers chapitres', 0, '09:00', 0);
  pt(p1, 2, 'Écrire le chapitre 1', 1, '08:00', 0);
  pt(p1, 2, 'Écrire le chapitre 2', 3, '08:00', 0);
  pt(p1, 3, 'Faire relire par un ami', 10, '', 0);

  var p2 = { id: uid(), name: 'Chaîne vidéo Albidaya', goal: 'Publier 12 vidéos de français pour arabophones', deadline: D(45), done: false, cover: 0,
    steps: ['Préparer les scripts', 'Tourner les vidéos', 'Monter et publier'].map(function (s) { return step(s); }),
    photos: [svgPhoto('#F28C28', '#C0392B', 'video', 'Albidaya'), svgPhoto('#1B4F9C', '#8E44AD', 'video', 'Vidéo 1')] };
  pt(p2, 0, 'Écrire 3 scripts', -2, '', 1);
  pt(p2, 1, 'Tourner la vidéo 1', 0, '16:30', 0);
  pt(p2, 2, 'Monter la vidéo 1', 1, '', 0);
  pt(p2, 2, 'Publier sur TikTok', 2, '18:00', 0);

  var p3 = { id: uid(), name: 'Installation solaire chez un client', goal: 'Livrer une installation propre, dans les délais', deadline: D(14), done: false, cover: 0,
    steps: ['Visite technique', 'Devis', 'Installation'].map(function (s) { return step(s); }),
    photos: [svgPhoto('#F28C28', '#1B4F9C', 'sun', 'Barkey Light'), svgPhoto('#1B4F9C', '#12356B', 'sun', 'Panneaux'), svgPhoto('#2E9E6B', '#12356B', 'sun', 'Chantier')] };
  pt(p3, 0, 'Mesurer la consommation du client', -4, '', 1);
  pt(p3, 1, 'Envoyer le devis', 1, '11:00', 0);
  pt(p3, 2, 'Commander les panneaux', 3, '', 0);
  pt(p3, 2, 'Installer le kit', 6, '07:30', 0);

  d.projects.push(p1, p2, p3);
  d.money = demoMoney();
  return d;
}
function startDemo() {
  try {
    if (!isDemo()) localStorage.setItem('nizam.real', localStorage.getItem(KEY) || '');
    localStorage.setItem('nizam.demo', '1');
  } catch (e) { toast('Impossible de lancer la démo'); return; }
  S = buildDemo();
  save();
  tab = 'today'; curProj = null; prayersOpen = false;
  render(); window.scrollTo(0, 0);
  toast('Démo chargée. Teste tout, puis quitte la démo dans Réglages.');
}
function quitDemo() {
  try {
    var real = localStorage.getItem('nizam.real');
    if (real) localStorage.setItem(KEY, real); else localStorage.removeItem(KEY);
    localStorage.removeItem('nizam.real');
    localStorage.removeItem('nizam.demo');
  } catch (e) {}
  S = load();
  tab = 'today'; curProj = null; closeSheet();
  render(); window.scrollTo(0, 0);
  toast('Démo quittée : tes données sont revenues.');
}

/* ---------- Photos de projet ---------- */
function shrink(file, cb) {
  var fr = new FileReader();
  fr.onerror = function () { cb(null); };
  fr.onload = function () {
    var im = new Image();
    im.onerror = function () { cb(null); };
    im.onload = function () {
      var r = Math.min(1, 720 / Math.max(im.width, im.height));
      var c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(im.width * r));
      c.height = Math.max(1, Math.round(im.height * r));
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      cb(c.toDataURL('image/jpeg', 0.68));
    };
    im.src = fr.result;
  };
  fr.readAsDataURL(file);
}
function addPhotos(pid, files) {
  var p = find(S.projects, pid);
  if (!p) return;
  p.photos = p.photos || [];
  var list = Array.prototype.slice.call(files, 0, Math.max(0, 12 - p.photos.length));
  if (!list.length) { toast('Maximum 12 photos par projet'); return; }
  var left = list.length, added = 0;
  list.forEach(function (f) {
    shrink(f, function (url) {
      if (url) {
        p.photos.push(url);
        if (save()) added++; else p.photos.pop();
      }
      if (--left === 0) {
        render();
        toast(added ? added + (added > 1 ? ' photos ajoutées' : ' photo ajoutée') : 'Impossible d’ajouter la photo');
      }
    });
  });
}
function openPhoto(pid, i) {
  var p = find(S.projects, pid);
  if (!p || !p.photos || !p.photos[i]) return;
  openSheet('<img class="bigimg" src="' + esc(p.photos[i]) + '" alt="">' +
    ((p.cover || 0) === i
      ? '<p class="mut small" style="text-align:center">Photo de couverture du projet</p>'
      : '<button class="btn orange" data-act="setcover" data-id="' + pid + '" data-i="' + i + '">Définir comme couverture</button>') +
    '<button class="btn danger" data-act="delphoto" data-id="' + pid + '" data-i="' + i + '">Supprimer la photo</button>' +
    '<button class="btn ghost" data-act="closemodal">Fermer</button>');
}

/* ---------- Suggestions ---------- */
function sample(arr, n) {
  var a = arr.slice(), o = [];
  while (a.length && o.length < n) o.push(a.splice(Math.floor(Math.random() * a.length), 1)[0]);
  return o;
}
function sugList(title) {
  return '<h2>' + title + '</h2>';
}
function sugItems() {
  return curSug.map(function (t, i) {
    return '<div class="sug" data-act="sugpick" data-i="' + i + '"><span>' + esc(t) + '</span><b>+</b></div>';
  }).join('');
}
function openSuggest(dom) {
  sugCtx = null; sugDom = dom;
  var pool = [];
  DOMAINS.forEach(function (x) { if (dom === 'all' || dom === x[0]) x[2].forEach(function (t) { pool.push(t); }); });
  curSug = sample(pool, 5);
  var chips = '<button class="chip' + (dom === 'all' ? ' on' : '') + '" data-act="sugdom" data-dom="all">Tout</button>' +
    DOMAINS.map(function (x) {
      return '<button class="chip' + (dom === x[0] ? ' on' : '') + '" data-act="sugdom" data-dom="' + x[0] + '">' + x[1] + '</button>';
    }).join('');
  openSheet(sugList('Suggestions') + '<p class="mut small">Touche une idée pour la transformer en tâche, avec la date et l’heure de ton choix.</p>' +
    '<div class="chips">' + chips + '</div>' + sugItems() +
    '<button class="btn ghost" data-act="sugmore">Autres idées</button>');
}
function openStepSuggest(pid, sid) {
  var p = find(S.projects, pid);
  var i = p.steps.map(function (s) { return s.id; }).indexOf(sid);
  var step = p.steps[i];
  var k = PLAN.indexOf(step.title);
  curSug = (k >= 0 ? STEP_SUG[k] : GENERIC_STEP).slice();
  sugCtx = { p: pid, s: sid };
  openSheet(sugList('Idées pour cette étape') + '<p class="mut small">' + esc(step.title) + '</p>' + sugItems());
}

/* ---------- Prières ---------- */
function addPrayers() {
  PRAYERS.forEach(function (x) {
    if (!S.tasks.some(function (t) { return t.prayerKey === x[0]; })) {
      S.tasks.push({ id: uid(), title: x[1], date: today(), time: S.settings.prayers[x[0]], repeat: 'daily',
        projectId: '', stepId: '', done: {}, prayerKey: x[0] });
    }
  });
  save();
}

/* ---------- Agenda du téléphone (.ics) ---------- */
function makeIcs(tasks) {
  var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nizam//FR', 'CALSCALE:GREGORIAN'];
  var n = new Date();
  var stamp = n.getUTCFullYear() + pad(n.getUTCMonth() + 1) + pad(n.getUTCDate()) + 'T' +
    pad(n.getUTCHours()) + pad(n.getUTCMinutes()) + pad(n.getUTCSeconds()) + 'Z';
  tasks.forEach(function (t) {
    var a = t.time.split(':').map(Number);
    var tot = Math.min(a[0] * 60 + a[1] + 15, 1439);
    var day = t.date.replace(/-/g, '');
    L.push('BEGIN:VEVENT', 'UID:' + t.id + '@nizam', 'DTSTAMP:' + stamp,
      'DTSTART:' + day + 'T' + pad(a[0]) + pad(a[1]) + '00',
      'DTEND:' + day + 'T' + pad(Math.floor(tot / 60)) + pad(tot % 60) + '00',
      'SUMMARY:' + t.title.replace(/([,;\\])/g, '\\$1'));
    if (t.repeat === 'daily') L.push('RRULE:FREQ=DAILY');
    if (t.repeat === 'weekly') L.push('RRULE:FREQ=WEEKLY');
    L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + t.title.replace(/([,;\\])/g, '\\$1'), 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
  });
  L.push('END:VCALENDAR');
  return L.join('\r\n');
}
function download(name, text, type) {
  var a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: type }));
  a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}

/* ---------- Rappels ---------- */
function notify(title, body, tag) {
  try {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    var opts = { body: body, tag: tag, icon: 'icon-192.png', badge: 'icon-192.png', vibrate: [200, 100, 200] };
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistration().then(function (reg) {
        if (reg) reg.showNotification(title, opts); else new Notification(title, opts);
      });
    } else { new Notification(title, opts); }
  } catch (e) {}
}
var minutes = function (hm) { var a = hm.split(':').map(Number); return a[0] * 60 + a[1]; };
function tick() {
  if (isDemo()) return;
  if (!S.settings.notif || !('Notification' in window) || Notification.permission !== 'granted') return;
  var now = new Date(), d = ymd(now), hm = pad(now.getHours()) + ':' + pad(now.getMinutes());
  var changed = false;
  S.tasks.forEach(function (t) {
    if (!t.time || !occurs(t, d) || t.done[d]) return;
    var diff = minutes(hm) - minutes(t.time);
    if (diff >= 0 && diff <= 10) {
      var k = t.id + '|' + d + '|' + t.time;
      if (!S.notified[k]) {
        S.notified[k] = 1; changed = true;
        notify(t.prayerKey ? 'Heure de la prière : ' + t.title : t.title, 'Prévu à ' + t.time, k);
      }
    }
  });
  var limit = addDays(d, -2);
  Object.keys(S.notified).forEach(function (k) { if (k.split('|')[1] < limit) { delete S.notified[k]; changed = true; } });
  if (changed) save();
}

/* ---------- Actions ---------- */
function find(arr, id) { return arr.filter(function (x) { return x.id === id; })[0]; }

document.addEventListener('click', function (e) {
  var el = e.target.closest('[data-act]');
  if (!el) return;
  var a = el.dataset.act, id = el.dataset.id;
  if (a === 'tab') { tab = el.dataset.tab; if (tab !== 'projects') curProj = null; if (tab === 'tasks') viewDate = today(); render(); window.scrollTo(0, 0); }
  else if (a === 'fab') {
    if (moneyMode) { openTx(); return; }
    if (tab === 'projects' && !curProj) openProject();
    else openTask(null, tab === 'projects' && curProj ? { p: curProj } : null);
  }
  else if (a === 'closemodal') closeSheet();
  else if (a === 'toggle') {
    var t = find(S.tasks, id), d = el.dataset.d;
    if (t.done[d]) delete t.done[d]; else t.done[d] = 1;
    save(); render();
  }
  else if (a === 'edit') openTask(find(S.tasks, id));
  else if (a === 'newtask') openTask(null, { p: el.dataset.p, s: el.dataset.s });
  else if (a.indexOf('m_') === 0) { moneyClick(a, el); }
  else if (a === 'togglepray') { prayersOpen = !prayersOpen; render(); }
  else if (a === 'startdemo') {
    if (confirm('Charger les données de démonstration ? Tes vraies données sont gardées à part.')) startDemo();
  }
  else if (a === 'quitdemo') quitDemo();
  else if (a === 'viewphoto') openPhoto(id, Number(el.dataset.i));
  else if (a === 'setcover') {
    var pc = find(S.projects, id); pc.cover = Number(el.dataset.i); save(); closeSheet(); render();
  }
  else if (a === 'delphoto') {
    if (confirm('Supprimer cette photo ?')) {
      var pd = find(S.projects, id), k = Number(el.dataset.i);
      pd.photos.splice(k, 1);
      var cv = pd.cover || 0;
      if (cv === k || cv > pd.photos.length - 1) pd.cover = 0; else if (k < cv) pd.cover = cv - 1;
      save(); closeSheet(); render();
    }
  }
  else if (a === 'suggest') openSuggest('all');
  else if (a === 'sugdom') openSuggest(el.dataset.dom);
  else if (a === 'sugmore') openSuggest(sugDom);
  else if (a === 'stepsug') openStepSuggest(id, el.dataset.s);
  else if (a === 'sugpick') {
    var title = curSug[Number(el.dataset.i)];
    openTask(null, sugCtx ? { p: sugCtx.p, s: sugCtx.s, title: title } : { title: title });
  }
  else if (a === 'deltask') {
    if (confirm('Supprimer cette tâche ?')) { S.tasks = S.tasks.filter(function (x) { return x.id !== id; }); save(); closeSheet(); render(); }
  }
  else if (a === 'taskics') {
    var tt = find(S.tasks, id);
    if (!tt.time) { toast('Ajoute d\u2019abord une heure à la tâche'); return; }
    download('nizam-tache.ics', makeIcs([tt]), 'text/calendar');
    toast('Ouvre le fichier pour l\u2019ajouter à ton agenda');
  }
  else if (a === 'navd') { viewDate = addDays(viewDate, Number(el.dataset.n)); render(); }
  else if (a === 'gotoday') { viewDate = today(); render(); }
  else if (a === 'aiplan') openAiPlan();
  else if (a === 'aibackform') openAiPlan(aiLast);
  else if (a === 'aicopy') aiCopy();
  else if (a === 'aiadd') aiAdd();
  else if (a === 'newproj') openProject();
  else if (a === 'editproj') openProject(find(S.projects, id));
  else if (a === 'openproj') { tab = 'projects'; curProj = id; render(); window.scrollTo(0, 0); }
  else if (a === 'backproj') { curProj = null; render(); }
  else if (a === 'plan') {
    var p = find(S.projects, id);
    p.steps = PLAN.map(function (s) { return { id: uid(), title: s }; });
    save(); render(); toast('Plan de départ ajouté. Ajoute maintenant une tâche à la 1re étape.');
  }
  else if (a === 'addstep') {
    var title = prompt('Nom de l\u2019étape ?');
    if (title && title.trim()) { find(S.projects, id).steps.push({ id: uid(), title: title.trim() }); save(); render(); }
  }
  else if (a === 'delstep') {
    if (confirm('Supprimer cette étape ? Ses tâches restent dans le projet.')) {
      var pp = find(S.projects, id);
      pp.steps = pp.steps.filter(function (s) { return s.id !== el.dataset.s; });
      save(); render();
    }
  }
  else if (a === 'doneproj') { var q = find(S.projects, id); q.done = !q.done; save(); if (q.done) curProj = null; render(); }
  else if (a === 'delproj') {
    if (confirm('Supprimer ce projet et toutes ses tâches ?')) {
      S.projects = S.projects.filter(function (x) { return x.id !== id; });
      S.tasks = S.tasks.filter(function (x) { return x.projectId !== id; });
      curProj = null; save(); render();
    }
  }
  else if (a === 'notifon') {
    if (!('Notification' in window)) { toast('Notifications non supportées ici'); return; }
    Notification.requestPermission().then(function (r) {
      S.settings.notif = r === 'granted'; save(); render();
      toast(r === 'granted' ? 'Rappels activés' : 'Autorisation refusée');
    });
  }
  else if (a === 'notiftest') {
    if (!('Notification' in window) || Notification.permission !== 'granted') { toast('Active d\u2019abord les rappels'); return; }
    notify('Nizam', 'Ceci est un rappel de test.', 'test-' + Date.now());
  }
  else if (a === 'prayeron') { addPrayers(); render(); toast('Les 5 prières sont dans tes tâches du jour'); }
  else if (a === 'prayerics') {
    addPrayers();
    download('nizam-prieres.ics', makeIcs(S.tasks.filter(function (t) { return t.prayerKey; })), 'text/calendar');
    toast('Ouvre le fichier pour ajouter les prières à ton agenda');
  }
  else if (a === 'export') {
    if (isDemo()) { toast('Quitte la démo avant d\u2019exporter'); return; }
    download('nizam-sauvegarde-' + today() + '.json', JSON.stringify(S), 'application/json');
  }
});

document.addEventListener('submit', function (e) {
  e.preventDefault();
  var f = e.target, v = function (n) { return f.elements[n] ? f.elements[n].value : ''; };
  if (f.id === 'tform') {
    var title = v('title').trim();
    if (!title) return;
    var data = { title: title, date: v('date'), time: v('time'), repeat: v('repeat'), projectId: v('projectId'), stepId: v('stepId') };
    if (!data.projectId) data.stepId = '';
    if (f.dataset.id) {
      var t = find(S.tasks, f.dataset.id);
      Object.assign(t, data);
      if (t.prayerKey && t.time) S.settings.prayers[t.prayerKey] = t.time;
    } else {
      S.tasks.push(Object.assign({ id: uid(), done: {} }, data));
    }
    save(); closeSheet(); render(); toast('Tâche enregistrée');
  } else if (f.id === 'aform') {
    aiBuild(f);
  } else if (f.id === 'pform') {
    var name = v('name').trim();
    if (!name) return;
    if (f.dataset.id) {
      var p = find(S.projects, f.dataset.id);
      p.name = name; p.goal = v('goal').trim(); p.deadline = v('deadline');
      save(); closeSheet(); render();
    } else {
      var np = { id: uid(), name: name, goal: v('goal').trim(), deadline: v('deadline'), steps: [], done: false };
      S.projects.push(np); save(); closeSheet();
      tab = 'projects'; curProj = np.id; render(); toast('Projet créé. Commence par un plan de départ.');
    }
  }
});

document.addEventListener('change', function (e) {
  var el = e.target;
  if (el.name === 'projectId' && el.form && el.form.id === 'tform') {
    el.form.elements.stepId.innerHTML = stepOptions(el.value, '');
  } else if (el.dataset && el.dataset.name) {
    S.settings.name = el.value.trim(); save(); toast('Prénom enregistré');
  } else if (el.dataset && el.dataset.photo) {
    if (el.files && el.files.length) addPhotos(el.dataset.photo, el.files);
    el.value = '';
  } else if (el.dataset && el.dataset.prayer) {
    var k = el.dataset.prayer;
    if (!el.value) return;
    S.settings.prayers[k] = el.value;
    S.tasks.forEach(function (t) { if (t.prayerKey === k) t.time = el.value; });
    save(); toast('Heure enregistrée');
  } else if (el.id === 'imp' && el.files[0]) {
    if (isDemo()) { toast('Quitte la démo avant d\u2019importer'); el.value = ''; return; }
    var r = new FileReader();
    r.onload = function () {
      try {
        var d = JSON.parse(r.result);
        if (!d || !d.tasks || !d.projects) throw 0;
        if (!confirm('Remplacer tes données actuelles par cette sauvegarde ?')) return;
        localStorage.setItem(KEY, JSON.stringify(d)); S = load(); render(); toast('Sauvegarde importée');
      } catch (x) { toast('Fichier non valide'); }
    };
    r.readAsText(el.files[0]);
  } else if (el.id === 'impplan' && el.files[0]) {
    if (isDemo()) { toast('Quitte la démo avant d\u2019importer'); el.value = ''; return; }
    var rp = new FileReader();
    rp.onload = function () { importPlan(rp.result); };
    rp.readAsText(el.files[0]);
    el.value = '';
  }
});

/* ---------- Importer un plan (ajoute, ne remplace rien) ---------- */
function importPlan(text, invalidMsg) {
  var d;
  try { d = JSON.parse(text); } catch (x) { toast(invalidMsg || 'Fichier non valide'); return false; }
  var projs = d && Array.isArray(d.projects) ? d.projects : [];
  var tasks = d && Array.isArray(d.tasks) ? d.tasks : [];
  if (!projs.length && !tasks.length) { toast('Ce fichier ne contient aucun plan'); return false; }
  var isDate = function (v) { return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v); };
  var txt = function (v) { return typeof v === 'string' ? v : ''; };
  var pmap = {}, smap = {}, newProjects = [], newTasks = [], skipped = 0;
  var names = S.projects.map(function (p) { return (p.name || '').trim().toLowerCase(); });
  projs.forEach(function (p) {
    if (!p || !txt(p.name).trim()) return;
    if (names.indexOf(p.name.trim().toLowerCase()) !== -1) { skipped++; pmap[p.id] = null; return; }
    var np = { id: uid(), name: p.name.trim(), goal: txt(p.goal), deadline: isDate(p.deadline) ? p.deadline : '', steps: [], done: false, cover: 0,
      photos: Array.isArray(p.photos) ? p.photos.filter(function (u) { return typeof u === 'string' && u.indexOf('data:image/') === 0; }).slice(0, 12) : [] };
    (Array.isArray(p.steps) ? p.steps : []).forEach(function (st) {
      if (!st || !txt(st.title).trim()) return;
      var ns = { id: uid(), title: st.title.trim() };
      smap[st.id] = ns.id; np.steps.push(ns);
    });
    pmap[p.id] = np.id; newProjects.push(np);
  });
  tasks.forEach(function (t) {
    if (!t || !txt(t.title).trim() || !isDate(t.date) || t.prayerKey) return;
    var pid = '';
    if (t.projectId) {
      if (pmap[t.projectId] === null) return;
      pid = pmap[t.projectId] || '';
    }
    newTasks.push({ id: uid(), title: t.title.trim(), date: t.date, time: /^\d{2}:\d{2}$/.test(t.time || '') ? t.time : '',
      repeat: ['daily', 'weekly'].indexOf(t.repeat) !== -1 ? t.repeat : 'none',
      projectId: pid, stepId: pid ? (smap[t.stepId] || '') : '', done: {} });
  });
  if (!newProjects.length && !newTasks.length) { toast(skipped ? 'Ce projet existe déjà : rien à ajouter' : 'Rien à importer'); return false; }
  var msg = 'Ajouter ' + newProjects.length + ' projet(s) et ' + newTasks.length + ' tâche(s) à tes données ? Rien ne sera supprimé.';
  if (skipped) msg += '\n(' + skipped + ' projet(s) déjà présent(s) ignoré(s).)';
  if (!confirm(msg)) return false;
  newProjects.forEach(function (p) { S.projects.push(p); });
  newTasks.forEach(function (t) { S.tasks.push(t); });
  if (save()) { render(); toast(newProjects.length + ' projet(s) et ' + newTasks.length + ' tâche(s) ajoutés'); return true; }
  return false;
}

/* ---------- Plan sur mesure avec Claude ---------- */
var aiLast = null;
function openAiPlan(x) {
  x = x || { name: '', goal: '', target: '', start: today(), end: '', time: '1 heure', days: 'tous les jours', state: '', means: '' };
  var opt = function (list, sel) {
    return list.map(function (o) { return '<option' + (o === sel ? ' selected' : '') + '>' + o + '</option>'; }).join('');
  };
  openSheet('<h2>Plan sur mesure avec Claude</h2>' +
    '<p class="mut small"><b>Étape 1 sur 3</b> : décris ton projet. Nizam prépare ensuite une demande à envoyer à Claude.</p>' +
    '<form id="aform">' +
    '<label>Nom du projet<input name="name" required value="' + esc(x.name) + '" placeholder="Ex : Vendre ma formation"></label>' +
    '<label>Résultat final voulu<textarea name="goal" rows="2" required placeholder="Que veux-tu avoir à la fin ?">' + esc(x.goal) + '</textarea></label>' +
    '<label>Chiffre cible (facultatif)<input name="target" value="' + esc(x.target) + '" placeholder="Ex : 100 acheteurs, 12 vidéos, 5 kg"></label>' +
    '<div class="two"><label>Date de départ<input type="date" name="start" required value="' + x.start + '"></label>' +
    '<label>Date limite<input type="date" name="end" required value="' + x.end + '"></label></div>' +
    '<div class="two"><label>Temps par jour<select name="time">' + opt(['15 minutes', '30 minutes', '1 heure', '2 heures', '3 heures', '4 heures ou plus'], x.time) + '</select></label>' +
    '<label>Jours de travail<select name="days">' + opt(['tous les jours', 'du lundi au samedi', 'du lundi au vendredi', 'le week-end seulement'], x.days) + '</select></label></div>' +
    '<label>Ce qui est déjà fait (facultatif)<textarea name="state" rows="2" placeholder="Ex : 11 ventes déjà, leçons 1 à 3 enregistrées">' + esc(x.state) + '</textarea></label>' +
    '<label>Moyens et contraintes (facultatif)<textarea name="means" rows="2" placeholder="Ex : TikTok et WhatsApp, pas de budget, coupure de courant le soir">' + esc(x.means) + '</textarea></label>' +
    '<button class="btn" type="submit">Préparer la demande pour Claude</button></form>');
}
function aiBuild(f) {
  var g = function (n) { return (f.elements[n] ? f.elements[n].value : '').trim(); };
  var x = { name: g('name'), goal: g('goal'), target: g('target'), start: g('start'), end: g('end'), time: g('time'), days: g('days'), state: g('state'), means: g('means') };
  if (!x.name || !x.goal || !x.start || !x.end) { toast('Remplis les champs obligatoires'); return; }
  if (x.end <= x.start) { toast('La date limite doit être après la date de départ'); return; }
  aiLast = x;
  var wd = parse(x.start).toLocaleDateString('fr-FR', { weekday: 'long' });
  var p = 'Tu es mon coach de planification. Crée un plan de projet pour mon application to-do Nizam.\n\n' +
    'MON PROJET\n' +
    '- Nom : ' + x.name + '\n' +
    '- Résultat final voulu : ' + x.goal + '\n' +
    (x.target ? '- Chiffre cible : ' + x.target + '\n' : '') +
    '- Date de départ : ' + x.start + ' (' + wd + ')\n' +
    '- Date limite : ' + x.end + '\n' +
    '- Temps disponible par jour : ' + x.time + '\n' +
    '- Jours de travail : ' + x.days + '\n' +
    (x.state ? '- Déjà fait : ' + x.state + '\n' : '') +
    (x.means ? '- Moyens et contraintes : ' + x.means + '\n' : '') +
    '\nCE QUE TU DOIS FAIRE\n' +
    '1. Découpe le projet en 4 à 6 étapes, dans l\u2019ordre logique.\n' +
    '2. Crée 30 à 70 tâches courtes et concrètes, qui commencent par un verbe, réparties sur les dates entre le départ et la date limite.\n' +
    '3. Respecte le temps disponible par jour (' + x.time + ') et les jours de travail (' + x.days + ').\n' +
    '4. Pour les habitudes (prospecter, publier, s\u2019entraîner), crée UNE seule tâche répétée avec repeat "daily" ou "weekly", au lieu de la copier chaque jour.\n' +
    '5. Ajoute des points de contrôle vers 25 %, 50 %, 75 % et 100 % du temps, avec le résultat attendu à chaque fois.\n' +
    '6. Aucune tâche avant la date de départ ni après la date limite. Ne répète pas ce qui est déjà fait.\n' +
    '7. Si une information manque, fais une hypothèse raisonnable.\n\n' +
    'FORMAT DE LA RÉPONSE\n' +
    'Réponds UNIQUEMENT avec ce JSON, dans un seul bloc de code, sans texte avant ni après :\n' +
    '{"projects":[{"id":"p1","name":"' + x.name.replace(/"/g, '\\"') + '","goal":"résultat final en une phrase","deadline":"' + x.end + '","steps":[{"id":"s1","title":"Étape 1"},{"id":"s2","title":"Étape 2"}]}],' +
    '"tasks":[{"title":"Tâche courte","date":"AAAA-MM-JJ","time":"","repeat":"none","projectId":"p1","stepId":"s1"}]}\n' +
    'Règles : dates au format AAAA-MM-JJ ; "time" vide ou "HH:MM" ; "repeat" vaut "none", "daily" ou "weekly" ; chaque tâche a un "stepId" qui existe dans "steps".';
  openSheet('<h2>Plan sur mesure avec Claude</h2>' +
    '<p class="mut small"><b>Étape 2 sur 3</b> : copie la demande, puis envoie-la à Claude.</p>' +
    '<textarea id="aiprompt" rows="7" readonly>' + esc(p) + '</textarea>' +
    '<button class="btn" data-act="aicopy">Copier la demande</button>' +
    '<a class="btn ghost" href="https://claude.ai/new" target="_blank" rel="noopener" style="text-align:center;text-decoration:none">Ouvrir Claude</a>' +
    '<p class="mut small" style="margin-top:16px"><b>Étape 3 sur 3</b> : reviens ici et colle la réponse de Claude.</p>' +
    '<textarea id="aireply" rows="6" placeholder="Colle ici toute la réponse de Claude"></textarea>' +
    '<button class="btn orange" data-act="aiadd">Ajouter le plan à mes projets</button>' +
    '<button class="btn ghost" data-act="aibackform">Modifier ma description</button>');
}
function aiCopy() {
  var ta = $('#aiprompt');
  if (!ta) return;
  var ok = function () { toast('Demande copiée. Colle-la dans Claude'); };
  var fallback = function () {
    try { ta.focus(); ta.select(); ta.setSelectionRange(0, ta.value.length); if (document.execCommand('copy')) ok(); else toast('Sélectionne le texte et copie-le à la main'); }
    catch (e) { toast('Sélectionne le texte et copie-le à la main'); }
  };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(ok, fallback);
  else fallback();
}
function aiAdd() {
  var ta = $('#aireply');
  var txt = ta ? ta.value : '';
  var a = txt.indexOf('{'), b = txt.lastIndexOf('}');
  if (a === -1 || b <= a) { toast('Colle d\u2019abord la réponse de Claude'); return; }
  if (importPlan(txt.slice(a, b + 1), 'Réponse incomplète : copie tout le texte de Claude')) {
    closeSheet(); tab = 'projects'; curProj = null; render();
  }
}

/* ---------- Argent ---------- */
var moneyMode = false, mTab = 'home', mMonth = today().slice(0, 7), mFilter = 'all', mAccF = '';

function defaultMoney() {
  return {
    accounts: [],
    cats: DEF_CATS.map(function (c, i) { return { id: 'dc' + i, type: c[0], name: c[1], emoji: c[2], budget: 0 }; }),
    tx: [],
    hide: false
  };
}
function normMoney(m) {
  var d = defaultMoney();
  if (!m) return d;
  return { accounts: m.accounts || [], cats: m.cats || d.cats, tx: m.tx || [], hide: !!m.hide };
}
function fmtN(n) { return S.money.hide ? '••••' : Math.round(Math.abs(n)).toLocaleString('fr-FR') + ' FCFA'; }
function fmt(n) { return (Math.round(n) < 0 && !S.money.hide ? '−' : '') + fmtN(n); }
function fmtS(n) {
  var r = Math.round(n);
  return S.money.hide ? '••••' : (r > 0 ? '+' : r < 0 ? '−' : '') + fmtN(n);
}
function accType(t) { return ACC_TYPES.filter(function (x) { return x[0] === t; })[0] || ACC_TYPES[4]; }
function mCat(id) { return find(S.money.cats, id); }
function mAcc(id) { return find(S.money.accounts, id); }
function accBal(a) {
  var b = Number(a.open) || 0;
  S.money.tx.forEach(function (t) {
    var n = Number(t.amount) || 0;
    if (t.type === 'inc' && t.accId === a.id) b += n;
    else if (t.type === 'exp' && t.accId === a.id) b -= n;
    else if (t.type === 'tr') { if (t.accId === a.id) b -= n; if (t.toId === a.id) b += n; }
  });
  return b;
}
function mTotal() { return S.money.accounts.reduce(function (s, a) { return s + accBal(a); }, 0); }
function monthSum(key) {
  var r = { inc: 0, exp: 0 };
  S.money.tx.forEach(function (t) {
    if ((t.type === 'inc' || t.type === 'exp') && t.date.slice(0, 7) === key) r[t.type] += Number(t.amount) || 0;
  });
  return r;
}
function monthShift(key, n) {
  var a = key.split('-').map(Number), d = new Date(a[0], a[1] - 1 + n, 1);
  return d.getFullYear() + '-' + pad(d.getMonth() + 1);
}
function monthLabel(key) {
  var a = key.split('-').map(Number);
  var s = new Date(a[0], a[1] - 1, 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function shortMonth(key) {
  var a = key.split('-').map(Number);
  return new Date(a[0], a[1] - 1, 1).toLocaleDateString('fr-FR', { month: 'short' });
}
function dayLabel(d) {
  var s = parse(d).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function sortedTx(list) {
  return list.slice().sort(function (a, b) { return b.date.localeCompare(a.date) || (b.ts || 0) - (a.ts || 0); });
}
function monthNav() {
  return '<div class="nav"><button data-act="m_month" data-n="-1">‹</button><div class="d">' + monthLabel(mMonth) +
    '</div><button data-act="m_month" data-n="1">›</button></div>';
}
function txRow(t) {
  var c = mCat(t.catId), a = mAcc(t.accId), b = t.toId ? mAcc(t.toId) : null;
  var emoji, title, cls, amt, sub;
  if (t.type === 'tr') {
    emoji = '🔁'; title = (a ? esc(a.name) : '?') + ' → ' + (b ? esc(b.name) : '?'); cls = 'mt'; amt = fmtN(t.amount);
    sub = t.note ? esc(t.note) : 'Transfert';
  } else {
    emoji = c ? c.emoji : (t.type === 'inc' ? '💰' : '🧾');
    title = c ? esc(c.name) : 'Sans catégorie';
    cls = t.type === 'inc' ? 'mp' : 'mn';
    amt = (t.type === 'inc' ? '+' : '−') + fmtN(t.amount);
    sub = [t.note ? esc(t.note) : '', a ? esc(a.name) : ''].filter(Boolean).join(' · ');
  }
  return '<div class="mrow" data-act="m_edittx" data-id="' + t.id + '"><span class="me">' + emoji + '</span><div class="mb"><b>' + title +
    '</b><div class="mut small">' + sub + '</div></div><b class="' + cls + '">' + amt + '</b></div>';
}

/* --- Vues --- */
function mChart() {
  var data = [];
  for (var i = 5; i >= 0; i--) { var k = monthShift(mMonth, -i), s = monthSum(k); data.push({ k: k, i: s.inc, e: s.exp }); }
  var mx = Math.max.apply(null, data.map(function (x) { return Math.max(x.i, x.e); }).concat([1]));
  return '<div class="card"><div class="phead"><b>6 derniers mois</b><span class="mut small"><i class="lg li"></i> revenus <i class="lg le"></i> dépenses</span></div><div class="m6">' +
    data.map(function (x) {
      return '<div class="m6c"><div class="m6b"><i class="li" style="height:' + Math.round(100 * x.i / mx) + '%"></i><i class="le" style="height:' + Math.round(100 * x.e / mx) + '%"></i></div><span>' + shortMonth(x.k) + '</span></div>';
    }).join('') + '</div></div>';
}

function mHome() {
  var M = S.money, sum = monthSum(mMonth), net = sum.inc - sum.exp;
  var h = '<section class="mhero"><button class="eye" data-act="m_hide">' + (M.hide ? '🙈 Afficher' : '👁 Masquer') + '</button>' +
    '<div class="mlab">Total de mon argent</div><div class="mbig">' + fmt(mTotal()) + '</div><div class="mlab">' +
    M.accounts.length + ' compte' + (M.accounts.length > 1 ? 's' : '') + '</div></section>';
  if (!M.accounts.length) {
    return h + '<div class="card tip"><b>Commence par un compte</b><p class="mut">Crée un compte (espèces, Mobile Money, banque…) avec son solde d’aujourd’hui. Ensuite, note chaque dépense et chaque revenu avec le bouton +.</p>' +
      '<button class="btn orange" data-act="m_newacc">+ Créer mon premier compte</button></div>';
  }
  h += monthNav() + '<div class="msum"><div><span>Revenus</span><b class="mp">' + fmt(sum.inc) + '</b></div>' +
    '<div><span>Dépenses</span><b class="mn">' + fmt(sum.exp) + '</b></div>' +
    '<div><span>Solde du mois</span><b class="' + (net < 0 ? 'mn' : 'mp') + '">' + fmtS(net) + '</b></div></div>';

  h += '<div class="card"><div class="phead"><b>Mes comptes</b><button class="link" data-act="m_tab" data-mtab="acc">Gérer</button></div>' +
    M.accounts.map(function (a) {
      var b = accBal(a), ty = accType(a.type);
      return '<div class="mrow" data-act="m_editacc" data-id="' + a.id + '"><span class="me">' + ty[2] + '</span><div class="mb"><b>' + esc(a.name) +
        '</b><div class="mut small">' + ty[1] + '</div></div><b class="' + (b < 0 ? 'mn' : '') + '">' + fmt(b) + '</b></div>';
    }).join('') + '</div>';

  var by = {};
  M.tx.forEach(function (t) {
    if (t.type === 'exp' && t.date.slice(0, 7) === mMonth) { var k = t.catId || '_'; by[k] = (by[k] || 0) + (Number(t.amount) || 0); }
  });
  var rows = Object.keys(by).map(function (k) { return { c: mCat(k), n: by[k] }; }).sort(function (a, b) { return b.n - a.n; });
  h += '<div class="card"><b>Dépenses par catégorie</b>';
  if (!rows.length) h += '<div class="mut small" style="margin-top:6px">Aucune dépense ce mois-ci.</div>';
  rows.forEach(function (r) {
    var pct = sum.exp ? Math.round(100 * r.n / sum.exp) : 0, bud = r.c && r.c.budget > 0 ? r.c.budget : 0;
    var over = bud && r.n > bud, w = bud ? Math.min(100, Math.round(100 * r.n / bud)) : pct;
    h += '<div class="cb"><div class="phead"><span>' + (r.c ? r.c.emoji + ' ' + esc(r.c.name) : '🧾 Sans catégorie') + '</span><b>' + fmt(r.n) + '</b></div>' +
      '<div class="bar' + (over ? ' over' : '') + '"><i style="width:' + w + '%"></i></div><div class="mut small">' +
      (bud ? (over ? 'Budget dépassé : ' : 'Budget : ') + fmtN(bud) + ' · ' + Math.round(100 * r.n / bud) + '%' : pct + '% des dépenses') + '</div></div>';
  });
  h += '</div>' + mChart();

  var last = sortedTx(M.tx).slice(0, 5);
  h += '<div class="card"><div class="phead"><b>Derniers mouvements</b><button class="link" data-act="m_tab" data-mtab="tx">Tout voir</button></div>' +
    (last.length ? last.map(txRow).join('') : '<div class="mut small">Aucun mouvement. Appuie sur + pour en ajouter.</div>') + '</div>';
  return h;
}

function mTx() {
  var M = S.money;
  var chip = function (f, l) { return '<button class="chip' + (mFilter === f ? ' on' : '') + '" data-act="m_filter" data-f="' + f + '">' + l + '</button>'; };
  var h = monthNav() + '<div class="chips">' + chip('all', 'Tout') + chip('exp', 'Dépenses') + chip('inc', 'Revenus') + chip('tr', 'Transferts') + '</div>';
  if (M.accounts.length > 1) {
    h += '<select data-maccf="1" style="margin-bottom:10px"><option value="">Tous les comptes</option>' +
      M.accounts.map(function (a) { return '<option value="' + a.id + '"' + (a.id === mAccF ? ' selected' : '') + '>' + esc(a.name) + '</option>'; }).join('') + '</select>';
  }
  var list = sortedTx(M.tx).filter(function (t) {
    if (t.date.slice(0, 7) !== mMonth) return false;
    if (mFilter !== 'all' && t.type !== mFilter) return false;
    if (mAccF && t.accId !== mAccF && t.toId !== mAccF) return false;
    return true;
  });
  if (!list.length) {
    h += '<div class="card empty">Aucun mouvement ce mois-ci.</div>';
  } else {
    var day = '', open = false;
    list.forEach(function (t) {
      if (t.date !== day) { if (open) h += '</div>'; day = t.date; open = true; h += '<h3>' + dayLabel(day) + '</h3><div class="card">'; }
      h += txRow(t);
    });
    if (open) h += '</div>';
  }
  h += '<div class="row2"><button class="btn ghost" data-act="m_csv" data-all="0">Exporter ce mois (CSV)</button>' +
    '<button class="btn ghost" data-act="m_csv" data-all="1">Tout exporter (CSV)</button></div>';
  return h;
}

function mAccounts() {
  var M = S.money;
  var h = '<button class="btn" data-act="m_newacc">+ Nouveau compte</button>';
  if (M.accounts.length > 1) h += '<button class="btn orange" data-act="m_transfer">🔁 Faire un transfert</button>';
  h += '<h3>Mes comptes</h3>';
  if (!M.accounts.length) return h + '<div class="card empty">Aucun compte. Crée par exemple « Espèces », « Mobile Money » et « Banque ».</div>';
  h += '<div class="card">' + M.accounts.map(function (a) {
    var b = accBal(a), ty = accType(a.type);
    return '<div class="mrow" data-act="m_editacc" data-id="' + a.id + '"><span class="me">' + ty[2] + '</span><div class="mb"><b>' + esc(a.name) +
      '</b><div class="mut small">' + ty[1] + '</div></div><b class="' + (b < 0 ? 'mn' : '') + '">' + fmt(b) + '</b></div>';
  }).join('') + '</div><div class="card"><div class="phead"><b>Total</b><b>' + fmt(mTotal()) + '</b></div></div>';
  return h;
}

function mCats() {
  var M = S.money;
  var list = function (type) {
    var cs = M.cats.filter(function (c) { return c.type === type; });
    return '<div class="card">' + (cs.length ? cs.map(function (c) {
      return '<div class="mrow" data-act="m_editcat" data-id="' + c.id + '"><span class="me">' + esc(c.emoji) + '</span><div class="mb"><b>' + esc(c.name) + '</b>' +
        (type === 'exp' ? '<div class="mut small">' + (c.budget > 0 ? 'Budget : ' + fmtN(c.budget) + ' par mois' : 'Sans budget') + '</div>' : '') + '</div><span class="mut">›</span></div>';
    }).join('') : '<div class="mut small">Aucune catégorie.</div>') + '</div>';
  };
  return '<h3>Catégories de dépenses</h3>' + list('exp') + '<button class="btn ghost" data-act="m_newcat" data-t="exp">+ Catégorie de dépense</button>' +
    '<h3>Catégories de revenus</h3>' + list('inc') + '<button class="btn ghost" data-act="m_newcat" data-t="inc">+ Catégorie de revenu</button>' +
    '<p class="mut small" style="margin-top:14px">Astuce : fixe un budget mensuel sur une catégorie de dépense pour voir quand tu le dépasses.</p>';
}

/* --- Formulaires --- */
function openTx(x) {
  var M = S.money;
  if (!M.accounts.length) { toast('Crée d’abord un compte'); mTab = 'acc'; closeSheet(); render(); openAcc(); return; }
  x = x || {};
  var type = x.type || 'exp';
  if (type === 'tr' && M.accounts.length < 2) { toast('Il faut au moins 2 comptes pour un transfert'); type = 'exp'; }
  var accOpts = function (sel) {
    return M.accounts.map(function (a) { return '<option value="' + a.id + '"' + (a.id === sel ? ' selected' : '') + '>' + esc(a.name) + '</option>'; }).join('');
  };
  var accSel = x.accId && mAcc(x.accId) ? x.accId : M.accounts[0].id;
  var other = M.accounts.filter(function (a) { return a.id !== accSel; })[0];
  var toSel = x.toId && mAcc(x.toId) ? x.toId : (other ? other.id : '');
  var catOpts = M.cats.filter(function (c) { return c.type === type; }).map(function (c) {
    return '<option value="' + c.id + '"' + (c.id === x.catId ? ' selected' : '') + '>' + esc(c.emoji) + ' ' + esc(c.name) + '</option>';
  }).join('');
  var names = { exp: 'Dépense', inc: 'Revenu', tr: 'Transfert' };
  var seg = ['exp', 'inc', 'tr'].map(function (t) {
    return '<button type="button" class="' + t + (t === type ? ' on' : '') + '" data-act="m_xtype" data-t="' + t + '">' + names[t] + '</button>';
  }).join('');
  openSheet('<h2>' + (x.id ? 'Modifier le mouvement' : 'Nouveau mouvement') + '</h2><div class="seg">' + seg + '</div>' +
    '<form id="mxform" data-id="' + (x.id || '') + '" data-type="' + type + '">' +
    '<label>Montant (FCFA)<input name="amount" type="number" inputmode="decimal" min="1" step="any" required value="' + (x.amount || '') + '" placeholder="Ex : 5000"></label>' +
    (type === 'tr' ? '' : '<label>Catégorie<select name="catId">' + catOpts + '</select></label>') +
    '<label>' + (type === 'tr' ? 'Du compte' : 'Compte') + '<select name="accId">' + accOpts(accSel) + '</select></label>' +
    (type === 'tr' ? '<label>Vers le compte<select name="toId">' + accOpts(toSel) + '</select></label>' : '') +
    '<label>Date<input type="date" name="date" required value="' + (x.date || today()) + '"></label>' +
    '<label>Note (facultatif)<input name="note" value="' + esc(x.note || '') + '" placeholder="Ex : marché, loyer, devis payé"></label>' +
    (type === 'tr' && !x.id ? '<label>Frais du transfert (facultatif)<input name="fee" type="number" inputmode="decimal" min="0" step="any" placeholder="Ex : 500"></label>' : '') +
    '<button class="btn" type="submit">Enregistrer</button>' +
    (x.id ? '<button class="btn danger" type="button" data-act="m_deltx" data-id="' + x.id + '">Supprimer</button>' : '') + '</form>');
}

function openAcc(a) {
  var x = a || { name: '', type: 'cash', open: 0 };
  var opts = ACC_TYPES.map(function (t) { return '<option value="' + t[0] + '"' + (t[0] === x.type ? ' selected' : '') + '>' + t[2] + ' ' + t[1] + '</option>'; }).join('');
  openSheet('<h2>' + (a ? 'Modifier le compte' : 'Nouveau compte') + '</h2>' +
    (a ? '<p class="mut">Solde actuel : <b>' + fmt(accBal(a)) + '</b></p>' : '') +
    '<form id="maform" data-id="' + (a ? a.id : '') + '">' +
    '<label>Nom du compte<input name="name" required value="' + esc(x.name) + '" placeholder="Ex : Espèces, Airtel Money, Banque"></label>' +
    '<label>Type<select name="type">' + opts + '</select></label>' +
    '<label>Solde de départ (FCFA)<input name="open" type="number" inputmode="decimal" step="any" value="' + (x.open || 0) + '"></label>' +
    '<p class="mut small">C’est ce que tu avais sur ce compte avant d’ajouter tes mouvements. Pour un nouveau compte, mets ce que tu as aujourd’hui.</p>' +
    '<button class="btn" type="submit">Enregistrer</button>' +
    (a ? '<button class="btn danger" type="button" data-act="m_delacc" data-id="' + a.id + '">Supprimer le compte</button>' : '') + '</form>');
}

function openCat(c, t) {
  var type = c ? c.type : t, x = c || { name: '', emoji: '🏷️', budget: 0 };
  openSheet('<h2>' + (c ? 'Modifier la catégorie' : 'Nouvelle catégorie') + ' · ' + (type === 'exp' ? 'dépense' : 'revenu') + '</h2>' +
    '<form id="mcform" data-id="' + (c ? c.id : '') + '" data-t="' + type + '">' +
    '<label>Nom<input name="name" required value="' + esc(x.name) + '"></label>' +
    '<label>Icône<input name="emoji" maxlength="4" value="' + esc(x.emoji) + '"></label>' +
    '<div class="chips">' + EMOJIS.map(function (e) { return '<button type="button" class="chip" data-act="m_emo" data-e="' + e + '">' + e + '</button>'; }).join('') + '</div>' +
    (type === 'exp' ? '<label>Budget mensuel (facultatif)<input name="budget" type="number" inputmode="decimal" min="0" step="any" value="' + (x.budget || '') + '" placeholder="Ex : 50000"></label>' : '') +
    '<button class="btn" type="submit">Enregistrer</button>' +
    (c ? '<button class="btn danger" type="button" data-act="m_delcat" data-id="' + c.id + '">Supprimer</button>' : '') + '</form>');
}

/* --- Rendu et navigation --- */
function setMoneyBtn(on) {
  var b = $('#moneybtn');
  if (!b) return;
  b.setAttribute('data-act', on ? 'm_close' : 'm_open');
  b.textContent = on ? '‹ Nizam' : '💰 Argent';
}
function renderMoney() {
  document.body.classList.add('money');
  var h = mTab === 'tx' ? mTx() : mTab === 'acc' ? mAccounts() : mTab === 'cat' ? mCats() : mHome();
  $('#view').innerHTML = (isDemo() ? demoBar() : '') + h;
  document.querySelectorAll('#mtabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.mtab === mTab); });
  $('#fab').style.display = mTab === 'cat' ? 'none' : 'flex';
  $('#sub').textContent = 'Argent · ' + { home: 'Bilan', tx: 'Mouvements', acc: 'Comptes', cat: 'Catégories' }[mTab];
  setMoneyBtn(true);
}

function csvEsc(s) { return '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"'; }
function exportCsv(all) {
  if (isDemo()) { toast('Quitte la démo avant d’exporter'); return; }
  var rows = sortedTx(S.money.tx).filter(function (t) { return all || t.date.slice(0, 7) === mMonth; });
  var tn = { exp: 'Dépense', inc: 'Revenu', tr: 'Transfert' };
  var L = ['Date;Type;Catégorie;Compte;Vers le compte;Montant;Note'];
  rows.forEach(function (t) {
    var c = mCat(t.catId), a = mAcc(t.accId), b = mAcc(t.toId);
    L.push([t.date, tn[t.type], c ? c.name : '', a ? a.name : '', b ? b.name : '', t.amount, t.note].map(csvEsc).join(';'));
  });
  download('nizam-argent-' + (all ? 'tout' : mMonth) + '.csv', '﻿' + L.join('\r\n'), 'text/csv');
  toast(rows.length + ' ligne(s) exportée(s)');
}

function moneyClick(a, el) {
  var id = el.dataset.id, M = S.money;
  if (a === 'm_open') { moneyMode = true; mTab = 'home'; mMonth = today().slice(0, 7); mFilter = 'all'; mAccF = ''; render(); window.scrollTo(0, 0); }
  else if (a === 'm_close') { moneyMode = false; closeSheet(); render(); window.scrollTo(0, 0); }
  else if (a === 'm_tab') { mTab = el.dataset.mtab; render(); window.scrollTo(0, 0); }
  else if (a === 'm_month') { mMonth = monthShift(mMonth, Number(el.dataset.n)); render(); }
  else if (a === 'm_filter') { mFilter = el.dataset.f; render(); }
  else if (a === 'm_hide') { M.hide = !M.hide; save(); render(); }
  else if (a === 'm_newacc') openAcc();
  else if (a === 'm_editacc') openAcc(find(M.accounts, id));
  else if (a === 'm_delacc') {
    if (confirm('Supprimer ce compte et tous ses mouvements ?')) {
      M.accounts = M.accounts.filter(function (x) { return x.id !== id; });
      M.tx = M.tx.filter(function (t) { return t.accId !== id && t.toId !== id; });
      if (mAccF === id) mAccF = '';
      save(); closeSheet(); render();
    }
  }
  else if (a === 'm_transfer') openTx({ type: 'tr' });
  else if (a === 'm_edittx') { var t = find(M.tx, id); if (t) openTx(Object.assign({}, t)); }
  else if (a === 'm_xtype') {
    var f = document.getElementById('mxform');
    if (!f) return;
    openTx({ id: f.dataset.id || '', type: el.dataset.t, amount: f.elements.amount.value, date: f.elements.date.value,
      note: f.elements.note.value, accId: f.elements.accId ? f.elements.accId.value : '' });
  }
  else if (a === 'm_deltx') {
    if (confirm('Supprimer ce mouvement ?')) { M.tx = M.tx.filter(function (x) { return x.id !== id; }); save(); closeSheet(); render(); }
  }
  else if (a === 'm_newcat') openCat(null, el.dataset.t);
  else if (a === 'm_editcat') openCat(find(M.cats, id));
  else if (a === 'm_delcat') {
    if (confirm('Supprimer cette catégorie ? Les mouvements restent, sans catégorie.')) {
      M.cats = M.cats.filter(function (x) { return x.id !== id; }); save(); closeSheet(); render();
    }
  }
  else if (a === 'm_emo') { var i = document.querySelector('#mcform [name=emoji]'); if (i) i.value = el.dataset.e; }
  else if (a === 'm_csv') exportCsv(el.dataset.all === '1');
}

document.addEventListener('submit', function (e) {
  var f = e.target;
  if (!f.id || f.id.charAt(0) !== 'm' || f.id.slice(-4) !== 'form') return;
  var M = S.money, v = function (n) { return f.elements[n] ? f.elements[n].value : ''; };
  if (f.id === 'mxform') {
    var type = f.dataset.type, amount = Math.round(Number(v('amount')));
    if (!(amount > 0)) { toast('Entre un montant valide'); return; }
    var o = { type: type, amount: amount, date: v('date'), accId: v('accId'), toId: type === 'tr' ? v('toId') : '',
      catId: type === 'tr' ? '' : v('catId'), note: v('note').trim() };
    if (type === 'tr' && o.accId === o.toId) { toast('Choisis deux comptes différents'); return; }
    if (f.dataset.id) {
      var ex = find(M.tx, f.dataset.id);
      if (ex) Object.assign(ex, o);
    } else {
      o.id = uid(); o.ts = Date.now(); M.tx.push(o);
      var fee = Math.round(Number(v('fee')));
      if (type === 'tr' && fee > 0) {
        var fc = M.cats.filter(function (c) { return c.type === 'exp' && c.name === 'Frais'; })[0];
        M.tx.push({ id: uid(), type: 'exp', amount: fee, date: o.date, accId: o.accId, toId: '', catId: fc ? fc.id : '', note: 'Frais de transfert', ts: Date.now() + 1 });
      }
    }
    save(); closeSheet(); render(); toast('Enregistré');
  } else if (f.id === 'maform') {
    var name = v('name').trim();
    if (!name) return;
    var open = Math.round(Number(v('open')) || 0);
    if (f.dataset.id) { var ac = find(M.accounts, f.dataset.id); ac.name = name; ac.type = v('type'); ac.open = open; }
    else M.accounts.push({ id: uid(), name: name, type: v('type'), open: open });
    save(); closeSheet(); render(); toast('Compte enregistré');
  } else if (f.id === 'mcform') {
    var cn = v('name').trim();
    if (!cn) return;
    var em = v('emoji').trim() || '🏷️', bud = Math.max(0, Math.round(Number(v('budget')) || 0));
    if (f.dataset.id) { var ca = find(M.cats, f.dataset.id); ca.name = cn; ca.emoji = em; ca.budget = ca.type === 'exp' ? bud : 0; }
    else M.cats.push({ id: uid(), type: f.dataset.t, name: cn, emoji: em, budget: f.dataset.t === 'exp' ? bud : 0 });
    save(); closeSheet(); render(); toast('Catégorie enregistrée');
  }
});

document.addEventListener('change', function (e) {
  var el = e.target;
  if (el.dataset && el.dataset.maccf !== undefined) { mAccF = el.value; render(); }
});

/* --- Données de démonstration --- */
function demoMoney() {
  var M = defaultMoney();
  var A = function (name, type, open) { var a = { id: uid(), name: name, type: type, open: open }; M.accounts.push(a); return a; };
  var cash = A('Espèces', 'cash', 45000), mm = A('Airtel / Moov Money', 'mobile', 60000),
      bank = A('Compte bancaire', 'bank', 500000), sav = A('Épargne', 'save', 250000);
  var cat = function (name) { return M.cats.filter(function (c) { return c.name === name; })[0]; };
  [['Alimentation', 90000], ['Transport', 40000], ['Loisirs', 30000], ['Téléphone et data', 15000]].forEach(function (b) { cat(b[0]).budget = b[1]; });
  var seed = 7, ts = 0, todayStr = today();
  var rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  var now = new Date();
  for (var m = 5; m >= 0; m--) {
    var base = new Date(now.getFullYear(), now.getMonth() - m, 1);
    var put = function (day, type, amount, acc, c, note, to) {
      if (m === 0) day = Math.max(1, Math.ceil(day * now.getDate() / 28));
      var date = ymd(new Date(base.getFullYear(), base.getMonth(), day));
      if (date > todayStr) return;
      M.tx.push({ id: uid(), type: type, amount: Math.max(500, Math.round(amount / 500) * 500), date: date, accId: acc.id,
        toId: to ? to.id : '', catId: c ? cat(c).id : '', note: note || '', ts: ++ts });
    };
    put(5, 'inc', 400000 + rnd() * 300000, bank, 'Barkey Light', 'Installation solaire');
    put(18, 'inc', 150000 + rnd() * 100000, mm, 'Barkey Light', 'Devis payé');
    put(10, 'inc', 60000 + rnd() * 80000, mm, 'Ventes numériques', 'Ventes Chariow');
    put(1, 'exp', 100000, bank, 'Logement', 'Loyer');
    [3, 9, 15, 22, 27].forEach(function (d) { put(d, 'exp', 8000 + rnd() * 14000, cash, 'Alimentation', 'Marché'); });
    [6, 13, 20].forEach(function (d) { put(d, 'exp', 3000 + rnd() * 5000, cash, 'Transport', 'Taxi-moto'); });
    put(8, 'exp', 10000, mm, 'Téléphone et data', 'Forfait data');
    put(12, 'exp', 15000 + rnd() * 10000, bank, 'Factures', 'Électricité');
    put(14, 'exp', 10000, cash, 'Dons et sadaqa', 'Sadaqa du vendredi');
    put(16, 'exp', 20000, bank, 'Formation', 'Cours en ligne');
    put(24, 'exp', 5000 + rnd() * 15000, cash, 'Loisirs', 'Sortie');
    if (rnd() > 0.4) put(21, 'exp', 30000 + rnd() * 60000, bank, 'Matériel professionnel', 'Câbles et disjoncteurs');
    if (rnd() > 0.6) put(17, 'exp', 5000 + rnd() * 8000, cash, 'Santé', 'Pharmacie');
    put(2, 'tr', 130000, mm, '', 'Retrait', cash);
    put(11, 'tr', 100000, bank, '', 'Recharge Mobile Money', mm);
    put(28, 'tr', 50000, bank, '', 'Épargne du mois', sav);
  }
  return M;
}

/* --- Bouton d'entrée et navigation de l'espace Argent --- */
(function () {
  var b = document.createElement('button');
  b.id = 'moneybtn';
  $('.top').appendChild(b);
  var n = document.createElement('nav');
  n.className = 'tabs mtabs';
  n.id = 'mtabs';
  n.innerHTML = '<button data-act="m_tab" data-mtab="home"><i>◉</i><span>Bilan</span></button>' +
    '<button data-act="m_tab" data-mtab="tx"><i>⇄</i><span>Mouvements</span></button>' +
    '<button data-act="m_tab" data-mtab="acc"><i>▣</i><span>Comptes</span></button>' +
    '<button data-act="m_tab" data-mtab="cat"><i>◈</i><span>Catégories</span></button>';
  document.body.appendChild(n);
  setMoneyBtn(false);
})();

/* ---------- Démarrage ---------- */
document.addEventListener('visibilitychange', function () {
  if (!document.hidden) { if (tab === 'today') render(); tick(); }
});
if ('serviceWorker' in navigator) {
  var hadController = !!navigator.serviceWorker.controller;
  var reloading = false;
  // Quand une nouvelle version prend la main, l'appli se recharge toute seule.
  navigator.serviceWorker.addEventListener('controllerchange', function () {
    if (!hadController) { hadController = true; return; } // tout premier chargement : rien à recharger
    if (reloading) return;
    reloading = true;
    location.reload();
  });
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
      reg.update();
      document.addEventListener('visibilitychange', function () { if (!document.hidden) reg.update(); });
      setInterval(function () { reg.update(); }, 30 * 60 * 1000);
    }).catch(function () {});
  });
}
render();
tick();
setInterval(tick, 15000);

})();
