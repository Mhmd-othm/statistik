import { useState } from 'react';
import { Award, CheckCircle, RefreshCw, XCircle } from 'lucide-react';
import { KatexBlock } from './KatexBlock.tsx';
import { MathText } from './MathText.tsx';

interface DrillItem {
  id: string;
  topic: string;
  prompt: string;
  correctLatex: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
}

const DRILL_ITEMS: DrillItem[] = [
  {
    id: 'd1',
    topic: 'CGS & Stickprovsmått',
    prompt: 'Vad är medelfelet (standardavvikelsen) för stickprovsmedelvärdet $\\bar{X}$ då stickprovet har storlek $n$?',
    correctLatex: 'D(\\bar{X}) = \\frac{\\sigma}{\\sqrt{n}}',
    options: [
      '\\frac{\\sigma}{\\sqrt{n}}',
      '\\sigma \\sqrt{n}',
      '\\frac{\\sigma^2}{n}',
      '\\frac{\\sigma}{n}',
    ],
    correctOptionIndex: 0,
    explanation: 'Medelvärdets spridning minskar proportionellt mot roten ur n.',
  },
  {
    id: 'd2',
    topic: 'Linjärkombinationer',
    prompt: 'Vad är variansen för differensen $X - Y$ då $X$ och $Y$ är oberoende?',
    correctLatex: 'V(X - Y) = V(X) + V(Y)',
    options: [
      'V(X) + V(Y)',
      'V(X) - V(Y)',
      '\\sqrt{V(X) - V(Y)}',
      'V(X)^2 + V(Y)^2',
    ],
    correctOptionIndex: 0,
    explanation: 'Eftersom konstanten (-1) kvadreras till +1 adderas varianserna alltid!',
  },
  {
    id: 'd3',
    topic: 'Intervallskattning',
    prompt: 'Hur beräknas den poolade variansen $s_p^2$ för två oberoende stickprov med okänd lika varians?',
    correctLatex: 's_p^2 = \\frac{(n_1 - 1)s_1^2 + (n_2 - 1)s_2^2}{n_1 + n_2 - 2}',
    options: [
      '\\frac{(n_1 - 1)s_1^2 + (n_2 - 1)s_2^2}{n_1 + n_2 - 2}',
      '\\frac{s_1^2 + s_2^2}{2}',
      '\\frac{s_1^2}{n_1} + \\frac{s_2^2}{n_2}',
      '\\sqrt{\\frac{s_1^2 + s_2^2}{n_1 + n_2}}',
    ],
    correctOptionIndex: 0,
    explanation: 'Ett vägt medelvärde av stickprovsvarianserna med n1 + n2 - 2 frihetsgrader.',
  },
  {
    id: 'd4',
    topic: 'Maximum Likelihood',
    prompt: 'Vad är Maximum Likelihood-skattningen $\\hat{\\lambda}$ för en Poissonfördelning $\\text{Po}(\\lambda)$ utifrån $n$ observationer?',
    correctLatex: '\\hat{\\lambda}_{ML} = \\bar{x} = \\frac{1}{n}\\sum_{i=1}^n x_i',
    options: [
      '\\bar{x} = \\frac{1}{n}\\sum x_i',
      '\\frac{1}{\\bar{x}}',
      's^2',
      '\\frac{\\bar{x}}{n}',
    ],
    correctOptionIndex: 0,
    explanation: 'För Poisson är ML-skattningen av intensiteten exakt stickprovsmedelvärdet x̄.',
  },
  {
    id: 'd5',
    topic: 'Maximum Likelihood',
    prompt: 'Vad är Maximum Likelihood-skattningen $\\hat{\\lambda}$ för en Exponentialfördelning $f(x) = \\lambda e^{-\\lambda x}$?',
    correctLatex: '\\hat{\\lambda}_{ML} = \\frac{1}{\\bar{x}}',
    options: [
      '\\frac{1}{\\bar{x}}',
      '\\bar{x}',
      '\\frac{n}{\\sum x_i^2}',
      'e^{-\\bar{x}}',
    ],
    correctOptionIndex: 0,
    explanation: 'Eftersom väntevärdet är 1/λ blir skattningen det inverterade medelvärdet 1/x̄.',
  },
  {
    id: 'd6',
    topic: 'Diskreta fördelningar',
    prompt: 'Hur lyder förhållandet mellan väntevärde och varians för en Poissonfördelad slumpvariabel?',
    correctLatex: 'E[X] = V(X) = \\lambda',
    options: [
      'E[X] = V(X) = \\lambda',
      'V(X) = E[X]^2',
      'V(X) = \\lambda(1 - \\lambda)',
      'E[X] = \\lambda, \\; V(X) = \\sqrt{\\lambda}',
    ],
    correctOptionIndex: 0,
    explanation: 'Hos Poissonfördelningen är väntevärdet och variansen alltid identiska.',
  },
  {
    id: 'd7',
    topic: 'Kvantiler & Sannolikhet',
    prompt: 'Vad är sambandet mellan normalfördelningskvantilen $\\lambda_\\alpha$ och fördelningsfunktionen $\\Phi$ i svensk statistik (BTH)?',
    correctLatex: 'P(Z > \\lambda_\\alpha) = \\alpha \\iff \\Phi(\\lambda_\\alpha) = 1 - \\alpha',
    options: [
      '\\Phi(\\lambda_\\alpha) = 1 - \\alpha',
      '\\Phi(\\lambda_\\alpha) = \\alpha',
      '\\lambda_\\alpha = 1 - \\Phi(\\alpha)',
      '\\Phi(-\\lambda_\\alpha) = 1 - \\alpha',
    ],
    correctOptionIndex: 0,
    explanation: 'λ_α är det värde som har arean α i högersvansen, så arean till vänster är 1 - α.',
  },
  {
    id: 'd8',
    topic: 'Hypotesprövning',
    prompt: 'Vad innebär signifikansnivån $\\alpha$ i ett hypotestest?',
    correctLatex: '\\alpha = P(\\text{Förkasta } H_0 \\mid H_0 \\text{ är sann})',
    options: [
      'P(\\text{Förkasta } H_0 \\mid H_0 \\text{ är sann}) \\quad (\\text{Typ I-fel})',
      'P(\\text{Acceptera } H_0 \\mid H_0 \\text{ är falsk}) \\quad (\\text{Typ II-fel})',
      'P(H_0 \\text{ är sann})',
      '1 - P(H_1 \\text{ är sann})',
    ],
    correctOptionIndex: 0,
    explanation: 'Signifikansnivån är den maximala tillåtna risken för falskt larm (typ I-fel).',
  },
];

export function FormulaDrill() {
  const [index, setIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);

  const item = DRILL_ITEMS[index];

  const handleSelect = (optIdx: number) => {
    if (isAnswered) return;
    setSelectedOption(optIdx);
    setIsAnswered(true);

    const correct = optIdx === item.correctOptionIndex;
    if (correct) {
      setScore((s) => s + 1);
      setStreak((st) => st + 1);
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    setSelectedOption(null);
    setIsAnswered(false);
    setIndex((prev) => (prev + 1) % DRILL_ITEMS.length);
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="space-between" style={{ marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <span className="badge badge-indigo" style={{ marginBottom: '0.4rem' }}>
            Snabbträning: Formelminne
          </span>
          <h1 style={{ margin: 0, fontSize: '1.65rem' }}>Formeldrill</h1>
          <p style={{ margin: '0.2rem 0 0 0', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Träna aktiv framkallning av centrala formler och tentaregler inför tentan.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Award size={18} color="var(--amber)" />
            <span style={{ fontSize: '0.92rem', fontWeight: 600 }}>Streak: {streak}</span>
          </div>
          <span className="badge badge-teal">
            Fråga {index + 1} / {DRILL_ITEMS.length}
          </span>
        </div>
      </div>

      <div className="card" style={{ borderTop: '4px solid var(--indigo)' }}>
        <div className="space-between" style={{ marginBottom: '0.75rem' }}>
          <span className="badge badge-teal">{item.topic}</span>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Poäng: {score} / {index + (isAnswered ? 1 : 0)}
          </span>
        </div>

        <h3 style={{ fontSize: '1.18rem', margin: '0.5rem 0 1.25rem 0' }}>
          <MathText text={item.prompt} />
        </h3>

        {/* Alternativ */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {item.options.map((opt, i) => {
            let btnClass = 'option-btn';
            if (selectedOption === i) btnClass += ' selected';
            if (isAnswered) {
              if (i === item.correctOptionIndex) btnClass += ' correct';
              else if (selectedOption === i) btnClass += ' wrong';
            }

            return (
              <button
                key={i}
                type="button"
                className={btnClass}
                onClick={() => handleSelect(i)}
                style={{ justifyContent: 'space-between' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--bg-recessed)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                    }}
                  >
                    {String.fromCharCode(65 + i)}
                  </span>
                  <KatexBlock latex={opt} displayMode={false} />
                </div>

                {isAnswered && i === item.correctOptionIndex && (
                  <CheckCircle size={18} color="var(--sage)" />
                )}
                {isAnswered && selectedOption === i && i !== item.correctOptionIndex && (
                  <XCircle size={18} color="var(--rose)" />
                )}
              </button>
            );
          })}
        </div>

        {/* Feedback när besvarad */}
        {isAnswered && (
          <div style={{ marginTop: '1.25rem' }}>
            <div
              style={{
                padding: '1rem',
                borderRadius: '8px',
                backgroundColor:
                  selectedOption === item.correctOptionIndex ? 'var(--sage-bg)' : 'var(--amber-bg)',
                border: `1px solid ${selectedOption === item.correctOptionIndex ? 'var(--sage-border)' : 'var(--amber-border)'}`,
                marginBottom: '1rem',
              }}
            >
              <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>
                {selectedOption === item.correctOptionIndex ? 'Rätt svar!' : 'Inte rätt!'}
              </div>
              <p style={{ margin: 0, fontSize: '0.9rem' }}>
                <MathText text={item.explanation} />
              </p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-primary" onClick={handleNext}>
                Nästa formelfråga <RefreshCw size={15} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
