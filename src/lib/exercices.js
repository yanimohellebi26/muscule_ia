import bibliotheque from '../data/bibliotheque.json';
import demonstrations from '../data/demonstrations.json';
import programme from '../data/exercices.json';
import textes from '../data/textes-en.json';
import { bilingue } from '../i18n/langue';
import { GROUPES } from './seances';

// Tous les exercices consultables : ceux du programme, puis ceux de la bibliothèque.
// Le programme décrit le matériel par lieu (aucun, maison, salle) ; ici, on nomme l'appareil.
const APPAREILS_DU_PROGRAMME = [
  [/barre$|developpe_couche$|militaire$/, 'barre'],
  [/haltere|gobelet|developpe_sol/, 'halteres'],
  [/poulie/, 'poulie'],
  [/machine|presse/, 'machine'],
  [/elastique/, 'elastique'],
];

export const APPAREILS = bilingue(
  {
    aucun: 'Sans matériel',
    halteres: 'Haltères',
    barre: 'Barre',
    poulie: 'Poulie',
    machine: 'Machine',
    elastique: 'Élastique',
    kettlebell: 'Kettlebell',
  },
  {
    aucun: 'No equipment',
    halteres: 'Dumbbells',
    barre: 'Barbell',
    poulie: 'Cable machine',
    machine: 'Machine',
    elastique: 'Resistance band',
    kettlebell: 'Kettlebell',
  }
);

const photos = Object.fromEntries(demonstrations.photos.map((p) => [p.id, p]));

export const photoDe = (id) => photos[id];

export const appareilDe = (id) => APPAREILS_DU_PROGRAMME.find(([motif]) => motif.test(id))?.[1] ?? 'aucun';

export const TOUS_LES_EXERCICES = [
  ...programme.exercices.map((e) => ({ ...e, appareil: appareilDe(e.id) })),
  ...bibliotheque.exercices.map(({ materiel, ...e }) => ({ ...e, appareil: materiel })),
].map((e) => bilingue(e, textes.exercices[e.id]));

const simple = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Le muscle choisi passe d'abord en muscle principal, puis en muscle d'appui.
export function chercherExercices({ muscle = '', appareil = '', texte = '' } = {}) {
  const mots = simple(texte).split(/\s+/).filter(Boolean);
  return TOUS_LES_EXERCICES.filter((e) => {
    if (appareil && e.appareil !== appareil) return false;
    if (muscle && !e.groupes.includes(muscle) && !e.secondaires.includes(muscle)) return false;
    const fiche = simple([e.nom, ...e.groupes.map((g) => GROUPES[g]), APPAREILS[e.appareil]].join(' '));
    return mots.every((m) => fiche.includes(m));
  }).sort((a, b) => (muscle ? b.groupes.includes(muscle) - a.groupes.includes(muscle) : 0));
}
