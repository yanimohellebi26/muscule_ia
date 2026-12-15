import { useApp } from '../../context/AppContext';
import BesoinProfil from '../../components/common/BesoinProfil';

function ProgressTracking() {
  const { etat } = useApp();
  if (!etat.profil) return <BesoinProfil titre="Suivi" />;
  return (
    <div className="page">
      <div className="page-entete">
        <h1>Suivi</h1>
      </div>
    </div>
  );
}

export default ProgressTracking;
