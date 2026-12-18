import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { KatexBlock } from './KatexBlock.tsx';
import { MathText } from './MathText.tsx';

export interface StepItem {
  title: string;
  explanation: string;
  formula?: string;
}

interface MathStepsDisplayProps {
  steps: StepItem[];
  title?: string;
  collapsible?: boolean;
  defaultOpen?: boolean;
}

export function MathStepsDisplay({
  steps,
  title = 'Steg-för-steg-lösning',
  collapsible = false,
  defaultOpen = true,
}: MathStepsDisplayProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  if (steps.length === 0) return null;

  return (
    <div style={{ marginTop: '0.75rem' }}>
      <div className="space-between" style={{ marginBottom: isOpen ? '0.5rem' : 0 }}>
        <strong style={{ fontSize: '0.96rem' }}>{title}</strong>
        {collapsible && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setIsOpen((prev) => !prev)}
          >
            {isOpen ? (
              <>
                Dölj lösning <ChevronUp size={15} />
              </>
            ) : (
              <>
                Visa lösning ({steps.length} steg) <ChevronDown size={15} />
              </>
            )}
          </button>
        )}
      </div>

      {isOpen && (
        <div className="steps-list">
          {steps.map((step, idx) => (
            <div key={idx} className="step-item">
              <div className="step-header">
                <span className="step-num">{idx + 1}</span>
                <span className="step-title"><MathText text={step.title} /></span>
              </div>
              <p style={{ margin: '0.25rem 0', fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
                <MathText text={step.explanation} />
              </p>
              {step.formula && (
                <div className="formula-box">
                  <KatexBlock latex={step.formula} displayMode />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
