"""Lecture de la table Ciqual 2025 (ANSES, Licence Ouverte Etalab 2.0) sans dépendance.

Source : « Table de composition nutritionnelle des aliments Ciqual 2025 »,
doi:10.57745/RDMHWY, fichier « Table Ciqual 2025_FR_2025_11_03.xlsx ».

Usage :
  python3 -I scripts/ciqual.py chercher <fichier.xlsx> <mot> [<mot> ...]
  python3 -I scripts/ciqual.py extraire <fichier.xlsx> src/data/aliments.json

« extraire » relit le code Ciqual de chaque aliment de aliments.json et réécrit
ses valeurs pour 100 g (énergie, protéines, glucides, lipides, fibres) à partir
de la table : les valeurs nutritionnelles ne sont jamais saisies à la main.
"""

import functools
import json
import re
import sys
import zipfile
import xml.etree.ElementTree as ET

NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}

COLONNES = {
    "energie_kcal": "Energie, Règlement UE N° 1169/2011 (kcal/100 g)",
    "proteines": "Protéines, N x facteur de Jones (g/100 g)",
    "glucides": "Glucides (g/100 g)",
    "lipides": "Lipides (g/100 g)",
    "fibres": "Fibres alimentaires (g/100 g)",
}


def lire_feuille(chemin):
    with zipfile.ZipFile(chemin) as z:
        partages = []
        if "xl/sharedStrings.xml" in z.namelist():
            racine = ET.fromstring(z.read("xl/sharedStrings.xml"))
            for si in racine.findall("m:si", NS):
                partages.append("".join(t.text or "" for t in si.iter("{%s}t" % NS["m"])))
        feuille = ET.fromstring(z.read("xl/worksheets/sheet1.xml"))
    lignes = []
    for ligne in feuille.find("m:sheetData", NS).findall("m:row", NS):
        cellules = {}
        for c in ligne.findall("m:c", NS):
            ref = re.match(r"([A-Z]+)", c.get("r")).group(1)
            col = 0
            for ch in ref:
                col = col * 26 + (ord(ch) - 64)
            v = c.find("m:v", NS)
            if c.get("t") == "s" and v is not None:
                val = partages[int(v.text)]
            elif c.get("t") == "inlineStr":
                val = "".join(t.text or "" for t in c.iter("{%s}t" % NS["m"]))
            else:
                val = v.text if v is not None else ""
            cellules[col - 1] = val
        if cellules:
            lignes.append([cellules.get(i, "") for i in range(max(cellules) + 1)])
    # Les en-têtes de 2025 coupent les libellés par des retours à la ligne à la place
    # des espaces et des « / » : on les normalise pour les retrouver.
    entete = [normaliser(h) for h in lignes[0]]
    return entete, lignes[1:]


def normaliser(entete):
    return re.sub(r"\s+", " ", entete.replace("/", " ")).strip()


def nombre(brut):
    """'12,5' -> 12.5 ; '< 0,5' -> 0.25 (moitié du seuil) ; 'traces' -> 0 ; '-' ou vide -> None."""
    t = (brut or "").strip().replace(",", ".")
    if t in ("", "-"):
        return None
    if t.lower() == "traces":
        return 0.0
    if t.startswith("<"):
        return round(float(t[1:].strip()) / 2, 3)
    return float(t)


@functools.lru_cache(maxsize=2)
def index_table(chemin):
    entete, lignes = lire_feuille(chemin)
    i_code = entete.index("alim_code")
    i_nom = entete.index("alim_nom_fr")
    idx = {k: entete.index(normaliser(v)) for k, v in COLONNES.items()}
    table = {}
    for l in lignes:
        if len(l) <= i_nom:
            continue
        l = l + [""] * (len(entete) - len(l))
        table[str(l[i_code]).strip()] = {
            "nom": re.sub(r"\s+", " ", l[i_nom]).strip(),
            **{k: nombre(l[i]) for k, i in idx.items()},
        }
    return table


def chercher(chemin, mots, limite=7):
    table = index_table(chemin)
    trouves = [(c, a) for c, a in table.items() if all(m.lower() in a["nom"].lower() for m in mots)]
    for code, a in sorted(trouves, key=lambda x: len(x[1]["nom"]))[:limite]:
        print(f"{code:>6}  {a['nom'][:90]:<90}  {a['energie_kcal']} kcal  P{a['proteines']} G{a['glucides']} L{a['lipides']}")


def extraire(chemin, fichier_json):
    table = index_table(chemin)
    with open(fichier_json, encoding="utf-8") as f:
        donnees = json.load(f)
    manquants = []
    for al in donnees["aliments"]:
        ligne = table.get(str(al["ciqual"]))
        if ligne is None:
            manquants.append(al["id"])
            continue
        al["ciqual_nom"] = ligne["nom"]
        al["pour100g"] = {k: (round(ligne[k], 2) if ligne[k] is not None else 0) for k in COLONNES}
    if manquants:
        raise SystemExit(f"Codes Ciqual introuvables : {manquants}")
    with open(fichier_json, "w", encoding="utf-8") as f:
        json.dump(donnees, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print(f"{len(donnees['aliments'])} aliments mis à jour depuis Ciqual.")


if __name__ == "__main__":
    if len(sys.argv) >= 4 and sys.argv[1] == "chercher":
        # Plusieurs recherches séparées par « / » : chercher f.xlsx riz cuit / pâtes sèches
        requete, groupes = [], []
        for mot in sys.argv[3:]:
            if mot == "/":
                groupes.append(requete)
                requete = []
            else:
                requete.append(mot)
        groupes.append(requete)
        for g in groupes:
            print(f"--- {' '.join(g)}")
            chercher(sys.argv[2], g)
    elif len(sys.argv) == 4 and sys.argv[1] == "extraire":
        extraire(sys.argv[2], sys.argv[3])
    else:
        print(__doc__)
        sys.exit(1)
