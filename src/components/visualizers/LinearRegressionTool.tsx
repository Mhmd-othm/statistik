import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { calcLinearRegression } from '../../math/statsCore.ts';
import { KatexBlock } from '../common/KatexBlock.tsx';
import { MathText } from '../common/MathText.tsx';

interface Point {
  x: number;
  y: number;
}

const PRESET_STRONG_POS: Point[] = [
  { x: 1, y: 2.2 },
  { x: 2, y: 3.8 },
  { x: 3, y: 5.1 },
  { x: 4, y: 6.9 },
  { x: 5, y: 8.5 },
  { x: 6, y: 10.2 },
  { x: 7, y: 11.8 },
];

const PRESET_SCATTER: Point[] = [
  { x: 1, y: 3 },
  { x: 2, y: 2 },
  { x: 3, y: 6 },
  { x: 4, y: 4 },
  { x: 5, y: 8 },
  { x: 6, y: 6 },
  { x: 7, y: 9 },
];

export function LinearRegressionTool() {
  const [points, setPoints] = useState<Point[]>(PRESET_STRONG_POS);
  const [showResiduals, setShowResiduals] = useState<boolean>(true);

  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const reg = calcLinearRegression(xs, ys);

  // SVG parameters
  const svgW = 600;
  const svgH = 240;
  const minX = 0;
  const maxX = 8;
  const minY = 0;
  const maxY = 14;

  const getSvgX = (x: number) => 40 + ((x - minX) / (maxX - minX)) * (svgW - 80);
  const getSvgY = (y: number) => svgH - 30 - ((y - minY) / (maxY - minY)) * (svgH - 60);

  // Regression line endpoints
  const lineY1 = reg.b0 + reg.b1 * minX;
  const lineY2 = reg.b0 + reg.b1 * maxX;

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const dataX = minX + ((clickX - 40) / (svgW - 80)) * (maxX - minX);
    const dataY = minY + ((svgH - 30 - clickY) / (svgH - 60)) * (maxY - minY);

    if (dataX >= minX && dataX <= maxX && dataY >= minY && dataY <= maxY) {
      setPoints((prev) => [...prev, { x: parseFloat(dataX.toFixed(1)), y: parseFloat(dataY.toFixed(1)) }]);
    }
  };

  return (
    <div className="card" style={{ borderTop: '4px solid var(--accent)' }}>
      <div className="space-between" style={{ marginBottom: '1rem', flexWrap: 'wrap' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '1.2rem' }}>
            Interaktiv Laboration: Enkel Linjär Regression
          </h3>
          <p style={{ margin: '0.2rem 0 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Klicka i grafen för att lägga till punkter och se hur regressionslinjen anpassar sig i realtid.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.5rem' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setPoints(PRESET_STRONG_POS)}
          >
            Starkt samband
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setPoints(PRESET_SCATTER)}
          >
            Spridd data
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setPoints([])}
          >
            <RefreshCw size={14} /> Rensa
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.75rem', alignItems: 'center' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.88rem' }}>
          <input
            type="checkbox"
            checked={showResiduals}
            onChange={(e) => setShowResiduals(e.target.checked)}
          />
          <MathText text="Visa residualer ($e_i = y_i - \hat{y}_i$)" />
        </label>
        <span className="muted-text" style={{ fontSize: '0.85rem' }}>
          {points.length} datapunkter
        </span>
      </div>

      {/* SVG Scatter & Line */}
      <div style={{ width: '100%', height: '250px', backgroundColor: 'var(--bg-recessed)', borderRadius: '10px', padding: '10px' }}>
        <svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${svgW} ${svgH}`}
          preserveAspectRatio="none"
          onClick={handleSvgClick}
          style={{ cursor: 'crosshair' }}
        >
          {/* Grid lines */}
          <line x1="40" y1={getSvgY(5)} x2={svgW - 40} y2={getSvgY(5)} stroke="var(--svg-grid)" strokeDasharray="3,3" />
          <line x1="40" y1={getSvgY(10)} x2={svgW - 40} y2={getSvgY(10)} stroke="var(--svg-grid)" strokeDasharray="3,3" />

          {/* Residual lines */}
          {showResiduals &&
            points.map((pt, i) => {
              const yHat = reg.b0 + reg.b1 * pt.x;
              return (
                <line
                  key={i}
                  x1={getSvgX(pt.x)}
                  y1={getSvgY(pt.y)}
                  x2={getSvgX(pt.x)}
                  y2={getSvgY(yHat)}
                  stroke="var(--rose)"
                  strokeWidth="1.5"
                  strokeDasharray="2,2"
                />
              );
            })}

          {/* Regression line */}
          {points.length >= 2 && (
            <line
              x1={getSvgX(minX)}
              y1={getSvgY(lineY1)}
              x2={getSvgX(maxX)}
              y2={getSvgY(lineY2)}
              stroke="var(--accent)"
              strokeWidth="2.5"
            />
          )}

          {/* Points */}
          {points.map((pt, i) => (
            <circle
              key={i}
              cx={getSvgX(pt.x)}
              cy={getSvgY(pt.y)}
              r="5"
              fill="var(--indigo)"
              stroke="#fff"
              strokeWidth="1.5"
            />
          ))}

          {/* Axes */}
          <line x1="35" y1={svgH - 30} x2={svgW - 35} y2={svgH - 30} stroke="var(--svg-axis)" strokeWidth="1.5" />
          <line x1="40" y1={20} x2="40" y2={svgH - 25} stroke="var(--svg-axis)" strokeWidth="1.5" />

          {/* Ticks */}
          <text x={40} y={svgH - 12} fontSize="10" fill="var(--text-secondary)">0</text>
          <text x={getSvgX(4)} y={svgH - 12} textAnchor="middle" fontSize="10" fill="var(--text-secondary)">4</text>
          <text x={getSvgX(8)} y={svgH - 12} textAnchor="end" fontSize="10" fill="var(--text-secondary)">8 (x)</text>

          <text x={25} y={getSvgY(5) + 4} textAnchor="end" fontSize="10" fill="var(--text-secondary)">5</text>
          <text x={25} y={getSvgY(10) + 4} textAnchor="end" fontSize="10" fill="var(--text-secondary)">10</text>
        </svg>
      </div>

      {/* Regressionsstatistik */}
      <div className="grid-4" style={{ marginTop: '1.25rem' }}>
        <div style={{ backgroundColor: 'var(--bg-recessed)', padding: '0.75rem', borderRadius: '8px' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Lutning (b₁):</span>
          <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{reg.b1.toFixed(3)}</div>
        </div>

        <div style={{ backgroundColor: 'var(--bg-recessed)', padding: '0.75rem', borderRadius: '8px' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Skärning (b₀):</span>
          <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{reg.b0.toFixed(3)}</div>
        </div>

        <div style={{ backgroundColor: 'var(--bg-recessed)', padding: '0.75rem', borderRadius: '8px' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Korrelation (r):</span>
          <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--accent)' }}>
            {reg.r.toFixed(3)}
          </div>
        </div>

        <div style={{ backgroundColor: 'var(--bg-recessed)', padding: '0.75rem', borderRadius: '8px' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Förklaringsgrad (R²):</span>
          <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--accent)' }}>
            {(reg.r2 * 100).toFixed(1)}%
          </div>
        </div>
      </div>

      <div className="formula-box" style={{ marginTop: '1rem' }}>
        <KatexBlock
          latex={`\\hat{y} = ${reg.b0.toFixed(2)} + ${reg.b1.toFixed(2)}x, \\quad r = ${reg.r.toFixed(3)}, \\quad R^2 = ${(reg.r2 * 100).toFixed(1)}\\%`}
          displayMode
        />
      </div>
    </div>
  );
}
