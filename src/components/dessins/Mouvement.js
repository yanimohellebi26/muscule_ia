import { POSES, squelette } from './poses';
import './Mouvement.css';

const pt = ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`;
const L = (...points) => `M${points.map(pt).join('L')}`;
const de = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

// Bande colorée sur l'avant (1) ou l'arrière (-1) d'un os.
function bande(a, b, cote, retrait = 0.16, ecart = 2) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const [nx, ny] = [((b[1] - a[1]) / d) * cote * ecart, (-(b[0] - a[0]) / d) * cote * ecart];
  const bouger = ([x, y]) => [x + nx, y + ny];
  return L(bouger(de(a, b, retrait)), bouger(de(a, b, 1 - retrait)));
}

// Où se trouve chaque groupe musculaire sur la silhouette.
const MUSCLES = {
  quadriceps: (s) => bande(s.h, s.jambe.milieu, 1),
  ischios: (s) => bande(s.h, s.jambe.milieu, -1),
  fessiers: (s) => bande(de(s.h, s.e, 0.2), de(s.h, s.jambe.milieu, 0.22), -1, 0, 2.5),
  mollets: (s) => bande(s.jambe.milieu, s.jambe.bout, -1, 0.1, 1.8),
  pectoraux: (s) => bande(de(s.e, s.h, 0.08), de(s.e, s.h, 0.46), 1, 0, 3),
  dos: (s) => bande(s.e, s.h, -1, 0.1, 3),
  epaules: (s) => bande(de(s.e, s.h, 0.05), de(s.e, s.bras.milieu, 0.45), 1, 0, 0.5),
  biceps: (s) => bande(s.e, s.bras.milieu, 1, 0.2, 1.6),
  triceps: (s) => bande(s.e, s.bras.milieu, -1, 0.2, 1.6),
  abdos: (s) => bande(de(s.e, s.h, 0.42), s.h, 1, 0.05, 3),
};

function Charge({ type, x, y }) {
  if (type === 'haltere') return <path d={`M${x - 8} ${y - 5}v10M${x + 8} ${y - 5}v10M${x - 8} ${y}h16`} className="mvt-charge" strokeWidth="5" />;
  if (type === 'haltereDebout') return <path d={`M${x - 5} ${y - 9}h10M${x - 5} ${y + 9}h10M${x} ${y - 9}v18`} className="mvt-charge" strokeWidth="5" />;
  if (type === 'barre') {
    return (
      <>
        <circle cx={x} cy={y} r="14" className="mvt-disque" />
        <circle cx={x} cy={y} r="9" className="mvt-disque-creux" />
        <circle cx={x} cy={y} r="3" className="mvt-axe" />
      </>
    );
  }
  if (type === 'bouteille') return <path d={`M${x} ${y - 7}v2M${x} ${y - 1}v10`} className="mvt-charge" strokeWidth="7" />;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-6-1Q0-9 6-1" className="mvt-fer" strokeWidth="2.6" />
      <rect x="-11" y="0" width="22" height="24" rx="7" className="mvt-sac" />
      <path d="M-6 13h12" className="mvt-sac-trait" />
    </g>
  );
}

const DECORS = {
  chaise: () => <path d="M16 110V82M36 110V82M12 82h27M13 82V48" className="mvt-fer" strokeWidth="4.5" />,
  mur: () => <path d="M94-16V110" className="mvt-fer" strokeWidth="5" />,
  marche: () => <path d="M65 101h26v9H65Z" className="mvt-bloc" />,
  caisse: () => <path d="M86 73h38v37H86Z" className="mvt-bloc" />,
  banc: () => <path d="M20 88h62M28 90v20M74 90v20" className="mvt-fer" strokeWidth="6" />,
  bancLong: () => <path d="M46 83h64M54 85v25M102 85v25" className="mvt-fer" strokeWidth="6" />,
  bancAppui: () => <path d="M84 81h38M92 83v27M114 83v27" className="mvt-fer" strokeWidth="6" />,
  table: () => <path d="M10 63h50M15 65v45M55 65v45" className="mvt-fer" strokeWidth="6" />,
  siege: () => <path d="M38 93h30M53 95v15" className="mvt-fer" strokeWidth="6" />,
  rameur: () => <path d="M26 100h42M34 102v8M60 102v8M104 82v28" className="mvt-fer" strokeWidth="6" />,
  barreFixe: () => <path d="M22-14h80" className="mvt-fer" strokeWidth="5" />,
  presse: (s) => (
    <>
      <path d="M8 68 34 102h20" className="mvt-fer" strokeWidth="6" />
      <path d={`M${pt([s.jambe.bout[0] - 3, s.jambe.bout[1] - 22])}L${pt([s.jambe.bout[0] + 15, s.jambe.bout[1] + 14])}`} className="mvt-charge" strokeWidth="6" />
    </>
  ),
  rouleau: (s) => <circle cx={s.jambe.bout[0] + 1} cy={s.jambe.bout[1] - 7} r="6" className="mvt-disque" />,
  epauliere: (s) => <path d={`M${s.e[0] - 8} ${s.e[1] - 8}h30V-20`} className="mvt-charge" strokeWidth="5" />,
  serviette: (s) => (s.jambe.bout[1] < 105 || s.h[1] < 100 ? <path d={`M${s.jambe.bout[0] - 9} 110h20`} className="mvt-charge" strokeWidth="4" /> : <path d={`M${s.h[0] - 4} 111h36`} className="mvt-charge" strokeWidth="4" />),
  cableHaut: (s) => <><path d={L([112, -18], s.bras.bout)} className="mvt-cable" /><path d="M112-24V110" className="mvt-fer" strokeWidth="5" /></>,
  cableAplomb: (s) => <><path d={L([s.bras.bout[0], -26], s.bras.bout)} className="mvt-cable" /><path d={`M${s.bras.bout[0] - 13} ${s.bras.bout[1]}h26`} className="mvt-charge" strokeWidth="4.5" /></>,
  cableBas: (s) => <path d={L([118, 72], s.bras.bout)} className="mvt-cable" />,
};

// Hauteur vide au-dessus du dessin, en part de sa largeur : les exercices au sol en ont beaucoup.
const HAUTS = ['mur', 'cableHaut', 'cableAplomb', 'barreFixe', 'epauliere'];
function videAuDessus({ face, poses, decor = [] }) {
  if (face) return 24 / 286;
  if (decor.some((d) => HAUTS.includes(d))) return 0;
  const haut = Math.min(...poses.map(squelette).flatMap((s) => [s.tete[1] - 10, s.bras.bout[1] - 18]));
  return Math.max(0, (Math.min(haut, decor.includes('chaise') ? 44 : 60) + 28) / 286);
}

function Profil({ pose, muscles, charge, decor = [] }) {
  const s = squelette(pose);
  const [cx, cy] = s.bras.bout;
  const jambe = (j) => `${L(s.h, j.milieu, j.bout)}L${pt(j.pointe)}`;
  return (
    <>
      {decor.map((d) => (
        <g key={d}>{DECORS[d](s)}</g>
      ))}
      {s.bras2 && <path d={L(s.e, s.bras2.milieu, s.bras2.bout)} className="mvt-loin" strokeWidth="7" />}
      {s.jambe2 && <path d={jambe(s.jambe2)} className="mvt-loin" strokeWidth="8.5" />}
      <path d={jambe(s.jambe)} className="mvt-corps" strokeWidth="8.5" />
      <path d={L(s.h, s.e)} className="mvt-corps" strokeWidth="13" />
      <circle cx={s.tete[0]} cy={s.tete[1]} r="8" className="mvt-tete" />
      {muscles.filter((m) => !['biceps', 'triceps', 'epaules'].includes(m)).map((m) => <path key={m} d={MUSCLES[m](s)} className="mvt-muscle" strokeWidth="5" />)}
      {charge === 'barre' && <Charge type={charge} x={cx} y={cy} />}
      <path d={L(s.e, s.bras.milieu, s.bras.bout)} className="mvt-bord" strokeWidth="9.5" />
      <path d={L(s.e, s.bras.milieu, s.bras.bout)} className="mvt-corps" strokeWidth="7" />
      {muscles.filter((m) => ['biceps', 'triceps', 'epaules'].includes(m)).map((m) => <path key={m} d={MUSCLES[m](s)} className="mvt-muscle" strokeWidth={m === 'epaules' ? 6.5 : 4} />)}
      {charge && charge !== 'barre' && <Charge type={charge} x={cx} y={cy} />}
    </>
  );
}

function Face({ haut, charge }) {
  const mains = haut ? [[21, 24], [109, 24]] : [[45, 57], [85, 57]];
  return (
    <>
      <path d="M60 58 55 106M70 58 75 106" className="mvt-corps" strokeWidth="8.5" />
      <path d="M56 26H74L70 56H60Z" className="mvt-corps mvt-plein" strokeWidth="8" />
      <circle cx="65" cy="8" r="8" className="mvt-tete" />
      {mains.map(([x, y], i) => {
        const e = [i ? 76 : 54, 25];
        return (
          <g key={x}>
            <path d={L(e, [(e[0] + x) / 2, (e[1] + y) / 2 + (haut ? 1 : 0)], [x, y])} className="mvt-corps" strokeWidth="7" />
            <path d={L(e, de(e, [x, y], 0.24))} className="mvt-muscle" strokeWidth="6.5" />
            <Charge type={charge} x={x} y={y} />
          </g>
        );
      })}
    </>
  );
}

// Départ et arrivée d'un exercice, côte à côte ; une seule position pour un exercice tenu.
function Mouvement({ exercice, muscles = [] }) {
  const m = POSES[exercice];
  if (!m) return null;
  const vues = m.face
    ? [<Face key="0" charge={m.charge} />, <Face key="1" haut charge={m.charge} />]
    : m.poses.map((pose, i) => <Profil key={pose.m.join() + i} pose={pose} muscles={muscles} charge={m.charge} decor={m.decor} />);
  const seule = vues.length === 1;
  return (
    <svg className="mvt" style={{ '--vide': videAuDessus(m).toFixed(3) }} viewBox="0 -28 286 144" aria-hidden="true" focusable="false">
      {vues.map((v, i) => (
        <g key={v.key} transform={`translate(${seule ? 78 : i * 152} 0)`}>
          <path d="M0 113H132" className="mvt-sol" />
          {v}
        </g>
      ))}
      {!seule && <path d="M140 102l5 5-5 5" className="mvt-fleche" />}
    </svg>
  );
}

export default Mouvement;
