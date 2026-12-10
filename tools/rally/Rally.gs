/* ═══════════════════════════════════════════════════════════════════
   Σ Sigma — Rally, la course aux tables : classement en ligne (Google Apps Script)
   M. Ibrahim Rudasingwa

   À coller dans le MÊME projet Apps Script que les devoirs en ligne (tools/devoirs/Code.gs), comme
   fichier supplémentaire nommé « Rally ». L'adresse /exec reste la même (réglage devoirs_url de _config.yml).
   Code.gs aiguille vers ce fichier :
     - GET  ?action=rally-top&board=…            → top 10 d'un tableau (le jeu, et l'accueil du site pour « super|TOUS ») ;
     - POST { "action": "rally-score", … }        → enregistrement d'un score.

   Ce que fait ce fichier, dans le seul compte Google du professeur :
   - ajoute une ligne par score publié dans l'onglet « Rally — scores » (horodatage, tableau, pseudo, score, série) ;
   - renvoie le top 10 d'un tableau (meilleur score de chaque pseudo).
   L'élève n'envoie un score que s'il a coché « Publier mon pseudo et mon score », ou, pour un duel en ligne,
   s'il a coché « J'accepte d'envoyer mon pseudo et mon score au classement de ce duel » (envoi obligatoire pour un duel).
   Seuls un pseudo (14 caractères au plus) et des nombres sont reçus. Aucune autre donnée, aucun courriel.
   Pour retirer un pseudo inapproprié : supprimer ses lignes dans l'onglet ; le classement se met à jour.

   Tableaux du classement général (conditions imposées, identiques pour tous) :
     « cadet|CLASSE »  tables 2 à 5, 1 min 30, vitesse normale ;
     « junior|CLASSE » tables 2 à 9, 1 min 30, rapide ;
     « senior|CLASSE » tables 2 à 10, produits et facteurs manquants, 2 min, rapide ;
     « super|CLASSE »  tables 2 à 12, produits et facteurs manquants, 2 min, vitesse maximale, sans pénalité d'erreur.
   CLASSE vaut le code saisi par l'élève (lettres et chiffres) ou TOUS. Un score publié avec un code de classe est aussi
   enregistré dans le tableau TOUS de la catégorie (deux lignes dans l'onglet).
   Duel en ligne : « duel-KXXXXX|TOUS » (K = catégorie : C cadet, J junior, S senior, X super ; puis 5 caractères du code).
   Tableaux des versions précédentes du jeu, encore acceptés : « libre60|… », « libre90|… », « libre120|… », « gp|… »,
   « defi-AAAA-M-J|… ».
   Le top 10 de « super|TOUS » est affiché sur l'accueil du site (interrogé toutes les 20 s) : cache court.
   ═══════════════════════════════════════════════════════════════════ */

var RALLY = {
  ONGLET: 'Rally — scores',
  SCORE_MAX: 120,          /* anciens tableaux (Grand Prix : 3 manches d'une minute) : au-delà, score refusé */
  /* Plafond par catégorie : maximum théorique calculé 20 / 29 / 42 / 55 portes (départ à vitesse 1, +0,05 par bonne
     réponse ; porte = max(2,4·VF ; 5,6·VF/vitesse) + 0,5 s), plus 15 % environ. */
  SCORE_CAT: { cadet: 24, junior: 34, senior: 50, super: 64 },
  INTERVALLE_S: 20,        /* un même pseudo ne publie pas plus d'un score toutes les 20 s sur un tableau */
  CACHE_S: 60,
  CACHE_COURT_S: 10        /* « super|TOUS » (accueil du site) et duels : mis à jour au plus 10 s après un score */
};
var RALLY_LETTRES = { C: 'cadet', J: 'junior', S: 'senior', X: 'super' };
var RALLY_ENTETES = ['Horodatage', 'Tableau', 'Pseudo', 'Score', 'Meilleure série'];
/* mots refusés dans un pseudo (liste courte, à compléter par le professeur si besoin) */
var RALLY_INTERDITS = ['con', 'pute', 'merde', 'encule', 'connard', 'salope', 'batard', 'nique', 'fdp', 'pd'];

function rallySortie_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function rallyErreur_(code, message) { return { ok: false, code: code, message: message }; }

function rallyTableau_(b) {
  b = String(b == null ? '' : b);
  if (/^duel-[CJSX][0-9A-Z]{5}\|TOUS$/.test(b)) return b;
  return /^(cadet|junior|senior|super|libre(60|90|120)|gp|defi-\d{4}-\d{1,2}-\d{1,2})\|[A-Z0-9]{1,12}$/.test(b) ? b : null;
}
/* catégorie d'un tableau (cadet, junior, senior, super), ou null pour les anciens tableaux */
function rallyCategorie_(tab) {
  var m = /^duel-([CJSX])/.exec(tab);
  if (m) return RALLY_LETTRES[m[1]];
  m = /^(cadet|junior|senior|super)\|/.exec(tab);
  return m ? m[1] : null;
}
function rallyScoreMax_(tab) { var c = rallyCategorie_(tab); return c ? RALLY.SCORE_CAT[c] : RALLY.SCORE_MAX; }
function rallyCacheS_(tab) { return (tab === 'super|TOUS' || tab.indexOf('duel-') === 0) ? RALLY.CACHE_COURT_S : RALLY.CACHE_S; }
function rallyPseudo_(p) {
  p = String(p == null ? '' : p).normalize('NFC').replace(/[^\p{L}\p{N} _\-']/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14);
  if (!p) return null;
  var simple = p.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, ' ');
  var mots = simple.split(/\s+/);
  for (var i = 0; i < RALLY_INTERDITS.length; i++) {
    if (mots.indexOf(RALLY_INTERDITS[i]) >= 0) return null;
    if (RALLY_INTERDITS[i].length >= 6 && simple.replace(/\s/g, '').indexOf(RALLY_INTERDITS[i]) >= 0) return null;
  }
  return "'" + p;
}

function rallyFeuille_() {
  var ss = (typeof classeur === 'function') ? classeur() : SpreadsheetApp.getActive();
  var f = ss.getSheetByName(RALLY.ONGLET);
  if (!f) { f = ss.insertSheet(RALLY.ONGLET); f.appendRow(RALLY_ENTETES); f.setFrozenRows(1); }
  return f;
}

/* top 10 d'un tableau, avec le nombre de pilotes classés */
function rallyCalcule_(tab) {
  var f = rallyFeuille_(), n = f.getLastRow();
  var meilleurs = {};
  if (n > 1) {
    var v = f.getRange(2, 2, n - 1, 4).getValues();  /* Tableau, Pseudo, Score, Série */
    for (var i = 0; i < v.length; i++) {
      if (v[i][0] !== tab) continue;
      var p = String(v[i][1]).replace(/^'/, ''), s = Number(v[i][2]) || 0, b = Number(v[i][3]) || 0;
      var k = p.toLowerCase();
      if (!meilleurs[k] || s > meilleurs[k].s || (s === meilleurs[k].s && b > meilleurs[k].b)) meilleurs[k] = { p: p, s: s, b: b };
    }
  }
  var liste = Object.keys(meilleurs).map(function (k) { return meilleurs[k]; });
  liste.sort(function (a, b) { return b.s - a.s || b.b - a.b; });
  return { liste: liste, n: liste.length };
}

function rallyTop_(e) {
  try {
    var tab = rallyTableau_(e && e.parameter && e.parameter.board);
    if (!tab) return rallySortie_(rallyErreur_('REQUETE', 'Classement inconnu.'));
    var cache = CacheService.getScriptCache(), cle = 'rally|' + tab, c = cache.get(cle);
    if (c) return rallySortie_(JSON.parse(c));
    var r = rallyCalcule_(tab);
    var o = { ok: true, top: r.liste.slice(0, 10).map(function (x) { return { p: x.p, s: x.s }; }), n: r.n };
    cache.put(cle, JSON.stringify(o), rallyCacheS_(tab));
    return rallySortie_(o);
  } catch (err) {
    console.error(err && err.stack || err);
    return rallySortie_(rallyErreur_('SERVEUR', 'Classement indisponible pour le moment.'));
  }
}

function rallyDoPost_(brut) {
  try {
    if (!brut || brut.length > 2000) return rallySortie_(rallyErreur_('TAILLE', 'Envoi illisible.'));
    var d;
    try { d = JSON.parse(brut); } catch (x) { return rallySortie_(rallyErreur_('REQUETE', 'Envoi illisible.')); }
    if (!d || d.action !== 'rally-score') return rallySortie_(rallyErreur_('REQUETE', 'Action inconnue.'));
    var tab = rallyTableau_(d.board);
    if (!tab) return rallySortie_(rallyErreur_('REQUETE', 'Classement inconnu.'));
    var p = rallyPseudo_(d.p);
    if (!p) return rallySortie_(rallyErreur_('PSEUDO', 'Ce pseudo ne peut pas entrer au classement : choisis-en un autre.'));
    var s = Math.round(Number(d.s)), b = Math.round(Number(d.b));
    if (!(s >= 0 && s <= rallyScoreMax_(tab)) || !(b >= 0 && b <= s)) return rallySortie_(rallyErreur_('SCORE', 'Score non reconnu.'));
    var cache = CacheService.getScriptCache(), garde = 'rally-g|' + tab + '|' + p.toLowerCase();
    if (cache.get(garde)) return rallySortie_(rallyErreur_('OCCUPE', 'Score déjà envoyé il y a quelques secondes.'));
    var minute = 'rally-n|' + Math.floor(Date.now() / 60000), nb = Number(cache.get(minute)) || 0;
    if (nb >= 30) return rallySortie_(rallyErreur_('OCCUPE', 'Classement très demandé : réessaie dans une minute.'));
    cache.put(minute, String(nb + 1), 120);
    var verrou = LockService.getScriptLock();
    if (!verrou.tryLock(10000)) return rallySortie_(rallyErreur_('OCCUPE', 'Classement occupé : réessaie dans un instant.'));
    /* classement général avec un code de classe : le score compte aussi pour tous les élèves de la catégorie */
    var tous = (/^(cadet|junior|senior|super)\|/.test(tab) && !/\|TOUS$/.test(tab)) ? tab.split('|')[0] + '|TOUS' : null;
    try {
      var f = rallyFeuille_(), maintenant = new Date();
      f.appendRow([maintenant, tab, p, s, b]);
      if (tous) f.appendRow([maintenant, tous, p, s, b]);
      cache.put(garde, '1', RALLY.INTERVALLE_S);
      cache.remove('rally|' + tab);
      if (tous) cache.remove('rally|' + tous);
    } finally { verrou.releaseLock(); }
    var r = rallyCalcule_(tab), cle = p.replace(/^'/, '').toLowerCase(), rang = 1;
    for (var i = 0; i < r.liste.length; i++) { if (r.liste[i].p.toLowerCase() === cle) { rang = i + 1; break; } }
    return rallySortie_({ ok: true, rang: rang, n: r.n, top: r.liste.slice(0, 10).map(function (x) { return { p: x.p, s: x.s }; }) });
  } catch (err) {
    console.error(err && err.stack || err);
    return rallySortie_(rallyErreur_('SERVEUR', 'Classement indisponible pour le moment : ton score reste sur cet appareil.'));
  }
}
