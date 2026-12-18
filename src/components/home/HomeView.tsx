import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle,
  Dumbbell,
  HelpCircle,
  Sparkles,
} from 'lucide-react';
import { STUDY_GUIDES, STUDY_GUIDE_IDS } from '../../data/studyGuides.ts';
import type { StudyGuideId } from '../../math/types.ts';
import type { CourseFilter } from '../layout/Navbar.tsx';
import { loadProgress } from '../../utils/progressStorage.ts';
import { KatexBlock } from '../common/KatexBlock.tsx';

interface HomeViewProps {
  courseFilter: CourseFilter;
  onSelectGuide: (id: StudyGuideId) => void;
  onOpenGenerator: () => void;
  onOpenSpotError: () => void;
  onOpenDrill: () => void;
  onOpenFormulas: () => void;
}

export function HomeView({
  courseFilter,
  onSelectGuide,
  onOpenGenerator,
  onOpenSpotError,
  onOpenDrill,
  onOpenFormulas,
}: HomeViewProps) {
  const progress = loadProgress();

  const filteredGuides = STUDY_GUIDE_IDS.map((id) => STUDY_GUIDES[id]).filter((g) => {
    if (courseFilter === 'Alla') return true;
    if (g.courseCode === 'Alla') return true;
    return g.courseCode === courseFilter;
  });

  return (
    <div>
      {/* Hero Header */}
      <div className="hero-box">
        <div style={{ display: 'flex', gap: '0.65rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
          <span className="badge badge-teal">BTH Kursportal</span>
          <span className="badge badge-indigo">Vännman 3:e upplagan</span>
          <span className="badge badge-sage">Tentamensförberedande</span>
        </div>

        <h1 style={{ fontSize: '2.1rem', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>
          Matematisk Statistik (MS1418 / MS1419)
        </h1>
        <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', maxWidth: '850px', lineHeight: '1.65' }}>
          Allt du behöver kunna inför tentamen. Genomarbetade studieguider, interaktiva simuleringar,
          slumpmässiga tentauppgifter med steg-för-steg-lösningar, samt officiella formler och tabeller.
        </p>

        {/* Tentamensinfo och krav */}
        <div
          style={{
            marginTop: '1.5rem',
            padding: '1rem 1.25rem',
            backgroundColor: 'var(--bg-surface)',
            borderRadius: '10px',
            border: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent)', fontWeight: 700 }}>
            <Calendar size={18} />
            <span>Skriftlig tentamen: 17 januari 2027 (Omtenta: 21 mars 2027)</span>
          </div>

          <div style={{ fontSize: '0.92rem', color: 'var(--text-primary)', lineHeight: '1.6' }}>
            <strong>Tillåtna hjälpmedel:</strong> Valfri miniräknare (ej programmerad) samt kursens formelsamling och tabeller.<br />
            <strong>Krav på lösningar:</strong> Fullständiga matematiska motiveringar med formler krävs för maximal poäng. Att bara skriva siffror från miniräknaren godkänns inte.
          </div>

          <div
            style={{
              display: 'flex',
              gap: '0.5rem',
              alignItems: 'flex-start',
              fontSize: '0.88rem',
              backgroundColor: 'var(--amber-bg)',
              padding: '0.65rem 0.85rem',
              borderRadius: '6px',
              border: '1px solid var(--amber-border)',
              color: 'var(--amber)',
            }}
          >
            <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong>Viktigt om kursinnehåll till tentan:</strong>
              <ul style={{ margin: '0.2rem 0 0 0', paddingLeft: '1.15rem' }}>
                <li><strong>Linjär regression:</strong> Behandlas endast på föreläsning och inlämningsuppgift 2 – ingår <em>ej</em> i skriftlig tenta.</li>
                <li><strong>Maximum Likelihood:</strong> Ingår på tentan för <strong>MS1419</strong> (behandlas i datorlab för MS1418).</li>
                <li><strong>Flerdimensionella fördelningar:</strong> Ingår på tentan endast för <strong>MS1419</strong>.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Action Hub */}
      <div className="grid-4" style={{ marginBottom: '2.5rem' }}>
        <div className="card card-clickable" onClick={onOpenGenerator} style={{ margin: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.5rem' }}>
            <span
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Sparkles size={20} />
            </span>
            <strong style={{ fontSize: '1.05rem' }}>Övningsgenerator</strong>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: 0 }}>
            Öva på oändligt många slumpade tentauppgifter med steg-för-steg-facit.
          </p>
        </div>

        <div className="card card-clickable" onClick={onOpenSpotError} style={{ margin: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.5rem' }}>
            <span
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                backgroundColor: 'var(--amber-bg)',
                color: 'var(--amber)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <HelpCircle size={20} />
            </span>
            <strong style={{ fontSize: '1.05rem' }}>Hitta felet!</strong>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: 0 }}>
            Granska vanliga fel i studenters tentasvar och lär dig fällorna.
          </p>
        </div>

        <div className="card card-clickable" onClick={onOpenDrill} style={{ margin: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.5rem' }}>
            <span
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                backgroundColor: 'var(--indigo-soft)',
                color: 'var(--indigo)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Dumbbell size={20} />
            </span>
            <strong style={{ fontSize: '1.05rem' }}>Formeldrill</strong>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: 0 }}>
            Träna aktiv framkallning av formler och räkneregler.
          </p>
        </div>

        <div className="card card-clickable" onClick={onOpenFormulas} style={{ margin: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.5rem' }}>
            <span
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                backgroundColor: 'var(--sage-bg)',
                color: 'var(--sage)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <BookOpen size={20} />
            </span>
            <strong style={{ fontSize: '1.05rem' }}>Formler & Tabeller</strong>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: 0 }}>
            Officiell formelsamling med interaktiv Z-, t- och χ²-tabell.
          </p>
        </div>
      </div>

      {/* Kursmoduler Section */}
      <div style={{ marginBottom: '2.5rem' }}>
        <div className="space-between" style={{ marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', margin: 0 }}>Kursmoduler & Studieguider</h2>
            <p style={{ margin: '0.2rem 0 0 0', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
              Strukturerade kapitel med teori, interaktiva verktyg och genomgångna tentauppgifter.
            </p>
          </div>
          <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            Visar {filteredGuides.length} av {STUDY_GUIDE_IDS.length} moduler
          </span>
        </div>

        <div className="grid-2">
          {filteredGuides.map((guide) => {
            const isCompleted = progress.completedTopics.includes(guide.id);

            return (
              <div
                key={guide.id}
                className="card card-clickable"
                onClick={() => onSelectGuide(guide.id)}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  borderTop: isCompleted ? '4px solid var(--sage)' : '4px solid var(--accent)',
                }}
              >
                <div>
                  <div className="space-between" style={{ marginBottom: '0.65rem' }}>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <span className="badge badge-teal">{guide.chapterRef}</span>
                      <span
                        className={`badge ${
                          guide.examRelevance.includes('Hög')
                            ? 'badge-rose'
                            : guide.examRelevance.includes('MS1419')
                              ? 'badge-indigo'
                              : 'badge-sage'
                        }`}
                      >
                        {guide.examRelevance}
                      </span>
                    </div>

                    {isCompleted && (
                      <span
                        className="badge badge-sage"
                        style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                      >
                        <CheckCircle size={13} /> Klar
                      </span>
                    )}
                  </div>

                  <h3 style={{ fontSize: '1.22rem', marginBottom: '0.35rem' }}>{guide.title}</h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1rem', lineHeight: '1.5' }}>
                    {guide.subtitle}
                  </p>

                  {/* Formel-sneak-peek */}
                  <div
                    style={{
                      backgroundColor: 'var(--bg-recessed)',
                      padding: '0.5rem 0.85rem',
                      borderRadius: '8px',
                      marginBottom: '1rem',
                      overflowX: 'hidden',
                      fontSize: '0.85rem',
                    }}
                  >
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.2rem' }}>
                      Central formel:
                    </span>
                    <KatexBlock latex={guide.keyFormulas[0]} displayMode={false} />
                  </div>
                </div>

                <div
                  className="space-between"
                  style={{
                    borderTop: '1px solid var(--border)',
                    paddingTop: '0.85rem',
                    color: 'var(--accent)',
                    fontWeight: 600,
                    fontSize: '0.92rem',
                  }}
                >
                  <span>Öppna studieguide</span>
                  <ArrowRight size={16} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
