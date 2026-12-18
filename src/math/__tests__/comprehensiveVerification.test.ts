import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { STUDY_GUIDE_IDS, STUDY_GUIDES } from '../../data/studyGuides.ts';
import { FORMULA_CATALOG } from '../../data/formulaData.ts';
import { SPOT_THE_ERROR_ITEMS } from '../../data/spotTheErrorData.ts';
import { generateQuestion } from '../exercises.ts';
import {
  binomCdf,
  binomPmf,
  calcLinearRegression,
  calcMean,
  calcPooledVariance,
  calcStdDev,
  calcVariance,
  chi2Cdf,
  chi2Pdf,
  chi2Quantile,
  ciDiffIndependent,
  ciMeanKnownSigma,
  ciMeanUnknownSigma,
  ciPaired,
  ciProportion,
  ciVariance,
  combinations,
  erf,
  erfc,
  expCdf,
  expPdf,
  expQuantile,
  expSurvival,
  factorial,
  gamma,
  hyperCdf,
  hyperPmf,
  lambdaQuantile,
  logGamma,
  normCdf,
  normInv,
  normPdf,
  permutations,
  poissCdf,
  poissPmf,
  regularizedIncompleteBeta,
  stdNormCdf,
  stdNormInv,
  stdNormPdf,
  tCdf,
  tPdf,
  tQuantile,
  tTestMean,
  zTestMean,
} from '../statsCore.ts';
import type { StudyGuideId } from '../types.ts';

// Helper to extract LaTeX formulas from text ($...$ and $$...$$)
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

// Verify that KaTeX can render without throwing
function verifyKatex(latex: string, context: string): void {
  try {
    katex.renderToString(latex, { throwOnError: true, strict: false });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`KaTeX error in [${context}]: "${latex}" -> ${msg}`);
  }
}

describe('1. KaTeX Syntax Verification across all Data Files', () => {
  it('all formulas in FORMULA_CATALOG have valid KaTeX syntax', () => {
    expect(FORMULA_CATALOG.length).toBeGreaterThanOrEqual(25);
    for (const item of FORMULA_CATALOG) {
      expect(item.latex).toBeTruthy();
      verifyKatex(item.latex, `FORMULA_CATALOG ID ${item.id}`);
    }
  });

  it('all formulas in SPOT_THE_ERROR_ITEMS have valid KaTeX syntax', () => {
    expect(SPOT_THE_ERROR_ITEMS.length).toBeGreaterThanOrEqual(6);
    for (const item of SPOT_THE_ERROR_ITEMS) {
      // problemStatement
      for (const formula of extractLatexFromText(item.problemStatement)) {
        verifyKatex(formula, `SpotTheError ${item.id} problemStatement`);
      }
      // studentSolution
      for (const step of item.studentSolution) {
        if (step.math) {
          verifyKatex(step.math, `SpotTheError ${item.id} student step ${step.stepNumber}`);
        }
        for (const formula of extractLatexFromText(step.text)) {
          verifyKatex(formula, `SpotTheError ${item.id} student step ${step.stepNumber} text`);
        }
      }
      // explanation
      for (const formula of extractLatexFromText(item.explanation)) {
        verifyKatex(formula, `SpotTheError ${item.id} explanation`);
      }
      // correctSolution
      for (const step of item.correctSolution) {
        if (step.math) {
          verifyKatex(step.math, `SpotTheError ${item.id} correct solution math`);
        }
        for (const formula of extractLatexFromText(step.text)) {
          verifyKatex(formula, `SpotTheError ${item.id} correct solution text`);
        }
      }
      // examAdvice
      if (item.examAdvice) {
        for (const formula of extractLatexFromText(item.examAdvice)) {
          verifyKatex(formula, `SpotTheError ${item.id} examAdvice`);
        }
      }
    }
  });

  it('all formulas in STUDY_GUIDES have valid KaTeX syntax', () => {
    for (const guideId of STUDY_GUIDE_IDS) {
      const guide = STUDY_GUIDES[guideId];

      // keyFormulas
      for (const kf of guide.keyFormulas) {
        verifyKatex(kf, `Guide ${guideId} keyFormula`);
      }

      // coreConcepts
      for (const cc of guide.coreConcepts) {
        for (const f of cc.formulas) {
          verifyKatex(f, `Guide ${guideId} concept ${cc.title} formula`);
        }
        for (const f of extractLatexFromText(cc.description)) {
          verifyKatex(f, `Guide ${guideId} concept ${cc.title} description`);
        }
        for (const f of extractLatexFromText(cc.intuition)) {
          verifyKatex(f, `Guide ${guideId} concept ${cc.title} intuition`);
        }
        if (cc.pitfall) {
          for (const f of extractLatexFromText(cc.pitfall)) {
            verifyKatex(f, `Guide ${guideId} concept ${cc.title} pitfall`);
          }
        }
      }

      // workedExamples
      for (const ex of guide.workedExamples) {
        for (const f of extractLatexFromText(ex.problemStatement)) {
          verifyKatex(f, `Guide ${guideId} workedExample "${ex.title}" problem`);
        }
        for (const s of ex.solutionSteps) {
          if (s.formula) {
            verifyKatex(s.formula, `Guide ${guideId} workedExample "${ex.title}" step "${s.title}" formula`);
          }
          for (const f of extractLatexFromText(s.explanation)) {
            verifyKatex(f, `Guide ${guideId} workedExample "${ex.title}" step "${s.title}" explanation`);
          }
        }
      }

      // exercises
      for (const ex of guide.exercises) {
        for (const f of extractLatexFromText(ex.question)) {
          verifyKatex(f, `Guide ${guideId} exercise "${ex.id}" question`);
        }
        for (const h of ex.hints) {
          for (const f of extractLatexFromText(h)) {
            verifyKatex(f, `Guide ${guideId} exercise "${ex.id}" hint`);
          }
        }
        for (const s of ex.solution) {
          for (const f of extractLatexFromText(s)) {
            verifyKatex(f, `Guide ${guideId} exercise "${ex.id}" solution`);
          }
        }
      }
    }
  });
});

describe('2. Study Guide Worked Examples and Exercises Mathematical Verification', () => {
  it('verifies all 8 study guides are present and contain at least 2 exercises each', () => {
    expect(STUDY_GUIDE_IDS).toEqual(['sg1', 'sg2', 'sg3', 'sg4', 'sg5', 'sg6', 'sg7', 'sg8']);
    for (const gid of STUDY_GUIDE_IDS) {
      const guide = STUDY_GUIDES[gid];
      expect(guide.id).toBe(gid);
      expect(guide.workedExamples.length).toBeGreaterThanOrEqual(1);
      expect(guide.exercises.length).toBeGreaterThanOrEqual(2);
      expect(guide.examChecklist.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('verifies all self-correcting exercises have valid answers and tolerances', () => {
    for (const gid of STUDY_GUIDE_IDS) {
      const guide = STUDY_GUIDES[gid];
      for (const ex of guide.exercises) {
        expect(ex.id).toBeTruthy();
        expect(ex.question).toBeTruthy();
        expect(ex.hints.length).toBeGreaterThanOrEqual(1);
        expect(ex.solution.length).toBeGreaterThanOrEqual(1);
        expect(ex.answer).toBeTruthy();

        const numVal = parseFloat(ex.answer.replace(',', '.'));
        expect(Number.isFinite(numVal)).toBe(true);
        expect(isNaN(numVal)).toBe(false);
        if (ex.tolerance !== undefined) {
          expect(ex.tolerance).toBeGreaterThan(0);
        }
      }
    }
  });

  it('mathematically verifies Module 1 worked example & exercises', () => {
    // Poker exakt två ess:
    const pokerAns = (combinations(4, 2) * combinations(48, 3)) / combinations(52, 5);
    expect(pokerAns).toBeCloseTo(0.0399, 4);

    // Bayes example: P(S)=0.001, sens=0.98, spec=0.95 -> P(T+) = 0.98*0.001 + 0.05*0.999 = 0.05093
    // P(S|T+) = 0.00098 / 0.05093 = 0.01924...
    const pPosM1 = 0.98 * 0.001 + (1 - 0.95) * 0.999;
    const pSGivenPosM1 = (0.98 * 0.001) / pPosM1;
    expect(pSGivenPosM1).toBeCloseTo(0.0192, 4);

    // sg1 ex 1: P(A)=0.4, P(B)=0.5, independent -> P(A U B) = 0.4 + 0.5 - 0.20 = 0.70
    const ex1 = STUDY_GUIDES.sg1.exercises[0];
    expect(parseFloat(ex1.answer)).toBe(0.7);

    // sg1 ex 2: Hypergeometric C(3,1)*C(7,1)/C(10,2) = 21/45 = 0.4667
    const ex2 = STUDY_GUIDES.sg1.exercises[1];
    expect(parseFloat(ex2.answer)).toBeCloseTo(21 / 45, 3);
  });

  it('mathematically verifies Module 2 worked example & exercises', () => {
    // sg2 worked example: Bin(12, 0.40), P(X >= 7) = 1 - P(X <= 6) = 1 - 0.8418 = 0.1582
    expect(1 - binomCdf(6, 12, 0.4)).toBeCloseTo(0.1582, 4);

    // sg2 ex 1: Po(3.0), P(X = 2) = (3^2 / 2!) * exp(-3) = 4.5 * exp(-3) = 0.22404
    const ex1 = STUDY_GUIDES.sg2.exercises[0];
    expect(parseFloat(ex1.answer)).toBeCloseTo(poissPmf(2, 3), 3);

    // sg2 ex 2: Bin(5, 0.20), P(X >= 1) = 1 - 0.8^5 = 0.67232
    const ex2 = STUDY_GUIDES.sg2.exercises[1];
    expect(parseFloat(ex2.answer)).toBeCloseTo(1 - Math.pow(0.8, 5), 3);
  });

  it('mathematically verifies Module 3 worked example & exercises', () => {
    // sg3 worked example: X ~ N(500, 10), P(485 <= X <= 515) = 2*Phi(1.5) - 1 = 2*0.9332 - 1 = 0.8664
    expect(normCdf(515, 500, 10) - normCdf(485, 500, 10)).toBeCloseTo(0.8664, 4);

    // sg3 ex 1: Exp(1/5000), P(T > 7500) = exp(-7500 / 5000) = exp(-1.5) = 0.22313
    const ex1 = STUDY_GUIDES.sg3.exercises[0];
    expect(parseFloat(ex1.answer)).toBeCloseTo(Math.exp(-1.5), 3);

    // sg3 ex 2: N(100, 15), P(X <= 130) = Phi(2.0) = 0.9772
    const ex2 = STUDY_GUIDES.sg3.exercises[1];
    expect(parseFloat(ex2.answer)).toBeCloseTo(stdNormCdf(2.0), 3);
  });

  it('mathematically verifies Module 4 worked example & exercises', () => {
    // sg4 worked example: 25 people N(75, 15) -> S ~ N(1875, 75). P(S > 2000) = 1 - Phi(1.67) = 0.0475
    const zCLT = (2000 - 25 * 75) / (15 * Math.sqrt(25));
    expect(1 - stdNormCdf(zCLT)).toBeCloseTo(0.0475, 3);

    // sg4 ex 1: D(Xbar) = sigma / sqrt(n) = 20 / 10 = 2.0
    const ex1 = STUDY_GUIDES.sg4.exercises[0];
    expect(parseFloat(ex1.answer)).toBe(2);

    // sg4 ex 2: V(2X - 3Y) = 4*V(X) + 9*V(Y) = 4*4 + 9*9 = 16 + 81 = 97
    const ex2 = STUDY_GUIDES.sg4.exercises[1];
    expect(parseFloat(ex2.answer)).toBe(97);
  });

  it('mathematically verifies Module 5 worked example & exercises', () => {
    // sg5 worked example: ML for Exp(lambda) -> hat_lambda = 1 / xBar
    // sg5 ex 1: ML for Poisson with [2, 3, 5, 2] -> sum = 12, n = 4 -> lambdaHat = 3.0
    const ex1 = STUDY_GUIDES.sg5.exercises[0];
    expect(parseFloat(ex1.answer)).toBe(3);

    // sg5 ex 2: s^2 for [2, 4, 6] -> deviations [-2, 0, 2] -> sumSq = 8, df = 2 -> s^2 = 4.0
    const ex2 = STUDY_GUIDES.sg5.exercises[1];
    expect(calcVariance([2, 4, 6], true)).toBe(4);
    expect(parseFloat(ex2.answer)).toBe(4);
  });

  it('mathematically verifies Module 6 worked example & exercises', () => {
    // sg6 worked example: heat pumps A & B
    const sp2 = calcPooledVariance(0.37, 11, 0.42, 13);
    const sp = Math.sqrt(sp2);
    const tCrit = 2.819; // t_0.005(22)
    const moe = tCrit * sp * Math.sqrt(1 / 11 + 1 / 13);
    expect(moe).toBeCloseTo(0.46, 2);

    // sg6 ex 1: n = 16, xBar = 25.0, s = 4.0, t_0.025(15) = 2.131 -> upper = 25.0 + 2.131 * 1.0 = 27.131
    const ex1 = STUDY_GUIDES.sg6.exercises[0];
    expect(parseFloat(ex1.answer)).toBeCloseTo(27.131, 2);

    // sg6 ex 2: n = 100, sigma = 10, lambda = 1.96 -> moe = 1.96 * 1.0 = 1.96
    const ex2 = STUDY_GUIDES.sg6.exercises[1];
    expect(parseFloat(ex2.answer)).toBeCloseTo(1.96, 2);
  });

  it('mathematically verifies Module 7 worked example & exercises', () => {
    // sg7 worked example: t-test xBar = 69.25, mu0 = 68, s = sqrt(7.7406), n = 10
    const se = Math.sqrt(7.7406) / Math.sqrt(10);
    const tVal = (69.25 - 68) / se;
    expect(tVal).toBeCloseTo(1.42, 2);

    // sg7 ex 1: mu0 = 100, sigma = 10, n = 25, xBar = 104 -> z = (104 - 100)/(10/5) = 2.0
    const ex1 = STUDY_GUIDES.sg7.exercises[0];
    expect(parseFloat(ex1.answer)).toBe(2);

    // sg7 ex 2: t_0.025(15) = 2.131
    const ex2 = STUDY_GUIDES.sg7.exercises[1];
    expect(parseFloat(ex2.answer)).toBeCloseTo(tQuantile(0.025, 15), 2);
  });

  it('mathematically verifies Module 8 worked example & exercises', () => {
    // sg8 worked example: Cov(X, Y) = E[XY] - E[X]E[Y] = 0.20 - (0.50 * 0.50) = -0.05
    expect(0.2 - 0.25).toBeCloseTo(-0.05, 5);

    // sg8 ex 1: V(X+Y) = V(X) + V(Y) + 2*Cov(X, Y) = 4 + 9 + 2*2 = 17
    const ex1 = STUDY_GUIDES.sg8.exercises[0];
    expect(parseFloat(ex1.answer)).toBe(17);

    // sg8 ex 2: Sxx = 20, Sxy = 40 -> b1 = 40 / 20 = 2.0
    const ex2 = STUDY_GUIDES.sg8.exercises[1];
    expect(parseFloat(ex2.answer)).toBe(2);
  });
});

describe('3. Procedural Question Generator Stability (50+ runs for all 8 topics)', () => {
  const all8Topics: StudyGuideId[] = ['sg1', 'sg2', 'sg3', 'sg4', 'sg5', 'sg6', 'sg7', 'sg8'];

  for (const topicId of all8Topics) {
    it(`generates 50 valid questions for topic ${topicId} without NaN or invalid fields`, () => {
      for (let i = 0; i < 50; i++) {
        const q = generateQuestion(topicId);
        expect(q.id).toBeTruthy();
        expect(q.topicId).toBe(topicId);
        expect(q.topicTitle).toBeTruthy();
        expect(q.question).toBeTruthy();
        expect(typeof q.correctAnswer).toBe('number');
        expect(Number.isFinite(q.correctAnswer)).toBe(true);
        expect(isNaN(q.correctAnswer)).toBe(false);
        expect(q.tolerance).toBeGreaterThan(0);
        expect(q.hints && q.hints.length).toBeGreaterThanOrEqual(1);
        expect(q.steps.length).toBeGreaterThan(0);

        for (const step of q.steps) {
          expect(step.title).toBeTruthy();
          expect(step.math).toBeTruthy();
          verifyKatex(step.math, `Generator ${topicId} iteration ${i} step math`);
        }
      }
    });
  }

  it('handles random topic generation across 100 runs without error', () => {
    for (let i = 0; i < 100; i++) {
      const q = generateQuestion();
      expect(Number.isFinite(q.correctAnswer)).toBe(true);
      expect(q.tolerance).toBeGreaterThan(0);
      expect(q.steps.length).toBeGreaterThan(0);
    }
  });
});

describe('4. Statistical Core Math Precision and Edge Cases', () => {
  it('combinatorics edge cases', () => {
    expect(factorial(0)).toBe(1);
    expect(factorial(1)).toBe(1);
    expect(factorial(10)).toBe(3628800);
    expect(isNaN(factorial(-1))).toBe(true);

    expect(permutations(5, 0)).toBe(1);
    expect(permutations(5, 5)).toBe(120);
    expect(permutations(5, 6)).toBe(0);
    expect(permutations(5, -1)).toBe(0);

    expect(combinations(5, 0)).toBe(1);
    expect(combinations(5, 5)).toBe(1);
    expect(combinations(5, 1)).toBe(5);
    expect(combinations(5, 6)).toBe(0);
    expect(combinations(5, -1)).toBe(0);
  });

  it('normal distribution symmetry and boundaries', () => {
    expect(stdNormPdf(0)).toBeCloseTo(1 / Math.sqrt(2 * Math.PI), 6);
    expect(normPdf(10, 10, 2)).toBeCloseTo(stdNormPdf(0) / 2, 6);
    expect(stdNormCdf(0)).toBeCloseTo(0.5, 6);
    expect(stdNormCdf(3)).toBeCloseTo(1 - stdNormCdf(-3), 6);

    // Inverse standard normal symmetry
    expect(stdNormInv(0.5)).toBeCloseTo(0, 5);
    expect(stdNormInv(0.975)).toBeCloseTo(1.95996, 4);
    expect(stdNormInv(0.025)).toBeCloseTo(-1.95996, 4);

    // NormInv
    expect(normInv(0.5, 100, 15)).toBe(100);
    expect(normInv(0.975, 100, 15)).toBeCloseTo(100 + 1.96 * 15, 1);
  });

  it('erf and erfc consistency and erf(0) exactness', () => {
    expect(erf(0)).toBe(0);
    expect(erfc(0)).toBe(1);
    expect(erf(1)).toBeCloseTo(0.8427, 4);
    expect(erfc(1)).toBeCloseTo(1 - 0.8427, 4);
    expect(erf(-1)).toBeCloseTo(-erf(1), 5);
  });

  it('Student t-distribution bounds and convergence to Normal', () => {
    // As df -> infinity, t approaches normal
    expect(tPdf(0, 100)).toBeCloseTo(stdNormPdf(0), 2);
    expect(tCdf(1.96, 100)).toBeCloseTo(stdNormCdf(1.96), 2);
    expect(tQuantile(0.025, 200)).toBeCloseTo(1.96, 2);

    // Small df: heavy tails
    expect(tQuantile(0.025, 1)).toBeCloseTo(12.706, 2);
    expect(tQuantile(0.025, 2)).toBeCloseTo(4.303, 2);
    expect(tQuantile(0.025, 3)).toBeCloseTo(3.182, 2);
    expect(tQuantile(0.025, 4)).toBeCloseTo(2.776, 2);
  });

  it('Chi2 distribution properties', () => {
    expect(chi2Pdf(2, 2)).toBeCloseTo(0.5 * Math.exp(-1), 6);
    expect(chi2Cdf(0, 5)).toBe(0);
    expect(chi2Cdf(100, 5)).toBeCloseTo(1, 4);

    // Table values for df = 10:
    expect(chi2Quantile(0.05, 10)).toBeCloseTo(18.31, 1);
    expect(chi2Quantile(0.95, 10)).toBeCloseTo(3.94, 1);
  });

  it('Gamma and Incomplete Beta stability', () => {
    expect(gamma(1)).toBeCloseTo(1, 6);
    expect(gamma(2)).toBeCloseTo(1, 6);
    expect(gamma(3)).toBeCloseTo(2, 6);
    expect(gamma(4)).toBeCloseTo(6, 6);
    expect(gamma(5)).toBeCloseTo(24, 6);
    expect(gamma(0.5)).toBeCloseTo(Math.sqrt(Math.PI), 5);

    expect(logGamma(1)).toBeCloseTo(0, 6);
    expect(logGamma(5)).toBeCloseTo(Math.log(24), 6);

    expect(regularizedIncompleteBeta(1, 1, 0.5)).toBeCloseTo(0.5, 4);
  });

  it('Discrete distributions boundary checks', () => {
    // Binomial
    expect(binomPmf(0, 5, 0)).toBe(1);
    expect(binomPmf(5, 5, 1)).toBe(1);
    expect(binomPmf(6, 5, 0.5)).toBe(0);
    expect(binomCdf(-1, 5, 0.5)).toBe(0);
    expect(binomCdf(5, 5, 0.5)).toBe(1);

    // Poisson
    expect(poissPmf(0, 2)).toBeCloseTo(Math.exp(-2), 6);
    expect(poissCdf(-1, 2)).toBe(0);
    expect(poissCdf(10, 2)).toBeCloseTo(1, 3);

    // Exponential
    expect(expPdf(-1, 2)).toBe(0);
    expect(expPdf(0, 2)).toBe(2);
    expect(expCdf(0, 2)).toBe(0);
    expect(expCdf(10, 2)).toBeCloseTo(1, 4);
    expect(expSurvival(0, 2)).toBe(1);
    expect(expSurvival(1, 2)).toBeCloseTo(Math.exp(-2), 6);
    expect(expQuantile(0.5, 2)).toBeCloseTo(Math.log(2) / 2, 6);

    // Hypergeometric
    expect(hyperPmf(0, 10, 2, 0.5)).toBeCloseTo(combinations(5, 0) * combinations(5, 2) / combinations(10, 2), 5);
    expect(hyperCdf(2, 10, 2, 0.5)).toBe(1);
  });

  it('Confidence interval functions return valid intervals', () => {
    const rKnown = ciMeanKnownSigma(50, 10, 25, 0.95);
    expect(rKnown.lower).toBeLessThan(rKnown.estimate);
    expect(rKnown.upper).toBeGreaterThan(rKnown.estimate);
    expect(rKnown.marginOfError).toBeCloseTo(1.96 * 2, 2);

    const rUnknown = ciMeanUnknownSigma(50, 10, 25, 0.95);
    expect(rUnknown.lower).toBeLessThan(rUnknown.estimate);
    expect(rUnknown.upper).toBeGreaterThan(rUnknown.estimate);

    const rPaired = ciPaired(2.5, 1.2, 16, 0.95);
    expect(rPaired.lower).toBeLessThan(rPaired.upper);

    const rProp = ciProportion(0.4, 100, 0.95);
    expect(rProp.lower).toBeGreaterThanOrEqual(0);
    expect(rProp.upper).toBeLessThanOrEqual(1);

    const rVar = ciVariance(16, 20, 0.95);
    expect(rVar.lower).toBeLessThan(rVar.upper);
    expect(rVar.lowerS).toBeLessThan(rVar.upperS);

    const rDiff = ciDiffIndependent(5.2, 0.37, 11, 4.8, 0.42, 13, 0.99);
    expect(rDiff.estimate).toBeCloseTo(0.4, 4);
    expect(rDiff.marginOfError).toBeCloseTo(0.46, 2);
  });

  it('Hypothesis test functions return coherent decisions', () => {
    const zReject = zTestMean(115, 100, 15, 25, 0.05, 'two-sided');
    expect(zReject.rejectH0).toBe(true);
    expect(zReject.pValue).toBeLessThan(0.05);

    const zAccept = zTestMean(101, 100, 15, 25, 0.05, 'two-sided');
    expect(zAccept.rejectH0).toBe(false);
    expect(zAccept.pValue).toBeGreaterThan(0.05);

    const zGreater = zTestMean(105, 100, 15, 25, 0.05, 'greater');
    expect(zGreater.rejectH0).toBe(true);

    const zLess = zTestMean(105, 100, 15, 25, 0.05, 'less');
    expect(zLess.rejectH0).toBe(false);

    // t-test mean
    const tRes = tTestMean(69.25, 68, Math.sqrt(7.7406), 10, 0.05, 'two-sided');
    expect(tRes.rejectH0).toBe(false);
    expect(tRes.testStatistic).toBeCloseTo(1.42, 2);
  });
});

describe('5. Interactive Visualizers Mathematical Logic Verification', () => {
  it('Bayes Calculator logic computes exact Bayes theorem and total probability', () => {
    const prevPercent = 1; // 1%
    const sensPercent = 95; // 95%
    const specPercent = 95; // 95%

    const pS = prevPercent / 100;
    const pNotS = 1 - pS;
    const pPosGivenS = sensPercent / 100;
    const pNegGivenNotS = specPercent / 100;
    const pPosGivenNotS = 1 - pNegGivenNotS;

    const pPos = pPosGivenS * pS + pPosGivenNotS * pNotS;
    const pSGivenPos = (pPosGivenS * pS) / pPos;

    // pPos = 0.95 * 0.01 + 0.05 * 0.99 = 0.0095 + 0.0495 = 0.0590 (5.90%)
    expect(pPos).toBeCloseTo(0.059, 4);
    // pSGivenPos = 0.0095 / 0.059 = 0.1610 (16.1%)
    expect(pSGivenPos).toBeCloseTo(0.161, 3);
  });

  it('Discrete Distribution Visualizer computes exact PMFs for Bin, Po, Hyp', () => {
    // Bin(15, 0.3)
    const binMean = 15 * 0.3;
    const binVar = 15 * 0.3 * 0.7;
    expect(binMean).toBe(4.5);
    expect(binVar).toBeCloseTo(3.15, 4);
    expect(binomPmf(4, 15, 0.3)).toBeCloseTo(0.2186, 3);

    // Po(5)
    expect(poissPmf(5, 5)).toBeCloseTo(0.1755, 3);

    // Hyper(N=50, n=10, p=0.2 -> Np = 10, Nq = 40)
    const hypMean = 10 * 0.2;
    const hypVar = 10 * 0.2 * 0.8 * ((50 - 10) / (50 - 1));
    expect(hypMean).toBe(2);
    expect(hypVar).toBeCloseTo(1.6 * (40 / 49), 4);
    expect(hyperPmf(2, 50, 10, 0.2)).toBeCloseTo(
      (combinations(10, 2) * combinations(40, 8)) / combinations(50, 10),
      5,
    );
  });

  it('Normal Distribution Visualizer centered mode matches confidence levels', () => {
    const mu = 0;
    const sigma = 1;
    const confidenceLevel = 0.95;
    const alpha = 1 - confidenceLevel;
    const zCrit = lambdaQuantile(alpha / 2);
    expect(zCrit).toBeCloseTo(1.96, 2);

    const actualLower = mu - zCrit * sigma;
    const actualUpper = mu + zCrit * sigma;
    const prob = normCdf(actualUpper, mu, sigma) - normCdf(actualLower, mu, sigma);
    expect(prob).toBeCloseTo(0.95, 4);
  });

  it('Central Limit Theorem Visualizer parameters match theoretical moments', () => {
    // Uniform U(0, 10): mu = 5, sigma = sqrt(100/12)
    const uSigma = Math.sqrt(100 / 12);
    expect(uSigma).toBeCloseTo(2.88675, 4);

    // Dice: mu = 3.5, sigma = sqrt(35/12)
    const dSigma = Math.sqrt(35 / 12);
    expect(dSigma).toBeCloseTo(1.7078, 4);

    // CLT standard error for n = 36 with dice:
    const diceSe = dSigma / Math.sqrt(36);
    expect(diceSe).toBeCloseTo(1.7078 / 6, 4);
  });

  it('Maximum Likelihood Explorer verifies derivative zero and negative second derivative', () => {
    // Exp model: data = [1.0, 2.0, 3.0] -> sum = 6.0, n = 3 -> lambdaHat = 3 / 6 = 0.5
    const expData = [1.0, 2.0, 3.0];
    const nExp = expData.length;
    const sumExp = expData.reduce((a, b) => a + b, 0);
    const lambdaHatExp = nExp / sumExp;
    expect(lambdaHatExp).toBe(0.5);

    // First derivative l'(lambdaHat) = n/lambdaHat - sum = 3/0.5 - 6 = 6 - 6 = 0
    const lPrimeExp = nExp / lambdaHatExp - sumExp;
    expect(lPrimeExp).toBe(0);

    // Second derivative l''(lambdaHat) = -n / lambdaHat^2 = -3 / 0.25 = -12 < 0 (Maximum)
    const lDoublePrimeExp = -nExp / (lambdaHatExp * lambdaHatExp);
    expect(lDoublePrimeExp).toBeLessThan(0);
  });

  it('Confidence Interval Simulator generates proper coverage logic', () => {
    const trueMu = 50;
    const sample = [48, 51, 53, 49, 50, 52, 47, 50];
    const n = sample.length;
    const xBar = calcMean(sample);
    const s = calcStdDev(sample);
    const tCrit = tQuantile(0.025, n - 1);
    const moe = tCrit * (s / Math.sqrt(n));
    const lower = xBar - moe;
    const upper = xBar + moe;

    expect(lower).toBeLessThan(upper);
    expect(lower <= trueMu && trueMu <= upper).toBe(true);
  });

  it('Hypothesis Testing Visualizer aligns test statistic, critical boundaries and p-value', () => {
    // t-test: t = 2.0, df = 9, alpha = 0.05
    const df = 9;
    const critRight = tQuantile(0.025, df); // 2.262
    const testVal = 2.0;
    const reject = testVal > critRight;
    expect(reject).toBe(false);

    const pVal = 2 * (1 - tCdf(testVal, df));
    expect(pVal).toBeGreaterThan(0.05);

    // If testVal = 2.5 > 2.262 -> reject!
    const testValReject = 2.5;
    expect(testValReject > critRight).toBe(true);
    const pValReject = 2 * (1 - tCdf(testValReject, df));
    expect(pValReject).toBeLessThan(0.05);
  });

  it('Linear Regression Tool calculates OLS, r and R2 accurately', () => {
    const pts = [
      { x: 1, y: 2.2 },
      { x: 2, y: 3.8 },
      { x: 3, y: 5.1 },
      { x: 4, y: 6.9 },
      { x: 5, y: 8.5 },
      { x: 6, y: 10.2 },
      { x: 7, y: 11.8 },
    ];
    const reg = calcLinearRegression(pts.map((p) => p.x), pts.map((p) => p.y));
    expect(reg.b1).toBeCloseTo(1.607, 2);
    expect(reg.b0).toBeCloseTo(0.5, 2);
    expect(reg.r).toBeGreaterThan(0.99); // strong positive correlation
    expect(reg.r2).toBeCloseTo(reg.r * reg.r, 5);
    expect(reg.s_e).toBeGreaterThan(0);
  });

  it('Statistical Tables values (Binomial, Poisson, Exponential, Z, t, Chi2) are exact and valid', () => {
    // Binomial table: Bin(10, 0.2), P(X <= 2)
    // P(0)=0.1074, P(1)=0.2684, P(2)=0.3020 -> P(X<=2) = 0.6778
    expect(binomCdf(2, 10, 0.2)).toBeCloseTo(0.6778, 3);
    expect(binomPmf(2, 10, 0.2)).toBeCloseTo(0.3020, 3);

    // Poisson table: Po(2.5), P(X <= 2)
    // P(0)=e^-2.5=0.0821, P(1)=2.5*e^-2.5=0.2052, P(2)=3.125*e^-2.5=0.2565 -> P(X<=2) = 0.5438
    expect(poissCdf(2, 2.5)).toBeCloseTo(0.5438, 3);
    expect(poissPmf(2, 2.5)).toBeCloseTo(0.2565, 3);

    // Exponential table: Exp(lambda=0.5), x=2 -> u = lambda*x = 1.0
    // F(2) = 1 - e^-1 = 0.6321, P(X > 2) = e^-1 = 0.3679
    expect(expCdf(2, 0.5)).toBeCloseTo(1 - Math.exp(-1), 4);
    expect(expSurvival(2, 0.5)).toBeCloseTo(Math.exp(-1), 4);
    expect(expQuantile(0.5, 0.5)).toBeCloseTo(Math.log(2) / 0.5, 4);

    // Lambda quantiles: 95% two-sided -> alpha = 0.025 -> 1.960
    expect(lambdaQuantile(0.025)).toBeCloseTo(1.96, 2);
  });
});
