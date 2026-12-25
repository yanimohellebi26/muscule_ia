import { photoDe } from '../../../lib/exercices';
import { tr } from '../../../i18n/langue';
import './Demonstration.css';

// Départ et arrivée du mouvement, en photo. Le muscle principal est en rouge, les muscles d'appui en jaune.
// sens : v = deux photos côte à côte, h = deux photos l'une sous l'autre, u = une seule.
function Demonstration({ exercice, decoratif = false }) {
  const { sens } = photoDe(exercice.id);
  const vues = sens === 'u' ? [tr('position clé', 'key position')] : [tr('départ', 'start'), tr('arrivée', 'finish')];
  const [largeur, hauteur] = { v: [390, 520], h: [780, 260], u: [780, 520] }[sens];
  return (
    <div className={`demo demo-${sens}`}>
      {vues.map((vue, i) => (
        <img
          key={vue}
          src={`/exercices/${exercice.id}-${i}.webp`}
          width={largeur}
          height={hauteur}
          alt={decoratif ? '' : `${exercice.nom}, ${vue}`}
          loading="lazy"
          decoding="async"
        />
      ))}
    </div>
  );
}

export default Demonstration;
