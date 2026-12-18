import { useState } from 'react';
import { Calculator, Search, X } from 'lucide-react';
import { FORMULA_CATALOG } from '../../data/formulaData.ts';
import {
  binomCdf,
  binomPmf,
  chi2Quantile,
  expCdf,
  expSurvival,
  lambdaQuantile,
  poissCdf,
  poissPmf,
  stdNormCdf,
  tQuantile,
} from '../../math/statsCore.ts';
import { KatexBlock } from './KatexBlock.tsx';
import { MathText } from './MathText.tsx';

interface FormulaSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabKey = 'formulas' | 'zTable' | 'tTable' | 'chi2Table' | 'binomTable' | 'poissTable' | 'expTable';

export function FormulaSheetModal({ isOpen, onClose }: FormulaSheetModalProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('formulas');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Alla');

  // Quick lookup calculator inputs
  const [lookupZ, setLookupZ] = useState<string>('1.96');
  const [lookupAlpha, setLookupAlpha] = useState<string>('0.025');
  const [lookupDf, setLookupDf] = useState<string>('9');
  const [lookupN, setLookupN] = useState<string>('10');
  const [lookupP, setLookupP] = useState<string>('0.2');
  const [lookupK, setLookupK] = useState<string>('2');
  const [lookupLambda, setLookupLambda] = useState<string>('2.5');
  const [lookupX, setLookupX] = useState<string>('1.5');

  // Binomial & Poisson table mode
  const [binomN, setBinomN] = useState<number>(10);
  const [binomMode, setBinomMode] = useState<'cdf' | 'pmf'>('cdf');
  const [poissMode, setPoissMode] = useState<'cdf' | 'pmf'>('cdf');

  if (!isOpen) return null;

  const categories = ['Alla', ...new Set(FORMULA_CATALOG.map((f) => f.category))];

  const filteredFormulas = FORMULA_CATALOG.filter((f) => {
    const matchCat = selectedCategory === 'Alla' || f.category === selectedCategory;
    const matchSearch =
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.explanation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.latex.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  // --- Normal Z-table definitions ---
  const zRows = [
    0.0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9,
    1.0, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9,
    2.0, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9,
    3.0, 3.1, 3.2, 3.3, 3.4,
  ];
  const zCols = [0.00, 0.01, 0.02, 0.03, 0.04, 0.05, 0.06, 0.07, 0.08, 0.09];
  const lambdaAlphas = [0.10, 0.05, 0.025, 0.01, 0.005, 0.001, 0.0005];

  // --- Student t-table definitions ---
  const tDfs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20, 22, 24, 26, 28, 30, 40, 60, 120];
  const tAlphas = [0.10, 0.05, 0.025, 0.01, 0.005, 0.001];

  // --- Chi2-table definitions ---
  const chiDfs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20, 25, 30, 40, 50, 60];
  const chiAlphas = [0.99, 0.975, 0.95, 0.90, 0.10, 0.05, 0.025, 0.01, 0.005, 0.001];

  // --- Binomial table definitions ---
  const binomPs = [0.05, 0.10, 0.15, 0.20, 0.25, 0.30, 0.35, 0.40, 0.45, 0.50];
  const availableNs = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20];

  // --- Poisson table definitions ---
  const poissLambdas = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1.0, 1.5, 2.0, 2.5, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0, 9.0, 10.0];
  const poissKMax = 16;

  // --- Exponential table definitions ---
  const expUs = [0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.2, 1.5, 1.8, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0];
  const expProbLevels = [0.50, 0.80, 0.90, 0.95, 0.975, 0.99, 0.995];

  // Quick lookup answers
  const zParsed = parseFloat(lookupZ.replace(',', '.'));
  const phiResult = !isNaN(zParsed) ? stdNormCdf(zParsed) : null;

  const alphaParsed = parseFloat(lookupAlpha.replace(',', '.'));
  const dfParsed = parseInt(lookupDf);
  const tResult =
    !isNaN(alphaParsed) && !isNaN(dfParsed) && alphaParsed > 0 && alphaParsed < 1 && dfParsed > 0
      ? tQuantile(alphaParsed, dfParsed)
      : null;

  const nParsed = parseInt(lookupN);
  const pParsed = parseFloat(lookupP.replace(',', '.'));
  const kParsed = parseInt(lookupK);
  const binomCdfResult =
    !isNaN(nParsed) && !isNaN(pParsed) && !isNaN(kParsed) && pParsed >= 0 && pParsed <= 1 && nParsed >= 0
      ? binomCdf(kParsed, nParsed, pParsed)
      : null;
  const binomPmfResult =
    !isNaN(nParsed) && !isNaN(pParsed) && !isNaN(kParsed) && pParsed >= 0 && pParsed <= 1 && nParsed >= 0
      ? binomPmf(kParsed, nParsed, pParsed)
      : null;

  const lambdaParsed = parseFloat(lookupLambda.replace(',', '.'));
  const poissCdfResult =
    !isNaN(lambdaParsed) && !isNaN(kParsed) && lambdaParsed > 0 && kParsed >= 0
      ? poissCdf(kParsed, lambdaParsed)
      : null;

  const xParsed = parseFloat(lookupX.replace(',', '.'));
  const expCdfResult =
    !isNaN(lambdaParsed) && !isNaN(xParsed) && lambdaParsed > 0 && xParsed >= 0
      ? expCdf(xParsed, lambdaParsed)
      : null;
  const expSurvResult =
    !isNaN(lambdaParsed) && !isNaN(xParsed) && lambdaParsed > 0 && xParsed >= 0
      ? expSurvival(xParsed, lambdaParsed)
      : null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="space-between" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.85rem', marginBottom: '1.25rem' }}>
          <div>
            <span className="badge badge-teal" style={{ marginBottom: '0.25rem' }}>
              BTH MS1418 / MS1419 & Matematisk Statistik
            </span>
            <h2 style={{ margin: 0, fontSize: '1.45rem' }}>Formelsamling & Statistiska Tabeller</h2>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onClose}
            style={{ borderRadius: '50%', width: '36px', height: '36px', padding: 0 }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab Navigation */}
        <div style={{ display: 'flex', gap: '0.45rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'formulas' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('formulas')}
          >
            Formelsamling ({FORMULA_CATALOG.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'zTable' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('zTable')}
          >
            Normaltabell (Z / Φ)
          </button>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'tTable' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('tTable')}
          >
            Student t-tabell
          </button>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'chi2Table' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('chi2Table')}
          >
            χ²-tabell
          </button>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'binomTable' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('binomTable')}
          >
            Binomialtabell (Bin)
          </button>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'poissTable' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('poissTable')}
          >
            Poissontabell (Po)
          </button>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'expTable' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('expTable')}
          >
            Exponentialtabell (Exp)
          </button>
        </div>

        {/* Quick Calculator Strip */}
        <div
          style={{
            backgroundColor: 'var(--bg-recessed)',
            padding: '0.85rem 1.1rem',
            borderRadius: '10px',
            marginBottom: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Calculator size={18} color="var(--accent)" />
            <strong style={{ fontSize: '0.9rem' }}>Snabbslagning av tabellvärden:</strong>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            {activeTab === 'binomTable' ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.88rem', flexWrap: 'wrap' }}>
                <span>n =</span>
                <input
                  type="text"
                  value={lookupN}
                  onChange={(e) => setLookupN(e.target.value)}
                  style={{ width: '40px', padding: '0.2rem 0.4rem', borderRadius: '4px', border: '1px solid var(--border)' }}
                />
                <span>p =</span>
                <input
                  type="text"
                  value={lookupP}
                  onChange={(e) => setLookupP(e.target.value)}
                  style={{ width: '45px', padding: '0.2rem 0.4rem', borderRadius: '4px', border: '1px solid var(--border)' }}
                />
                <span>k =</span>
                <input
                  type="text"
                  value={lookupK}
                  onChange={(e) => setLookupK(e.target.value)}
                  style={{ width: '40px', padding: '0.2rem 0.4rem', borderRadius: '4px', border: '1px solid var(--border)' }}
                />
                <span>➔ <strong>P(X ≤ {lookupK}) = {binomCdfResult !== null ? binomCdfResult.toFixed(4) : '—'}</strong>, P(X = {lookupK}) = {binomPmfResult !== null ? binomPmfResult.toFixed(4) : '—'}</span>
              </div>
            ) : activeTab === 'poissTable' ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.88rem', flexWrap: 'wrap' }}>
                <span>λ =</span>
                <input
                  type="text"
                  value={lookupLambda}
                  onChange={(e) => setLookupLambda(e.target.value)}
                  style={{ width: '45px', padding: '0.2rem 0.4rem', borderRadius: '4px', border: '1px solid var(--border)' }}
                />
                <span>k =</span>
                <input
                  type="text"
                  value={lookupK}
                  onChange={(e) => setLookupK(e.target.value)}
                  style={{ width: '40px', padding: '0.2rem 0.4rem', borderRadius: '4px', border: '1px solid var(--border)' }}
                />
                <span>➔ <strong>P(X ≤ {lookupK}) = {poissCdfResult !== null ? poissCdfResult.toFixed(4) : '—'}</strong></span>
              </div>
            ) : activeTab === 'expTable' ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.88rem', flexWrap: 'wrap' }}>
                <span>λ =</span>
                <input
                  type="text"
                  value={lookupLambda}
                  onChange={(e) => setLookupLambda(e.target.value)}
                  style={{ width: '45px', padding: '0.2rem 0.4rem', borderRadius: '4px', border: '1px solid var(--border)' }}
                />
                <span>x =</span>
                <input
                  type="text"
                  value={lookupX}
                  onChange={(e) => setLookupX(e.target.value)}
                  style={{ width: '45px', padding: '0.2rem 0.4rem', borderRadius: '4px', border: '1px solid var(--border)' }}
                />
                <span>➔ <strong>F({lookupX}) = {expCdfResult !== null ? expCdfResult.toFixed(4) : '—'}</strong>, P(X &gt; {lookupX}) = {expSurvResult !== null ? expSurvResult.toFixed(4) : '—'}</span>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.88rem' }}>
                  <span>z =</span>
                  <input
                    type="text"
                    value={lookupZ}
                    onChange={(e) => setLookupZ(e.target.value)}
                    style={{ width: '55px', padding: '0.2rem 0.4rem', borderRadius: '4px', border: '1px solid var(--border)' }}
                  />
                  <span>➔ <strong>Φ({lookupZ}) = {phiResult !== null ? phiResult.toFixed(4) : '—'}</strong></span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.88rem' }}>
                  <span>α =</span>
                  <input
                    type="text"
                    value={lookupAlpha}
                    onChange={(e) => setLookupAlpha(e.target.value)}
                    style={{ width: '50px', padding: '0.2rem 0.4rem', borderRadius: '4px', border: '1px solid var(--border)' }}
                  />
                  <span>f =</span>
                  <input
                    type="text"
                    value={lookupDf}
                    onChange={(e) => setLookupDf(e.target.value)}
                    style={{ width: '40px', padding: '0.2rem 0.4rem', borderRadius: '4px', border: '1px solid var(--border)' }}
                  />
                  <span>➔ <strong>t_{lookupAlpha}({lookupDf}) = {tResult !== null ? tResult.toFixed(3) : '—'}</strong></span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Tab 1: Formelsamling */}
        {activeTab === 'formulas' && (
          <div>
            {/* Search and category filter */}
            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: '220px', position: 'relative' }}>
                <input
                  type="text"
                  placeholder="Sök formel, begrepp eller tecken (t.ex. Bayes, Poisson, varians)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.5rem 0.85rem 0.5rem 2.2rem',
                    borderRadius: '8px',
                    border: '1px solid var(--border-strong)',
                    backgroundColor: 'var(--bg-surface)',
                    fontSize: '0.92rem',
                  }}
                />
                <Search
                  size={16}
                  style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
                />
              </div>

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                style={{
                  padding: '0.5rem 0.85rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border-strong)',
                  backgroundColor: 'var(--bg-surface)',
                  fontSize: '0.9rem',
                }}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Formula Cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {filteredFormulas.map((f) => (
                <div key={f.id} className="card" style={{ padding: '1rem 1.25rem', margin: 0 }}>
                  <div className="space-between" style={{ marginBottom: '0.35rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <strong style={{ fontSize: '1.02rem' }}>{f.name}</strong>
                      {f.courseSpecific && (
                        <span className="badge badge-indigo">{f.courseSpecific}</span>
                      )}
                    </div>
                    <span className="badge badge-amber" style={{ fontSize: '0.72rem' }}>
                      {f.reference}
                    </span>
                  </div>

                  <div className="formula-box" style={{ margin: '0.45rem 0' }}>
                    <KatexBlock latex={f.latex} displayMode />
                  </div>

                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    <MathText text={f.explanation} />
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 2: Standardnormaltabell Z */}
        {activeTab === 'zTable' && (
          <div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
              <MathText text="Tabellen anger fördelningsfunktionen $\Phi(z) = P(Z \le z)$ för standardnormalfördelningen $Z \sim N(0, 1)$. För negativa $z$ används symmetrin $\Phi(-z) = 1 - \Phi(z)$." />
            </p>
            <div style={{ overflowX: 'auto', maxHeight: '380px' }}>
              <table className="stat-table">
                <thead>
                  <tr>
                    <th>z</th>
                    {zCols.map((c) => (
                      <th key={c}>{c.toFixed(2).slice(1)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {zRows.map((r) => (
                    <tr key={r}>
                      <th>{r.toFixed(1)}</th>
                      {zCols.map((c) => {
                        const val = r + c;
                        const p = stdNormCdf(val);
                        const isMatch = Math.abs(val - zParsed) < 0.005;
                        return (
                          <td key={c} className={isMatch ? 'highlight-cell' : ''}>
                            {p.toFixed(4)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Standardnormalens kvantiler lambda_alpha */}
            <div style={{ marginTop: '1.25rem', padding: '1rem', backgroundColor: 'var(--bg-recessed)', borderRadius: '8px' }}>
              <strong style={{ display: 'block', fontSize: '0.92rem', marginBottom: '0.4rem' }}>
                <MathText text="Kritiska värden och kvantiler $\lambda_\alpha$ för $Z \sim N(0, 1)$ där $P(Z > \lambda_\alpha) = \alpha$:" />
              </strong>
              <div style={{ overflowX: 'auto' }}>
                <table className="stat-table" style={{ margin: 0 }}>
                  <thead>
                    <tr>
                      <th>α</th>
                      {lambdaAlphas.map((a) => (
                        <th key={a}>α = {a}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th>λα</th>
                      {lambdaAlphas.map((a) => (
                        <td key={a} style={{ fontWeight: 700 }}>
                          {lambdaQuantile(a).toFixed(3)}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <th>Motsvarande konfidensgrad (1 - 2α)</th>
                      <td>80% (α=0.10)</td>
                      <td>90% (α=0.05)</td>
                      <td className="highlight-cell">95% (α=0.025)</td>
                      <td>98% (α=0.01)</td>
                      <td className="highlight-cell">99% (α=0.005)</td>
                      <td>99.8% (α=0.001)</td>
                      <td>99.9% (α=0.0005)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: t-tabell */}
        {activeTab === 'tTable' && (
          <div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
              <MathText text="Tabellen anger kvantiler $t_\alpha(f)$ för Student's $t$-fördelning med $f$ frihetsgrader, där $P(T > t_\alpha) = \alpha$. För $f > 120$ övergår $t$-fördelningen i standardnormalfördelningen $N(0, 1)$." />
            </p>
            <div style={{ overflowX: 'auto', maxHeight: '420px' }}>
              <table className="stat-table">
                <thead>
                  <tr>
                    <th>Frihetsgrader (f)</th>
                    {tAlphas.map((a) => (
                      <th key={a}>α = {a}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tDfs.map((f) => (
                    <tr key={f}>
                      <th>f = {f}</th>
                      {tAlphas.map((a) => {
                        const val = tQuantile(a, f);
                        const isMatch = f === dfParsed && Math.abs(a - alphaParsed) < 0.001;
                        return (
                          <td key={a} className={isMatch ? 'highlight-cell' : ''}>
                            {val.toFixed(3)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                  <tr>
                    <th>f = ∞ (Normal Z)</th>
                    {tAlphas.map((a) => (
                      <td key={a} style={{ fontWeight: 700 }}>
                        {lambdaQuantile(a).toFixed(3)}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: chi2-tabell */}
        {activeTab === 'chi2Table' && (
          <div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
              <MathText text="Tabellen anger kvantiler $\chi^2_\alpha(f)$ för $\chi^2$-fördelningen med $f$ frihetsgrader, där $P(X > \chi^2_\alpha) = \alpha$." />
            </p>
            <div style={{ overflowX: 'auto', maxHeight: '420px' }}>
              <table className="stat-table">
                <thead>
                  <tr>
                    <th>f</th>
                    {chiAlphas.map((a) => (
                      <th key={a}>α = {a}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {chiDfs.map((f) => (
                    <tr key={f}>
                      <th>f = {f}</th>
                      {chiAlphas.map((a) => {
                        const val = chi2Quantile(a, f);
                        return <td key={a}>{val.toFixed(2)}</td>;
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 5: Binomialtabell (Bin) */}
        {activeTab === 'binomTable' && (
          <div>
            <div className="space-between" style={{ marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
                <MathText text="Tabell över binomialfördelningen $X \sim \text{Bin}(n, p)$. Välj stickprovsstorlek $n$ och läs av sannolikheterna." />
              </p>

              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>n =</span>
                <select
                  value={binomN}
                  onChange={(e) => setBinomN(parseInt(e.target.value))}
                  style={{
                    padding: '0.3rem 0.6rem',
                    borderRadius: '6px',
                    border: '1px solid var(--border-strong)',
                    backgroundColor: 'var(--bg-surface)',
                    fontSize: '0.88rem',
                  }}
                >
                  {availableNs.map((num) => (
                    <option key={num} value={num}>
                      n = {num}
                    </option>
                  ))}
                </select>

                <div style={{ display: 'inline-flex', borderRadius: '6px', border: '1px solid var(--border)', overflow: 'hidden' }}>
                  <button
                    type="button"
                    className={`btn btn-sm ${binomMode === 'cdf' ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ borderRadius: 0, padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}
                    onClick={() => setBinomMode('cdf')}
                  >
                    P(X ≤ k)
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${binomMode === 'pmf' ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ borderRadius: 0, padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}
                    onClick={() => setBinomMode('pmf')}
                  >
                    P(X = k)
                  </button>
                </div>
              </div>
            </div>

            <div style={{ overflowX: 'auto', maxHeight: '400px' }}>
              <table className="stat-table">
                <thead>
                  <tr>
                    <th>k \ p</th>
                    {binomPs.map((p) => (
                      <th key={p}>{p.toFixed(2)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: binomN + 1 }, (_, k) => (
                    <tr key={k}>
                      <th>k = {k}</th>
                      {binomPs.map((p) => {
                        const val = binomMode === 'cdf' ? binomCdf(k, binomN, p) : binomPmf(k, binomN, p);
                        const isMatch =
                          nParsed === binomN &&
                          kParsed === k &&
                          Math.abs(pParsed - p) < 0.01;
                        return (
                          <td key={p} className={isMatch ? 'highlight-cell' : ''}>
                            {val.toFixed(4)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ marginTop: '0.75rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              <MathText text="*Tips för $p > 0.5$: Använd komplementvariabeln $Y = n - X \sim \text{Bin}(n, 1 - p)$, vilket innebär att $P(X \le k) = P(Y \ge n - k) = 1 - P(Y \le n - k - 1)$." />
            </div>
          </div>
        )}

        {/* Tab 6: Poissontabell (Po) */}
        {activeTab === 'poissTable' && (
          <div>
            <div className="space-between" style={{ marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
                <MathText text="Tabell över Poissonfördelningen $X \sim \text{Po}(\lambda)$, där $E[X] = \lambda$ och $V(X) = \lambda$." />
              </p>

              <div style={{ display: 'inline-flex', borderRadius: '6px', border: '1px solid var(--border)', overflow: 'hidden' }}>
                <button
                  type="button"
                  className={`btn btn-sm ${poissMode === 'cdf' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ borderRadius: 0, padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}
                  onClick={() => setPoissMode('cdf')}
                >
                  P(X ≤ k)
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${poissMode === 'pmf' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ borderRadius: 0, padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}
                  onClick={() => setPoissMode('pmf')}
                >
                  P(X = k)
                </button>
              </div>
            </div>

            <div style={{ overflowX: 'auto', maxHeight: '400px' }}>
              <table className="stat-table">
                <thead>
                  <tr>
                    <th>k \ λ</th>
                    {poissLambdas.map((l) => (
                      <th key={l}>{l.toFixed(1)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: poissKMax + 1 }, (_, k) => (
                    <tr key={k}>
                      <th>k = {k}</th>
                      {poissLambdas.map((l) => {
                        const val = poissMode === 'cdf' ? poissCdf(k, l) : poissPmf(k, l);
                        const isMatch =
                          kParsed === k &&
                          Math.abs(lambdaParsed - l) < 0.05;
                        return (
                          <td key={l} className={isMatch ? 'highlight-cell' : ''}>
                            {val.toFixed(4)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 7: Exponentialtabell (Exp) */}
        {activeTab === 'expTable' && (
          <div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
              <MathText text="Tabell över exponentialfördelningen $X \sim \text{Exp}(\lambda)$ med fördelningsfunktion $F(x) = 1 - e^{-\lambda x}$ och överlevnadsfunktion $P(X > x) = e^{-\lambda x}$ för dimensionslös tid $u = \lambda x$." />
            </p>

            <div className="grid-2" style={{ marginBottom: '1rem' }}>
              {/* Sannolikhetstabell e^-u */}
              <div>
                <strong style={{ fontSize: '0.92rem', display: 'block', marginBottom: '0.35rem' }}>
                  <MathText text="Funktionsvärden för $u = \lambda x$:" />
                </strong>
                <div style={{ overflowX: 'auto', maxHeight: '360px' }}>
                  <table className="stat-table" style={{ margin: 0 }}>
                    <thead>
                      <tr>
                        <th>u = λx</th>
                        <th>e⁻ᵘ = P(X &gt; x)</th>
                        <th>1 - e⁻ᵘ = F(x)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {expUs.map((u) => {
                        const surv = Math.exp(-u);
                        const cdfVal = 1 - surv;
                        return (
                          <tr key={u}>
                            <th>{u.toFixed(2)}</th>
                            <td>{surv.toFixed(4)}</td>
                            <td>{cdfVal.toFixed(4)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Kvantiler för Exp */}
              <div>
                <strong style={{ fontSize: '0.92rem', display: 'block', marginBottom: '0.35rem' }}>
                  <MathText text="Kvantiltabell för Exponentialfördelning:" />
                </strong>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '0 0 0.5rem 0' }}>
                  <MathText text="Kvantilen $x_p$ där $P(X \le x_p) = p$ ges av $x_p = -\frac{\ln(1 - p)}{\lambda} = \frac{u_p}{\lambda}$." />
                </p>
                <div style={{ overflowX: 'auto' }}>
                  <table className="stat-table" style={{ margin: 0 }}>
                    <thead>
                      <tr>
                        <th>Sannolikhet p</th>
                        <th>up = -ln(1 - p)</th>
                        <th>Tolkning</th>
                      </tr>
                    </thead>
                    <tbody>
                      {expProbLevels.map((p) => {
                        const up = -Math.log(1 - p);
                        return (
                          <tr key={p}>
                            <th>{(p * 100).toFixed(1)}%</th>
                            <td style={{ fontWeight: 700 }}>{up.toFixed(4)}</td>
                            <td>
                              {p === 0.5 ? 'Median x_0.50 = (ln 2)/λ ≈ 0.6931/λ' : `xp = ${up.toFixed(3)} / λ`}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Snabbräkning för Exp */}
                <div style={{ marginTop: '1rem', padding: '0.85rem', backgroundColor: 'var(--bg-recessed)', borderRadius: '8px' }}>
                  <strong style={{ fontSize: '0.88rem', display: 'block', marginBottom: '0.4rem' }}>
                    Snabbräkning för godtycklig Exp(λ):
                  </strong>
                  <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center', flexWrap: 'wrap', fontSize: '0.85rem' }}>
                    <span>λ =</span>
                    <input
                      type="text"
                      value={lookupLambda}
                      onChange={(e) => setLookupLambda(e.target.value)}
                      style={{ width: '50px', padding: '0.2rem 0.4rem', borderRadius: '4px', border: '1px solid var(--border)' }}
                    />
                    <span>x =</span>
                    <input
                      type="text"
                      value={lookupX}
                      onChange={(e) => setLookupX(e.target.value)}
                      style={{ width: '50px', padding: '0.2rem 0.4rem', borderRadius: '4px', border: '1px solid var(--border)' }}
                    />
                  </div>
                  {expCdfResult !== null && (
                    <div style={{ marginTop: '0.5rem', fontSize: '0.85rem' }}>
                      <div>F({lookupX}) = P(X ≤ {lookupX}) = <strong>{expCdfResult.toFixed(4)}</strong> ({((expCdfResult) * 100).toFixed(2)}%)</div>
                      <div>P(X &gt; {lookupX}) = <strong>{expSurvResult?.toFixed(4)}</strong> ({((expSurvResult || 0) * 100).toFixed(2)}%)</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
