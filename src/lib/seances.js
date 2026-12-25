import donnees from '../data/exercices.json';
import textes from '../data/textes-en.json';
import { bilingue, tr } from '../i18n/langue';
import { nomsJours } from './dates';

// Programme de séances, sans IA : une structure fixée par le nombre de séances,
// des mouvements par type de séance, puis l'exercice qui convient au matériel et au niveau.
//
//   1 à 3 séances : corps entier        4 : haut / bas
//   5 : push / pull / legs, puis haut / bas (chaque groupe est travaillé deux fois)
//   6 : push / pull / legs, deux fois

export const EXERCICES = donnees.exercices.map((e) => bilingue(e, textes.exercices[e.id]));

export const GROUPES = bilingue(
  {
    quadriceps: 'Quadriceps',
    ischios: 'Ischio-jambiers',
    fessiers: 'Fessiers',
    mollets: 'Mollets',
    pectoraux: 'Pectoraux',
    dos: 'Dos',
    epaules: 'Épaules',
    biceps: 'Biceps',
    triceps: 'Triceps',
    abdos: 'Abdos',
  },
  {
    quadriceps: 'Quads',
    ischios: 'Hamstrings',
    fessiers: 'Glutes',
    mollets: 'Calves',
    pectoraux: 'Chest',
    dos: 'Back',
    epaules: 'Shoulders',
    biceps: 'Biceps',
    triceps: 'Triceps',
    abdos: 'Abs',
  }
);

const NIVEAUX = { debutant: 1, intermediaire: 2, avance: 3 };

// Mouvements de base (lourds, repos longs) ; les autres sont des mouvements d'appoint.
const BASE = ['squat', 'charniere', 'fente', 'poussee_horizontale', 'poussee_verticale', 'tirage_horizontal', 'tirage_vertical'];

// Séances de même type : deux versions différentes (A, B), trois pour le corps entier.
const MODELES = {
  complet: [
    ['squat', 'poussee_horizontale', 'tirage_horizontal', 'charniere', 'epaules_isolation', 'gainage'],
    ['charniere', 'poussee_verticale', 'tirage_vertical', 'fente', 'mollets', 'gainage'],
    ['fente', 'poussee_horizontale', 'tirage_horizontal', 'ischios', 'biceps', 'triceps'],
  ],
  haut: [
    ['poussee_horizontale', 'tirage_horizontal', 'poussee_verticale', 'tirage_vertical', 'biceps', 'triceps'],
    ['tirage_vertical', 'poussee_horizontale', 'tirage_horizontal', 'epaules_isolation', 'triceps', 'biceps'],
  ],
  bas: [
    ['squat', 'charniere', 'fente', 'mollets', 'gainage'],
    ['charniere', 'squat', 'ischios', 'mollets', 'gainage'],
  ],
  push: [
    ['poussee_horizontale', 'poussee_verticale', 'epaules_isolation', 'triceps'],
    ['poussee_verticale', 'poussee_horizontale', 'triceps', 'epaules_isolation'],
  ],
  pull: [
    ['tirage_horizontal', 'tirage_vertical', 'biceps', 'gainage'],
    ['tirage_vertical', 'tirage_horizontal', 'biceps', 'gainage'],
  ],
  legs: [
    ['squat', 'charniere', 'fente', 'mollets', 'gainage'],
    ['charniere', 'squat', 'ischios', 'mollets', 'gainage'],
  ],
};

const NOMS = bilingue(
  { complet: 'Corps entier', haut: 'Haut du corps', bas: 'Bas du corps', push: 'Push', pull: 'Pull', legs: 'Legs' },
  { complet: 'Full body', haut: 'Upper body', bas: 'Lower body' }
);

// jours : 0 pour lundi, 6 pour dimanche.
const structure = (fr, en, seances, jours) => bilingue({ libelle: fr, seances, jours }, { libelle: en });
const STRUCTURES = {
  1: structure('corps entier', 'full body', ['complet'], [2]),
  2: structure('corps entier', 'full body', ['complet', 'complet'], [0, 3]),
  3: structure('corps entier', 'full body', ['complet', 'complet', 'complet'], [0, 2, 4]),
  4: structure('haut / bas', 'upper / lower', ['haut', 'bas', 'haut', 'bas'], [0, 1, 3, 4]),
  5: structure(
    'push / pull / legs, puis haut / bas',
    'push / pull / legs, then upper / lower',
    ['push', 'pull', 'legs', 'haut', 'bas'],
    [0, 1, 2, 4, 5]
  ),
  6: structure(
    'push / pull / legs, deux fois',
    'push / pull / legs, twice',
    ['push', 'pull', 'legs', 'push', 'pull', 'legs'],
    [0, 1, 2, 3, 4, 5]
  ),
};

export const DUREE_CYCLE = 4;

// Double progression : on ajoute des répétitions trois semaines de suite, puis une semaine
// allégée. Au cycle suivant, la charge (ou la difficulté) monte et on repart du bas.
const PHASES = [
  bilingue({ titre: 'Prise de repères', ajoutReps: 0, ajoutSecondes: 0, retrait: 0 }, { titre: 'Finding your marks' }),
  bilingue({ titre: 'Une à deux répétitions de plus', ajoutReps: 2, ajoutSecondes: 5, retrait: 0 }, { titre: 'One or two more reps' }),
  bilingue({ titre: 'Haut de la fourchette', ajoutReps: 4, ajoutSecondes: 10, retrait: 0 }, { titre: 'Top of the range' }),
  bilingue({ titre: 'Semaine allégée', ajoutReps: 0, ajoutSecondes: 0, retrait: 1 }, { titre: 'Light week' }),
];

export function phase(semaine) {
  return PHASES[(semaine - 1) % DUREE_CYCLE];
}

// Exercices possibles pour un mouvement, du plus adapté au niveau au plus facile.
export function candidats(mouvement, materiel, niveau) {
  const n = NIVEAUX[niveau] ?? 1;
  return EXERCICES.filter((e) => e.mouvement === mouvement && e.materiel.includes(materiel) && e.niveau <= n).sort(
    (a, b) => b.niveau - a.niveau
  );
}

function prescription(ex, { niveau, materiel, semaine }) {
  const p = phase(semaine);
  const base = BASE.includes(ex.mouvement);
  const n = NIVEAUX[niveau] ?? 1;
  const series = Math.max(1, (base && n >= 2 ? 4 : n === 3 ? 4 : 3) - p.retrait);
  if (ex.mesure === 'secondes') {
    const s = 20 + 10 * (n - 1) + p.ajoutSecondes;
    return { series, min: s, max: s, repos: 60 };
  }
  // Sans matériel la charge est faible : plus de répétitions pour rester assez difficile.
  let min = base ? 8 : 10;
  if (materiel === 'aucun') min += 2;
  else if (base && n >= 2) min -= 2;
  min += p.ajoutReps;
  return { series, min, max: min + 2, repos: base ? (materiel === 'aucun' ? 90 : 120) : 60 };
}

export function genererProgramme(profil, semaine = 1) {
  const { materiel, niveau } = profil;
  const plan = STRUCTURES[profil.seances] ?? STRUCTURES[3];
  const vues = {}; // nombre de séances déjà créées par type
  const usages = {}; // nombre d'apparitions par mouvement, pour varier les exercices
  const seances = plan.seances.map((type, i) => {
    const version = vues[type] ?? 0;
    vues[type] = version + 1;
    const modele = MODELES[type][version % MODELES[type].length];
    const exercices = modele.map((mouvement) => {
      const liste = candidats(mouvement, materiel, niveau);
      const rang = usages[mouvement] ?? 0;
      usages[mouvement] = rang + 1;
      const ex = liste[rang % liste.length];
      return { ...ex, ...prescription(ex, { niveau, materiel, semaine }) };
    });
    const repetee = plan.seances.filter((t) => t === type).length > 1;
    return {
      id: `${type}-${version + 1}`,
      type,
      nom: repetee ? `${NOMS[type]} ${'ABC'[version]}` : NOMS[type],
      jour: nomsJours()[plan.jours[i]],
      indexJour: plan.jours[i],
      exercices,
      duree: dureeMinutes(exercices),
    };
  });
  return { structure: plan.libelle, semaine, phase: phase(semaine), seances };
}

// Échauffement de 5 min, puis environ 3 s par répétition et le repos entre les séries.
export function dureeMinutes(exercices) {
  const secondes = exercices.reduce((t, e) => {
    const effort = (e.mesure === 'secondes' ? e.max : e.max * 3) * (e.parCote ? 2 : 1);
    return t + e.series * (effort + e.repos);
  }, 0);
  return Math.round((secondes / 60 + 5) / 5) * 5;
}

// Séries par semaine et par groupe : 1 pour un muscle principal, 0,5 pour un muscle d'appui.
export function volumeParGroupe(programme) {
  const volume = Object.fromEntries(Object.keys(GROUPES).map((g) => [g, 0]));
  for (const s of programme.seances) {
    for (const e of s.exercices) {
      e.groupes.forEach((g) => (volume[g] += e.series));
      e.secondaires.forEach((g) => (volume[g] += e.series / 2));
    }
  }
  return volume;
}

export function conseilProgression(semaine, materiel) {
  const s = ((semaine - 1) % DUREE_CYCLE) + 1;
  if (s === 1) {
    return tr(
      'Choisis une difficulté qui te laisse deux ou trois répétitions en réserve à la fin de chaque série.',
      'Pick a difficulty that leaves you two or three reps in reserve at the end of each set.'
    );
  }
  if (s === 2) {
    return tr(
      'Garde la même difficulté et ajoute une à deux répétitions par série.',
      'Keep the same difficulty and add one or two reps per set.'
    );
  }
  if (s === 3) {
    return tr(
      'Vise le haut de la fourchette, en gardant une répétition en réserve.',
      'Aim for the top of the range, keeping one rep in reserve.'
    );
  }
  return materiel === 'aucun'
    ? tr(
        'Une série de moins par exercice pour récupérer. Ensuite, reprends à la semaine 1 avec un sac plus lourd ou une descente plus lente.',
        'One set less per exercise to recover. Then go back to week 1 with a heavier bag or a slower descent.'
      )
    : tr(
        'Une série de moins par exercice pour récupérer. Ensuite, reprends à la semaine 1 avec la plus petite charge supplémentaire possible.',
        'One set less per exercise to recover. Then go back to week 1 with the smallest weight increase you can.'
      );
}

export function libellePrescription(e) {
  const cote = e.parCote ? tr(' par côté', ' per side') : '';
  if (e.mesure === 'secondes') return `${e.series} × ${e.min} s${cote}`;
  return `${e.series} × ${e.min} ${tr('à', 'to')} ${e.max}${cote}`;
}
