import { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { calcMean, calcStdDev, tQuantile } from '../../math/statsCore.ts';
import { KatexBlock } from '../common/KatexBlock.tsx';

interface IntervalItem {
  id: number;
  xBar: number;
  lower: number;
  upper: number;
  containsMu: boolean;
}

export function ConfidenceIntervalSim() {
  const [trueMu] = useState<number>(50); // Sann populationsmedelvärde
  const [trueSigma] = useState<number>(10); // Sann populationsstandardavvikelse
  const [sampleSize, setSampleSize] = useState<number>(16); // n
  const [confidenceLevel, setConfidenceLevel] = useState<number>(0.95);
  const [numIntervals, setNumIntervals] = useState<number>(50);
  const [simSeed, setSimSeed] = useState<number>(1);

  // Generate intervals
  const { intervals, captureCount } = useMemo(() => {
    const list: IntervalItem[] = [];
    const alpha = 1 - confidenceLevel;
    const df = sampleSize - 1;
    const tCrit = tQuantile(alpha / 2, df);

    let hits = 0;

    for (let sim = 0; sim < numIntervals; sim++) {
      // Draw n samples from N(trueMu, trueSigma) with Box-Muller
      const sample: number[] = [];
      for (let i = 0; i < sampleSize; i++) {
        const u1 = Math.random();
        const u2 = Math.random();
        const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
        sample.push(trueMu + trueSigma * z);
      }

      const xBar = calcMean(sample);
      const s = calcStdDev(sample);
      const moe = tCrit * (s / Math.sqrt(sampleSize));
      const lower = xBar - moe;
      const upper = xBar + moe;
      const contains = lower <= trueMu && trueMu <= upper;

      if (contains) hits++;

      list.push({
        id: sim,
        xBar,
        lower,
        upper,
        containsMu: contains,
      });
    }

    return { intervals: list, captureCount: hits };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sampleSize, confidenceLevel, numIntervals, simSeed]);

  const captureRate = (captureCount / numIntervals) * 100;

  // SVG parameters
  const svgW = 600;
  const svgH = 260;
  const minX = trueMu - 12;
  const maxX = trueMu + 12;

  const getSvgX = (val: number) => {
    return 40 + ((val - minX) / (maxX - minX)) * (svgW - 80);
  };

  return (
    <div className="card" style={{ borderTop: '4px solid var(--accent)' }}>
      <div className="space-between" style={{ marginBottom: '1rem', flexWrap: 'wrap' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '1.2rem' }}>
            Interaktiv Laboration: Konfidensintervallens Verkliga Betydelse
          </h3>
          <p style={{ margin: '0.2rem 0 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Se hur konfidensgraden {(confidenceLevel * 100).toFixed(0)}% innebär att cirka{' '}
            {(confidenceLevel * 100).toFixed(0)} av 100 intervall täcker det sanna $\mu$.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.5rem' }}>
          <button
            type="button"
            className={`btn btn-sm ${confidenceLevel === 0.9 ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setConfidenceLevel(0.9)}
          >
            90% KI
          </button>
          <button
            type="button"
            className={`btn btn-sm ${confidenceLevel === 0.95 ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setConfidenceLevel(0.95)}
          >
            95% KI
          </button>
          <button
            type="button"
            className={`btn btn-sm ${confidenceLevel === 0.99 ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setConfidenceLevel(0.99)}
          >
            99% KI
          </button>
        </div>
      </div>

      <div className="grid-3" style={{ marginBottom: '1.25rem' }}>
        <div className="control-group">
          <div className="control-label">
            <span>Stickprovsstorlek (n):</span>
            <strong>n = {sampleSize}</strong>
          </div>
          <input
            type="range"
            min="4"
            max="50"
            value={sampleSize}
            onChange={(e) => setSampleSize(parseInt(e.target.value))}
            className="slider-input"
          />
          <small className="muted-text">Större n ger smalare intervall</small>
        </div>

        <div className="control-group">
          <div className="control-label">
            <span>Antal intervall:</span>
            <strong>{numIntervals} st</strong>
          </div>
          <input
            type="range"
            min="25"
            max="100"
            step="25"
            value={numIntervals}
            onChange={(e) => setNumIntervals(parseInt(e.target.value))}
            className="slider-input"
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setSimSeed((s) => s + 1)}
          >
            <RefreshCw size={15} /> Dra {numIntervals} nya stickprov
          </button>
        </div>
      </div>

      {/* SVG Intervall display */}
      <div style={{ width: '100%', height: '280px', backgroundColor: 'var(--bg-recessed)', borderRadius: '10px', padding: '10px' }}>
        <svg width="100%" height="100%" viewBox={`0 0 ${svgW} ${svgH}`} preserveAspectRatio="none">
          {/* Sann my vertikal linje */}
          <line
            x1={getSvgX(trueMu)}
            y1={10}
            x2={getSvgX(trueMu)}
            y2={svgH - 25}
            stroke="var(--text-primary)"
            strokeWidth="2"
            strokeDasharray="4,4"
          />

          {/* Horisontella intervall */}
          {intervals.map((it, idx) => {
            const y = 15 + (idx / numIntervals) * (svgH - 45);
            const x1 = Math.max(10, getSvgX(it.lower));
            const x2 = Math.min(svgW - 10, getSvgX(it.upper));
            const dotX = getSvgX(it.xBar);
            const color = it.containsMu ? 'var(--sage)' : 'var(--rose)';

            return (
              <g key={it.id}>
                <line x1={x1} y1={y} x2={x2} y2={y} stroke={color} strokeWidth="1.8" />
                <circle cx={dotX} cy={y} r="2" fill={color} />
              </g>
            );
          })}

          {/* Bottenaxel */}
          <line x1="30" y1={svgH - 20} x2={svgW - 30} y2={svgH - 20} stroke="var(--svg-axis)" strokeWidth="1.5" />
          <text x={getSvgX(trueMu)} y={svgH - 6} textAnchor="middle" fontSize="11" fill="var(--text-primary)" fontWeight="bold">
            Sann μ = {trueMu}
          </text>
          <text x={getSvgX(minX + 2)} y={svgH - 6} fontSize="10" fill="var(--text-secondary)">
            {(minX + 2).toFixed(0)}
          </text>
          <text x={getSvgX(maxX - 2)} y={svgH - 6} textAnchor="end" fontSize="10" fill="var(--text-secondary)">
            {(maxX - 2).toFixed(0)}
          </text>
        </svg>
      </div>

      {/* Resultatbox */}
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
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Empirisk täckningsgrad:</span>
          <div
            style={{
              fontSize: '1.8rem',
              fontWeight: 800,
              color: captureRate >= confidenceLevel * 100 - 3 ? 'var(--sage)' : 'var(--rose)',
            }}
          >
            {captureCount} av {numIntervals} ({captureRate.toFixed(1)}%)
          </div>
          <small className="muted-text">
            {intervals.filter((i) => !i.containsMu).length} intervall missade det sanna $\mu$
          </small>
        </div>

        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Färgkodning:</span>
          <div style={{ fontSize: '0.92rem', marginTop: '0.2rem' }}>
            <span style={{ color: 'var(--sage)', fontWeight: 600 }}>Grön:</span> Täcker $\mu$ &nbsp;|&nbsp;{' '}
            <span style={{ color: 'var(--rose)', fontWeight: 600 }}>Röd:</span> Missar $\mu$
          </div>
          <small className="muted-text">Teoretisk nivå: {(confidenceLevel * 100).toFixed(0)}%</small>
        </div>
      </div>

      <div className="formula-box" style={{ marginTop: '1rem' }}>
        <KatexBlock
          latex={`I_\\mu = \\bar{x} \\pm t_{\\alpha/2}(${sampleSize - 1}) \\frac{s}{\\sqrt{${sampleSize}}}`}
          displayMode
        />
      </div>
    </div>
  );
}
