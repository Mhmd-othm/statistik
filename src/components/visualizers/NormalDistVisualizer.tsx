import { useState } from 'react';
import { lambdaQuantile, normCdf, normPdf } from '../../math/statsCore.ts';
import { KatexBlock } from '../common/KatexBlock.tsx';

type ShadingMode = 'less' | 'greater' | 'between' | 'centered';

export function NormalDistVisualizer() {
  const [mu, setMu] = useState<number>(0);
  const [sigma, setSigma] = useState<number>(1);
  const [mode, setMode] = useState<ShadingMode>('between');
  const [lowerX, setLowerX] = useState<number>(-1.96);
  const [upperX, setUpperX] = useState<number>(1.96);
  const [confidenceLevel, setConfidenceLevel] = useState<number>(0.95);

  // If centered mode, calculate lower and upper based on confidenceLevel
  let actualLower = lowerX;
  let actualUpper = upperX;

  if (mode === 'centered') {
    const alpha = 1 - confidenceLevel;
    const zCrit = lambdaQuantile(alpha / 2);
    actualLower = mu - zCrit * sigma;
    actualUpper = mu + zCrit * sigma;
  }

  // Calculate probabilities
  let probability = 0;
  let zLower = (actualLower - mu) / sigma;
  let zUpper = (actualUpper - mu) / sigma;

  if (mode === 'less') {
    probability = normCdf(actualUpper, mu, sigma);
  } else if (mode === 'greater') {
    probability = 1 - normCdf(actualLower, mu, sigma);
  } else if (mode === 'between' || mode === 'centered') {
    probability = Math.max(0, normCdf(actualUpper, mu, sigma) - normCdf(actualLower, mu, sigma));
  }

  // SVG dimensions & curve generation
  const minX = mu - 3.8 * sigma;
  const maxX = mu + 3.8 * sigma;
  const svgWidth = 640;
  const svgHeight = 220;
  const maxPdf = normPdf(mu, mu, sigma);

  const getSvgX = (x: number) => {
    return 40 + ((x - minX) / (maxX - minX)) * (svgWidth - 80);
  };

  const getSvgY = (y: number) => {
    return svgHeight - 30 - (y / (maxPdf * 1.15)) * (svgHeight - 60);
  };

  // Build curve path
  const numPoints = 120;
  const curvePoints: Array<{ x: number; y: number; val: number }> = [];
  for (let i = 0; i <= numPoints; i++) {
    const val = minX + (i / numPoints) * (maxX - minX);
    const yVal = normPdf(val, mu, sigma);
    curvePoints.push({ x: getSvgX(val), y: getSvgY(yVal), val });
  }

  const pathD = curvePoints.reduce(
    (acc, pt, i) => `${acc} ${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`,
    '',
  );

  // Build shaded polygon points
  const shadedPoints: string[] = [];
  const baselineY = svgHeight - 30;

  for (const pt of curvePoints) {
    let isInside = false;
    if (mode === 'less' && pt.val <= actualUpper) isInside = true;
    else if (mode === 'greater' && pt.val >= actualLower) isInside = true;
    else if ((mode === 'between' || mode === 'centered') && pt.val >= actualLower && pt.val <= actualUpper) {
      isInside = true;
    }

    if (isInside) {
      shadedPoints.push(`${pt.x.toFixed(1)},${pt.y.toFixed(1)}`);
    }
  }

  let shadeD = '';
  if (shadedPoints.length > 0) {
    const firstX = shadedPoints[0].split(',')[0];
    const lastX = shadedPoints[shadedPoints.length - 1].split(',')[0];
    shadeD = `M ${firstX},${baselineY} L ${shadedPoints.join(' L ')} L ${lastX},${baselineY} Z`;
  }

  return (
    <div className="card" style={{ borderTop: '4px solid var(--accent)' }}>
      <div className="space-between" style={{ marginBottom: '1rem', flexWrap: 'wrap' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '1.2rem' }}>
            Interaktiv Laboration: Normalfördelning & Sannolikhetsarea
          </h3>
          <p style={{ margin: '0.2rem 0 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Visualisera klockkurvan, standardisering $Z = (X-\\mu)/\\sigma$ och svanssannolikheter.
          </p>
        </div>

        {/* Shading mode selector */}
        <div style={{ display: 'flex', gap: '0.35rem', marginTop: '0.5rem' }}>
          <button
            type="button"
            className={`btn btn-sm ${mode === 'less' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setMode('less')}
          >
            P(X ≤ b)
          </button>
          <button
            type="button"
            className={`btn btn-sm ${mode === 'greater' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setMode('greater')}
          >
            P(X ≥ a)
          </button>
          <button
            type="button"
            className={`btn btn-sm ${mode === 'between' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setMode('between')}
          >
            P(a ≤ X ≤ b)
          </button>
          <button
            type="button"
            className={`btn btn-sm ${mode === 'centered' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setMode('centered')}
          >
            Centrerat 1-α
          </button>
        </div>
      </div>

      {/* Parametrar */}
      <div className="grid-4" style={{ marginBottom: '1.25rem' }}>
        <div className="control-group">
          <div className="control-label">
            <span>Väntevärde (μ):</span>
            <strong>{mu}</strong>
          </div>
          <input
            type="range"
            min="-10"
            max="50"
            step="1"
            value={mu}
            onChange={(e) => setMu(parseFloat(e.target.value))}
            className="slider-input"
          />
        </div>

        <div className="control-group">
          <div className="control-label">
            <span>Standardavvikelse (σ):</span>
            <strong>{sigma}</strong>
          </div>
          <input
            type="range"
            min="0.5"
            max="15"
            step="0.5"
            value={sigma}
            onChange={(e) => setSigma(parseFloat(e.target.value))}
            className="slider-input"
          />
        </div>

        {(mode === 'greater' || mode === 'between') && (
          <div className="control-group">
            <div className="control-label">
              <span>Undre gräns (a):</span>
              <strong>{actualLower.toFixed(2)}</strong>
            </div>
            <input
              type="range"
              min={mu - 3.5 * sigma}
              max={actualUpper}
              step="0.05"
              value={actualLower}
              onChange={(e) => setLowerX(parseFloat(e.target.value))}
              className="slider-input"
            />
          </div>
        )}

        {(mode === 'less' || mode === 'between') && (
          <div className="control-group">
            <div className="control-label">
              <span>Övre gräns (b):</span>
              <strong>{actualUpper.toFixed(2)}</strong>
            </div>
            <input
              type="range"
              min={actualLower}
              max={mu + 3.5 * sigma}
              step="0.05"
              value={actualUpper}
              onChange={(e) => setUpperX(parseFloat(e.target.value))}
              className="slider-input"
            />
          </div>
        )}

        {mode === 'centered' && (
          <div className="control-group" style={{ gridColumn: 'span 2' }}>
            <div className="control-label">
              <span>Konfidensnivå (1 - α):</span>
              <strong>{(confidenceLevel * 100).toFixed(0)}%</strong>
            </div>
            <input
              type="range"
              min="0.80"
              max="0.999"
              step="0.01"
              value={confidenceLevel}
              onChange={(e) => setConfidenceLevel(parseFloat(e.target.value))}
              className="slider-input"
            />
          </div>
        )}
      </div>

      {/* SVG Klockkurva */}
      <div style={{ width: '100%', height: '240px', backgroundColor: 'var(--bg-recessed)', borderRadius: '10px', padding: '10px' }}>
        <svg width="100%" height="100%" viewBox={`0 0 ${svgWidth} ${svgHeight}`} preserveAspectRatio="none">
          {/* Shaded Area */}
          {shadeD && <path d={shadeD} fill="var(--accent)" opacity="0.35" />}

          {/* Curve */}
          <path d={pathD} fill="none" stroke="var(--accent)" strokeWidth="2.5" />

          {/* X Axis */}
          <line x1="20" y1={baselineY} x2={svgWidth - 20} y2={baselineY} stroke="var(--svg-axis)" strokeWidth="1.5" />

          {/* Center line (mean) */}
          <line
            x1={getSvgX(mu)}
            y1={getSvgY(maxPdf)}
            x2={getSvgX(mu)}
            y2={baselineY}
            stroke="var(--svg-axis)"
            strokeDasharray="4,4"
          />

          {/* Boundary markers */}
          {(mode === 'greater' || mode === 'between' || mode === 'centered') && (
            <line
              x1={getSvgX(actualLower)}
              y1={getSvgY(normPdf(actualLower, mu, sigma))}
              x2={getSvgX(actualLower)}
              y2={baselineY}
              stroke="var(--indigo)"
              strokeWidth="2"
            />
          )}

          {(mode === 'less' || mode === 'between' || mode === 'centered') && (
            <line
              x1={getSvgX(actualUpper)}
              y1={getSvgY(normPdf(actualUpper, mu, sigma))}
              x2={getSvgX(actualUpper)}
              y2={baselineY}
              stroke="var(--indigo)"
              strokeWidth="2"
            />
          )}

          {/* X-axis tick labels */}
          <text x={getSvgX(mu)} y={baselineY + 18} textAnchor="middle" fontSize="11" fill="var(--text-primary)" fontWeight="bold">
            μ = {mu}
          </text>
          <text x={getSvgX(mu - sigma)} y={baselineY + 18} textAnchor="middle" fontSize="10" fill="var(--text-secondary)">
            {(mu - sigma).toFixed(1)}
          </text>
          <text x={getSvgX(mu + sigma)} y={baselineY + 18} textAnchor="middle" fontSize="10" fill="var(--text-secondary)">
            {(mu + sigma).toFixed(1)}
          </text>
          <text x={getSvgX(mu - 2 * sigma)} y={baselineY + 18} textAnchor="middle" fontSize="10" fill="var(--text-secondary)">
            {(mu - 2 * sigma).toFixed(1)}
          </text>
          <text x={getSvgX(mu + 2 * sigma)} y={baselineY + 18} textAnchor="middle" fontSize="10" fill="var(--text-secondary)">
            {(mu + 2 * sigma).toFixed(1)}
          </text>
        </svg>
      </div>

      {/* Sannolikhetsbox */}
      <div
        className="space-between"
        style={{
          marginTop: '1.25rem',
          padding: '1rem 1.25rem',
          backgroundColor: 'var(--bg-recessed)',
          borderRadius: '8px',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Beräknad Sannolikhet:</span>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent)' }}>
            {(probability * 100).toFixed(2)}%
          </div>
          <small className="muted-text">P = {probability.toFixed(5)}</small>
        </div>

        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Standardiserade Z-värden:</span>
          <div style={{ fontSize: '1.05rem', fontWeight: 600 }}>
            {mode === 'less' && `z = ${zUpper.toFixed(2)}`}
            {mode === 'greater' && `z = ${zLower.toFixed(2)}`}
            {(mode === 'between' || mode === 'centered') &&
              `z₁ = ${zLower.toFixed(2)}, z₂ = ${zUpper.toFixed(2)}`}
          </div>
          <small className="muted-text">Z ~ N(0, 1)</small>
        </div>
      </div>

      <div className="formula-box" style={{ marginTop: '1rem' }}>
        {mode === 'less' && (
          <KatexBlock
            latex={`P(X \\le ${actualUpper.toFixed(2)}) = \\Phi\\left(\\frac{${actualUpper.toFixed(2)} - ${mu}}{${sigma}}\\right) = \\Phi(${zUpper.toFixed(2)}) = ${(probability * 100).toFixed(2)}\\%`}
            displayMode
          />
        )}
        {mode === 'greater' && (
          <KatexBlock
            latex={`P(X \\ge ${actualLower.toFixed(2)}) = 1 - \\Phi\\left(\\frac{${actualLower.toFixed(2)} - ${mu}}{${sigma}}\\right) = 1 - \\Phi(${zLower.toFixed(2)}) = ${(probability * 100).toFixed(2)}\\%`}
            displayMode
          />
        )}
        {(mode === 'between' || mode === 'centered') && (
          <KatexBlock
            latex={`P(${actualLower.toFixed(2)} \\le X \\le ${actualUpper.toFixed(2)}) = \\Phi(${zUpper.toFixed(2)}) - \\Phi(${zLower.toFixed(2)}) = ${(probability * 100).toFixed(2)}\\%`}
            displayMode
          />
        )}
      </div>
    </div>
  );
}
