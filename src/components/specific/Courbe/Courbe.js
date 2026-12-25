import { useState } from 'react';
import { graduations } from '../../../lib/suivi';
import { dateCourte } from '../../../lib/dates';
import { tr } from '../../../i18n/langue';
import { decimal } from '../../../lib/format';
import './Courbe.css';

const L = 440;
const H = 240;
const MARGE = { haut: 26, droite: 48, bas: 26, gauche: 42 };
const JOUR = 86400000;

// Le bord dentelé d'un ticket déchiré, de gauche à droite. La pointe des dents est à la valeur exacte.
function dents(largeur, h) {
  const n = Math.max(2, Math.round(largeur / 8));
  const pas = largeur / n;
  return `l${pas / 2} ${-h}l${pas / 2} ${h}`.repeat(n);
}

// Graphique d'une seule série par semaine : type « ligne » (poids) ou « barres » (dépenses, en tickets).
// Les valeurs exactes sont aussi dans le tableau de la page.
function Courbe({ titre, type, points, format, reference }) {
  const [actif, setActif] = useState(null);
  const valeurs = points.map((p) => p.valeur);
  const toutes = reference ? [...valeurs, reference.valeur] : valeurs;
  const ticks = graduations(type === 'barres' ? 0 : Math.min(...toutes), Math.max(...toutes));
  const [bas, haut] = [ticks[0], ticks[ticks.length - 1]];

  const temps = points.map((p) => new Date(p.semaine).getTime());
  const pasSemaines = Math.max(1, Math.round((temps[temps.length - 1] - temps[0]) / (7 * JOUR)));
  const largeur = L - MARGE.gauche - MARGE.droite;
  const bande = largeur / (pasSemaines + 1);
  const x = (i) =>
    points.length === 1
      ? MARGE.gauche + largeur / 2
      : MARGE.gauche + bande / 2 + (Math.round((temps[i] - temps[0]) / (7 * JOUR)) * bande);
  const y = (v) => MARGE.haut + (1 - (v - bas) / (haut - bas)) * (H - MARGE.haut - MARGE.bas);

  const epaisseur = Math.min(56, bande * 0.72);
  const dernier = points.length - 1;
  const affiche = actif !== null && points[actif] ? actif : dernier;
  // Une étiquette de date sur n, en gardant toujours la dernière.
  const unSur = Math.ceil((pasSemaines + 1) / 5);
  const base = y(bas);

  return (
    <figure className="courbe">
      <figcaption>
        <h3>{titre}</h3>
        <p className="chiffres" aria-live="polite">
          <strong>{format(points[affiche].valeur)}</strong>, {tr('semaine du', 'week of')} {dateCourte(points[affiche].semaine)}
        </p>
      </figcaption>
      <svg viewBox={`0 0 ${L} ${H}`} role="group" aria-label={titre} onMouseLeave={() => setActif(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line className="courbe-grille" x1={MARGE.gauche} x2={L - MARGE.droite} y1={y(t)} y2={y(t)} />
            <text className="courbe-axe" x={MARGE.gauche - 8} y={y(t) + 4} textAnchor="end">
              {decimal(t)}
            </text>
          </g>
        ))}
        {points.map((p, i) =>
          (dernier - i) % unSur === 0 ? (
            <text key={p.semaine} className="courbe-axe" x={x(i)} y={H - 6} textAnchor="middle">
              {dateCourte(p.semaine)}
            </text>
          ) : null
        )}

        {type === 'barres' &&
          points.map((p, i) => {
            const sommet = y(p.valeur);
            const g = x(i) - epaisseur / 2;
            const limite = reference ? y(reference.valeur) : sommet;
            const h = limite > sommet ? Math.min(4, limite - sommet) : 4;
            return (
              <g key={p.semaine} className={actif === i ? 'actif' : undefined}>
                <path className="courbe-ticket" d={`M${g} ${base}V${sommet + h}${dents(epaisseur, h)}V${base}Z`} />
                {limite > sommet && (
                  <path className="courbe-trop" d={`M${g} ${limite}V${sommet + h}${dents(epaisseur, h)}V${limite}Z`} />
                )}
                {epaisseur >= 40 && (
                  <text className="courbe-montant" x={x(i)} y={Math.max(limite, sommet) + 24} textAnchor="middle">
                    {format(p.valeur).replace(/[\s€]/g, '')}
                  </text>
                )}
              </g>
            );
          })}
        {type === 'ligne' && (
          <>
            <polyline className="courbe-ligne" points={points.map((p, i) => `${x(i)},${y(p.valeur)}`).join(' ')} />
            {points.map((p, i) => (
              <circle key={p.semaine} className="courbe-point" cx={x(i)} cy={y(p.valeur)} r={actif === i ? 7 : 5.5} />
            ))}
            {points.length <= 6 &&
              points.map((p, i) => (
                <text key={p.semaine} className="courbe-valeur" x={x(i)} y={y(p.valeur) - 13} textAnchor="middle">
                  {decimal(p.valeur, 2)}
                </text>
              ))}
          </>
        )}
        {reference && (
          <>
            <line
              className="courbe-reference"
              x1={MARGE.gauche}
              x2={L - MARGE.droite}
              y1={y(reference.valeur)}
              y2={y(reference.valeur)}
            />
            <text className="courbe-axe" x={L - MARGE.droite + 4} y={y(reference.valeur) - 3}>
              {reference.nom}
            </text>
            <text className="courbe-axe" x={L - MARGE.droite + 4} y={y(reference.valeur) + 11}>
              {reference.texte}
            </text>
          </>
        )}

        {points.map((p, i) => (
          <rect
            key={p.semaine}
            className="courbe-cible"
            x={x(i) - bande / 2}
            y={MARGE.haut}
            width={bande}
            height={H - MARGE.haut - MARGE.bas}
            tabIndex={0}
            role="img"
            aria-label={tr(
              `Semaine du ${dateCourte(p.semaine)} : ${format(p.valeur)}`,
              `Week of ${dateCourte(p.semaine)}: ${format(p.valeur)}`
            )}
            onMouseEnter={() => setActif(i)}
            onFocus={() => setActif(i)}
            onBlur={() => setActif(null)}
          />
        ))}
      </svg>
    </figure>
  );
}

export default Courbe;
