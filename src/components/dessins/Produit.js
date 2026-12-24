import { groupe, tirage } from './outils';
import * as A from './aliments';

// Les aliments tels qu'on les prend en rayon, vus de face et posés sur l'étagère (bas à y = 116).
// Aucune marque : l'emballage montre son contenu, avec les mêmes dessins que les plats.

const Z = (x, y, rx, ry) => ({ x, y, rx, ry });
const vu = (x, y, s, ...e) => <g transform={`translate(${x} ${y}) scale(${s})`}>{groupe(...e)}</g>;
const ligne = (d, stroke, w) => <path d={d} fill="none" stroke={stroke} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;

const sachet = (teinte, ombre, contenu, fenetre = '#fffefa') => (
  <>
    <path d="M22 18h56l4 92q0 6-6 6H24q-6 0-6-6Z" fill={teinte} />
    <path d="M70 18h8l4 92q0 6-6 6h-7q5-40 1-98Z" fill={ombre} />
    <path d="M20 6h60v13H20Z" fill={ombre} />
    <path d="M24 6v13M32 6v13M40 6v13M48 6v13M56 6v13M64 6v13M72 6v13" stroke={teinte} strokeWidth="2" />
    <rect x="27" y="46" width="42" height="50" rx="9" fill={fenetre} />
    {contenu}
    <path d="M30 31h30" stroke="#fffefa" strokeWidth="5" strokeLinecap="round" />
  </>
);
const surgele = (teinte, ombre, contenu, froid = true) => (
  <>
    <path d="M10 22 14 17 18 22 22 17 26 22 30 17 34 22 38 17 42 22 46 17 50 22 54 17 58 22 62 17 66 22 70 17 74 22 78 17 82 22 86 17 90 22V112L86 116 82 112 78 116 74 112 70 116 66 112 62 116 58 112 54 116 50 112 46 116 42 112 38 116 34 112 30 116 26 112 22 116 18 112 14 116 10 112Z" fill={teinte} />
    <path d="M80 22 86 17 90 22V112L86 116 80 112Q86 66 80 22Z" fill={ombre} />
    <path d={froid ? 'M50 26v13M44.4 29.2l11.2 6.6M55.6 29.2l-11.2 6.6' : 'M34 33h28'} stroke="#fffefa" strokeWidth={froid ? 2.8 : 5} strokeLinecap="round" />
    <ellipse cx="48" cy="74" rx="32" ry="28" fill="#fffefa" />
    {contenu}
  </>
);
const conserve = (teinte, ombre, contenu, h = 72) => (
  <>
    <rect x="18" y={116 - h} width="64" height={h} rx="5" fill="#9fb0b3" />
    <rect x="18" y={116 - h + 9} width="64" height={h - 18} fill={teinte} />
    <rect x="70" y={116 - h + 9} width="12" height={h - 18} fill={ombre} />
    <ellipse cx="50" cy={116 - h + 2} rx="32" ry="6" fill="#dfe7e8" />
    <ellipse cx="50" cy={116 - h + 2} rx="25" ry="3.6" fill="#b9c7ca" />
    <circle cx="46" cy={116 - h / 2} r={Math.min(23, h / 2 - 10)} fill="#fffefa" />
    {contenu}
  </>
);
const boiteBasse = (teinte, ombre, contenu) => (
  <>
    <rect x="8" y="78" width="84" height="38" rx="9" fill="#8fa1a5" />
    <rect x="8" y="84" width="84" height="25" fill={teinte} />
    <path d="M78 84h14v25H78Z" fill={ombre} />
    <rect x="8" y="72" width="84" height="12" rx="6" fill="#dfe7e8" />
    <path d="M42 74h12" stroke="#93a5a8" strokeWidth="4" strokeLinecap="round" />
    {contenu}
  </>
);
const brique = (teinte, ombre, contenu) => (
  <>
    <path d="M24 32 32 14h36l8 18v78q0 6-6 6H30q-6 0-6-6Z" fill="#fffefa" />
    <path d="M24 66h52v44q0 6-6 6H30q-6 0-6-6Z" fill={teinte} />
    <path d="M66 32h10v78q0 6-6 6h-4Z" fill={ombre} opacity="0.4" />
    <path d="M24 32 32 14h36l8 18Z" fill={teinte} />
    <rect x="30" y="5" width="40" height="10" rx="2" fill={ombre} />
    {contenu}
  </>
);
const bouteille = (liquide, ombre, bouchon, etiquette, contenu) => (
  <>
    <rect x="41" y="4" width="18" height="13" rx="3" fill={bouchon} />
    <path d="M42 17h16v14q14 9 14 25v52q0 8-8 8H36q-8 0-8-8V56q0-16 14-25Z" fill={liquide} />
    <path d="M58 31q14 9 14 25v52q0 8-8 8h-4q4-50-4-85Z" fill={ombre} />
    <rect x="28" y="62" width="44" height="36" fill={etiquette} />
    {contenu}
  </>
);
const bocal = (contenuTeinte, ombre, couvercle, contenu) => (
  <>
    <rect x="22" y="40" width="56" height="76" rx="11" fill={contenuTeinte} />
    <path d="M66 40h1q11 0 11 11v54q0 11-11 11h-3q6-38 2-76Z" fill={ombre} />
    <rect x="25" y="28" width="50" height="16" rx="4" fill={couvercle} />
    <path d="M31 32v8M39 32v8M47 32v8M55 32v8M63 32v8" stroke="rgba(255,255,255,.45)" strokeWidth="2" />
    <rect x="22" y="62" width="50" height="34" fill="#fffefa" />
    {contenu}
  </>
);
const potBlanc = (teinte, ombre, contenu) => (
  <>
    <path d="M14 54h72l-7 56q-1 6-7 6H28q-6 0-7-6Z" fill="#fffefa" />
    <path d="M17 78h66l-4 32q-1 6-7 6H28q-6 0-7-6Z" fill={teinte} />
    <path d="M74 54h12l-7 56q-1 6-7 6h-4q7-30 6-62Z" fill={ombre} opacity="0.55" />
    <rect x="10" y="45" width="80" height="12" rx="5" fill={teinte} />
    {contenu}
  </>
);
const barquette = (contenu, teinte = '#22292a') => (
  <>
    <rect x="5" y="44" width="90" height="72" rx="10" fill={teinte} />
    <rect x="11" y="50" width="78" height="60" rx="7" fill="#f5f1e6" />
    {contenu}
    <path d="M18 58 34 54M18 68 44 58" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.75" />
    <rect x="58" y="92" width="28" height="15" rx="2" fill="#fffefa" />
    <path d="M62 97h18M62 102h11" stroke="#7d8b87" strokeWidth="2" strokeLinecap="round" />
  </>
);

const carotte = (x, a) => (
  <g transform={`translate(${x} 116) rotate(${a})`}>
    <path d="M-3-66q-10-14-6-26M0-66q0-16 1-30M3-66q9-13 7-25" stroke="#3f8238" strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d="M-11-60Q0-72 11-60 10-22 1 0-10-24-11-60Z" fill="#f08a34" />
    <path d="M4-66q7 2 7 6Q10-22 1 0 8-34 4-66Z" fill="#cd6413" />
    <path d="M-8-48h8M-7-34h6M4-41h5" stroke="#cd6413" strokeWidth="2.4" strokeLinecap="round" />
  </g>
);
const oignon = (x, y, s) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0-52C2-40 27-34 27-13 27 4 12 8 0 8S-27 4-27-13C-27-34-2-40 0-52Z" fill="#d9984a" />
    <path d="M0-52C2-40 27-34 27-13 27 4 12 8 0 8 16-8 14-30 0-52Z" fill="#b87327" />
    <path d="M-15 0q-9-17 7-34M0 6q-4-20 0-44" stroke="#f1c488" strokeWidth="2.4" fill="none" strokeLinecap="round" />
  </g>
);

const PRODUITS = {
  riz_blanc: (r) => sachet('#2f6f9f', '#22557c', A.riz(r, Z(48, 71, 17, 20), 34)),
  pates: (r) => sachet('#d23f2b', '#a32c1b', vu(48, 71, 0.72, A.penne(r, Z(0, 0, 24, 28), 11))),
  flocons_avoine: (r) => sachet('#c98a3a', '#a06a24', A.flocons(r, Z(48, 71, 16, 20), 20)),
  semoule: (r) => sachet('#e2a72f', '#b9841b', A.semoule(r, Z(48, 71, 17, 20), 50)),
  farine: () => sachet('#e9e2d0', '#cbbf9f', groupe(ligne('M48 90V58', '#c9942f', 3), ligne('M48 80l-9-6M48 80l9-6M48 71l-9-6M48 71l9-6M48 62l-7-6M48 62l7-6', '#dda93f', 5)), '#fffefa'),
  sucre: () => sachet('#f3f4ef', '#cdd6d2', groupe(...[[42, 82], [54, 82], [48, 70]].map(([x, y]) => <rect x={x - 6} y={y - 6} width="11" height="11" rx="2" fill="#ffffff" stroke="#b9c6c1" strokeWidth="2" />)), '#dbe8ec'),
  lentilles_vertes: (r) => sachet('#5f7a3a', '#465c28', vu(48, 71, 1, A.lentilles(A.VERTES)(r, Z(0, 0, 15, 19), 26))),
  lentilles_corail: (r) => sachet('#dd6f2c', '#b0521a', vu(48, 71, 1, A.lentilles(A.CORAIL)(r, Z(0, 0, 15, 19), 26))),
  pois_casses: (r) => sachet('#8a9c35', '#697825', A.lentilles(['#a9b94c', '#76842c', '#d3de8b'])(r, Z(48, 71, 15, 19), 26)),
  raisins_secs: (r) => sachet('#6b3a5b', '#4e2741', A.raisins(r, Z(48, 71, 14, 18), 14)),
  pois_chiches: (r) => conserve('#c8862a', '#9d661a', A.poisChiches(r, Z(46, 80, 14, 14), 8)),
  haricots_rouges: (r) => conserve('#8b2a3a', '#671b29', A.haricotsRouges(r, Z(46, 80, 14, 14), 8)),
  mais: (r) => conserve('#3f8a5c', '#2c6843', A.mais(r, Z(46, 80, 15, 15), 17)),
  tomates_pelees: (r) => conserve('#d23f2b', '#a32c1b', vu(46, 80, 0.95, A.tomates(r, Z(0, 0, 11, 11), 4))),
  concentre_tomate: () => conserve('#d23f2b', '#a32c1b', <circle cx="46" cy="93" r="7" fill="#de4c30" />, 46),
  thon: () => boiteBasse('#2f6f9f', '#22557c', vu(42, 97, 0.5, A.sardine(0, 0, 0, 1))),
  sardines: () => boiteBasse('#c4502f', '#983a1f', groupe(vu(42, 92, 0.42, A.sardine(0, 0, 0, 1)), vu(46, 102, 0.42, A.sardine(0, 0, 0, 1)))),
  lait: () => brique('#2f6f9f', '#22557c', <path d="M50 76c8 11 12 16 12 22a12 12 0 0 1-24 0c0-6 4-11 12-22Z" fill="#fffefa" />),
  boisson_soja: (r) => brique('#7d9c4a', '#5d7833', vu(49, 93, 0.9, A.poisChiches(r, Z(0, 0, 10, 10), 5))),
  coulis_tomate: (r) => bocal('#d23f2b', '#a32c1b', '#3f8a5c', vu(47, 79, 0.8, A.tomates(r, Z(0, 0, 9, 8), 3))),
  huile_colza: () => bouteille('#f0bd2f', '#cc9614', '#3f8a5c', '#fffefa', groupe(...[[50, 74], [41, 82], [59, 82], [50, 88]].map(([x, y]) => <circle cx={x} cy={y} r="5.6" fill="#f2c62f" stroke="#c99a12" strokeWidth="1.4" />))),
  sauce_soja: () => bouteille('#4b2413', '#32150a', '#c4342a', '#f4e6c4', ligne('M40 74h20M40 82h20M40 90h12', '#4b2413', 3.4)),
  beurre_cacahuete: () => bocal('#c08043', '#9a6029', '#c4502f', vu(47, 79, 0.62, A.noix(0, 0, 1))),
  miel: () => bocal('#eda327', '#c47f10', '#fbf3dc', groupe(<path d="M47 66l11 6.4v12.8L47 91.6l-11-6.4V72.4Z" fill="#f6bd45" stroke="#c47f10" strokeWidth="2" />)),
  confiture: () => bocal('#a52436', '#7c1526', '#fffefa', groupe(<circle cx="42" cy="81" r="7" fill="#c4304a" />, <circle cx="53" cy="83" r="7" fill="#a52436" />, ligne('M42 74q3-7 11-6M53 76q0-5 0-8', '#3f8238', 2))),
  compote: () => (
    <>
      {[4, 52].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <rect x="15" y="38" width="14" height="12" rx="3" fill="#74b03f" /><path d="M18 50h8v8h-8Z" fill="#dfe7e8" />
          <path d="M4 58h36l3 52q0 6-6 6H7q-6 0-6-6Z" fill="#eec05e" /><path d="M34 58h6l3 52q0 6-6 6h-4q5-28 1-58Z" fill="#bf8e2b" /><path d="M4 58h36l.4 7H3.6Z" fill="#bf8e2b" />
          <circle cx="20" cy="90" r="12.5" fill="#fffefa" /><circle cx="20" cy="91" r="7.5" fill="#d23a31" />{ligne('M20 84q0-3 3-5', '#5b3417', 2)}
        </g>
      ))}
    </>
  ),
  fromage_blanc: () => potBlanc('#2f7f9c', '#b9cfd4', ligne('M34 68q9-9 16 0t16 0', '#c8d8da', 4)),
  yaourt: () => (
    <>
      {[[8, 0], [52, 0]].map(([x]) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d="M2 76h36l-4 36q-.6 4-5 4H11q-4.4 0-5-4Z" fill="#fffefa" />
          <path d="M3.6 90h32.8l-2.4 22q-.6 4-5 4H11q-4.4 0-5-4Z" fill="#e58fa0" />
          <path d="M31 76h7l-4 36q-.6 4-5 4h-2q4-18 4-40Z" fill="#b76576" opacity="0.4" />
          <rect x="0" y="70" width="40" height="8" rx="3.5" fill="#c4d2d4" />
        </g>
      ))}
    </>
  ),
  oeufs: () => (
    <>
      {[20, 40, 60, 80].map((x) => <path key={x} d={`M${x - 10} 82C${x - 10} 62 ${x - 5} 54 ${x} 54S${x + 10} 62 ${x + 10} 82Z`} fill={x % 40 ? '#e7bd93' : '#f1cfa9'} />)}
      <path d="M4 80q6-7 12 0t12 0 12 0 12 0 12 0 12 0 12 0 8 0v30q0 6-6 6H12q-6 0-6-6Z" fill="#8c98a0" />
      <path d="M4 80q6-7 12 0t12 0 12 0 12 0 12 0 12 0 12 0 8 0v7H4Z" fill="#a9b4bb" />
      <rect x="30" y="93" width="40" height="15" rx="2" fill="#fffefa" />
    </>
  ),
  beurre: () => (
    <>
      <path d="M12 82 24 72h70l-6 10v34H12Z" fill="#dfae35" /><rect x="12" y="82" width="70" height="34" rx="3" fill="#ffe27a" />
      <rect x="12" y="82" width="34" height="34" rx="3" fill="#e9f0ee" /><path d="M12 82 24 72h30l-8 10Z" fill="#c5d3d0" /><path d="M20 94h18M20 103h11" stroke="#8fa39d" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  emmental: (r) => surgele('#e9b83a', '#c0901c', vu(48, 74, 0.95, A.emmental(r, Z(0, 0, 25, 21), 34)), false),
  tofu: () => barquette(<><rect x="24" y="60" width="50" height="40" rx="5" fill="#cdbf98" /><rect x="24" y="56" width="50" height="40" rx="5" fill="#fbf4df" /><path d="M33 66h20M60 78h7M34 85h13" stroke="#e6dabb" strokeWidth="3" strokeLinecap="round" /></>, '#5d8f4c'),
  poulet_filet: () => barquette(<><path d="M20 84C18 62 44 54 60 60 80 66 78 92 58 98 38 104 22 100 20 84Z" fill="#e59d8a" /><path d="M20 81C18 60 44 52 60 58 80 64 78 88 58 94 38 100 22 97 20 81Z" fill="#f8c5b4" />{ligne('M32 82q10-16 30-12', '#fde3d9', 4)}</>),
  dinde_escalope: () => barquette(<><path d="M18 78C22 58 52 54 74 62 84 70 76 90 56 92 36 98 18 94 18 78Z" fill="#d98b7a" /><path d="M18 75C22 56 52 52 74 60 84 68 76 86 56 89 36 95 18 91 18 75Z" fill="#f3b8a8" />{ligne('M30 76q18-10 38-8M34 85q12-6 24-5', '#fbdcd2', 3.4)}</>),
  jambon: () => barquette(<><path d="M22 90C16 66 36 54 56 56 78 58 84 78 74 92Z" fill="#fdeae6" /><path d="M26 90C21 70 38 59 55 61 74 63 79 79 70 92Z" fill="#f3aaa5" />{ligne('M38 82q6-10 20-8', '#fbd3cf', 4)}</>, '#a8375a'),
  steak_hache: () => (
    <>
      <path d="M8 34h84v76q0 6-6 6H14q-6 0-6-6Z" fill="#b5342a" /><path d="M80 34h12v76q0 6-6 6h-8q5-40 2-82Z" fill="#8c231b" /><path d="M8 34 16 24h68l8 10Z" fill="#d8594d" />
      <circle cx="44" cy="78" r="27" fill="#fffefa" /><circle cx="44" cy="80" r="20" fill="#5a301c" /><circle cx="44" cy="77" r="20" fill="#8a5236" />{ligne('M31 72l25-7M31 81l27-8M35 89l21-6', '#5a301c', 3)}
    </>
  ),
  colin: () => surgele('#2f7f9c', '#215f76', vu(48, 75, 0.62, A.filetDePoisson(0, 0, -10, 1))),
  epinards: (r) => surgele('#2f7d4d', '#205c37', vu(48, 74, 1, A.epinards(r, Z(0, 0, 14, 10), 4))),
  haricots_verts: (r) => surgele('#4f9a45', '#377531', vu(48, 74, 0.95, A.haricotsVerts(r, Z(0, 0, 13, 12), 9))),
  brocoli: () => surgele('#3c8a63', '#296648', groupe(A.brocoli(38, 70, 0.95, -10), A.brocoli(60, 77, 0.9, 12))),
  petits_pois: (r) => surgele('#6aa53a', '#4c7d26', A.petitsPois(r, Z(48, 74, 22, 18), 15)),
  legumes_couscous: (r) => surgele('#dd7a2c', '#b35a17', vu(48, 74, 0.9, A.courgettes(r, Z(0, -2, 15, 12), 2), A.carottes(r, Z(0, 0, 18, 15), 4), A.poisChiches(r, Z(0, 2, 20, 15), 4))),
  baguette: () => (
    <g transform="translate(50 116) rotate(9)">
      <path d="M-15-2C-19-40-17-96-3-114 6-118 14-108 15-92 18-50 17-20 13-2Z" fill="#c98843" /><path d="M4-116C12-112 15-104 15-92 18-50 17-20 13-2H4Q14-60 4-116Z" fill="#9f6325" />
      {ligne('M-9-22 6-34M-10-44 6-56M-9-66 6-78M-6-88 6-98', '#f4d9a4', 6)}
      <path d="M-20-44 20-40 17 0H-17Z" fill="#f4efe2" /><path d="M8-41l12 1L17 0H8Z" fill="#d6cdb6" />
    </g>
  ),
  pain_de_mie_complet: () => (
    <>
      <path d="M16 50C10 34 30 32 50 32S90 34 84 50V110q0 6-6 6H22q-6 0-6-6Z" fill="#96591f" /><path d="M22 54C18 40 34 39 50 39S82 40 78 54V104q0 5-5 5H27q-5 0-5-5Z" fill="#dcb072" />
      <path d="M16 74h68v24H16Z" fill="#fffefa" opacity="0.94" /><path d="M16 74h68v5H16Z" fill="#c4502f" />{ligne('M50 32V20M40 14q10 10 20 0M42 24h16', '#c4502f', 4)}
    </>
  ),
  tortillas: () => (
    <>
      {[0, 1, 2, 3].map((i) => <g key={i}><ellipse cx="50" cy={107 - i * 7} rx="44" ry="9" fill="#c99c55" /><ellipse cx="50" cy={104 - i * 7} rx="44" ry="9" fill="#f4dfae" /></g>)}
      {ligne('M28 82h9M46 86h11M62 80h8M44 79h5', '#cf9f58', 3)}
    </>
  ),
  pommes_de_terre: () => (
    <>
      {[[28, 98, 21, 16, -12], [68, 98, 24, 17, 8], [48, 76, 23, 16, -4]].map(([x, y, a, b, t]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${t})`}><ellipse rx={a} ry={b} fill="#a87430" /><ellipse cx="-1.5" cy="-2.5" rx={a - 2} ry={b - 3} fill="#dcab5e" />{ligne('M-9-5h2M5-7h2M2 3h2M10 0h1', '#a87430', 3)}</g>
      ))}
    </>
  ),
  carotte: () => <>{carotte(30, -9)}{carotte(70, 9)}{carotte(50, 0)}</>,
  oignon: () => <>{oignon(30, 106, 0.95)}{oignon(68, 107, 1.05)}</>,
  courgette: () => (
    <>
      {[[34, -8], [62, 9]].map(([x, a]) => (
        <g key={x} transform={`translate(${x} 116) rotate(${a})`}><path d="M-13-6C-15-40-13-74-8-88H7C13-72 15-36 12-6 8 2-9 2-13-6Z" fill="#4d8a3d" /><path d="M1-88h6C13-72 15-36 12-6 9 0 4 1 0 0 8-30 7-60 1-88Z" fill="#2f6326" />{ligne('M-7-14V-60', '#8fc070', 3)}<path d="M-6-86-4-100H4L6-86Z" fill="#a9bf6b" /></g>
      ))}
    </>
  ),
  poivron: () => (
    <>
      <path d="M50 48C70 34 92 48 88 74 86 100 72 118 62 114 56 111 54 114 50 116 46 114 44 111 38 114 28 118 14 100 12 74 8 48 30 34 50 48Z" fill="#d7382d" /><path d="M72 41C88 44 91 58 88 74 86 100 72 118 62 114 82 92 84 62 72 41Z" fill="#a5231b" />
      {ligne('M26 60q-5 18 5 36', '#f38a7a', 6)}{ligne('M50 50q-3-16 8-26', '#3f8238', 8)}
    </>
  ),
  champignons: () => (
    <>
      {[[34, 1], [70, 0.82]].map(([x, s]) => <g key={x} transform={`translate(${x} 116) scale(${s})`}><path d="M-10 0V-28H10V0Z" fill="#efe5d2" /><path d="M-30-26C-30-58 30-58 30-26 18-18-18-18-30-26Z" fill="#d9c4a1" />{ligne('M-17-38q6-9 15-9', '#f5ead4', 5)}</g>)}
    </>
  ),
  poireau: () => (
    <g transform="translate(50 116) rotate(6)">
      <path d="M-9-64-26-108-8-92 0-114 9-92 25-106 9-64Z" fill="#3f8238" /><path d="M-9-66H9L8-34H-8Z" fill="#a9cf83" /><path d="M-8-40H8L10-6Q0 2-10-6Z" fill="#f6f5e6" />{ligne('M-6-1v3M0 0v3M6-1v3', '#d8d3b4', 2)}
    </g>
  ),
  banane: () => (
    <>
      <path d="M28 34C14 66 30 104 72 112 80 114 84 106 78 101 52 92 40 66 42 36Z" fill="#d3a017" transform="translate(-2 2)" />
      <path d="M34 32C24 64 42 98 80 104 88 104 90 96 84 92 60 84 48 62 48 34Z" fill="#fad23f" /><path d="M42 32C44 64 58 82 88 88 95 86 95 79 88 77 68 72 58 54 54 32Z" fill="#ffe26c" />
      <path d="M32 36 36 16h15l4 18Q44 42 32 36Z" fill="#8a6a1c" />
    </>
  ),
  pomme: () => (
    <>
      <path d="M50 52C64 40 90 46 88 74 86 102 68 120 50 113 32 120 14 102 12 74 10 46 36 40 50 52Z" fill="#d23a31" /><path d="M72 45C84 48 89 58 88 74 86 102 68 120 50 113 80 104 86 72 72 45Z" fill="#a3241d" />
      {ligne('M26 62q-6 14 1 28', '#f08d80', 6)}{ligne('M50 54q0-16 8-24', '#6b3b1b', 5)}<path d="M57 38q12-14 26-8-8 15-26 8Z" fill="#5b9d42" />
    </>
  ),
  // Allergènes absents de la base d'aliments, dessinés pour le formulaire du profil.
  noix: () => <>{vu(30, 99, 1.15, A.noix(0, 0, 1))}{vu(72, 100, 1.05, A.noix(0, 0, 1))}{vu(51, 72, 1.1, A.noix(0, 0, 1))}</>,
  sesame: () => sachet('#b9a06a', '#947d4b', <g>{ligne('M37 60l2 3M46 56l-2 3M56 61l2 3M41 70l-2 3M51 69l2 3M60 73l-2 3M36 80l2 3M46 81l-2 3M56 84l2 3', '#fffdf2', 4.6)}{ligne('M37 60l2 3M46 56l-2 3M56 61l2 3M41 70l-2 3M51 69l2 3M60 73l-2 3M36 80l2 3M46 81l-2 3M56 84l2 3', '#e3cd95', 2)}</g>, '#c9ae72'),
  orange: () => (<><circle cx="50" cy="80" r="36" fill="#f08a24" /><path d="M66 48A36 36 0 0 1 50 116 50 50 0 0 0 66 48Z" fill="#c9650d" />{ligne('M28 72q3-13 14-18', '#fbbd73', 6)}<path d="M50 48q8-14 22-10-6 13-22 10Z" fill="#5b9d42" /></>),
};

export const produitsDessines = Object.keys(PRODUITS);

const cache = new Map();
const dessin = (id) => {
  if (!cache.has(id)) cache.set(id, PRODUITS[id] ? PRODUITS[id](tirage(id)) : sachet('#8a9a94', '#6b7a75', null));
  return cache.get(id);
};

function Produit({ id, className = '' }) {
  return (
    <svg className={`produit ${className}`} viewBox="0 0 100 118" aria-hidden="true" focusable="false">
      {dessin(id)}
    </svg>
  );
}

export default Produit;
