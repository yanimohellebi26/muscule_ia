import { useApp } from '../../context/AppContext';
import BesoinProfil from '../../components/common/BesoinProfil';

function MealPlannerPage() {
  const { etat } = useApp();
  if (!etat.profil) return <BesoinProfil titre="Repas de la semaine" />;
  return (
    <div className="page">
      <div className="page-entete">
        <h1>Repas de la semaine</h1>
      </div>
    </div>
  );
}

export default MealPlannerPage;
