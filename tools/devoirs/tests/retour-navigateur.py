#!/usr/bin/env python3
"""Retour du professeur dans les carnets : essai de bout en bout dans un navigateur sans fenêtre (Playwright, Chromium).
Usage : python3 tools/devoirs/tests/retour-navigateur.py [dossier du site construit=/tmp/coord-preview]
- lance le faux serveur Apps Script (fake-server.js : Code.gs + Atelier.gs avec des bouchons) et un serveur statique ;
- les requêtes vers l'adresse /exec du site (devoirs_url) sont détournées vers le faux serveur ;
- élève : envoi du carnet, « Voir le retour » (pas encore corrigé, identité fausse, réseau coupé, script pas à jour, retour affiché),
  rouverture du fichier téléchargé sur un autre appareil ;
- professeur : correction (barème proposé, note calculée, brouillon), corrigé, clé fausse puis juste, envoi du retour ;
- 1280×800 et 390×844, thème clair et sombre : aucune erreur de console du site, aucun débordement horizontal.
Un seul navigateur à la fois. Code de sortie 1 au moindre échec."""
import json, os, subprocess, sys, time, urllib.request, socket, re, tempfile
from playwright.sync_api import sync_playwright

SITE = sys.argv[1] if len(sys.argv) > 1 else '/tmp/coord-preview'
ICI = os.path.dirname(os.path.abspath(__file__))
P_FAUX, P_SITE = 8861, 8862
CLE = 'cle-essai-navigateur-7'
ELEVE = {'nom': 'Lefèvre', 'prenom': 'Anaïs', 'classe': 'Seconde 219'}
echecs, n = [], 0


def ok(cond, nom):
    global n
    n += 1
    print(('  ok  ' if cond else '  ÉCHEC  ') + nom)
    if not cond: echecs.append(nom)


def attendre(port):
    for _ in range(100):
        try: socket.create_connection(('127.0.0.1', port), 0.2).close(); return
        except OSError: time.sleep(0.1)
    raise SystemExit('port %d injoignable' % port)


def ctl(q): return json.loads(urllib.request.urlopen('http://127.0.0.1:%d/__control?%s' % (P_FAUX, q)).read())


faux = subprocess.Popen(['node', os.path.join(ICI, 'fake-server.js'), str(P_FAUX)], stdout=subprocess.DEVNULL)
stat = subprocess.Popen([sys.executable, '-m', 'http.server', str(P_SITE), '--bind', '127.0.0.1', '--directory', SITE], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
attendre(P_FAUX); attendre(P_SITE)
BASE = 'http://127.0.0.1:%d' % P_SITE
coupe = {'on': False}


def vers_faux(route):
    """l'adresse /exec du professeur → faux serveur (comme script.googleusercontent.com : CORS ouvert)"""
    if coupe['on']: return route.abort()
    rq = route.request
    try:
        r = urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:%d/exec' % P_FAUX, data=(rq.post_data or '').encode('utf-8') if rq.method == 'POST' else None, method=rq.method, headers={'Content-Type': 'text/plain'}), timeout=20)
        route.fulfill(status=200, body=r.read(), headers={'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'})
    except Exception:
        route.abort()


ETAT = {'format': 'sigma-atelier-travail', 'v': 1, 'atelier': 'carnet-seconde-ch1', 'version': 1, 'cellules': {
    'calc': {'ok': True, 'statut': 'seul', 'essais': 0, 'reponse': '0,23'},
    'tableur': {'ok': True, 'statut': 'aide', 'essais': 2, 'niveau': 5, 'jum': {'essais': 1}},
    'interdite-a': {'ok': True, 'statut': 'aide', 'essais': 1, 'niveau': 2, 'reponse': '-4', 'jum': {'ok': True, 'essais': 0}},
    'conjecture': {'texte': 'Le calcul est impossible quand le dénominateur vaut 0.', 'fait': True},
    'python-a': {'code': 'def A(x):\n    return x - 1 / x + 4\n', 'essais': 2, 'niveau': 2}}}


def contexte(b, w, h, theme='dark', etat=True):
    c = b.new_context(viewport={'width': w, 'height': h}, has_touch=w < 500, accept_downloads=True)
    c.route('**/fonts.g*/**', lambda r: r.abort())
    c.route('https://script.google.com/**', vers_faux)
    init = "try{localStorage.setItem('sigma-theme','%s');localStorage.setItem('sigma-appareil','perso');" % theme
    if etat: init += "if(!localStorage.getItem('sigma-atelier-v1:carnet-seconde-ch1'))localStorage.setItem('sigma-atelier-v1:carnet-seconde-ch1',%s);" % json.dumps(json.dumps(ETAT))
    c.add_init_script(init + "}catch(e){}")
    return c


def page(c, chemin, erreurs):
    p = c.new_page()
    p.on('console', lambda m: erreurs.append(m.text) if m.type == 'error' else None)
    p.on('pageerror', lambda e: erreurs.append('pageerror ' + str(e)))
    p.goto(BASE + chemin); p.wait_for_timeout(900)
    return p


def site(erreurs):  # erreurs du site seulement (pas les coupures réseau voulues ni Pyodide absent de l'aperçu)
    return [e for e in erreurs if 'ERR_FAILED' not in e and 'Failed to load resource' not in e]


def identite(p):
    f = p.locator('form.atl-ident')
    f.locator('[name=nom]').fill(ELEVE['nom']); f.locator('[name=prenom]').fill(ELEVE['prenom']); f.locator('[name=classe]').fill(ELEVE['classe'])


with sync_playwright() as pw:
    b = pw.chromium.launch()
    print('Élève : envoi du carnet')
    err = []
    c1 = contexte(b, 1280, 800)
    p = page(c1, '/carnet/seconde-ch1/', err)
    ok(not p.locator('[data-retour-zone]').is_visible(), 'avant l\'envoi : pas de bouton « Voir le retour »')
    identite(p)
    p.click('[data-envoyer]'); p.wait_for_function("document.querySelector('[data-envoi-etat]').textContent.includes('transmis')", timeout=15000)
    lignes = ctl('atelier=1')
    ok(len(lignes) == 2, 'une ligne dans « Ateliers — rendus »')
    idr, donnees = lignes[1][11], json.loads(lignes[1][12])
    ok(donnees.get('idRendu') == idr and donnees.get('rendu', {}).get('id') == idr, 'identifiant du rendu écrit dans le travail envoyé (fichier et colonne JSON)')
    etat_local = json.loads(p.evaluate("localStorage.getItem('sigma-atelier-v1:carnet-seconde-ch1')"))
    ok(etat_local.get('rendu', {}).get('id') == idr, 'identifiant du rendu gardé sur l\'appareil')
    ok(p.locator('[data-voir-retour]').is_visible(), 'après l\'envoi : bouton « Voir le retour du professeur »')

    print('Élève : retour pas encore disponible')
    p.click('[data-voir-retour]'); p.wait_for_function("!document.querySelector('[data-voir-retour]').disabled", timeout=10000)
    ok('pas encore corrigé' in p.inner_text('[data-retour-etat]'), 'pas encore corrigé → message clair')
    with p.expect_download() as dl:
        p.click('[data-telecharger]')
    fichier = os.path.join(tempfile.mkdtemp(), 'travail.html'); dl.value.save_as(fichier)
    ok(idr in open(fichier, encoding='utf-8').read(), 'identifiant du rendu contenu dans le fichier téléchargé')

    print('Professeur : correction')
    errP = []
    c2 = contexte(b, 1280, 800, 'light', etat=False)
    q = page(c2, '/atelier/corriger/', errP)
    ok(q.locator('[data-corr-carnets] button').count() >= 1, 'corrigés des carnets proposés sans travail ouvert')
    q.locator('.atl-corr details.atl-aide summary').click()
    q.fill('[data-corr-json]', json.dumps(donnees)); q.click('[data-corr-coller]'); q.wait_for_selector('.corr-ap')
    aps = q.locator('.corr-ap')
    ok(aps.count() == 7, 'zone « Appréciation » sous les 7 étapes (%d)' % aps.count())
    pts = q.eval_on_selector_all('.corr-ap [data-p]', 'l => l.map(x => x.value)')
    ok(pts == ['2', '1', '1.5', '0', '2', '0', '0'], 'barème proposé selon le statut (sans aide 2, à consolider 1, avec aide 1,5, non fait 0, rédigée 2) : %s' % pts)
    ok(q.input_value('[data-note]') == '9.5', 'note sur 20 calculée : 6,5/14 → 9,5 (%s)' % q.input_value('[data-note]'))
    ok(q.input_value('[data-id]') == idr, 'identifiant du rendu repris du travail')
    a0 = q.locator('.corr-ap').nth(0)
    a0.locator('[data-phrase]').click()
    ok('Bravo' in a0.locator('[data-t]').input_value(), '« Phrase type » : appréciation positive selon le statut')
    a3 = q.locator('.corr-ap').nth(3)
    a3.locator('[data-st]').select_option('aide'); a3.locator('[data-t]').fill('Bien vu, avec l\'aide : refais le jumeau seul.')
    ok(a3.locator('[data-p]').input_value() == '1.5', 'statut changé → points proposés de nouveau')
    q.locator('.corr-ap').nth(6).locator('[data-p]').fill('0.5')
    ok(q.input_value('[data-note]') == '12', 'note recalculée (8,5/14 → 12) : %s' % q.input_value('[data-note]'))
    q.fill('[data-note]', '13'); q.fill('[data-gen]', 'Beau travail, Anaïs : continue ainsi !')
    ok('modifiée à la main' in q.inner_text('[data-note-etat]'), 'note modifiable à la main')

    print('Professeur : corrigé')
    q.click('[data-corr-corrige]'); q.wait_for_timeout(500)
    sols = q.locator('.corr-sol:not([hidden])')
    ok(sols.count() == 7, 'corrigé affiché sous chaque étape (%d)' % sols.count())
    txt = q.inner_text('.atl-corr')
    ok('=(A2-1)/(A2+4)' in txt and '#DIV/0!' in txt and '=A21+1' in txt, 'tableur : formules cellule par cellule avec valeurs (dont #DIV/0!)')
    ok('# on définit la fonction A' in txt and 'if x + 4 == 0:' in txt and '# on teste si le dénominateur est nul' in txt, 'Python : programme complet commenté')
    ok('Exercice jumeau' in txt and '=(A2+5)/(2*A2-6)' in txt, 'exercice jumeau : consigne, formules, solution')
    q.click('[data-corr-corrige]')
    ok(q.locator('.corr-sol:not([hidden])').count() == 0, '« Masquer le corrigé »')

    print('Professeur : envoi du retour (clé)')
    ctl('cle=')  # pas encore définie
    q.fill('[data-cle]', CLE); q.click('[data-envoyer-retour]'); q.wait_for_function("!document.querySelector('[data-envoyer-retour]').disabled")
    ok('pas encore définie' in q.inner_text('[data-retour-etat]'), 'clé non définie dans la feuille → consigne du menu Sigma')
    ctl('cle=' + CLE)
    q.fill('[data-cle]', 'mauvaise-cle'); q.click('[data-envoyer-retour]'); q.wait_for_function("!document.querySelector('[data-envoyer-retour]').disabled")
    ok('incorrecte' in q.inner_text('[data-retour-etat]'), 'clé fausse → refus, clé redemandée')
    ok(q.evaluate("localStorage.getItem('sigma-corriger-cle')") is None, 'clé fausse non gardée')
    ctl('ancien=1')
    q.fill('[data-cle]', CLE); q.click('[data-envoyer-retour]'); q.wait_for_function("!document.querySelector('[data-envoyer-retour]').disabled")
    ok('pas à jour' in q.inner_text('[data-retour-etat]'), 'script pas à jour → message clair pour le professeur')
    ctl('ancien=0')
    q.click('[data-envoyer-retour]'); q.wait_for_function("!document.querySelector('[data-envoyer-retour]').disabled")
    ok('Retour envoyé' in q.inner_text('[data-retour-etat]'), 'clé juste → retour envoyé')
    ok(q.evaluate("localStorage.getItem('sigma-corriger-cle')") == json.dumps(CLE), 'clé gardée sur l\'appareil du professeur')
    L = ctl('atelier=1')[1]
    ok(L[13] == 'Beau travail, Anaïs : continue ainsi !' and L[14] == 13 and L[15] and json.loads(L[16])['appreciations']['interdite-b']['texte'].startswith('Bien vu'), 'feuille : Appréciation, Note, Date du retour, Retour (JSON)')
    q.reload(); q.wait_for_timeout(600)
    q.locator('.atl-corr details.atl-aide summary').click()
    q.fill('[data-corr-json]', json.dumps(donnees)); q.click('[data-corr-coller]'); q.wait_for_selector('.corr-ap')
    ok('Brouillon repris' in q.inner_text('[data-retour-etat]') and q.input_value('[data-note]') == '13' and q.locator('[data-cle]').count() == 0, 'page rouverte : brouillon repris, clé non redemandée')
    ok(not site(errP), 'professeur : aucune erreur de console du site %s' % site(errP)[:3])

    print('Élève : lecture du retour')
    p.click('[data-voir-retour]'); p.wait_for_selector('.atl-rp--bilan', timeout=10000)
    ok('13' in p.inner_text('.atl-rp-note') and 'Beau travail' in p.inner_text('[data-retour-bilan]'), 'note et appréciation générale affichées')
    ok(p.locator('section[data-cellule="interdite-b"] .atl-rp').count() == 1 and 'refais le jumeau' in p.inner_text('section[data-cellule="interdite-b"] .atl-rp'), 'appréciation affichée sous l\'exercice')
    ok(p.locator('.atl-rp').count() == 8, 'une carte par exercice noté + le bilan (%d)' % p.locator('.atl-rp').count())
    p.locator('form.atl-ident [name=prenom]').fill('Paul'); p.click('[data-voir-retour]'); p.wait_for_function("!document.querySelector('[data-voir-retour]').disabled")
    ok('ne correspondent pas' in p.inner_text('[data-retour-etat]'), 'identité fausse → refus clair')
    identite(p)
    coupe['on'] = True
    p.click('[data-voir-retour]'); p.wait_for_function("!document.querySelector('[data-voir-retour]').disabled")
    ok('Pas de connexion' in p.inner_text('[data-retour-etat]'), 'réseau coupé → message clair')
    coupe['on'] = False
    ctl('ancien=1'); p.click('[data-voir-retour]'); p.wait_for_function("!document.querySelector('[data-voir-retour]').disabled"); ctl('ancien=0')
    ok('pas encore activé' in p.inner_text('[data-retour-etat]'), 'script pas à jour → message (élève et professeur)')
    ok(not site(err), 'élève : aucune erreur de console du site %s' % site(err)[:3])
    c1.close(); c2.close()

    print('Élève : autre appareil (fichier téléchargé)')
    err3 = []
    c3 = contexte(b, 390, 844, 'light', etat=False)
    r = page(c3, '/carnet/seconde-ch1/', err3)
    ok(not r.locator('[data-retour-zone]').is_visible(), 'appareil neuf : rien à demander')
    r.set_input_files('[data-atl-ouvrir]', fichier); r.wait_for_timeout(400)
    ok(r.locator('[data-voir-retour]').is_visible(), 'fichier rouvert : bouton « Voir le retour du professeur »')
    r.click('[data-voir-retour]'); r.wait_for_selector('.atl-rp--bilan', timeout=10000)
    ok('13' in r.inner_text('.atl-rp-note'), 'retour lu depuis un autre appareil (identité reprise du fichier)')
    ok(r.evaluate('document.documentElement.scrollWidth') <= 390, 'téléphone : pas de débordement horizontal')
    ok(not site(err3), 'aucune erreur de console du site %s' % site(err3)[:3])
    c3.close()

    print('Affichage : 1280×800 et 390×844, clair et sombre')
    for w, h in [(1280, 800), (390, 844)]:
        for th in ['light', 'dark']:
            e4 = []
            c = contexte(b, w, h, th, etat=False)
            s = page(c, '/atelier/corriger/', e4)
            s.locator('.atl-corr details.atl-aide summary').click()
            s.fill('[data-corr-json]', json.dumps(donnees)); s.click('[data-corr-coller]'); s.wait_for_selector('.corr-ap')
            s.click('[data-corr-corrige]'); s.wait_for_timeout(700)
            s.locator('[data-corr-carnets] button').first.click(); s.wait_for_timeout(300)
            larg = s.evaluate('document.documentElement.scrollWidth')
            s.screenshot(path='/tmp/corriger-%d-%s.png' % (w, th), full_page=False)
            s2 = page(c, '/carnet/seconde-ch1/', e4)
            larg2 = s2.evaluate('document.documentElement.scrollWidth')
            ok(larg <= w and larg2 <= w and not site(e4), '%d×%d %s : correction + carnet, largeur %d/%d, erreurs %s' % (w, h, th, larg, larg2, site(e4)[:2]))
            c.close()
    b.close()

faux.terminate(); stat.terminate()
print('\n%d/%d vérifications réussies' % (n - len(echecs), n))
sys.exit(1 if echecs else 0)
