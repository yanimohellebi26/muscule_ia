import { useApp } from '../../context/AppContext';
import BesoinProfil from '../../components/common/BesoinProfil';

function ShoppingListPage() {
  const { etat } = useApp();
  if (!etat.profil) return <BesoinProfil titre="Liste de courses" />;
  return (
    <div className="page">
      <div className="page-entete">
        <h1>Liste de courses</h1>
      </div>
    </div>
  );
}

export default ShoppingListPage;
