import { useApp } from '../../context/AppContext';
import BesoinProfil from '../../components/common/BesoinProfil';

function Workouts() {
  const { etat } = useApp();
  if (!etat.profil) return <BesoinProfil titre="Séances" />;
  return (
    <div className="page">
      <div className="page-entete">
        <h1>Séances</h1>
      </div>
    </div>
  );
}

export default Workouts;
