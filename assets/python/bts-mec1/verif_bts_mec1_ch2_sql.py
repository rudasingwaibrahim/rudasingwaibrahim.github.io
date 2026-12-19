"""Vérifications du carnet Python « BTS MEC 1re année · Chapitre 2 · Requêtes SQL sur la base « chantiers » ».

Ce fichier accompagne le carnet ch2-requetes-sql-chantiers.ipynb. Basthon le charge automatiquement
quand on ouvre le carnet depuis le site (paramètre d'adresse module=) ; la
première cellule du carnet l'importe avec : from verif_bts_mec1_ch2_sql import *

L'élève n'a pas besoin de le lire. Chaque cellule « Vérification » du carnet
appelle une seule fonction, par exemple verifier_r1(), qui affiche
« ✔ Juste : ... » ou un conseil précis pour corriger.
"""

__all__ = ['verifier_r1', 'verifier_r2', 'verifier_r3', 'verifier_r4', 'verifier_r5', 'verifier_r6', 'afficher', 'resultat']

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
import sqlite3 as _sqlite3

_SCRIPT = """CREATE TABLE commande(id_cmd INTEGER PRIMARY KEY, chantier TEXT, id_mat INTEGER REFERENCES materiau(id_mat), quantite REAL);
INSERT INTO "commande" VALUES(1,'C1',2,12.0);
INSERT INTO "commande" VALUES(2,'C1',3,850.0);
INSERT INTO "commande" VALUES(3,'C2',4,6.0);
INSERT INTO "commande" VALUES(4,'C2',6,10.0);
INSERT INTO "commande" VALUES(5,'C1',7,140.0);
INSERT INTO "commande" VALUES(6,'C3',8,95.0);
INSERT INTO "commande" VALUES(7,'C3',1,40.0);
CREATE TABLE fournisseur(id_fourn INTEGER PRIMARY KEY, nom TEXT, delai_jours INTEGER);
INSERT INTO "fournisseur" VALUES(1,'BétonPlus',2);
INSERT INTO "fournisseur" VALUES(2,'Bois et Cie',5);
INSERT INTO "fournisseur" VALUES(3,'Quincaillerie Centrale',1);
INSERT INTO "fournisseur" VALUES(4,'IsolTech',7);
CREATE TABLE materiau(id_mat INTEGER PRIMARY KEY, designation TEXT, unite TEXT, prix_unitaire REAL, id_fourn INTEGER REFERENCES fournisseur(id_fourn));
INSERT INTO "materiau" VALUES(1,'Ciment 35 kg','sac',9.8,1);
INSERT INTO "materiau" VALUES(2,'Béton prêt à l''emploi','m3',118.0,1);
INSERT INTO "materiau" VALUES(3,'Parpaing 20x20x50','u',1.45,1);
INSERT INTO "materiau" VALUES(4,'Poutre chêne 4 m','u',86.0,2);
INSERT INTO "materiau" VALUES(5,'Contreplaqué 18 mm','m2',24.5,2);
INSERT INTO "materiau" VALUES(6,'Vis inox (boîte de 200)','boîte',12.9,3);
INSERT INTO "materiau" VALUES(7,'Laine de verre 100 mm','m2',6.2,4);
INSERT INTO "materiau" VALUES(8,'Panneau polyuréthane 80 mm','m2',19.9,4);
"""
_BASE = _sqlite3.connect(":memory:")
_BASE.executescript(_SCRIPT)


def _lignes(requete):
    cur = _BASE.execute(requete)
    noms = [d[0] for d in cur.description] if cur.description else []
    return noms, [list(l) for l in cur.fetchall()]


def resultat(requete):
    """Renvoie le résultat de la requête SQL (texte) sous forme de liste de lignes, chaque ligne étant une liste."""
    return _lignes(requete)[1]


def afficher(requete):
    """Affiche le résultat de la requête SQL (texte) sous forme de tableau."""
    if requete is Ellipsis or requete is None:
        print("(la requête n'est pas encore écrite : remplace ... par ta requête entre guillemets)")
        return
    try:
        noms, lignes = _lignes(requete)
    except Exception as e:
        print("La base répond par une erreur : " + str(e))
        return
    largeurs = [len(n) for n in noms]
    for l in lignes:
        for i in range(len(l)):
            largeurs[i] = max(largeurs[i], len(str(l[i])))
    print(" | ".join(noms[i].ljust(largeurs[i]) for i in range(len(noms))))
    print("-+-".join("-" * w for w in largeurs))
    for l in lignes:
        print(" | ".join(str(l[i]).ljust(largeurs[i]) for i in range(len(l))))
    print("(" + str(len(lignes)) + " ligne" + ("s" if len(lignes) > 1 else "") + ")")


def _requete_eleve(r, nom):
    if not isinstance(r, str):
        _faux(nom + " doit être un texte : écris ta requête entre guillemets, par exemple " + nom + ' = "SELECT ..."')
    try:
        return _lignes(r)
    except Exception as e:
        m = str(e)
        conseil = ""
        if "no such column" in m:
            conseil = (" Vérifie l'orthographe des colonnes. Un texte SQL (comme m2 ou C1) s'écrit entre apostrophes : "
                       "unite = 'm2' ; sinon la base le prend pour un nom de colonne.")
        elif "no such table" in m:
            conseil = " Les tables s'appellent fournisseur, materiau et commande (sans accent)."
        elif "syntax" in m:
            conseil = " Relis l'ordre des mots : SELECT … FROM … WHERE … ORDER BY …"
        _faux("la base répond par une erreur : « " + m + " »." + conseil)


def _nl(k):
    return str(k) + (" ligne" if k <= 1 else " lignes")


def _arrondi(lignes):
    return [[round(x, 6) if isinstance(x, float) else x for x in l] for l in lignes]


def _compare(r, nom, attendu_sql, ordre, conseils):
    noms, lig = _requete_eleve(r, nom)
    _, att = _lignes(attendu_sql)
    if lig and att and len(lig[0]) != len(att[0]):
        _faux(nom + " renvoie " + str(len(lig[0])) + " colonne(s) au lieu de " + str(len(att[0])) + ". " + conseils.get("colonnes", "Relis la liste des colonnes après SELECT."))
    a, b = _arrondi(lig), _arrondi(att)
    if ordre:
        if a == b:
            return len(b)
        if sorted(map(str, a)) == sorted(map(str, b)):
            _faux(nom + " renvoie les bonnes lignes, mais pas dans le bon ordre. " + conseils.get("ordre", ""))
    elif sorted(map(str, a)) == sorted(map(str, b)):
        return len(b)
    if len(a) > len(b):
        _faux(nom + " renvoie " + _nl(len(a)) + " au lieu de " + str(len(b)) + ". " + conseils.get("trop", ""))
    if len(a) < len(b):
        _faux(nom + " renvoie " + _nl(len(a)) + " au lieu de " + str(len(b)) + ". " + conseils.get("pas_assez", ""))
    _faux(nom + " ne renvoie pas les lignes attendues. " + conseils.get("autre", "Relis ta condition après WHERE."))


def _test_r1(r1):
    n = _compare(r1, "r1", "SELECT designation, prix_unitaire FROM materiau ORDER BY prix_unitaire", True,
                 {"ordre": "Sans ORDER BY, la base rend les lignes dans un ordre quelconque ; avec ORDER BY prix_unitaire, elles sont triées "
                           "par ordre croissant (ASC, par défaut). DESC trierait du plus cher au moins cher."})
    return "8 matériaux, du moins cher (Parpaing 20x20x50, 1,45 €) au plus cher (Béton prêt à l'emploi, 118 €)."


def verifier_r1():
    """Vérifie la requête r1."""
    _verifier(_test_r1, ["r1"])


def _test_r2(r2):
    _compare(r2, "r2", "SELECT designation FROM materiau WHERE unite = 'm2' AND prix_unitaire < 20", False,
             {"trop": "Les deux conditions doivent être vraies en même temps : AND (et non OR).",
              "pas_assez": "Vérifie le texte 'm2' (entre apostrophes) et le signe < 20."})
    return "2 matériaux : Laine de verre 100 mm et Panneau polyuréthane 80 mm."


def verifier_r2():
    """Vérifie la requête r2."""
    _verifier(_test_r2, ["r2"])


def _test_r3(r3):
    _compare(r3, "r3", "SELECT designation, prix_unitaire FROM materiau WHERE prix_unitaire > 20 ORDER BY prix_unitaire DESC", True,
             {"ordre": "Du plus cher au moins cher : ORDER BY prix_unitaire DESC.",
              "trop": "Garde seulement les matériaux de plus de 20 € : WHERE prix_unitaire > 20."})
    return "Béton prêt à l'emploi (118), Poutre chêne 4 m (86), Contreplaqué 18 mm (24,5)."


def verifier_r3():
    """Vérifie la requête r3."""
    _verifier(_test_r3, ["r3"])


def _test_r4(r4):
    _compare(r4, "r4", "SELECT designation FROM materiau WHERE NOT unite = 'u' AND (id_fourn = 1 OR id_fourn = 2)", False,
             {"trop": "Sans parenthèses, AND est appliqué avant OR : la poutre (vendue à l'unité, fournisseur 2) est gardée. "
                      "Écris NOT unite = 'u' AND (id_fourn = 1 OR id_fourn = 2)."})
    return "3 matériaux : Ciment 35 kg, Béton prêt à l'emploi, Contreplaqué 18 mm."


def verifier_r4():
    """Vérifie la requête r4."""
    _verifier(_test_r4, ["r4"])


def _test_r5(r5):
    _compare(r5, "r5", "SELECT materiau.designation, fournisseur.nom FROM materiau JOIN fournisseur ON materiau.id_fourn = fournisseur.id_fourn WHERE fournisseur.delai_jours <= 2", False,
             {"pas_assez": "« En 2 jours au plus » se traduit par delai_jours <= 2 (2 compris). Vérifie aussi la jointure : "
                           "la clé étrangère materiau.id_fourn doit être égale à la clé primaire fournisseur.id_fourn.",
              "autre": "La jointure relie la clé étrangère materiau.id_fourn à la clé primaire fournisseur.id_fourn."})
    return "Ciment, Béton et Parpaing (BétonPlus, 2 jours) ; Vis inox (Quincaillerie Centrale, 1 jour)."


def verifier_r5():
    """Vérifie la requête r5."""
    _verifier(_test_r5, ["r5"])


def _test_r6(r6):
    _compare(r6, "r6", "SELECT materiau.designation, commande.quantite, commande.quantite * materiau.prix_unitaire FROM commande JOIN materiau ON commande.id_mat = materiau.id_mat WHERE commande.chantier = 'C1'", False,
             {"trop": "Garde seulement le chantier C1 : WHERE commande.chantier = 'C1'.",
              "colonnes": "Il faut trois colonnes : la désignation, la quantité, puis le montant commande.quantite * materiau.prix_unitaire."})
    return "3 lignes : béton 12 × 118 = 1 416 € ; parpaings 850 × 1,45 = 1 232,50 € ; laine de verre 140 × 6,20 = 868 €."


def verifier_r6():
    """Vérifie la requête r6."""
    _verifier(_test_r6, ["r6"])


print("Vérifications prêtes. Tu peux commencer.")
