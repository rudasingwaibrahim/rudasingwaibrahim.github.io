/* ═══════════════════════════════════════════════════════════════════
   Σ Sigma — Atelier de code : réception des travaux rendus (Google Apps Script)
   M. Ibrahim Rudasingwa

   À coller dans le MÊME projet Apps Script que les devoirs en ligne (tools/devoirs/Code.gs), comme second
   fichier nommé « Atelier » : l'adresse /exec du site reste la même (réglage devoirs_url de _config.yml).
   Code.gs aiguille vers ce fichier les envois { "action": "atelier-rendre", … } (bloc « ATELIER » de doPost).
   Installation pas à pas : rapport de l'Atelier (RAPPORT.md, partie « Installation côté professeur »).

   Ce que fait ce fichier, dans le seul compte Google du professeur :
   - enregistre chaque rendu comme fichier .html (le carnet de l'élève, lisible et rouvrable dans
     /atelier/corriger/) dans le dossier Drive « Σ Sigma — Ateliers rendus », un sous-dossier par atelier ;
     le fichier reste privé (aucun partage) ;
   - ajoute une ligne par rendu dans l'onglet « Ateliers — rendus » (lien vers le fichier) ;
   - tient à jour l'onglet « Ateliers — par activité » (choix d'un atelier → ses rendus ; tableau récapitulatif) ;
   - enregistre le retour du professeur (appréciations par exercice, appréciation générale, note sur 20), écrit
     depuis la page /atelier/corriger/ ou directement dans les colonnes « Appréciation » et « Note /20 » de la feuille,
     et le rend à l'élève qui le demande depuis son carnet, seulement si son nom, son prénom et sa classe
     correspondent au travail rendu.
   Aucune donnée n'est transmise ailleurs ; aucun courriel n'est envoyé.

   Contrat (POST, corps JSON en text/plain) :
     { action: "atelier-rendre", atelier, version, titre, url, nom, prenom, classe, idRendu, horodatage,
       bilan: { reussies, total, redigees, aRediger }, detail, travail: {…}, fichier: "<!DOCTYPE html>…" }
       → { ok: true, idRendu, dejaRecu, lien }
     { action: "atelier-retour", idRendu, cleProf, appreciations: { <exercice>: { titre, statut, points, sur, texte } },
       appreciation, note }                                    (page du professeur)
       → { ok: true, idRendu, date }
     { action: "atelier-retour-lire", idRendu, nom, prenom, classe }   (carnet de l'élève)
       → { ok: true, corrige: false } ou { ok: true, corrige: true, retour: { appreciations, appreciation, note, sur, date } }
   Erreur : { ok: false, code, message }
     codes : REQUETE, TAILLE, ATELIER, IDENTITE, CLASSE, OCCUPE, SERVEUR,
             CLE_ABSENTE (clé professeur pas encore définie), CLE (clé fausse), BLOQUE (trop d'essais de clé),
             INTROUVABLE (identifiant de rendu inconnu), NON_CONCORDANT (identité différente de celle du rendu).
   La clé professeur est une propriété du script (menu Sigma › « Ateliers : définir la clé professeur ») :
   elle n'est jamais écrite dans le dépôt du site.
   ═══════════════════════════════════════════════════════════════════ */

var ATELIER = {
  VERSION: '1.1',
  ONGLET_RENDUS: 'Ateliers — rendus',
  ONGLET_VUE: 'Ateliers — par activité',
  DOSSIER: 'Σ Sigma — Ateliers rendus',
  TAILLE_MAX: 3000000,      /* caractères : carnet complet, image comprise */
  JSON_CELLULE_MAX: 45000,  /* une cellule Google Sheets contient au plus 50 000 caractères */
  NOM_MAX: 40,
  CLASSE_MAX: 30,
  RETOUR_MAX: 60000,        /* taille maximale d'un envoi de retour (caractères) */
  APPRECIATION_MAX: 1500,   /* longueur maximale d'une appréciation */
  EXERCICES_MAX: 60,
  CLE_MIN: 8,
  ESSAIS_CLE: 10,           /* clés fausses tolérées par quart d'heure */
  CSP: '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:">'
};
var ENTETES_ATELIER = ['Horodatage', 'Atelier', 'Titre', 'Classe', 'Nom', 'Prénom', 'Étapes réussies', 'Sur',
  'Réponses rédigées', 'Détail', 'Fichier du carnet', 'Identifiant du rendu', 'Données (JSON)',
  'Appréciation', 'Note /20', 'Date du retour', 'Retour (JSON)'];
/* colonnes (numérotées à partir de 1) */
var COL_AT = { classe: 4, nom: 5, prenom: 6, lien: 11, id: 12, appreciation: 14, note: 15, dateRetour: 16, retour: 17 };

/* ── Point d'entrée (appelé par doPost de Code.gs) ───────────────────── */
function atelierDoPost_(brut) {
  try {
    if (!brut || brut.length > ATELIER.TAILLE_MAX) return atelierSortie_(atelierErreur_('TAILLE', 'Travail trop volumineux : télécharge-le et dépose le fichier sur l\'ENT ou sur Pronote.'));
    var d;
    try { d = JSON.parse(brut); } catch (x) { return atelierSortie_(atelierErreur_('REQUETE', 'Envoi illisible.')); }
    if (d && d.action === 'atelier-retour') {
      if (brut.length > ATELIER.RETOUR_MAX) return atelierSortie_(atelierErreur_('TAILLE', 'Retour trop long : raccourcissez les appréciations.'));
      return atelierSortie_(atelierRetour_(d));
    }
    if (d && d.action === 'atelier-retour-lire') return atelierSortie_(atelierRetourLire_(d));
    return atelierSortie_(atelierRendre_(d));
  } catch (err) {
    console.error(err && err.stack || err);
    return atelierSortie_(atelierErreur_('SERVEUR', 'Erreur du serveur : réessaie dans quelques minutes, ou télécharge ton travail.'));
  }
}
function atelierSortie_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function atelierErreur_(code, message) { return { ok: false, code: code, message: message }; }
function atelierPropre_(s, max) { return String(s == null ? '' : s).replace(/[’`ʼ]/g, "'").replace(/\s+/g, ' ').trim().slice(0, max || 200); }
/* une valeur écrite dans la feuille ne doit jamais être interprétée comme une formule */
function atelierTexte_(s) { s = String(s == null ? '' : s); return /^[=+\-@]/.test(s) ? "'" + s : s; }
/* texte d'appréciation : retours à la ligne gardés, caractères de contrôle retirés */
function atelierPara_(s, max) { return String(s == null ? '' : s).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, max || ATELIER.APPRECIATION_MAX); }
/* comparaison d'identité tolérante : casse, accents, espaces, apostrophes */
function atelierCle_(s) { return String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`ʼ]/g, "'").toLowerCase().replace(/\s+/g, ' ').trim(); }
function atelierIdValide_(s) { return /^[A-Za-z0-9][A-Za-z0-9-]{0,59}$/.test(String(s || '')); }

function atelierRendre_(d) {
  if (!d || d.action !== 'atelier-rendre') return atelierErreur_('REQUETE', 'Action inconnue.');
  var at = atelierPropre_(d.atelier, 60);
  if (!/^[a-z0-9][a-z0-9-]{1,59}$/.test(at)) return atelierErreur_('ATELIER', 'Atelier inconnu.');
  var nom = atelierPropre_(d.nom, 80), prenom = atelierPropre_(d.prenom, 80), classe = atelierPropre_(d.classe, 80);
  var NOM = /^[A-Za-zÀ-ÖØ-öø-ÿ' -]+$/;
  if (!nom || nom.length > ATELIER.NOM_MAX || !NOM.test(nom) || !prenom || prenom.length > ATELIER.NOM_MAX || !NOM.test(prenom))
    return atelierErreur_('IDENTITE', 'Nom ou prénom invalide (lettres, espaces, apostrophes et traits d\'union).');
  if (!classe || classe.length > ATELIER.CLASSE_MAX) return atelierErreur_('CLASSE', 'Classe manquante ou trop longue.');
  var fichier = String(d.fichier || '');
  if (!/^<!DOCTYPE html>/i.test(fichier) || fichier.indexOf('sigma-atelier-travail') < 0) return atelierErreur_('REQUETE', 'Carnet manquant.');
  /* identifiant fourni par le navigateur : lettres, chiffres et tirets seulement (sinon il est remplacé) : jamais de formule dans la feuille */
  var idRendu = atelierPropre_(d.idRendu, 60);
  if (!/^[A-Za-z0-9][A-Za-z0-9-]{0,59}$/.test(idRendu)) idRendu = Utilities.getUuid();
  /* le fichier enregistré ne doit rien pouvoir exécuter ni charger s'il est ouvert directement : politique de sécurité en tête */
  fichier = '<!DOCTYPE html>' + ATELIER.CSP + fichier.replace(/^<!DOCTYPE html>/i, '');

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return atelierErreur_('OCCUPE', 'Beaucoup d\'envois en même temps : réessaie dans une minute.');
  try {
    var ss = atelierClasseur_(), sh = atelierOnglets_(ss).rendus;
    /* rendu déjà reçu (double clic, réseau coupé puis renvoi) : on ne crée pas de doublon */
    var n = sh.getLastRow();
    if (n > 1) {
      var ids = sh.getRange(2, 12, n - 1, 1).getValues();
      for (var i = 0; i < ids.length; i++) if (String(ids[i][0]) === idRendu) {
        var lien0 = sh.getRange(i + 2, 11).getValue();
        return { ok: true, idRendu: idRendu, dejaRecu: true, lien: String(lien0 || '') };
      }
    }
    var tz = ss.getSpreadsheetTimeZone() || Session.getScriptTimeZone();
    var maintenant = new Date(), stamp = Utilities.formatDate(maintenant, tz, 'yyyy-MM-dd_HH-mm');
    var base = [at, classe, nom, prenom, stamp].join('_').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9_-]+/g, '-');
    var dossier = atelierDossier_(at);
    var f = dossier.createFile(base + '.html', fichier, MimeType.HTML);
    var lien = f.getUrl();
    var b = d.bilan || {}, json = '';
    try { json = JSON.stringify(d.travail || {}); } catch (x) { json = ''; }
    if (json.length > ATELIER.JSON_CELLULE_MAX) json = '(trop long pour une cellule : ouvrir le fichier du carnet)';
    sh.appendRow([
      maintenant, atelierTexte_(at), atelierTexte_(atelierPropre_(d.titre, 150)), atelierTexte_(classe), atelierTexte_(nom), atelierTexte_(prenom),
      Number(b.reussies) || 0, Number(b.total) || 0, (Number(b.redigees) || 0) + ' / ' + (Number(b.aRediger) || 0),
      atelierTexte_(atelierPropre_(d.detail, 1500)), lien, atelierTexte_(idRendu), atelierTexte_(json)
    ]);
    sh.getRange(sh.getLastRow(), 1).setNumberFormat('dd/MM/yyyy HH:mm');
    return { ok: true, idRendu: idRendu, dejaRecu: false, lien: lien };
  } finally {
    lock.releaseLock();
  }
}

/* ── Classeur, onglets, dossier Drive ────────────────────────────────── */
function atelierClasseur_() {
  var id = PropertiesService.getScriptProperties().getProperty('SIGMA_CLASSEUR');
  return id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
}
function atelierOnglets_(ss) {
  var r = ss.getSheetByName(ATELIER.ONGLET_RENDUS);
  if (!r) {
    r = ss.insertSheet(ATELIER.ONGLET_RENDUS);
    r.getRange(1, 1, 1, ENTETES_ATELIER.length).setValues([ENTETES_ATELIER]).setFontWeight('bold');
    r.setFrozenRows(1);
  } else atelierColonnesRetour_(r);
  var v = ss.getSheetByName(ATELIER.ONGLET_VUE);
  if (!v) { v = ss.insertSheet(ATELIER.ONGLET_VUE); atelierVue_(v); }
  return { rendus: r, vue: v };
}
/* Vue « par activité » : formules seulement (aucun script à relancer quand de nouveaux rendus arrivent). */
function atelierVue_(v) {
  var R = "'" + ATELIER.ONGLET_RENDUS + "'";
  v.getRange(1, 1).setValue('Σ Sigma — Ateliers : vue par activité').setFontWeight('bold').setFontSize(14);
  v.getRange(3, 1, 1, 2).setValues([['Atelier à afficher (liste) :', '']]).setFontWeight('bold');
  v.getRange(1, 12).setValue('Ateliers reçus');
  v.getRange(2, 12).setFormula('=SORT(UNIQUE(FILTER(' + R + '!B2:B, ' + R + '!B2:B <> "")))');
  v.getRange(3, 2).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInRange(v.getRange('L2:L200'), true).setAllowInvalid(false).build());
  v.getRange(5, 1).setValue('Rendus de cet atelier (le plus récent en haut ; un élève peut avoir rendu plusieurs fois)').setFontWeight('bold');
  v.getRange(6, 1, 1, 8).setValues([['Horodatage', 'Classe', 'Nom', 'Prénom', 'Étapes réussies', 'Sur', 'Réponses rédigées', 'Fichier du carnet']]).setFontWeight('bold');
  v.getRange(7, 1).setFormula('=IFERROR(SORT(FILTER({' + R + '!A2:A, ' + R + '!D2:D, ' + R + '!E2:E, ' + R + '!F2:F, ' + R + '!G2:G, ' + R + '!H2:H, ' + R + '!I2:I, ' + R + '!K2:K}, ' + R + '!B2:B = $B$3), 1, FALSE), "Choisissez un atelier en B3.")');
  v.getRange(7, 1, 500, 1).setNumberFormat('dd/MM/yyyy HH:mm');
  v.getRange(5, 10).setValue('Récapitulatif de tous les ateliers').setFontWeight('bold');
  v.getRange(6, 10).setFormula('=IFERROR(QUERY(' + R + '!A1:H, "select B, count(A), avg(G), max(H) where B is not null group by B label count(A) \'Rendus\', avg(G) \'Moyenne des étapes réussies\', max(H) \'Sur\'", 1), "Aucun rendu pour l\'instant.")');
  v.setFrozenRows(6);
}
/* Colonnes du retour (version 1.1) : ajoutées à droite d'un onglet créé par la version 1.0, sans toucher aux rendus. */
function atelierColonnesRetour_(r) {
  var n = ENTETES_ATELIER.length, h = r.getRange(1, 1, 1, n).getValues()[0], aRepare = false;
  for (var j = 0; j < n; j++) if (String(h[j] || '') === '') { h[j] = ENTETES_ATELIER[j]; aRepare = true; }
  if (aRepare) r.getRange(1, 1, 1, n).setValues([h]).setFontWeight('bold');
  return aRepare;
}
function atelierDossier_(atelier) {
  var props = PropertiesService.getScriptProperties(), id = props.getProperty('ATELIER_DOSSIER'), racine = null;
  if (id) { try { racine = DriveApp.getFolderById(id); } catch (e) { racine = null; } }
  if (!racine) { racine = DriveApp.createFolder(ATELIER.DOSSIER); props.setProperty('ATELIER_DOSSIER', racine.getId()); }
  var it = racine.getFoldersByName(atelier);
  return it.hasNext() ? it.next() : racine.createFolder(atelier);
}

/* ── Installation (menu « Sigma › Ateliers : installer / réparer », ou à lancer une fois depuis l'éditeur) ── */
function installerAteliers() {
  var ss = SpreadsheetApp.getActiveSpreadsheet() || atelierClasseur_();
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('SIGMA_CLASSEUR') && ss) props.setProperty('SIGMA_CLASSEUR', ss.getId());
  atelierOnglets_(ss);
  var dossier = atelierDossier_('essai-installation');
  try { dossier.setTrashed(true); } catch (e) {}
  var props2 = PropertiesService.getScriptProperties();
  var msg = 'Atelier de code prêt (version ' + ATELIER.VERSION + ') : onglets « ' + ATELIER.ONGLET_RENDUS + ' » (avec les colonnes Appréciation, Note /20, Date du retour, Retour) et « ' + ATELIER.ONGLET_VUE + ' », dossier Drive « ' + ATELIER.DOSSIER + ' ».\n\n' +
    (props2.getProperty('ATELIER_CLE_PROF') ? 'Clé professeur : déjà définie.\n\n' : 'Clé professeur : pas encore définie (menu Sigma › « Ateliers : définir la clé professeur »).\n\n') +
    'Étape suivante : Déployer › Gérer les déploiements › crayon › Version : « Nouvelle version » › Déployer (l\'adresse /exec ne change pas).';
  try { SpreadsheetApp.getUi().alert(msg); } catch (e) { console.log(msg); }
}
/* Essai complet sans le site : crée un rendu fictif « Essai Professeur » (à supprimer ensuite dans la feuille et le Drive). */
function testerAteliers() {
  var r = atelierRendre_({ action: 'atelier-rendre', atelier: 'essai', titre: 'Essai d\'installation', nom: 'Essai', prenom: 'Professeur', classe: 'Essai',
    idRendu: 'essai-' + new Date().getTime(), bilan: { reussies: 1, total: 1, redigees: 0, aRediger: 0 }, detail: 'Essai',
    travail: { format: 'sigma-atelier-travail', atelier: 'essai' }, fichier: '<!DOCTYPE html><html lang="fr"><body><p>Essai</p><script type="application/json" id="sigma-atelier-travail">{}</script></body></html>' });
  var t = r.ok ? 'Essai réussi : une ligne « Essai Professeur » a été ajoutée, et le fichier se trouve ici :\n' + r.lien : 'Échec : ' + r.message;
  try { SpreadsheetApp.getUi().alert(t); } catch (e) { console.log(t); }
}

/* ═══ Retour du professeur ══════════════════════════════════════════ */
/* ligne (numéro dans la feuille) du rendu idRendu, ou 0 */
function atelierLigne_(sh, idRendu) {
  var n = sh.getLastRow();
  if (n < 2) return 0;
  var ids = sh.getRange(2, COL_AT.id, n - 1, 1).getValues();
  for (var i = ids.length - 1; i >= 0; i--) if (String(ids[i][0]) === idRendu) return i + 2;
  return 0;
}
function atelierNote_(x) {
  if (x === '' || x == null) return null;
  var v = typeof x === 'number' ? x : Number(String(x).replace(',', '.').replace(/\s/g, ''));
  if (!isFinite(v) || v < 0 || v > 20) return undefined;
  return Math.round(v * 100) / 100;
}
/* La clé professeur : définie une fois (menu Sigma), jamais dans le dépôt du site.
   Trop de clés fausses en un quart d'heure → refus temporaire (protection contre les essais au hasard). */
function atelierVerifierCle_(cle) {
  var props = PropertiesService.getScriptProperties(), vraie = props.getProperty('ATELIER_CLE_PROF');
  if (!vraie) return atelierErreur_('CLE_ABSENTE', 'La clé professeur n\'est pas encore définie : dans la feuille Google, menu Sigma › « Ateliers : définir la clé professeur ».');
  var e = {}; try { e = JSON.parse(props.getProperty('ATELIER_CLE_ECHECS') || '{}') || {}; } catch (x) { e = {}; }
  var maintenant = new Date().getTime();
  if (!e.depuis || maintenant - e.depuis > 15 * 60000) e = { n: 0, depuis: maintenant };
  if (e.n >= ATELIER.ESSAIS_CLE) return atelierErreur_('BLOQUE', 'Trop de clés fausses : envoi refusé pendant un quart d\'heure.');
  if (String(cle == null ? '' : cle) !== vraie) {
    e.n++; props.setProperty('ATELIER_CLE_ECHECS', JSON.stringify(e));
    return atelierErreur_('CLE', 'Clé professeur incorrecte.');
  }
  if (e.n) props.setProperty('ATELIER_CLE_ECHECS', JSON.stringify({ n: 0, depuis: maintenant }));
  return null;
}
function atelierRetour_(d) {
  var refus = atelierVerifierCle_(d.cleProf);
  if (refus) return refus;
  var idRendu = String(d.idRendu || '');
  if (!atelierIdValide_(idRendu)) return atelierErreur_('REQUETE', 'Identifiant du rendu manquant ou invalide.');
  var note = atelierNote_(d.note);
  if (note === undefined) return atelierErreur_('REQUETE', 'La note doit être un nombre entre 0 et 20.');
  var app = {}, src = d.appreciations && typeof d.appreciations === 'object' ? d.appreciations : {}, k = 0;
  Object.keys(src).forEach(function (id) {
    if (k >= ATELIER.EXERCICES_MAX || !/^[A-Za-z0-9][A-Za-z0-9_-]{0,59}$/.test(id)) return;
    var a = src[id] || {}, p = Number(a.points), s = Number(a.sur);
    var o = { titre: atelierPropre_(a.titre, 150), texte: atelierPara_(a.texte) };
    if (/^(seul|aide|consolider|non|redige)$/.test(String(a.statut || ''))) o.statut = String(a.statut);
    if (isFinite(p) && isFinite(s) && s > 0 && s <= 100 && p >= 0 && p <= s) { o.points = Math.round(p * 100) / 100; o.sur = Math.round(s * 100) / 100; }
    if (!o.texte && o.points == null) return;
    app[id] = o; k++;
  });
  var generale = atelierPara_(d.appreciation, 3000);
  if (!generale && note == null && !k) return atelierErreur_('REQUETE', 'Retour vide : écrivez une appréciation ou une note.');
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return atelierErreur_('OCCUPE', 'Beaucoup d\'envois en même temps : réessayez dans une minute.');
  try {
    var ss = atelierClasseur_(), sh = atelierOnglets_(ss).rendus, ligne = atelierLigne_(sh, idRendu);
    if (!ligne) return atelierErreur_('INTROUVABLE', 'Ce rendu n\'est pas dans l\'onglet « ' + ATELIER.ONGLET_RENDUS + ' » (identifiant ' + idRendu + ').');
    var maintenant = new Date(), json = JSON.stringify({ v: 1, appreciations: app, appreciation: generale, note: note, date: maintenant.toISOString() });
    if (json.length > ATELIER.JSON_CELLULE_MAX) return atelierErreur_('TAILLE', 'Retour trop long : raccourcissez les appréciations.');
    sh.getRange(ligne, COL_AT.appreciation, 1, 4).setValues([[atelierTexte_(generale), note == null ? '' : note, maintenant, atelierTexte_(json)]]);
    sh.getRange(ligne, COL_AT.dateRetour).setNumberFormat('dd/MM/yyyy HH:mm');
    return { ok: true, idRendu: idRendu, date: maintenant.toISOString() };
  } finally {
    lock.releaseLock();
  }
}
/* Lecture par l'élève : seulement si nom, prénom et classe correspondent au rendu.
   La feuille fait foi pour l'appréciation générale et la note (le professeur peut les écrire ou les corriger à la main). */
function atelierRetourLire_(d) {
  var idRendu = String(d.idRendu || '');
  if (!atelierIdValide_(idRendu)) return atelierErreur_('REQUETE', 'Identifiant du travail manquant.');
  var nom = atelierCle_(atelierPropre_(d.nom, 80)), prenom = atelierCle_(atelierPropre_(d.prenom, 80)), classe = atelierCle_(atelierPropre_(d.classe, 80));
  if (!nom || !prenom || !classe) return atelierErreur_('IDENTITE', 'Écris ton nom, ton prénom et ta classe, comme lors de l\'envoi.');
  var ss = atelierClasseur_(), sh = ss.getSheetByName(ATELIER.ONGLET_RENDUS);
  var ligne = sh ? atelierLigne_(sh, idRendu) : 0;
  if (!ligne) return atelierErreur_('INTROUVABLE', 'Ce travail n\'a pas été trouvé chez le professeur.');
  var L = sh.getRange(ligne, 1, 1, ENTETES_ATELIER.length).getValues()[0];
  if (atelierCle_(L[COL_AT.nom - 1]) !== nom || atelierCle_(L[COL_AT.prenom - 1]) !== prenom || atelierCle_(L[COL_AT.classe - 1]) !== classe)
    return atelierErreur_('NON_CONCORDANT', 'Le nom, le prénom ou la classe ne correspondent pas à ce travail.');
  var j = {}; try { j = JSON.parse(String(L[COL_AT.retour - 1] || '{}')) || {}; } catch (x) { j = {}; }
  var generale = String(L[COL_AT.appreciation - 1] || '').trim(), note = atelierNote_(L[COL_AT.note - 1]);
  if (note === undefined) note = null;
  var app = j.appreciations && typeof j.appreciations === 'object' ? j.appreciations : {};
  if (!generale && note == null && !Object.keys(app).length) return { ok: true, corrige: false };
  var dt = L[COL_AT.dateRetour - 1], date = dt instanceof Date ? dt.toISOString() : (j.date || null);
  return { ok: true, corrige: true, retour: { appreciations: app, appreciation: generale, note: note, sur: 20, date: date } };
}

/* ── Menu « Sigma › Ateliers : définir la clé professeur » ───────────── */
function definirCleProfAteliers() {
  var ui = SpreadsheetApp.getUi();
  var r = ui.prompt('Clé professeur des ateliers',
    'Choisissez une clé secrète (au moins ' + ATELIER.CLE_MIN + ' caractères, sans espace).\n' +
    'La page « Corriger un travail rendu » vous la demandera une fois, sur chaque appareil où vous corrigez.\n' +
    'Ne la donnez à personne ; elle n\'est écrite nulle part sur le site.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  var cle = String(r.getResponseText() || '').trim();
  if (cle.length < ATELIER.CLE_MIN || /\s/.test(cle)) { ui.alert('Clé refusée : au moins ' + ATELIER.CLE_MIN + ' caractères, sans espace. Recommencez.'); return; }
  var props = PropertiesService.getScriptProperties();
  props.setProperty('ATELIER_CLE_PROF', cle);
  props.setProperty('ATELIER_CLE_ECHECS', '{}');
  ui.alert('Clé professeur enregistrée.\n\nSur la page « Corriger un travail rendu », touchez « Envoyer le retour à l\'élève » : la page vous demandera cette clé une seule fois.');
}
