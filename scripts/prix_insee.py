"""Prix moyens de vente au détail de l'INSEE (série IPC-PM-2015, métropole).

Télécharger d'abord les dernières observations de toutes les séries :
  curl -sS "https://bdm.insee.fr/series/sdmx/data/IPC-PM-2015?lastNObservations=1" -o pm.xml

Puis :
  python3 -I scripts/prix_insee.py pm.xml src/data/aliments.json

Pour chaque aliment qui porte un « insee_idbank », le script recopie la dernière
valeur mensuelle (prix_kg, prix_date) et le libellé de la série. Les autres prix
restent des estimations datées, signalées comme telles dans l'application.
"""

import json
import re
import sys


def lire_series(chemin):
    with open(chemin, encoding="utf-8") as f:
        texte = f.read()
    series = {}
    for m in re.finditer(r"<Series ([^>]*)>(.*?)</Series>", texte, re.S):
        attributs = dict(re.findall(r'(\w+)="([^"]*)"', m.group(1)))
        observations = re.findall(r"<Obs ([^>]*)/>", m.group(2))
        if not observations:
            continue
        obs = dict(re.findall(r'(\w+)="([^"]*)"', observations[-1]))
        series[attributs.get("IDBANK")] = {
            "titre": attributs.get("TITLE_FR", ""),
            "periode": obs.get("TIME_PERIOD"),
            "valeur": float(obs["OBS_VALUE"]),
        }
    return series


def main(fichier_xml, fichier_json):
    series = lire_series(fichier_xml)
    with open(fichier_json, encoding="utf-8") as f:
        donnees = json.load(f)
    for al in donnees["aliments"]:
        idbank = al.get("insee_idbank")
        if not idbank:
            continue
        s = series.get(idbank)
        if s is None:
            raise SystemExit(f"Série INSEE {idbank} introuvable pour {al['id']}")
        if "(1 kg)" not in s["titre"]:
            raise SystemExit(f"La série {idbank} n'est pas un prix au kilo : {s['titre']}")
        al["prix_kg"] = s["valeur"]
        al["prix_date"] = s["periode"]
        al["prix_source"] = "insee"
        al["insee_libelle"] = s["titre"].split(" - ", 1)[-1]
    with open(fichier_json, "w", encoding="utf-8") as f:
        json.dump(donnees, f, ensure_ascii=False, indent=2)
        f.write("\n")
    n = sum(1 for a in donnees["aliments"] if a.get("prix_source") == "insee")
    print(f"{n} prix INSEE mis à jour.")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        print(__doc__)
        sys.exit(1)
    main(sys.argv[1], sys.argv[2])
