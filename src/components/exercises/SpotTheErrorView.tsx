import { useState } from 'react';
import { AlertCircle, CheckCircle, ChevronLeft, ChevronRight, HelpCircle } from 'lucide-react';
import { SPOT_THE_ERROR_ITEMS } from '../../data/spotTheErrorData.ts';
import { KatexBlock } from '../common/KatexBlock.tsx';
import { MathText } from '../common/MathText.tsx';
import { markSpotErrorSolved } from '../../utils/progressStorage.ts';

export function SpotTheErrorView() {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedStep, setSelectedStep] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState<boolean>(false);

  const item = SPOT_THE_ERROR_ITEMS[currentIndex];

  const handleSelectStep = (stepNum: number) => {
    if (!submitted) {
      setSelectedStep(stepNum);
    }
  };

  const handleSubmit = () => {
    if (selectedStep === null) return;
    setSubmitted(true);
    const isCorrect = selectedStep === item.erroneousStep;
    markSpotErrorSolved(item.id, isCorrect);
  };

  const handleNext = () => {
    setSelectedStep(null);
    setSubmitted(false);
    setCurrentIndex((prev) => (prev + 1) % SPOT_THE_ERROR_ITEMS.length);
  };

  const handlePrev = () => {
    setSelectedStep(null);
    setSubmitted(false);
    setCurrentIndex((prev) => (prev - 1 + SPOT_THE_ERROR_ITEMS.length) % SPOT_THE_ERROR_ITEMS.length);
  };

  const isCorrect = selectedStep === item.erroneousStep;

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      {/* Top Banner */}
      <div className="space-between" style={{ marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div>
          <span className="badge badge-amber" style={{ marginBottom: '0.4rem' }}>
            Tentaträning: Hitta Felet
          </span>
          <h1 style={{ margin: 0, fontSize: '1.65rem' }}>Granska Studentlösningar</h1>
          <p style={{ margin: '0.2rem 0 0 0', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Identifiera autentiska misstag som studenter gör på tentamen och lär dig undvika dem.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handlePrev}
            title="Föregående fråga"
          >
            <ChevronLeft size={16} /> Föregående
          </button>
          <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>
            {currentIndex + 1} / {SPOT_THE_ERROR_ITEMS.length}
          </span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleNext}
            title="Nästa fråga"
          >
            Nästa <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Main Problem Card */}
      <div className="card" style={{ borderLeft: '4px solid var(--amber)' }}>
        <div className="space-between" style={{ marginBottom: '0.75rem' }}>
          <h2 style={{ fontSize: '1.25rem', margin: 0 }}>{item.title}</h2>
          <span className="badge badge-teal">{item.topic}</span>
        </div>

        <div
          style={{
            backgroundColor: 'var(--bg-recessed)',
            padding: '1rem 1.25rem',
            borderRadius: '8px',
            marginBottom: '1.5rem',
          }}
        >
          <strong>Uppgiftstext:</strong>
          <p style={{ margin: '0.35rem 0 0 0', fontSize: '0.95rem' }}>
            <MathText text={item.problemStatement} />
          </p>
        </div>

        <h3 style={{ fontSize: '1.1rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <HelpCircle size={18} color="var(--accent)" /> Studentens inlämnade lösning (Klicka på det steg där felet uppstår):
        </h3>

        {/* Steps to inspect */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {item.studentSolution.map((s) => {
            const isSelected = selectedStep === s.stepNumber;
            let borderStyle = '1px solid var(--border)';
            let bgStyle = 'var(--bg-surface)';

            if (isSelected) {
              borderStyle = '2px solid var(--accent)';
              bgStyle = 'var(--accent-soft)';
            }

            if (submitted) {
              if (s.stepNumber === item.erroneousStep) {
                borderStyle = '2px solid var(--rose)';
                bgStyle = 'var(--rose-bg)';
              } else if (isSelected) {
                borderStyle = '2px solid var(--amber)';
              }
            }

            return (
              <div
                key={s.stepNumber}
                onClick={() => handleSelectStep(s.stepNumber)}
                style={{
                  border: borderStyle,
                  backgroundColor: bgStyle,
                  borderRadius: '10px',
                  padding: '1rem 1.25rem',
                  cursor: submitted ? 'default' : 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <div className="space-between" style={{ marginBottom: '0.35rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <span
                      style={{
                        width: '26px',
                        height: '26px',
                        borderRadius: '50%',
                        backgroundColor: isSelected ? 'var(--accent)' : 'var(--border-strong)',
                        color: '#fff',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                      }}
                    >
                      {s.stepNumber}
                    </span>
                    <strong style={{ fontSize: '0.96rem' }}>Steg {s.stepNumber}</strong>
                  </div>

                  {submitted && s.stepNumber === item.erroneousStep && (
                    <span
                      className="badge badge-rose"
                      style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                    >
                      <AlertCircle size={13} /> Felet är här!
                    </span>
                  )}
                </div>

                <p style={{ margin: '0.25rem 0', fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
                  <MathText text={s.text} />
                </p>

                {s.math && (
                  <div className="formula-box" style={{ margin: '0.5rem 0 0 0' }}>
                    <KatexBlock latex={s.math} displayMode />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Submit & Control */}
        {!submitted ? (
          <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-primary"
              disabled={selectedStep === null}
              onClick={handleSubmit}
            >
              Granska och kontrollera svar
            </button>
          </div>
        ) : (
          <div style={{ marginTop: '1.5rem' }}>
            {/* Feedback Box */}
            <div
              style={{
                padding: '1.25rem',
                borderRadius: '10px',
                backgroundColor: isCorrect ? 'var(--sage-bg)' : 'var(--amber-bg)',
                border: `1px solid ${isCorrect ? 'var(--sage-border)' : 'var(--amber-border)'}`,
                marginBottom: '1.25rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.4rem' }}>
                {isCorrect ? (
                  <>
                    <CheckCircle size={22} color="var(--sage)" />
                    <strong style={{ fontSize: '1.1rem', color: 'var(--sage)' }}>
                      Rätt! Du identifierade misstaget i Steg {item.erroneousStep}.
                    </strong>
                  </>
                ) : (
                  <>
                    <AlertCircle size={22} color="var(--amber)" />
                    <strong style={{ fontSize: '1.1rem', color: 'var(--amber)' }}>
                      Inte helt rätt! Misstaget sker i Steg {item.erroneousStep}.
                    </strong>
                  </>
                )}
              </div>
              <p style={{ margin: 0, fontSize: '0.94rem', color: 'var(--text-primary)', lineHeight: '1.6' }}>
                <MathText text={item.explanation} />
              </p>
            </div>

            {/* Correct Solution */}
            <div className="panel" style={{ backgroundColor: 'var(--bg-recessed)' }}>
              <h4 style={{ fontSize: '1.02rem', marginTop: 0, marginBottom: '0.65rem' }}>
                Korrekt lösning:
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {item.correctSolution.map((c, ci) => (
                  <div key={ci}>
                    <p style={{ margin: 0, fontSize: '0.92rem' }}>
                      <MathText text={c.text} />
                    </p>
                    {c.math && (
                      <div className="formula-box" style={{ margin: '0.35rem 0' }}>
                        <KatexBlock latex={c.math} displayMode />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Examiner Advice */}
            <div className="callout callout-sage" style={{ margin: '1rem 0' }}>
              <strong style={{ fontSize: '0.9rem' }}>Examinatorns råd:</strong>
              <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.9rem' }}>
                <MathText text={item.examAdvice} />
              </p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.25rem' }}>
              <button type="button" className="btn btn-primary" onClick={handleNext}>
                Nästa fråga <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
