import { batons, disques, groupe, semer, tache } from './outils';

// Les aliments vus de dessus. Chaque fonction reçoit le tirage du plat et une zone { x, y, rx, ry }.

const trait = (d, stroke, w, plus = {}) => (
  <path d={d} fill="none" stroke={stroke} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" {...plus} />
);
const tourner = (x, y, a, enfant, s = 1) => <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>{enfant}</g>;

// Grains ronds : bord sombre, corps, reflet.
const grains = (taille, corps, bord, reflet) => (rnd, z, n) => {
  const p = semer(rnd, n, z);
  return groupe(
    trait(disques(p, 0, 0.7), bord, taille + 1.6),
    trait(disques(p), corps, taille),
    trait(disques(p, -taille * 0.17, -taille * 0.2), reflet, taille * 0.3)
  );
};

export const petitsPois = grains(9, '#74b03f', '#47802a', '#c3e28d');
export const poisChiches = grains(11, '#e8bd6c', '#b07f35', '#f8dfa6');
export const mais = grains(6.6, '#fbcb35', '#cf9512', '#ffeb9c');
export const lentilles = (teinte) => grains(6, ...teinte);
export const VERTES = ['#7f8b45', '#535c2b', '#b3bd77'];
export const CORAIL = ['#ef8a3e', '#c25f1d', '#fbb77a'];

export function haricotsRouges(rnd, z, n) {
  const d = batons(rnd, semer(rnd, n, z), 6, 0.6);
  return groupe(trait(d, '#4d131f', 10.5), trait(d, '#8b2a3a', 8.5), trait(d, '#c26a74', 2));
}

export function riz(rnd, z, n = 90) {
  const p = semer(rnd, n, { ...z, rx: z.rx * 0.95, ry: (z.ry ?? z.rx) * 0.95 });
  return groupe(
    <path d={tache(rnd, { ...z, y: z.y + 2.5 }, 0.05)} fill="#cfc4a0" />,
    <path d={tache(rnd, z, 0.05)} fill="#eee6cc" />,
    trait(batons(rnd, p, 4.6), '#cdc19b', 4),
    trait(batons(rnd, p, 4.6), '#fffdf4', 2.9)
  );
}

export function semoule(rnd, z, n = 150) {
  return groupe(
    <path d={tache(rnd, { ...z, y: z.y + 2.5 }, 0.05)} fill="#c79a3d" />,
    <path d={tache(rnd, z, 0.05)} fill="#ecc566" />,
    trait(disques(semer(rnd, n, z)), '#f9e09a', 2.6),
    trait(disques(semer(rnd, n / 2, z)), '#cf9f3f', 1.8)
  );
}

export function penne(rnd, z, n = 30) {
  return groupe(
    <path d={tache(rnd, z, 0.06)} fill="#cf9b3a" />,
    ...semer(rnd, n, { ...z, rx: z.rx * 0.88, ry: (z.ry ?? z.rx) * 0.88 }).map((p) => {
      const d = batons(rnd, [p], 17, 0.15);
      return groupe(
        trait(d, '#b9822b', 9.4, { strokeLinecap: 'butt' }),
        trait(d, '#f4cd68', 7.4, { strokeLinecap: 'butt' }),
        trait(d, '#fce6a5', 1.8, { strokeLinecap: 'butt' })
      );
    })
  );
}

export function spaghettis(rnd, z, n = 26) {
  const rx = z.rx;
  return groupe(
    <path d={tache(rnd, z, 0.05)} fill="#c99435" />,
    ...Array.from({ length: n }, (_, i) => {
      const r = rx * (0.28 + 0.66 * (i / n));
      const [dx, dy] = [(rnd() - 0.5) * (rx - r) * 0.9, (rnd() - 0.5) * (rx - r) * 0.9];
      return (
        <ellipse
          cx={z.x + dx} cy={z.y + dy} rx={r} ry={r * (0.86 + rnd() * 0.14)} transform={`rotate(${rnd() * 180} ${z.x} ${z.y})`}
          fill="none" stroke={['#f6d274', '#e6b64c', '#fbe09a'][i % 3]} strokeWidth="3.1"
          strokeDasharray={`${r * (2.6 + rnd() * 2)} ${r * 0.6}`} strokeLinecap="round"
        />
      );
    })
  );
}

export function sauce(rnd, z, teinte = ['#cf4327', '#a52f18', '#ea7a57'], irr = 0.1) {
  const rx = z.rx * 0.5;
  return groupe(
    <path d={tache(rnd, { ...z, y: z.y + 1.8 }, irr)} fill={teinte[1]} />,
    <path d={tache(rnd, z, irr)} fill={teinte[0]} />,
    trait(batons(rnd, semer(rnd, 4, { ...z, rx, ry: rx * 0.7 }), z.rx * 0.32, 0.5), teinte[2], 2.4)
  );
}

const des = (corps, ombre, clair, taille, irr = 0.16) => (rnd, z, n) =>
  groupe(
    ...semer(rnd, n, z).map(([x, y]) => {
      const t = taille * (0.8 + rnd() * 0.45);
      return groupe(
        <path d={tache(rnd, { x, y: y + 1.4, rx: t, ry: t * 0.82 }, irr, 7)} fill={ombre} />,
        <path d={tache(rnd, { x, y, rx: t, ry: t * 0.82 }, irr, 7)} fill={corps} />,
        trait(`M${x - t * 0.4} ${y - t * 0.3}l${t * 0.5} ${-t * 0.12}`, clair, t * 0.2)
      );
    })
  );

export const tomates = des('#de4c30', '#a92e17', '#f59a80', 9);
export const viandeHachee = des('#8a5236', '#5a301c', '#b98262', 6);
export const thon = des('#dfb196', '#a9765a', '#f4d8c6', 9);
export const oeufsBrouilles = des('#fad25a', '#d79f27', '#fdeca9', 11);
export const pommesDeTerre = des('#f3cf74', '#bd8b32', '#fbe8b2', 11);

export function tofu(rnd, z, n) {
  return groupe(
    ...semer(rnd, n, z).map(([x, y]) =>
      tourner(x, y, rnd() * 90, (
        <>
          <rect x="-9" y="-7" width="18" height="18" rx="3" fill="#a96c2c" />
          <rect x="-9" y="-9" width="18" height="18" rx="3" fill="#e2ab5e" />
          <rect x="-6" y="-6" width="12" height="12" rx="3" fill="#f7e6bd" />
        </>
      ))
    )
  );
}

export function jambon(rnd, z, n) {
  return groupe(
    ...semer(rnd, n, z).map(([x, y]) =>
      tourner(x, y, rnd() * 180, (
        <>
          <rect x="-9" y="-5" width="18" height="13" rx="3.5" fill="#c86f6f" />
          <rect x="-9" y="-6.5" width="18" height="13" rx="3.5" fill="#f3aaa5" />
          <path d="M-7-5h13" stroke="#fdeae6" strokeWidth="2.6" strokeLinecap="round" />
        </>
      ))
    )
  );
}

export function haricotsVerts(rnd, z, n) {
  return groupe(
    ...semer(rnd, n, z).map((p) => {
      const d = batons(rnd, [p], 36, 0.22);
      return groupe(trait(d, '#2f6326', 7), trait(d, '#5b9d42', 5.2), trait(d, '#98cc74', 1.3));
    })
  );
}

export function poivrons(rnd, z, n) {
  return groupe(
    ...semer(rnd, n, z).map((p) => {
      const d = batons(rnd, [p], 26, 0.5);
      return groupe(trait(d, '#971d18', 7.4), trait(d, '#e0402f', 5.6), trait(d, '#f79a86', 1.4));
    })
  );
}

export function emmental(rnd, z, n = 26) {
  const d = batons(rnd, semer(rnd, n, z), 11, 0.4);
  return groupe(trait(d, '#d6a93a', 3.6), trait(d, '#ffeaa0', 2.5));
}

export function oignons(rnd, z, n) {
  const d = batons(rnd, semer(rnd, n, z), 15, 0.9);
  return groupe(trait(d, '#c79a55', 3.6), trait(d, '#f8e6c4', 2.2));
}

export function carottes(rnd, z, n, r = 8.5) {
  return groupe(
    ...semer(rnd, n, z).map(([x, y]) =>
      groupe(
        <circle cx={x} cy={y + 1.5} r={r} fill="#b9540f" />,
        <circle cx={x} cy={y} r={r} fill="#f08a34" />,
        <circle cx={x} cy={y} r={r * 0.5} fill="#f9b36c" />
      )
    )
  );
}

export function courgettes(rnd, z, n) {
  return groupe(
    ...semer(rnd, n, z).map(([x, y]) =>
      groupe(
        <circle cx={x} cy={y + 1.5} r="11.5" fill="#28542a" />,
        <circle cx={x} cy={y} r="10.6" fill="#e3edb4" stroke="#4d8a3d" strokeWidth="2.2" />,
        trait(disques([[x - 3.5, y - 1], [x + 3.2, y - 2.4], [x + 0.4, y + 4]]), '#a9bf6b', 2.4)
      )
    )
  );
}

export function brocoli(x, y, s = 1, a = 0) {
  const p = [[-11, -4], [-4, -12], [6, -11], [12, -3], [0, -3], [-7, 3], [8, 4]];
  return tourner(x, y, a, (
    <>
      <path d="M-6 2C-4 10-6 15-5 19h10c1-4-1-9 1-17Z" fill="#a6c56f" />
      {trait(disques(p, 0, 1.6), '#235425', 14.5)}
      {trait(disques(p), '#3f8238', 13)}
      {trait(disques([[-13, -6], [-6, -15], [4, -14], [11, -6], [-1, -7], [-8, 0], [6, 0]]), '#74b258', 4)}
    </>
  ), s);
}

export function epinards(rnd, z, n) {
  return groupe(
    ...semer(rnd, n, z).map(([x, y]) =>
      tourner(x, y, rnd() * 360, (
        <>
          <path d="M0 15C-15 8-12-11 0-17 12-11 15 8 0 15Z" fill="#1f5529" transform="translate(0 1.5)" />
          <path d="M0 15C-15 8-12-11 0-17 12-11 15 8 0 15Z" fill="#3c8540" />
          <path d="M0 18V-12M0 6l-6-5M0 6l6-5M0-2l-5-4M0-2l5-4" stroke="#8cc27c" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        </>
      ), 0.8 + rnd() * 0.25)
    )
  );
}

export function oeufAuPlat(rnd, x, y, s = 1) {
  return tourner(x, y, 0, (
    <>
      <path d={tache(rnd, { x: 0, y: 2, rx: 25, ry: 22 }, 0.13)} fill="#d9c9a1" />
      <path d={tache(rnd, { x: 0, y: 0, rx: 25, ry: 22 }, 0.13)} fill="#fffdf7" />
      <circle cx="1" cy="1" r="10" fill="#e98d13" />
      <circle cx="1" cy="0" r="9.4" fill="#fbb02b" />
      <path d="M-5-3a7 7 0 0 1 6-4" stroke="#fee2a0" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    </>
  ), s);
}

export function demiOeuf(x, y, a = 0, s = 1) {
  return tourner(x, y, a, (
    <>
      <ellipse cy="2" rx="15.5" ry="20" fill="#cfc3a6" />
      <ellipse rx="15.5" ry="20" fill="#fffdf8" />
      <circle cy="3" r="9.6" fill="#ea9317" />
      <circle cy="2.4" r="8.6" fill="#fcb535" />
      <path d="M-5 0a6 6 0 0 1 5-4" stroke="#fee3a3" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    </>
  ), s);
}

// Un filet grillé puis tranché : le dessus doré, la chair claire sur la tranche.
export function volaille(x, y, a = 0, s = 1, n = 5) {
  return tourner(x, y, a, (
    <>
      {Array.from({ length: n }, (_, i) => {
        const h = 13 + 9 * Math.sin(((i + 0.9) / (n + 0.4)) * Math.PI);
        const f = `M-9 ${-h + 5}Q-8 ${-h} 0 ${-h}T8 ${-h + 6}L9 ${h - 6}Q8 ${h} 0 ${h}T-9 ${h - 5}Z`;
        return (
          <g key={i} transform={`translate(${(i - (n - 1) / 2) * 15} 0) rotate(12)`}>
            <path d={f} fill="#7d481c" transform="translate(1 3)" />
            <path d={f} fill="#d2934a" />
            <path d={`M-6 ${-h + 5}L-6.6 ${h - 6}`} stroke="#fbeacb" strokeWidth="5" strokeLinecap="round" />
            <path d={`M1 ${-h * 0.45}l6 -2M1 ${h * 0.12}l6.6 -2M1 ${h * 0.68}l6 -2`} stroke="#8a5122" strokeWidth="2.6" strokeLinecap="round" />
          </g>
        );
      })}
    </>
  ), s);
}

export function filetDePoisson(x, y, a = 0, s = 1) {
  return tourner(x, y, a, (
    <>
      <path d="M-40 3C-36-15-8-20 16-16 34-13 45-4 42 5 37 18 6 20-14 18-30 17-42 13-40 3Z" fill="#c2a876" transform="translate(0 2.5)" />
      <path d="M-40 3C-36-15-8-20 16-16 34-13 45-4 42 5 37 18 6 20-14 18-30 17-42 13-40 3Z" fill="#fdf8ea" />
      <path d="M-24-7q7 9 1 21M-9-12q8 13 1 28M7-13q8 13 1 28M23-11q7 11 0 23" stroke="#dcc9a0" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M-34-3C-26-12-6-15 14-13" stroke="#e3b566" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    </>
  ), s);
}

export function sardine(x, y, a = 0, s = 1) {
  return tourner(x, y, a, (
    <>
      <path d="M-34 0C-24-12 8-13 24-3L38-11 34 1 39 12 24 5C8 13-24 12-34 0Z" fill="#46606c" transform="translate(0 2)" />
      <path d="M-34 0C-24-12 8-13 24-3L38-11 34 1 39 12 24 5C8 13-24 12-34 0Z" fill="#a9bec6" />
      <path d="M-34 0C-24-12 8-13 24-3 6-4-16-4-34 0Z" fill="#5d7c8a" />
      <path d="M-20 5C-6 9 8 8 20 4" stroke="#e8f0f2" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <circle cx="-25" cy="-1" r="2.4" fill="#17232a" />
    </>
  ), s);
}

export function bananes(points, r = 11) {
  return groupe(
    ...points.map(([x, y]) =>
      groupe(
        <circle cx={x} cy={y + 1.6} r={r} fill="#cda63d" />,
        <circle cx={x} cy={y} r={r} fill="#fdf0b9" stroke="#f0d672" strokeWidth="1.8" />,
        trait(disques([[x, y - 2.6], [x - 2.5, y + 1.8], [x + 2.5, y + 1.8]]), '#b08f3f', 1.9)
      )
    )
  );
}

export function raisins(rnd, z, n) {
  const d = batons(rnd, semer(rnd, n, z), 3.4);
  return groupe(trait(d, '#2c1222', 7.6), trait(d, '#5e2f4b', 6), trait(d, '#a2738d', 1.4));
}

export function flocons(rnd, z, n) {
  const p = semer(rnd, n, z);
  return groupe(trait(disques(p, 0, 0.9), '#ae8a4d', 8), trait(disques(p), '#f0dcb0', 7), trait(batons(rnd, p, 3.4), '#c8a870', 1.2));
}

export function bouillie(rnd, z) {
  return groupe(<path d={tache(rnd, z, 0.02)} fill="#efe0bd" />, flocons(rnd, { ...z, rx: z.rx * 0.86 }, 38));
}

export function laitage(rnd, z) {
  const t = (k, w, c) => trait(`M${z.x - z.rx * k} ${z.y + z.rx * 0.1 * k}a${z.rx * k} ${z.rx * k * 0.9} 0 0 1 ${z.rx * 1.7 * k} ${-z.rx * 0.45 * k}`, c, w);
  return groupe(<path d={tache(rnd, z, 0.02)} fill="#fbf7ee" />, t(0.78, 3, '#e3dac6'), t(0.5, 3, '#e3dac6'), t(0.64, 3, '#ffffff'));
}

export function filetDeMiel(rnd, z) {
  // Un filet qui s'enroule en tombant de la cuillère, puis quelques gouttes.
  const r = z.rx;
  const pts = Array.from({ length: 60 }, (_, i) => {
    const t = i / 59;
    const a = t * 6 * Math.PI + 0.6;
    const k = r * (0.24 + 0.1 * Math.sin(t * 9));
    return [z.x - r * 0.72 + t * r * 1.44 + Math.cos(a) * k, z.y + Math.sin(a) * k * 1.25 + (t - 0.5) * r * 0.35];
  });
  const d = `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;
  const gouttes = disques([[z.x + r * 0.98, z.y + r * 0.42], [z.x - r * 0.95, z.y - r * 0.36]]);
  return groupe(trait(d, '#c27a12', 4.6), trait(gouttes, '#c27a12', 7), trait(d, '#f0a526', 3.2), trait(gouttes, '#f0a526', 5.4), trait(d, '#fdd98a', 0.9));
}

export function noix(x, y, s = 1, teinte = ['#c5853f', '#8d5722', '#e9b77c']) {
  return tourner(x, y, 0, (
    <>
      <path d="M-20 1C-21-13-6-19 6-16 19-13 24-2 18 8 11 19-19 18-20 1Z" fill={teinte[1]} transform="translate(0 2)" />
      <path d="M-20 1C-21-13-6-19 6-16 19-13 24-2 18 8 11 19-19 18-20 1Z" fill={teinte[0]} />
      <path d="M-11 0C-10-8 1-11 8-7 14-3 10 6 3 6-3 6-4 0 1-1" stroke={teinte[2]} strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  ), s);
}

export function tartine(x, y, a, garniture, s = 1) {
  const f = 'M-27-19C-34-34-14-36 0-35 14-36 34-34 27-19 25-14 27 4 27 22 27 29 24 31 18 31H-18C-24 31-27 29-27 22-27 4-25-14-27-19Z';
  return tourner(x, y, a, (
    <>
      <path d={f} fill="#7d4718" transform="translate(0 3)" />
      <path d={f} fill="#bd7a35" />
      <path d={f} fill="#f3d8a6" transform="translate(0 -.4) scale(.88)" />
      {garniture}
    </>
  ), s);
}

export function tranchesDePain(places, s = 1) {
  return groupe(
    ...places.map(([x, y, a]) =>
      tourner(x, y, a, (
        <>
          <ellipse cy="3" rx="15" ry="22" fill="#7d4718" />
          <ellipse rx="15" ry="22" fill="#c8873d" />
          <ellipse rx="11.6" ry="18.4" fill="#f8e4bb" />
          {trait(disques([[-4, -8], [4, -2], [-3, 6], [5, 9], [1, -13]]), '#dfbc80', 3.2)}
        </>
      ), s)
    )
  );
}

// Des lamelles de pomme en éventail.
export function pomme(x, y, a = 0, n = 5) {
  return tourner(x, y, a, (
    <>
      {Array.from({ length: n }, (_, i) => (
        <g key={i} transform={`rotate(${(i - (n - 1) / 2) * 24} 0 46)`}>
          <path d="M0-26C17-20 17 18 0 26-13 14-13-14 0-26Z" fill="#8f1f1b" transform="translate(1.5 2)" />
          <path d="M0-26C17-20 17 18 0 26-13 14-13-14 0-26Z" fill="#d23a31" />
          <path d="M-1.5-23C10-17 10 15-1.5 23-13 13-13-13-1.5-23Z" fill="#fdf3cf" />
          <path d="M-7-5q-3 5 0 10" stroke="#d8c58d" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <path d="M-5 0v4" stroke="#6b3b1b" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      ))}
    </>
  ));
}
