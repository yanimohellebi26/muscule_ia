import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Header from './components/common/Header/Header';
import BandeauExemple from './components/common/BandeauExemple/BandeauExemple';
import Footer from './components/common/Footer/Footer';
import Home from './pages/Home/Home';
import Profile from './pages/Profile/Profile';
import Dashboard from './pages/Dashboard/Dashboard';
import MealPlannerPage from './pages/MealPlannerPage/MealPlannerPage';
import RecipeLibrary from './pages/RecipeLibrary/RecipeLibrary';
import ShoppingListPage from './pages/ShoppingListPage/ShoppingListPage';
import Exercises from './pages/Exercises/Exercises';
import Workouts from './pages/Workouts/Workouts';
import ProgressTracking from './pages/ProgressTracking/ProgressTracking';
import Credits from './pages/Credits/Credits';

function RemonterEnHaut() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (typeof window.scrollTo === 'function' && !/jsdom/i.test(navigator.userAgent)) {
      window.scrollTo(0, 0);
    }
  }, [pathname]);
  return null;
}

export function Routage() {
  return (
    <>
      <RemonterEnHaut />
      <a href="#contenu" className="lien-evitement">
        Aller au contenu
      </a>
      <Header />
      <BandeauExemple />
      <main id="contenu">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/profil" element={<Profile />} />
          <Route path="/tableau" element={<Dashboard />} />
          <Route path="/repas" element={<MealPlannerPage />} />
          <Route path="/recettes" element={<RecipeLibrary />} />
          <Route path="/courses" element={<ShoppingListPage />} />
          <Route path="/seances" element={<Workouts />} />
          <Route path="/exercices" element={<Exercises />} />
          <Route path="/suivi" element={<ProgressTracking />} />
          <Route path="/credits" element={<Credits />} />
          <Route path="/signup" element={<Navigate to="/profil" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routage />
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
