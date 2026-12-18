import { describe, expect, it } from 'vitest';
import katex from 'katex';
import {
  generateQuestion,
  generateQuestionByTemplate,
  QUESTION_TEMPLATES,
} from '../exercises.ts';
import {
  binomCdf,
  binomPmf,
  chi2Quantile,
  combinations,
  lambdaQuantile,
  normCdf,
  normInv,
  permutations,
  poissCdf,
  poissPmf,
  stdNormCdf,
  tQuantile,
} from '../statsCore.ts';
import type { GeneratedQuestion, QuestionDifficulty, StudyGuideId } from '../types.ts';

const ALL_TOPICS: StudyGuideId[] = ['sg1', 'sg2', 'sg3', 'sg4', 'sg5', 'sg6', 'sg7', 'sg8'];
const ALL_DIFFICULTIES: QuestionDifficulty[] = ['Grund', 'Medel', 'Tenta'];

function extractLatexFromText(text: string): string[] {
  const formulas: string[] = [];
  const regex = /(\$\$[\s\S]+?\$\$|\$[^$]+\$)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    const raw = match[0];
    if (raw.startsWith('$$') && raw.endsWith('$$')) {
      formulas.push(raw.slice(2, -2).trim());
    } else if (raw.startsWith('$') && raw.endsWith('$')) {
      formulas.push(raw.slice(1, -1).trim());
    }
  }
  return formulas;
}

function assertBalancedDollars(text: string, context: string): void {
  const withoutDouble = text.replace(/\$\$[\s\S]+?\$\$/g, '');
  const singleCount = (withoutDouble.match(/\$/g) || []).length;
  expect(singleCount % 2, `Unbalanced $ in [${context}]: "${text}"`).toBe(0);
}

function assertValidKatex(latex: string, context: string): void {
  try {
    katex.renderToString(latex, { throwOnError: true, strict: false });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`KaTeX error in [${context}]: "${latex}" -> ${msg}`);
  }
}

function assertNoBrokenTokens(text: string, context: string): void {
  expect(text, `Found NaN in [${context}]`).not.toContain('NaN');
  expect(text, `Found Infinity in [${context}]`).not.toContain('Infinity');
  expect(text, `Found undefined in [${context}]`).not.toContain('undefined');
}

function verifyQuestionFormatting(q: GeneratedQuestion, context: string): void {
  assertNoBrokenTokens(q.question, `${context} question`);
  assertBalancedDollars(q.question, `${context} question`);
  for (const f of extractLatexFromText(q.question)) {
    assertValidKatex(f, `${context} question`);
  }

  expect(q.hints && q.hints.length).toBeGreaterThanOrEqual(1);
  for (const h of q.hints ?? []) {
    assertNoBrokenTokens(h, `${context} hint`);
    assertBalancedDollars(h, `${context} hint`);
    for (const f of extractLatexFromText(h)) {
      assertValidKatex(f, `${context} hint`);
    }
  }

  expect(q.steps.length).toBeGreaterThanOrEqual(1);
  for (const s of q.steps) {
    assertNoBrokenTokens(s.title, `${context} step title`);
    assertNoBrokenTokens(s.math, `${context} step math`);
    assertNoBrokenTokens(s.explanation, `${context} step explanation`);
    assertBalancedDollars(s.title, `${context} step title`);
    assertBalancedDollars(s.explanation, `${context} step explanation`);
    assertValidKatex(s.math, `${context} step math`);
    for (const f of extractLatexFromText(s.title)) {
      assertValidKatex(f, `${context} step title`);
    }
    for (const f of extractLatexFromText(s.explanation)) {
      assertValidKatex(f, `${context} step explanation`);
    }
  }
}

function parseSample(str: string | number): number[] {
  return String(str)
    .split(',')
    .map((s) => parseFloat(s.trim()));
}

/**
 * Independent mathematical oracle that re-derives the exact answer directly
 * from `q.givenValues` for every single one of the 48 question templates.
 */
function verifyTemplateMath(q: GeneratedQuestion): void {
  const g = q.givenValues;
  const num = (k: string): number => Number(g[k]);
  const str = (k: string): string => String(g[k]);

  switch (q.templateId) {
    // --- MODULE 1 ---
    case 'sg1_grund_union': {
      const mode = str('mode');
      const pA = num('pA');
      const pB = num('pB');
      const pAB = num('pAB');
      const expected =
        mode === 'independent_union'
          ? pA + pB - pA * pB
          : mode === 'given_intersection'
            ? pA + pB - pAB
            : 1 - (pA + pB - pAB);
      expect(q.correctAnswer).toBeGreaterThanOrEqual(0);
      expect(q.correctAnswer).toBeLessThanOrEqual(1);
      expect(q.correctAnswer).toBeCloseTo(expected, 3);
      break;
    }
    case 'sg1_grund_combinatorics': {
      const mode = str('mode');
      const n = num('n');
      const k = num('k');
      const expected = mode === 'comb' ? combinations(n, k) : permutations(n, k);
      expect(Number.isInteger(q.correctAnswer)).toBe(true);
      expect(q.correctAnswer).toBe(expected);
      break;
    }
    case 'sg1_medel_conditional': {
      const mode = str('mode');
      const pA = num('pA');
      const pB = num('pB');
      const pAB = num('pAB');
      const expected = mode === 'given_B' ? pAB / pB : (pA - pAB) / (1 - pB);
      expect(q.correctAnswer).toBeGreaterThan(0);
      expect(q.correctAnswer).toBeLessThan(1);
      expect(q.correctAnswer).toBeCloseTo(expected, 3);
      break;
    }
    case 'sg1_medel_hyper_comb': {
      const N = num('N');
      const D = num('D');
      const n = num('n');
      const k = num('k');
      const expected = (combinations(D, k) * combinations(N - D, n - k)) / combinations(N, n);
      expect(q.correctAnswer).toBeGreaterThan(0);
      expect(q.correctAnswer).toBeLessThan(1);
      expect(q.correctAnswer).toBeCloseTo(expected, 3);
      break;
    }
    case 'sg1_tenta_bayes_machines': {
      const count = num('numMachines');
      const target = str('target');
      if (count === 2) {
        const pD = num('pA') * num('defA') + num('pB') * num('defB');
        const numer = target === 'A' ? num('pA') * num('defA') : num('pB') * num('defB');
        expect(q.correctAnswer).toBeCloseTo(numer / pD, 3);
      } else {
        const pD = num('pA') * num('defA') + num('pB') * num('defB') + num('pC') * num('defC');
        const numer =
          target === 'A'
            ? num('pA') * num('defA')
            : target === 'B'
              ? num('pB') * num('defB')
              : num('pC') * num('defC');
        expect(q.correctAnswer).toBeCloseTo(numer / pD, 3);
      }
      expect(q.correctAnswer).toBeGreaterThan(0);
      expect(q.correctAnswer).toBeLessThan(1);
      break;
    }
    case 'sg1_tenta_bayes_medical': {
      const prev = num('prevalence');
      const sens = num('sensitivity');
      const spec = num('specificity');
      const pPos = sens * prev + (1 - spec) * (1 - prev);
      const expected = (sens * prev) / pPos;
      expect(q.correctAnswer).toBeGreaterThan(0);
      expect(q.correctAnswer).toBeLessThan(1);
      expect(q.correctAnswer).toBeCloseTo(expected, 3);
      break;
    }

    // --- MODULE 2 ---
    case 'sg2_grund_binom_basic': {
      const mode = str('mode');
      const n = num('n');
      const p = num('p');
      const k = num('k');
      const expected = mode === 'cdf' ? binomCdf(k, n, p) : binomPmf(k, n, p);
      expect(q.correctAnswer).toBeGreaterThanOrEqual(0);
      expect(q.correctAnswer).toBeLessThanOrEqual(1);
      expect(q.correctAnswer).toBeCloseTo(expected, 3);
      break;
    }
    case 'sg2_grund_moments': {
      const mode = str('mode');
      if (mode === 'binom_var' || mode === 'binom_std') {
        const v = num('n') * num('p') * (1 - num('p'));
        const expected = mode === 'binom_var' ? v : Math.sqrt(v);
        expect(q.correctAnswer).toBeCloseTo(expected, 3);
      } else {
        const xs = [num('x0'), num('x1'), num('x2')];
        const ps = [num('p0'), num('p1'), num('p2')];
        expect(ps[0] + ps[1] + ps[2]).toBeCloseTo(1, 6);
        const ex = xs[0] * ps[0] + xs[1] * ps[1] + xs[2] * ps[2];
        const ex2 = xs[0] ** 2 * ps[0] + xs[1] ** 2 * ps[1] + xs[2] ** 2 * ps[2];
        const expected = mode === 'table_ev' ? ex : ex2 - ex * ex;
        expect(q.correctAnswer).toBeCloseTo(expected, 3);
      }
      break;
    }
    case 'sg2_medel_binom_complement': {
      const mode = str('mode');
      const n = num('n');
      const p = num('p');
      const k = num('k');
      const expected =
        mode === 'atleast_one'
          ? 1 - Math.pow(1 - p, n)
          : mode === 'atleast'
            ? 1 - binomCdf(k - 1, n, p)
            : 1 - binomCdf(k, n, p);
      expect(q.correctAnswer).toBeGreaterThan(0);
      expect(q.correctAnswer).toBeLessThan(1);
      expect(q.correctAnswer).toBeCloseTo(expected, 3);
      break;
    }
    case 'sg2_medel_poisson': {
      const mode = str('mode');
      const lambda = num('lambda');
      const k = num('k');
      const expected =
        mode === 'eq'
          ? poissPmf(k, lambda)
          : mode === 'le'
            ? poissCdf(k, lambda)
            : 1 - poissCdf(k - 1, lambda);
      expect(q.correctAnswer).toBeGreaterThan(0);
      expect(q.correctAnswer).toBeLessThan(1);
      expect(q.correctAnswer).toBeCloseTo(expected, 3);
      break;
    }
    case 'sg2_tenta_poisson_scaling': {
      const mode = str('mode');
      const lambda = num('ratePerBase') * num('factor');
      expect(lambda).toBeCloseTo(num('lambda'), 6);
      const expected =
        mode === 'interval'
          ? poissCdf(num('b'), lambda) - poissCdf(num('a') - 1, lambda)
          : 1 - poissCdf(num('k') - 1, lambda);
      expect(q.correctAnswer).toBeGreaterThan(0);
      expect(q.correctAnswer).toBeLessThan(1);
      expect(q.correctAnswer).toBeCloseTo(expected, 3);
      break;
    }
    case 'sg2_tenta_approx_or_hyper': {
      const mode = str('mode');
      if (mode === 'poisson_approx') {
        const lambda = num('n') * num('p');
        const expected = 1 - poissCdf(num('k') - 1, lambda);
        const exactBinom = 1 - binomCdf(num('k') - 1, num('n'), num('p'));
        expect(q.correctAnswer).toBeCloseTo(expected, 3);
        // Verify Poisson approximation is genuinely close to exact Binomial (within tolerance!)
        expect(Math.abs(q.correctAnswer - exactBinom)).toBeLessThan(q.tolerance);
      } else {
        const N = num('N');
        const M = num('M');
        const n = num('n');
        const p = M / N;
        const expected = n * p * (1 - p) * ((N - n) / (N - 1));
        expect(q.correctAnswer).toBeCloseTo(expected, 3);
      }
      break;
    }

    // --- MODULE 3 ---
    case 'sg3_grund_normal_tail': {
      const mu = num('mu');
      const sigma = num('sigma');
      const targetX = num('targetX');
      const dir = str('direction');
      const expected = dir === 'gt' ? 1 - normCdf(targetX, mu, sigma) : normCdf(targetX, mu, sigma);
      expect(q.correctAnswer).toBeGreaterThan(0);
      expect(q.correctAnswer).toBeLessThan(1);
      expect(q.correctAnswer).toBeCloseTo(expected, 3);
      break;
    }
    case 'sg3_grund_exp_basic': {
      const lambda = 1 / num('mean');
      const t = num('t');
      const expected = str('mode') === 'gt' ? Math.exp(-lambda * t) : 1 - Math.exp(-lambda * t);
      expect(q.correctAnswer).toBeGreaterThan(0);
      expect(q.correctAnswer).toBeLessThan(1);
      expect(q.correctAnswer).toBeCloseTo(expected, 3);
      break;
    }
    case 'sg3_medel_normal_interval': {
      const expected =
        normCdf(num('b'), num('mu'), num('sigma')) - normCdf(num('a'), num('mu'), num('sigma'));
      expect(q.correctAnswer).toBeGreaterThan(0);
      expect(q.correctAnswer).toBeLessThan(1);
      expect(q.correctAnswer).toBeCloseTo(expected, 3);
      break;
    }
    case 'sg3_medel_exp_advanced': {
      const mode = str('mode');
      const lambda = 1 / num('mean');
      if (mode === 'quantile') {
        const expected = -Math.log(1 - num('p')) / lambda;
        expect(q.correctAnswer).toBeCloseTo(expected, 2);
      } else {
        const expected = Math.exp(-lambda * num('extra'));
        expect(q.correctAnswer).toBeCloseTo(expected, 3);
      }
      break;
    }
    case 'sg3_tenta_normal_inverse': {
      const mu = num('mu');
      const sigma = num('sigma');
      const alpha = num('alpha');
      const expected =
        str('side') === 'upper' ? normInv(1 - alpha, mu, sigma) : normInv(alpha, mu, sigma);
      expect(q.correctAnswer).toBeCloseTo(expected, 1);
      break;
    }
    case 'sg3_tenta_pdf_integral': {
      const family = str('family');
      const ask = str('ask');
      const b = num('b');
      if (family === 'power') {
        const k = num('k');
        const expected =
          ask === 'const'
            ? (k + 1) / Math.pow(b, k + 1)
            : ask === 'prob'
              ? 1 - Math.pow(num('a') / b, k + 1)
              : ((k + 1) / (k + 2)) * b;
        expect(q.correctAnswer).toBeCloseTo(expected, 3);
      } else {
        const expected =
          ask === 'ev'
            ? b / 3
            : (2 * num('a')) / b - (num('a') * num('a')) / (b * b);
        expect(q.correctAnswer).toBeCloseTo(expected, 3);
      }
      break;
    }

    // --- MODULE 4 ---
    case 'sg4_grund_standard_error': {
      const sigma = num('sigma');
      const n = num('n');
      const expected = str('ask') === 'std' ? sigma / Math.sqrt(n) : (sigma * sigma) / n;
      expect(q.correctAnswer).toBeCloseTo(expected, 3);
      break;
    }
    case 'sg4_grund_linear_basic': {
      const mode = str('mode');
      const expected =
        mode === 'ev'
          ? num('a') * num('ex') + num('b') * num('ey') + num('c')
          : num('vx') + num('vy');
      expect(q.correctAnswer).toBeCloseTo(expected, 4);
      break;
    }
    case 'sg4_medel_linear_var': {
      const v = num('a') ** 2 * num('sx') ** 2 + num('b') ** 2 * num('sy') ** 2;
      const expected = num('askStd') === 1 ? Math.sqrt(v) : v;
      expect(q.correctAnswer).toBeCloseTo(expected, 2);
      break;
    }
    case 'sg4_medel_clt_mean': {
      const se = num('sigma') / Math.sqrt(num('n'));
      const z = (num('cutoff') - num('mu')) / se;
      const expected = str('side') === 'gt' ? 1 - stdNormCdf(z) : stdNormCdf(z);
      expect(q.correctAnswer).toBeCloseTo(expected, 3);
      break;
    }
    case 'sg4_tenta_clt_sum': {
      const sumMu = num('n') * num('mu');
      const sumSigma = num('sigma') * Math.sqrt(num('n'));
      const z = (num('limit') - sumMu) / sumSigma;
      const expected = str('side') === 'gt' ? 1 - stdNormCdf(z) : stdNormCdf(z);
      expect(q.correctAnswer).toBeCloseTo(expected, 3);
      break;
    }
    case 'sg4_tenta_binom_continuity': {
      const n = num('n');
      const p = num('p');
      const k = num('k');
      expect(n * p * (1 - p)).toBeGreaterThanOrEqual(10);
      const mu = n * p;
      const sd = Math.sqrt(n * p * (1 - p));
      const side = str('side');
      const z = side === 'le' ? (k + 0.5 - mu) / sd : (k - 0.5 - mu) / sd;
      const expected = side === 'le' ? stdNormCdf(z) : 1 - stdNormCdf(z);
      expect(q.correctAnswer).toBeCloseTo(expected, 3);
      break;
    }

    // --- MODULE 5 ---
    case 'sg5_grund_sample_var': {
      const xs = parseSample(g.sample);
      const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
      const s2 = xs.reduce((acc, x) => acc + (x - mean) ** 2, 0) / (xs.length - 1);
      const expected = num('askStd') === 1 ? Math.sqrt(s2) : s2;
      expect(q.correctAnswer).toBeCloseTo(expected, 2);
      break;
    }
    case 'sg5_grund_ml_poisson_binom': {
      if (str('mode') === 'poisson') {
        const xs = parseSample(g.sample);
        const expected = xs.reduce((a, b) => a + b, 0) / xs.length;
        expect(q.correctAnswer).toBeCloseTo(expected, 2);
      } else {
        const expected = num('k') / num('n');
        expect(q.correctAnswer).toBeCloseTo(expected, 3);
      }
      break;
    }
    case 'sg5_medel_ml_exp': {
      const xs = parseSample(g.sample);
      const expected = xs.length / xs.reduce((a, b) => a + b, 0);
      expect(q.correctAnswer).toBeCloseTo(expected, 3);
      break;
    }
    case 'sg5_medel_ml_normal_sigma2': {
      const xs = parseSample(g.sample);
      const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
      const expected = xs.reduce((acc, x) => acc + (x - mean) ** 2, 0) / xs.length;
      expect(q.correctAnswer).toBeCloseTo(expected, 2);
      break;
    }
    case 'sg5_tenta_unbiased_efficiency': {
      if (str('mode') === 'weighted_var') {
        const w1 = num('w1');
        const w2 = num('w2');
        const w3 = num('w3');
        expect(w1 + w2 + w3).toBeCloseTo(1, 6);
        const expected = (w1 * w1 + w2 * w2 + w3 * w3) * num('sigma2');
        expect(q.correctAnswer).toBeCloseTo(expected, 3);
      } else {
        const expected = 1 / (num('c1') + num('c2') + num('c3'));
        expect(q.correctAnswer).toBeCloseTo(expected, 3);
      }
      break;
    }
    case 'sg5_tenta_ml_custom': {
      const xs = parseSample(g.sample);
      if (str('mode') === 'power_density') {
        const sumLn = xs.reduce((acc, x) => acc + Math.log(x), 0);
        const expected = -xs.length / sumLn;
        expect(q.correctAnswer).toBeGreaterThan(0);
        expect(q.correctAnswer).toBeCloseTo(expected, 2);
      } else {
        const expected = xs.length / xs.reduce((a, b) => a + b, 0);
        expect(q.correctAnswer).toBeGreaterThan(0);
        expect(q.correctAnswer).toBeLessThan(1);
        expect(q.correctAnswer).toBeCloseTo(expected, 3);
      }
      break;
    }

    // --- MODULE 6 ---
    case 'sg6_grund_z_ci': {
      const z = lambdaQuantile((1 - num('conf')) / 2);
      const moe = z * (num('sigma') / Math.sqrt(num('n')));
      const ask = str('ask');
      const expected = ask === 'moe' ? moe : ask === 'upper' ? num('xBar') + moe : num('xBar') - moe;
      expect(q.correctAnswer).toBeCloseTo(expected, 2);
      break;
    }
    case 'sg6_grund_proportion_ci': {
      const pHat = num('x') / num('n');
      const z = lambdaQuantile((1 - num('conf')) / 2);
      const moe = z * Math.sqrt((pHat * (1 - pHat)) / num('n'));
      const ask = str('ask');
      const expected = ask === 'moe' ? moe : ask === 'upper' ? pHat + moe : pHat - moe;
      expect(q.correctAnswer).toBeCloseTo(expected, 3);
      break;
    }
    case 'sg6_medel_t_interval': {
      const t = tQuantile((1 - num('conf')) / 2, num('n') - 1);
      const moe = t * (num('s') / Math.sqrt(num('n')));
      const ask = str('ask');
      const expected = ask === 'moe' ? moe : ask === 'upper' ? num('xBar') + moe : num('xBar') - moe;
      expect(q.correctAnswer).toBeCloseTo(expected, 2);
      break;
    }
    case 'sg6_medel_sample_size': {
      const z = lambdaQuantile((1 - num('conf')) / 2);
      const rawN = Math.pow((z * num('sigma')) / num('d'), 2);
      const zRounded3 = Number(z.toFixed(3));
      const rawNRounded = Math.pow((zRounded3 * num('sigma')) / num('d'), 2);
      // Must agree whether using exact z or 3-decimal table z!
      expect(Math.ceil(rawN)).toBe(Math.ceil(rawNRounded));
      expect(Number.isInteger(q.correctAnswer)).toBe(true);
      expect(q.correctAnswer).toBe(Math.ceil(rawN));
      break;
    }
    case 'sg6_tenta_two_sample_pooled': {
      const n1 = num('n1');
      const n2 = num('n2');
      const s1 = num('s1');
      const s2 = num('s2');
      const df = n1 + n2 - 2;
      const sp = Math.sqrt(((n1 - 1) * s1 * s1 + (n2 - 1) * s2 * s2) / df);
      const t = tQuantile((1 - num('conf')) / 2, df);
      const expected = str('ask') === 'sp' ? sp : t * sp * Math.sqrt(1 / n1 + 1 / n2);
      expect(q.correctAnswer).toBeCloseTo(expected, 2);
      break;
    }
    case 'sg6_tenta_variance_or_paired': {
      if (str('mode') === 'chi2_var') {
        const df = num('n') - 1;
        const s2 = num('s2');
        const chiUpper = chi2Quantile(0.025, df);
        const chiLower = chi2Quantile(0.975, df);
        const lower = (df * s2) / chiUpper;
        const upper = (df * s2) / chiLower;
        expect(lower).toBeLessThan(s2);
        expect(upper).toBeGreaterThan(s2);
        const expected = str('side') === 'lower' ? lower : upper;
        expect(q.correctAnswer).toBeCloseTo(expected, 1);
      } else {
        const t = tQuantile(0.025, num('n') - 1);
        const moe = t * (num('sd') / Math.sqrt(num('n')));
        const expected = str('ask') === 'lower' ? num('dBar') - moe : num('dBar') + moe;
        expect(q.correctAnswer).toBeCloseTo(expected, 2);
      }
      break;
    }

    // --- MODULE 7 ---
    case 'sg7_grund_z_test_stat': {
      const expected = (num('xBar') - num('mu0')) / (num('sigma') / Math.sqrt(num('n')));
      expect(q.correctAnswer).toBeCloseTo(expected, 2);
      break;
    }
    case 'sg7_grund_critical_value': {
      const alpha = num('alpha');
      const tailAlpha = str('alt') === 'two-sided' ? alpha / 2 : alpha;
      const expected =
        str('dist') === 'z' ? lambdaQuantile(tailAlpha) : tQuantile(tailAlpha, num('df'));
      expect(q.correctAnswer).toBeCloseTo(expected, 2);
      break;
    }
    case 'sg7_medel_t_test_stat': {
      const expected = (num('xBar') - num('mu0')) / (num('s') / Math.sqrt(num('n')));
      expect(q.correctAnswer).toBeCloseTo(expected, 2);
      break;
    }
    case 'sg7_medel_pvalue_z': {
      const z = (num('xBar') - num('mu0')) / (num('sigma') / Math.sqrt(num('n')));
      const alt = str('alt');
      const expected =
        alt === 'two-sided'
          ? 2 * (1 - stdNormCdf(Math.abs(z)))
          : alt === 'greater'
            ? 1 - stdNormCdf(z)
            : stdNormCdf(z);
      expect(q.correctAnswer).toBeGreaterThan(0);
      expect(q.correctAnswer).toBeLessThan(1);
      expect(q.correctAnswer).toBeCloseTo(expected, 3);
      break;
    }
    case 'sg7_tenta_prop_test': {
      const p0 = num('p0');
      const n = num('n');
      const pHat = num('x') / n;
      const expected = (pHat - p0) / Math.sqrt((p0 * (1 - p0)) / n);
      expect(q.correctAnswer).toBeCloseTo(expected, 2);
      break;
    }
    case 'sg7_tenta_power_type2': {
      const se = num('sigma') / Math.sqrt(num('n'));
      const xCrit = num('mu0') + lambdaQuantile(num('alpha')) * se;
      const beta = stdNormCdf((xCrit - num('mu1')) / se);
      const expected = str('ask') === 'beta' ? beta : 1 - beta;
      expect(q.correctAnswer).toBeGreaterThan(0);
      expect(q.correctAnswer).toBeLessThan(1);
      expect(q.correctAnswer).toBeCloseTo(expected, 3);
      break;
    }

    // --- MODULE 8 ---
    case 'sg8_grund_ols_basic': {
      const expected =
        str('mode') === 'slope'
          ? num('sxy') / num('sxx')
          : num('yBar') - num('b1') * num('xBar');
      expect(q.correctAnswer).toBeCloseTo(expected, 2);
      break;
    }
    case 'sg8_grund_cov_corr': {
      if (str('mode') === 'cov') {
        expect(q.correctAnswer).toBeCloseTo(num('exy') - num('ex') * num('ey'), 2);
      } else {
        const expected = num('cov') / (num('dx') * num('dy'));
        expect(Math.abs(expected)).toBeLessThan(1);
        expect(q.correctAnswer).toBeCloseTo(expected, 3);
      }
      break;
    }
    case 'sg8_medel_regression_predict': {
      const b1 = num('sxy') / num('sxx');
      const b0 = num('yBar') - b1 * num('xBar');
      const expected = b0 + b1 * num('x0');
      expect(q.correctAnswer).toBeCloseTo(expected, 2);
      break;
    }
    case 'sg8_medel_r_and_r2': {
      const r = num('sxy') / Math.sqrt(num('sxx') * num('syy'));
      expect(Math.abs(r)).toBeLessThan(1);
      const expected = str('ask') === 'r' ? r : r * r;
      expect(q.correctAnswer).toBeCloseTo(expected, 3);
      break;
    }
    case 'sg8_tenta_var_correlated': {
      const a = num('a');
      const b = num('b');
      const sign = num('sign');
      const vx = num('vx');
      const vy = num('vy');
      const cov = num('cov');
      const expected = a * a * vx + b * b * vy + 2 * a * (sign * b) * cov;
      expect(expected).toBeGreaterThan(0);
      expect(q.correctAnswer).toBeCloseTo(expected, 2);
      break;
    }
    case 'sg8_tenta_joint_or_se': {
      if (str('mode') === 'joint_table') {
        const p00 = num('p00');
        const p01 = num('p01');
        const p10 = num('p10');
        const p11 = num('p11');
        expect(p00 + p01 + p10 + p11).toBeCloseTo(1, 6);
        const ex = p10 + p11;
        const ey = p01 + p11;
        const expected = p11 - ex * ey;
        expect(q.correctAnswer).toBeCloseTo(expected, 3);
      } else {
        const sse = num('syy') - (num('sxy') ** 2) / num('sxx');
        expect(sse).toBeGreaterThan(0);
        const expected = Math.sqrt(sse / (num('n') - 2));
        expect(q.correctAnswer).toBeCloseTo(expected, 2);
      }
      break;
    }

    default:
      throw new Error(`Missing independent math oracle for template: ${q.templateId}`);
  }
}

describe('Exhaustive Question Generator Verification (All 48 Templates & Difficulty Filtering)', () => {
  it('provides at least 2 distinct question templates for every (topic, difficulty) combination', () => {
    expect(QUESTION_TEMPLATES.length).toBeGreaterThanOrEqual(48);
    const uniqueIds = new Set(QUESTION_TEMPLATES.map((t) => t.templateId));
    expect(uniqueIds.size).toBe(QUESTION_TEMPLATES.length);

    for (const topic of ALL_TOPICS) {
      for (const diff of ALL_DIFFICULTIES) {
        const matching = QUESTION_TEMPLATES.filter(
          (t) => t.topicId === topic && t.difficulty === diff,
        );
        expect(
          matching.length,
          `Expected >= 2 templates for (${topic}, ${diff})`,
        ).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('strictly respects topicFilter and difficultyFilter across all 24 combinations', () => {
    for (const topic of ALL_TOPICS) {
      for (const diff of ALL_DIFFICULTIES) {
        for (let i = 0; i < 10; i++) {
          const q = generateQuestion(topic, diff);
          expect(q.topicId).toBe(topic);
          expect(q.difficulty).toBe(diff);
        }
      }
    }
  });

  it('strictly respects difficultyFilter when topic is mixed (undefined)', () => {
    for (const diff of ALL_DIFFICULTIES) {
      const seenTopics = new Set<StudyGuideId>();
      for (let i = 0; i < 60; i++) {
        const q = generateQuestion(undefined, diff);
        expect(q.difficulty).toBe(diff);
        seenTopics.add(q.topicId);
      }
      expect(seenTopics.size).toBeGreaterThanOrEqual(5);
    }
  });

  it('avoids immediate template repetition when excludeTemplateId is provided', () => {
    for (const topic of ALL_TOPICS) {
      for (const diff of ALL_DIFFICULTIES) {
        const first = generateQuestion(topic, diff);
        const second = generateQuestion(topic, diff, first.templateId);
        expect(second.templateId).not.toBe(first.templateId);
      }
    }
  });

  for (const tpl of QUESTION_TEMPLATES) {
    it(`independently verifies math, KaTeX, and variance for template "${tpl.templateId}" (${tpl.topicId} / ${tpl.difficulty})`, () => {
      const seenQuestions = new Set<string>();
      const seenAnswers = new Set<number>();

      for (let i = 0; i < 100; i++) {
        const q = generateQuestionByTemplate(tpl.templateId);
        expect(q.templateId).toBe(tpl.templateId);
        expect(q.topicId).toBe(tpl.topicId);
        expect(q.difficulty).toBe(tpl.difficulty);
        expect(Number.isFinite(q.correctAnswer)).toBe(true);
        expect(q.tolerance).toBeGreaterThan(0);

        verifyQuestionFormatting(q, `${tpl.templateId}#${i}`);
        verifyTemplateMath(q);

        seenQuestions.add(q.question);
        seenAnswers.add(q.correctAnswer);
      }

      // Confirm real variance across runs
      expect(seenQuestions.size).toBeGreaterThanOrEqual(3);
      expect(seenAnswers.size).toBeGreaterThanOrEqual(2);
    });
  }
});
