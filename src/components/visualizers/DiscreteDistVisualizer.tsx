import { useState } from 'react';
import { binomCdf, binomPmf, hyperPmf, poissCdf, poissPmf } from '../../math/statsCore.ts';
import { KatexBlock } from '../common/KatexBlock.tsx';

type DistType = 'binom' | 'poisson' | 'hyper';

export function DiscreteDistVisualizer() {
  const [distType, setDistType] = useState<DistType>('binom');

  // Binomial params
  const [nBin, setNBin] = useState<number>(15);
  const [pBin, setPBin] = useState<number>(0.3);
  const [showPoissonApprox, setShowPoissonApprox] = useState<boolean>(false);

  // Poisson params
  const [lambdaPo, setLambdaPo] = useState<number>(5);

  // Hypergeometric params
  const [NHyper, setNHyper] = useState<number>(50);
  const [nHyper, setNHyperUrval] = useState<number>(10);
  const [pHyper, setPHyper] = useState<number>(0.2);

  // Calculate parameters & probabilities
  let maxK = 20;
  let mean = 0;
  let variance = 0;
  const pmfData: Array<{ k: number; p: number; pApprox?: number }> = [];

  if (distType === 'binom') {
    maxK = Math.min(nBin, 35);
    mean = nBin * pBin;
    variance = nBin * pBin * (1 - pBin);
    const approxLambda = nBin * pBin;

    for (let k = 0; k <= maxK; k++) {
      const p = binomPmf(k, nBin, pBin);
      const pApprox = showPoissonApprox ? poissPmf(k, approxLambda) : undefined;
      pmfData.push({ k, p, pApprox });
    }
  } else if (distType === 'poisson') {
    maxK = Math.max(15, Math.ceil(lambdaPo + 4 * Math.sqrt(lambdaPo)));
    mean = lambdaPo;
    variance = lambdaPo;

    for (let k = 0; k <= maxK; k++) {
      const p = poissPmf(k, lambdaPo);
      pmfData.push({ k, p });
    }
  } else {
    maxK = Math.min(nHyper, 25);
    mean = nHyper * pHyper;
    variance =
      nHyper * pHyper * (1 - pHyper) * ((NHyper - nHyper) / (NHyper - 1));

    for (let k = 0; k <= maxK; k++) {
      const p = hyperPmf(k, NHyper, nHyper, pHyper);
      pmfData.push({ k, p });
    }
  }

  const maxP = Math.max(...pmfData.map((d) => d.p), 0.1);

  // Selected k for inspection
  const [selectedK, setSelectedK] = useState<number>(Math.round(mean));
  const currentK = Math.min(selectedK, maxK);

  const probAtK =
    distType === 'binom'
      ? binomPmf(currentK, nBin, pBin)
      : distType === 'poisson'
        ? poissPmf(currentK, lambdaPo)
        : hyperPmf(currentK, NHyper, nHyper, pHyper);

  const cdfAtK =
    distType === 'binom'
      ? binomCdf(currentK, nBin, pBin)
      : distType === 'poisson'
        ? poissCdf(currentK, lambdaPo)
        : pmfData.filter((d) => d.k <= currentK).reduce((acc, d) => acc + d.p, 0);

  return (
    <div className="card" style={{ borderTop: '4px solid var(--accent)' }}>
      <div className="space-between" style={{ marginBottom: '1rem', flexWrap: 'wrap' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '1.2rem' }}>
            Interaktiv Laboration: Diskreta Fördelningar
          </h3>
          <p style={{ margin: '0.2rem 0 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Utforska sannolikhetsfunktioner $P(X=k)$, väntevärden och approximationer.
          </p>
        </div>

        {/* Fördelningsväljare */}
        <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.5rem' }}>
          <button
            type="button"
            className={`btn btn-sm ${distType === 'binom' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => {
              setDistType('binom');
              setSelectedK(Math.round(nBin * pBin));
            }}
          >
            Binomial
          </button>
          <button
            type="button"
            className={`btn btn-sm ${distType === 'poisson' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => {
              setDistType('poisson');
              setSelectedK(Math.round(lambdaPo));
            }}
          >
            Poisson
          </button>
          <button
            type="button"
            className={`btn btn-sm ${distType === 'hyper' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => {
              setDistType('hyper');
              setSelectedK(Math.round(nHyper * pHyper));
            }}
          >
            Hypergeometrisk
          </button>
        </div>
      </div>

      {/* Kontroller per fördelning */}
      <div className="grid-3" style={{ marginBottom: '1.25rem' }}>
        {distType === 'binom' && (
          <>
            <div className="control-group">
              <div className="control-label">
                <span>Antal försök (n):</span>
                <strong>{nBin}</strong>
              </div>
              <input
                type="range"
                min="1"
                max="40"
                value={nBin}
                onChange={(e) => setNBin(parseInt(e.target.value))}
                className="slider-input"
              />
            </div>
            <div className="control-group">
              <div className="control-label">
                <span>Sannolikhet (p):</span>
                <strong>{pBin.toFixed(2)}</strong>
              </div>
              <input
                type="range"
                min="0.01"
                max="0.99"
                step="0.01"
                value={pBin}
                onChange={(e) => setPBin(parseFloat(e.target.value))}
                className="slider-input"
              />
            </div>
            <div className="control-group" style={{ justifyContent: 'center' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.9rem' }}>
                <input
                  type="checkbox"
                  checked={showPoissonApprox}
                  onChange={(e) => setShowPoissonApprox(e.target.checked)}
                />
                Visa Poisson-approx ($\lambda = { (nBin * pBin).toFixed(2) }$)
              </label>
              <small className="muted-text">Gäller bäst om $n \ge 10$ och $p \le 0.10$</small>
            </div>
          </>
        )}

        {distType === 'poisson' && (
          <div className="control-group" style={{ gridColumn: 'span 2' }}>
            <div className="control-label">
              <span>Intensitet / Väntevärde (λ):</span>
              <strong>{lambdaPo}</strong>
            </div>
            <input
              type="range"
              min="0.5"
              max="20"
              step="0.5"
              value={lambdaPo}
              onChange={(e) => setLambdaPo(parseFloat(e.target.value))}
              className="slider-input"
            />
          </div>
        )}

        {distType === 'hyper' && (
          <>
            <div className="control-group">
              <div className="control-label">
                <span>Population (N):</span>
                <strong>{NHyper}</strong>
              </div>
              <input
                type="range"
                min="20"
                max="100"
                value={NHyper}
                onChange={(e) => setNHyper(parseInt(e.target.value))}
                className="slider-input"
              />
            </div>
            <div className="control-group">
              <div className="control-label">
                <span>Urval (n):</span>
                <strong>{nHyper}</strong>
              </div>
              <input
                type="range"
                min="1"
                max={Math.min(NHyper - 1, 30)}
                value={nHyper}
                onChange={(e) => setNHyperUrval(parseInt(e.target.value))}
                className="slider-input"
              />
            </div>
            <div className="control-group">
              <div className="control-label">
                <span>Andel gynnsamma (p):</span>
                <strong>{pHyper.toFixed(2)}</strong>
              </div>
              <input
                type="range"
                min="0.05"
                max="0.95"
                step="0.05"
                value={pHyper}
                onChange={(e) => setPHyper(parseFloat(e.target.value))}
                className="slider-input"
              />
            </div>
          </>
        )}
      </div>

      {/* SVG Stolpdiagram */}
      <div style={{ width: '100%', height: '240px', backgroundColor: 'var(--bg-recessed)', borderRadius: '10px', padding: '10px' }}>
        <svg width="100%" height="100%" viewBox="0 0 600 220" preserveAspectRatio="none">
          {/* Grid lines */}
          <line x1="40" y1="20" x2="580" y2="20" stroke="var(--svg-grid)" strokeDasharray="3,3" />
          <line x1="40" y1="100" x2="580" y2="100" stroke="var(--svg-grid)" strokeDasharray="3,3" />
          <line x1="40" y1="180" x2="580" y2="180" stroke="var(--svg-axis)" strokeWidth="1.5" />

          {/* Stolpar */}
          {pmfData.map((d) => {
            const barWidth = Math.max(6, Math.min(24, 500 / pmfData.length - 4));
            const x = 50 + (d.k / maxK) * 510;
            const h = (d.p / (maxP * 1.15)) * 160;
            const y = 180 - h;
            const isSelected = d.k === currentK;

            return (
              <g key={d.k} onClick={() => setSelectedK(d.k)} style={{ cursor: 'pointer' }}>
                <rect
                  x={x - barWidth / 2}
                  y={y}
                  width={barWidth}
                  height={Math.max(1, h)}
                  fill={isSelected ? 'var(--accent)' : 'var(--svg-blue)'}
                  rx="3"
                  opacity={isSelected ? 1 : 0.8}
                />
                {d.pApprox !== undefined && (
                  <circle
                    cx={x}
                    cy={180 - (d.pApprox / (maxP * 1.15)) * 160}
                    r="3.5"
                    fill="var(--rose)"
                  />
                )}
                {/* k-etikett */}
                {(pmfData.length <= 20 || d.k % 2 === 0) && (
                  <text
                    x={x}
                    y={196}
                    textAnchor="middle"
                    fontSize="11"
                    fill={isSelected ? 'var(--accent)' : 'var(--text-secondary)'}
                    fontWeight={isSelected ? 'bold' : 'normal'}
                  >
                    {d.k}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Info panel */}
      <div className="space-between" style={{ marginTop: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Väntevärde E[X]:</span>
            <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{mean.toFixed(2)}</div>
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Varians V(X):</span>
            <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{variance.toFixed(2)}</div>
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Standardavvikelse D(X):</span>
            <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{Math.sqrt(variance).toFixed(2)}</div>
          </div>
        </div>

        <div style={{ backgroundColor: 'var(--bg-recessed)', padding: '0.5rem 1rem', borderRadius: '8px' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            För valt utfall k = {currentK}:
          </span>
          <div style={{ fontWeight: 600, color: 'var(--accent)' }}>
            P(X = {currentK}) = {probAtK.toFixed(4)} &nbsp;|&nbsp; P(X ≤ {currentK}) = {cdfAtK.toFixed(4)}
          </div>
        </div>
      </div>

      <div className="formula-box" style={{ marginTop: '1rem' }}>
        {distType === 'binom' && (
          <KatexBlock
            latex={`X \\sim \\text{Bin}(${nBin}, ${pBin.toFixed(2)}): \\quad P(X = ${currentK}) = \\binom{${nBin}}{${currentK}} (${pBin.toFixed(2)})^{${currentK}} (1 - ${pBin.toFixed(2)})^{${nBin - currentK}} = ${probAtK.toFixed(4)}`}
            displayMode
          />
        )}
        {distType === 'poisson' && (
          <KatexBlock
            latex={`X \\sim \\text{Po}(${lambdaPo}): \\quad P(X = ${currentK}) = \\frac{${lambdaPo}^{${currentK}}}{${currentK}!} e^{-${lambdaPo}} = ${probAtK.toFixed(4)}`}
            displayMode
          />
        )}
        {distType === 'hyper' && (
          <KatexBlock
            latex={`X \\sim \\text{Hyp}(${NHyper}, ${nHyper}, ${pHyper.toFixed(2)}): \\quad P(X = ${currentK}) = \\frac{\\binom{${Math.round(NHyper * pHyper)}}{${currentK}}\\binom{${NHyper - Math.round(NHyper * pHyper)}}{${nHyper - currentK}}}{\\binom{${NHyper}}{${nHyper}}} = ${probAtK.toFixed(4)}`}
            displayMode
          />
        )}
      </div>
    </div>
  );
}
