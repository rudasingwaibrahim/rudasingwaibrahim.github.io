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
   L'élève n'envoie un score que s'il a saisi un pseudo (le saisir vaut accord pour l'affichage du pseudo et du score) ;
   sans pseudo, rien n'est envoyé. Un duel en ligne se court toujours avec un pseudo.
   Seuls un pseudo (14 caractères au plus) et des nombres sont reçus. Aucune autre donnée, aucun courriel.
   Pour retirer un pseudo inapproprié : supprimer ses lignes dans l'onglet ; le classement se met à jour.

   v7 — CLASSEMENT GÉNÉRAL AU CHRONO (tableaux actuels) : « cg2-cadet|CLASSE », « cg2-junior|… », « cg2-senior|… », « cg2-super|… »
   et duel « duel2-KXXXXX|TOUS ». Nombre fixe de portes (Cadet 20, Junior 25, Senior 30, Super 40), chaque erreur ajoute 3 s.
   Score s = temps total en centièmes de seconde (pénalités comprises) ; b = nombre d'erreurs. Classement par temps CROISSANT,
   départage au moins d'erreurs. Temps refusé en dessous du minimum plausible de la catégorie (RALLY.TEMPS_MIN_CS).
   Le top 5 de « cg2-super|TOUS » est affiché sur l'accueil du site.

   Anciens tableaux en points (versions précédentes, encore acceptés, triés par score décroissant) :
     « cadet|CLASSE »  tables 2 à 5, 1 min 30, vitesse normale ;
     « junior|CLASSE » tables 2 à 9, 1 min 30, rapide ;
     « senior|CLASSE » tables 2 à 10, produits et facteurs manquants, 2 min, rapide ;
     « super|CLASSE »  tables 2 à 12, produits et facteurs manquants, 2 min, vitesse maximale, sans pénalité d'erreur.
   CLASSE vaut le code saisi par l'élève (lettres et chiffres) ou TOUS. Un score publié avec un code de classe est aussi
   enregistré dans le tableau TOUS de la catégorie (deux lignes dans l'onglet).
   Duel en ligne : « duel-KXXXXX|TOUS » (K = catégorie : C cadet, J junior, S senior, X super ; puis 5 caractères du code).
   Course libre, Grand Prix et défi du jour : « libre60|… », « libre90|… », « libre120|… », « gp|… », « defi-AAAA-M-J|… ».
   Réponse à un envoi : { ok, rang, n, top } et, pour le classement général avec un code de classe, tous: { rang, n, top }.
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
  CACHE_COURT_S: 10,       /* « cg2-super|TOUS » (accueil du site) et duels : mis à jour au plus 10 s après un score */
  /* Chrono : temps minimal plausible (centièmes). Une porte dure au moins 2,4·VF s, plus 0,5 s de pause ; le premier calcul part
     à la vitesse 1. Minimums réels sans erreur, vitesse maximale (chrono en temps réel, monde par pas de 0,1 s au plus) :
     Cadet 57,2 s ; Junior 54,4 s ; Senior 65,2 s ; Super 70,8 s. Seuils ci-dessous : environ 10 % de marge. */
  TEMPS_MIN_CS: { cadet: 5100, junior: 4900, senior: 5900, super: 6400 },
  TEMPS_MAX_CS: 360000,    /* 1 heure */
  PORTES: { cadet: 20, junior: 25, senior: 30, super: 40 }
};
var RALLY_LETTRES = { C: 'cadet', J: 'junior', S: 'senior', X: 'super' };
var RALLY_ENTETES = ['Horodatage', 'Tableau', 'Pseudo', 'Score', 'Meilleure série'];
/* mots refusés dans un pseudo (liste courte, à compléter par le professeur si besoin) */
var RALLY_INTERDITS = ['con', 'pute', 'merde', 'encule', 'connard', 'salope', 'batard', 'nique', 'fdp', 'pd'];

function rallySortie_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function rallyErreur_(code, message) { return { ok: false, code: code, message: message }; }

function rallyTableau_(b) {
  b = String(b == null ? '' : b);
  if (/^duel2?-[CJSX][0-9A-Z]{5}\|TOUS$/.test(b)) return b;
  return /^(cg2-(cadet|junior|senior|super)|cadet|junior|senior|super|libre(60|90|120)|gp|defi-\d{4}-\d{1,2}-\d{1,2})\|[A-Z0-9]{1,12}$/.test(b) ? b : null;
}
/* catégorie d'un tableau (cadet, junior, senior, super), ou null pour les anciens tableaux */
function rallyCategorie_(tab) {
  var m = /^duel2?-([CJSX])/.exec(tab);
  if (m) return RALLY_LETTRES[m[1]];
  m = /^(?:cg2-)?(cadet|junior|senior|super)\|/.exec(tab);
  return m ? m[1] : null;
}
/* tableau au chrono (v7) : le plus petit temps gagne */
function rallyChrono_(tab) { return /^(cg2-|duel2-)/.test(tab); }
function rallyScoreMax_(tab) { var c = rallyCategorie_(tab); return c ? RALLY.SCORE_CAT[c] : RALLY.SCORE_MAX; }
function rallyCacheS_(tab) { return (tab === 'super|TOUS' || tab === 'cg2-super|TOUS' || /^duel2?-/.test(tab)) ? RALLY.CACHE_COURT_S : RALLY.CACHE_S; }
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
  var f = rallyFeuille_(), n = f.getLastRow(), chrono = rallyChrono_(tab);
  var meilleurs = {};
  if (n > 1) {
    var v = f.getRange(2, 2, n - 1, 4).getValues();  /* Tableau, Pseudo, Score, Série */
    for (var i = 0; i < v.length; i++) {
      if (v[i][0] !== tab) continue;
      var p = String(v[i][1]).replace(/^'/, ''), s = Number(v[i][2]) || 0, b = Number(v[i][3]) || 0;
      var k = p.toLowerCase(), x = meilleurs[k];
      var mieux = chrono ? (!x || s < x.s || (s === x.s && b < x.b)) : (!x || s > x.s || (s === x.s && b > x.b));
      if (mieux) meilleurs[k] = { p: p, s: s, b: b };
    }
  }
  var liste = Object.keys(meilleurs).map(function (k) { return meilleurs[k]; });
  liste.sort(chrono ? function (a, b) { return a.s - b.s || a.b - b.b; } : function (a, b) { return b.s - a.s || b.b - a.b; });
  return { liste: liste, n: liste.length };
}

/* place d'un pseudo dans un tableau, nombre de pilotes et top 10 */
function rallyPlace_(tab, cle) {
  var r = rallyCalcule_(tab), rang = 1;
  for (var i = 0; i < r.liste.length; i++) { if (r.liste[i].p.toLowerCase() === cle) { rang = i + 1; break; } }
  return { rang: rang, n: r.n, top: rallyTop10_(r.liste, tab) };
}
/* top 10 public : pseudo et score (au chrono : temps en centièmes et nombre d'erreurs) */
function rallyTop10_(liste, tab) {
  var ch = rallyChrono_(tab);
  return liste.slice(0, 10).map(function (x) { return ch ? { p: x.p, s: x.s, b: x.b } : { p: x.p, s: x.s }; });
}

function rallyTop_(e) {
  try {
    var tab = rallyTableau_(e && e.parameter && e.parameter.board);
    if (!tab) return rallySortie_(rallyErreur_('REQUETE', 'Classement inconnu.'));
    var cache = CacheService.getScriptCache(), cle = 'rally|' + tab, c = cache.get(cle);
    if (c) return rallySortie_(JSON.parse(c));
    var r = rallyCalcule_(tab);
    var o = { ok: true, top: rallyTop10_(r.liste, tab), n: r.n };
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
    if (rallyChrono_(tab)) {
      var cat = rallyCategorie_(tab);
      if (!(b >= 0 && b <= RALLY.PORTES[cat]) || !(s >= RALLY.TEMPS_MIN_CS[cat] + 300 * b && s <= RALLY.TEMPS_MAX_CS))
        return rallySortie_(rallyErreur_('SCORE', 'Temps non reconnu.'));
    } else if (!(s >= 0 && s <= rallyScoreMax_(tab)) || !(b >= 0 && b <= s)) return rallySortie_(rallyErreur_('SCORE', 'Score non reconnu.'));
    var cache = CacheService.getScriptCache(), garde = 'rally-g|' + tab + '|' + p.toLowerCase();
    if (cache.get(garde)) return rallySortie_(rallyErreur_('OCCUPE', 'Score déjà envoyé il y a quelques secondes.'));
    var minute = 'rally-n|' + Math.floor(Date.now() / 60000), nb = Number(cache.get(minute)) || 0;
    if (nb >= 30) return rallySortie_(rallyErreur_('OCCUPE', 'Classement très demandé : réessaie dans une minute.'));
    cache.put(minute, String(nb + 1), 120);
    var verrou = LockService.getScriptLock();
    if (!verrou.tryLock(10000)) return rallySortie_(rallyErreur_('OCCUPE', 'Classement occupé : réessaie dans un instant.'));
    /* classement général avec un code de classe : le score compte aussi pour tous les élèves de la catégorie */
    var tous = (/^(cg2-)?(cadet|junior|senior|super)\|/.test(tab) && !/\|TOUS$/.test(tab)) ? tab.split('|')[0] + '|TOUS' : null;
    try {
      var f = rallyFeuille_(), maintenant = new Date();
      f.appendRow([maintenant, tab, p, s, b]);
      if (tous) f.appendRow([maintenant, tous, p, s, b]);
      cache.put(garde, '1', RALLY.INTERVALLE_S);
      cache.remove('rally|' + tab);
      if (tous) cache.remove('rally|' + tous);
    } finally { verrou.releaseLock(); }
    var cle = p.replace(/^'/, '').toLowerCase();
    var o = rallyPlace_(tab, cle);
    o.ok = true;
    /* avec un code de classe : place aussi dans le classement de tous les élèves (onglet « Tous les élèves » de l'écran de fin) */
    if (tous) o.tous = rallyPlace_(tous, cle);
    return rallySortie_(o);
  } catch (err) {
    console.error(err && err.stack || err);
    return rallySortie_(rallyErreur_('SERVEUR', 'Classement indisponible pour le moment : ton score reste sur cet appareil.'));
  }
}
