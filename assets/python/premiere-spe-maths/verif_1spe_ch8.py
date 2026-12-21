"""Vérifications du carnet Python « Première spécialité · Chapitre 8 · Approcher π par la méthode d'Archimède ».

Ce fichier accompagne le carnet ch8-archimede-pi.ipynb. Basthon le charge automatiquement
quand on ouvre le carnet depuis le site (paramètre d'adresse module=) ; la
première cellule du carnet l'importe avec : from verif_1spe_ch8 import *

L'élève n'a pas besoin de le lire. Chaque cellule « Vérification » du carnet
appelle une seule fonction, par exemple verifier_cote_double(), qui affiche
« ✔ Juste : ... » ou un conseil précis pour corriger.
"""

__all__ = ['verifier_cote_double', 'verifier_cote_circonscrit', 'verifier_archimede']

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
# Les références n'utilisent que des racines carrées (cours, propriété 3.2) : jamais la valeur de π.
def _h(c):
    return _math.sqrt(1 - c ** 2 / 4)


def _double(c):
    return _math.sqrt(2 - 2 * _h(c))


def _archimede(k):
    N, c = 6, 1
    for i in range(k):
        c = _double(c)
        N = 2 * N
    return N, N * c / 2, N * c / _h(c) / 2


def _test_cote_double(cote_double):
    r = cote_double(_math.sqrt(3))
    _nombre_attendu(r, "cote_double(sqrt(3))")
    if _proche(r, _math.sqrt(1.5), 1e-9):
        _faux("cote_double(sqrt(3)) renvoie " + _ecrire(r) + " : h est une racine carrée, h = sqrt(1 - c**2/4) ; "
              "tu as utilisé 1 - c**2/4 sans la racine.")
    if not _proche(r, 1, 1e-9):
        _faux("le triangle équilatéral inscrit a des côtés de longueur √3 ; en doublant, on obtient l'hexagone régulier inscrit, "
              "de côté 1 : cote_double(sqrt(3)) doit renvoyer 1. Ta fonction renvoie " + _montre(r) + ".")
    r2 = cote_double(_math.sqrt(2))
    if _proche(r2, 2 - _math.sqrt(2), 1e-9):
        _faux("cote_double(sqrt(2)) renvoie " + _ecrire(r2) + " = 2 - 2h : c' est la racine carrée de 2 - 2h "
              "(propriété 3.2), sqrt(2 - 2*h).")
    if not _proche(r2, _double(_math.sqrt(2)), 1e-9):
        _faux("le carré inscrit a des côtés de longueur √2 : cote_double(sqrt(2)) doit renvoyer √(2 - √2) ≈ 0,765 "
              "(côté de l'octogone régulier inscrit). Ta fonction renvoie " + _montre(r2) + ".")
    return "cote_double(sqrt(3)) = 1 (triangle → hexagone) et cote_double(sqrt(2)) = √(2 - √2) ≈ 0,765 (carré → octogone)."


def verifier_cote_double():
    """Vérifie la fonction cote_double."""
    _verifier(_test_cote_double, ["cote_double"])


def _test_cote_circonscrit(cote_circonscrit):
    r = cote_circonscrit(_math.sqrt(2))
    _nombre_attendu(r, "cote_circonscrit(sqrt(2))")
    if _proche(r, _math.sqrt(2) * _h(_math.sqrt(2)), 1e-9):
        _faux("cote_circonscrit(sqrt(2)) renvoie " + _ecrire(r) + ", moins que le côté inscrit : on divise c par h, "
              "on ne multiplie pas (propriété 3.2).")
    if _proche(r, _math.sqrt(2) / (1 - 2 / 4), 1e-9):
        _faux("cote_circonscrit(sqrt(2)) renvoie " + _ecrire(r) + " : h = sqrt(1 - c**2/4), avec la racine carrée.")
    if not _proche(r, 2, 1e-9):
        _faux("le carré circonscrit au cercle de rayon 1 a des côtés de longueur 2 : cote_circonscrit(sqrt(2)) doit "
              "renvoyer 2. Ta fonction renvoie " + _montre(r) + ".")
    r3 = cote_circonscrit(_math.sqrt(3))
    if not _proche(r3, 2 * _math.sqrt(3), 1e-9):
        _faux("pour le triangle équilatéral (c = √3), h = 1/2 : cote_circonscrit(sqrt(3)) doit renvoyer 2√3 ≈ 3,464. "
              "Ta fonction renvoie " + _montre(r3) + ".")
    return "cote_circonscrit(sqrt(2)) = 2 (carré) et cote_circonscrit(sqrt(3)) = 2√3 ≈ 3,464 (triangle équilatéral)."


def verifier_cote_circonscrit():
    """Vérifie la fonction cote_circonscrit."""
    _verifier(_test_cote_circonscrit, ["cote_circonscrit"],
              aide={"division": "h ne vaut 0 que si c = 2 : teste ta fonction avec un côté c < 2."})


def _test_archimede(archimede):
    r = archimede(0)
    if not isinstance(r, tuple) or len(r) != 3:
        _faux("archimede(0) doit renvoyer trois nombres séparés par des virgules (return N, ..., ...). "
              "Ta fonction renvoie " + _montre(r) + ".")
    N, a, b = r
    if N != 6:
        _faux("archimede(0) part de l'hexagone sans doubler : le nombre de côtés renvoyé doit être 6. Ta fonction renvoie "
              + _montre(N) + ".")
    if _proche(a, 6, 1e-9) or _proche(b, 4 * _math.sqrt(3), 1e-9):
        _faux("archimede(0) renvoie les périmètres : il faut les demi-périmètres, N*c/2 et N*c/h/2, "
              "car p_N/2 < π < q_N/2 (3.1).")
    if not (_proche(a, 3, 1e-9) and _proche(b, 2 * _math.sqrt(3), 1e-9)):
        _faux("pour l'hexagone (c = 1), les demi-périmètres valent 3 et 2√3 ≈ 3,464 : archimede(0) doit renvoyer "
              "(6, 3.0, 3.464...). Ta fonction renvoie " + _montre(r) + ".")
    for k in [1, 2, 3, 4, 6]:
        rk = archimede(k)
        ok = isinstance(rk, tuple) and len(rk) == 3 and rk[0] == _archimede(k)[0] \
            and _proche(rk[1], _archimede(k)[1], 1e-9) and _proche(rk[2], _archimede(k)[2], 1e-9)
        if not ok:
            if isinstance(rk, tuple) and len(rk) == 3 and rk[0] != 6 * 2 ** k:
                _faux("archimede(" + str(k) + ") doit renvoyer le nombre de côtés 6 × 2^" + str(k) + " = "
                      + str(6 * 2 ** k) + " : N doit être doublé à chaque tour de boucle (N = 2 * N).")
            _faux("archimede(" + str(k) + ") ne donne pas les bons demi-périmètres. Dans la boucle, remplace c par "
                  "cote_double(c) ; après la boucle, calcule h avec le dernier côté c.")
    return "archimede(0) = (6, 3, 2√3) et archimede(4) = (96, 3,141031..., 3,142714...), comme dans le cours (3.3)."


def verifier_archimede():
    """Vérifie la fonction archimede."""
    _verifier(_test_archimede, ["archimede"],
              aide={"boucle": "La boucle for i in range(k) fait exactement k doublements."})


print("Vérifications prêtes. Tu peux commencer.")
