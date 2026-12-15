import { useApp } from '../../context/AppContext';
import BesoinProfil from '../../components/common/BesoinProfil';

function Dashboard() {
  const { etat } = useApp();
  if (!etat.profil) return <BesoinProfil titre="Tableau de bord" />;
  return (
    <div className="page">
      <div className="page-entete">
        <h1>Tableau de bord</h1>
      </div>
    </div>
  );
}

export default Dashboard;
