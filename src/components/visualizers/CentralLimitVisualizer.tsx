import { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { normPdf } from '../../math/statsCore.ts';
import { KatexBlock } from '../common/KatexBlock.tsx';
import { MathText } from '../common/MathText.tsx';

type BaseDist = 'uniform' | 'exponential' | 'dice' | 'bimodal';

export function CentralLimitVisualizer() {
  const [baseDist, setBaseDist] = useState<BaseDist>('exponential');
  const [sampleSize, setSampleSize] = useState<number>(30); // n
  const [numSimulations] = useState<number>(1000); // 1000 samples
  const [simSeed, setSimSeed] = useState<number>(1);

  // Theoretical parameters of base distribution
  const theoretical = useMemo(() => {
    switch (baseDist) {
      case 'uniform': // U(0, 10)
        return { mu: 5, sigma: Math.sqrt(100 / 12), name: 'Likformig U(0, 10)' };
      case 'exponential': // Exp(0.2) -> mean 5
        return { mu: 5, sigma: 5, name: 'Exponential Exp(0.2) [Kraftigt sned!]' };
      case 'dice': // Tärning 1-6
        return { mu: 3.5, sigma: Math.sqrt(35 / 12), name: 'Tärningskast (1–6)' };
      case 'bimodal': // Två toppar vid 2 och 8
        return { mu: 5, sigma: 3.16, name: 'Bimodal (två toppar)' };
    }
  }, [baseDist]);

  // Run simulation of 1000 sample means
  const { sampleMeans, empMean, empVariance } = useMemo(() => {
    const means: number[] = [];
    const drawOne = (): number => {
      if (baseDist === 'uniform') {
        return Math.random() * 10;
      }
      if (baseDist === 'exponential') {
        return -5 * Math.log(1 - Math.random());
      }
      if (baseDist === 'dice') {
        return Math.floor(Math.random() * 6) + 1;
      }
      // Bimodal
      return Math.random() < 0.5 ? 2 + (Math.random() - 0.5) * 1.5 : 8 + (Math.random() - 0.5) * 1.5;
    };

    let sum = 0;
    for (let sim = 0; sim < numSimulations; sim++) {
      let sampleSum = 0;
      for (let i = 0; i < sampleSize; i++) {
        sampleSum += drawOne();
      }
      const m = sampleSum / sampleSize;
      means.push(m);
      sum += m;
    }

    const meanOfMeans = sum / numSimulations;
    let varSum = 0;
    for (const m of means) {
      varSum += (m - meanOfMeans) * (m - meanOfMeans);
    }
    const varianceOfMeans = varSum / (numSimulations - 1);

    return {
      sampleMeans: means,
      empMean: meanOfMeans,
      empVariance: varianceOfMeans,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseDist, sampleSize, numSimulations, simSeed]);

  // Build histogram
  const numBins = 30;
  const theoreticalSe = theoretical.sigma / Math.sqrt(sampleSize);
  const plotMin = theoretical.mu - 3.8 * theoreticalSe;
  const plotMax = theoretical.mu + 3.8 * theoreticalSe;
  const binWidth = (plotMax - plotMin) / numBins;

  const bins = new Array(numBins).fill(0);
  for (const m of sampleMeans) {
    if (m >= plotMin && m <= plotMax) {
      const idx = Math.min(numBins - 1, Math.floor((m - plotMin) / binWidth));
      bins[idx]++;
    }
  }

  const maxBinCount = Math.max(...bins, 1);

  // SVG parameters
  const svgWidth = 620;
  const svgHeight = 220;

  // Theoretical Gaussian curve points
  const curvePoints: Array<{ x: number; y: number }> = [];
  const maxTheoPdf = normPdf(theoretical.mu, theoretical.mu, theoreticalSe);

  for (let i = 0; i <= 80; i++) {
    const val = plotMin + (i / 80) * (plotMax - plotMin);
    const pdf = normPdf(val, theoretical.mu, theoreticalSe);
    const x = 40 + (i / 80) * (svgWidth - 80);
    const y = svgHeight - 30 - (pdf / (maxTheoPdf * 1.15)) * (svgHeight - 60);
    curvePoints.push({ x, y });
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
            Interaktiv Laboration: Centrala Gränsvärdessatsen (CGS)
          </h3>
          <p style={{ margin: '0.2rem 0 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            <MathText text={`Se hur medelvärdet $\\bar{X}$ av ${sampleSize} observationer blir klockformat oavsett ursprungsfördelning!`} />
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.5rem' }}>
          <button
            type="button"
            className={`btn btn-sm ${baseDist === 'exponential' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setBaseDist('exponential')}
          >
            Exponential (Sned)
          </button>
          <button
            type="button"
            className={`btn btn-sm ${baseDist === 'uniform' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setBaseDist('uniform')}
          >
            Likformig
          </button>
          <button
            type="button"
            className={`btn btn-sm ${baseDist === 'dice' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setBaseDist('dice')}
          >
            Tärning
          </button>
          <button
            type="button"
            className={`btn btn-sm ${baseDist === 'bimodal' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setBaseDist('bimodal')}
          >
            Bimodal
          </button>
        </div>
      </div>

      <div className="grid-3" style={{ marginBottom: '1.25rem' }}>
        <div className="control-group" style={{ gridColumn: 'span 2' }}>
          <div className="control-label">
            <span>Stickprovsstorlek (n):</span>
            <strong>n = {sampleSize}</strong>
          </div>
          <input
            type="range"
            min="1"
            max="100"
            value={sampleSize}
            onChange={(e) => setSampleSize(parseInt(e.target.value))}
            className="slider-input"
          />
          <small className="muted-text">
            Vid n = 1 återspeglas ursprungsfördelningen. Prova n = 2, 5, 10, 30, 50!
          </small>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setSimSeed((s) => s + 1)}
          >
            <RefreshCw size={15} /> Dra 1000 nya stickprov
          </button>
        </div>
      </div>

      {/* Histogram SVG */}
      <div style={{ width: '100%', height: '230px', backgroundColor: 'var(--bg-recessed)', borderRadius: '10px', padding: '10px' }}>
        <svg width="100%" height="100%" viewBox={`0 0 ${svgWidth} ${svgHeight}`} preserveAspectRatio="none">
          {/* Axis */}
          <line x1="30" y1={svgHeight - 30} x2={svgWidth - 30} y2={svgHeight - 30} stroke="var(--svg-axis)" strokeWidth="1.5" />

          {/* Histogram bars */}
          {bins.map((count, i) => {
            const barW = (svgWidth - 80) / numBins;
            const x = 40 + i * barW;
            const h = (count / (maxBinCount * 1.15)) * (svgHeight - 60);
            const y = svgHeight - 30 - h;

            return (
              <rect
                key={i}
                x={x + 1}
                y={y}
                width={Math.max(1, barW - 2)}
                height={Math.max(1, h)}
                fill="var(--svg-blue)"
                opacity="0.75"
                rx="2"
              />
            );
          })}

          {/* Theoretical Gaussian curve overlay */}
          <path d={curvePath} fill="none" stroke="var(--rose)" strokeWidth="2.5" />

          {/* Tick marks */}
          <text x={40} y={svgHeight - 12} fontSize="10" fill="var(--text-secondary)">
            {plotMin.toFixed(2)}
          </text>
          <text x={svgWidth / 2} y={svgHeight - 12} textAnchor="middle" fontSize="11" fill="var(--text-primary)" fontWeight="bold">
            μ = {theoretical.mu.toFixed(2)}
          </text>
          <text x={svgWidth - 40} y={svgHeight - 12} textAnchor="end" fontSize="10" fill="var(--text-secondary)">
            {plotMax.toFixed(2)}
          </text>
        </svg>
      </div>

      {/* Jämförelsepanel */}
      <div
        className="grid-2"
        style={{
          marginTop: '1rem',
          backgroundColor: 'var(--bg-recessed)',
          padding: '1rem',
          borderRadius: '8px',
        }}
      >
        <div>
          <strong style={{ fontSize: '0.9rem' }}>Teoretiska värden enligt CGS:</strong>
          <div style={{ fontSize: '0.88rem', marginTop: '0.25rem' }}>
            <MathText text={`Väntevärde $E[\\bar{X}] = \\mu = ${theoretical.mu.toFixed(2)}$`} /><br />
            <MathText text={`Standardavvikelse $D(\\bar{X}) = \\frac{\\sigma}{\\sqrt{n}} = \\frac{${theoretical.sigma.toFixed(2)}}{\\sqrt{${sampleSize}}} = ${theoreticalSe.toFixed(3)}$`} />
          </div>
        </div>

        <div>
          <strong style={{ fontSize: '0.9rem' }}>Empiriskt resultat (1 000 simuleringar):</strong>
          <div style={{ fontSize: '0.88rem', marginTop: '0.25rem' }}>
            Observerat medelvärde: <strong>{empMean.toFixed(3)}</strong><br />
            Observerad standardavvikelse: <strong>{Math.sqrt(empVariance).toFixed(3)}</strong>
          </div>
        </div>
      </div>

      <div className="formula-box" style={{ marginTop: '0.75rem' }}>
        <KatexBlock
          latex={`\\bar{X} = \\frac{1}{n}\\sum_{i=1}^{${sampleSize}} X_i \\xrightarrow{d} N\\left(${theoretical.mu.toFixed(2)}, \\; \\frac{${theoretical.sigma.toFixed(2)}}{\\sqrt{${sampleSize}}} = ${theoreticalSe.toFixed(3)}\\right)`}
          displayMode
        />
      </div>
    </div>
  );
}
