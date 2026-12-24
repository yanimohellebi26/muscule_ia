import './Corps.css';

const FACES = {
  face: ['epaules', 'pectoraux', 'biceps', 'abdos', 'quadriceps'],
  dos: ['epaules', 'dos', 'triceps', 'fessiers', 'ischios', 'mollets'],
};

// Zones cliquables, en pourcentage de la photo : gauche, haut, largeur, hauteur.
const ZONES = {
  face: {
    epaules: [[22, 17, 13, 9], [65, 17, 13, 9]],
    pectoraux: [[31, 20, 38, 12]],
    biceps: [[21, 27, 13, 10], [67, 27, 14, 10]],
    abdos: [[38, 33, 24, 17]],
    quadriceps: [[28, 52, 46, 20]],
  },
  dos: {
    epaules: [[18, 17, 12, 9], [69, 17, 13, 9]],
    dos: [[31, 15, 38, 25]],
    triceps: [[17, 27, 14, 11], [69, 27, 14, 11]],
    fessiers: [[30, 41, 41, 13]],
    ischios: [[29, 55, 42, 16]],
    mollets: [[27, 72, 42, 12]],
  },
};

// Le même homme de face et de dos ; un calque par muscle, plus ou moins allumé : { dos: 1, biceps: 0.5 }.
function Corps({ intensites, onChoisir }) {
  return (
    <div className="corps" aria-hidden="true">
      {Object.entries(FACES).map(([face, groupes]) => (
        <div key={face} className="corps-vue">
          <img src={`/corps/${face}.webp`} width="320" height="640" alt="" />
          {groupes.map((g) => (
            <img
              key={g}
              className="corps-muscle"
              style={{ opacity: intensites[g] ?? 0 }}
              src={`/corps/${face}-${g}.webp`}
              width="320"
              height="640"
              alt=""
            />
          ))}
          {onChoisir &&
            groupes.flatMap((g) =>
              ZONES[face][g].map(([x, y, l, h]) => (
                <span
                  key={`${g}${x}`}
                  className="corps-zone"
                  style={{ left: `${x}%`, top: `${y}%`, width: `${l}%`, height: `${h}%` }}
                  onClick={() => onChoisir(g)}
                />
              ))
            )}
        </div>
      ))}
    </div>
  );
}

export default Corps;
