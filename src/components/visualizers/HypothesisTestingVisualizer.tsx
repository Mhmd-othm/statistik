import { useState } from 'react';
import { stdNormCdf, stdNormPdf, tCdf, tPdf, tQuantile, lambdaQuantile } from '../../math/statsCore.ts';
import { KatexBlock } from '../common/KatexBlock.tsx';

type AltHyp = 'two-sided' | 'greater' | 'less';

export function HypothesisTestingVisualizer() {
  const [testType, setTestType] = useState<'t' | 'z'>('t');
  const [alt, setAlt] = useState<AltHyp>('two-sided');
  const [alpha, setAlpha] = useState<number>(0.05);
  const [df, setDf] = useState<number>(9); // n - 1
  const [testStatVal, setTestStatVal] = useState<number>(1.42); // t = 1.42 from BTH exam

  // Critical values
  let critLeft = -Infinity;
  let critRight = Infinity;

  if (testType === 't') {
    if (alt === 'two-sided') {
      const c = tQuantile(alpha / 2, df);
      critRight = c;
      critLeft = -c;
    } else if (alt === 'greater') {
      critRight = tQuantile(alpha, df);
    } else {
      critLeft = -tQuantile(alpha, df);
    }
  } else {
    if (alt === 'two-sided') {
      const c = lambdaQuantile(alpha / 2);
      critRight = c;
      critLeft = -c;
    } else if (alt === 'greater') {
      critRight = lambdaQuantile(alpha);
    } else {
      critLeft = -lambdaQuantile(alpha);
    }
  }

  // p-value calculation
  let pValue = 0;
  if (testType === 't') {
    if (alt === 'two-sided') {
      pValue = 2 * (1 - tCdf(Math.abs(testStatVal), df));
    } else if (alt === 'greater') {
      pValue = 1 - tCdf(testStatVal, df);
    } else {
      pValue = tCdf(testStatVal, df);
    }
  } else {
    if (alt === 'two-sided') {
      pValue = 2 * (1 - stdNormCdf(Math.abs(testStatVal)));
    } else if (alt === 'greater') {
      pValue = 1 - stdNormCdf(testStatVal);
    } else {
      pValue = stdNormCdf(testStatVal);
    }
  }

  const rejectH0 =
    (alt === 'two-sided' && (testStatVal > critRight || testStatVal < critLeft)) ||
    (alt === 'greater' && testStatVal > critRight) ||
    (alt === 'less' && testStatVal < critLeft);

  // SVG parameters
  const svgW = 600;
  const svgH = 220;
  const minX = -3.8;
  const maxX = 3.8;
  const maxPdf = testType === 't' ? tPdf(0, df) : stdNormPdf(0);

  const getSvgX = (x: number) => {
    return 40 + ((x - minX) / (maxX - minX)) * (svgW - 80);
  };

  const getSvgY = (y: number) => {
    return svgH - 30 - (y / (maxPdf * 1.15)) * (svgH - 60);
  };

  // Build curve
  const curvePoints: Array<{ x: number; y: number; val: number }> = [];
  for (let i = 0; i <= 80; i++) {
    const val = minX + (i / 80) * (maxX - minX);
    const yVal = testType === 't' ? tPdf(val, df) : stdNormPdf(val);
    curvePoints.push({ x: getSvgX(val), y: getSvgY(yVal), val });
  }

  const curvePath = curvePoints.reduce(
    (acc, pt, i) => `${acc} ${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`,
    '',
  );

  return (
    <div className="card" style={{ borderTop: '4px solid var(--accent)' }}>
      <div className="space-between" style={{ marginBottom: '1rem', flexWrap: 'wrap' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '1.2rem' }}>
            Interaktiv Laboration: Hypotesprövning & Förkastelseområde
          </h3>
          <p style={{ margin: '0.2rem 0 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Visualisera nollfördelningen, kritiska gränser, testvariabel och p-värde.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.5rem' }}>
          <button
            type="button"
            className={`btn btn-sm ${testType === 't' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTestType('t')}
          >
            t-test (σ okänd)
          </button>
          <button
            type="button"
            className={`btn btn-sm ${testType === 'z' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTestType('z')}
          >
            z-test (σ känd)
          </button>
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: '1.25rem' }}>
        <div className="control-group">
          <div className="control-label">
            <span>Riktning på H₁:</span>
          </div>
          <select
            value={alt}
            onChange={(e) => setAlt(e.target.value as AltHyp)}
            style={{
              padding: '0.45rem',
              borderRadius: '8px',
              border: '1px solid var(--border-strong)',
              backgroundColor: 'var(--bg-surface)',
              fontSize: '0.9rem',
            }}
          >
            <option value="two-sided">Tvåsidigt (μ ≠ μ₀)</option>
            <option value="greater">Ensidigt uppåt (μ &gt; μ₀)</option>
            <option value="less">Ensidigt nedåt (μ &lt; μ₀)</option>
          </select>
        </div>

        <div className="control-group">
          <div className="control-label">
            <span>Signifikansnivå (α):</span>
            <strong>{(alpha * 100).toFixed(0)}%</strong>
          </div>
          <select
            value={alpha}
            onChange={(e) => setAlpha(parseFloat(e.target.value))}
            style={{
              padding: '0.45rem',
              borderRadius: '8px',
              border: '1px solid var(--border-strong)',
              backgroundColor: 'var(--bg-surface)',
              fontSize: '0.9rem',
            }}
          >
            <option value={0.10}>10% (α = 0.10)</option>
            <option value={0.05}>5% (α = 0.05)</option>
            <option value={0.01}>1% (α = 0.01)</option>
            <option value={0.001}>0.1% (α = 0.001)</option>
          </select>
        </div>

        {testType === 't' && (
          <div className="control-group">
            <div className="control-label">
              <span>Frihetsgrader (f = n - 1):</span>
              <strong>{df}</strong>
            </div>
            <input
              type="range"
              min="2"
              max="30"
              value={df}
              onChange={(e) => setDf(parseInt(e.target.value))}
              className="slider-input"
            />
          </div>
        )}

        <div className="control-group">
          <div className="control-label">
            <span>Observerad testvariabel ({testType}):</span>
            <strong>{testStatVal.toFixed(2)}</strong>
          </div>
          <input
            type="range"
            min="-3.5"
            max="3.5"
            step="0.05"
            value={testStatVal}
            onChange={(e) => setTestStatVal(parseFloat(e.target.value))}
            className="slider-input"
          />
        </div>
      </div>

      {/* SVG Kritiska områden & Testvariabel */}
      <div style={{ width: '100%', height: '240px', backgroundColor: 'var(--bg-recessed)', borderRadius: '10px', padding: '10px' }}>
        <svg width="100%" height="100%" viewBox={`0 0 ${svgW} ${svgH}`} preserveAspectRatio="none">
          {/* Rejection regions shading */}
          {alt !== 'greater' && critLeft > minX && (
            <rect
              x={getSvgX(minX)}
              y={20}
              width={Math.max(1, getSvgX(critLeft) - getSvgX(minX))}
              height={svgH - 50}
              fill="var(--rose)"
              opacity="0.2"
            />
          )}

          {alt !== 'less' && critRight < maxX && (
            <rect
              x={getSvgX(critRight)}
              y={20}
              width={Math.max(1, getSvgX(maxX) - getSvgX(critRight))}
              height={svgH - 50}
              fill="var(--rose)"
              opacity="0.2"
            />
          )}

          {/* Curve */}
          <path d={curvePath} fill="none" stroke="var(--accent)" strokeWidth="2.5" />

          {/* Baseline */}
          <line x1="30" y1={svgH - 30} x2={svgW - 30} y2={svgH - 30} stroke="var(--svg-axis)" strokeWidth="1.5" />

          {/* Critical boundaries */}
          {alt !== 'greater' && (
            <line
              x1={getSvgX(critLeft)}
              y1={20}
              x2={getSvgX(critLeft)}
              y2={svgH - 30}
              stroke="var(--rose)"
              strokeWidth="2"
              strokeDasharray="4,4"
            />
          )}
          {alt !== 'less' && (
            <line
              x1={getSvgX(critRight)}
              y1={20}
              x2={getSvgX(critRight)}
              y2={svgH - 30}
              stroke="var(--rose)"
              strokeWidth="2"
              strokeDasharray="4,4"
            />
          )}

          {/* Observerat testvärde markör */}
          <line
            x1={getSvgX(testStatVal)}
            y1={15}
            x2={getSvgX(testStatVal)}
            y2={svgH - 30}
            stroke={rejectH0 ? 'var(--rose)' : 'var(--sage)'}
            strokeWidth="3"
          />
          <circle
            cx={getSvgX(testStatVal)}
            cy={15}
            r="5"
            fill={rejectH0 ? 'var(--rose)' : 'var(--sage)'}
          />

          {/* Labels */}
          <text x={getSvgX(0)} y={svgH - 12} textAnchor="middle" fontSize="11" fill="var(--text-primary)">
            0
          </text>
          {alt !== 'greater' && (
            <text x={getSvgX(critLeft)} y={svgH - 12} textAnchor="middle" fontSize="10" fill="var(--rose)">
              {critLeft.toFixed(2)}
            </text>
          )}
          {alt !== 'less' && (
            <text x={getSvgX(critRight)} y={svgH - 12} textAnchor="middle" fontSize="10" fill="var(--rose)">
              {critRight.toFixed(2)}
            </text>
          )}
          <text
            x={getSvgX(testStatVal)}
            y={12}
            textAnchor="middle"
            fontSize="11"
            fill={rejectH0 ? 'var(--rose)' : 'var(--sage)'}
            fontWeight="bold"
          >
            {testType} = {testStatVal.toFixed(2)}
          </text>
        </svg>
      </div>

      {/* Beslutsruta */}
      <div
        className="space-between"
        style={{
          marginTop: '1.25rem',
          padding: '1rem 1.25rem',
          borderRadius: '8px',
          backgroundColor: rejectH0 ? 'var(--rose-bg)' : 'var(--sage-bg)',
          border: `1px solid ${rejectH0 ? 'var(--rose-border)' : 'var(--sage-border)'}`,
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <span style={{ fontSize: '0.85rem', color: rejectH0 ? 'var(--rose)' : 'var(--sage)' }}>
            Statistiskt Beslut (α = {alpha}):
          </span>
          <div
            style={{
              fontSize: '1.5rem',
              fontWeight: 800,
              color: rejectH0 ? 'var(--rose)' : 'var(--sage)',
            }}
          >
            {rejectH0 ? 'FÖRKASTA H₀ (Signifikant!)' : 'KAN EJ FÖRKASTA H₀'}
          </div>
          <small style={{ color: 'var(--text-secondary)' }}>
            {rejectH0
              ? `Teststorheten (${testStatVal.toFixed(2)}) ligger i förkastelseområdet (p = ${pValue.toFixed(4)} < ${alpha}).`
              : `Teststorheten (${testStatVal.toFixed(2)}) ligger INTE i förkastelseområdet (p = ${pValue.toFixed(4)} ≥ ${alpha}).`}
          </small>
        </div>

        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Beräknat p-värde:</span>
          <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>p = {pValue.toFixed(4)}</div>
          <small className="muted-text">
            Kritisk gräns: {alt === 'two-sided' ? `±${critRight.toFixed(2)}` : critRight.toFixed(2)}
          </small>
        </div>
      </div>

      <div className="formula-box" style={{ marginTop: '1rem' }}>
        <KatexBlock
          latex={
            testType === 't'
              ? `T = \\frac{\\bar{X} - \\mu_0}{S / \\sqrt{n}} \\sim t(${df}), \\quad t_{obs} = ${testStatVal.toFixed(2)}, \\quad p\\text{-värde} = ${pValue.toFixed(4)}`
              : `Z = \\frac{\\bar{X} - \\mu_0}{\\sigma / \\sqrt{n}} \\sim N(0, 1), \\quad z_{obs} = ${testStatVal.toFixed(2)}, \\quad p\\text{-värde} = ${pValue.toFixed(4)}`
          }
          displayMode
        />
      </div>
    </div>
  );
}
