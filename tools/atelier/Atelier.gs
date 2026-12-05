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
   - tient à jour l'onglet « Ateliers — par activité » (choix d'un atelier → ses rendus ; tableau récapitulatif).
   Aucune donnée n'est transmise ailleurs ; aucun courriel n'est envoyé.

   Contrat (POST, corps JSON en text/plain) :
     { action: "atelier-rendre", atelier, version, titre, url, nom, prenom, classe, idRendu, horodatage,
       bilan: { reussies, total, redigees, aRediger }, detail, travail: {…}, fichier: "<!DOCTYPE html>…" }
   Réponse : { ok: true, idRendu, dejaRecu, lien } ou { ok: false, code, message }
     codes : REQUETE, TAILLE, ATELIER, IDENTITE, CLASSE, OCCUPE, SERVEUR.
   ═══════════════════════════════════════════════════════════════════ */

var ATELIER = {
  VERSION: '1.0',
  ONGLET_RENDUS: 'Ateliers — rendus',
  ONGLET_VUE: 'Ateliers — par activité',
  DOSSIER: 'Σ Sigma — Ateliers rendus',
  TAILLE_MAX: 3000000,      /* caractères : carnet complet, image comprise */
  JSON_CELLULE_MAX: 45000,  /* une cellule Google Sheets contient au plus 50 000 caractères */
  NOM_MAX: 40,
  CLASSE_MAX: 30,
  CSP: '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:">'
};
var ENTETES_ATELIER = ['Horodatage', 'Atelier', 'Titre', 'Classe', 'Nom', 'Prénom', 'Étapes réussies', 'Sur',
  'Réponses rédigées', 'Détail', 'Fichier du carnet', 'Identifiant du rendu', 'Données (JSON)'];

/* ── Point d'entrée (appelé par doPost de Code.gs) ───────────────────── */
function atelierDoPost_(brut) {
  try {
    if (!brut || brut.length > ATELIER.TAILLE_MAX) return atelierSortie_(atelierErreur_('TAILLE', 'Travail trop volumineux : télécharge-le et dépose le fichier sur l\'ENT ou sur Pronote.'));
    var d;
    try { d = JSON.parse(brut); } catch (x) { return atelierSortie_(atelierErreur_('REQUETE', 'Envoi illisible.')); }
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
  }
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
  var msg = 'Atelier de code prêt : onglets « ' + ATELIER.ONGLET_RENDUS + ' » et « ' + ATELIER.ONGLET_VUE + ' », dossier Drive « ' + ATELIER.DOSSIER + ' ».\n\n' +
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
