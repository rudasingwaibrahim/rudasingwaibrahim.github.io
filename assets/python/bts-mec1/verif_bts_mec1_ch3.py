"""Vérifications du carnet Python « BTS MEC 1re année · Chapitre 3 · Métrés, volumes de béton et toitures ».

Ce fichier accompagne le carnet ch3-metres-volumes.ipynb. Basthon le charge automatiquement
quand on ouvre le carnet depuis le site (paramètre d'adresse module=) ; la
première cellule du carnet l'importe avec : from verif_bts_mec1_ch3 import *

L'élève n'a pas besoin de le lire. Chaque cellule « Vérification » du carnet
appelle une seule fonction, par exemple verifier_trapeze(), qui affiche
« ✔ Juste : ... » ou un conseil précis pour corriger.
"""

__all__ = ['verifier_trapeze', 'verifier_murs', 'verifier_poteaux', 'verifier_tronc', 'verifier_toiture']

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
def _test_trapeze(aire_trapeze):
    r = aire_trapeze(2, 1, 0.15)
    _nombre_attendu(r, "aire_trapeze(2, 1, 0.15)")
    if _proche(r, 0.45):
        _faux("aire_trapeze(2, 1, 0.15) renvoie 0,45 : il manque la division par 2 (demi-somme des bases) : (B + b) * h / 2.")
    if not _proche(r, 0.225, 1e-9):
        _faux("aire_trapeze(2, 1, 0.15) doit renvoyer 0,225. Ta fonction renvoie " + _montre(r)
              + ". Mets des parenthèses autour de la somme des bases : (B + b) * h / 2.")
    if not _proche(aire_trapeze(5, 3, 2), 8, 1e-9):
        _faux("aire_trapeze(5, 3, 2) doit renvoyer 8.")
    return "aire_trapeze(2, 1, 0.15) = 0,225 m² et aire_trapeze(5, 3, 2) = 8."


def verifier_trapeze():
    """Vérifie aire_trapeze."""
    _verifier(_test_trapeze, ["aire_trapeze"])


def _test_murs(surface_murs):
    r = surface_murs(8.4, 5.6, 2.7, [])
    _nombre_attendu(r, "surface_murs(8.4, 5.6, 2.7, [])")
    if not _proche(r, 75.6, 1e-9):
        _faux("Sans ouverture, surface_murs(8.4, 5.6, 2.7, []) doit renvoyer 75,6 : périmètre 2 * (L + l) multiplié par la hauteur H. "
              "Ta fonction renvoie " + _montre(r) + ".")
    r = surface_murs(8.4, 5.6, 2.7, [[0.9, 2.1], [1.2, 1.25], [1.2, 1.25], [1.2, 1.25]])
    if not _proche(r, 69.21, 1e-9):
        _faux("Avec une porte 0,9 × 2,1 et trois fenêtres 1,2 × 1,25, on doit trouver 69,21 m². Ta fonction renvoie " + _montre(r)
              + ". Chaque ouverture retire son aire : largeur × hauteur, soit o[0] * o[1].")
    return "75,6 m² de murs bruts ; 69,21 m² ouvertures déduites (comme au cours)."


def verifier_murs():
    """Vérifie surface_murs."""
    _verifier(_test_murs, ["surface_murs"])


def _test_poteaux(volume_poteaux):
    r = volume_poteaux(8, 0.3, 2.8)
    _nombre_attendu(r, "volume_poteaux(8, 0.3, 2.8)")
    if _proche(r, 8 * _math.pi * 0.09 * 2.8, 1e-9):
        _faux("volume_poteaux(8, 0.3, 2.8) renvoie environ 6,33 m³ : tu as pris le diamètre comme rayon. Le rayon est la moitié du diamètre : r = d / 2.")
    if not _proche(r, 8 * _math.pi * 0.0225 * 2.8, 1e-9):
        _faux("volume_poteaux(8, 0.3, 2.8) doit renvoyer environ 1,583 m³. Ta fonction renvoie " + _montre(r) + ".")
    return "8 poteaux de diamètre 0,30 m et de hauteur 2,80 m : environ 1,58 m³ de béton."


def verifier_poteaux():
    """Vérifie volume_poteaux."""
    _verifier(_test_poteaux, ["volume_poteaux"])


def _test_tronc(volume_tronc_cone):
    r = volume_tronc_cone(15, 10, 30)
    _nombre_attendu(r, "volume_tronc_cone(15, 10, 30)")
    v = _math.pi * 10 * 475
    if _proche(r, 3 * v, 1e-6):
        _faux("Ta fonction renvoie 3 fois trop : la formule est π h / 3 × (R² + R r + r²), divisé par 3.")
    if not _proche(r, v, 1e-6):
        _faux("volume_tronc_cone(15, 10, 30) doit renvoyer environ 14 923 (cm³). Ta fonction renvoie " + _montre(r)
              + ". Formule : math.pi * h / 3 * (R ** 2 + R * r + r ** 2).")
    if not _proche(volume_tronc_cone(2, 2, 3), _math.pi * 4 * 3, 1e-9):
        _faux("Avec R = r, le tronc de cône est un cylindre : volume_tronc_cone(2, 2, 3) doit valoir π × 4 × 3.")
    return "Seau R = 15 cm, r = 10 cm, h = 30 cm : environ 14 923 cm³ ≈ 14,9 L ; avec R = r, on retrouve le cylindre."


def verifier_tronc():
    """Vérifie volume_tronc_cone."""
    _verifier(_test_tronc, ["volume_tronc_cone"])


def _test_toiture(chevron, angle_pente):
    r = chevron(4.2, 35)
    _nombre_attendu(r, "chevron(4.2, 35)")
    if r > 100:
        _faux("chevron(4.2, 35) est beaucoup trop grand : la pente est en %, le dénivelé vaut p / 100 * d.")
    if not _proche(r, _math.sqrt(4.2 ** 2 + 1.47 ** 2), 1e-9):
        _faux("chevron(4.2, 35) doit renvoyer environ 4,4497 (√(4,2² + 1,47²)). Ta fonction renvoie " + _montre(r) + ".")
    a = angle_pente(35)
    _nombre_attendu(a, "angle_pente(35)")
    if _proche(a, _math.atan(0.35), 1e-9):
        _faux("angle_pente(35) renvoie environ 0,337 : c'est l'angle en radians. Convertis-le en degrés avec math.degrees.")
    if not _proche(a, _math.degrees(_math.atan(0.35)), 1e-9):
        _faux("angle_pente(35) doit renvoyer environ 19,29 (degrés). Ta fonction renvoie " + _montre(a) + ".")
    if not _proche(angle_pente(100), 45, 1e-9):
        _faux("Une pente de 100 % correspond à 45° : angle_pente(100) doit renvoyer 45.")
    return "chevron(4.2, 35) ≈ 4,45 m ; angle_pente(35) ≈ 19,3° ; angle_pente(100) = 45°."


def verifier_toiture():
    """Vérifie chevron et angle_pente."""
    _verifier(_test_toiture, ["chevron", "angle_pente"])


print("Vérifications prêtes. Tu peux commencer.")
