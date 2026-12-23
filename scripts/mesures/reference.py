"""Référence exacte du planificateur : la semaine en programme linéaire en nombres entiers (HiGHS).

Deux questions, sur les profils décrits par instances.mjs :
  1. verdict : un budget déclaré trop bas l'est-il vraiment ? Mêmes règles que « faisable » dans
     planificateur.js (calories à 10 % près chaque jour, 90 % des protéines, budget, 3 répétitions,
     pas deux fois la même recette dans la journée).
  2. achats : de combien le ticket trouvé dépasse-t-il le ticket minimal ? Mêmes règles que recuit.js.

Le solveur est borné en temps : quand il n'a pas fini, on garde sa borne inférieure (et on le dit).
Usage : python3 scripts/mesures/reference.py instances.json rapport.json [--achats 60] [--delai 20]
Dépendances : numpy, scipy >= 1.9.
"""
import argparse
import json
import os
import random
import time
from concurrent.futures import ProcessPoolExecutor

os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")  # un fil par processus : la machine est partagée

import numpy as np
from scipy.optimize import Bounds, LinearConstraint, milp
from scipy.sparse import coo_matrix

JOURS = 7
D = {}


def charger(chemin):
    D.update(json.load(open(chemin)))
    D["r"] = {r["id"]: r for r in D["recettes"]}


class Modele:
    """Variables : y (recette choisie), n (nombre de quarts de portion), z (paquets par aliment)."""

    def __init__(self, inst, regles_paquets):
        g = D["regles"]
        self.pas = g["PAS_PORTION"]
        nmin, nmax = round(g["PORTION_MIN"] / self.pas), round(g["PORTION_MAX"] / self.pas)
        self.inst, self.cles = inst, []
        cal = inst["cibles"]["calories"]
        bornes = []
        for j in range(JOURS):
            for s, slot in enumerate(inst["slots"]):
                for rid in inst["permises"]:
                    r = D["r"][rid]
                    if r["type"] not in slot["types"]:
                        continue
                    lo, hi = nmin, nmax
                    if regles_paquets:
                        k = r["kcal"] * self.pas
                        lo = max(lo, int(np.ceil(cal * slot["part"] * 0.65 / k - 1e-9)))
                        hi = min(hi, int(np.floor(cal * slot["part"] * 1.35 / k + 1e-9)))
                    if lo <= hi:
                        self.cles.append((j, s, rid))
                        bornes.append((lo, hi))
        self.m = len(self.cles)
        self.aliments = [a["id"] for a in D["aliments"]] if regles_paquets else []
        self.nv = 2 * self.m + len(self.aliments)
        self.lignes, self.lb, self.ub = [], [], []
        for i, (lo, hi) in enumerate(bornes):
            self.ajouter({self.m + i: 1, i: -lo}, 0, np.inf)
            self.ajouter({self.m + i: 1, i: -hi}, -np.inf, 0)
        groupes = {}
        for i, (j, s, rid) in enumerate(self.cles):
            groupes.setdefault(("slot", j, s), []).append(i)
            groupes.setdefault(("jour", j, rid), []).append(i)
            groupes.setdefault(("semaine", rid), []).append(i)
        for j in range(JOURS):
            for s in range(len(inst["slots"])):
                self.ajouter({i: 1 for i in groupes.get(("slot", j, s), [])}, 1, 1)
        for cle, ids in groupes.items():
            if cle[0] == "jour" and len(ids) > 1:
                self.ajouter({i: 1 for i in ids}, 0, 1)
            if cle[0] == "semaine":
                self.ajouter({i: 1 for i in ids}, 0, g["MAX_REPETITIONS"])
        for t, maximum in inst["replis"].items():
            ids = [i for i, (_, s, rid) in enumerate(self.cles) if inst["slots"][s]["type"] == t and D["r"][rid]["type"] != t]
            if ids:
                self.ajouter({i: 1 for i in ids}, 0, maximum)
        tol = 0.05 if regles_paquets else 0.1
        for j in range(JOURS):
            self.ajouter(self.somme("kcal", j), cal * (1 - tol), cal * (1 + tol))
        part = 0.97 if regles_paquets else 0.9
        self.ajouter(self.somme("proteines"), JOURS * inst["cibles"]["proteines"] * part, np.inf)
        self.cout = self.somme("cout")
        if regles_paquets:
            self.ajouter(self.somme("kcal"), 7 * cal * 0.985, 7 * cal * 1.015)
            self.ajouter(self.cout, 0, inst["profil"]["budget"])
            for k, a in enumerate(D["aliments"]):
                ligne = {}
                for i, (_, _, rid) in enumerate(self.cles):
                    q = sum(x["g"] for x in D["r"][rid]["ingredients"] if x["aliment"] == a["id"])
                    if q:
                        ligne[self.m + i] = q * self.pas / a["part"] / a["paquet_g"]
                if ligne:
                    ligne[2 * self.m + k] = -1
                    self.ajouter(ligne, -np.inf, 0)

    def somme(self, champ, jour=None):
        return {
            self.m + i: D["r"][rid][champ] * self.pas
            for i, (j, _, rid) in enumerate(self.cles)
            if jour is None or j == jour
        }

    def ajouter(self, coefs, lb, ub):
        self.lignes.append(coefs)
        self.lb.append(lb)
        self.ub.append(ub)

    def matrice(self):
        l = [i for i, d in enumerate(self.lignes) for _ in d]
        c = [k for d in self.lignes for k in d]
        v = [x for d in self.lignes for x in d.values()]
        return coo_matrix((v, (l, c)), shape=(len(self.lignes), self.nv)).tocsr()

    def resoudre(self, objectif, delai, entier=True, ecart=1e-4):
        c = np.zeros(self.nv)
        for k, v in objectif.items():
            c[k] = v
        haut = np.concatenate([np.ones(self.m), np.full(self.m, 10), np.full(len(self.aliments), 60)])
        return milp(
            c,
            constraints=LinearConstraint(self.matrice(), self.lb, self.ub),
            bounds=Bounds(np.zeros(self.nv), haut),
            integrality=np.ones(self.nv) if entier else np.zeros(self.nv),
            options={"time_limit": delai, "mip_rel_gap": ecart},
        )


def verdict(i, delai):
    """Semaine sous le budget ? 'non' est prouvé, 'oui' vient avec une semaine, sinon 'inconnu'."""
    inst = D["instances"][i]
    m = Modele(inst, False)
    budget = inst["profil"]["budget"]
    relache = m.resoudre(m.cout, delai, entier=False)
    if relache.status == 2 or (relache.success and relache.fun > budget + 1e-6):
        return i, "non"
    m.ajouter(m.cout, 0, budget)
    # Une semaine valide suffit : on s'arrête à la première.
    r = m.resoudre({}, delai)
    return i, "oui" if r.x is not None else "non" if r.status == 2 else "inconnu"


def achats(i, delai):
    inst = D["instances"][i]
    m = Modele(inst, True)
    prix = {2 * m.m + k: a["prix_kg"] * a["paquet_g"] / 1000 for k, a in enumerate(D["aliments"])}
    debut = time.time()
    r = m.resoudre(prix, delai)
    return i, {
        "statut": int(r.status),
        "minimum": None if r.x is None else float(r.fun),
        "borne": None if r.mip_dual_bound is None else float(r.mip_dual_bound),
        "s": time.time() - debut,
    }


def suit_les_regles_paquets(x):
    """La semaine du planificateur est-elle comparable au ticket minimal ? Le recuit garde les écarts
    hérités de la semaine de départ (un repas à plus de 35 % de sa part, par exemple) : on les écarte."""
    cal, prot = x["cibles"]["calories"], x["cibles"]["proteines"]
    kcal, proteines = [], 0
    for repas in x["apres"]["jours"]:
        k = [D["r"][rid]["kcal"] * p for rid, p in repas]
        if any(abs(v / (cal * s["part"]) - 1) > 0.35 + 1e-6 for v, s in zip(k, x["slots"])):
            return False
        kcal.append(sum(k))
        proteines += sum(D["r"][rid]["proteines"] * p for rid, p in repas)
    return (
        all(abs(k / cal - 1) <= 0.05 + 1e-6 for k in kcal)
        and abs(sum(kcal) / (7 * cal) - 1) <= 0.015 + 1e-6
        and proteines >= 7 * prot * 0.97 - 1e-6
    )


def quantiles(v):
    return {"mediane": round(float(np.median(v)), 3), "d9": round(float(np.quantile(v, 0.9)), 3), "max": round(float(max(v)), 3)}


def main():
    p = argparse.ArgumentParser()
    p.add_argument("instances")
    p.add_argument("rapport")
    p.add_argument("--achats", type=int, default=60, help="nombre de profils tirés pour la question 2")
    p.add_argument("--delai", type=float, default=20, help="secondes par profil")
    p.add_argument("--processus", type=int, default=6)
    a = p.parse_args()
    charger(a.instances)
    inst = D["instances"]
    debut = time.time()

    refuses = [i for i, x in enumerate(inst) if not (x["avant"]["faisable"] and x["apres"]["faisable"])]
    faisables = [i for i, x in enumerate(inst) if x["apres"]["faisable"]]
    comparables = [i for i in faisables if suit_les_regles_paquets(inst[i])]
    tirage = sorted(random.Random(0).sample(comparables, min(a.achats, len(comparables))))
    with ProcessPoolExecutor(a.processus, initializer=charger, initargs=(a.instances,)) as ex:
        f1 = [ex.submit(verdict, i, a.delai) for i in refuses]
        f2 = [ex.submit(achats, i, a.delai) for i in tirage]
        verdicts = dict(f.result() for f in f1)
        tickets = dict(f.result() for f in f2)

    def refus(cle):
        r = [i for i in refuses if not inst[i][cle]["faisable"]]
        faux = [i for i in r if verdicts[i] == "oui"]
        return {
            "refus": len(r),
            "faux_refus": len(faux),
            "indecis": sum(verdicts[i] == "inconnu" for i in r),
            "taux_faux_refus": round(len(faux) / len(r), 3) if r else 0,
        }

    lignes = []
    for i in tirage:
        t = tickets[i]
        if t["borne"] is None or t["statut"] == 2:
            continue
        x = inst[i]
        lignes.append({
            "profil": x["profil"],
            "avant": x["avant"]["achats"],
            "planificateur": x["apres"]["achats"],
            "minimum": t["minimum"],
            "borne": t["borne"],
            "prouve": t["statut"] == 0,
        })
    resoluble = [l for l in lignes if l["minimum"] is not None]
    rapport = {
        "profils": len(inst),
        "profils_exclus": D["exclus"],
        "verdict": {"avant": refus("avant"), "apres": refus("apres")},
        "achats": {
            "semaines_faisables": len(faisables),
            "comparables": len(comparables),
            "profils": len(lignes),
            "optimum_prouve": sum(l["prouve"] for l in lignes),
            # Écart au meilleur ticket connu, puis majorant garanti par la borne inférieure.
            "ecart_au_meilleur_connu": quantiles([l["planificateur"] / min(l["minimum"], l["planificateur"]) - 1 for l in resoluble]),
            "ecart_a_la_borne": quantiles([l["planificateur"] / l["borne"] - 1 for l in lignes]),
            "ecart_a_la_borne_sans_paquets": quantiles([l["avant"] / l["borne"] - 1 for l in lignes]),
            "planificateur_meilleur_que_le_solveur": sum(l["minimum"] is None or l["planificateur"] < l["minimum"] - 0.005 for l in lignes),
        },
        "faux_refus_restants": [
            {**inst[i]["profil"], "trouve": round(inst[i]["apres"]["consomme"], 2)}
            for i in refuses
            if verdicts[i] == "oui" and not inst[i]["apres"]["faisable"]
        ],
        "delai_par_profil_s": a.delai,
        "duree_s": round(time.time() - debut),
        "temps_planificateur_ms": quantiles([x["apres"]["ms"] for x in inst]),
        "detail": lignes,
    }
    json.dump(rapport, open(a.rapport, "w"), ensure_ascii=False, indent=1)
    print(json.dumps({k: v for k, v in rapport.items() if k not in ("detail", "faux_refus_restants")}, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
