import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle,
  HelpCircle,
  Lightbulb,
} from 'lucide-react';
import { STUDY_GUIDES, STUDY_GUIDE_IDS } from '../../data/studyGuides.ts';
import type { StudyGuideId } from '../../math/types.ts';
import { KatexBlock } from '../common/KatexBlock.tsx';
import { MathStepsDisplay } from '../common/MathStepsDisplay.tsx';
import { MathText } from '../common/MathText.tsx';
import { markExerciseSolved, markTopicComplete } from '../../utils/progressStorage.ts';

// Interactive Visualizers
import { BayesCalculator } from '../visualizers/BayesCalculator.tsx';
import { DiscreteDistVisualizer } from '../visualizers/DiscreteDistVisualizer.tsx';
import { NormalDistVisualizer } from '../visualizers/NormalDistVisualizer.tsx';
import { CentralLimitVisualizer } from '../visualizers/CentralLimitVisualizer.tsx';
import { MaximumLikelihoodExplorer } from '../visualizers/MaximumLikelihoodExplorer.tsx';
import { ConfidenceIntervalSim } from '../visualizers/ConfidenceIntervalSim.tsx';
import { HypothesisTestingVisualizer } from '../visualizers/HypothesisTestingVisualizer.tsx';
import { LinearRegressionTool } from '../visualizers/LinearRegressionTool.tsx';

interface TopicDetailViewProps {
  guideId: StudyGuideId;
  onNavigateTopic: (id: StudyGuideId) => void;
  onBackToHome: () => void;
}

export function TopicDetailView({
  guideId,
  onNavigateTopic,
  onBackToHome,
}: TopicDetailViewProps) {
  const guide = STUDY_GUIDES[guideId];
  const currentIndex = STUDY_GUIDE_IDS.indexOf(guideId);
  const prevGuideId = currentIndex > 0 ? STUDY_GUIDE_IDS[currentIndex - 1] : null;
  const nextGuideId =
    currentIndex < STUDY_GUIDE_IDS.length - 1 ? STUDY_GUIDE_IDS[currentIndex + 1] : null;

  // Exercise states
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<Record<string, { correct: boolean; msg: string }>>({});
  const [showHints, setShowHints] = useState<Record<string, boolean>>({});
  const [showSolutions, setShowSolutions] = useState<Record<string, boolean>>({});
  const [completed, setCompleted] = useState(false);

  const checkAnswer = (exId: string, correctAns: string, tolerance = 0.01) => {
    const rawInput = (userAnswers[exId] || '').trim().replace(',', '.');
    const userVal = parseFloat(rawInput);
    const targetVal = parseFloat(correctAns);

    let isCorrect = false;
    if (!isNaN(userVal) && !isNaN(targetVal)) {
      isCorrect = Math.abs(userVal - targetVal) <= tolerance;
    } else {
      isCorrect = rawInput.toLowerCase() === correctAns.toLowerCase().trim();
    }

    setFeedback((prev) => ({
      ...prev,
      [exId]: {
        correct: isCorrect,
        msg: isCorrect
          ? 'Rätt svar! Mycket bra beräknat.'
          : `Inte riktigt. Försök igen eller granska ledtråden!`,
      },
    }));

    markExerciseSolved(exId, isCorrect);
  };

  const handleMarkComplete = () => {
    markTopicComplete(guideId);
    setCompleted(true);
  };

  const renderVisualizer = () => {
    switch (guideId) {
      case 'sg1':
        return <BayesCalculator />;
      case 'sg2':
        return <DiscreteDistVisualizer />;
      case 'sg3':
        return <NormalDistVisualizer />;
      case 'sg4':
        return <CentralLimitVisualizer />;
      case 'sg5':
        return <MaximumLikelihoodExplorer />;
      case 'sg6':
        return <ConfidenceIntervalSim />;
      case 'sg7':
        return <HypothesisTestingVisualizer />;
      case 'sg8':
        return <LinearRegressionTool />;
      default:
        return null;
    }
  };

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto' }}>
      {/* Top Bar Navigation */}
      <div className="space-between" style={{ marginBottom: '1.25rem' }}>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onBackToHome}>
          <ArrowLeft size={16} /> Tillbaka till översikt
        </button>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {prevGuideId && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigateTopic(prevGuideId)}
            >
              Föregående modul
            </button>
          )}
          {nextGuideId && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onNavigateTopic(nextGuideId)}
            >
              Nästa modul <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Main Header Card */}
      <div className="card" style={{ borderTop: '4px solid var(--accent)' }}>
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.65rem', flexWrap: 'wrap' }}>
          <span className="badge badge-teal">{guide.chapterRef}</span>
          <span className="badge badge-amber">{guide.readingRef}</span>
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
        <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>{guide.title}</h1>
        <p style={{ fontSize: '1.05rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
          {guide.subtitle}
        </p>
        <p style={{ color: 'var(--text-primary)', lineHeight: '1.7' }}>{guide.introduction}</p>

        {/* Lärandemål */}
        <div
          style={{
            backgroundColor: 'var(--bg-recessed)',
            borderRadius: '10px',
            padding: '1rem 1.25rem',
            marginTop: '1.25rem',
          }}
        >
          <strong style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.5rem' }}>
            <CheckCircle size={17} color="var(--accent)" /> Viktiga lärandemål för tentamen:
          </strong>
          <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.92rem' }}>
            {guide.learningGoals.map((goal, i) => (
              <li key={i} style={{ marginBottom: '0.35rem' }}>
                <MathText text={goal} />
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Key Formulas Banner */}
      <div className="panel" style={{ backgroundColor: 'var(--bg-surface)' }}>
        <h3 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <BookOpen size={18} color="var(--accent)" /> Centrala formler i denna modul:
        </h3>
        <div className="key-formulas-grid">
          {guide.keyFormulas.map((form, i) => (
            <div key={i} className="formula-box" style={{ margin: 0 }}>
              <KatexBlock latex={form} displayMode />
            </div>
          ))}
        </div>
      </div>

      {/* Embedded Visualizer */}
      <div style={{ marginBottom: '1.75rem' }}>{renderVisualizer()}</div>

      {/* Core Concepts */}
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>Teori & Begreppsförståelse</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {guide.coreConcepts.map((concept, idx) => (
            <div key={idx} className="card">
              <h3 style={{ fontSize: '1.18rem', marginBottom: '0.5rem' }}>
                {idx + 1}. {concept.title}
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.65' }}>
                <MathText text={concept.description} />
              </p>

              {concept.formulas.length > 0 && (
                <div style={{ margin: '0.75rem 0' }}>
                  {concept.formulas.map((f, fi) => (
                    <div key={fi} className="formula-box">
                      <KatexBlock latex={f} displayMode />
                    </div>
                  ))}
                </div>
              )}

              <div className="callout" style={{ margin: '0.75rem 0 0.5rem 0' }}>
                <strong style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.88rem' }}>
                  <Lightbulb size={16} /> Intuition & Praktisk innebörd:
                </strong>
                <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.9rem' }}>
                  <MathText text={concept.intuition} />
                </p>
              </div>

              {concept.pitfall && (
                <div className="callout callout-amber" style={{ margin: '0.5rem 0 0 0' }}>
                  <strong style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.88rem' }}>
                    <AlertTriangle size={16} /> Vanligt tentamisstag att se upp för:
                  </strong>
                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.9rem' }}>
                    <MathText text={concept.pitfall} />
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Worked Examples */}
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>
          Lösta tentauppgifter med fullständiga motiveringar
        </h2>
        {guide.workedExamples.map((ex, idx) => (
          <div key={idx} className="card" style={{ borderLeft: '4px solid var(--indigo)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.18rem', margin: 0 }}>{ex.title}</h3>
              <span className="badge badge-indigo">Exempeltenta</span>
            </div>
            <div
              style={{
                margin: '1rem 0',
                padding: '0.9rem 1.1rem',
                backgroundColor: 'var(--bg-recessed)',
                borderRadius: '8px',
                fontSize: '0.95rem',
              }}
            >
              <strong>Uppgiftslydelse:</strong>
              <p style={{ margin: '0.35rem 0 0 0' }}>
                <MathText text={ex.problemStatement} />
              </p>
            </div>

            <MathStepsDisplay steps={ex.solutionSteps} collapsible defaultOpen={true} />

            <div
              style={{
                marginTop: '1rem',
                padding: '0.75rem 1rem',
                backgroundColor: 'var(--sage-bg)',
                border: '1px solid var(--sage-border)',
                borderRadius: '8px',
                color: 'var(--sage)',
                fontWeight: 600,
                fontSize: '0.92rem',
              }}
            >
              <MathText text={`Svar: ${ex.finalAnswer}`} />
            </div>

            {ex.examTip && (
              <div className="callout callout-sage" style={{ marginTop: '0.75rem' }}>
                <strong style={{ fontSize: '0.88rem' }}>Tips från tentagranskaren:</strong>
                <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.88rem' }}>
                  <MathText text={ex.examTip} />
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Practice Exercises */}
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>Testa dina kunskaper (Självrättande)</h2>
        {guide.exercises.map((ex) => {
          const isHintOpen = showHints[ex.id];
          const isSolOpen = showSolutions[ex.id];
          const ansState = feedback[ex.id];

          return (
            <div key={ex.id} className="card">
              <h4 style={{ fontSize: '1.08rem', marginBottom: '0.45rem' }}>{ex.title}</h4>
              <p style={{ fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                <MathText text={ex.question} />
              </p>

              <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center', marginTop: '1rem', flexWrap: 'wrap' }}>
                <input
                  type="text"
                  placeholder="Ditt svar (t.ex. 0.42)"
                  value={userAnswers[ex.id] || ''}
                  onChange={(e) =>
                    setUserAnswers((prev) => ({ ...prev, [ex.id]: e.target.value }))
                  }
                  style={{
                    padding: '0.5rem 0.85rem',
                    borderRadius: '8px',
                    border: '1px solid var(--border-strong)',
                    backgroundColor: 'var(--bg-surface)',
                    fontSize: '0.92rem',
                    width: '200px',
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      checkAnswer(ex.id, ex.answer, ex.tolerance);
                    }
                  }}
                />
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => checkAnswer(ex.id, ex.answer, ex.tolerance)}
                >
                  Kontrollera svar
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    setShowHints((prev) => ({ ...prev, [ex.id]: !isHintOpen }))
                  }
                >
                  <HelpCircle size={15} /> {isHintOpen ? 'Dölj ledtråd' : 'Visa ledtråd'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    setShowSolutions((prev) => ({ ...prev, [ex.id]: !isSolOpen }))
                  }
                >
                  {isSolOpen ? 'Dölj lösning' : 'Visa facit'}
                </button>
              </div>

              {ansState && (
                <div
                  style={{
                    marginTop: '0.85rem',
                    padding: '0.65rem 0.95rem',
                    borderRadius: '8px',
                    backgroundColor: ansState.correct ? 'var(--sage-bg)' : 'var(--rose-bg)',
                    color: ansState.correct ? 'var(--sage)' : 'var(--rose)',
                    border: `1px solid ${ansState.correct ? 'var(--sage-border)' : 'var(--rose-border)'}`,
                    fontSize: '0.92rem',
                    fontWeight: 600,
                  }}
                >
                  {ansState.msg}
                </div>
              )}

              {isHintOpen && (
                <div className="callout callout-amber" style={{ marginTop: '0.85rem' }}>
                  <strong style={{ fontSize: '0.88rem' }}>Ledtrådar:</strong>
                  <ul style={{ margin: '0.35rem 0 0 0', paddingLeft: '1.25rem', fontSize: '0.88rem' }}>
                    {ex.hints.map((h, hi) => (
                      <li key={hi}>
                        <MathText text={h} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {isSolOpen && (
                <div
                  style={{
                    marginTop: '0.85rem',
                    padding: '0.9rem 1.1rem',
                    backgroundColor: 'var(--bg-recessed)',
                    borderRadius: '8px',
                    border: '1px solid var(--border)',
                  }}
                >
                  <strong style={{ fontSize: '0.9rem' }}>Facit och fullständig härledning:</strong>
                  <ol style={{ margin: '0.35rem 0 0 0', paddingLeft: '1.25rem', fontSize: '0.9rem' }}>
                    {ex.solution.map((s, si) => (
                      <li key={si} style={{ marginBottom: '0.25rem' }}>
                        <MathText text={s} />
                      </li>
                    ))}
                  </ol>
                  <p style={{ marginTop: '0.5rem', fontWeight: 600, color: 'var(--accent)' }}>
                    Exakt svar: {ex.answer}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Completion & Next Topic */}
      <div className="hero-box space-between" style={{ flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Klart med {guide.title}?</h3>
          <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-secondary)' }}>
            Markera modulen som avklarad för att spara dina framsteg inför tentan.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <button
            type="button"
            className={`btn ${completed ? 'btn-secondary' : 'btn-primary'}`}
            onClick={handleMarkComplete}
          >
            <CheckCircle size={16} /> {completed ? 'Avklarad!' : 'Markera som avklarad'}
          </button>
          {nextGuideId && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigateTopic(nextGuideId)}
            >
              Nästa modul <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
