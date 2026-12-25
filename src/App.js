import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { tr } from './i18n/langue';
import { useLangue } from './i18n/useLangue';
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
      // « Cocher mes allergies » mène à une section précise du profil.
      const cible = document.getElementById(window.location.hash.slice(1));
      if (cible) cible.scrollIntoView();
      else window.scrollTo(0, 0);
    }
  }, [pathname]);
  return null;
}

// La page servie est en français ; son titre, sa langue et sa description suivent le choix du visiteur.
function EnteteDocument({ langue }) {
  useEffect(() => {
    document.documentElement.lang = langue;
    document.title = tr(
      'NUTRI-MIND : repas, courses et séances à petit budget',
      'NUTRI-MIND: meals, groceries and workouts on a small budget'
    );
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute(
        'content',
        tr(
          'NUTRI-MIND : planificateur de repas et de séances pour étudiants sportifs à petit budget.',
          'NUTRI-MIND: a meal and workout planner for students who train on a small budget.'
        )
      );
  }, [langue]);
  return null;
}

export function Routage() {
  // Toute l'application est redessinée quand la langue change.
  const langue = useLangue();
  return (
    <>
      <EnteteDocument langue={langue} />
      <RemonterEnHaut />
      <a href="#contenu" className="lien-evitement">
        {tr('Aller au contenu', 'Skip to content')}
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
