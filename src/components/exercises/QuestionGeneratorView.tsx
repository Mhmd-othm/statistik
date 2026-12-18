import { useState } from 'react';
import { CheckCircle, HelpCircle, Lightbulb, RefreshCw, XCircle } from 'lucide-react';
import { generateQuestion, QUESTION_TEMPLATES } from '../../math/exercises.ts';
import type { GeneratedQuestion, QuestionDifficulty, StudyGuideId } from '../../math/types.ts';
import { MathStepsDisplay } from '../common/MathStepsDisplay.tsx';
import { MathText } from '../common/MathText.tsx';
import { markExerciseSolved } from '../../utils/progressStorage.ts';

const DIFFICULTY_OPTIONS: Array<{ value: QuestionDifficulty | 'all'; label: string }> = [
  { value: 'all', label: 'Alla nivåer' },
  { value: 'Grund', label: 'Grund' },
  { value: 'Medel', label: 'Medel' },
  { value: 'Tenta', label: 'Tenta' },
];

function getDifficultyBadgeClass(difficulty: QuestionDifficulty): string {
  switch (difficulty) {
    case 'Grund':
      return 'badge-sage';
    case 'Medel':
      return 'badge-amber';
    case 'Tenta':
      return 'badge-rose';
  }
}

export function QuestionGeneratorView() {
  const [topicFilter, setTopicFilter] = useState<StudyGuideId | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<QuestionDifficulty | 'all'>('all');
  const [currentQuestion, setCurrentQuestion] = useState<GeneratedQuestion>(() =>
    generateQuestion(),
  );
  const [userAnswer, setUserAnswer] = useState<string>('');
  const [result, setResult] = useState<{ isCorrect: boolean; diff: number } | null>(null);
  const [hasScored, setHasScored] = useState<boolean>(false);
  const [showSolution, setShowSolution] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [stats, setStats] = useState<{ correct: number; total: number }>({ correct: 0, total: 0 });

  const matchingTemplateCount = QUESTION_TEMPLATES.filter((t) => {
    if (topicFilter !== 'all' && t.topicId !== topicFilter) return false;
    if (difficultyFilter !== 'all' && t.difficulty !== difficultyFilter) return false;
    return true;
  }).length;

  const handleGenerate = (
    nextTopic: StudyGuideId | 'all' = topicFilter,
    nextDifficulty: QuestionDifficulty | 'all' = difficultyFilter,
  ) => {
    setUserAnswer('');
    setResult(null);
    setHasScored(false);
    setShowSolution(false);
    setShowHint(false);
    setCurrentQuestion(
      generateQuestion(
        nextTopic === 'all' ? undefined : nextTopic,
        nextDifficulty === 'all' ? undefined : nextDifficulty,
        currentQuestion.templateId,
      ),
    );
  };

  const handleCheck = () => {
    if (!userAnswer.trim()) return;
    const cleanStr = userAnswer.replace(',', '.').trim();
    const parsed = parseFloat(cleanStr);
    if (isNaN(parsed)) return;

    const diff = Math.abs(parsed - currentQuestion.correctAnswer);
    const isCorrect = diff <= currentQuestion.tolerance;

    setResult({ isCorrect, diff });
    if (!hasScored) {
      setHasScored(true);
      setStats((prev) => ({
        correct: prev.correct + (isCorrect ? 1 : 0),
        total: prev.total + 1,
      }));
      markExerciseSolved(currentQuestion.id, isCorrect);
    }
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      {/* Top Banner */}
      <div className="space-between" style={{ marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <span className="badge badge-teal" style={{ marginBottom: '0.4rem' }}>
            Procedural Tentaträning
          </span>
          <h1 style={{ margin: 0, fontSize: '1.65rem' }}>Övningsgenerator</h1>
          <p style={{ margin: '0.2rem 0 0 0', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Öva på obegränsat med varierade räkneuppgifter i alla svårighetsgrader med fullständiga lösningar.
          </p>
        </div>

        {/* Stats badge */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.85rem',
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border)',
            padding: '0.5rem 1rem',
            borderRadius: '10px',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>
              Träffsäkerhet
            </span>
            <strong style={{ fontSize: '1.2rem', color: 'var(--accent)' }}>
              {stats.total > 0 ? `${((stats.correct / stats.total) * 100).toFixed(0)}%` : '—'}
            </strong>
          </div>
          <div style={{ borderLeft: '1px solid var(--border)', paddingLeft: '0.85rem', fontSize: '0.85rem' }}>
            <div>Rätt: <strong>{stats.correct}</strong></div>
            <div>Totalt: <strong>{stats.total}</strong></div>
          </div>
        </div>
      </div>

      {/* Filter & Generator Bar */}
      <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            <strong style={{ fontSize: '0.92rem' }}>Ämne:</strong>
            <select
              aria-label="Välj ämne"
              value={topicFilter}
              onChange={(e) => {
                const val = e.target.value as StudyGuideId | 'all';
                setTopicFilter(val);
                handleGenerate(val, difficultyFilter);
              }}
              style={{
                padding: '0.45rem 0.75rem',
                borderRadius: '8px',
                border: '1px solid var(--border-strong)',
                backgroundColor: 'var(--bg-surface)',
                fontSize: '0.9rem',
              }}
            >
              <option value="all">Alla tentamoduler (Blandat)</option>
              <option value="sg1">Modul 1: Sannolikhetsteori & Kombinatorik</option>
              <option value="sg2">Modul 2: Diskreta fördelningar (Bin/Po/Hyp)</option>
              <option value="sg3">Modul 3: Kontinuerliga fördelningar (Norm/Exp/f(x))</option>
              <option value="sg4">Modul 4: Linjärkombinationer & CGS</option>
              <option value="sg5">Modul 5: Punktskattning & Maximum Likelihood</option>
              <option value="sg6">Modul 6: Konfidensintervall</option>
              <option value="sg7">Modul 7: Hypotesprövning (z/t/p-värde/styrka)</option>
              <option value="sg8">Modul 8: Linjär regression & Kovarians</option>
            </select>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => handleGenerate()}
          >
            <RefreshCw size={15} /> Generera ny uppgift
          </button>
        </div>

        {/* Difficulty Selector Row */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
            paddingTop: '0.75rem',
            borderTop: '1px solid var(--border)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <strong style={{ fontSize: '0.92rem', marginRight: '0.2rem' }}>Svårighetsgrad:</strong>
            {DIFFICULTY_OPTIONS.map((opt) => {
              const isActive = difficultyFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setDifficultyFilter(opt.value);
                    handleGenerate(topicFilter, opt.value);
                  }}
                  className={`btn btn-sm ${isActive ? 'btn-primary' : 'btn-secondary'}`}
                  aria-pressed={isActive}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            {matchingTemplateCount} frågetyper i urvalet
          </span>
        </div>
      </div>

      {/* Question Card */}
      <div className="card" style={{ borderTop: '4px solid var(--accent)' }}>
        <div className="space-between" style={{ marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <span className="badge badge-teal">{currentQuestion.topicTitle}</span>
          <span className={`badge ${getDifficultyBadgeClass(currentQuestion.difficulty)}`}>
            {currentQuestion.difficulty}
          </span>
        </div>

        <div
          style={{
            fontSize: '1.05rem',
            lineHeight: '1.7',
            margin: '1rem 0 1.5rem 0',
            padding: '1rem 1.25rem',
            backgroundColor: 'var(--bg-recessed)',
            borderRadius: '10px',
          }}
        >
          <MathText text={currentQuestion.question} />
        </div>

        {/* Answer input */}
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder={
              currentQuestion.unit
                ? `Svar (${currentQuestion.unit})`
                : 'Ditt numeriska svar (t.ex. 0.42)'
            }
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCheck();
            }}
            style={{
              padding: '0.55rem 0.95rem',
              borderRadius: '8px',
              border: '1px solid var(--border-strong)',
              backgroundColor: 'var(--bg-surface)',
              fontSize: '0.98rem',
              width: '260px',
            }}
          />
          <button type="button" className="btn btn-primary" onClick={handleCheck}>
            Rätta svar
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setShowHint((prev) => !prev)}
            style={{
              borderColor: showHint ? 'var(--amber)' : undefined,
              color: showHint ? 'var(--amber)' : undefined,
            }}
          >
            <Lightbulb size={16} /> {showHint ? 'Dölj ledtråd' : 'Visa ledtråd'}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setShowSolution((prev) => !prev)}
          >
            <HelpCircle size={16} /> {showSolution ? 'Dölj lösning' : 'Visa fullständig lösning'}
          </button>
        </div>

        {currentQuestion.unit && (
          <div style={{ marginTop: '0.45rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Svarsformat: {currentQuestion.unit} (använd punkt eller komma som decimaltecken)
          </div>
        )}

        {/* Hint Box */}
        {showHint && (
          <div
            className="callout callout-amber"
            style={{ marginTop: '1.25rem', marginBottom: 0 }}
          >
            <strong
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontSize: '0.94rem',
                marginBottom: '0.35rem',
              }}
            >
              <Lightbulb size={17} /> Ledtråd inför uppgiften:
            </strong>
            {currentQuestion.hints && currentQuestion.hints.length > 0 ? (
              <ul style={{ margin: '0.25rem 0 0 0', paddingLeft: '1.25rem', fontSize: '0.92rem' }}>
                {currentQuestion.hints.map((h, i) => (
                  <li key={i} style={{ marginBottom: '0.25rem' }}>
                    <MathText text={h} />
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.92rem' }}>
                <MathText
                  text={`Tips: Analysera givna parametrar och tillämpa motsvarande formel för ${currentQuestion.topicTitle}.`}
                />
              </p>
            )}
          </div>
        )}

        {/* Feedback Alert */}
        {result && (
          <div
            style={{
              marginTop: '1.25rem',
              padding: '1rem 1.25rem',
              borderRadius: '8px',
              backgroundColor: result.isCorrect ? 'var(--sage-bg)' : 'var(--rose-bg)',
              border: `1px solid ${result.isCorrect ? 'var(--sage-border)' : 'var(--rose-border)'}`,
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
            }}
          >
            {result.isCorrect ? (
              <>
                <CheckCircle size={24} color="var(--sage)" />
                <div>
                  <strong style={{ color: 'var(--sage)', fontSize: '1rem' }}>
                    Helt rätt svarat! Utmärkt räknat.
                  </strong>
                  <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    Exakt beräknat värde: {currentQuestion.correctAnswer} (tolerans ±
                    {currentQuestion.tolerance})
                  </div>
                </div>
              </>
            ) : (
              <>
                <XCircle size={24} color="var(--rose)" />
                <div>
                  <strong style={{ color: 'var(--rose)', fontSize: '1rem' }}>
                    Inte riktigt rätt.
                  </strong>
                  <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    Ditt svar: {userAnswer}. Rätt svar: {currentQuestion.correctAnswer}. Se lösningen nedan!
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Steg-för-steg lösning */}
        {showSolution && (
          <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border)', paddingTop: '1.25rem' }}>
            <h4 style={{ fontSize: '1.05rem', margin: '0 0 0.5rem 0' }}>
              Fullständig matematisk lösning:
            </h4>
            <MathStepsDisplay
              steps={currentQuestion.steps.map((s) => ({
                title: s.title,
                explanation: s.explanation,
                formula: s.math,
              }))}
              defaultOpen={true}
            />

            <div
              style={{
                marginTop: '1rem',
                padding: '0.75rem 1rem',
                backgroundColor: 'var(--bg-recessed)',
                borderRadius: '8px',
                fontWeight: 600,
                color: 'var(--accent)',
              }}
            >
              Exakt facit: {currentQuestion.correctAnswer}
            </div>
          </div>
        )}

        {/* Generate next button when answered */}
        {result && (
          <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => handleGenerate()}
            >
              Nästa uppgift <RefreshCw size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
