(function () {
'use strict';

/* ---------- Données ---------- */
var KEY = 'nizam.v1';
var APP_VERSION = '2026-12-06-b';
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

function defaults() {
  var p = {};
  PRAYERS.forEach(function (x) { p[x[0]] = x[2]; });
  return { tasks: [], projects: [], settings: { notif: false, prayers: p }, notified: {} };
}
function load() {
  var d = defaults();
  try {
    var s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.tasks) {
      d.tasks = s.tasks || [];
      d.projects = s.projects || [];
      d.notified = s.notified || {};
      if (s.settings) {
        d.settings.notif = !!s.settings.notif;
        d.settings.prayers = Object.assign(d.settings.prayers, s.settings.prayers || {});
      }
    }
  } catch (e) {}
  return d;
}
var S = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch (e) { toast('Stockage plein : fais une sauvegarde dans Réglages'); }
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

function vToday() {
  var d = today();
  var free = S.tasks.filter(function (t) { return !t.projectId; });
  var list = free.filter(function (t) { return occurs(t, d); }).sort(byTime);
  var all = S.tasks.filter(function (t) { return occurs(t, d); });
  var done = all.filter(function (t) { return t.done[d]; }).length;
  var pct = all.length ? Math.round(100 * done / all.length) : 0;
  var over = free.filter(function (t) { return t.repeat === 'none' && t.date < d && !t.done[t.date]; })
    .sort(function (a, b) { return a.date.localeCompare(b.date); });
  var h = '<section class="card hero"><div><div class="big">' + done + '/' + all.length +
    '</div><div class="mut">tâches faites aujourd\u2019hui</div></div><div class="ring" style="--p:' + pct + '"><span>' + pct + '%</span></div></section>';
  if (over.length) h += '<h3>En retard</h3><div class="card">' + over.map(function (t) { return row(t, t.date, true); }).join('') + '</div>';
  h += '<button class="btn orange" data-act="suggest">💡 Suggérer une tâche</button><h3>Ma journée</h3>';
  h += list.length
    ? '<div class="card">' + list.map(function (t) { return row(t, d); }).join('') + '</div>'
    : '<div class="card empty">Rien de prévu. Appuie sur + pour ajouter une tâche.</div>';
  var act = S.projects.filter(function (p) { return !p.done; });
  h += '<h3>Mes projets aujourd\u2019hui</h3>';
  h += act.length
    ? act.map(function (p) { return vProjToday(p, d); }).join('')
    : '<div class="card empty">Aucun projet. Crée-en un dans l\u2019onglet Projets : Nizam te montrera quoi faire chaque jour.</div>';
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
    var pr = prog(p);
    return '<div class="card proj"><div class="phead" data-act="openproj" data-id="' + p.id + '"><b>' + esc(p.name) +
      '</b><span class="mut">' + pr.pct + '%</span></div><div class="bar"><i style="width:' + pr.pct + '%"></i></div>' +
      '<div class="mut small">' + (p.goal ? esc(p.goal) : 'Pas encore d\u2019objectif précis') +
      (p.deadline ? ' · échéance ' + frShort(p.deadline) : '') + '</div></div>';
  };
  var h = '<button class="btn" data-act="newproj">+ Nouveau projet</button><h3>En cours</h3>';
  h += act.length ? act.map(card).join('') : '<div class="card empty">Aucun projet pour l\u2019instant.</div>';
  if (fin.length) h += '<h3>Terminés</h3>' + fin.map(card).join('');
  return h;
}

function vProject(id) {
  var p = S.projects.filter(function (x) { return x.id === id; })[0];
  if (!p) { curProj = null; return vProjects(); }
  var pr = prog(p);
  var ts = S.tasks.filter(function (t) { return t.projectId === id; });
  var rw = function (t) { return row(t, t.repeat === 'none' ? t.date : today()); };
  var h = '<button class="link" data-act="backproj">‹ Projets</button>' +
    '<section class="card"><h2>' + esc(p.name) + '</h2>' +
    (p.goal ? '<p>' + esc(p.goal) + '</p>' : '') +
    (p.deadline ? '<p class="mut">Échéance : ' + fr(p.deadline) + '</p>' : '') +
    '<div class="bar"><i style="width:' + pr.pct + '%"></i></div>' +
    '<div class="mut small">' + pr.k + ' sur ' + pr.n + ' tâches terminées</div>' +
    '<button class="link" data-act="editproj" data-id="' + id + '">Modifier le projet</button></section>';
  if (!p.steps.length) {
    h += '<div class="card tip"><b>Pas encore de plan ?</b><p class="mut">Pars d\u2019un plan simple en 5 étapes. Tu pourras le changer ensuite.</p>' +
      '<button class="btn orange" data-act="plan" data-id="' + id + '">Utiliser un plan de départ</button></div>';
  }
  p.steps.forEach(function (s, i) {
    var st = ts.filter(function (t) { return t.stepId === s.id; }).sort(function (a, b) { return (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')); });
    h += '<div class="card"><div class="phead"><b>' + (i + 1) + '. ' + esc(s.title) + '</b>' +
      '<button class="x" data-act="delstep" data-id="' + id + '" data-s="' + s.id + '" aria-label="Supprimer l\u2019étape">×</button></div>' +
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
  var h = '<div class="card"><b>Rappels</b><p class="mut small">' + state + '</p>' +
    '<p class="small mut">Une appli web ne peut pas garantir un rappel quand elle est fermée. Pour les moments importants, ajoute-les aussi à l\u2019agenda du téléphone.</p>' +
    '<button class="btn" data-act="notifon">Activer les rappels</button>' +
    '<button class="btn ghost" data-act="notiftest">Tester un rappel</button></div>';
  h += '<div class="card"><b>Les 5 prières</b><p class="mut small">Règle les heures selon ton lieu. Elles se mettent à jour dans tes tâches.</p>';
  PRAYERS.forEach(function (x) {
    h += '<div class="prayer"><span>🕌 ' + x[1] + '</span><input type="time" data-prayer="' + x[0] + '" value="' + S.settings.prayers[x[0]] + '"></div>';
  });
  h += '<button class="btn" data-act="prayeron">Ajouter les prières à mes tâches</button>' +
    '<button class="btn ghost" data-act="prayerics">Ajouter à l\u2019agenda du téléphone</button></div>';
  h += '<div class="card"><b>Sauvegarde</b><p class="mut small">Tes données restent sur ce téléphone. Fais une sauvegarde de temps en temps.</p>' +
    '<button class="btn ghost" data-act="export">Exporter mes données</button>' +
    '<label class="btn ghost" style="text-align:center">Importer une sauvegarde<input type="file" id="imp" accept="application/json" style="display:none"></label></div>';
  h += '<div class="card mut small">Nizam, étape 1 : tâches, projets, prières et rappels. À venir : concentration, lecture, oral, culture et formation.<br>Version installée : ' + APP_VERSION + '</div>';
  return h;
}

var TITLES = { today: null, tasks: 'Mes tâches', projects: 'Mes projets', settings: 'Réglages' };
function render() {
  var v = $('#view');
  if (tab === 'today') v.innerHTML = vToday();
  else if (tab === 'tasks') v.innerHTML = vTasks();
  else if (tab === 'projects') v.innerHTML = curProj ? vProject(curProj) : vProjects();
  else v.innerHTML = vSettings();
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
  } else if (el.dataset && el.dataset.prayer) {
    var k = el.dataset.prayer;
    if (!el.value) return;
    S.settings.prayers[k] = el.value;
    S.tasks.forEach(function (t) { if (t.prayerKey === k) t.time = el.value; });
    save(); toast('Heure enregistrée');
  } else if (el.id === 'imp' && el.files[0]) {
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
  }
});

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
