import { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { calcMean } from '../../math/statsCore.ts';
import { KatexBlock } from '../common/KatexBlock.tsx';
import { MathText } from '../common/MathText.tsx';

type MLModel = 'exp' | 'poisson';

export function MaximumLikelihoodExplorer() {
  const [model, setModel] = useState<MLModel>('exp');
  const [sampleSize, setSampleSize] = useState<number>(12);
  const [dataSeed, setDataSeed] = useState<number>(1);

  // Generate synthetic sample
  const data = useMemo(() => {
    const pts: number[] = [];
    for (let i = 0; i < sampleSize; i++) {
      if (model === 'exp') {
        // Exp(2) -> mean = 0.5
        pts.push(-0.5 * Math.log(1 - Math.random()));
      } else {
        // Poisson(4)
        // Knuth's algorithm
        const L = Math.exp(-4);
        let k = 0;
        let p = 1;
        do {
          k++;
          p *= Math.random();
        } while (p > L);
        pts.push(k - 1);
      }
    }
    return pts;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model, sampleSize, dataSeed]);

  const xBar = calcMean(data);
  const sumX = data.reduce((a, b) => a + b, 0);

  // ML estimate
  // For Exp: l(lambda) = n*ln(lambda) - lambda*sumX -> hat_lambda = n / sumX = 1 / xBar
  // For Poiss: l(lambda) = -n*lambda + sumX*ln(lambda) -> hat_lambda = xBar
  const mlEstimate = model === 'exp' ? (sumX > 0 ? sampleSize / sumX : 1) : xBar;

  // Log-Likelihood evaluation over range
  const { minTheta, maxTheta, curvePoints, maxLogL } = useMemo(() => {
    const center = mlEstimate;
    const minT = Math.max(0.1, center * 0.25);
    const maxT = center * 2.2;
    const pts: Array<{ theta: number; logL: number }> = [];
    let bestL = -Infinity;

    for (let i = 0; i <= 60; i++) {
      const th = minT + (i / 60) * (maxT - minT);
      let logL = 0;
      if (model === 'exp') {
        logL = sampleSize * Math.log(th) - th * sumX;
      } else {
        logL = -sampleSize * th + sumX * Math.log(th);
      }
      if (logL > bestL) bestL = logL;
      pts.push({ theta: th, logL });
    }

    return { minTheta: minT, maxTheta: maxT, curvePoints: pts, maxLogL: bestL };
  }, [mlEstimate, model, sampleSize, sumX]);

  // SVG parameters
  const svgW = 600;
  const svgH = 200;
  const minL = maxLogL - Math.max(15, sampleSize * 2);

  const getSvgX = (th: number) => {
    return 50 + ((th - minTheta) / (maxTheta - minTheta)) * (svgW - 100);
  };

  const getSvgY = (logL: number) => {
    const clamped = Math.max(minL, logL);
    return svgH - 30 - ((clamped - minL) / (maxLogL - minL)) * (svgH - 60);
  };

  const pathD = curvePoints.reduce(
    (acc, pt, i) => `${acc} ${i === 0 ? 'M' : 'L'} ${getSvgX(pt.theta).toFixed(1)} ${getSvgY(pt.logL).toFixed(1)}`,
    '',
  );

  return (
    <div className="card" style={{ borderTop: '4px solid var(--accent)' }}>
      <div className="space-between" style={{ marginBottom: '1rem', flexWrap: 'wrap' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '1.2rem' }}>
            Interaktiv Laboration: Maximum Likelihood (ML-metoden)
          </h3>
          <p style={{ margin: '0.2rem 0 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            <MathText text="Se hur log-likelihoodfunktionen $l(\\theta)$ bildar ett maximum vid $\\hat{\\theta}$ där $l'(\\theta) = 0$." />
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.5rem' }}>
          <button
            type="button"
            className={`btn btn-sm ${model === 'exp' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setModel('exp')}
          >
            Exponential Exp(λ)
          </button>
          <button
            type="button"
            className={`btn btn-sm ${model === 'poisson' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setModel('poisson')}
          >
            Poisson Po(λ)
          </button>
        </div>
      </div>

      <div className="grid-3" style={{ marginBottom: '1.25rem' }}>
        <div className="control-group" style={{ gridColumn: 'span 2' }}>
          <div className="control-label">
            <span>Antal stickprovsobservationer (n):</span>
            <strong>n = {sampleSize}</strong>
          </div>
          <input
            type="range"
            min="5"
            max="40"
            value={sampleSize}
            onChange={(e) => setSampleSize(parseInt(e.target.value))}
            className="slider-input"
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setDataSeed((s) => s + 1)}
          >
            <RefreshCw size={15} /> Slumpa nytt stickprov
          </button>
        </div>
      </div>

      {/* Observationer display */}
      <div
        style={{
          marginBottom: '1rem',
          padding: '0.65rem 0.95rem',
          backgroundColor: 'var(--bg-recessed)',
          borderRadius: '8px',
          fontSize: '0.85rem',
          overflowX: 'auto',
          whiteSpace: 'nowrap',
        }}
      >
        <strong>Observationer x₁ ... x_{sampleSize}:</strong> [
        {data.map((v) => v.toFixed(2)).join(', ')}] &nbsp;|&nbsp;{' '}
        <strong>Stickprovsmedelvärde x̄ = {xBar.toFixed(3)}</strong>
      </div>

      {/* SVG Log-Likelihood kurva */}
      <div style={{ width: '100%', height: '220px', backgroundColor: 'var(--bg-recessed)', borderRadius: '10px', padding: '10px' }}>
        <svg width="100%" height="100%" viewBox={`0 0 ${svgW} ${svgH}`} preserveAspectRatio="none">
          {/* Axis */}
          <line x1="40" y1={svgH - 30} x2={svgW - 40} y2={svgH - 30} stroke="var(--svg-axis)" strokeWidth="1.5" />

          {/* Curve */}
          <path d={pathD} fill="none" stroke="var(--accent)" strokeWidth="2.5" />

          {/* ML Peak marker */}
          <line
            x1={getSvgX(mlEstimate)}
            y1={getSvgY(maxLogL)}
            x2={getSvgX(mlEstimate)}
            y2={svgH - 30}
            stroke="var(--rose)"
            strokeWidth="2"
            strokeDasharray="4,4"
          />
          <circle cx={getSvgX(mlEstimate)} cy={getSvgY(maxLogL)} r="5" fill="var(--rose)" />

          {/* Tangent vid optimum (lutning = 0) */}
          <line
            x1={getSvgX(mlEstimate) - 40}
            y1={getSvgY(maxLogL)}
            x2={getSvgX(mlEstimate) + 40}
            y2={getSvgY(maxLogL)}
            stroke="var(--sage)"
            strokeWidth="2.5"
          />

          {/* Ticks */}
          <text x={getSvgX(minTheta)} y={svgH - 12} fontSize="10" fill="var(--text-secondary)">
            {minTheta.toFixed(2)}
          </text>
          <text
            x={getSvgX(mlEstimate)}
            y={svgH - 12}
            textAnchor="middle"
            fontSize="11"
            fill="var(--rose)"
            fontWeight="bold"
          >
            θ̂ = {mlEstimate.toFixed(3)}
          </text>
          <text x={getSvgX(maxTheta)} y={svgH - 12} textAnchor="end" fontSize="10" fill="var(--text-secondary)">
            {maxTheta.toFixed(2)}
          </text>
        </svg>
      </div>

      <div className="space-between" style={{ marginTop: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Beräknad ML-skattning:</span>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--rose)' }}>
            λ̂ = {mlEstimate.toFixed(3)}
          </div>
        </div>

        <div style={{ backgroundColor: 'var(--bg-recessed)', padding: '0.5rem 1rem', borderRadius: '8px' }}>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Förstaderivata i optimum:</span>
          <div style={{ fontWeight: 600, color: 'var(--sage)' }}>
            l'(λ̂) = 0 &nbsp;|&nbsp; l''(λ̂) &lt; 0 (Maximum!)
          </div>
        </div>
      </div>

      <div className="formula-box" style={{ marginTop: '1rem' }}>
        {model === 'exp' ? (
          <KatexBlock
            latex={`\\hat{\\lambda}_{ML} = \\frac{n}{\\sum x_i} = \\frac{1}{\\bar{x}} = \\frac{1}{${xBar.toFixed(3)}} = ${mlEstimate.toFixed(3)}`}
            displayMode
          />
        ) : (
          <KatexBlock
            latex={`\\hat{\\lambda}_{ML} = \\frac{\\sum x_i}{n} = \\bar{x} = ${xBar.toFixed(3)} = ${mlEstimate.toFixed(3)}`}
            displayMode
          />
        )}
      </div>
    </div>
  );
}
