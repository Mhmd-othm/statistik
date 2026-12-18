import { useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { KatexBlock } from '../common/KatexBlock.tsx';

export function BayesCalculator() {
  const [prevPercent, setPrevPercent] = useState<number>(1); // 1%
  const [sensPercent, setSensPercent] = useState<number>(95); // 95%
  const [specPercent, setSpecPercent] = useState<number>(95); // 95%

  const pS = prevPercent / 100;
  const pNotS = 1 - pS;
  const pPosGivenS = sensPercent / 100;
  const pNegGivenNotS = specPercent / 100;
  const pPosGivenNotS = 1 - pNegGivenNotS;

  // Lagen om total sannolikhet
  const pPos = pPosGivenS * pS + pPosGivenNotS * pNotS;
  // Bayes sats
  const pSGivenPos = pPos > 0 ? (pPosGivenS * pS) / pPos : 0;

  // 10 000 personer representation
  const totalPeople = 10000;
  const sick = Math.round(totalPeople * pS);
  const healthy = totalPeople - sick;
  const truePos = Math.round(sick * pPosGivenS);
  const falsePos = Math.round(healthy * pPosGivenNotS);
  const totalPositiveTests = truePos + falsePos;

  return (
    <div className="card" style={{ borderTop: '4px solid var(--accent)' }}>
      <div className="space-between" style={{ marginBottom: '1rem' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '1.2rem' }}>
            Interaktiv Laboration: Bayes Sats & Diagnostiska Test
          </h3>
          <p style={{ margin: '0.2rem 0 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Experimentera med prevalens, sensitivitet och specificitet för att förstå baskvotsfelet.
          </p>
        </div>
        <span className="badge badge-teal">Modul 1 Lab</span>
      </div>

      <div className="grid-3" style={{ marginBottom: '1.25rem' }}>
        <div className="control-group">
          <div className="control-label">
            <span>Sjukdomsprevalens P(S):</span>
            <strong>{prevPercent}%</strong>
          </div>
          <input
            type="range"
            min="0.1"
            max="20"
            step="0.1"
            value={prevPercent}
            onChange={(e) => setPrevPercent(parseFloat(e.target.value))}
            className="slider-input"
          />
          <small className="muted-text">Hur vanlig sjukdomen är i befolkningen</small>
        </div>

        <div className="control-group">
          <div className="control-label">
            <span>Sensitivitet P(T⁺ | S):</span>
            <strong>{sensPercent}%</strong>
          </div>
          <input
            type="range"
            min="50"
            max="99.9"
            step="0.5"
            value={sensPercent}
            onChange={(e) => setSensPercent(parseFloat(e.target.value))}
            className="slider-input"
          />
          <small className="muted-text">Sannolikhet för positivt test vid sjukdom</small>
        </div>

        <div className="control-group">
          <div className="control-label">
            <span>Specificitet P(T⁻ | S'):</span>
            <strong>{specPercent}%</strong>
          </div>
          <input
            type="range"
            min="50"
            max="99.9"
            step="0.5"
            value={specPercent}
            onChange={(e) => setSpecPercent(parseFloat(e.target.value))}
            className="slider-input"
          />
          <small className="muted-text">Sannolikhet för negativt test vid friskhet</small>
        </div>
      </div>

      {/* Resultatbox */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '1rem',
          backgroundColor: 'var(--bg-recessed)',
          padding: '1.25rem',
          borderRadius: '10px',
          marginBottom: '1.25rem',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Total sannolikhet för positivt test P(T⁺):
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            {(pPos * 100).toFixed(2)}%
          </div>
          <small className="muted-text">
            Sanna pos ({(pPosGivenS * pS * 100).toFixed(2)}%) + Falska pos ({(pPosGivenNotS * pNotS * 100).toFixed(2)}%)
          </small>
        </div>

        <div style={{ textAlign: 'center', borderLeft: '1px solid var(--border)' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Faktiskt sjuk vid positivt test P(S | T⁺):
          </div>
          <div
            style={{
              fontSize: '1.8rem',
              fontWeight: 800,
              color: pSGivenPos > 0.5 ? 'var(--sage)' : 'var(--rose)',
            }}
          >
            {(pSGivenPos * 100).toFixed(1)}%
          </div>
          <small className="muted-text">Aposteriori sannolikhet (Bayes sats)</small>
        </div>
      </div>

      {/* Population visualisering: 10 000 personer */}
      <div style={{ marginBottom: '1rem' }}>
        <h4 style={{ fontSize: '0.98rem', marginBottom: '0.5rem' }}>
          Konkret exempel bland 10 000 testade personer:
        </h4>
        <div style={{ display: 'flex', height: '28px', borderRadius: '6px', overflow: 'hidden' }}>
          <div
            style={{
              width: `${(truePos / totalPositiveTests) * 100}%`,
              backgroundColor: 'var(--sage)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontSize: '0.78rem',
              fontWeight: 700,
            }}
            title={`Sanna positiva: ${truePos} st`}
          >
            {truePos} sanna
          </div>
          <div
            style={{
              width: `${(falsePos / totalPositiveTests) * 100}%`,
              backgroundColor: 'var(--rose)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontSize: '0.78rem',
              fontWeight: 700,
            }}
            title={`Falska positiva: ${falsePos} st`}
          >
            {falsePos} falska positiva
          </div>
        </div>
        <div className="space-between" style={{ fontSize: '0.82rem', marginTop: '0.35rem', color: 'var(--text-secondary)' }}>
          <span>Av alla {totalPositiveTests} personer som testar positivt...</span>
          <span>...är endast {truePos} faktiskt sjuka!</span>
        </div>
      </div>

      <div className="formula-box">
        <KatexBlock
          latex={`P(S | T^+) = \\frac{P(T^+ | S)P(S)}{P(T^+ | S)P(S) + P(T^+ | S')P(S')} = \\frac{${pPosGivenS.toFixed(2)} \\cdot ${pS.toFixed(3)}}{${pPos.toFixed(4)}} = ${(pSGivenPos * 100).toFixed(1)}\\%`}
          displayMode
        />
      </div>

      <div className="callout callout-amber" style={{ margin: 0 }}>
        <strong style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.88rem' }}>
          <Lightbulb size={16} /> Slutsats inför tentan:
        </strong>
        <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.88rem' }}>
          Även med ett mycket noggrant test ({sensPercent}% sensitivitet och {specPercent}% specificitet) leder en låg sjukdomsprevalens ({prevPercent}%) till att de falska positiva svaren överväger. Var därför extremt uppmärksam på vad som är betingat på vad!
        </p>
      </div>
    </div>
  );
}
