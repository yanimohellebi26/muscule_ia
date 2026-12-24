import { groupe, semer, tache, tirage } from './outils';
import * as A from './aliments';

// L'image de chaque recette, vue de dessus. On n'y dessine que ce que la recette contient.

const OMBRE = 'rgba(13, 40, 30, 0.16)';
const Z = (x, y, rx, ry) => ({ x, y, rx, ry });

// La vaisselle dépareillée d'un placard d'étudiant.
const assiette = (bord) => (
  <>
    <circle cx="100" cy="106" r="94" fill={OMBRE} />
    <circle cx="100" cy="100" r="94" fill={bord} />
    <circle cx="100" cy="100" r="88" fill="#fffefa" />
    <circle cx="100" cy="101" r="75" fill="#dcdccf" />
    <circle cx="100" cy="102.5" r="74" fill="#f9f8f1" />
  </>
);
// Dans une assiette, le plat est dessiné puis agrandi jusqu'au bord du creux.
const servi = (bord, ...plat) => [assiette(bord), <g transform="translate(-18 -18) scale(1.18)">{groupe(...plat)}</g>];
const bol = (dehors, dedans = '#fffefa') => (
  <g className="bol">
    <circle cx="100" cy="106" r="83" fill={OMBRE} />
    <circle cx="100" cy="100" r="83" fill={dehors} />
    <circle cx="100" cy="100" r="77" fill={dedans} />
    <circle cx="100" cy="100" r="72" fill="rgba(20, 40, 30, 0.07)" />
  </g>
);
const planche = (
  <>
    <rect x="8" y="33" width="184" height="142" rx="16" fill={OMBRE} />
    <rect x="8" y="29" width="184" height="142" rx="16" fill="#a9713a" />
    <rect x="8" y="27" width="184" height="140" rx="16" fill="#d9a665" />
    <path d="M22 52h110M40 84h140M20 118h96M66 146h112" stroke="#c48d4c" strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="176" cy="44" r="6" fill="#a9713a" />
  </>
);
const poele = (
  <>
    <circle cx="88" cy="113" r="80" fill={OMBRE} />
    <path d="M136 62 178 20" stroke="#22292a" strokeWidth="17" strokeLinecap="round" />
    <path d="M164 34 178 20" stroke="#4a5557" strokeWidth="6" strokeLinecap="round" />
    <circle cx="88" cy="108" r="80" fill="#22292a" />
    <circle cx="88" cy="108" r="74" fill="#3b4547" />
    <circle cx="88" cy="108" r="70" fill="#2b3334" />
  </>
);
const platAFour = (
  <>
    <rect x="12" y="38" width="176" height="134" rx="26" fill={OMBRE} />
    <rect x="2" y="82" width="196" height="38" rx="13" fill="#a8371f" />
    <rect x="12" y="32" width="176" height="134" rx="26" fill="#cf4a2c" />
    <rect x="21" y="41" width="158" height="116" rx="19" fill="#f7efe0" />
  </>
);
const boite = (
  <>
    <rect x="12" y="38" width="176" height="134" rx="22" fill={OMBRE} />
    <rect x="12" y="32" width="176" height="134" rx="22" fill="#2f7f9c" />
    <rect x="20" y="40" width="160" height="118" rx="15" fill="#d5e8ec" />
    <path d="M100 40v118" stroke="#8dbecb" strokeWidth="4" />
  </>
);
const verre = (x, y, r, contenu) => (
  <>
    <circle cx={x} cy={y + 6} r={r} fill={OMBRE} />
    <circle cx={x} cy={y} r={r} fill="#bcd6d3" />
    <circle cx={x} cy={y} r={r - 5} fill="#e9f4f2" />
    <circle cx={x} cy={y} r={r - 10} fill={contenu} />
  </>
);

const BLEU = '#2f6f9f';
const VERT = '#3f8a5c';
const BRIQUE = '#c4502f';
const MIEL = '#d79a2b';
const TOMATE = ['#cf4327', '#a52f18', '#ea7a57'];
const TOMATE_EPICE = ['#d9692a', '#a8481a', '#f2a062'];

const rondelles = [[64, 76], [84, 66], [105, 68], [66, 99], [88, 90]];

const PLATS = {
  porridge_banane: (r) => [bol(BLEU), A.bouillie(r, Z(100, 100, 71)), A.bananes(rondelles), A.filetDeMiel(r, Z(110, 124, 36))],
  porridge_cacahuete: (r) => [bol(MIEL), A.bouillie(r, Z(100, 100, 71)), A.noix(84, 84, 1.35), A.raisins(r, Z(120, 124, 30, 22), 9)],
  fromage_blanc_avoine: (r) => [
    bol(VERT), A.laitage(r, Z(100, 100, 71)),
    <path d={tache(r, Z(77, 88, 31, 27), 0.09)} fill="#c98f2e" transform="translate(0 2)" />,
    <path d={tache(r, Z(77, 88, 31, 27), 0.09)} fill="#eec05e" />, <path d="M60 84q14-12 28 0" stroke="#fbdf9b" strokeWidth="4" fill="none" strokeLinecap="round" />,
    A.flocons(r, Z(124, 120, 30, 27), 30),
  ],
  yaourt_muesli: (r) => [bol(BRIQUE), A.laitage(r, Z(100, 100, 71)), A.flocons(r, Z(100, 96, 46, 32), 46), A.raisins(r, Z(100, 96, 42, 28), 9), A.filetDeMiel(r, Z(100, 134, 32))],
  pancakes_banane: (r) => servi(BLEU,
    ...[[94, 114, 47], [107, 105, 46], [98, 95, 46]].flatMap(([x, y, c]) => [
      <path d={tache(r, Z(x, y + 4, c), 0.025)} fill="#8f5520" />, <path d={tache(r, Z(x, y, c), 0.025)} fill="#f0cd8c" />,
      <path d={tache(r, Z(x, y, c - 5), 0.03)} fill="#cd8a3f" />,
    ]),
    <path d={tache(r, Z(98, 95, 31), 0.07)} fill="#dc9f55" />, A.bananes([[84, 84], [107, 82], [97, 103]], 12)),
  tartines_oeufs: (r) => servi(VERT, A.tartine(76, 84, -14, null, 0.92), A.tartine(114, 108, 8, A.oeufsBrouilles(r, Z(0, -2, 17, 21), 11), 1),
    A.oeufsBrouilles(r, Z(72, 82, 14, 18), 8)),
  omelette_jambon: (r) => servi(MIEL,
    <path d="M50 108C50 70 92 48 130 62 148 69 152 84 144 92 118 88 78 100 62 124 54 122 50 116 50 108Z" fill="#c98f24" transform="translate(0 4)" />,
    <path d="M50 108C50 70 92 48 130 62 148 69 152 84 144 92 118 88 78 100 62 124 54 122 50 116 50 108Z" fill="#fbd35c" />,
    <path d="M64 92C78 74 104 66 126 72" stroke="#fdeca9" strokeWidth="7" fill="none" strokeLinecap="round" />,
    A.jambon(r, Z(98, 92, 34, 9), 5), A.tranchesDePain([[100, 134, 68], [132, 118, 40]], 0.95)),
  riz_poulet_tomate: (r) => servi(BRIQUE, A.riz(r, Z(84, 92, 48, 42)), A.sauce(r, Z(118, 116, 38, 30), TOMATE), A.oignons(r, Z(118, 116, 26, 20), 6), A.volaille(108, 108, -24, 1.02)),
  pates_bolognaise: (r) => servi(BLEU, A.spaghettis(r, Z(100, 101, 61)), A.sauce(r, Z(100, 96, 35, 30), TOMATE), A.viandeHachee(r, Z(100, 96, 27, 22), 15), A.emmental(r, Z(100, 94, 24, 18), 15)),
  dahl_lentilles: (r) => [bol('#3b6e78'), A.sauce(r, Z(100, 100, 71), TOMATE_EPICE, 0.015), A.lentilles(A.CORAIL)(r, Z(112, 110, 50, 48), 90), A.tomates(r, Z(122, 126, 32, 20), 5), A.oignons(r, Z(126, 100, 24, 30), 7), A.riz(r, Z(74, 78, 38, 33), 60)],
  chili_sin_carne: (r) => [bol(BRIQUE), A.sauce(r, Z(100, 100, 71), TOMATE, 0.015), A.haricotsRouges(r, Z(112, 112, 46, 44), 24), A.mais(r, Z(110, 112, 46, 44), 24), A.oignons(r, Z(116, 114, 40, 38), 7), A.riz(r, Z(72, 76, 38, 32), 60)],
  poulet_haricots_verts: (r) => servi(VERT, A.haricotsVerts(r, Z(86, 82, 40, 30), 24), A.riz(r, Z(130, 82, 24, 22), 28), A.volaille(104, 124, 10, 1.12)),
  pates_thon: (r) => servi(MIEL, A.penne(r, Z(100, 101, 60), 32), A.sauce(r, Z(100, 99, 35, 30), TOMATE), A.thon(r, Z(100, 97, 30, 25), 9), A.oignons(r, Z(102, 100, 32, 26), 5)),
  couscous_pois_chiches: (r) => servi('#3b6e78', A.semoule(r, Z(100, 101, 61)), A.sauce(r, Z(104, 100, 38, 34), TOMATE_EPICE), A.carottes(r, Z(98, 100, 34, 30), 5), A.courgettes(r, Z(108, 98, 34, 30), 4), A.poisChiches(r, Z(102, 102, 44, 40), 17)),
  omelette_pommes_de_terre: (r) => [
    poele, <path d={tache(r, Z(88, 111, 62), 0.03)} fill="#b87d1f" />, <path d={tache(r, Z(88, 108, 62), 0.03)} fill="#f6c94e" />,
    <path d={tache(r, Z(88, 107, 54), 0.05)} fill="#fbd969" />, A.pommesDeTerre(r, Z(88, 107, 45), 17), A.oignons(r, Z(88, 107, 46), 11),
  ],
  riz_saute_oeuf: (r) => [bol(MIEL), A.riz(r, Z(100, 101, 69), 130), A.petitsPois(r, Z(100, 101, 58), 30), A.sauce(r, Z(134, 128, 13, 9), ['#7a4a1e', '#532d0d', '#a7743c']), A.oeufAuPlat(r, 88, 86, 1.22)],
  wraps_poulet: (r) => [
    planche,
    ...[[68, 96, -22], [130, 98, -22]].map(([x, y, a]) => (
      <g transform={`translate(${x} ${y}) rotate(${a})`}>
        <rect x="-27" y="-49" width="54" height="104" rx="25" fill="#8f6430" />
        <rect x="-27" y="-53" width="54" height="104" rx="25" fill="#f2dba6" />
        <path d="M-13-36v66M4-44v80M16-30v56" stroke="#d3a961" strokeWidth="4" strokeDasharray="7 13" strokeLinecap="round" />
        <ellipse cy="-31" rx="25" ry="20" fill="#d9b06a" />
        <ellipse cy="-32" rx="21" ry="16" fill="#fbf7ee" />
        {A.volaille(-3, -32, 0, 0.42, 5)}
        {A.poivrons(r, Z(2, -33, 13, 8), 4)}
      </g>
    )),
  ],
  soupe_pois_casses: (r) => [
    bol(BLEU), <path d={tache(r, Z(100, 100, 70), 0.015)} fill="#a2ac45" />, <path d={tache(r, Z(100, 100, 56), 0.05)} fill="#b2bc56" />,
    <path d="M62 92a40 40 0 0 1 60-24" stroke="#cdd57f" strokeWidth="5" fill="none" strokeLinecap="round" />,
    A.carottes(r, Z(84, 110, 34, 28), 7, 8), A.oignons(r, Z(90, 102, 36, 30), 6), A.tranchesDePain([[146, 128, 34], [124, 148, 62]], 1.12),
  ],
  colin_riz_brocoli: (r) => [boite, A.riz(r, Z(60, 100, 36, 52), 80), A.brocoli(124, 72, 1.05, -8), A.brocoli(155, 78, 1, 14), A.brocoli(139, 98, 0.95, 4), A.filetDePoisson(96, 128, -8, 1.12)],
  dinde_pates_courgettes: (r) => servi(BLEU, A.penne(r, Z(88, 88, 46, 42), 21), A.courgettes(r, Z(128, 90, 24, 30), 7), A.volaille(100, 130, -6, 1, 6), A.emmental(r, Z(82, 80, 30, 24), 14)),
  tofu_saute_riz: (r) => [bol('#3b6e78'), A.riz(r, Z(74, 90, 44, 50), 80), A.haricotsVerts(r, Z(128, 88, 28, 38), 15), A.tofu(r, Z(104, 124, 40, 24), 8), A.sauce(r, Z(70, 74, 12, 8), ['#7a4a1e', '#532d0d', '#a7743c'])],
  gratin_pates_jambon: (r) => [
    platAFour, A.penne(r, Z(100, 99, 76, 56), 46), A.jambon(r, Z(100, 99, 62, 42), 11),
    ...semer(r, 9, Z(100, 99, 62, 42)).map(([x, y]) => <path d={tache(r, Z(x, y, 14, 10), 0.2, 8)} fill="#e9a93b" opacity="0.72" />), A.emmental(r, Z(100, 99, 66, 46), 52),
  ],
  sardines_pommes_de_terre: (r) => servi(VERT, A.pommesDeTerre(r, Z(70, 90, 26, 32), 9), A.haricotsVerts(r, Z(126, 76, 28, 22), 13), A.sardine(102, 108, -14, 1.12), A.sardine(112, 130, -14, 1.12)),
  lentilles_oeufs: (r) => servi(BRIQUE, <path d={tache(r, Z(100, 101, 60), 0.04)} fill="#5c642f" />, A.lentilles(A.VERTES)(r, Z(100, 101, 56), 170),
    A.carottes(r, Z(94, 112, 42, 34), 7), A.oignons(r, Z(100, 104, 46, 40), 8), A.demiOeuf(84, 82, -18, 1.12), A.demiOeuf(121, 91, 20, 1.12)),
  pates_epinards_oeuf: (r) => servi(MIEL, A.penne(r, Z(100, 101, 60), 30), A.epinards(r, Z(100, 100, 48, 42), 11), A.oeufAuPlat(r, 102, 96, 1.15), A.emmental(r, Z(96, 120, 34, 18), 12)),
  tartine_cacahuete_banane: (r) => {
    const beurre = <><path d={tache(r, Z(0, -1, 21, 24), 0.05)} fill="#b97a38" /><path d="M-12-10q10-10 22 0" stroke="#dcaa6c" strokeWidth="4" fill="none" strokeLinecap="round" /></>;
    return [planche, A.tartine(62, 98, -8, <>{beurre}{A.bananes([[-8, -14], [9, -2], [-7, 11]], 9.4)}</>, 1.22), A.tartine(134, 98, 7, <>{beurre}{A.bananes([[8, -14], [-9, -1], [7, 11]], 9.4)}</>, 1.22)];
  },
  fromage_blanc_miel: (r) => [bol('#3b6e78'), A.laitage(r, Z(100, 100, 71)), A.filetDeMiel(r, Z(100, 102, 48))],
  shake_banane_avoine: (r) => [
    planche, verre(82, 98, 58, '#f3e2b3'), <path d="M50 88a34 34 0 0 1 40-24" stroke="#fdf5dc" strokeWidth="6" fill="none" strokeLinecap="round" />,
    A.bananes([[70, 106], [92, 98]], 11), A.flocons(r, Z(86, 122, 24, 11), 11), A.bananes([[158, 72], [168, 96]], 11), A.flocons(r, Z(162, 134, 17, 13), 9),
  ],
  oeufs_durs_pomme: () => servi(BRIQUE, A.pomme(118, 92, 12), A.demiOeuf(66, 88, -14, 1.05), A.demiOeuf(88, 130, 14, 1.05)),
  houmous_carottes: (r) => [
    planche, <circle cx="76" cy="100" r="49" fill="#2f6f9f" />, <circle cx="76" cy="98" r="45" fill="#fffefa" />,
    <path d={tache(r, Z(76, 98, 38), 0.03)} fill="#d8b47c" />, <path d="M50 98a26 24 0 1 1 48 8a18 17 0 1 1-32-10" stroke="#f1dbb1" strokeWidth="6" fill="none" strokeLinecap="round" />,
    <path d="M62 112q14 8 28-2" stroke="#e2b01f" strokeWidth="5" fill="none" strokeLinecap="round" />, A.poisChiches(r, Z(76, 92, 13, 10), 4),
    ...[[140, 50, -12], [152, 66, -4], [146, 82, -9]].map(([x, y, a]) => (
      <g transform={`translate(${x} ${y}) rotate(${a})`}><rect x="-32" y="-3" width="62" height="11" rx="4" fill="#b9540f" /><rect x="-32" y="-5.5" width="62" height="11" rx="4" fill="#f08a34" /><path d="M-26-2h48" stroke="#f9b36c" strokeWidth="2.4" strokeLinecap="round" /></g>
    )),
    A.tranchesDePain([[142, 124, 24], [170, 132, 14]], 1.05),
  ],
};

export const platsDessines = Object.keys(PLATS);

// Planche, boîte, plat à four et bol sont moins hauts qu'une assiette : on les descend pour qu'ils touchent l'étagère.
const BAS = new Set([planche, boite, platAFour]);
const estBol = (couche) => couche?.type === 'g' && couche.props.className === 'bol';

const cache = new Map();
function dessin(id) {
  if (!cache.has(id)) {
    const couches = (PLATS[id] ?? (() => [assiette(VERT)]))(tirage(id));
    const g = groupe(...couches);
    cache.set(id, BAS.has(couches[0]) ? <g transform="translate(0 20)">{g}</g> : estBol(couches[0]) ? <g transform="translate(0 9)">{g}</g> : g);
  }
  return cache.get(id);
}

function Plat({ id, className = '' }) {
  return (
    <svg className={`plat ${className}`} viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      {dessin(id)}
    </svg>
  );
}

export default Plat;
