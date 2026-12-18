import { BookOpen, CheckSquare, Dumbbell, HelpCircle, Moon, Sparkles, Sun } from 'lucide-react';
import type { StudyGuideId } from '../../math/types.ts';

export type ActivePage = 'home' | 'guide' | 'generator' | 'spot-error' | 'drill';
export type ThemeMode = 'light' | 'dark';
export type CourseFilter = 'Alla' | 'MS1418' | 'MS1419';

interface NavbarProps {
  activePage: ActivePage;
  theme: ThemeMode;
  courseFilter: CourseFilter;
  onNavigateHome: () => void;
  onNavigateGuide: (id: StudyGuideId) => void;
  onNavigateGenerator: () => void;
  onNavigateSpotError: () => void;
  onNavigateDrill: () => void;
  onOpenFormulas: () => void;
  onToggleTheme: () => void;
  onToggleCourseFilter: () => void;
}

export function Navbar({
  activePage,
  theme,
  courseFilter,
  onNavigateHome,
  onNavigateGenerator,
  onNavigateSpotError,
  onNavigateDrill,
  onOpenFormulas,
  onToggleTheme,
  onToggleCourseFilter,
}: NavbarProps) {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        {/* Brand */}
        <button type="button" className="brand-btn" onClick={onNavigateHome}>
          <span className="brand-mark">MS</span>
          <div>
            <div className="brand-title">Matematisk Statistik</div>
            <div className="brand-subtitle">
              <span>BTH MS1418 / MS1419</span>
              <span className="badge badge-teal" style={{ padding: '0.1rem 0.4rem', fontSize: '0.7rem' }}>
                {courseFilter === 'Alla' ? 'Alla kurser' : courseFilter}
              </span>
            </div>
          </div>
        </button>

        {/* Navigation Links */}
        <nav className="nav-actions">
          <button
            type="button"
            className={`nav-pill ${activePage === 'home' ? 'active' : ''}`}
            onClick={onNavigateHome}
          >
            Hem
          </button>

          <button
            type="button"
            className={`nav-pill ${activePage === 'generator' ? 'active' : ''}`}
            onClick={onNavigateGenerator}
          >
            <Sparkles size={16} /> Övningsgenerator
          </button>

          <button
            type="button"
            className={`nav-pill ${activePage === 'spot-error' ? 'active' : ''}`}
            onClick={onNavigateSpotError}
          >
            <HelpCircle size={16} /> Hitta felet!
          </button>

          <button
            type="button"
            className={`nav-pill ${activePage === 'drill' ? 'active' : ''}`}
            onClick={onNavigateDrill}
          >
            <Dumbbell size={16} /> Formeldrill
          </button>

          <button
            type="button"
            className="nav-pill"
            onClick={onOpenFormulas}
            style={{ color: 'var(--accent)', fontWeight: 600 }}
          >
            <BookOpen size={16} /> Formelsamling & Tabeller
          </button>

          {/* Kursväljare toggle */}
          <button
            type="button"
            className="course-toggle"
            onClick={onToggleCourseFilter}
            title="Växla mellan kursinnehåll: Alla, MS1418 eller MS1419"
          >
            <CheckSquare size={14} /> Kurs: {courseFilter}
          </button>

          {/* Theme mode toggle */}
          <button
            type="button"
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label="Växla tema"
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </nav>
      </div>
    </header>
  );
}
