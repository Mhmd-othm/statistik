import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { STUDY_GUIDE_IDS, isValidGuideId } from './data/studyGuides.ts';
import type { StudyGuideId } from './math/types.ts';
import { HomeView } from './components/home/HomeView.tsx';
import { Navbar, type ActivePage, type CourseFilter, type ThemeMode } from './components/layout/Navbar.tsx';

const TopicDetailView = lazy(() =>
  import('./components/study/TopicDetailView.tsx').then((m) => ({
    default: m.TopicDetailView,
  })),
);

const QuestionGeneratorView = lazy(() =>
  import('./components/exercises/QuestionGeneratorView.tsx').then((m) => ({
    default: m.QuestionGeneratorView,
  })),
);

const SpotTheErrorView = lazy(() =>
  import('./components/exercises/SpotTheErrorView.tsx').then((m) => ({
    default: m.SpotTheErrorView,
  })),
);

const FormulaDrill = lazy(() =>
  import('./components/common/FormulaDrill.tsx').then((m) => ({
    default: m.FormulaDrill,
  })),
);

const FormulaSheetModal = lazy(() =>
  import('./components/common/FormulaSheetModal.tsx').then((m) => ({
    default: m.FormulaSheetModal,
  })),
);

const THEME_STORAGE_KEY = 'matstat-theme-v1';
const COURSE_FILTER_KEY = 'matstat-course-filter-v1';

interface RouteState {
  page: ActivePage;
  guideId: StudyGuideId;
}

function parseHashRoute(): RouteState {
  if (typeof window === 'undefined') {
    return { page: 'home', guideId: 'sg1' };
  }
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) {
    return { page: 'home', guideId: 'sg1' };
  }
  if (raw === 'generator') {
    return { page: 'generator', guideId: 'sg1' };
  }
  if (raw === 'spot-error') {
    return { page: 'spot-error', guideId: 'sg1' };
  }
  if (raw === 'drill') {
    return { page: 'drill', guideId: 'sg1' };
  }
  if (isValidGuideId(raw)) {
    return { page: 'guide', guideId: raw };
  }
  return { page: 'home', guideId: 'sg1' };
}

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'light';
}

function getInitialCourseFilter(): CourseFilter {
  if (typeof window === 'undefined') return 'Alla';
  try {
    const saved = window.localStorage.getItem(COURSE_FILTER_KEY);
    if (saved === 'Alla' || saved === 'MS1418' || saved === 'MS1419') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'Alla';
}

export const App: React.FC = () => {
  const [route, setRoute] = useState<RouteState>(parseHashRoute);
  const [formulaOpen, setFormulaOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [courseFilter, setCourseFilter] = useState<CourseFilter>(getInitialCourseFilter);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(COURSE_FILTER_KEY, courseFilter);
    } catch {
      // Ignore
    }
  }, [courseFilter]);

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHashRoute());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateHome = useCallback(() => {
    window.location.hash = '#/';
    setRoute((prev) => ({ ...prev, page: 'home' }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateGuide = useCallback((id: StudyGuideId) => {
    if (!STUDY_GUIDE_IDS.includes(id)) return;
    window.location.hash = `#/${id}`;
    setRoute({ page: 'guide', guideId: id });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateGenerator = useCallback(() => {
    window.location.hash = '#/generator';
    setRoute((prev) => ({ ...prev, page: 'generator' }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateSpotError = useCallback(() => {
    window.location.hash = '#/spot-error';
    setRoute((prev) => ({ ...prev, page: 'spot-error' }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateDrill = useCallback(() => {
    window.location.hash = '#/drill';
    setRoute((prev) => ({ ...prev, page: 'drill' }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const toggleCourseFilter = useCallback(() => {
    setCourseFilter((prev) => {
      if (prev === 'Alla') return 'MS1418';
      if (prev === 'MS1418') return 'MS1419';
      return 'Alla';
    });
  }, []);

  return (
    <div className="app-shell">
      <Navbar
        activePage={route.page}
        theme={theme}
        courseFilter={courseFilter}
        onNavigateHome={navigateHome}
        onNavigateGuide={navigateGuide}
        onNavigateGenerator={navigateGenerator}
        onNavigateSpotError={navigateSpotError}
        onNavigateDrill={navigateDrill}
        onOpenFormulas={() => setFormulaOpen(true)}
        onToggleTheme={toggleTheme}
        onToggleCourseFilter={toggleCourseFilter}
      />

      <main className="container main-content">
        {route.page === 'home' && (
          <HomeView
            courseFilter={courseFilter}
            onSelectGuide={navigateGuide}
            onOpenGenerator={navigateGenerator}
            onOpenSpotError={navigateSpotError}
            onOpenDrill={navigateDrill}
            onOpenFormulas={() => setFormulaOpen(true)}
          />
        )}

        {route.page === 'guide' && (
          <Suspense
            fallback={
              <div className="panel" style={{ textAlign: 'center', padding: '2rem' }}>
                <p className="muted-text">Laddar kursmodul...</p>
              </div>
            }
          >
            <TopicDetailView
              key={route.guideId}
              guideId={route.guideId}
              onNavigateTopic={navigateGuide}
              onBackToHome={navigateHome}
            />
          </Suspense>
        )}

        {route.page === 'generator' && (
          <Suspense
            fallback={
              <div className="panel" style={{ textAlign: 'center', padding: '2rem' }}>
                <p className="muted-text">Laddar övningsgenerator...</p>
              </div>
            }
          >
            <QuestionGeneratorView />
          </Suspense>
        )}

        {route.page === 'spot-error' && (
          <Suspense
            fallback={
              <div className="panel" style={{ textAlign: 'center', padding: '2rem' }}>
                <p className="muted-text">Laddar tentagranskning...</p>
              </div>
            }
          >
            <SpotTheErrorView />
          </Suspense>
        )}

        {route.page === 'drill' && (
          <Suspense
            fallback={
              <div className="panel" style={{ textAlign: 'center', padding: '2rem' }}>
                <p className="muted-text">Laddar formeldrill...</p>
              </div>
            }
          >
            <FormulaDrill />
          </Suspense>
        )}
      </main>

      {/* Officiell Formelsamling & Tabeller Modal */}
      <Suspense fallback={null}>
        <FormulaSheetModal isOpen={formulaOpen} onClose={() => setFormulaOpen(false)} />
      </Suspense>

      <footer className="footer">
        <div className="container">
          <p style={{ margin: 0 }}>
            Matematisk Statistik (MS1418 / MS1419) Studieportal &bull; Baserad på Vännman &amp; Olsson (3:e upplagan) och BTH:s officiella formelsamling.
          </p>
        </div>
      </footer>
    </div>
  );
};
