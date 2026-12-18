import { describe, expect, it } from 'vitest';
import {
  binomCdf,
  binomPmf,
  calcLinearRegression,
  calcMean,
  calcPooledVariance,
  calcStdDev,
  calcVariance,
  chi2Quantile,
  ciDiffIndependent,
  ciMeanKnownSigma,
  ciMeanUnknownSigma,
  combinations,
  factorial,
  hyperPmf,
  lambdaQuantile,
  permutations,
  poissCdf,
  poissPmf,
  stdNormCdf,
  tCdf,
  tQuantile,
  tTestMean,
} from '../statsCore.ts';

describe('statsCore Mathematical Foundations', () => {
  it('computes factorials, permutations and combinations accurately', () => {
    expect(factorial(0)).toBe(1);
    expect(factorial(5)).toBe(120);
    expect(permutations(5, 2)).toBe(20);
    expect(combinations(5, 2)).toBe(10);
    expect(combinations(52, 5)).toBe(2598960); // Standard poker hands
  });

  it('computes standard normal CDF and quantiles matching BTH tabeller', () => {
    expect(stdNormCdf(0)).toBeCloseTo(0.5, 5);
    expect(stdNormCdf(1.96)).toBeCloseTo(0.975, 3);
    expect(stdNormCdf(1.645)).toBeCloseTo(0.95, 2);
    expect(stdNormCdf(2.576)).toBeCloseTo(0.995, 2);

    expect(lambdaQuantile(0.025)).toBeCloseTo(1.96, 2);
    expect(lambdaQuantile(0.05)).toBeCloseTo(1.645, 2);
    expect(lambdaQuantile(0.005)).toBeCloseTo(2.576, 2);
  });

  it('computes Student t distribution and quantiles', () => {
    // For df = 9, alpha = 0.025, t_0.025(9) = 2.262 (from BTH exam!)
    const tCrit = tQuantile(0.025, 9);
    expect(tCrit).toBeCloseTo(2.262, 2);
    expect(tCdf(tCrit, 9)).toBeCloseTo(0.975, 3);

    // For df = 22, alpha = 0.005, t_0.005(22) = 2.819
    const tCrit2 = tQuantile(0.005, 22);
    expect(tCrit2).toBeCloseTo(2.819, 2);
  });

  it('computes Chi2 quantiles', () => {
    // df = 5, alpha = 0.05 -> ~11.07
    const chiVal = chi2Quantile(0.05, 5);
    expect(chiVal).toBeCloseTo(11.07, 1);
  });

  it('computes discrete distributions', () => {
    // Bin(10, 0.5) at k = 5
    expect(binomPmf(5, 10, 0.5)).toBeCloseTo(0.2461, 3);
    expect(binomCdf(10, 10, 0.5)).toBe(1);

    // Poisson(4) at k = 4
    expect(poissPmf(4, 4)).toBeCloseTo(0.1954, 3);
    expect(poissCdf(4, 4)).toBeCloseTo(0.6288, 3);

    // Hypergeometric: N=20, n=5, p=0.4 (8 defect), k=2
    // combinations(8, 2) * combinations(12, 3) / combinations(20, 5)
    // 28 * 220 / 15504 = 0.3973
    expect(hyperPmf(2, 20, 5, 0.4)).toBeCloseTo(0.3973, 3);
  });

  it('computes sample statistics and confidence intervals', () => {
    const data = [10, 12, 11, 14, 13];
    expect(calcMean(data)).toBe(12);
    expect(calcVariance(data)).toBe(2.5);
    expect(calcStdDev(data)).toBeCloseTo(Math.sqrt(2.5), 4);

    // CI known sigma: xBar = 100, sigma = 15, n = 25, 95% -> moe = 1.96 * 15 / 5 = 5.88
    const ciKnown = ciMeanKnownSigma(100, 15, 25, 0.95);
    expect(ciKnown.marginOfError).toBeCloseTo(5.88, 2);
    expect(ciKnown.lower).toBeCloseTo(94.12, 2);
    expect(ciKnown.upper).toBeCloseTo(105.88, 2);

    // CI unknown sigma: xBar = 69.25, s = sqrt(7.7406) = 2.782, n = 10, 95%
    // moe = 2.262 * 2.782 / sqrt(10) = 1.990
    const ciT = ciMeanUnknownSigma(69.25, Math.sqrt(7.7406), 10, 0.95);
    expect(ciT.marginOfError).toBeCloseTo(1.99, 1);

    // Pooled variance: pump A vs B from exam 2025-11-01
    // nA = 11, sA = 0.37, nB = 13, sB = 0.42
    // sp2 = (10 * 0.37^2 + 12 * 0.42^2) / 22 = (1.369 + 2.1168) / 22 = 0.158445 -> sp = 0.39805
    const sp2 = calcPooledVariance(0.37, 11, 0.42, 13);
    expect(Math.sqrt(sp2)).toBeCloseTo(0.3981, 3);

    const ciDiff = ciDiffIndependent(5.2, 0.37, 11, 4.8, 0.42, 13, 0.99);
    expect(ciDiff.estimate).toBeCloseTo(0.4, 4);
    expect(ciDiff.criticalValue).toBeCloseTo(2.819, 2); // t_0.005(22)
  });

  it('performs hypothesis testing accurately', () => {
    // Test of concentration from exam 2025-11-01:
    // H0: mu = 68 vs H1: mu != 68
    // xBar = 69.25, s = sqrt(7.7406), n = 10, alpha = 0.05
    const res = tTestMean(69.25, 68, Math.sqrt(7.7406), 10, 0.05, 'two-sided');
    expect(res.testStatistic).toBeCloseTo(1.42, 2);
    expect(res.rejectH0).toBe(false); // cannot reject since 1.42 < 2.26
  });

  it('computes linear regression and correlation', () => {
    const xs = [1, 2, 3, 4, 5];
    const ys = [2, 4, 5, 4, 5];
    const reg = calcLinearRegression(xs, ys);
    expect(reg.b1).toBeCloseTo(0.6, 2);
    expect(reg.b0).toBeCloseTo(2.2, 2);
    expect(reg.r).toBeCloseTo(0.775, 3);
  });
});
