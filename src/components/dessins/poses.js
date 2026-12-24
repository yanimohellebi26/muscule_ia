// Schémas de mouvement : un corps de longueurs fixes, vu de profil et tourné vers la droite. Chaque
// position donne la hanche (h), l'inclinaison du buste (t, en degrés), la main (m) et la cheville (p) ;
// coude et genou en sont déduits. Sol à y = 110.

export const CORPS = { buste: 34, bras: 17, avantBras: 17, cuisse: 25, jambe: 24 };

const rad = (a) => (a * Math.PI) / 180;

// Articulation entre a et b (deux os de longueurs l1 et l2), du côté donné par signe.
export function articulation(a, b, l1, l2, signe) {
  let [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const brut = Math.hypot(dx, dy) || 0.01;
  [dx, dy] = [dx / brut, dy / brut];
  const d = Math.min(Math.max(brut, Math.abs(l1 - l2) + 0.5), l1 + l2 - 0.2);
  const bout = [a[0] + dx * d, a[1] + dy * d];
  const k = (d * d + l1 * l1 - l2 * l2) / (2 * d);
  const e = Math.sqrt(Math.max(0, l1 * l1 - k * k)) * signe;
  return { milieu: [a[0] + dx * k + dy * e, a[1] + dy * k - dx * e], bout };
}

export function squelette(pose) {
  const { h, t = 0, m, p, m2, p2, coude = -1, genou = 1, coude2 = coude, genou2 = genou, pied = 0, pied2 = pied, nuque = 0 } = pose;
  const e = [h[0] + CORPS.buste * Math.sin(rad(t)), h[1] - CORPS.buste * Math.cos(rad(t))];
  const tete = [e[0] + 13 * Math.sin(rad(t + nuque)), e[1] - 13 * Math.cos(rad(t + nuque))];
  const bras = (main, s) => articulation(e, main, CORPS.bras, CORPS.avantBras, s);
  const jambe = (cheville, angle, s) => {
    const j = articulation(h, cheville, CORPS.cuisse, CORPS.jambe, s);
    return { ...j, pointe: [j.bout[0] + 9 * Math.cos(rad(angle)), j.bout[1] + 9 * Math.sin(rad(angle))] };
  };
  return { h, e, tete, bras: bras(m, coude), bras2: m2 && bras(m2, coude2), jambe: jambe(p, pied, genou), jambe2: p2 && jambe(p2, pied2, genou2) };
}

// Corps tendu de la cheville à l'épaule (pompes, planche) : a est l'angle avec le sol.
const tendu = (cheville, a, plus) => ({
  h: [cheville[0] + 48.6 * Math.cos(rad(a)), cheville[1] - 48.6 * Math.sin(rad(a))],
  t: 90 - a,
  p: cheville,
  pied: 80,
  ...plus,
});

const DEBOUT = { h: [60, 57], t: 0, p: [60, 106] };
const debout = (m, plus) => ({ ...DEBOUT, m, ...plus });
const squat = (haut, bas) => [debout(haut), { h: [44, 88], t: 30, p: [62, 106], m: bas }];
const penche = (m, plus) => ({ h: [46, 60], t: 70, p: [60, 106], m, nuque: -14, ...plus });
const fente = (haut, bas) => [debout(haut), { h: [60, 80], t: 4, p: [80, 106], p2: [30, 102], pied2: 62, m: bas }];
const allonge = (y, m, plus) => ({ h: [72, y], t: -90, p: [100, 106], m, ...plus });

export const POSES = {
  squat_poids_corps: { poses: squat([92, 30], [94, 52]) },
  squat_sac: { poses: squat([79, 37], [79, 72]), charge: 'sac' },
  squat_gobelet: { poses: squat([76, 34], [77, 70]), charge: 'haltereDebout' },
  squat_barre: { poses: squat([57, 26], [56, 60]), charge: 'barre' },
  presse_cuisses: {
    poses: [
      { h: [40, 92], t: -48, p: [84, 71], m: [38, 88], pied: -35 },
      { h: [40, 92], t: -48, p: [66, 79], m: [38, 88], pied: -35 },
    ],
    decor: ['presse'],
  },
  fente_arriere: { poses: fente([66, 50], [66, 73]) },
  squat_bulgare: {
    poses: [
      { h: [62, 58], t: 2, p: [66, 106], p2: [30, 80], pied2: 170, m: [68, 51] },
      { h: [57, 80], t: 8, p: [68, 106], p2: [30, 80], pied2: 170, m: [64, 73] },
    ],
    decor: ['chaise'],
  },
  fente_halteres: { poses: fente([62, 57], [64, 80]), charge: 'haltere' },
  pont_fessier: { poses: [allonge(104, [66, 106], { p: [96, 106], coude: 1 }), { h: [68, 88], t: -118, p: [96, 106], m: [68, 107], nuque: 28, coude: 1 }] },
  souleve_roumain_sac: { poses: [debout([66, 56]), penche([78, 84])], charge: 'sac' },
  souleve_roumain_halteres: { poses: [debout([64, 57]), penche([78, 82])], charge: 'haltere' },
  souleve_roumain_barre: { poses: [debout([65, 56]), penche([76, 80])], charge: 'barre' },
  leg_curl_glisse: {
    poses: [
      { h: [62, 88], t: -118, p: [84, 105], m: [64, 107], coude: 1, nuque: 28, pied: -60 },
      { h: [62, 94], t: -107, p: [109, 105], m: [64, 107], coude: 1, nuque: 17, pied: -60 },
    ],
    decor: ['serviette'],
  },
  leg_curl_machine: {
    poses: [
      { h: [64, 72], t: 90, p: [16, 74], m: [104, 92], nuque: -10, pied: 110, coude: -1 },
      { h: [64, 72], t: 90, p: [44, 46], m: [104, 92], nuque: -10, pied: -150, coude: -1 },
    ],
    decor: ['bancLong', 'rouleau'],
  },
  mollets_debout: {
    poses: [
      { h: [60, 54], p: [60, 103], pied: -32, m: [90, 32] },
      { h: [62, 40], p: [62, 89], pied: 44, m: [90, 20] },
    ],
    decor: ['marche', 'mur'],
  },
  mollets_machine: {
    poses: [
      { h: [60, 54], p: [60, 103], pied: -32, m: [70, 24] },
      { h: [62, 40], p: [62, 89], pied: 44, m: [72, 10] },
    ],
    decor: ['marche', 'epauliere'],
  },
  pompes_inclinees: { poses: [tendu([14, 100], 41, { m: [96, 70] }), tendu([14, 100], 26, { m: [96, 70] })], decor: ['caisse'] },
  pompes: { poses: [tendu([14, 102], 18, { m: [93, 109] }), tendu([14, 102], 4, { m: [93, 109] })] },
  pompes_declinees: { poses: [tendu([20, 72], -3, { m: [101, 109] }), tendu([20, 72], -17, { m: [101, 109] })], decor: ['chaise'] },
  developpe_sol: { poses: [allonge(104, [42, 87]), allonge(104, [38, 71])], charge: 'haltere' },
  developpe_halteres: { poses: [allonge(78, [44, 62]), allonge(78, [38, 45])], charge: 'haltere', decor: ['banc'] },
  developpe_couche: { poses: [allonge(78, [44, 64]), allonge(78, [38, 45])], charge: 'barre', decor: ['banc'] },
  pompes_piquees: {
    poses: [
      { h: [54, 63], t: 140, p: [26, 102], m: [104, 109], coude: 1, pied: 70 },
      { h: [60, 66], t: 132, p: [26, 102], m: [104, 109], coude: 1, pied: 70 },
    ],
  },
  developpe_epaules_halteres: { poses: [debout([72, 18]), debout([62, -10])], charge: 'haltere' },
  developpe_militaire: { poses: [debout([72, 20]), debout([62, -9])], charge: 'barre' },
  elevations_bouteilles: { face: true, charge: 'bouteille' },
  elevations_halteres: { face: true, charge: 'haltere' },
  rowing_sac: { poses: [penche([80, 82]), penche([62, 64])], charge: 'sac' },
  rowing_table: {
    poses: [
      { h: [68, 101], t: -84, p: [116, 105], m: [34, 66], pied: -70 },
      { h: [72, 88], t: -70, p: [116, 105], m: [34, 66], pied: -70 },
    ],
    decor: ['table'],
  },
  rowing_haltere: { poses: [penche([78, 82], { m2: [94, 76] }), penche([60, 64], { m2: [94, 76] })], charge: 'haltere', decor: ['bancAppui'] },
  rowing_poulie: {
    poses: [
      { h: [44, 90], t: 14, p: [90, 94], m: [84, 66], pied: -75 },
      { h: [44, 90], t: -4, p: [90, 94], m: [58, 74], pied: -75 },
    ],
    decor: ['rameur', 'cableBas'],
  },
  rowing_barre: { poses: [penche([78, 82]), penche([64, 66])], charge: 'barre' },
  nageur_sol: {
    poses: [
      { h: [56, 105], t: 80, p: [8, 105], m: [124, 92], pied: 175, nuque: -12 },
      { h: [56, 105], t: 80, p: [8, 105], m: [58, 92], pied: 175, nuque: -12, coude: 1 },
    ],
  },
  tirage_serviette: {
    poses: [
      { h: [52, 105], t: 86, p: [4, 105], m: [120, 108], pied: 175, nuque: -10, coude: 1 },
      { h: [70, 105], t: 84, p: [22, 105], m: [120, 108], pied: 175, nuque: -10, coude: 1 },
    ],
    decor: ['serviette'],
  },
  tirage_elastique: { poses: [debout([82, -2]), debout([74, 28])], decor: ['cableHaut'] },
  tirage_poulie_haute: {
    poses: [
      { h: [54, 84], t: 0, p: [78, 106], m: [62, 17] },
      { h: [54, 84], t: -8, p: [78, 106], m: [64, 46] },
    ],
    decor: ['siege', 'cableAplomb'],
  },
  tractions: {
    poses: [
      { h: [60, 53], p: [54, 100], m: [62, -14], pied: 78 },
      { h: [58, 31], t: -4, p: [48, 78], m: [62, -14], pied: 78, nuque: 10 },
    ],
    decor: ['barreFixe'],
  },
  curl_sac: { poses: [debout([63, 56]), debout([75, 33])], charge: 'sac' },
  curl_halteres: { poses: [debout([62, 57]), debout([75, 32])], charge: 'haltere' },
  pompes_serrees: { poses: [tendu([14, 102], 18, { m: [90, 109] }), tendu([14, 102], 5, { m: [88, 109] })] },
  extension_haltere: { poses: [debout([46, 9]), debout([61, -11])], charge: 'haltereDebout' },
  extension_poulie: { poses: [debout([76, 32]), debout([66, 56])], decor: ['cableHaut'] },
  planche: { poses: [tendu([12, 102], 9.5, { m: [111, 107] })] },
  planche_laterale: { poses: [tendu([12, 104], 12, { m: [112, 107], m2: [66, 90], coude2: 1, pied: 10 })] },
  dead_bug: {
    poses: [
      { h: [76, 104], t: -90, p: [100, 80], m: [42, 71], pied: -60 },
      { h: [76, 104], t: -90, p: [124, 99], p2: [100, 80], m: [42, 71], m2: [10, 95], pied: -80, pied2: -60 },
    ],
  },
};
