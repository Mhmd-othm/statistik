/**
 * Matematisk Statistik Core Math Library
 * Rock-solid statistical computation, distributions, and estimators
 * for MS1418 / MS1419 at BTH
 */

// --- Grundläggande kombinatorik ---
export function factorial(n: number): number {
  if (n < 0) return NaN;
  if (n === 0 || n === 1) return 1;
  let res = 1;
  for (let i = 2; i <= n; i++) {
    res *= i;
  }
  return res;
}

export function permutations(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let res = 1;
  for (let i = 0; i < k; i++) {
    res *= n - i;
  }
  return res;
}

export function combinations(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  if (k === 0 || k === n) return 1;
  const c = Math.min(k, n - k);
  let res = 1;
  for (let i = 1; i <= c; i++) {
    res = (res * (n - i + 1)) / i;
  }
  return Math.round(res);
}

// --- Felfunktion & Normalfördelning ---
// Erf approximation (Abramowitz & Stegun 7.1.26, max error < 1.5e-7)
export function erf(x: number): number {
  if (x === 0) return 0;
  const sign = x < 0 ? -1 : 1;
  const absX = Math.abs(x);
  const p = 0.3275911;
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;

  const t = 1.0 / (1.0 + p * absX);
  const y = 1.0 - ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-absX * absX);
  return sign * y;
}

export function erfc(x: number): number {
  return 1.0 - erf(x);
}

// Standard normal täthetsfunktion phi(z)
export function stdNormPdf(z: number): number {
  return (1 / Math.sqrt(2 * Math.PI)) * Math.exp(-0.5 * z * z);
}

// Normal täthetsfunktion f(x)
export function normPdf(x: number, mu = 0, sigma = 1): number {
  if (sigma <= 0) return NaN;
  const z = (x - mu) / sigma;
  return stdNormPdf(z) / sigma;
}

// Standard normal fördelningsfunktion Phi(z)
export function stdNormCdf(z: number): number {
  return 0.5 * (1 + erf(z / Math.SQRT2));
}

// Normal fördelningsfunktion F(x) = P(X <= x)
export function normCdf(x: number, mu = 0, sigma = 1): number {
  if (sigma <= 0) return NaN;
  return stdNormCdf((x - mu) / sigma);
}

// Invers standard normal (kvantil z_p eller lambda_alpha)
// Abramowitz & Stegun 26.2.23 (approximationsfel < 4.5e-4)
// Finjusteras med 1 Newton-Raphson steg för maskinprecision
export function stdNormInv(p: number): number {
  if (p <= 0) return -Infinity;
  if (p >= 1) return Infinity;
  if (p === 0.5) return 0;

  // För p > 0.5 är z positivt
  const isUpper = p > 0.5;
  const q = isUpper ? 1 - p : p;

  const t = Math.sqrt(-2.0 * Math.log(q));
  const c0 = 2.515517;
  const c1 = 0.802853;
  const c2 = 0.010328;
  const d1 = 1.432788;
  const d2 = 0.189269;
  const d3 = 0.001308;

  const num = c0 + c1 * t + c2 * t * t;
  const den = 1.0 + d1 * t + d2 * t * t + d3 * t * t * t;
  let x = t - num / den;

  // Newton-Raphson finjustering: x_{n+1} = x - (Phi(x) - (1-q)) / phi(x)
  const diff = stdNormCdf(x) - (1 - q);
  const pdf = stdNormPdf(x);
  if (pdf > 0) {
    x -= diff / pdf;
  }

  return isUpper ? x : -x;
}

// Normal kvantil x_p där P(X <= x_p) = p
export function normInv(p: number, mu = 0, sigma = 1): number {
  if (sigma <= 0) return NaN;
  return mu + sigma * stdNormInv(p);
}

// Kvantil lambda_alpha där P(Z > lambda_alpha) = alpha, dvs Phi(lambda_alpha) = 1 - alpha
export function lambdaQuantile(alpha: number): number {
  return stdNormInv(1 - alpha);
}

// --- Diskreta fördelningar ---

// Binomialfördelning: P(X = k)
export function binomPmf(k: number, n: number, p: number): number {
  if (k < 0 || k > n || !Number.isInteger(k)) return 0;
  if (p === 0) return k === 0 ? 1 : 0;
  if (p === 1) return k === n ? 1 : 0;
  return combinations(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
}

// Binomialfördelning: P(X <= k)
export function binomCdf(k: number, n: number, p: number): number {
  if (k < 0) return 0;
  if (k >= n) return 1;
  let sum = 0;
  const limit = Math.floor(k);
  for (let i = 0; i <= limit; i++) {
    sum += binomPmf(i, n, p);
  }
  return Math.min(1, Math.max(0, sum));
}

// Hypergeometrisk fördelning: P(X = k)
// N: total populationsstorlek, n: urvalsstorlek, p: andel gynnsamma i populationen (Np st)
export function hyperPmf(k: number, N: number, n: number, p: number): number {
  const Np = Math.round(N * p);
  const Nq = N - Np;
  if (k < 0 || k > n || k > Np || n - k > Nq) return 0;
  const num = combinations(Np, k) * combinations(Nq, n - k);
  const den = combinations(N, n);
  return num / den;
}

export function hyperCdf(k: number, N: number, n: number, p: number): number {
  if (k < 0) return 0;
  if (k >= n) return 1;
  let sum = 0;
  const limit = Math.floor(k);
  for (let i = 0; i <= limit; i++) {
    sum += hyperPmf(i, N, n, p);
  }
  return Math.min(1, Math.max(0, sum));
}

// Poissonfördelning: P(X = k)
export function poissPmf(k: number, lambda: number): number {
  if (k < 0 || lambda <= 0 || !Number.isInteger(k)) return 0;
  // För att undvika overflow med lambda^k / k! vid stora k:
  let logP = -lambda + k * Math.log(lambda);
  for (let i = 1; i <= k; i++) {
    logP -= Math.log(i);
  }
  return Math.exp(logP);
}

export function poissCdf(k: number, lambda: number): number {
  if (k < 0) return 0;
  let sum = 0;
  const limit = Math.floor(k);
  for (let i = 0; i <= limit; i++) {
    sum += poissPmf(i, lambda);
  }
  return Math.min(1, Math.max(0, sum));
}

// Exponentialfördelning: Exp(lambda), f(x) = lambda * exp(-lambda * x)
export function expPdf(x: number, lambda: number): number {
  if (x < 0 || lambda <= 0) return 0;
  return lambda * Math.exp(-lambda * x);
}

export function expCdf(x: number, lambda: number): number {
  if (x < 0 || lambda <= 0) return 0;
  return 1 - Math.exp(-lambda * x);
}

export function expSurvival(x: number, lambda: number): number {
  if (x < 0) return 1;
  if (lambda <= 0) return NaN;
  return Math.exp(-lambda * x);
}

export function expQuantile(p: number, lambda: number): number {
  if (p < 0 || p >= 1 || lambda <= 0) return NaN;
  return -Math.log(1 - p) / lambda;
}

// --- Student's t-fördelning ---
// Log Gammafunktion (Lanczos approximation)
export function logGamma(z: number): number {
  const p = [
    676.5203681218851,
    -1259.1392167224028,
    771.32342877765313,
    -176.61502916214059,
    12.507343278686905,
    -0.13857109526572012,
    9.9843695780195716e-6,
    1.5056327351493116e-7,
  ];
  if (z < 0.5) {
    return Math.log(Math.PI) - Math.log(Math.sin(Math.PI * z)) - logGamma(1 - z);
  }
  z -= 1;
  let x = 0.99999999999980993;
  for (let i = 0; i < p.length; i++) {
    x += p[i] / (z + i + 1);
  }
  const t = z + p.length - 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
}

export function gamma(z: number): number {
  return Math.exp(logGamma(z));
}

export function tPdf(t: number, df: number): number {
  if (df <= 0) return NaN;
  const logConst = logGamma((df + 1) / 2) - logGamma(df / 2) - 0.5 * Math.log(df * Math.PI);
  const logTerm = -((df + 1) / 2) * Math.log(1 + (t * t) / df);
  return Math.exp(logConst + logTerm);
}

// Incomplete Beta continued fraction
function betacf(a: number, b: number, x: number): number {
  const maxIt = 100;
  const eps = 3.0e-7;
  let m = 1;
  let qab = a + b;
  let qap = a + 1;
  let qam = a - 1;
  let c = 1;
  let d = 1 - (qab * x) / qap;
  if (Math.abs(d) < 1e-30) d = 1e-30;
  d = 1 / d;
  let h = d;

  for (; m <= maxIt; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < 1e-30) d = 1e-30;
    c = 1 + aa / c;
    if (Math.abs(c) < 1e-30) c = 1e-30;
    d = 1 / d;
    h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < 1e-30) d = 1e-30;
    c = 1 + aa / c;
    if (Math.abs(c) < 1e-30) c = 1e-30;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1.0) < eps) break;
  }
  return h;
}

export function regularizedIncompleteBeta(a: number, b: number, x: number): number {
  if (x < 0 || x > 1) return NaN;
  if (x === 0) return 0;
  if (x === 1) return 1;
  const bt = Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1.0 - x));
  if (x < (a + 1.0) / (a + b + 2.0)) {
    return (bt * betacf(a, b, x)) / a;
  } else {
    return 1.0 - (bt * betacf(b, a, 1.0 - x)) / b;
  }
}

export function tCdf(t: number, df: number): number {
  if (df <= 0) return NaN;
  const x = df / (df + t * t);
  const ibeta = regularizedIncompleteBeta(df / 2, 0.5, x);
  if (t > 0) {
    return 1 - 0.5 * ibeta;
  } else {
    return 0.5 * ibeta;
  }
}

// Invers t-fördelning (Kvantil t_alpha(df) där P(T > t_alpha) = alpha)
export function tQuantile(alpha: number, df: number): number {
  if (df <= 0 || alpha <= 0 || alpha >= 1) return NaN;
  if (df > 120) {
    // För mycket stora df närmar sig t normalfördelningen
    return lambdaQuantile(alpha);
  }
  // Hill's approximation / Newton-Raphson
  let guess = lambdaQuantile(alpha);
  // Justera guess med Cornish-Fisher expansion för t
  const g2 = (guess * guess + 1) / (4 * df);
  guess += guess * g2;

  // 3-4 Newton iterations för maskinprecision
  const targetP = 1 - alpha;
  for (let i = 0; i < 5; i++) {
    const diff = tCdf(guess, df) - targetP;
    const pdf = tPdf(guess, df);
    if (Math.abs(diff) < 1e-12 || pdf === 0) break;
    guess -= diff / pdf;
  }
  return guess;
}

// --- Chi-Square Distribution ---
export function chi2Pdf(x: number, df: number): number {
  if (x <= 0 || df <= 0) return 0;
  const k = df / 2;
  const logVal = (k - 1) * Math.log(x) - x / 2 - k * Math.log(2) - logGamma(k);
  return Math.exp(logVal);
}

// Lower incomplete gamma series / upper continued fraction
export function lowerIncompleteGamma(s: number, x: number): number {
  if (x <= 0) return 0;
  let sum = 1 / s;
  let term = 1 / s;
  for (let n = 1; n < 100; n++) {
    term *= x / (s + n);
    sum += term;
    if (term < sum * 1e-14) break;
  }
  return sum * Math.pow(x, s) * Math.exp(-x);
}

export function chi2Cdf(x: number, df: number): number {
  if (x <= 0 || df <= 0) return 0;
  const s = df / 2;
  const val = lowerIncompleteGamma(s, x / 2) / gamma(s);
  return Math.min(1, Math.max(0, val));
}

export function chi2Quantile(alpha: number, df: number): number {
  // P(X > chi2_alpha) = alpha, dvs F(x) = 1 - alpha
  if (df <= 0 || alpha <= 0 || alpha >= 1) return NaN;
  const z = lambdaQuantile(alpha);
  // Wilson-Hilferty approximation as initial guess
  let guess = df * Math.pow(1 - 2 / (9 * df) + z * Math.sqrt(2 / (9 * df)), 3);
  if (guess <= 0) guess = 0.1;

  const target = 1 - alpha;
  for (let i = 0; i < 6; i++) {
    const diff = chi2Cdf(guess, df) - target;
    const pdf = chi2Pdf(guess, df);
    if (Math.abs(diff) < 1e-10 || pdf === 0) break;
    guess -= diff / pdf;
    if (guess <= 0) guess = 0.01;
  }
  return guess;
}

// --- Stickprovsstatistik & Punktskattningar ---
export function calcMean(xs: number[]): number {
  if (xs.length === 0) return 0;
  const sum = xs.reduce((acc, v) => acc + v, 0);
  return sum / xs.length;
}

export function calcVariance(xs: number[], isSample = true): number {
  if (xs.length < 2) return 0;
  const m = calcMean(xs);
  const sumSq = xs.reduce((acc, v) => acc + (v - m) * (v - m), 0);
  return sumSq / (isSample ? xs.length - 1 : xs.length);
}

export function calcStdDev(xs: number[], isSample = true): number {
  return Math.sqrt(calcVariance(xs, isSample));
}

export function calcPooledVariance(s1: number, n1: number, s2: number, n2: number): number {
  const df = n1 + n2 - 2;
  if (df <= 0) return NaN;
  return ((n1 - 1) * s1 * s1 + (n2 - 1) * s2 * s2) / df;
}

// --- Konfidensintervall ---

export interface ConfidenceIntervalResult {
  estimate: number;
  marginOfError: number;
  lower: number;
  upper: number;
  confidenceLevel: number;
  criticalValue: number;
  formula: string;
}

// Konfidensintervall för my när sigma är känd
export function ciMeanKnownSigma(
  xBar: number,
  sigma: number,
  n: number,
  confidenceLevel = 0.95,
): ConfidenceIntervalResult {
  const alpha = 1 - confidenceLevel;
  const z = lambdaQuantile(alpha / 2);
  const se = sigma / Math.sqrt(n);
  const moe = z * se;
  return {
    estimate: xBar,
    marginOfError: moe,
    lower: xBar - moe,
    upper: xBar + moe,
    confidenceLevel,
    criticalValue: z,
    formula: `\\bar{x} \\pm \\lambda_{\\alpha/2} \\frac{\\sigma}{\\sqrt{n}}`,
  };
}

// Konfidensintervall för my när sigma är okänd (t-intervall)
export function ciMeanUnknownSigma(
  xBar: number,
  s: number,
  n: number,
  confidenceLevel = 0.95,
): ConfidenceIntervalResult {
  const alpha = 1 - confidenceLevel;
  const df = n - 1;
  const t = tQuantile(alpha / 2, df);
  const se = s / Math.sqrt(n);
  const moe = t * se;
  return {
    estimate: xBar,
    marginOfError: moe,
    lower: xBar - moe,
    upper: xBar + moe,
    confidenceLevel,
    criticalValue: t,
    formula: `\\bar{x} \\pm t_{\\alpha/2}(n-1) \\frac{s}{\\sqrt{n}}`,
  };
}

// Konfidensintervall för skillnad my1 - my2 med poolad okänd varians
export function ciDiffIndependent(
  xBar1: number,
  s1: number,
  n1: number,
  xBar2: number,
  s2: number,
  n2: number,
  confidenceLevel = 0.95,
): ConfidenceIntervalResult {
  const alpha = 1 - confidenceLevel;
  const df = n1 + n2 - 2;
  const t = tQuantile(alpha / 2, df);
  const sp2 = calcPooledVariance(s1, n1, s2, n2);
  const sp = Math.sqrt(sp2);
  const se = sp * Math.sqrt(1 / n1 + 1 / n2);
  const moe = t * se;
  const diff = xBar1 - xBar2;
  return {
    estimate: diff,
    marginOfError: moe,
    lower: diff - moe,
    upper: diff + moe,
    confidenceLevel,
    criticalValue: t,
    formula: `(\\bar{x}_1 - \\bar{x}_2) \\pm t_{\\alpha/2}(n_1+n_2-2) s_p \\sqrt{\\frac{1}{n_1} + \\frac{1}{n_2}}`,
  };
}

// Konfidensintervall för parade observationer
export function ciPaired(
  dBar: number,
  sd: number,
  n: number,
  confidenceLevel = 0.95,
): ConfidenceIntervalResult {
  const alpha = 1 - confidenceLevel;
  const df = n - 1;
  const t = tQuantile(alpha / 2, df);
  const se = sd / Math.sqrt(n);
  const moe = t * se;
  return {
    estimate: dBar,
    marginOfError: moe,
    lower: dBar - moe,
    upper: dBar + moe,
    confidenceLevel,
    criticalValue: t,
    formula: `\\bar{d} \\pm t_{\\alpha/2}(n-1) \\frac{s_d}{\\sqrt{n}}`,
  };
}

// Konfidensintervall för variansen sigma^2
export function ciVariance(
  s2: number,
  n: number,
  confidenceLevel = 0.95,
): { lower: number; upper: number; lowerS: number; upperS: number; chiLower: number; chiUpper: number } {
  const alpha = 1 - confidenceLevel;
  const df = n - 1;
  // BTH Tabeller: chi2_{1-alpha/2} och chi2_{alpha/2}
  // P(X > chiUpper) = alpha/2, P(X > chiLower) = 1 - alpha/2
  const chiUpper = chi2Quantile(alpha / 2, df);
  const chiLower = chi2Quantile(1 - alpha / 2, df);

  const lowerVar = ((n - 1) * s2) / chiUpper;
  const upperVar = ((n - 1) * s2) / chiLower;

  return {
    lower: lowerVar,
    upper: upperVar,
    lowerS: Math.sqrt(lowerVar),
    upperS: Math.sqrt(upperVar),
    chiLower,
    chiUpper,
  };
}

// Konfidensintervall för andel p (normalapproximation)
export function ciProportion(
  p_hat: number,
  n: number,
  confidenceLevel = 0.95,
): ConfidenceIntervalResult {
  const alpha = 1 - confidenceLevel;
  const z = lambdaQuantile(alpha / 2);
  const se = Math.sqrt((p_hat * (1 - p_hat)) / n);
  const moe = z * se;
  return {
    estimate: p_hat,
    marginOfError: moe,
    lower: Math.max(0, p_hat - moe),
    upper: Math.min(1, p_hat + moe),
    confidenceLevel,
    criticalValue: z,
    formula: `\\hat{p} \\pm \\lambda_{\\alpha/2} \\sqrt{\\frac{\\hat{p}(1-\\hat{p})}{n}}`,
  };
}

// --- Hypotesprövning ---

export interface HypothesisTestResult {
  testStatistic: number;
  pValue: number;
  criticalValue: number;
  rejectH0: boolean;
  decisionText: string;
  significanceLevel: number;
  alternative: 'two-sided' | 'less' | 'greater';
}

export function zTestMean(
  xBar: number,
  mu0: number,
  sigma: number,
  n: number,
  alpha = 0.05,
  alternative: 'two-sided' | 'less' | 'greater' = 'two-sided',
): HypothesisTestResult {
  const se = sigma / Math.sqrt(n);
  const z = (xBar - mu0) / se;

  let pValue = 0;
  let crit = 0;
  let reject = false;

  if (alternative === 'two-sided') {
    crit = lambdaQuantile(alpha / 2);
    pValue = 2 * (1 - stdNormCdf(Math.abs(z)));
    reject = Math.abs(z) > crit;
  } else if (alternative === 'greater') {
    crit = lambdaQuantile(alpha);
    pValue = 1 - stdNormCdf(z);
    reject = z > crit;
  } else {
    crit = -lambdaQuantile(alpha);
    pValue = stdNormCdf(z);
    reject = z < crit;
  }

  const decisionText = reject
    ? `H0 förkastas på signifikansnivån ${alpha * 100}% (p = ${pValue.toFixed(4)} < ${alpha}). Det finns statistiskt signifikant evidens för H1.`
    : `H0 kan inte förkastas på signifikansnivån ${alpha * 100}% (p = ${pValue.toFixed(4)} >= ${alpha}). Data är förenligt med H0.`;

  return {
    testStatistic: z,
    pValue,
    criticalValue: crit,
    rejectH0: reject,
    decisionText,
    significanceLevel: alpha,
    alternative,
  };
}

export function tTestMean(
  xBar: number,
  mu0: number,
  s: number,
  n: number,
  alpha = 0.05,
  alternative: 'two-sided' | 'less' | 'greater' = 'two-sided',
): HypothesisTestResult {
  const df = n - 1;
  const se = s / Math.sqrt(n);
  const t = (xBar - mu0) / se;

  let pValue = 0;
  let crit = 0;
  let reject = false;

  if (alternative === 'two-sided') {
    crit = tQuantile(alpha / 2, df);
    pValue = 2 * (1 - tCdf(Math.abs(t), df));
    reject = Math.abs(t) > crit;
  } else if (alternative === 'greater') {
    crit = tQuantile(alpha, df);
    pValue = 1 - tCdf(t, df);
    reject = t > crit;
  } else {
    crit = -tQuantile(alpha, df);
    pValue = tCdf(t, df);
    reject = t < crit;
  }

  const decisionText = reject
    ? `H0 förkastas på signifikansnivån ${alpha * 100}% (t = ${t.toFixed(3)}, kritisk gräns = ${Math.abs(crit).toFixed(3)}). Signifikant stöd för H1!`
    : `H0 kan inte förkastas på signifikansnivån ${alpha * 100}% (t = ${t.toFixed(3)}, kritisk gräns = ${Math.abs(crit).toFixed(3)}). Data är förenligt med H0.`;

  return {
    testStatistic: t,
    pValue,
    criticalValue: crit,
    rejectH0: reject,
    decisionText,
    significanceLevel: alpha,
    alternative,
  };
}

// --- Linjär Regression ---
export interface RegressionResult {
  b1: number; // lutning
  b0: number; // intercept
  r: number;  // korrelation
  r2: number; // determinationskoefficient
  s_e: number;// residualstandardavvikelse
  n: number;
}

export function calcLinearRegression(xs: number[], ys: number[]): RegressionResult {
  const n = xs.length;
  if (n !== ys.length || n < 3) {
    return { b1: 0, b0: 0, r: 0, r2: 0, s_e: 0, n };
  }
  const xBar = calcMean(xs);
  const yBar = calcMean(ys);

  let sxx = 0;
  let syy = 0;
  let sxy = 0;

  for (let i = 0; i < n; i++) {
    const dx = xs[i] - xBar;
    const dy = ys[i] - yBar;
    sxx += dx * dx;
    syy += dy * dy;
    sxy += dx * dy;
  }

  const b1 = sxy / sxx;
  const b0 = yBar - b1 * xBar;
  const r = sxy / Math.sqrt(sxx * syy);
  const r2 = r * r;

  // Residualsumma av kvadrater SS_E
  let sse = 0;
  for (let i = 0; i < n; i++) {
    const yHat = b0 + b1 * xs[i];
    const res = ys[i] - yHat;
    sse += res * res;
  }
  const se = Math.sqrt(sse / (n - 2));

  return { b1, b0, r, r2, s_e: se, n };
}
