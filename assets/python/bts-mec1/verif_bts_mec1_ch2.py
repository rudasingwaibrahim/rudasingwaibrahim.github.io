"""Vérifications du carnet Python « BTS MEC 1re année · Chapitre 2 · Premiers programmes de chantier ».

Ce fichier accompagne le carnet ch2-programmes-chantier.ipynb. Basthon le charge automatiquement
quand on ouvre le carnet depuis le site (paramètre d'adresse module=) ; la
première cellule du carnet l'importe avec : from verif_bts_mec1_ch2 import *

L'élève n'a pas besoin de le lire. Chaque cellule « Vérification » du carnet
appelle une seule fonction, par exemple verifier_tarif(), qui affiche
« ✔ Juste : ... » ou un conseil précis pour corriger.
"""

__all__ = ['verifier_tarif', 'verifier_metre', 'verifier_doublement', 'verifier_dalle', 'verifier_graphique']

# ─────────────────────────────────────────────────────────────────────────────
# Mécanique commune des vérifications (elle ne concerne pas l'élève).
# Tout ce qui commence par _ reste invisible après « from ... import * ».
# ─────────────────────────────────────────────────────────────────────────────
import sys as _sys
import io as _io
import re as _re
import contextlib as _contextlib

# Encouragements (Sigma) : une phrase variée après chaque vérification.
import random as _random

_BRAVO = [
    "Bien raisonné !", "Tu vois, tu en es capable.", "Ta méthode est la bonne.",
    "Ton programme fonctionne : c'est toi qui l'as écrit.", "Bravo, tu as pris le temps de réfléchir.",
    "C'est juste : ton travail paie.", "Belle rigueur !", "Tu progresses, continue comme ça.",
    "Bien joué : étape par étape, tu y arrives.", "Excellent : le code et les maths vont ensemble.",
    "Juste ! Garde cette méthode, elle fonctionne.", "Tu as trouvé : la programmation, c'est aussi pour toi.",
    "Solide ! Ton raisonnement est clair.", "Bravo : la persévérance, ça marche.",
    "Réussi ! Et ce n'est pas de la chance.",
]
_COURAGE = [
    "Une erreur, c'est une étape : relis le conseil ci-dessus.", "Pas encore, mais tu cherches : c'est comme ça qu'on apprend.",
    "Ce n'est pas grave : corrige une ligne à la fois, puis relance.", "Tout le monde fait des erreurs en programmant. Continue.",
    "Chaque message d'erreur te rapproche du bon programme.", "Respire, relis ton code : la solution est à ta portée.",
    "Une erreur repérée aujourd'hui, c'est une erreur évitée demain.", "Garde confiance : le conseil te donne la piste.",
    "Courage : comprendre une erreur, c'est apprendre deux fois.", "Essaie ta fonction sur un petit exemple : ça aide souvent.",
    "Tu as le droit de te tromper : c'est comme ça qu'on progresse.", "Ne lâche rien : relance la vérification après ta correction.",
]


def _bravo():
    print("  ★ " + _random.choice(_BRAVO))


def _courage():
    print("  ➜ " + _random.choice(_COURAGE))

_LIMITE = 300000      # nombre de lignes exécutées avant de conclure à une boucle sans fin
_RETURN = ("Le return doit être aligné avec le mot for (ou while) : s'il est décalé à l'intérieur de la boucle, "
           "la fonction s'arrête dès le premier tour.")
_RETURN_OU = ("ou bien ton return est décalé à l'intérieur de la boucle : il doit être aligné avec le mot for, "
              "sinon la fonction s'arrête dès le premier tour.")


class _PasEncore(Exception):
    """Réponse fausse : le message explique pourquoi."""


class _TropLong(Exception):
    """Le code de l'élève tourne trop longtemps (boucle qui ne s'arrête pas)."""


def _faux(message):
    raise _PasEncore(message)


def _montre(r):
    """Écrit pour un élève la valeur obtenue."""
    if r is Ellipsis:
        return "... (il reste des ... à remplacer)"
    if r is None:
        return "None, c'est-à-dire rien (as-tu oublié le return, ou l'as-tu placé à l'intérieur de la boucle ?)"
    if isinstance(r, str):
        return '"' + r + '"'
    if callable(r):
        return "une fonction, et non un nombre (as-tu oublié les parenthèses ?)"
    return repr(r)


def _nombre(x):
    """Écrit un nombre attendu sans décimales inutiles."""
    x = float(x)
    if x == int(x):
        return str(int(x))
    return repr(round(x, 10))


def _est_nombre(x):
    return isinstance(x, (int, float)) and not isinstance(x, bool)


def _proche(x, y, tol=1e-9):
    if not _est_nombre(x):
        return False
    try:
        return abs(x - y) <= tol * max(1, abs(y))
    except Exception:
        return False


def _contient_points(code):
    """True si le code d'une fonction contient encore ... (Ellipsis)."""
    for c in code.co_consts:
        if c is Ellipsis:
            return True
        if hasattr(c, "co_consts") and _contient_points(c):
            return True
    return False


def _sortie(f, *valeurs):
    """Appelle f(*valeurs) et renvoie (ce que f renvoie, ce que f affiche)."""
    tampon = _io.StringIO()
    with _contextlib.redirect_stdout(tampon):
        r = f(*valeurs)
    return r, tampon.getvalue()


def _executer(test, objets, g):
    """Lance le test en comptant les lignes exécutées dans le code de l'élève."""
    compte = [0]

    def locale(frame, evenement, arg):
        if evenement == "line":
            compte[0] += 1
            if compte[0] > _LIMITE:
                raise _TropLong()
        return locale

    def globale(frame, evenement, arg):
        if frame.f_globals is g:
            return locale
        return None

    ancien = _sys.gettrace()
    _sys.settrace(globale)
    try:
        return test(*objets)
    finally:
        _sys.settrace(ancien)


def _nom_inconnu(e):
    nom = getattr(e, "name", None)
    if not nom:
        m = _re.search(r"'([^']+)'", str(e))
        nom = m.group(1) if m else "?"
    return nom


def _verifier(test, noms, aide=None):
    """Cherche les noms de l'élève dans le carnet, lance le test, affiche le bilan."""
    aide = aide or {}
    try:
        g = _sys._getframe(2).f_globals
    except Exception:
        import __main__
        g = vars(__main__)
    objets = []
    for nom in noms:
        if nom not in g:
            print("✘ Pas encore : Python ne connaît pas encore « " + nom + " ».")
            print("  → Exécute d'abord la cellule où tu as écrit " + nom
                  + " (Maj + Entrée), puis relance cette vérification.")
            _courage()
            return
        obj = g[nom]
        if obj is Ellipsis:
            print("✘ Pas encore : « " + nom + " » vaut encore ... .")
            print("  → Remplace les ... par ta réponse, exécute la cellule, puis relance cette vérification.")
            _courage()
            return
        code = getattr(obj, "__code__", None)
        if code is not None and _contient_points(code):
            print("✘ Pas encore : il reste des ... à remplacer dans ta fonction " + nom + ".")
            print("  → Remplace chaque ... par ton code, exécute la cellule de ta fonction,"
                  " puis relance cette vérification.")
            _courage()
            return
        objets.append(obj)
    try:
        bilan = _executer(test, objets, g)
    except _PasEncore as e:
        print("✘ Pas encore : " + str(e))
        _courage()
        return
    except _TropLong:
        print("✘ Pas encore : ta fonction ne s'arrête pas (sa boucle a fait des centaines de milliers de tours).")
        print("  → " + aide.get("boucle", "Vérifie ta boucle while : la variable testée doit changer à chaque "
                                          "tour, pour que la condition finisse par devenir fausse."))
        _courage()
        return
    except NameError as e:
        nom = _nom_inconnu(e)
        print("✘ Pas encore : ta fonction utilise le nom « " + nom + " », que Python ne connaît pas.")
        print("  → Vérifie son orthographe (Python distingue majuscules et minuscules). "
              "Si c'est une fonction écrite plus haut dans le carnet, exécute d'abord sa cellule.")
        _courage()
        return
    except ZeroDivisionError:
        print("✘ Pas encore : ta fonction divise par 0, ce qui est impossible.")
        print("  → " + aide.get("division", "Repère la division (/, // ou %) dont le diviseur vaut 0."))
        _courage()
        return
    except IndexError:
        print("✘ Pas encore : ta fonction demande un élément de la liste qui n'existe pas (indice trop grand).")
        print("  → " + aide.get("indice", "Les indices d'une liste de longueur n vont de 0 à n - 1."))
        _courage()
        return
    except RecursionError:
        print("✘ Pas encore : ta fonction s'appelle elle-même sans jamais s'arrêter.")
        _courage()
        return
    except TypeError as e:
        texte = str(e)
        if "ellipsis" in texte.lower():
            print("✘ Pas encore : il reste des ... à remplacer (Python ne sait pas calculer avec ...).")
        elif "NoneType" in texte:
            print("✘ Pas encore : un calcul utilise une valeur vide (None).")
            print("  → Une de tes fonctions ne renvoie rien : vérifie qu'elle se termine par un return.")
        else:
            print("✘ Pas encore : ta fonction fait un calcul impossible "
                  "(par exemple avec un texte au lieu d'un nombre).")
            print("  → " + aide.get("calcul", "Relis chaque ligne de ta fonction : chaque calcul doit porter sur des nombres."))
        _courage()
        return
    except Exception:
        print("✘ Pas encore : ta fonction s'arrête sur une erreur.")
        print("  → Appelle ta fonction toute seule dans une nouvelle cellule (par exemple avec un petit nombre)"
              " pour voir le message de Python, puis relis ton code ligne par ligne.")
        _courage()
        return
    print("✔ Juste : " + bilan)
    _bravo()


# ─────────────────────────────────────────────────────────────────────────────
# Outils communs des vérifications (cachés).
# ─────────────────────────────────────────────────────────────────────────────
import math as _math
import random as _hasard_mod


def _booleen(r, appel, conseil=""):
    if r is not True and r is not False:
        _faux(appel + " doit renvoyer True ou False. Ta fonction renvoie " + _montre(r) + ". " + conseil)


def _affichage(f, *valeurs):
    """Appelle f(*valeurs) et renvoie la liste des lignes affichées (sans les lignes vides)."""
    r, texte = _sortie(f, *valeurs)
    return [ligne.strip() for ligne in texte.split("\n") if ligne.strip() != ""]


def _nombre_attendu(r, appel):
    if r is Ellipsis or r is None or not _est_nombre(r):
        _faux(appel + " doit renvoyer un nombre. Ta fonction renvoie " + _montre(r) + ".")


def _est_liste(r, appel):
    if not isinstance(r, list):
        _faux(appel + " doit renvoyer une liste, écrite entre crochets [ ]. Ta fonction renvoie " + _montre(r) + ".")


def _listes_proches(r, attendu, tol=1e-9):
    if not isinstance(r, list) or len(r) != len(attendu):
        return False
    for i in range(len(r)):
        if not _proche(r[i], attendu[i], tol):
            return False
    return True


class _Graine:
    """Rend le hasard reproductible pendant un test, puis rend au module random son état."""
    def __init__(self, graine):
        self.graine = graine

    def __enter__(self):
        self.etat = _hasard_mod.getstate()
        _hasard_mod.seed(self.graine)

    def __exit__(self, *a):
        _hasard_mod.setstate(self.etat)
        return False


def _ecrire(x, chiffres=6):
    """Écrit un nombre arrondi pour un message."""
    if isinstance(x, int):
        return str(x)
    return repr(round(x, chiffres)).replace(".", ",")

# ─────────────────────────────────────────────────────────────────────────────
# Vérifications du carnet (une fonction par cellule « Vérification »).
# ─────────────────────────────────────────────────────────────────────────────
def _test_tarif(tarif_livraison):
    for s, v in [(50, 50), (100, 50), (101, 80), (250, 80), (300, 80), (301, 120), (1000, 120)]:
        r = tarif_livraison(s)
        if r != v:
            if s == 300:
                _faux("tarif_livraison(300) doit renvoyer 80 : la condition est s <= 300 (300 compris). Ta fonction renvoie " + _montre(r) + ".")
            if s > 300:
                _faux("Au-delà de 300 m², la livraison coûte 120 € : le bloc else doit renvoyer 120. tarif_livraison(" + str(s)
                      + ") renvoie " + _montre(r) + ".")
            _faux("tarif_livraison(" + str(s) + ") doit renvoyer " + str(v) + ". Ta fonction renvoie " + _montre(r)
                  + ". La deuxième condition est s <= 300.")
    return "50 € jusqu'à 100 m², 80 € jusqu'à 300 m² (compris), 120 € au-delà."


def verifier_tarif():
    """Vérifie tarif_livraison."""
    _verifier(_test_tarif, ["tarif_livraison"])


def _test_metre(metre_total):
    r = metre_total([5, 3, 5, 3])
    _nombre_attendu(r, "metre_total([5, 3, 5, 3])")
    if r == 3:
        _faux("metre_total([5, 3, 5, 3]) renvoie 3 : total garde seulement la dernière longueur. "
              "Un accumulateur ajoute chaque longueur à ce qu'il contient déjà : total = total + L.")
    if r == 17:
        _faux("metre_total([5, 3, 5, 3]) renvoie 17 au lieu de 16 : l'accumulateur part de 0 (total = 0).")
    if r != 16:
        _faux("metre_total([5, 3, 5, 3]) doit renvoyer 16. Ta fonction renvoie " + _montre(r) + ".")
    if not _proche(metre_total([5.2, 3.8, 5.2, 3.8, 2.4]), 20.4, 1e-9):
        _faux("metre_total([5.2, 3.8, 5.2, 3.8, 2.4]) doit renvoyer environ 20,4.")
    if metre_total([]) != 0:
        _faux("metre_total([]) doit renvoyer 0 (aucun mur).")
    return "metre_total([5.2, 3.8, 5.2, 3.8]) = 18 m (aux arrondis des flottants près)."


def verifier_metre():
    """Vérifie metre_total."""
    _verifier(_test_metre, ["metre_total"])


def _doubl(c, t):
    cible = 2 * c
    n = 0
    while c < cible:
        c = c * (1 + t / 100)
        n = n + 1
    return n


def _test_doublement(annees_doublement):
    r = annees_doublement(100, 4)
    _nombre_attendu(r, "annees_doublement(100, 4)")
    if r == 0:
        _faux("annees_doublement(100, 4) renvoie 0 : le compteur n n'augmente pas. Ajoute n = n + 1 dans la boucle.")
    if r == 25:
        _faux("annees_doublement(100, 4) renvoie 25 : tu ajoutes 4 € par an. Une hausse de 4 % multiplie le coût par "
              "1 + taux / 100 : cout = cout * (1 + taux / 100).")
    if r != 18:
        _faux("annees_doublement(100, 4) doit renvoyer 18 (1,04¹⁷ < 2 ⩽ 1,04¹⁸). Ta fonction renvoie " + _montre(r)
              + ". À chaque tour : cout = cout * (1 + taux / 100) et n = n + 1.")
    for c, t in [(1000, 5), (2500, 3), (80, 10)]:
        if annees_doublement(c, t) != _doubl(c, t):
            _faux("annees_doublement(" + str(c) + ", " + str(t) + ") doit renvoyer " + str(_doubl(c, t)) + ".")
    return "18 ans à 4 % par an ; 15 ans à 5 % ; 24 ans à 3 %."


def verifier_doublement():
    """Vérifie annees_doublement."""
    _verifier(_test_doublement, ["annees_doublement"],
              aide={"boucle": "La boucle ne s'arrête pas : le coût doit augmenter à chaque tour, cout = cout * (1 + taux / 100), "
                              "et le compteur aussi, n = n + 1."})


def _test_dalle(volume_dalle, prix_beton):
    v = volume_dalle(5, 4, 0.2)
    _nombre_attendu(v, "volume_dalle(5, 4, 0.2)")
    if not _proche(v, 4, 1e-9):
        _faux("volume_dalle(5, 4, 0.2) doit renvoyer 4 (5 × 4 × 0,2). Ta fonction renvoie " + _montre(v)
              + ". Le volume d'un pavé est L * l * e.")
    if not _proche(volume_dalle(8, 5, 0.15), 6, 1e-9):
        _faux("volume_dalle(8, 5, 0.15) doit renvoyer 6.")
    p, texte = _sortie(prix_beton, 8, 5, 0.15, 118)
    if p is None:
        _faux("prix_beton ne renvoie rien (elle affiche peut-être le résultat avec print) : termine-la par return.")
    _nombre_attendu(p, "prix_beton(8, 5, 0.15, 118)")
    if not _proche(p, 708, 1e-6):
        _faux("prix_beton(8, 5, 0.15, 118) doit renvoyer 708 (6 m³ × 118 €). Ta fonction renvoie " + _montre(p) + ".")
    return "volume_dalle(5, 4, 0.2) = 4 m³ (contrôle réussi) ; prix_beton(8, 5, 0.15, 118) = 708 €."


def verifier_dalle():
    """Vérifie volume_dalle et prix_beton."""
    _verifier(_test_dalle, ["volume_dalle", "prix_beton"])


def _test_graphique(x, y):
    _est_liste(y, "y")
    if len(y) != 11:
        _faux("y doit contenir 11 coûts, un pour chaque surface de x. Elle en contient " + str(len(y)) + ".")
    if y[0] == 95:
        _faux("Pour s = 0, le coût est 500 € (le coût fixe) : y.append(500 + 95 * s).")
    if not _listes_proches(y, [500 + 95 * s for s in range(0, 101, 10)]):
        _faux("y doit valoir [500, 1450, 2400, …, 10000]. Dans la boucle : y.append(500 + 95 * s).")
    return "11 points de (0 ; 500) à (100 ; 10 000) : la courbe est une droite (coût affine)."


def verifier_graphique():
    """Vérifie les listes x et y du graphique."""
    _verifier(_test_graphique, ["x", "y"])


print("Vérifications prêtes. Tu peux commencer.")
