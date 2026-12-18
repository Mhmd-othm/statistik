import {
  binomCdf,
  binomPmf,
  calcMean,
  calcPooledVariance,
  calcVariance,
  ciDiffIndependent,
  ciMeanKnownSigma,
  ciMeanUnknownSigma,
  ciPaired,
  ciProportion,
  ciVariance,
  combinations,
  expCdf,
  expQuantile,
  expSurvival,
  lambdaQuantile,
  normCdf,
  normInv,
  permutations,
  poissCdf,
  poissPmf,
  stdNormCdf,
  tQuantile,
  tTestMean,
  zTestMean,
} from './statsCore.ts';
import type { GeneratedQuestion, QuestionDifficulty, StudyGuideId } from './types.ts';

let questionCounter = 0;

function nextId(tag: string): string {
  questionCounter += 1;
  return `q_${Date.now()}_${questionCounter}_${tag}`;
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randChoice<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function roundTo(val: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round((val + Number.EPSILON) * factor) / factor;
}

function fmtSigned(val: number, decimals = 2): string {
  const r = roundTo(val, decimals);
  return r >= 0 ? `+ ${r}` : `- ${Math.abs(r)}`;
}

export interface QuestionTemplate {
  templateId: string;
  topicId: StudyGuideId;
  difficulty: QuestionDifficulty;
  label: string;
  generate: () => GeneratedQuestion;
}

export const QUESTION_TEMPLATES: readonly QuestionTemplate[] = [
  // =========================================================================
  // MODUL 1 (sg1): Sannolikhetsteori & Kombinatorik
  // =========================================================================
  {
    templateId: 'sg1_grund_union',
    topicId: 'sg1',
    difficulty: 'Grund',
    label: 'Additionssatsen & oberoende händelser',
    generate: (): GeneratedQuestion => {
      const mode = randChoice(['independent_union', 'given_intersection', 'complement_union'] as const);
      if (mode === 'independent_union') {
        const pA = randChoice([0.2, 0.25, 0.3, 0.35, 0.4, 0.5, 0.6]);
        const pB = randChoice([0.2, 0.3, 0.4, 0.45, 0.5, 0.6]);
        const pAB = roundTo(pA * pB, 4);
        const ans = roundTo(pA + pB - pAB, 4);
        const context = randChoice([
          'Två oberoende sensorer $A$ och $B$ övervakar en maskin. Sannolikheten att sensor $A$ larmar är',
          'Två oberoende händelser $A$ och $B$ har sannolikheterna',
          'Två fristående reservsystem $A$ och $B$ aktiveras oberoende av varandra med sannolikheterna',
        ]);
        const qText =
          context.includes('larmar')
            ? `${context} $P(A) = ${pA}$ och att sensor $B$ larmar är $P(B) = ${pB}$. Vad är sannolikheten att minst en av sensorerna larmar, dvs $P(A \\cup B)$?`
            : `${context} $P(A) = ${pA}$ och $P(B) = ${pB}$. Beräkna sannolikheten för unionen $P(A \\cup B)$.`;

        return {
          id: nextId('sg1_union_ind'),
          templateId: 'sg1_grund_union',
          topicId: 'sg1',
          topicTitle: 'Sannolikhetsteori: Additionssatsen & oberoende',
          difficulty: 'Grund',
          question: qText,
          givenValues: { mode, pA, pB, pAB },
          correctAnswer: ans,
          tolerance: 0.005,
          unit: 'sannolikhet (0–1)',
          hints: [
            'Eftersom $A$ och $B$ är oberoende gäller $P(A \\cap B) = P(A) \\cdot P(B)$.',
            'Använd additionssatsen: $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$.',
          ],
          steps: [
            {
              title: 'Snitt för oberoende händelser',
              math: `P(A \\cap B) = P(A) \\cdot P(B) = ${pA} \\cdot ${pB} = ${pAB}`,
              explanation: 'Oberoende gör att sannolikheten för att båda inträffar blir produkten.',
            },
            {
              title: 'Tillämpa additionssatsen',
              math: `P(A \\cup B) = ${pA} + ${pB} - ${pAB} = ${ans}`,
              explanation: 'Dra bort snittet så att överlappet inte räknas dubbelt.',
            },
          ],
        };
      }

      const pA = randChoice([0.35, 0.4, 0.45, 0.5, 0.55, 0.6]);
      const pB = randChoice([0.3, 0.35, 0.4, 0.45, 0.5]);
      const minAB = Math.min(pA, pB);
      const maxOverlap = roundTo(minAB - 0.1, 2);
      const minOverlap = Math.max(0.05, roundTo(pA + pB - 0.95, 2));
      const candidates = [0.05, 0.1, 0.15, 0.2, 0.25].filter((v) => v >= minOverlap && v <= maxOverlap);
      const pAB = randChoice(candidates.length > 0 ? candidates : [roundTo(minOverlap, 2)]);
      const pUnion = roundTo(pA + pB - pAB, 4);

      if (mode === 'given_intersection') {
        return {
          id: nextId('sg1_union_gen'),
          templateId: 'sg1_grund_union',
          topicId: 'sg1',
          topicTitle: 'Sannolikhetsteori: Additionssatsen',
          difficulty: 'Grund',
          question: `För två händelser $A$ och $B$ gäller att $P(A) = ${pA}$, $P(B) = ${pB}$ och $P(A \\cap B) = ${pAB}$. Beräkna sannolikheten $P(A \\cup B)$.`,
          givenValues: { mode, pA, pB, pAB },
          correctAnswer: pUnion,
          tolerance: 0.005,
          unit: 'sannolikhet (0–1)',
          hints: [
            'Använd den allmänna additionssatsen $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$.',
          ],
          steps: [
            {
              title: 'Allmänna additionssatsen',
              math: `P(A \\cup B) = P(A) + P(B) - P(A \\cap B) = ${pA} + ${pB} - ${pAB} = ${pUnion}`,
              explanation: 'Subtrahera snittet för att undvika dubbelräkning.',
            },
          ],
        };
      }

      const ans = roundTo(1 - pUnion, 4);
      return {
        id: nextId('sg1_union_comp'),
        templateId: 'sg1_grund_union',
        topicId: 'sg1',
        topicTitle: 'Sannolikhetsteori: Komplement & union',
        difficulty: 'Grund',
        question: `För två händelser $A$ och $B$ gäller $P(A) = ${pA}$, $P(B) = ${pB}$ och $P(A \\cap B) = ${pAB}$. Vad är sannolikheten att varken $A$ eller $B$ inträffar, dvs $P((A \\cup B)^c)$?`,
        givenValues: { mode, pA, pB, pAB },
        correctAnswer: ans,
        tolerance: 0.005,
        unit: 'sannolikhet (0–1)',
        hints: [
          'Beräkna först $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$.',
          'Använd sedan komplementregeln: $P((A \\cup B)^c) = 1 - P(A \\cup B)$.',
        ],
        steps: [
          {
            title: 'Beräkna unionen',
            math: `P(A \\cup B) = ${pA} + ${pB} - ${pAB} = ${pUnion}`,
            explanation: 'Sannolikheten att minst en av händelserna inträffar.',
          },
          {
            title: 'Använd komplementregeln',
            math: `P((A \\cup B)^c) = 1 - P(A \\cup B) = 1 - ${pUnion} = ${ans}`,
            explanation: 'Sannolikheten att ingen av händelserna inträffar.',
          },
        ],
      };
    },
  },
  {
    templateId: 'sg1_grund_combinatorics',
    topicId: 'sg1',
    difficulty: 'Grund',
    label: 'Kombinatorik: Kombinationer & Permutationer',
    generate: (): GeneratedQuestion => {
      const mode = randChoice(['comb', 'perm'] as const);
      if (mode === 'comb') {
        const n = randInt(6, 12);
        const k = randInt(2, Math.min(4, n - 2));
        const ans = combinations(n, k);
        const scenario = randChoice([
          `En projektgrupp ska väljas ut bland ${n} studenter. Hur många olika grupper om ${k} studenter kan bildas (ordningen saknar betydelse)?`,
          `Från ett lager med ${n} unika sensorer ska ${k} stycken väljas ut för testning. På hur många sätt kan urvalet göras utan hänsyn till ordning?`,
          `På hur många sätt kan en kommitté med ${k} medlemmar väljas ut bland ${n} kandidater?`,
        ]);
        return {
          id: nextId('sg1_comb'),
          templateId: 'sg1_grund_combinatorics',
          topicId: 'sg1',
          topicTitle: 'Kombinatorik: Kombinationer',
          difficulty: 'Grund',
          question: scenario,
          givenValues: { mode, n, k },
          correctAnswer: ans,
          tolerance: 0.1,
          unit: 'antal sätt (heltal)',
          hints: [
            'När ordningen saknar betydelse och inget objekt återläggs används kombinationer.',
            `Formeln är $\\binom{n}{k} = \\frac{n!}{k!(n - k)!}$ med $n = ${n}$ och $k = ${k}$.`,
          ],
          steps: [
            {
              title: 'Kombinationer utan återläggning',
              math: `\\binom{${n}}{${k}} = \\frac{${n}!}{${k}!(${n} - ${k})!} = \\frac{${n}!}{${k}! \\cdot ${n - k}!} = ${ans}`,
              explanation: 'Eftersom ordningen inte spelar roll dividerar vi med $k!$.',
            },
          ],
        };
      }

      const n = randInt(5, 9);
      const k = randInt(2, 3);
      const ans = permutations(n, k);
      const roleText =
        k === 2
          ? 'ordförande och kassör'
          : 'ordförande, sekreterare och kassör';
      const scenario = randChoice([
        `Bland ${n} kandidater ska ${k} olika poster (${roleText}) tillsättas, och ingen får ha mer än en post. På hur många sätt kan detta göras?`,
        `I en tävling med ${n} deltagare ska de ${k} främsta placeringarna (1:a till ${k}:e plats) fördelas. Hur många olika utfall är möjliga?`,
      ]);
      return {
        id: nextId('sg1_perm'),
        templateId: 'sg1_grund_combinatorics',
        topicId: 'sg1',
        topicTitle: 'Kombinatorik: Permutationer',
        difficulty: 'Grund',
        question: scenario,
        givenValues: { mode, n, k },
        correctAnswer: ans,
        tolerance: 0.1,
        unit: 'antal sätt (heltal)',
        hints: [
          'Här spelar ordningen roll (olika poster eller placeringar), så använd permutationer.',
          `Formeln är $P(n, k) = \\frac{n!}{(n - k)!}$ med $n = ${n}$ och $k = ${k}$.`,
        ],
        steps: [
          {
            title: 'Permutationer (ordning har betydelse)',
            math: `P(${n}, ${k}) = \\frac{${n}!}{(${n} - ${k})!} = ${Array.from({ length: k }, (_, i) => n - i).join(' \\cdot ')} = ${ans}`,
            explanation: 'Antalet val minskar med ett för varje tillsatt plats.',
          },
        ],
      };
    },
  },
  {
    templateId: 'sg1_medel_conditional',
    topicId: 'sg1',
    difficulty: 'Medel',
    label: 'Betingad sannolikhet P(A|B) och P(A|B^c)',
    generate: (): GeneratedQuestion => {
      const pA = randChoice([0.3, 0.35, 0.4, 0.45, 0.5]);
      const pB = randChoice([0.25, 0.3, 0.4, 0.5, 0.6]);
      const minAB = Math.max(0.05, roundTo(pA + pB - 0.95, 2));
      const maxAB = roundTo(Math.min(pA, pB) - 0.05, 2);
      const validAB = [0.05, 0.1, 0.12, 0.15, 0.18, 0.2, 0.24].filter((v) => v >= minAB && v <= maxAB);
      const pAB = randChoice(validAB.length > 0 ? validAB : [roundTo(minAB, 2)]);
      const mode = randChoice(['given_B', 'given_Bc'] as const);

      if (mode === 'given_B') {
        const ans = roundTo(pAB / pB, 4);
        return {
          id: nextId('sg1_cond_b'),
          templateId: 'sg1_medel_conditional',
          topicId: 'sg1',
          topicTitle: 'Sannolikhetsteori: Betingad sannolikhet',
          difficulty: 'Medel',
          question: `I en undersökning gäller för händelserna $A$ och $B$ att $P(A) = ${pA}$, $P(B) = ${pB}$ och $P(A \\cap B) = ${pAB}$. Beräkna den betingade sannolikheten $P(A \\mid B)$.`,
          givenValues: { mode, pA, pB, pAB },
          correctAnswer: ans,
          tolerance: 0.01,
          unit: 'sannolikhet (0–1)',
          hints: [
            'Definitionen av betingad sannolikhet är $P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}$.',
          ],
          steps: [
            {
              title: 'Tillämpa formeln för betingad sannolikhet',
              math: `P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)} = \\frac{${pAB}}{${pB}} = ${ans}`,
              explanation: 'Dela sannolikheten för snittet med sannolikheten för den givna händelsen $B$.',
            },
          ],
        };
      }

      const pAandBc = roundTo(pA - pAB, 4);
      const pBc = roundTo(1 - pB, 4);
      const ans = roundTo(pAandBc / pBc, 4);
      return {
        id: nextId('sg1_cond_bc'),
        templateId: 'sg1_medel_conditional',
        topicId: 'sg1',
        topicTitle: 'Sannolikhetsteori: Betingad sannolikhet (komplement)',
        difficulty: 'Medel',
        question: `För två händelser $A$ och $B$ är $P(A) = ${pA}$, $P(B) = ${pB}$ och $P(A \\cap B) = ${pAB}$. Beräkna den betingade sannolikheten $P(A \\mid B^c)$, dvs sannolikheten för $A$ givet att $B$ inte inträffar.`,
        givenValues: { mode, pA, pB, pAB },
        correctAnswer: ans,
        tolerance: 0.01,
        unit: 'sannolikhet (0–1)',
        hints: [
          'Skriv upp täljaren med hjälp av partitionen $P(A) = P(A \\cap B) + P(A \\cap B^c)$.',
          'Nämnaren är $P(B^c) = 1 - P(B)$.',
        ],
        steps: [
          {
            title: 'Beräkna $P(A \\cap B^c)$ och $P(B^c)$',
            math: `P(A \\cap B^c) = P(A) - P(A \\cap B) = ${pA} - ${pAB} = ${pAandBc}, \\quad P(B^c) = 1 - ${pB} = ${pBc}`,
            explanation: 'Dela upp händelsen $A$ i delen inom $B$ och delen utanför $B$.',
          },
          {
            title: 'Beräkna betingad sannolikhet',
            math: `P(A \\mid B^c) = \\frac{P(A \\cap B^c)}{P(B^c)} = \\frac{${pAandBc}}{${pBc}} = ${ans}`,
            explanation: 'Dividera snittsannolikheten med $P(B^c)$.',
          },
        ],
      };
    },
  },
  {
    templateId: 'sg1_medel_hyper_comb',
    topicId: 'sg1',
    difficulty: 'Medel',
    label: 'Dragning utan återläggning (kombinatorisk sannolikhet)',
    generate: (): GeneratedQuestion => {
      const N = randChoice([10, 12, 14, 15, 16]);
      const D = randInt(3, 5);
      const n = randChoice([2, 3, 4]);
      const k = randInt(1, Math.min(2, D, n));
      const num1 = combinations(D, k);
      const num2 = combinations(N - D, n - k);
      const den = combinations(N, n);
      const ans = roundTo((num1 * num2) / den, 4);

      const itemText = randChoice([
        { container: 'En sändning', unit: 'kretskort', bad: 'defekta' },
        { container: 'En låda', unit: 'lampor', bad: 'trasiga' },
        { container: 'Ett lagerparti', unit: 'ventiler', bad: 'felaktiga' },
      ]);

      return {
        id: nextId('sg1_hypercomb'),
        templateId: 'sg1_medel_hyper_comb',
        topicId: 'sg1',
        topicTitle: 'Sannolikhetsteori: Dragning utan återläggning',
        difficulty: 'Medel',
        question: `${itemText.container} innehåller ${N} ${itemText.unit}, varav ${D} är ${itemText.bad}. Man väljer slumpmässigt ut ${n} ${itemText.unit} utan återläggning för kontroll. Vad är sannolikheten att exakt ${k} av de utvalda är ${itemText.bad}?`,
        givenValues: { N, D, n, k },
        correctAnswer: ans,
        tolerance: 0.01,
        unit: 'sannolikhet (0–1)',
        hints: [
          'Detta är klassisk sannolikhet (hypergeometrisk modell) eftersom dragningen sker utan återläggning.',
          `Beräkna $P(X = ${k}) = \\frac{\\binom{${D}}{${k}}\\binom{${N - D}}{${n - k}}}{\\binom{${N}}{${n}}}$.`,
        ],
        steps: [
          {
            title: 'Gynnsamma och möjliga utfall',
            math: `\\binom{${D}}{${k}} = ${num1}, \\quad \\binom{${N - D}}{${n - k}} = ${num2}, \\quad \\binom{${N}}{${n}} = ${den}`,
            explanation: `Välj ${k} bland de ${D} ${itemText.bad} och ${n - k} bland de ${N - D} felfria.`,
          },
          {
            title: 'Sannolikhet',
            math: `P(X = ${k}) = \\frac{${num1} \\cdot ${num2}}{${den}} = \\frac{${num1 * num2}}{${den}} = ${ans}`,
            explanation: 'Dividera antal gynnsamma kombinationer med totalt antal möjliga urval.',
          },
        ],
      };
    },
  },
  {
    templateId: 'sg1_tenta_bayes_machines',
    topicId: 'sg1',
    difficulty: 'Tenta',
    label: 'Bayes sats: 2 eller 3 maskiner/leverantörer',
    generate: (): GeneratedQuestion => {
      const useThree = randChoice([false, true]);
      if (!useThree) {
        const pM1 = randChoice([0.3, 0.4, 0.5, 0.6, 0.7]);
        const pM2 = roundTo(1 - pM1, 2);
        const def1 = randChoice([0.01, 0.02, 0.03, 0.04]);
        const def2 = randChoice([0.05, 0.06, 0.08, 0.1]);
        const target = randChoice(['A', 'B'] as const);
        const pD = pM1 * def1 + pM2 * def2;
        const targetNum = target === 'A' ? pM1 * def1 : pM2 * def2;
        const ans = roundTo(targetNum / pD, 4);

        return {
          id: nextId('sg1_bayes2'),
          templateId: 'sg1_tenta_bayes_machines',
          topicId: 'sg1',
          topicTitle: 'Sannolikhetsteori: Bayes sats (2 maskiner)',
          difficulty: 'Tenta',
          question: `En fabrik har två maskiner, A och B. Maskin A tillverkar ${Math.round(pM1 * 100)}% av alla detaljer och maskin B resterande ${Math.round(pM2 * 100)}%. Risken för defekt är ${roundTo(def1 * 100, 1)}% hos maskin A och ${roundTo(def2 * 100, 1)}% hos maskin B. En slumpmässigt vald detalj visar sig vara defekt. Vad är sannolikheten att den tillverkades av maskin ${target}?`,
          givenValues: { numMachines: 2, pA: pM1, pB: pM2, defA: def1, defB: def2, target },
          correctAnswer: ans,
          tolerance: 0.015,
          unit: 'sannolikhet (0–1)',
          hints: [
            'Börja med lagen om total sannolikhet: $P(D) = P(D \\mid A)P(A) + P(D \\mid B)P(B)$.',
            `Tillämpa sedan Bayes sats för $P(${target} \\mid D) = \\frac{P(D \\mid ${target})P(${target})}{P(D)}$.`,
          ],
          steps: [
            {
              title: 'Lagen om total sannolikhet',
              math: `P(D) = ${def1} \\cdot ${pM1} + ${def2} \\cdot ${pM2} = ${pD.toFixed(5)}`,
              explanation: 'Beräkna total sannolikhet att en slumpmässig detalj är defekt.',
            },
            {
              title: `Bayes sats för P(${target} | D)`,
              math: `P(${target} \\mid D) = \\frac{${target === 'A' ? def1 : def2} \\cdot ${target === 'A' ? pM1 : pM2}}{${pD.toFixed(5)}} = ${ans}`,
              explanation: `Dividera sannolikheten för att detaljen kommer från maskin ${target} och är defekt med $P(D)$.`,
            },
          ],
        };
      }

      const shares = randChoice([
        [0.5, 0.3, 0.2],
        [0.4, 0.35, 0.25],
        [0.45, 0.35, 0.2],
        [0.5, 0.25, 0.25],
      ]);
      const [pA, pB, pC] = shares;
      const defA = randChoice([0.01, 0.02, 0.03]);
      const defB = randChoice([0.03, 0.04, 0.05]);
      const defC = randChoice([0.05, 0.06, 0.08]);
      const target = randChoice(['A', 'B', 'C'] as const);
      const pD = pA * defA + pB * defB + pC * defC;
      const targetP = target === 'A' ? pA : target === 'B' ? pB : pC;
      const targetDef = target === 'A' ? defA : target === 'B' ? defB : defC;
      const ans = roundTo((targetP * targetDef) / pD, 4);

      return {
        id: nextId('sg1_bayes3'),
        templateId: 'sg1_tenta_bayes_machines',
        topicId: 'sg1',
        topicTitle: 'Sannolikhetsteori: Bayes sats (3 leverantörer)',
        difficulty: 'Tenta',
        question: `Ett företag köper in komponenter från tre leverantörer: A (${Math.round(pA * 100)}%), B (${Math.round(pB * 100)}%) och C (${Math.round(pC * 100)}%). Andelen defekta komponenter är ${roundTo(defA * 100, 1)}% från A, ${roundTo(defB * 100, 1)}% från B och ${roundTo(defC * 100, 1)}% från C. En slumpmässigt utvald komponent visar sig vara defekt. Vad är sannolikheten att den kommer från leverantör ${target}?`,
        givenValues: { numMachines: 3, pA, pB, pC, defA, defB, defC, target },
        correctAnswer: ans,
        tolerance: 0.015,
        unit: 'sannolikhet (0–1)',
        hints: [
          'Använd lagen om total sannolikhet över alla tre leverantörer: $P(D) = P(D \\mid A)P(A) + P(D \\mid B)P(B) + P(D \\mid C)P(C)$.',
          `Tillämpa sedan Bayes sats: $P(${target} \\mid D) = \\frac{P(D \\mid ${target})P(${target})}{P(D)}$.`,
        ],
        steps: [
          {
            title: 'Lagen om total sannolikhet',
            math: `P(D) = ${defA} \\cdot ${pA} + ${defB} \\cdot ${pB} + ${defC} \\cdot ${pC} = ${pD.toFixed(5)}`,
            explanation: 'Summera bidragen till den totala defektrisken från alla tre leverantörer.',
          },
          {
            title: `Bayes sats för P(${target} | D)`,
            math: `P(${target} \\mid D) = \\frac{${targetDef} \\cdot ${targetP}}{${pD.toFixed(5)}} = ${ans}`,
            explanation: `Dela bidraget från leverantör ${target} med den totala sannolikheten $P(D)$.`,
          },
        ],
      };
    },
  },
  {
    templateId: 'sg1_tenta_bayes_medical',
    topicId: 'sg1',
    difficulty: 'Tenta',
    label: 'Bayes sats: Diagnostiskt test (sensitivitet & specificitet)',
    generate: (): GeneratedQuestion => {
      const prevalence = randChoice([0.005, 0.01, 0.02, 0.04, 0.05]);
      const sensitivity = randChoice([0.9, 0.92, 0.95, 0.98]);
      const specificity = randChoice([0.9, 0.92, 0.94, 0.95, 0.96]);
      const falsePos = roundTo(1 - specificity, 4);
      const pNotS = roundTo(1 - prevalence, 4);
      const pPos = sensitivity * prevalence + falsePos * pNotS;
      const ans = roundTo((sensitivity * prevalence) / pPos, 4);

      return {
        id: nextId('sg1_bayes_med'),
        templateId: 'sg1_tenta_bayes_medical',
        topicId: 'sg1',
        topicTitle: 'Sannolikhetsteori: Bayes sats (diagnostiskt test)',
        difficulty: 'Tenta',
        question: `En sällsynt sjukdom förekommer hos ${roundTo(prevalence * 100, 2)}% av befolkningen (prevalens). Ett snabbtest har sensitiviteten ${Math.round(sensitivity * 100)}% ($P(T^+ \\mid S) = ${sensitivity}$) och specificiteten ${Math.round(specificity * 100)}% ($P(T^- \\mid S^c) = ${specificity}$). Om en slumpmässigt vald person får ett positivt testresultat ($T^+$), vad är sannolikheten att personen faktiskt har sjukdomen, dvs $P(S \\mid T^+)$?`,
        givenValues: { prevalence, sensitivity, specificity },
        correctAnswer: ans,
        tolerance: 0.015,
        unit: 'sannolikhet (0–1)',
        hints: [
          `Kom ihåg att falsk-positiv-sannolikheten är $P(T^+ \\mid S^c) = 1 - \\text{specificitet} = 1 - ${specificity} = ${falsePos}$.`,
          'Beräkna $P(T^+) = P(T^+ \\mid S)P(S) + P(T^+ \\mid S^c)P(S^c)$ och använd sedan Bayes sats.',
        ],
        steps: [
          {
            title: 'Bestäm falsk-positiv-sannolikhet och komplement',
            math: `P(T^+ \\mid S^c) = 1 - ${specificity} = ${falsePos}, \\quad P(S^c) = 1 - ${prevalence} = ${pNotS}`,
            explanation: 'Specificiteten avser friska som testar negativt, så $1 - \\text{specificitet}$ ger falskt positiva.',
          },
          {
            title: 'Total sannolikhet för positivt test',
            math: `P(T^+) = ${sensitivity} \\cdot ${prevalence} + ${falsePos} \\cdot ${pNotS} = ${pPos.toFixed(5)}`,
            explanation: 'Lagen om total sannolikhet över sjuka och friska.',
          },
          {
            title: 'Bayes sats',
            math: `P(S \\mid T^+) = \\frac{${sensitivity} \\cdot ${prevalence}}{${pPos.toFixed(5)}} = ${ans}`,
            explanation: 'Trots hög sensitivitet blir sannolikheten ofta låg vid låg prevalens.',
          },
        ],
      };
    },
  },

  // =========================================================================
  // MODUL 2 (sg2): Diskreta slumpvariabler & Fördelningar
  // =========================================================================
  {
    templateId: 'sg2_grund_binom_basic',
    topicId: 'sg2',
    difficulty: 'Grund',
    label: 'Binomialfördelning: P(X <= k) eller P(X = k)',
    generate: (): GeneratedQuestion => {
      const mode = randChoice(['cdf', 'pmf'] as const);
      const n = randChoice([6, 8, 10, 12, 15]);
      const p = randChoice([0.15, 0.2, 0.25, 0.3, 0.4, 0.5]);
      const k = mode === 'cdf' ? randInt(1, Math.min(4, n - 2)) : randInt(1, Math.min(4, n - 1));
      const ans = roundTo(mode === 'cdf' ? binomCdf(k, n, p) : binomPmf(k, n, p), 4);

      if (mode === 'cdf') {
        return {
          id: nextId('sg2_bin_cdf'),
          templateId: 'sg2_grund_binom_basic',
          topicId: 'sg2',
          topicTitle: 'Diskreta fördelningar: Binomialfördelning (CDF)',
          difficulty: 'Grund',
          question: `Låt $X \\sim \\text{Bin}(${n}, ${p})$. Beräkna den kumulativa sannolikheten $P(X \\le ${k})$.`,
          givenValues: { mode, n, p, k },
          correctAnswer: ans,
          tolerance: 0.01,
          unit: 'sannolikhet (0–1)',
          hints: [
            `Summera $P(X = j) = \\binom{${n}}{j} ${p}^j (1-${p})^{${n}-j}$ för $j = 0, \\dots, ${k}$, eller använd binomialtabellen.`,
          ],
          steps: [
            {
              title: 'Binomialfördelningens sannolikhetsfunktion',
              math: `P(X = j) = \\binom{${n}}{j} (${p})^j (${roundTo(1 - p, 2)})^{${n}-j}`,
              explanation: `Summera punktsannolikheterna från $j = 0$ till $j = ${k}$.`,
            },
            {
              title: 'Kumulativ sannolikhet',
              math: `P(X \\le ${k}) = \\sum_{j=0}^{${k}} P(X = j) = ${ans}`,
              explanation: 'Kan även läsas av direkt i formelsamlingens binomialtabell.',
            },
          ],
        };
      }

      const comb = combinations(n, k);
      return {
        id: nextId('sg2_bin_pmf'),
        templateId: 'sg2_grund_binom_basic',
        topicId: 'sg2',
        topicTitle: 'Diskreta fördelningar: Binomialfördelning (PMF)',
        difficulty: 'Grund',
        question: `Vid kvalitetskontroll av komponenter är sannolikheten att en enskild komponent har ett ytfel $p = ${p}$, oberoende av övriga. Om man undersöker $n = ${n}$ komponenter, vad är sannolikheten att exakt $k = ${k}$ har ytfel, dvs $P(X = ${k})$?`,
        givenValues: { mode, n, p, k },
        correctAnswer: ans,
        tolerance: 0.01,
        unit: 'sannolikhet (0–1)',
        hints: [
          `Antalet komponenter med ytfel följer $X \\sim \\text{Bin}(${n}, ${p})$.`,
          `Använd punktsannolikheten $P(X = k) = \\binom{n}{k} p^k (1 - p)^{n - k}$.`,
        ],
        steps: [
          {
            title: 'Identifiera fördelningen',
            math: `X \\sim \\text{Bin}(${n}, ${p})`,
            explanation: 'Fast antal oberoende försök med konstant sannolikhet $p$.',
          },
          {
            title: 'Beräkna punktsannolikheten',
            math: `P(X = ${k}) = \\binom{${n}}{${k}} (${p})^{${k}} (${roundTo(1 - p, 2)})^{${n - k}} = ${comb} \\cdot (${p})^{${k}} (${roundTo(1 - p, 2)})^{${n - k}} = ${ans}`,
            explanation: 'Sätt in värdena direkt i binomialformeln.',
          },
        ],
      };
    },
  },
  {
    templateId: 'sg2_grund_moments',
    topicId: 'sg2',
    difficulty: 'Grund',
    label: 'Väntevärde & varians (Binomial eller diskret tabell)',
    generate: (): GeneratedQuestion => {
      const mode = randChoice(['binom_var', 'binom_std', 'table_ev', 'table_var'] as const);
      if (mode === 'binom_var' || mode === 'binom_std') {
        const n = randChoice([10, 16, 20, 25, 40, 50]);
        const p = randChoice([0.2, 0.25, 0.3, 0.4, 0.5, 0.6]);
        const q = roundTo(1 - p, 2);
        const variance = roundTo(n * p * q, 4);
        const ans = mode === 'binom_var' ? variance : roundTo(Math.sqrt(variance), 4);
        const askText = mode === 'binom_var' ? 'variansen $V(X)$' : 'standardavvikelsen $D(X)$';
        return {
          id: nextId('sg2_bin_mom'),
          templateId: 'sg2_grund_moments',
          topicId: 'sg2',
          topicTitle: 'Diskreta fördelningar: Väntevärde & varians (Binomial)',
          difficulty: 'Grund',
          question: `En slumpvariabel följer binomialfördelningen $X \\sim \\text{Bin}(${n}, ${p})$. Beräkna ${askText}.`,
          givenValues: { mode, n, p },
          correctAnswer: ans,
          tolerance: 0.02,
          hints: [
            'För en binomialfördelad variabel gäller $E[X] = np$ och $V(X) = np(1 - p)$.',
            mode === 'binom_std' ? 'Standardavvikelsen är $D(X) = \\sqrt{V(X)}$.' : 'Multiplicera $n$, $p$ och $1 - p$.',
          ],
          steps: [
            {
              title: 'Varians för Binomialfördelning',
              math: `V(X) = n p (1 - p) = ${n} \\cdot ${p} \\cdot ${q} = ${variance}`,
              explanation: 'Använd standardformeln för binomialfördelningens varians.',
            },
            ...(mode === 'binom_std'
              ? [
                  {
                    title: 'Standardavvikelse',
                    math: `D(X) = \\sqrt{V(X)} = \\sqrt{${variance}} = ${ans}`,
                    explanation: 'Ta kvadratroten ur variansen.',
                  },
                ]
              : []),
          ],
        };
      }

      const xs = randChoice([
        [0, 1, 2],
        [0, 2, 4],
        [1, 2, 4],
        [1, 3, 5],
      ]);
      const weights = randChoice([
        [2, 5, 3],
        [3, 4, 3],
        [4, 4, 2],
        [5, 3, 2],
        [2, 3, 5],
        [1, 5, 4],
      ]);
      const ps = weights.map((w) => w / 10);
      const ex = roundTo(xs[0] * ps[0] + xs[1] * ps[1] + xs[2] * ps[2], 4);
      const ex2 = roundTo(xs[0] ** 2 * ps[0] + xs[1] ** 2 * ps[1] + xs[2] ** 2 * ps[2], 4);
      const vx = roundTo(ex2 - ex * ex, 4);
      const ans = mode === 'table_ev' ? ex : vx;

      return {
        id: nextId('sg2_tbl_mom'),
        templateId: 'sg2_grund_moments',
        topicId: 'sg2',
        topicTitle: `Diskreta slumpvariabler: ${mode === 'table_ev' ? 'Väntevärde' : 'Varians'} ur sannolikhetsfunktion`,
        difficulty: 'Grund',
        question: `En diskret slumpvariabel $X$ har sannolikhetsfunktionen $P(X = ${xs[0]}) = ${ps[0]}$, $P(X = ${xs[1]}) = ${ps[1]}$ och $P(X = ${xs[2]}) = ${ps[2]}$. Beräkna ${mode === 'table_ev' ? 'väntevärdet $E[X]$' : 'variansen $V(X)$'}.`,
        givenValues: {
          mode,
          x0: xs[0],
          x1: xs[1],
          x2: xs[2],
          p0: ps[0],
          p1: ps[1],
          p2: ps[2],
        },
        correctAnswer: ans,
        tolerance: 0.01,
        hints: [
          'Väntevärdet ges av $E[X] = \\sum x \\cdot P(X = x)$.',
          ...(mode === 'table_var'
            ? ['Använd beräkningsformeln för varians: $V(X) = E[X^2] - (E[X])^2$.']
            : []),
        ],
        steps: [
          {
            title: 'Beräkna väntevärdet E[X]',
            math: `E[X] = ${xs[0]} \\cdot ${ps[0]} + ${xs[1]} \\cdot ${ps[1]} + ${xs[2]} \\cdot ${ps[2]} = ${ex}`,
            explanation: 'Multiplicera varje utfall med dess sannolikhet och summera.',
          },
          ...(mode === 'table_var'
            ? [
                {
                  title: 'Beräkna andra momentet E[X^2]',
                  math: `E[X^2] = ${xs[0]}^2 \\cdot ${ps[0]} + ${xs[1]}^2 \\cdot ${ps[1]} + ${xs[2]}^2 \\cdot ${ps[2]} = ${ex2}`,
                  explanation: 'Kvadrera varje utfall innan multiplikation med sannolikheten.',
                },
                {
                  title: 'Beräkningsformeln för varians',
                  math: `V(X) = E[X^2] - (E[X])^2 = ${ex2} - (${ex})^2 = ${vx}`,
                  explanation: 'Subtrahera kvadraten av väntevärdet.',
                },
              ]
            : []),
        ],
      };
    },
  },
  {
    templateId: 'sg2_medel_binom_complement',
    topicId: 'sg2',
    difficulty: 'Medel',
    label: 'Binomialfördelning med komplementhändelse P(X >= k) / P(X > k)',
    generate: (): GeneratedQuestion => {
      const mode = randChoice(['atleast', 'strict_gt', 'atleast_one'] as const);
      const n = mode === 'atleast_one' ? randChoice([4, 5, 6, 8, 10]) : randChoice([8, 10, 12, 15]);
      const p = randChoice([0.15, 0.2, 0.25, 0.3, 0.4]);

      if (mode === 'atleast_one') {
        const q = roundTo(1 - p, 2);
        const pZero = Math.pow(q, n);
        const ans = roundTo(1 - pZero, 4);
        return {
          id: nextId('sg2_bin_ge1'),
          templateId: 'sg2_medel_binom_complement',
          topicId: 'sg2',
          topicTitle: 'Diskreta fördelningar: Binomial (minst ett utfall)',
          difficulty: 'Medel',
          question: `Ett elektroniskt system har ${n} oberoende komponenter som var och en fallerar under ett år med sannolikheten $p = ${p}$. Vad är sannolikheten att **minst en** komponent fallerar under året, dvs $P(X \\ge 1)$?`,
          givenValues: { mode, n, p, k: 1 },
          correctAnswer: ans,
          tolerance: 0.01,
          unit: 'sannolikhet (0–1)',
          hints: [
            'Använd komplementhändelsen: "minst en" är komplementet till "ingen" ($X = 0$).',
            `Beräkna $P(X \\ge 1) = 1 - P(X = 0) = 1 - (1 - ${p})^{${n}}$.`,
          ],
          steps: [
            {
              title: 'Skriv om med komplementhändelsen',
              math: `P(X \\ge 1) = 1 - P(X = 0) = 1 - (${q})^{${n}}`,
              explanation: 'Mycket snabbare än att summera $j = 1, 2, \\dots, n$.',
            },
            {
              title: 'Beräkna resultatet',
              math: `P(X \\ge 1) = 1 - ${pZero.toFixed(4)} = ${ans}`,
              explanation: 'Subtrahera sannolikheten att alla komponenter klarar sig.',
            },
          ],
        };
      }

      const k = randInt(2, Math.min(5, n - 2));
      const cutoff = mode === 'atleast' ? k - 1 : k;
      const cdfVal = binomCdf(cutoff, n, p);
      const ans = roundTo(1 - cdfVal, 4);
      const sym = mode === 'atleast' ? '\\ge' : '>';
      const wording = mode === 'atleast' ? `minst ${k}` : `fler än ${k}`;

      return {
        id: nextId('sg2_bin_tail'),
        templateId: 'sg2_medel_binom_complement',
        topicId: 'sg2',
        topicTitle: 'Diskreta fördelningar: Binomialfördelning (komplement)',
        difficulty: 'Medel',
        question: `Låt $X \\sim \\text{Bin}(${n}, ${p})$ beskriva antalet försenade leveranser av ${n} utskick. Beräkna sannolikheten att ${wording} leveranser blir försenade, dvs $P(X ${sym} ${k})$.`,
        givenValues: { mode, n, p, k },
        correctAnswer: ans,
        tolerance: 0.01,
        unit: 'sannolikhet (0–1)',
        hints: [
          `För diskreta variabler gäller att $P(X ${sym} ${k}) = 1 - P(X \\le ${cutoff})$.`,
          'Tänk noga på om gränsvärdet $k$ ingår i komplementet eller inte!',
        ],
        steps: [
          {
            title: 'Omskrivning till kumulativ sannolikhet',
            math: `P(X ${sym} ${k}) = 1 - P(X \\le ${cutoff})`,
            explanation:
              mode === 'atleast'
                ? `Eftersom ${k} ska ingå drar vi bort $P(X \\le ${k - 1})$.`
                : `Eftersom det är strikt större än ${k} drar vi bort $P(X \\le ${k})$.`,
          },
          {
            title: 'Beräkna via binomialtabell/formel',
            math: `P(X ${sym} ${k}) = 1 - ${cdfVal.toFixed(4)} = ${ans}`,
            explanation: `Läs av $F(${cutoff}) = ${cdfVal.toFixed(4)}$ för $\\text{Bin}(${n}, ${p})$ och subtrahera från 1.`,
          },
        ],
      };
    },
  },
  {
    templateId: 'sg2_medel_poisson',
    topicId: 'sg2',
    difficulty: 'Medel',
    label: 'Poissonfördelning: P(X = k), P(X <= k) och P(X >= k)',
    generate: (): GeneratedQuestion => {
      const lambda = randChoice([1.5, 2, 2.5, 3, 3.5, 4, 5]);
      const mode = randChoice(['eq', 'le', 'ge'] as const);
      const k = mode === 'ge' ? randInt(1, Math.min(4, Math.ceil(lambda) + 1)) : randInt(1, Math.min(5, Math.ceil(lambda) + 2));

      const rawAns =
        mode === 'eq'
          ? poissPmf(k, lambda)
          : mode === 'le'
            ? poissCdf(k, lambda)
            : 1 - poissCdf(k - 1, lambda);
      const ans = roundTo(rawAns, 4);

      const context = randChoice([
        `Till en kundtjänst inkommer i genomsnitt $\\lambda = ${lambda}$ samtal per timme enligt en Poissonfördelning.`,
        `På en webbserver inträffar i medeltal $\\lambda = ${lambda}$ felmeddelanden per dygn enligt $X \\sim \\text{Po}(${lambda})$.`,
        `Antalet defekter per rulle stålplåt är Poissonfördelat med väntevärde $\\lambda = ${lambda}$.`,
      ]);
      const ask =
        mode === 'eq'
          ? `Vad är sannolikheten att exakt $k = ${k}$ händelser inträffar, dvs $P(X = ${k})$?`
          : mode === 'le'
            ? `Vad är sannolikheten att högst $k = ${k}$ händelser inträffar, dvs $P(X \\le ${k})$?`
            : `Vad är sannolikheten att minst $k = ${k}$ händelser inträffar, dvs $P(X \\ge ${k})$?`;

      const steps =
        mode === 'eq'
          ? [
              {
                title: 'Poissonfördelningens sannolikhetsfunktion',
                math: `P(X = ${k}) = \\frac{${lambda}^{${k}}}{${k}!} e^{-${lambda}} = ${ans}`,
                explanation: 'Sätt in $\\lambda$ och $k$ direkt i Poissonformeln.',
              },
            ]
          : mode === 'le'
            ? [
                {
                  title: 'Kumulativ Poissonsannolikhet',
                  math: `P(X \\le ${k}) = \\sum_{j=0}^{${k}} \\frac{${lambda}^j}{j!} e^{-${lambda}} = ${ans}`,
                  explanation: `Summera från $j = 0$ till ${k} (eller läs av i Poissontabellen).`,
                },
              ]
            : [
                {
                  title: 'Använd komplementhändelsen',
                  math: `P(X \\ge ${k}) = 1 - P(X \\le ${k - 1}) = 1 - ${poissCdf(k - 1, lambda).toFixed(4)} = ${ans}`,
                  explanation: `För diskreta variabler är komplementet till $X \\ge ${k}$ händelsen $X \\le ${k - 1}$.`,
                },
              ];

      return {
        id: nextId('sg2_poiss'),
        templateId: 'sg2_medel_poisson',
        topicId: 'sg2',
        topicTitle: 'Diskreta fördelningar: Poissonfördelning',
        difficulty: 'Medel',
        question: `${context} ${ask}`,
        givenValues: { mode, lambda, k },
        correctAnswer: ans,
        tolerance: 0.01,
        unit: 'sannolikhet (0–1)',
        hints: [
          `Modellen är $X \\sim \\text{Po}(${lambda})$ med $P(X = j) = \\frac{\\lambda^j}{j!}e^{-\\lambda}$.`,
          mode === 'ge'
            ? `Skriv om som $P(X \\ge ${k}) = 1 - P(X \\le ${k - 1})$.`
            : 'Du kan beräkna varje term direkt eller använda formelsamlingens Poissontabell.',
        ],
        steps,
      };
    },
  },
  {
    templateId: 'sg2_tenta_poisson_scaling',
    topicId: 'sg2',
    difficulty: 'Tenta',
    label: 'Poissonprocess: Skalat tids-/rymdintervall & intervallsannolikhet',
    generate: (): GeneratedQuestion => {
      const scenario = randChoice([
        { ratePerBase: 6, baseUnit: 'timme', subAmount: 20, subUnit: 'minuter', factor: 1 / 3, lambda: 2 },
        { ratePerBase: 8, baseUnit: 'timme', subAmount: 15, subUnit: 'minuter', factor: 0.25, lambda: 2 },
        { ratePerBase: 6, baseUnit: 'timme', subAmount: 30, subUnit: 'minuter', factor: 0.5, lambda: 3 },
        { ratePerBase: 9, baseUnit: 'timme', subAmount: 20, subUnit: 'minuter', factor: 1 / 3, lambda: 3 },
        { ratePerBase: 10, baseUnit: 'timme', subAmount: 15, subUnit: 'minuter', factor: 0.25, lambda: 2.5 },
        { ratePerBase: 1.5, baseUnit: '100 meter kabel', subAmount: 200, subUnit: 'meter kabel', factor: 2, lambda: 3 },
        { ratePerBase: 0.8, baseUnit: '100 meter kabel', subAmount: 500, subUnit: 'meter kabel', factor: 5, lambda: 4 },
      ]);
      const mode = randChoice(['interval', 'atleast'] as const);
      const lambda = scenario.lambda;

      if (mode === 'interval') {
        const a = randInt(1, 2);
        const b = a + randInt(1, 2);
        const cdfB = poissCdf(b, lambda);
        const cdfAm1 = poissCdf(a - 1, lambda);
        const ans = roundTo(cdfB - cdfAm1, 4);

        return {
          id: nextId('sg2_po_scale_int'),
          templateId: 'sg2_tenta_poisson_scaling',
          topicId: 'sg2',
          topicTitle: 'Diskreta fördelningar: Poissonprocess (skalat intervall)',
          difficulty: 'Tenta',
          question: `Händelser inträffar enligt en Poissonprocess med intensiteten ${scenario.ratePerBase} per ${scenario.baseUnit}. Vad är sannolikheten att antalet händelser under ${scenario.subAmount} ${scenario.subUnit} ligger mellan ${a} och ${b} (inklusivt), dvs $P(${a} \\le X \\le ${b})$?`,
          givenValues: { mode, ratePerBase: scenario.ratePerBase, factor: scenario.factor, lambda, a, b },
          correctAnswer: ans,
          tolerance: 0.01,
          unit: 'sannolikhet (0–1)',
          hints: [
            `Skala först intensiteten till det nya intervallet: $\\lambda = ${scenario.ratePerBase} \\cdot ${roundTo(scenario.factor, 4)} = ${lambda}$.`,
            `För diskreta variabler gäller $P(${a} \\le X \\le ${b}) = P(X \\le ${b}) - P(X \\le ${a - 1})$.`,
          ],
          steps: [
            {
              title: 'Skala Poissonparametern',
              math: `\\lambda = ${scenario.ratePerBase} \\cdot ${roundTo(scenario.factor, 4)} = ${lambda} \\implies X \\sim \\text{Po}(${lambda})`,
              explanation: 'I en Poissonprocess är parametern proportionell mot intervallets längd.',
            },
            {
              title: 'Intervallsannolikhet för diskret variabel',
              math: `P(${a} \\le X \\le ${b}) = F(${b}) - F(${a - 1}) = ${cdfB.toFixed(4)} - ${cdfAm1.toFixed(4)} = ${ans}`,
              explanation: `Dra bort $F(${a - 1})$ så att utfall $X = ${a}$ fortfarande inkluderas.`,
            },
          ],
        };
      }

      const k = randInt(2, 4);
      const cdfKm1 = poissCdf(k - 1, lambda);
      const ans = roundTo(1 - cdfKm1, 4);

      return {
        id: nextId('sg2_po_scale_ge'),
        templateId: 'sg2_tenta_poisson_scaling',
        topicId: 'sg2',
        topicTitle: 'Diskreta fördelningar: Poissonprocess (skalning & komplement)',
        difficulty: 'Tenta',
        question: `Händelser anländer enligt en Poissonprocess med i medeltal ${scenario.ratePerBase} händelser per ${scenario.baseUnit}. Beräkna sannolikheten att minst ${k} händelser inträffar under ${scenario.subAmount} ${scenario.subUnit}, dvs $P(X \\ge ${k})$.`,
        givenValues: { mode, ratePerBase: scenario.ratePerBase, factor: scenario.factor, lambda, k },
        correctAnswer: ans,
        tolerance: 0.01,
        unit: 'sannolikhet (0–1)',
        hints: [
          `Skala intensiteten till det nya intervallet så du får $\\lambda = ${lambda}$.`,
          `Använd komplementet $P(X \\ge ${k}) = 1 - P(X \\le ${k - 1})$.`,
        ],
        steps: [
          {
            title: 'Skala intensiteten',
            math: `\\lambda = ${scenario.ratePerBase} \\cdot ${roundTo(scenario.factor, 4)} = ${lambda} \\implies X \\sim \\text{Po}(${lambda})`,
            explanation: 'Intensiteten skalas linjärt med tids- eller rymdintervallets storlek.',
          },
          {
            title: 'Komplementhändelse',
            math: `P(X \\ge ${k}) = 1 - P(X \\le ${k - 1}) = 1 - ${cdfKm1.toFixed(4)} = ${ans}`,
            explanation: 'Beräkna med Poissontabell eller direkt summering.',
          },
        ],
      };
    },
  },
  {
    templateId: 'sg2_tenta_approx_or_hyper',
    topicId: 'sg2',
    difficulty: 'Tenta',
    label: 'Poissonapproximation till Binomial eller Hypergeometrisk varians',
    generate: (): GeneratedQuestion => {
      const mode = randChoice(['poisson_approx', 'hyper_var'] as const);
      if (mode === 'poisson_approx') {
        const pair = randChoice([
          { n: 100, p: 0.02, lambda: 2 },
          { n: 150, p: 0.02, lambda: 3 },
          { n: 200, p: 0.015, lambda: 3 },
          { n: 200, p: 0.01, lambda: 2 },
          { n: 250, p: 0.01, lambda: 2.5 },
          { n: 400, p: 0.01, lambda: 4 },
        ]);
        const k = randInt(2, 4);
        const cdfVal = poissCdf(k - 1, pair.lambda);
        const ans = roundTo(1 - cdfVal, 4);

        return {
          id: nextId('sg2_po_approx'),
          templateId: 'sg2_tenta_approx_or_hyper',
          topicId: 'sg2',
          topicTitle: 'Diskreta fördelningar: Poissonapproximation till Binomial',
          difficulty: 'Tenta',
          question: `Sannolikheten för ett tillverkningsfel på en enskild mikroprocessor är $p = ${pair.p}$. I en leverans finns $n = ${pair.n}$ processorer. Använd **Poissonapproximation** för att beräkna sannolikheten att minst ${k} processorer är defekta, dvs $P(X \\ge ${k})$.`,
          givenValues: { mode, n: pair.n, p: pair.p, lambda: pair.lambda, k },
          correctAnswer: ans,
          tolerance: 0.015,
          unit: 'sannolikhet (0–1)',
          hints: [
            `Eftersom $n = ${pair.n}$ är stort och $p = ${pair.p}$ är litet ($p < 0.05$) approximeras $\\text{Bin}(n, p)$ med $\\text{Po}(\\lambda)$ där $\\lambda = np$.`,
            `Beräkna $P(X \\ge ${k}) = 1 - P(X \\le ${k - 1})$ för $\\text{Po}(${pair.lambda})$.`,
          ],
          steps: [
            {
              title: 'Poissonapproximationens parameter',
              math: `\\lambda = n \\cdot p = ${pair.n} \\cdot ${pair.p} = ${pair.lambda}`,
              explanation: 'Eftersom $n$ är stort och $p$ är litet gäller $\\text{Bin}(n, p) \\approx \\text{Po}(np)$.',
            },
            {
              title: 'Beräkna sannolikheten',
              math: `P(X \\ge ${k}) \\approx 1 - F_{\\text{Po}(${pair.lambda})}(${k - 1}) = 1 - ${cdfVal.toFixed(4)} = ${ans}`,
              explanation: 'Använd Poissontabellen eller summan upp till $k - 1$.',
            },
          ],
        };
      }

      const config = randChoice([
        { N: 20, M: 5, n: 4 },
        { N: 25, M: 5, n: 5 },
        { N: 30, M: 6, n: 5 },
        { N: 40, M: 8, n: 6 },
        { N: 50, M: 10, n: 10 },
      ]);
      const p = config.M / config.N;
      const fpc = (config.N - config.n) / (config.N - 1);
      const ans = roundTo(config.n * p * (1 - p) * fpc, 4);

      return {
        id: nextId('sg2_hyp_var'),
        templateId: 'sg2_tenta_approx_or_hyper',
        topicId: 'sg2',
        topicTitle: 'Diskreta fördelningar: Hypergeometrisk varians',
        difficulty: 'Tenta',
        question: `Ett parti består av $N = ${config.N}$ enheter varav $M = ${config.M}$ är defekta. Man drar ett slumpmässigt stickprov på $n = ${config.n}$ enheter **utan återläggning**. Låt $X$ vara antalet defekta i stickprovet. Beräkna variansen $V(X)$.`,
        givenValues: { mode, N: config.N, M: config.M, n: config.n, p },
        correctAnswer: ans,
        tolerance: 0.015,
        hints: [
          'Eftersom dragningen sker utan återläggning från en ändlig population är $X$ hypergeometriskt fördelad.',
          'Variansen ges av $V(X) = n p (1 - p) \\frac{N - n}{N - 1}$ där $p = M / N$.',
        ],
        steps: [
          {
            title: 'Bestäm andelen p och ändlighetskorrektionen',
            math: `p = \\frac{${config.M}}{${config.N}} = ${p}, \\quad \\frac{N - n}{N - 1} = \\frac{${config.N - config.n}}{${config.N - 1}} = ${fpc.toFixed(4)}`,
            explanation: 'Dragning utan återläggning minskar variansen jämfört med binomialfördelningen.',
          },
          {
            title: 'Beräkna hypergeometrisk varians',
            math: `V(X) = ${config.n} \\cdot ${p} \\cdot ${roundTo(1 - p, 4)} \\cdot \\frac{${config.N - config.n}}{${config.N - 1}} = ${ans}`,
            explanation: 'Multiplicera binomialvariansen $np(1-p)$ med ändlighetsfaktorn.',
          },
        ],
      };
    },
  },

  // =========================================================================
  // MODUL 3 (sg3): Kontinuerliga slumpvariabler & Fördelningar
  // =========================================================================
  {
    templateId: 'sg3_grund_normal_tail',
    topicId: 'sg3',
    difficulty: 'Grund',
    label: 'Normalfördelning: Standardisering P(X > x) eller P(X <= x)',
    generate: (): GeneratedQuestion => {
      const mu = randChoice([50, 100, 150, 200, 500]);
      const sigma = randChoice([4, 8, 10, 12, 16, 20]);
      const z = randChoice([-2, -1.5, -1.25, -1, -0.5, 0.5, 1, 1.25, 1.5, 2]);
      const targetX = roundTo(mu + z * sigma, 2);
      const direction = randChoice(['gt', 'le'] as const);
      const phiZ = normCdf(targetX, mu, sigma);
      const ans = roundTo(direction === 'gt' ? 1 - phiZ : phiZ, 4);
      const sym = direction === 'gt' ? '>' : '\\le';

      return {
        id: nextId('sg3_norm_tail'),
        templateId: 'sg3_grund_normal_tail',
        topicId: 'sg3',
        topicTitle: 'Kontinuerliga fördelningar: Normalfördelning',
        difficulty: 'Grund',
        question: `En kontinuerlig slumpvariabel är normalfördelad $X \\sim N(${mu}, ${sigma})$ (där $\\mu = ${mu}$ och $\\sigma = ${sigma}$). Beräkna sannolikheten $P(X ${sym} ${targetX})$.`,
        givenValues: { mu, sigma, targetX, z, direction },
        correctAnswer: ans,
        tolerance: 0.01,
        unit: 'sannolikhet (0–1)',
        hints: [
          'Standardisera med $Z = \\frac{X - \\mu}{\\sigma} \\sim N(0, 1)$.',
          direction === 'gt'
            ? 'Använd $P(X > x) = 1 - \\Phi(z)$ och vid negativa $z$ symmetrin $\\Phi(-a) = 1 - \\Phi(a)$.'
            : 'Använd $P(X \\le x) = \\Phi(z)$ och vid negativa $z$ symmetrin $\\Phi(-a) = 1 - \\Phi(a)$.',
        ],
        steps: [
          {
            title: 'Standardisering',
            math: `z = \\frac{${targetX} - ${mu}}{${sigma}} = ${z.toFixed(2)}`,
            explanation: 'Transformera till standardnormalfördelningen $N(0, 1)$.',
          },
          {
            title: 'Avläsning i normaltabellen',
            math:
              direction === 'gt'
                ? `P(X > ${targetX}) = 1 - \\Phi(${z.toFixed(2)}) = 1 - ${phiZ.toFixed(4)} = ${ans}`
                : `P(X \\le ${targetX}) = \\Phi(${z.toFixed(2)}) = ${ans}`,
            explanation:
              z < 0
                ? `Utnyttja symmetrin $\\Phi(${z.toFixed(2)}) = 1 - \\Phi(${Math.abs(z).toFixed(2)})$.`
                : 'Slå upp $\\Phi(z)$ i normalfördelningstabellen.',
          },
        ],
      };
    },
  },
  {
    templateId: 'sg3_grund_exp_basic',
    topicId: 'sg3',
    difficulty: 'Grund',
    label: 'Exponentialfördelning: Överlevnad P(T > t) eller P(T <= t)',
    generate: (): GeneratedQuestion => {
      const mean = randChoice([4, 5, 10, 20, 50, 100, 500, 1000]);
      const lambda = 1 / mean;
      const mult = randChoice([0.5, 0.75, 1, 1.25, 1.5, 2]);
      const t = roundTo(mean * mult, 2);
      const mode = randChoice(['gt', 'le'] as const);
      const ans = roundTo(mode === 'gt' ? expSurvival(t, lambda) : expCdf(t, lambda), 4);
      const unitLabel = mean >= 100 ? 'timmar' : 'minuter';
      const sym = mode === 'gt' ? '>' : '\\le';

      return {
        id: nextId('sg3_exp'),
        templateId: 'sg3_grund_exp_basic',
        topicId: 'sg3',
        topicTitle: 'Kontinuerliga fördelningar: Exponentialfördelning',
        difficulty: 'Grund',
        question: `Livslängden (eller väntetiden) $T$ för en komponent är exponentialfördelad med väntevärde $E[T] = ${mean}$ ${unitLabel}. Beräkna sannolikheten $P(T ${sym} ${t})$.`,
        givenValues: { mean, lambda, t, mode },
        correctAnswer: ans,
        tolerance: 0.01,
        unit: 'sannolikhet (0–1)',
        hints: [
          `För $T \\sim \\text{Exp}(\\lambda)$ gäller $E[T] = \\frac{1}{\\lambda}$, alltså $\\lambda = \\frac{1}{${mean}}$.`,
          mode === 'gt'
            ? 'Överlevnadssannolikheten är $P(T > t) = e^{-\\lambda t}$.'
            : 'Fördelningsfunktionen är $P(T \\le t) = 1 - e^{-\\lambda t}$.',
        ],
        steps: [
          {
            title: 'Bestäm intensitetsparametern',
            math: `\\lambda = \\frac{1}{E[T]} = \\frac{1}{${mean}}, \\quad \\lambda t = \\frac{${t}}{${mean}} = ${mult}`,
            explanation: 'Kom ihåg att parameter och väntevärde är varandras inverser i exponentialfördelningen.',
          },
          {
            title: mode === 'gt' ? 'Beräkna överlevnadssannolikheten' : 'Beräkna fördelningsfunktionen',
            math:
              mode === 'gt'
                ? `P(T > ${t}) = e^{-${mult}} = ${ans}`
                : `P(T \\le ${t}) = 1 - e^{-${mult}} = ${ans}`,
            explanation: 'Utvärdera exponentialuttrycket.',
          },
        ],
      };
    },
  },
  {
    templateId: 'sg3_medel_normal_interval',
    topicId: 'sg3',
    difficulty: 'Medel',
    label: 'Normalfördelning: Intervallsannolikhet P(a <= X <= b)',
    generate: (): GeneratedQuestion => {
      const mu = randChoice([50, 100, 250, 500]);
      const sigma = randChoice([4, 8, 10, 12, 20]);
      const z1 = randChoice([-2, -1.5, -1, -0.5, 0.25, 0.5]);
      const z2Options = [-0.5, 0.5, 1, 1.25, 1.5, 2, 2.25].filter((z) => z > z1 + 0.5);
      const z2 = randChoice(z2Options);
      const a = roundTo(mu + z1 * sigma, 2);
      const b = roundTo(mu + z2 * sigma, 2);
      const phi2 = normCdf(b, mu, sigma);
      const phi1 = normCdf(a, mu, sigma);
      const ans = roundTo(phi2 - phi1, 4);

      return {
        id: nextId('sg3_norm_int'),
        templateId: 'sg3_medel_normal_interval',
        topicId: 'sg3',
        topicTitle: 'Kontinuerliga fördelningar: Normalfördelning (intervall)',
        difficulty: 'Medel',
        question: `En mätstorhet följer $X \\sim N(${mu}, ${sigma})$. Beräkna sannolikheten att $X$ hamnar i intervallet $[${a}, ${b}]$, dvs $P(${a} \\le X \\le ${b})$.`,
        givenValues: { mu, sigma, a, b, z1, z2 },
        correctAnswer: ans,
        tolerance: 0.01,
        unit: 'sannolikhet (0–1)',
        hints: [
          'Standardisera både den undre och den övre gränsen till $z_1$ och $z_2$.',
          'Använd sedan $P(a \\le X \\le b) = \\Phi(z_2) - \\Phi(z_1)$.',
        ],
        steps: [
          {
            title: 'Standardisera båda gränserna',
            math: `z_1 = \\frac{${a} - ${mu}}{${sigma}} = ${z1.toFixed(2)}, \\quad z_2 = \\frac{${b} - ${mu}}{${sigma}} = ${z2.toFixed(2)}`,
            explanation: 'Räkna om båda ändpunkterna till standardnormala $z$-värden.',
          },
          {
            title: 'Beräkna intervallsannolikheten',
            math: `P(${a} \\le X \\le ${b}) = \\Phi(${z2.toFixed(2)}) - \\Phi(${z1.toFixed(2)}) = ${phi2.toFixed(4)} - ${phi1.toFixed(4)} = ${ans}`,
            explanation: 'Subtrahera den undre fördelningsfunktionen från den övre.',
          },
        ],
      };
    },
  },
  {
    templateId: 'sg3_medel_exp_advanced',
    topicId: 'sg3',
    difficulty: 'Medel',
    label: 'Exponentialfördelning: Median/kvantil eller minneslöshet',
    generate: (): GeneratedQuestion => {
      const mode = randChoice(['quantile', 'memoryless'] as const);
      if (mode === 'quantile') {
        const mean = randChoice([5, 10, 20, 50, 100, 200]);
        const lambda = 1 / mean;
        const p = randChoice([0.25, 0.5, 0.75, 0.9]);
        const ans = roundTo(expQuantile(p, lambda), 3);
        const label = p === 0.5 ? 'medianlivslängden ($50\\%$-kvantilen)' : `${Math.round(p * 100)}%-kvantilen $t_{${p}}$`;

        return {
          id: nextId('sg3_exp_q'),
          templateId: 'sg3_medel_exp_advanced',
          topicId: 'sg3',
          topicTitle: 'Kontinuerliga fördelningar: Kvantil i Exponentialfördelning',
          difficulty: 'Medel',
          question: `Livslängden $T$ för en sensor är exponentialfördelad med väntevärde $E[T] = ${mean}$ timmar. Bestäm ${label}, dvs värdet $t$ så att $P(T \\le t) = ${p}$.`,
          givenValues: { mode, mean, lambda, p },
          correctAnswer: ans,
          tolerance: Math.max(0.05, roundTo(ans * 0.015, 3)),
          unit: 'timmar',
          hints: [
            `Sätt upp ekvationen $F(t) = 1 - e^{-\\lambda t} = ${p}$ där $\\lambda = 1 / ${mean}$.`,
            'Lös ut $t$: $e^{-\\lambda t} = 1 - p \\implies t = -\\frac{\\ln(1 - p)}{\\lambda}$.',
          ],
          steps: [
            {
              title: 'Ställ upp kvantilekvationen',
              math: `1 - e^{-t/${mean}} = ${p} \\iff e^{-t/${mean}} = ${roundTo(1 - p, 2)}`,
              explanation: 'Isolera exponentialtermen.',
            },
            {
              title: 'Logaritmera och lös ut t',
              math: `t = -${mean} \\cdot \\ln(${roundTo(1 - p, 2)}) = ${ans}`,
              explanation: 'Notera att för exponentialfördelningen är medianen alltid mindre än väntevärdet ($\\ln 2 \\approx 0.693$).',
            },
          ],
        };
      }

      const mean = randChoice([10, 20, 50, 100, 200]);
      const lambda = 1 / mean;
      const already = randChoice([0.5, 1, 1.5, 2]) * mean;
      const extraMult = randChoice([0.5, 0.75, 1, 1.5]);
      const extra = roundTo(mean * extraMult, 2);
      const ans = roundTo(expSurvival(extra, lambda), 4);

      return {
        id: nextId('sg3_exp_mem'),
        templateId: 'sg3_medel_exp_advanced',
        topicId: 'sg3',
        topicTitle: 'Kontinuerliga fördelningar: Exponentialfördelningens minneslöshet',
        difficulty: 'Medel',
        question: `En komponent har exponentialfördelad livslängd med väntevärde $E[T] = ${mean}$ timmar. Komponenten har redan fungerat felfritt i ${already} timmar. Vad är sannolikheten att den fortsätter fungera i minst ${extra} timmar till, dvs $P(T > ${already + extra} \\mid T > ${already})$?`,
        givenValues: { mode, mean, lambda, already, extra },
        correctAnswer: ans,
        tolerance: 0.01,
        unit: 'sannolikhet (0–1)',
        hints: [
          'Utnyttja exponentialfördelningens minneslöshet: $P(T > s + t \\mid T > s) = P(T > t)$.',
          'Hur länge komponenten redan fungerat påverkar alltså inte sannolikheten för återstående livslängd.',
        ],
        steps: [
          {
            title: 'Tillämpa minneslösheten',
            math: `P(T > ${already + extra} \\mid T > ${already}) = P(T > ${extra})`,
            explanation: 'Exponentialfördelningen är den enda kontinuerliga fördelningen med denna egenskap.',
          },
          {
            title: 'Beräkna överlevnadssannolikheten',
            math: `P(T > ${extra}) = e^{-${extra}/${mean}} = e^{-${extraMult}} = ${ans}`,
            explanation: 'Sätt in återstående tid $t$ och intensitet $\\lambda = 1 / E[T]$.',
          },
        ],
      };
    },
  },
  {
    templateId: 'sg3_tenta_normal_inverse',
    topicId: 'sg3',
    difficulty: 'Tenta',
    label: 'Invers normalfördelning: Bestäm gränsvärde/kvantil',
    generate: (): GeneratedQuestion => {
      const mu = randChoice([100, 200, 500, 1000]);
      const sigma = randChoice([8, 10, 15, 20, 25]);
      const alpha = randChoice([0.01, 0.025, 0.05, 0.1]);
      const side = randChoice(['upper', 'lower'] as const);
      const zCrit = lambdaQuantile(alpha);
      const ans = roundTo(side === 'upper' ? normInv(1 - alpha, mu, sigma) : normInv(alpha, mu, sigma), 2);
      const pct = roundTo(alpha * 100, 1);

      return {
        id: nextId('sg3_norm_inv'),
        templateId: 'sg3_tenta_normal_inverse',
        topicId: 'sg3',
        topicTitle: 'Kontinuerliga fördelningar: Invers normalfördelning (kvantil)',
        difficulty: 'Tenta',
        question: `Vikten på ett paket är normalfördelad $X \\sim N(${mu}, ${sigma})$ gram. Bestäm det gränsvärde $c$ så att endast ${pct}% av alla paket ${side === 'upper' ? 'överstiger' : 'understiger'} $c$, dvs $P(X ${side === 'upper' ? '>' : '<'} c) = ${alpha}$.`,
        givenValues: { mu, sigma, alpha, side },
        correctAnswer: ans,
        tolerance: Math.max(0.2, roundTo(sigma * 0.02, 2)),
        unit: 'gram',
        hints: [
          `Slå upp kvantilen $\\lambda_{${alpha}} = ${zCrit.toFixed(3)}$ i kvantiltabellen för $N(0,1)$.`,
          side === 'upper'
            ? 'Eftersom gränsen ligger i övre svansen gäller $c = \\mu + \\lambda_\\alpha \\sigma$.'
            : 'Eftersom gränsen ligger i undre svansen gäller $c = \\mu - \\lambda_\\alpha \\sigma$.',
        ],
        steps: [
          {
            title: 'Bestäm standardnormal kvantil',
            math:
              side === 'upper'
                ? `P(Z > z) = ${alpha} \\implies z = \\lambda_{${alpha}} = ${zCrit.toFixed(3)}`
                : `P(Z < z) = ${alpha} \\implies z = -\\lambda_{${alpha}} = -${zCrit.toFixed(3)}`,
            explanation: 'Läs av kvantilen från standardnormaltabellen.',
          },
          {
            title: 'Transformera tillbaka till X',
            math: `c = ${mu} ${side === 'upper' ? '+' : '-'} ${zCrit.toFixed(3)} \\cdot ${sigma} = ${ans}`,
            explanation: 'Lös ut $c$ ur $z = (c - \\mu)/\\sigma$.',
          },
        ],
      };
    },
  },
  {
    templateId: 'sg3_tenta_pdf_integral',
    topicId: 'sg3',
    difficulty: 'Tenta',
    label: 'Kontinuerlig täthetsfunktion f(x): Normering, P(X > a) eller E[X]',
    generate: (): GeneratedQuestion => {
      const family = randChoice(['power', 'linear_down'] as const);
      if (family === 'power') {
        const k = randChoice([1, 2]);
        const b = randChoice([2, 3, 4]);
        const ask = randChoice(['const', 'prob', 'ev'] as const);
        const c = (k + 1) / Math.pow(b, k + 1);
        const xExpr = k === 1 ? 'x' : 'x^2';

        if (ask === 'const') {
          const ans = roundTo(c, 4);
          return {
            id: nextId('sg3_pdf_c'),
            templateId: 'sg3_tenta_pdf_integral',
            topicId: 'sg3',
            topicTitle: 'Kontinuerliga slumpvariabler: Normering av täthetsfunktion',
            difficulty: 'Tenta',
            question: `En kontinuerlig slumpvariabel $X$ har täthetsfunktionen $f(x) = c\\,${xExpr}$ för $0 \\le x \\le ${b}$ och $f(x) = 0$ annars. Bestäm konstanten $c$ så att $f(x)$ blir en giltig täthetsfunktion.`,
            givenValues: { family, k, b, ask },
            correctAnswer: ans,
            tolerance: 0.005,
            hints: [
              'För en täthetsfunktion måste totalarean under kurvan vara 1: $\\int_{-\\infty}^{\\infty} f(x)\\,dx = 1$.',
              `Integrera $c\\,${xExpr}$ från $0$ till $${b}$ och lös ut $c$.`,
            ],
            steps: [
              {
                title: 'Normeringsvillkor',
                math: `\\int_0^{${b}} c\\,${xExpr}\\,dx = c \\left[\\frac{x^{${k + 1}}}{${k + 1}}\\right]_0^{${b}} = c \\cdot \\frac{${Math.pow(b, k + 1)}}{${k + 1}} = 1`,
                explanation: 'Totala sannolikheten över hela utfallsrummet måste vara exakt 1.',
              },
              {
                title: 'Lös ut konstanten c',
                math: `c = \\frac{${k + 1}}{${Math.pow(b, k + 1)}} = ${ans}`,
                explanation: 'Dividera för att få normeringskonstanten.',
              },
            ],
          };
        }

        if (ask === 'prob') {
          const a = randInt(1, b - 1);
          const ans = roundTo(1 - Math.pow(a / b, k + 1), 4);
          return {
            id: nextId('sg3_pdf_p'),
            templateId: 'sg3_tenta_pdf_integral',
            topicId: 'sg3',
            topicTitle: 'Kontinuerliga slumpvariabler: Integrering av täthetsfunktion',
            difficulty: 'Tenta',
            question: `En kontinuerlig slumpvariabel $X$ har täthetsfunktionen $f(x) = \\frac{${k + 1}}{${Math.pow(b, k + 1)}}${xExpr}$ på intervallet $[0, ${b}]$ (och $0$ annars). Beräkna sannolikheten $P(X > ${a})$.`,
            givenValues: { family, k, b, a, ask },
            correctAnswer: ans,
            tolerance: 0.01,
            unit: 'sannolikhet (0–1)',
            hints: [
              `Beräkna integralen $P(X > ${a}) = \\int_{${a}}^{${b}} f(x)\\,dx$.`,
              `Du kan också beräkna $F(x) = (x/${b})^{${k + 1}}$ och använda $1 - F(${a})$.`,
            ],
            steps: [
              {
                title: 'Integrera täthetsfunktionen',
                math: `P(X > ${a}) = \\int_{${a}}^{${b}} \\frac{${k + 1}}{${Math.pow(b, k + 1)}}${xExpr}\\,dx = \\left[\\frac{x^{${k + 1}}}{${Math.pow(b, k + 1)}}\\right]_{${a}}^{${b}}`,
                explanation: 'Arean under $f(x)$ från $a$ till $b$ ger sannolikheten.',
              },
              {
                title: 'Sätt in gränserna',
                math: `P(X > ${a}) = 1 - \\frac{${Math.pow(a, k + 1)}}{${Math.pow(b, k + 1)}} = ${ans}`,
                explanation: 'Förenkla kvoten.',
              },
            ],
          };
        }

        const ans = roundTo(((k + 1) / (k + 2)) * b, 4);
        return {
          id: nextId('sg3_pdf_ev'),
          templateId: 'sg3_tenta_pdf_integral',
          topicId: 'sg3',
          topicTitle: 'Kontinuerliga slumpvariabler: Väntevärde ur täthetsfunktion',
          difficulty: 'Tenta',
          question: `En kontinuerlig slumpvariabel $X$ har täthetsfunktionen $f(x) = \\frac{${k + 1}}{${Math.pow(b, k + 1)}}${xExpr}$ för $0 \\le x \\le ${b}$ (och $0$ annars). Beräkna väntevärdet $E[X]$.`,
          givenValues: { family, k, b, ask },
          correctAnswer: ans,
          tolerance: 0.01,
          hints: [
            'Definitionen av väntevärde för en kontinuerlig variabel är $E[X] = \\int_{-\\infty}^{\\infty} x \\cdot f(x)\\,dx$.',
          ],
          steps: [
            {
              title: 'Ställ upp väntevärdesintegralen',
              math: `E[X] = \\int_0^{${b}} x \\cdot \\frac{${k + 1}}{${Math.pow(b, k + 1)}}${xExpr}\\,dx = \\frac{${k + 1}}{${Math.pow(b, k + 1)}} \\left[\\frac{x^{${k + 2}}}{${k + 2}}\\right]_0^{${b}}`,
              explanation: 'Multiplicera täthetsfunktionen med $x$ och integrera över stödet $[0, b]$.',
            },
            {
              title: 'Förenkla resultatet',
              math: `E[X] = \\frac{${k + 1}}{${k + 2}} \\cdot ${b} = ${ans}`,
              explanation: 'Förkorta potenserna av $b$.',
            },
          ],
        };
      }

      // Linear descending triangle density f(x) = c(b - x) on [0, b]
      const b = randChoice([2, 3, 4, 6]);
      const ask = randChoice(['ev', 'prob'] as const);
      if (ask === 'ev') {
        const ans = roundTo(b / 3, 4);
        return {
          id: nextId('sg3_tri_ev'),
          templateId: 'sg3_tenta_pdf_integral',
          topicId: 'sg3',
          topicTitle: 'Kontinuerliga slumpvariabler: Väntevärde (triangeltäthet)',
          difficulty: 'Tenta',
          question: `En slumpvariabel $X$ har täthetsfunktionen $f(x) = \\frac{2}{${b * b}}(${b} - x)$ för $0 \\le x \\le ${b}$ och $0$ annars. Beräkna väntevärdet $E[X]$.`,
          givenValues: { family, b, ask },
          correctAnswer: ans,
          tolerance: 0.01,
          hints: [
            `Beräkna $E[X] = \\int_0^{${b}} x \\cdot \\frac{2}{${b * b}}(${b} - x)\\,dx$.`,
          ],
          steps: [
            {
              title: 'Integrera x f(x)',
              math: `E[X] = \\frac{2}{${b * b}} \\int_0^{${b}} (${b}x - x^2)\\,dx = \\frac{2}{${b * b}} \\left[\\frac{${b}x^2}{2} - \\frac{x^3}{3}\\right]_0^{${b}}`,
              explanation: 'Utveckla produkten och integrera termvis.',
            },
            {
              title: 'Beräkna gränserna',
              math: `E[X] = \\frac{2}{${b * b}} \\cdot \\frac{${b}^3}{6} = \\frac{${b}}{3} = ${ans}`,
              explanation: 'Tyngdpunkten för en rätvinklig triangel på $[0, b]$ ligger vid $b/3$.',
            },
          ],
        };
      }

      const a = randInt(1, b - 1);
      const ans = roundTo((2 * a) / b - (a * a) / (b * b), 4);
      return {
        id: nextId('sg3_tri_p'),
        templateId: 'sg3_tenta_pdf_integral',
        topicId: 'sg3',
        topicTitle: 'Kontinuerliga slumpvariabler: Fördelningsfunktion ur f(x)',
        difficulty: 'Tenta',
        question: `En slumpvariabel $X$ har täthetsfunktionen $f(x) = \\frac{2}{${b * b}}(${b} - x)$ för $0 \\le x \\le ${b}$ och $0$ annars. Beräkna sannolikheten $P(X \\le ${a})$.`,
        givenValues: { family, b, a, ask },
        correctAnswer: ans,
        tolerance: 0.01,
        unit: 'sannolikhet (0–1)',
        hints: [
          `Integrera täthetsfunktionen från $0$ till $${a}$: $P(X \\le ${a}) = \\int_0^{${a}} \\frac{2}{${b * b}}(${b} - x)\\,dx$.`,
        ],
        steps: [
          {
            title: 'Ställ upp integralen',
            math: `P(X \\le ${a}) = \\frac{2}{${b * b}} \\left[${b}x - \\frac{x^2}{2}\\right]_0^{${a}}`,
            explanation: 'Integrera $f(x)$ över $[0, a]$.',
          },
          {
            title: 'Beräkna värdet',
            math: `P(X \\le ${a}) = \\frac{2}{${b * b}}\\left(${b * a} - ${roundTo((a * a) / 2, 2)}\\right) = ${ans}`,
            explanation: 'Utvärdera uttrycket.',
          },
        ],
      };
    },
  },

  // =========================================================================
  // MODUL 4 (sg4): Linjärkombinationer, Kvantiler & CGS
  // =========================================================================
  {
    templateId: 'sg4_grund_standard_error',
    topicId: 'sg4',
    difficulty: 'Grund',
    label: 'Medelfel D(X̄) och varians V(X̄) för stickprovsmedelvärdet',
    generate: (): GeneratedQuestion => {
      const mu = randChoice([40, 50, 70, 80, 120]);
      const sigma = randChoice([8, 10, 12, 16, 20, 24]);
      const n = randChoice([16, 25, 36, 49, 64, 100]);
      const ask = randChoice(['std', 'var'] as const);
      const ans = roundTo(ask === 'std' ? sigma / Math.sqrt(n) : (sigma * sigma) / n, 4);

      return {
        id: nextId('sg4_se'),
        templateId: 'sg4_grund_standard_error',
        topicId: 'sg4',
        topicTitle: `CGS: ${ask === 'std' ? 'Medelfel' : 'Varians'} för stickprovsmedelvärde`,
        difficulty: 'Grund',
        question: `Från en population med väntevärde $\\mu = ${mu}$ och standardavvikelse $\\sigma = ${sigma}$ dras ett oberoende stickprov med $n = ${n}$ observationer. Beräkna ${ask === 'std' ? 'standardavvikelsen (medelfelet) $D(\\bar{X})$' : 'variansen $V(\\bar{X})$'} för stickprovsmedelvärdet.`,
        givenValues: { mu, sigma, n, ask },
        correctAnswer: ans,
        tolerance: 0.03,
        hints: [
          'För ett stickprovsmedelvärde av $n$ oberoende observationer gäller $V(\\bar{X}) = \\frac{\\sigma^2}{n}$ och $D(\\bar{X}) = \\frac{\\sigma}{\\sqrt{n}}$.',
        ],
        steps: [
          {
            title: ask === 'std' ? 'Medelfelets formel' : 'Medelvärdets varians',
            math:
              ask === 'std'
                ? `D(\\bar{X}) = \\frac{\\sigma}{\\sqrt{n}} = \\frac{${sigma}}{\\sqrt{${n}}} = \\frac{${sigma}}{${Math.sqrt(n)}} = ${ans}`
                : `V(\\bar{X}) = \\frac{\\sigma^2}{n} = \\frac{${sigma}^2}{${n}} = \\frac{${sigma * sigma}}{${n}} = ${ans}`,
            explanation: 'Spridningen för stickprovsmedelvärdet avtar när stickprovsstorleken $n$ ökar.',
          },
        ],
      };
    },
  },
  {
    templateId: 'sg4_grund_linear_basic',
    topicId: 'sg4',
    difficulty: 'Grund',
    label: 'Linjärkombinationer: E[aX + bY + c] eller V(X - Y)',
    generate: (): GeneratedQuestion => {
      const mode = randChoice(['ev', 'var_diff'] as const);
      if (mode === 'ev') {
        const ex = randInt(4, 15);
        const ey = randInt(3, 12);
        const a = randChoice([2, 3, 4]);
        const b = randChoice([-3, -2, 2, 3]);
        const c = randChoice([-10, -5, 5, 10, 12]);
        const ans = a * ex + b * ey + c;
        const bStr = b >= 0 ? `+ ${b}Y` : `- ${Math.abs(b)}Y`;
        const cStr = c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`;

        return {
          id: nextId('sg4_lin_ev'),
          templateId: 'sg4_grund_linear_basic',
          topicId: 'sg4',
          topicTitle: 'Linjärkombinationer: Väntevärde',
          difficulty: 'Grund',
          question: `Två slumpvariabler $X$ och $Y$ har väntevärdena $E[X] = ${ex}$ och $E[Y] = ${ey}$. Beräkna väntevärdet $E[${a}X ${bStr} ${cStr}]$.`,
          givenValues: { mode, ex, ey, a, b, c },
          correctAnswer: ans,
          tolerance: 0.05,
          hints: [
            'Väntevärdet är alltid linjärt: $E[aX + bY + c] = aE[X] + bE[Y] + c$ (även om $X$ och $Y$ skulle vara beroende).',
          ],
          steps: [
            {
              title: 'Väntevärdets linjäritet',
              math: `E[${a}X ${bStr} ${cStr}] = ${a} \\cdot ${ex} ${fmtSigned(b * ey, 0)} ${cStr} = ${ans}`,
              explanation: 'Sätt in de givna väntevärdena direkt.',
            },
          ],
        };
      }

      const vx = randChoice([4, 9, 12, 16, 25]);
      const vy = randChoice([4, 9, 16, 20, 25]);
      const ans = vx + vy;

      return {
        id: nextId('sg4_lin_diff'),
        templateId: 'sg4_grund_linear_basic',
        topicId: 'sg4',
        topicTitle: 'Linjärkombinationer: Varians för differens',
        difficulty: 'Grund',
        question: `Låt $X$ och $Y$ vara **oberoende** slumpvariabler med varianserna $V(X) = ${vx}$ och $V(Y) = ${vy}$. Beräkna variansen för differensen $V(X - Y)$.`,
        givenValues: { mode, vx, vy },
        correctAnswer: ans,
        tolerance: 0.05,
        hints: [
          'Se upp med minustecknet! För oberoende variabler gäller $V(X - Y) = 1^2 V(X) + (-1)^2 V(Y) = V(X) + V(Y)$.',
        ],
        steps: [
          {
            title: 'Varians av en differens',
            math: `V(X - Y) = V(X) + (-1)^2 V(Y) = ${vx} + ${vy} = ${ans}`,
            explanation: 'Osäkerheten adderas alltid när man subtraherar oberoende slumpvariabler.',
          },
        ],
      };
    },
  },
  {
    templateId: 'sg4_medel_linear_var',
    topicId: 'sg4',
    difficulty: 'Medel',
    label: 'Allmän linjärkombination: V(aX - bY + c) och D(aX - bY + c)',
    generate: (): GeneratedQuestion => {
      const a = randChoice([2, 3, 4]);
      const b = randChoice([2, 3, 5]);
      const c = randChoice([5, 10, 15, 20]);
      const sx = randChoice([2, 3, 4, 5]);
      const sy = randChoice([2, 3, 4]);
      const vx = sx * sx;
      const vy = sy * sy;
      const totalVar = a * a * vx + b * b * vy;
      const askStd = randChoice([false, true]);
      const ans = askStd ? roundTo(Math.sqrt(totalVar), 3) : totalVar;

      return {
        id: nextId('sg4_lin_var'),
        templateId: 'sg4_medel_linear_var',
        topicId: 'sg4',
        topicTitle: 'Linjärkombinationer: Varians & standardavvikelse',
        difficulty: 'Medel',
        question: `Två oberoende slumpvariabler $X$ och $Y$ har standardavvikelserna $D(X) = ${sx}$ och $D(Y) = ${sy}$. Beräkna ${askStd ? 'standardavvikelsen' : 'variansen'} för $W = ${a}X - ${b}Y + ${c}$, dvs ${askStd ? '$D(W)$' : '$V(W)$'}.`,
        givenValues: { a, b, c, sx, sy, askStd: askStd ? 1 : 0 },
        correctAnswer: ans,
        tolerance: askStd ? 0.03 : 0.1,
        hints: [
          'Konstanten $+c$ påverkar inte spridningen alls, och koefficienterna $a$ och $-b$ kvadreras alltid i variansen.',
          `Använd $V(${a}X - ${b}Y + ${c}) = ${a}^2 V(X) + (-${b})^2 V(Y)$ med $V(X) = D(X)^2$ och $V(Y) = D(Y)^2$.`,
        ],
        steps: [
          {
            title: 'Omvandla standardavvikelser till varianser',
            math: `V(X) = ${sx}^2 = ${vx}, \\quad V(Y) = ${sy}^2 = ${vy}`,
            explanation: 'Räkneregeln för linjärkombinationer gäller varianser, inte direkt standardavvikelser.',
          },
          {
            title: 'Beräkna variansen V(W)',
            math: `V(W) = ${a}^2 \\cdot ${vx} + (-${b})^2 \\cdot ${vy} + 0 = ${a * a * vx} + ${b * b * vy} = ${totalVar}`,
            explanation: 'Kvadrera koefficienterna och stryk den additiva konstanten.',
          },
          ...(askStd
            ? [
                {
                  title: 'Ta roten ur för standardavvikelsen',
                  math: `D(W) = \\sqrt{${totalVar}} = ${ans}`,
                  explanation: 'Ta kvadratroten ur den totala variansen.',
                },
              ]
            : []),
        ],
      };
    },
  },
  {
    templateId: 'sg4_medel_clt_mean',
    topicId: 'sg4',
    difficulty: 'Medel',
    label: 'CGS för stickprovsmedelvärdet P(X̄ > c) eller P(X̄ < c)',
    generate: (): GeneratedQuestion => {
      const mu = randChoice([50, 80, 100, 120, 200]);
      const sigma = randChoice([12, 16, 20, 24]);
      const n = randChoice([36, 64, 100]);
      const se = sigma / Math.sqrt(n);
      const z = randChoice([-2, -1.5, -1, 1, 1.5, 2]);
      const cutoff = roundTo(mu + z * se, 2);
      const side = randChoice(['gt', 'lt'] as const);
      const phiZ = stdNormCdf(z);
      const ans = roundTo(side === 'gt' ? 1 - phiZ : phiZ, 4);
      const sym = side === 'gt' ? '>' : '<';

      return {
        id: nextId('sg4_clt_mean'),
        templateId: 'sg4_medel_clt_mean',
        topicId: 'sg4',
        topicTitle: 'Centrala gränsvärdessatsen: Stickprovsmedelvärde',
        difficulty: 'Medel',
        question: `En okänd fördelning har väntevärde $\\mu = ${mu}$ och standardavvikelse $\\sigma = ${sigma}$. Ett slumpmässigt stickprov på $n = ${n}$ oberoende observationer dras. Använd Centrala gränsvärdessatsen (CGS) för att beräkna sannolikheten $P(\\bar{X} ${sym} ${cutoff})$.`,
        givenValues: { mu, sigma, n, cutoff, z, side },
        correctAnswer: ans,
        tolerance: 0.01,
        unit: 'sannolikhet (0–1)',
        hints: [
          `Enligt CGS gäller $\\bar{X} \\approx N\\left(${mu}, \\frac{${sigma}}{\\sqrt{${n}}}\\right)$.`,
          'Standardisera med $z = \\frac{c - \\mu}{\\sigma / \\sqrt{n}}$ och slå upp i normaltabellen.',
        ],
        steps: [
          {
            title: 'Fördelning enligt CGS',
            math: `D(\\bar{X}) = \\frac{${sigma}}{\\sqrt{${n}}} = ${se.toFixed(3)} \\implies \\bar{X} \\approx N(${mu}, ${se.toFixed(3)})`,
            explanation: 'Eftersom $n \\ge 30$ är stickprovsmedelvärdet approximativt normalfördelat.',
          },
          {
            title: 'Standardisera och beräkna sannolikheten',
            math:
              side === 'gt'
                ? `z = \\frac{${cutoff} - ${mu}}{${se.toFixed(3)}} = ${z.toFixed(2)}, \\quad P(\\bar{X} > ${cutoff}) \\approx 1 - \\Phi(${z.toFixed(2)}) = ${ans}`
                : `z = \\frac{${cutoff} - ${mu}}{${se.toFixed(3)}} = ${z.toFixed(2)}, \\quad P(\\bar{X} < ${cutoff}) \\approx \\Phi(${z.toFixed(2)}) = ${ans}`,
            explanation: 'Avläs motsvarande värde i standardnormaltabellen.',
          },
        ],
      };
    },
  },
  {
    templateId: 'sg4_tenta_clt_sum',
    topicId: 'sg4',
    difficulty: 'Tenta',
    label: 'CGS för summan av n oberoende variabler (t.ex. hisslast/totalvikt)',
    generate: (): GeneratedQuestion => {
      const scenario = randChoice([
        { item: 'passagerare i en hiss', unit: 'kg', mu: 75, sigma: 15, n: 25 },
        { item: 'paket i en fraktcontainer', unit: 'kg', mu: 12, sigma: 3, n: 36 },
        { item: 'kunder i en kö (väntetid)', unit: 'minuter', mu: 4, sigma: 1.5, n: 64 },
        { item: 'komponenter i ett batteripack', unit: 'gram', mu: 50, sigma: 6, n: 49 },
      ]);
      const sumMu = scenario.n * scenario.mu;
      const sumSigma = scenario.sigma * Math.sqrt(scenario.n);
      const z = randChoice([-1.5, -1, 1, 1.25, 1.5, 2]);
      const limit = roundTo(sumMu + z * sumSigma, 2);
      const side = randChoice(['gt', 'le'] as const);
      const phiZ = stdNormCdf(z);
      const ans = roundTo(side === 'gt' ? 1 - phiZ : phiZ, 4);
      const sym = side === 'gt' ? '>' : '\\le';

      return {
        id: nextId('sg4_clt_sum'),
        templateId: 'sg4_tenta_clt_sum',
        topicId: 'sg4',
        topicTitle: 'Centrala gränsvärdessatsen: Summa av slumpvariabler',
        difficulty: 'Tenta',
        question: `Varje enskild observation bland ${scenario.n} oberoende ${scenario.item} har väntevärde $\\mu = ${scenario.mu}$ ${scenario.unit} och standardavvikelse $\\sigma = ${scenario.sigma}$ ${scenario.unit}. Låt $S = \\sum_{i=1}^{${scenario.n}} X_i$ vara totalsumman. Använd CGS för att beräkna $P(S ${sym} ${limit})$.`,
        givenValues: { mu: scenario.mu, sigma: scenario.sigma, n: scenario.n, limit, z, side },
        correctAnswer: ans,
        tolerance: 0.01,
        unit: 'sannolikhet (0–1)',
        hints: [
          `För summan av $n = ${scenario.n}$ oberoende variabler gäller $E[S] = n\\mu$ och $D(S) = \\sigma\\sqrt{n}$.`,
          'Standardisera $S$ till $Z = \\frac{S - n\\mu}{\\sigma\\sqrt{n}}$ och slå upp i normaltabellen.',
        ],
        steps: [
          {
            title: 'Väntevärde och standardavvikelse för summan S',
            math: `E[S] = ${scenario.n} \\cdot ${scenario.mu} = ${sumMu}, \\quad D(S) = ${scenario.sigma} \\cdot \\sqrt{${scenario.n}} = ${sumSigma}`,
            explanation: 'Kom ihåg att standardavvikelsen för en summa växer med $\\sqrt{n}$, inte med $n$.',
          },
          {
            title: 'Standardisering och sannolikhet',
            math:
              side === 'gt'
                ? `z = \\frac{${limit} - ${sumMu}}{${sumSigma}} = ${z.toFixed(2)}, \\quad P(S > ${limit}) \\approx 1 - \\Phi(${z.toFixed(2)}) = ${ans}`
                : `z = \\frac{${limit} - ${sumMu}}{${sumSigma}} = ${z.toFixed(2)}, \\quad P(S \\le ${limit}) \\approx \\Phi(${z.toFixed(2)}) = ${ans}`,
            explanation: 'Tillämpa CGS och avläs i normalfördelningstabellen.',
          },
        ],
      };
    },
  },
  {
    templateId: 'sg4_tenta_binom_continuity',
    topicId: 'sg4',
    difficulty: 'Tenta',
    label: 'Normalapproximation till Binomial med kontinuitetskorrektion',
    generate: (): GeneratedQuestion => {
      const config = randChoice([
        { n: 100, p: 0.5, mu: 50, sd: 5 },
        { n: 100, p: 0.2, mu: 20, sd: 4 },
        { n: 144, p: 0.5, mu: 72, sd: 6 },
        { n: 100, p: 0.36, mu: 36, sd: 4.8 },
        { n: 200, p: 0.2, mu: 40, sd: Math.sqrt(32) },
      ]);
      const side = randChoice(['le', 'ge'] as const);
      const offset = randChoice([-6, -4, -2, 2, 4, 6]);
      const k = config.mu + offset;
      const correctedK = side === 'le' ? k + 0.5 : k - 0.5;
      const z = (correctedK - config.mu) / config.sd;
      const ans = roundTo(side === 'le' ? stdNormCdf(z) : 1 - stdNormCdf(z), 4);
      const sym = side === 'le' ? '\\le' : '\\ge';

      return {
        id: nextId('sg4_cont_corr'),
        templateId: 'sg4_tenta_binom_continuity',
        topicId: 'sg4',
        topicTitle: 'CGS: Normalapproximation med halvkorrektion',
        difficulty: 'Tenta',
        question: `Låt $X \\sim \\text{Bin}(${config.n}, ${config.p})$. Eftersom $np(1-p) = ${roundTo(config.sd * config.sd, 2)} \\ge 10$ kan normalapproximation användas. Beräkna $P(X ${sym} ${k})$ med **kontinuitetskorrektion (halvkorrektion)**.`,
        givenValues: { n: config.n, p: config.p, k, side },
        correctAnswer: ans,
        tolerance: 0.015,
        unit: 'sannolikhet (0–1)',
        hints: [
          `Beräkna $\\mu = np = ${config.mu}$ och $\\sigma = \\sqrt{np(1-p)} = ${config.sd.toFixed(3)}$.`,
          side === 'le'
            ? `Med halvkorrektion blir $P(X \\le ${k}) \\approx P(Y \\le ${k} + 0.5) = P(Y \\le ${correctedK})$.`
            : `Med halvkorrektion blir $P(X \\ge ${k}) \\approx P(Y \\ge ${k} - 0.5) = P(Y \\ge ${correctedK})$.`,
        ],
        steps: [
          {
            title: 'Parametrar för normalapproximationen',
            math: `\\mu = np = ${config.mu}, \\quad \\sigma = \\sqrt{np(1-p)} = ${config.sd.toFixed(4)}`,
            explanation: 'Villkoret $np(1-p) \\ge 10$ är uppfyllt.',
          },
          {
            title: 'Halvkorrektion och standardisering',
            math: `z = \\frac{${correctedK} - ${config.mu}}{${config.sd.toFixed(4)}} = ${z.toFixed(3)}`,
            explanation:
              side === 'le'
                ? 'För $X \\le k$ läggs $+0.5$ till för att inkludera hela stapeln vid $k$.'
                : 'För $X \\ge k$ dras $-0.5$ ifrån för att inkludera hela stapeln vid $k$.',
          },
          {
            title: 'Sannolikhet',
            math:
              side === 'le'
                ? `P(X \\le ${k}) \\approx \\Phi(${z.toFixed(3)}) = ${ans}`
                : `P(X \\ge ${k}) \\approx 1 - \\Phi(${z.toFixed(3)}) = ${ans}`,
            explanation: 'Avläs värdet i normaltabellen.',
          },
        ],
      };
    },
  },

  // =========================================================================
  // MODUL 5 (sg5): Punktskattningar & Maximum Likelihood
  // =========================================================================
  {
    templateId: 'sg5_grund_sample_var',
    topicId: 'sg5',
    difficulty: 'Grund',
    label: 'Stickprovsvarians s² och stickprovsstandardavvikelse s',
    generate: (): GeneratedQuestion => {
      const center = randInt(5, 20);
      const offsets = randChoice([
        [-3, -1, 1, 3],
        [-4, -2, 2, 4],
        [-4, 0, 0, 4],
        [-3, -1, 0, 1, 3],
        [-4, -2, 0, 2, 4],
        [-5, -1, 0, 1, 5],
      ]);
      const sample = shuffle(offsets.map((d) => center + d));
      const n = sample.length;
      const xBar = calcMean(sample);
      const s2 = calcVariance(sample, true);
      const askStd = randChoice([false, true]);
      const ans = askStd ? roundTo(Math.sqrt(s2), 3) : roundTo(s2, 3);
      const sumSq = sample.reduce((acc, x) => acc + (x - xBar) ** 2, 0);

      return {
        id: nextId('sg5_s2'),
        templateId: 'sg5_grund_sample_var',
        topicId: 'sg5',
        topicTitle: `Punktskattning: Väntevärdesriktig ${askStd ? 'standardavvikelse s' : 'stickprovsvarians s²'}`,
        difficulty: 'Grund',
        question: `Ett slumpmässigt stickprov gav observationerna: $[${sample.join(', ')}]$. Beräkna den väntevärdesriktiga ${askStd ? 'stickprovsstandardavvikelsen $s$' : 'stickprovsvariansen $s^2$'}.`,
        givenValues: { sample: sample.join(', '), n, askStd: askStd ? 1 : 0 },
        correctAnswer: ans,
        tolerance: 0.02,
        hints: [
          'Beräkna först stickprovsmedelvärdet $\\bar{x} = \\frac{1}{n}\\sum x_i$.',
          `Kom ihåg att dela kvadratsumman med $n - 1 = ${n - 1}$ (inte $n$) för väntevärdesriktighet.`,
        ],
        steps: [
          {
            title: 'Stickprovsmedelvärde',
            math: `\\bar{x} = \\frac{${sample.join(' + ')}}{${n}} = ${xBar}`,
            explanation: 'Beräkna medelvärdet av observationerna.',
          },
          {
            title: 'Stickprovsvarians s²',
            math: `s^2 = \\frac{1}{${n} - 1} \\sum_{i=1}^{${n}} (x_i - ${xBar})^2 = \\frac{${sumSq}}{${n - 1}} = ${roundTo(s2, 4)}`,
            explanation: 'Dividera summan av kvadrerade avvikelser med $n - 1$.',
          },
          ...(askStd
            ? [
                {
                  title: 'Stickprovsstandardavvikelse s',
                  math: `s = \\sqrt{${roundTo(s2, 4)}} = ${ans}`,
                  explanation: 'Ta kvadratroten ur stickprovsvariansen.',
                },
              ]
            : []),
        ],
      };
    },
  },
  {
    templateId: 'sg5_grund_ml_poisson_binom',
    topicId: 'sg5',
    difficulty: 'Grund',
    label: 'ML-skattning för Poisson Po(λ) eller Binomial Bin(n, p)',
    generate: (): GeneratedQuestion => {
      const mode = randChoice(['poisson', 'binom'] as const);
      if (mode === 'poisson') {
        const n = randChoice([4, 5, 6]);
        const sample = Array.from({ length: n }, () => randInt(1, 7));
        const sum = sample.reduce((a, b) => a + b, 0);
        const ans = roundTo(sum / n, 3);

        return {
          id: nextId('sg5_ml_po'),
          templateId: 'sg5_grund_ml_poisson_binom',
          topicId: 'sg5',
          topicTitle: 'Punktskattning: Maximum Likelihood (Poisson)',
          difficulty: 'Grund',
          question: `Ett oberoende stickprov med $n = ${n}$ observationer från en Poissonfördelning $\\text{Po}(\\lambda)$ gav värdena: $[${sample.join(', ')}]$. Vad blir Maximum Likelihood-skattningen $\\hat{\\lambda}_{ML}$?`,
          givenValues: { mode, sample: sample.join(', '), n },
          correctAnswer: ans,
          tolerance: 0.015,
          hints: [
            'För $\\text{Po}(\\lambda)$ blir log-likelihood-ekvationen $l\'(\\lambda) = \\frac{\\sum x_i}{\\lambda} - n = 0$.',
            'ML-skattningen är alltså exakt stickprovsmedelvärdet $\\hat{\\lambda}_{ML} = \\bar{x}$.',
          ],
          steps: [
            {
              title: 'ML-estimator för Poissonfördelning',
              math: `\\hat{\\lambda}_{ML} = \\frac{1}{n}\\sum_{i=1}^n x_i = \\bar{x}`,
              explanation: 'Log-likelihoodfunktionen maximeras vid stickprovsmedelvärdet.',
            },
            {
              title: 'Beräkning',
              math: `\\hat{\\lambda}_{ML} = \\frac{${sample.join(' + ')}}{${n}} = \\frac{${sum}}{${n}} = ${ans}`,
              explanation: 'Summera observationerna och dela med $n$.',
            },
          ],
        };
      }

      const n = randChoice([20, 25, 40, 50, 80, 100]);
      const k = randInt(Math.round(n * 0.15), Math.round(n * 0.85));
      const ans = roundTo(k / n, 4);

      return {
        id: nextId('sg5_ml_bin'),
        templateId: 'sg5_grund_ml_poisson_binom',
        topicId: 'sg5',
        topicTitle: 'Punktskattning: Maximum Likelihood (Binomial)',
        difficulty: 'Grund',
        question: `I ett binomialförsök med $n = ${n}$ oberoende prövningar observerades $k = ${k}$ lyckade utfall. Bestäm Maximum Likelihood-skattningen $\\hat{p}_{ML}$ för sannolikheten $p$.`,
        givenValues: { mode, n, k },
        correctAnswer: ans,
        tolerance: 0.005,
        unit: 'sannolikhet (0–1)',
        hints: [
          'Derivering av $l(p) = \\text{konst} + k\\ln p + (n-k)\\ln(1-p)$ ger $\\hat{p}_{ML} = \\frac{k}{n}$.',
        ],
        steps: [
          {
            title: 'ML-skattning av proportionen p',
            math: `\\hat{p}_{ML} = \\frac{k}{n} = \\frac{${k}}{${n}} = ${ans}`,
            explanation: 'ML-skattningen av $p$ är den observerade relativa frekvensen.',
          },
        ],
      };
    },
  },
  {
    templateId: 'sg5_medel_ml_exp',
    topicId: 'sg5',
    difficulty: 'Medel',
    label: 'ML-skattning för Exponentialfördelning Exp(λ)',
    generate: (): GeneratedQuestion => {
      const n = randChoice([4, 5]);
      const sample = Array.from({ length: n }, () => randChoice([1.5, 2, 2.5, 3, 4, 5, 6, 8]));
      const sum = roundTo(sample.reduce((a, b) => a + b, 0), 2);
      const xBar = sum / n;
      const ans = roundTo(n / sum, 4);

      return {
        id: nextId('sg5_ml_exp'),
        templateId: 'sg5_medel_ml_exp',
        topicId: 'sg5',
        topicTitle: 'Punktskattning: Maximum Likelihood (Exponential)',
        difficulty: 'Medel',
        question: `Ett stickprov på $n = ${n}$ oberoende livslängder (i timmar) från en exponentialfördelning $\\text{Exp}(\\lambda)$ med täthetsfunktion $f(x) = \\lambda e^{-\\lambda x}$ gav värdena: $[${sample.join(', ')}]$. Beräkna ML-skattningen $\\hat{\\lambda}_{ML}$.`,
        givenValues: { sample: sample.join(', '), n, sum },
        correctAnswer: ans,
        tolerance: 0.01,
        hints: [
          'Ställ upp log-likelihoodfunktionen: $l(\\lambda) = n \\ln \\lambda - \\lambda \\sum x_i$.',
          'Sätt $l\'(\\lambda) = \\frac{n}{\\lambda} - \\sum x_i = 0$, vilket ger $\\hat{\\lambda}_{ML} = \\frac{n}{\\sum x_i} = \\frac{1}{\\bar{x}}$.',
        ],
        steps: [
          {
            title: 'Log-likelihood och derivata',
            math: `l(\\lambda) = n\\ln\\lambda - \\lambda\\sum_{i=1}^n x_i \\implies l'(\\lambda) = \\frac{n}{\\lambda} - \\sum_{i=1}^n x_i = 0`,
            explanation: 'Andraderivatan $l\'\'(\\lambda) = -n/\\lambda^2 < 0$ bekräftar ett maximum.',
          },
          {
            title: 'Beräkna ML-skattningen',
            math: `\\hat{\\lambda}_{ML} = \\frac{n}{\\sum x_i} = \\frac{${n}}{${sum}} = \\frac{1}{${xBar.toFixed(3)}} = ${ans}`,
            explanation: 'Notera att intensitetsskattningen är inversen av medellivslängden.',
          },
        ],
      };
    },
  },
  {
    templateId: 'sg5_medel_ml_normal_sigma2',
    topicId: 'sg5',
    difficulty: 'Medel',
    label: 'ML-skattning av varians σ² i Normalfördelning (dividera med n)',
    generate: (): GeneratedQuestion => {
      const center = randInt(10, 30);
      const offsets = randChoice([
        [-3, -1, 1, 3],
        [-4, -2, 2, 4],
        [-2, -2, 2, 2],
        [-4, -1, 0, 1, 4],
        [-3, -2, 0, 2, 3],
      ]);
      const sample = shuffle(offsets.map((d) => center + d));
      const n = sample.length;
      const xBar = calcMean(sample);
      const sumSq = sample.reduce((acc, x) => acc + (x - xBar) ** 2, 0);
      const ans = roundTo(calcVariance(sample, false), 3);

      return {
        id: nextId('sg5_ml_norm'),
        templateId: 'sg5_medel_ml_normal_sigma2',
        topicId: 'sg5',
        topicTitle: 'Punktskattning: ML-skattning av σ² i Normalfördelning',
        difficulty: 'Medel',
        question: `Stickprovet $[${sample.join(', ')}]$ kommer från en normalfördelning $N(\\mu, \\sigma)$ med okända parametrar. Beräkna **Maximum Likelihood-skattningen** $\\hat{\\sigma}^2_{ML}$ för variansen $\\sigma^2$ (obs: inte den väntevärdesriktiga $s^2$).`,
        givenValues: { sample: sample.join(', '), n },
        correctAnswer: ans,
        tolerance: 0.02,
        hints: [
          'ML-skattningen av variansen i $N(\\mu, \\sigma)$ dividerar kvadratsumman med $n$ (inte $n - 1$).',
          'Formeln är $\\hat{\\sigma}^2_{ML} = \\frac{1}{n}\\sum_{i=1}^n (x_i - \\bar{x})^2$.',
        ],
        steps: [
          {
            title: 'Stickprovsmedelvärdet',
            math: `\\hat{\\mu}_{ML} = \\bar{x} = \\frac{${sample.join(' + ')}}{${n}} = ${xBar}`,
            explanation: 'ML-skattningen för $\\mu$ är stickprovsmedelvärdet.',
          },
          {
            title: 'ML-skattningen för variansen',
            math: `\\hat{\\sigma}^2_{ML} = \\frac{1}{${n}}\\sum_{i=1}^{${n}} (x_i - ${xBar})^2 = \\frac{${sumSq}}{${n}} = ${ans}`,
            explanation: 'ML-estimatorn har nämnaren $n$ och är därför svagt skev för små $n$.',
          },
        ],
      };
    },
  },
  {
    templateId: 'sg5_tenta_unbiased_efficiency',
    topicId: 'sg5',
    difficulty: 'Tenta',
    label: 'Väntevärdesriktighet & varians/effektivitet för vägd estimator',
    generate: (): GeneratedQuestion => {
      const mode = randChoice(['weighted_var', 'find_constant'] as const);
      if (mode === 'weighted_var') {
        const weights = randChoice([
          [0.5, 0.25, 0.25],
          [0.5, 0.3, 0.2],
          [0.6, 0.2, 0.2],
          [0.4, 0.4, 0.2],
        ]);
        const sigma2 = randChoice([4, 9, 10, 16, 20]);
        const sumW2 = weights.reduce((acc, w) => acc + w * w, 0);
        const ans = roundTo(sumW2 * sigma2, 4);

        return {
          id: nextId('sg5_eff'),
          templateId: 'sg5_tenta_unbiased_efficiency',
          topicId: 'sg5',
          topicTitle: 'Punktskattning: Varians hos vägd estimator',
          difficulty: 'Tenta',
          question: `Låt $X_1, X_2, X_3$ vara oberoende observationer med samma väntevärde $\\mu$ och varians $\\sigma^2 = ${sigma2}$. Betrakta den väntevärdesriktiga skattningen $\\hat{\\mu} = ${weights[0]}X_1 + ${weights[1]}X_2 + ${weights[2]}X_3$. Beräkna skattningens varians $V(\\hat{\\mu})$.`,
          givenValues: { mode, w1: weights[0], w2: weights[1], w3: weights[2], sigma2 },
          correctAnswer: ans,
          tolerance: 0.02,
          hints: [
            'Eftersom observationerna är oberoende gäller $V(w_1 X_1 + w_2 X_2 + w_3 X_3) = (w_1^2 + w_2^2 + w_3^2)\\sigma^2$.',
          ],
          steps: [
            {
              title: 'Variansregel för linjärkombination',
              math: `V(\\hat{\\mu}) = (${weights[0]}^2 + ${weights[1]}^2 + ${weights[2]}^2)\\sigma^2 = ${roundTo(sumW2, 4)} \\cdot ${sigma2} = ${ans}`,
              explanation: `Jämför med stickprovsmedelvärdet som har $V(\\bar{X}) = \\sigma^2 / 3 = ${(sigma2 / 3).toFixed(3)}$, dvs stickprovsmedelvärdet är effektivare!`,
            },
          ],
        };
      }

      const coeffs = randChoice([
        [1, 2, 1],
        [1, 2, 2],
        [2, 3, 3],
        [1, 3, 4],
        [2, 3, 5],
      ]);
      const sumC = coeffs[0] + coeffs[1] + coeffs[2];
      const ans = roundTo(1 / sumC, 4);

      return {
        id: nextId('sg5_unbias_c'),
        templateId: 'sg5_tenta_unbiased_efficiency',
        topicId: 'sg5',
        topicTitle: 'Punktskattning: Väntevärdesriktighet',
        difficulty: 'Tenta',
        question: `Låt $X_1, X_2, X_3$ vara oberoende slumpvariabler med väntevärde $E[X_i] = \\theta$. För vilket värde på konstanten $c$ är skattningen $\\hat{\\theta} = c(${coeffs[0]}X_1 + ${coeffs[1]}X_2 + ${coeffs[2]}X_3)$ väntevärdesriktig för $\\theta$?`,
        givenValues: { mode, c1: coeffs[0], c2: coeffs[1], c3: coeffs[2] },
        correctAnswer: ans,
        tolerance: 0.005,
        hints: [
          'En skattning är väntevärdesriktig om $E[\\hat{\\theta}] = \\theta$ för alla $\\theta$.',
          'Beräkna $E[\\hat{\\theta}]$ med väntevärdets linjäritet och lös ut $c$.',
        ],
        steps: [
          {
            title: 'Ställ upp villkoret för väntevärdesriktighet',
            math: `E[\\hat{\\theta}] = c(${coeffs[0]}\\theta + ${coeffs[1]}\\theta + ${coeffs[2]}\\theta) = ${sumC}c\\,\\theta = \\theta`,
            explanation: 'Sätt väntevärdet lika med den sanna parametern $\\theta$.',
          },
          {
            title: 'Lös ut c',
            math: `${sumC}c = 1 \\implies c = \\frac{1}{${sumC}} = ${ans}`,
            explanation: 'Detta värde garanterar att $E[\\hat{\\theta}] = \\theta$.',
          },
        ],
      };
    },
  },
  {
    templateId: 'sg5_tenta_ml_custom',
    topicId: 'sg5',
    difficulty: 'Tenta',
    label: 'ML-härledning för potensfunktion eller geometrisk fördelning',
    generate: (): GeneratedQuestion => {
      const mode = randChoice(['power_density', 'geometric'] as const);
      if (mode === 'power_density') {
        const sample = [
          randChoice([0.3, 0.4, 0.5]),
          randChoice([0.5, 0.6, 0.7]),
          randChoice([0.6, 0.7, 0.8]),
          randChoice([0.7, 0.8, 0.9]),
        ];
        const n = sample.length;
        const sumLn = sample.reduce((acc, x) => acc + Math.log(x), 0);
        const ans = roundTo(-n / sumLn, 3);

        return {
          id: nextId('sg5_ml_pow'),
          templateId: 'sg5_tenta_ml_custom',
          topicId: 'sg5',
          topicTitle: 'Punktskattning: ML-härledning för generell täthetsfunktion',
          difficulty: 'Tenta',
          question: `En kontinuerlig slumpvariabel har täthetsfunktionen $f(x; \\theta) = \\theta x^{\\theta - 1}$ för $0 < x < 1$ ($\\theta > 0$). Utifrån stickprovet $[${sample.join(', ')}]$, härled och beräkna Maximum Likelihood-skattningen $\\hat{\\theta}_{ML}$.`,
          givenValues: { mode, sample: sample.join(', '), n },
          correctAnswer: ans,
          tolerance: 0.03,
          hints: [
            'Skriv log-likelihoodfunktionen $l(\\theta) = n \\ln \\theta + (\\theta - 1)\\sum_{i=1}^n \\ln x_i$.',
            'Derivera med avseende på $\\theta$ och sätt lika med noll: $\\frac{n}{\\theta} + \\sum \\ln x_i = 0$.',
          ],
          steps: [
            {
              title: 'Log-likelihoodfunktionen',
              math: `l(\\theta) = \\sum_{i=1}^n \\ln(\\theta x_i^{\\theta - 1}) = n\\ln\\theta + (\\theta - 1)\\sum_{i=1}^n \\ln x_i`,
              explanation: 'Ta naturliga logaritmen av produkten av tätheterna.',
            },
            {
              title: 'Derivera och lös ut θ',
              math: `l'(\\theta) = \\frac{n}{\\theta} + \\sum_{i=1}^n \\ln x_i = 0 \\implies \\hat{\\theta}_{ML} = -\\frac{n}{\\sum_{i=1}^n \\ln x_i}`,
              explanation: 'Eftersom $0 < x_i < 1$ är $\\ln x_i < 0$, vilket gör $\\hat{\\theta}_{ML} > 0$, och $l\'\'(\\theta) = -n/\\theta^2 < 0$.',
            },
            {
              title: 'Sätt in stickprovsvärdena',
              math: `\\sum_{i=1}^{${n}} \\ln x_i = ${sumLn.toFixed(4)} \\implies \\hat{\\theta}_{ML} = -\\frac{${n}}{${sumLn.toFixed(4)}} = ${ans}`,
              explanation: 'Beräkna det numeriska värdet.',
            },
          ],
        };
      }

      const n = randChoice([4, 5]);
      const sample: number[] = Array.from({ length: n }, () => randInt(1, 5));
      if (sample.reduce((a, b) => a + b, 0) === n) sample[0] = 2;
      const sum = sample.reduce((a, b) => a + b, 0);
      const ans = roundTo(n / sum, 4);

      return {
        id: nextId('sg5_ml_geom'),
        templateId: 'sg5_tenta_ml_custom',
        topicId: 'sg5',
        topicTitle: 'Punktskattning: ML-härledning för geometrisk fördelning',
        difficulty: 'Tenta',
        question: `Antalet försök till första träff följer en geometrisk fördelning med $P(X = k) = p(1-p)^{k-1}$ ($k = 1, 2, \\dots$). Ett stickprov på $n = ${n}$ observationer gav $[${sample.join(', ')}]$. Härled och beräkna ML-skattningen $\\hat{p}_{ML}$.`,
        givenValues: { mode, sample: sample.join(', '), n, sum },
        correctAnswer: ans,
        tolerance: 0.01,
        unit: 'sannolikhet (0–1)',
        hints: [
          'Ställ upp $l(p) = n\\ln p + (\\sum x_i - n)\\ln(1 - p)$.',
          'Sätt $l\'(p) = \\frac{n}{p} - \\frac{\\sum x_i - n}{1 - p} = 0$ och lös ut $p$.',
        ],
        steps: [
          {
            title: 'Log-likelihoodfunktionen',
            math: `l(p) = n\\ln p + \\left(\\sum_{i=1}^n x_i - n\\right)\\ln(1 - p)`,
            explanation: 'Samla termerna för $p$ och $(1 - p)$.',
          },
          {
            title: 'Lös ML-ekvationen',
            math: `\\frac{n}{p} = \\frac{\\sum x_i - n}{1 - p} \\implies n(1 - p) = p(\\sum x_i - n) \\implies \\hat{p}_{ML} = \\frac{n}{\\sum x_i}`,
            explanation: 'ML-skattningen blir inversen av stickprovsmedelvärdet $\\bar{x}$.',
          },
          {
            title: 'Numerisk beräkning',
            math: `\\hat{p}_{ML} = \\frac{${n}}{${sample.join(' + ')}} = \\frac{${n}}{${sum}} = ${ans}`,
            explanation: 'Dividera antalet observationer med summan av utfallen.',
          },
        ],
      };
    },
  },

  // =========================================================================
  // MODUL 6 (sg6): Intervallskattning (Konfidensintervall)
  // =========================================================================
  {
    templateId: 'sg6_grund_z_ci',
    topicId: 'sg6',
    difficulty: 'Grund',
    label: 'Konfidensintervall med känd σ (z-intervall)',
    generate: (): GeneratedQuestion => {
      const conf = randChoice([0.9, 0.95, 0.99]);
      const confPct = Math.round(conf * 100);
      const xBar = randChoice([25, 42.5, 50, 72.4, 100, 120]);
      const sigma = randChoice([4, 6, 8, 10, 12, 15]);
      const n = randChoice([16, 25, 36, 64, 100]);
      const ci = ciMeanKnownSigma(xBar, sigma, n, conf);
      const ask = randChoice(['moe', 'upper', 'lower'] as const);
      const ans = roundTo(ask === 'moe' ? ci.marginOfError : ask === 'upper' ? ci.upper : ci.lower, 3);
      const alphaHalf = roundTo((1 - conf) / 2, 3);

      const askLabel =
        ask === 'moe'
          ? 'felmarginalen $d = \\lambda_{\\alpha/2} \\frac{\\sigma}{\\sqrt{n}}$'
          : ask === 'upper'
            ? 'den **övre** konfidensgränsen'
            : 'den **undre** konfidensgränsen';

      return {
        id: nextId('sg6_z_ci'),
        templateId: 'sg6_grund_z_ci',
        topicId: 'sg6',
        topicTitle: 'Intervallskattning: z-intervall (känd σ)',
        difficulty: 'Grund',
        question: `Från en normalfördelad population med känd standardavvikelse $\\sigma = ${sigma}$ togs ett stickprov med $n = ${n}$ observationer och stickprovsmedelvärde $\\bar{x} = ${xBar}$. Beräkna ${askLabel} i ett ${confPct}% konfidensintervall för $\\mu$.`,
        givenValues: { conf, xBar, sigma, n, ask },
        correctAnswer: ans,
        tolerance: 0.04,
        hints: [
          `Eftersom $\\sigma$ är känd används normalfördelningens kvantil $\\lambda_{${alphaHalf}} = ${ci.criticalValue.toFixed(3)}$.`,
          'Intervallet ges av $I_\\mu = \\bar{x} \\pm \\lambda_{\\alpha/2} \\frac{\\sigma}{\\sqrt{n}}$.',
        ],
        steps: [
          {
            title: 'Kvantil och medelfel',
            math: `\\lambda_{${alphaHalf}} = ${ci.criticalValue.toFixed(3)}, \\quad \\frac{\\sigma}{\\sqrt{n}} = \\frac{${sigma}}{\\sqrt{${n}}} = ${(sigma / Math.sqrt(n)).toFixed(4)}`,
            explanation: `För ${confPct}% konfidensgrad blir $\\alpha/2 = ${alphaHalf}$.`,
          },
          {
            title: ask === 'moe' ? 'Felmarginal' : 'Konfidensgräns',
            math:
              ask === 'moe'
                ? `d = ${ci.criticalValue.toFixed(3)} \\cdot ${(sigma / Math.sqrt(n)).toFixed(4)} = ${ans}`
                : ask === 'upper'
                  ? `\\bar{x} + d = ${xBar} + ${ci.marginOfError.toFixed(3)} = ${ans}`
                  : `\\bar{x} - d = ${xBar} - ${ci.marginOfError.toFixed(3)} = ${ans}`,
            explanation: 'Beräkna efterfrågat värde i konfidensintervallet.',
          },
        ],
      };
    },
  },
  {
    templateId: 'sg6_grund_proportion_ci',
    topicId: 'sg6',
    difficulty: 'Grund',
    label: 'Konfidensintervall för andel p (normalapproximation)',
    generate: (): GeneratedQuestion => {
      const conf = randChoice([0.9, 0.95, 0.99]);
      const confPct = Math.round(conf * 100);
      const n = randChoice([100, 200, 400]);
      const targetP = randChoice([0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75]);
      const x = Math.round(n * targetP);
      const pHat = roundTo(x / n, 4);
      const ci = ciProportion(pHat, n, conf);
      const ask = randChoice(['moe', 'upper', 'lower'] as const);
      const ans = roundTo(ask === 'moe' ? ci.marginOfError : ask === 'upper' ? ci.upper : ci.lower, 4);
      const alphaHalf = roundTo((1 - conf) / 2, 3);

      return {
        id: nextId('sg6_prop_ci'),
        templateId: 'sg6_grund_proportion_ci',
        topicId: 'sg6',
        topicTitle: 'Intervallskattning: Konfidensintervall för andel p',
        difficulty: 'Grund',
        question: `I en opinionsundersökning bland $n = ${n}$ slumpvis utvalda personer svarade $x = ${x}$ ja. Beräkna ${ask === 'moe' ? 'felmarginalen $d$' : ask === 'upper' ? 'den övre konfidensgränsen' : 'den undre konfidensgränsen'} för ett ${confPct}% konfidensintervall för den sanna andelen $p$ (svara som decimaltal).`,
        givenValues: { conf, n, x, pHat, ask },
        correctAnswer: ans,
        tolerance: 0.008,
        unit: 'andel (decimaltal)',
        hints: [
          `Skattad andel är $\\hat{p} = \\frac{${x}}{${n}} = ${pHat}$.`,
          'Använd normalapproximationen $I_p = \\hat{p} \\pm \\lambda_{\\alpha/2} \\sqrt{\\frac{\\hat{p}(1 - \\hat{p})}{n}}$.',
        ],
        steps: [
          {
            title: 'Punktskattning och medelfel',
            math: `\\hat{p} = \\frac{${x}}{${n}} = ${pHat}, \\quad \\text{SE} = \\sqrt{\\frac{${pHat} \\cdot ${roundTo(1 - pHat, 2)}}{${n}}} = ${Math.sqrt((pHat * (1 - pHat)) / n).toFixed(5)}`,
            explanation: `Kontroll: $n\\hat{p}(1-\\hat{p}) = ${roundTo(n * pHat * (1 - pHat), 1)} \\ge 10$, så normalapproximation är giltig.`,
          },
          {
            title: ask === 'moe' ? 'Felmarginal' : 'Beräkna konfidensgränsen',
            math:
              ask === 'moe'
                ? `d = \\lambda_{${alphaHalf}} \\cdot \\text{SE} = ${ci.criticalValue.toFixed(3)} \\cdot ${Math.sqrt((pHat * (1 - pHat)) / n).toFixed(5)} = ${ans}`
                : ask === 'upper'
                  ? `\\hat{p} + d = ${pHat} + ${ci.marginOfError.toFixed(4)} = ${ans}`
                  : `\\hat{p} - d = ${pHat} - ${ci.marginOfError.toFixed(4)} = ${ans}`,
            explanation: 'Multiplicera medelfelet med rätt normal-kvantil.',
          },
        ],
      };
    },
  },
  {
    templateId: 'sg6_medel_t_interval',
    topicId: 'sg6',
    difficulty: 'Medel',
    label: 't-intervall med okänd σ (felmarginal, undre eller övre gräns)',
    generate: (): GeneratedQuestion => {
      const conf = randChoice([0.9, 0.95, 0.99]);
      const confPct = Math.round(conf * 100);
      const n = randChoice([9, 10, 12, 16, 20, 25]);
      const xBar = randChoice([18.5, 25.0, 42.0, 64.5, 85.0]);
      const s = randChoice([2.4, 3.0, 3.6, 4.0, 4.8, 5.0]);
      const df = n - 1;
      const alphaHalf = roundTo((1 - conf) / 2, 3);
      const ci = ciMeanUnknownSigma(xBar, s, n, conf);
      const ask = randChoice(['moe', 'upper', 'lower'] as const);
      const ans = roundTo(ask === 'moe' ? ci.marginOfError : ask === 'upper' ? ci.upper : ci.lower, 3);

      return {
        id: nextId('sg6_t_ci'),
        templateId: 'sg6_medel_t_interval',
        topicId: 'sg6',
        topicTitle: 'Intervallskattning: t-intervall (okänd σ)',
        difficulty: 'Medel',
        question: `Ett stickprov med $n = ${n}$ mätningar från en normalfördelad population gav stickprovsmedelvärdet $\\bar{x} = ${xBar}$ och stickprovsstandardavvikelsen $s = ${s}$. Bestäm ${ask === 'moe' ? 'felmarginalen $d$' : ask === 'upper' ? 'den övre gränsen' : 'den undre gränsen'} för ett ${confPct}% konfidensintervall för $\\mu$.`,
        givenValues: { conf, n, xBar, s, df, ask },
        correctAnswer: ans,
        tolerance: 0.05,
        hints: [
          `Eftersom $\\sigma$ är okänd används Student's $t$-fördelning med $df = n - 1 = ${df}$ frihetsgrader.`,
          `Slå upp $t_{${alphaHalf}}(${df})$ i $t$-tabellen och beräkna $d = t_{${alphaHalf}}(${df})\\frac{s}{\\sqrt{n}}$.`,
        ],
        steps: [
          {
            title: 'Kritiskt t-värde',
            math: `t_{${alphaHalf}}(${df}) = ${ci.criticalValue.toFixed(3)}`,
            explanation: `Läs av ur $t$-tabellen med ${df} frihetsgrader och ensidig svansarea ${alphaHalf}.`,
          },
          {
            title: 'Felmarginal',
            math: `d = ${ci.criticalValue.toFixed(3)} \\cdot \\frac{${s}}{\\sqrt{${n}}} = ${ci.marginOfError.toFixed(3)}`,
            explanation: 'Multiplicera $t$-kvantilen med medelfelet $s/\\sqrt{n}$.',
          },
          ...(ask !== 'moe'
            ? [
                {
                  title: ask === 'upper' ? 'Övre gräns' : 'Undre gräns',
                  math:
                    ask === 'upper'
                      ? `\\bar{x} + d = ${xBar} + ${ci.marginOfError.toFixed(3)} = ${ans}`
                      : `\\bar{x} - d = ${xBar} - ${ci.marginOfError.toFixed(3)} = ${ans}`,
                  explanation: 'Addera eller subtrahera felmarginalen från stickprovsmedelvärdet.',
                },
              ]
            : []),
        ],
      };
    },
  },
  {
    templateId: 'sg6_medel_sample_size',
    topicId: 'sg6',
    difficulty: 'Medel',
    label: 'Dimensionering: Minsta stickprovsstorlek n för given felmarginal/bredd',
    generate: (): GeneratedQuestion => {
      // Curated combinations where rawN = (z * sigma / d)^2 has fractional part comfortably away from 0/1
      const cases = [
        { conf: 0.95, sigma: 10, d: 2 },     // (1.96*10/2)^2 = 96.04? Close to 96 -> avoid! Let's compute & filter cleanly below
        { conf: 0.95, sigma: 12, d: 2.5 },   // (1.95996*12/2.5)^2 = 88.50 -> 89
        { conf: 0.95, sigma: 15, d: 3 },     // 96.03 -> skip
        { conf: 0.95, sigma: 8, d: 1.5 },    // (1.95996*8/1.5)^2 = 109.27 -> 110
        { conf: 0.95, sigma: 6, d: 1.25 },   // 88.50 -> 89
        { conf: 0.95, sigma: 20, d: 3.5 },   // 125.43 -> 126
        { conf: 0.9, sigma: 10, d: 2 },      // (1.64485*10/2)^2 = 67.64 -> 68
        { conf: 0.9, sigma: 15, d: 2.5 },    // (1.64485*15/2.5)^2 = 97.40 -> 98
        { conf: 0.99, sigma: 10, d: 2.5 },   // (2.57583*10/2.5)^2 = 106.16 -> 107
        { conf: 0.99, sigma: 8, d: 2 },      // (2.57583*8/2)^2 = 106.16 -> 107
        { conf: 0.99, sigma: 12, d: 3.5 },   // (2.57583*12/3.5)^2 = 77.99? Skip!
      ].filter(({ conf, sigma, d }) => {
        const z = lambdaQuantile((1 - conf) / 2);
        const raw = Math.pow((z * sigma) / d, 2);
        const frac = raw - Math.floor(raw);
        return frac >= 0.15 && frac <= 0.85;
      });
      const chosen = randChoice(cases);
      const useWidth = randChoice([false, true]);
      const z = lambdaQuantile((1 - chosen.conf) / 2);
      const rawN = Math.pow((z * chosen.sigma) / chosen.d, 2);
      const ans = Math.ceil(rawN);
      const confPct = Math.round(chosen.conf * 100);
      const alphaHalf = roundTo((1 - chosen.conf) / 2, 3);

      return {
        id: nextId('sg6_n_size'),
        templateId: 'sg6_medel_sample_size',
        topicId: 'sg6',
        topicTitle: 'Intervallskattning: Dimensionering av stickprovsstorlek',
        difficulty: 'Medel',
        question: useWidth
          ? `Man vill konstruera ett ${confPct}% konfidensintervall för $\\mu$ när standardavvikelsen är känd som $\\sigma = ${chosen.sigma}$. Hur stort stickprov $n$ krävs **minst** (heltal) för att intervallets **totala bredd** ska vara högst $${roundTo(2 * chosen.d, 2)}$?`
          : `Man vill konstruera ett ${confPct}% konfidensintervall för $\\mu$ med känd standardavvikelse $\\sigma = ${chosen.sigma}$. Hur stort stickprov $n$ krävs **minst** (heltal) för att felmarginalen ska vara högst $d = ${chosen.d}$?`,
        givenValues: { conf: chosen.conf, sigma: chosen.sigma, d: chosen.d, useWidth: useWidth ? 1 : 0 },
        correctAnswer: ans,
        tolerance: 0.1,
        unit: 'antal observationer (heltal)',
        hints: [
          useWidth
            ? `Total bredd är $2d = ${roundTo(2 * chosen.d, 2)}$, så felmarginalen får vara högst $d = ${chosen.d}$.`
            : `Ställ upp olikheten $\\lambda_{${alphaHalf}}\\frac{\\sigma}{\\sqrt{n}} \\le d$.`,
          'Lös ut $n \\ge \\left(\\frac{\\lambda_{\\alpha/2} \\sigma}{d}\\right)^2$ och avrunda **alltid uppåt** till närmaste heltal!',
        ],
        steps: [
          {
            title: 'Ställ upp villkoret för felmarginalen',
            math: `\\lambda_{${alphaHalf}} \\frac{\\sigma}{\\sqrt{n}} \\le ${chosen.d} \\iff n \\ge \\left(\\frac{${z.toFixed(3)} \\cdot ${chosen.sigma}}{${chosen.d}}\\right)^2`,
            explanation: useWidth ? 'Bredden är $2d$, så $d$ är halva maxbredden.' : 'Lös ut $n$ ur formeln för felmarginalen.',
          },
          {
            title: 'Beräkna och avrunda uppåt',
            math: `n \\ge ${rawN.toFixed(2)} \\implies n_{\\min} = ${ans}`,
            explanation: 'Avrunda alltid uppåt så att felmarginalen garanterat inte överskrids.',
          },
        ],
      };
    },
  },
  {
    templateId: 'sg6_tenta_two_sample_pooled',
    topicId: 'sg6',
    difficulty: 'Tenta',
    label: 'Två oberoende stickprov: Poolad varians och felmarginal i I_{μ1 - μ2}',
    generate: (): GeneratedQuestion => {
      const n1 = randChoice([8, 10, 11, 12, 15]);
      const n2 = randChoice([10, 12, 13, 15, 16]);
      const s1 = randChoice([1.8, 2.2, 2.5, 3.0, 3.4]);
      const s2 = randChoice([2.0, 2.4, 2.8, 3.2, 3.6]);
      const conf = randChoice([0.95, 0.99]);
      const confPct = Math.round(conf * 100);
      const df = n1 + n2 - 2;
      const sp2 = calcPooledVariance(s1, n1, s2, n2);
      const sp = Math.sqrt(sp2);
      const ci = ciDiffIndependent(10, s1, n1, 8, s2, n2, conf);
      const ask = randChoice(['sp', 'moe'] as const);
      const ans = roundTo(ask === 'sp' ? sp : ci.marginOfError, 3);
      const alphaHalf = roundTo((1 - conf) / 2, 3);

      return {
        id: nextId('sg6_pooled'),
        templateId: 'sg6_tenta_two_sample_pooled',
        topicId: 'sg6',
        topicTitle: 'Intervallskattning: Två oberoende stickprov (poolad varians)',
        difficulty: 'Tenta',
        question: `Två oberoende normalfördelade stickprov (med antagande om lika okänd varians $\\sigma_1^2 = \\sigma_2^2$) gav $n_1 = ${n1}$, $s_1 = ${s1}$ samt $n_2 = ${n2}$, $s_2 = ${s2}$. Beräkna ${ask === 'sp' ? 'den poolade standardavvikelsen $s_p$' : `felmarginalen $d$ i ett ${confPct}% konfidensintervall för skillnaden $\\mu_1 - \\mu_2$`}.`,
        givenValues: { n1, s1, n2, s2, conf, ask },
        correctAnswer: ans,
        tolerance: 0.05,
        hints: [
          `Beräkna först poolad varians $s_p^2 = \\frac{(n_1 - 1)s_1^2 + (n_2 - 1)s_2^2}{n_1 + n_2 - 2}$ med $df = ${df}$.`,
          ask === 'sp'
            ? 'Ta sedan kvadratroten $s_p = \\sqrt{s_p^2}$.'
            : `Felmarginalen är $d = t_{${alphaHalf}}(${df}) \\cdot s_p \\sqrt{\\frac{1}{n_1} + \\frac{1}{n_2}}$.`,
        ],
        steps: [
          {
            title: 'Poolad varians och standardavvikelse',
            math: `s_p^2 = \\frac{${n1 - 1} \\cdot ${s1}^2 + ${n2 - 1} \\cdot ${s2}^2}{${df}} = ${sp2.toFixed(4)} \\implies s_p = ${sp.toFixed(4)}`,
            explanation: 'Viktat medelvärde av de två stickprovsvarianserna.',
          },
          ...(ask === 'moe'
            ? [
                {
                  title: 'Felmarginal för differensen',
                  math: `d = t_{${alphaHalf}}(${df}) \\cdot s_p \\sqrt{\\frac{1}{${n1}} + \\frac{1}{${n2}}} = ${ci.criticalValue.toFixed(3)} \\cdot ${sp.toFixed(4)} \\cdot ${Math.sqrt(1 / n1 + 1 / n2).toFixed(4)} = ${ans}`,
                  explanation: `Använd $t$-kvantilen med $df = n_1 + n_2 - 2 = ${df}$.`,
                },
              ]
            : []),
        ],
      };
    },
  },
  {
    templateId: 'sg6_tenta_variance_or_paired',
    topicId: 'sg6',
    difficulty: 'Tenta',
    label: 'Konfidensintervall för varians σ² (χ²) eller parade observationer',
    generate: (): GeneratedQuestion => {
      const mode = randChoice(['chi2_var', 'paired'] as const);
      if (mode === 'chi2_var') {
        const n = randChoice([10, 12, 16, 20, 25]);
        const s2 = randChoice([4, 9, 12, 16, 25]);
        const df = n - 1;
        const ci = ciVariance(s2, n, 0.95);
        const side = randChoice(['lower', 'upper'] as const);
        const ans = roundTo(side === 'lower' ? ci.lower : ci.upper, 2);

        return {
          id: nextId('sg6_chi2'),
          templateId: 'sg6_tenta_variance_or_paired',
          topicId: 'sg6',
          topicTitle: 'Intervallskattning: χ²-intervall för variansen σ²',
          difficulty: 'Tenta',
          question: `Ett stickprov med $n = ${n}$ observationer från en normalfördelad population har stickprovsvariansen $s^2 = ${s2}$. Beräkna den **${side === 'lower' ? 'undre' : 'övre'}** gränsen i ett 95% konfidensintervall för populationsvariansen $\\sigma^2$.`,
          givenValues: { mode, n, s2, df, side },
          correctAnswer: ans,
          tolerance: Math.max(0.15, roundTo(ans * 0.02, 2)),
          hints: [
            `Intervallet för $\\sigma^2$ är $\\left[\\frac{(n-1)s^2}{\\chi^2_{0.025}(${df})}, \\; \\frac{(n-1)s^2}{\\chi^2_{0.975}(${df})}\\right]$.`,
            'Kom ihåg den omvända ordningen: den **större** $\\chi^2$-kvantilen ger den **undre** gränsen!',
          ],
          steps: [
            {
              title: 'Avläs χ²-kvantiler med df = n - 1',
              math: `\\chi^2_{0.025}(${df}) = ${ci.chiUpper.toFixed(2)}, \\quad \\chi^2_{0.975}(${df}) = ${ci.chiLower.toFixed(2)}`,
              explanation: `Använd $\\chi^2$-tabellen för ${df} frihetsgrader.`,
            },
            {
              title: side === 'lower' ? 'Undre konfidensgräns för σ²' : 'Övre konfidensgräns för σ²',
              math:
                side === 'lower'
                  ? `\\frac{(n - 1)s^2}{\\chi^2_{0.025}(${df})} = \\frac{${df} \\cdot ${s2}}{${ci.chiUpper.toFixed(2)}} = ${ans}`
                  : `\\frac{(n - 1)s^2}{\\chi^2_{0.975}(${df})} = \\frac{${df} \\cdot ${s2}}{${ci.chiLower.toFixed(2)}} = ${ans}`,
              explanation:
                side === 'lower'
                  ? 'Dela med den övre kvantilen för att få den undre gränsen.'
                  : 'Dela med den undre kvantilen för att få den övre gränsen.',
            },
          ],
        };
      }

      const n = randChoice([6, 8, 9, 10, 12]);
      const dBar = randChoice([1.5, 2.2, 3.0, 4.5, -2.4]);
      const sd = randChoice([1.2, 1.6, 2.0, 2.4, 3.0]);
      const df = n - 1;
      const ci = ciPaired(dBar, sd, n, 0.95);
      const ask = randChoice(['lower', 'upper'] as const);
      const ans = roundTo(ask === 'lower' ? ci.lower : ci.upper, 3);

      return {
        id: nextId('sg6_paired'),
        templateId: 'sg6_tenta_variance_or_paired',
        topicId: 'sg6',
        topicTitle: 'Intervallskattning: Parade observationer (stickprov i par)',
        difficulty: 'Tenta',
        question: `Vid ett före-och-efter-test mättes $n = ${n}$ individer två gånger. Differenserna $d_i = x_i - y_i$ antas normalfördelade och gav medeldifferensen $\\bar{d} = ${dBar}$ samt $s_d = ${sd}$. Beräkna den **${ask === 'lower' ? 'undre' : 'övre'}** gränsen för ett 95% konfidensintervall för $\\mu_D$.`,
        givenValues: { mode, n, dBar, sd, df, ask },
        correctAnswer: ans,
        tolerance: 0.05,
        hints: [
          'Vid parade mätningar reduceras problemet till ett enkelt $t$-intervall på differenserna $d_i$.',
          `Använd $I_{\\mu_D} = \\bar{d} \\pm t_{0.025}(${df}) \\frac{s_d}{\\sqrt{n}}$.`,
        ],
        steps: [
          {
            title: 'Felmarginal för parade mätningar',
            math: `d = t_{0.025}(${df}) \\frac{s_d}{\\sqrt{n}} = ${ci.criticalValue.toFixed(3)} \\cdot \\frac{${sd}}{\\sqrt{${n}}} = ${ci.marginOfError.toFixed(3)}`,
            explanation: `Använd $n - 1 = ${df}$ frihetsgrader.`,
          },
          {
            title: ask === 'lower' ? 'Undre gräns' : 'Övre gräns',
            math:
              ask === 'lower'
                ? `\\bar{d} - d = ${dBar} - ${ci.marginOfError.toFixed(3)} = ${ans}`
                : `\\bar{d} + d = ${dBar} + ${ci.marginOfError.toFixed(3)} = ${ans}`,
            explanation: 'Om 0 ligger utanför intervallet finns en signifikant förändring.',
          },
        ],
      };
    },
  },

  // =========================================================================
  // MODUL 7 (sg7): Hypotesprövning & Signifikanstest
  // =========================================================================
  {
    templateId: 'sg7_grund_z_test_stat',
    topicId: 'sg7',
    difficulty: 'Grund',
    label: 'Testvariabel z_obs vid z-test (känd σ)',
    generate: (): GeneratedQuestion => {
      const mu0 = randChoice([50, 100, 150, 200]);
      const sigma = randChoice([8, 10, 12, 15, 20]);
      const n = randChoice([16, 25, 36, 64, 100]);
      const se = sigma / Math.sqrt(n);
      const zTrue = randChoice([-2.5, -2.0, -1.5, 1.25, 1.5, 2.0, 2.5, 3.0]);
      const xBar = roundTo(mu0 + zTrue * se, 3);
      const res = zTestMean(xBar, mu0, sigma, n, 0.05, 'two-sided');
      const ans = roundTo(res.testStatistic, 3);

      return {
        id: nextId('sg7_zstat'),
        templateId: 'sg7_grund_z_test_stat',
        topicId: 'sg7',
        topicTitle: 'Hypotesprövning: Testvariabel (z-test)',
        difficulty: 'Grund',
        question: `Vi testar $H_0: \\mu = ${mu0}$ mot $H_1: \\mu \\neq ${mu0}$ när populationsstandardavvikelsen är känd som $\\sigma = ${sigma}$. Ett stickprov med $n = ${n}$ observationer gav $\\bar{x} = ${xBar}$. Beräkna testvariabeln $z_{\\text{obs}} = \\frac{\\bar{x} - \\mu_0}{\\sigma / \\sqrt{n}}$.`,
        givenValues: { mu0, sigma, n, xBar },
        correctAnswer: ans,
        tolerance: 0.03,
        hints: [
          'Beräkna först medelfelet $\\sigma / \\sqrt{n}$.',
          'Sätt in i $z_{\\text{obs}} = \\frac{\\bar{x} - \\mu_0}{\\sigma / \\sqrt{n}}$ (var noga med tecknet!).',
        ],
        steps: [
          {
            title: 'Beräkna medelfelet',
            math: `\\frac{\\sigma}{\\sqrt{n}} = \\frac{${sigma}}{\\sqrt{${n}}} = ${se.toFixed(4)}`,
            explanation: 'Standardavvikelsen för stickprovsmedelvärdet under $H_0$.',
          },
          {
            title: 'Testvariabeln z_obs',
            math: `z_{\\text{obs}} = \\frac{${xBar} - ${mu0}}{${se.toFixed(4)}} = ${ans}`,
            explanation: res.rejectH0
              ? `På 5% nivå ($\\lambda_{0.025} = 1.960$) gäller $|z_{\\text{obs}}| > 1.960$, så $H_0$ förkastas.`
              : `På 5% nivå ($\\lambda_{0.025} = 1.960$) gäller $|z_{\\text{obs}}| \\le 1.960$, så $H_0$ förkastas ej.`,
          },
        ],
      };
    },
  },
  {
    templateId: 'sg7_grund_critical_value',
    topicId: 'sg7',
    difficulty: 'Grund',
    label: 'Kritiskt värde vid ensidigt vs tvåsidigt z- eller t-test',
    generate: (): GeneratedQuestion => {
      const dist = randChoice(['z', 't'] as const);
      const alpha = randChoice([0.01, 0.05, 0.1]);
      const alt = randChoice(['two-sided', 'greater'] as const);
      const tailAlpha = alt === 'two-sided' ? alpha / 2 : alpha;

      if (dist === 'z') {
        const ans = roundTo(lambdaQuantile(tailAlpha), 3);
        return {
          id: nextId('sg7_crit_z'),
          templateId: 'sg7_grund_critical_value',
          topicId: 'sg7',
          topicTitle: 'Hypotesprövning: Kritiskt z-värde',
          difficulty: 'Grund',
          question: `Vid ett $z$-test av $H_0: \\mu = \\mu_0$ mot ${alt === 'two-sided' ? 'den **tvåsidiga** mothypotesen $H_1: \\mu \\neq \\mu_0$' : 'den **ensidiga** mothypotesen $H_1: \\mu > \\mu_0$'} på signifikansnivån $\\alpha = ${alpha}$, vad är det positiva kritiska värdet?`,
          givenValues: { dist, alpha, alt },
          correctAnswer: ans,
          tolerance: 0.02,
          hints: [
            alt === 'two-sided'
              ? `Vid ett tvåsidigt test delas signifikansnivån på två svansar: slå upp $\\lambda_{\\alpha/2} = \\lambda_{${tailAlpha}}$.`
              : `Vid ett ensidigt test ligger hela signifikansnivån i en svans: slå upp $\\lambda_{\\alpha} = \\lambda_{${tailAlpha}}$.`,
          ],
          steps: [
            {
              title: 'Bestäm svansarea och kritiskt värde',
              math:
                alt === 'two-sided'
                  ? `\\lambda_{\\alpha/2} = \\lambda_{${tailAlpha}} = ${ans}`
                  : `\\lambda_{\\alpha} = \\lambda_{${tailAlpha}} = ${ans}`,
              explanation:
                alt === 'two-sided'
                  ? 'Dela $\\alpha$ med 2 vid tvåsidigt test.'
                  : 'Använd hela $\\alpha$ i högersvansen vid ensidigt test.',
            },
          ],
        };
      }

      const n = randChoice([8, 10, 12, 16, 20, 25]);
      const df = n - 1;
      const ans = roundTo(tQuantile(tailAlpha, df), 3);
      return {
        id: nextId('sg7_crit_t'),
        templateId: 'sg7_grund_critical_value',
        topicId: 'sg7',
        topicTitle: 'Hypotesprövning: Kritiskt t-värde',
        difficulty: 'Grund',
        question: `Vid ett $t$-test med $n = ${n}$ observationer (okänd varians) prövas $H_0: \\mu = \\mu_0$ mot ${alt === 'two-sided' ? 'den **tvåsidiga** mothypotesen $H_1: \\mu \\neq \\mu_0$' : 'den **ensidiga** mothypotesen $H_1: \\mu > \\mu_0$'} på signifikansnivån $\\alpha = ${alpha}$. Vad blir det positiva kritiska $t$-värdet?`,
        givenValues: { dist, alpha, alt, n, df },
        correctAnswer: ans,
        tolerance: 0.02,
        hints: [
          `Antalet frihetsgrader är $df = n - 1 = ${df}$.`,
          alt === 'two-sided'
            ? `Slå upp $t_{\\alpha/2}(${df}) = t_{${tailAlpha}}(${df})$ i $t$-tabellen.`
            : `Slå upp $t_{\\alpha}(${df}) = t_{${tailAlpha}}(${df})$ i $t$-tabellen.`,
        ],
        steps: [
          {
            title: 'Frihetsgrader och tabellvärde',
            math: `df = n - 1 = ${df}, \\quad t_{${tailAlpha}}(${df}) = ${ans}`,
            explanation:
              alt === 'two-sided'
                ? 'Tvåsidigt test använder kolumnen $\\alpha/2$.'
                : 'Ensidigt test använder kolumnen $\\alpha$.',
          },
        ],
      };
    },
  },
  {
    templateId: 'sg7_medel_t_test_stat',
    topicId: 'sg7',
    difficulty: 'Medel',
    label: 'Testvariabel t_obs vid t-test (okänd σ)',
    generate: (): GeneratedQuestion => {
      const mu0 = randChoice([40, 50, 75, 100, 120]);
      const diff = randChoice([-3.6, -2.8, -1.8, 2.0, 2.5, 3.2, 4.0]);
      const xBar = roundTo(mu0 + diff, 2);
      const s = randChoice([2.4, 3.0, 4.0, 4.5, 5.0]);
      const n = randChoice([9, 16, 25, 36]);
      const se = s / Math.sqrt(n);
      const res = tTestMean(xBar, mu0, s, n, 0.05, 'two-sided');
      const ans = roundTo(res.testStatistic, 3);

      return {
        id: nextId('sg7_tstat'),
        templateId: 'sg7_medel_t_test_stat',
        topicId: 'sg7',
        topicTitle: 'Hypotesprövning: Testvariabel (t-test)',
        difficulty: 'Medel',
        question: `Vid prövning av $H_0: \\mu = ${mu0}$ mot $H_1: \\mu \\neq ${mu0}$ med okänd populationsvarians erhölls $n = ${n}$, $\\bar{x} = ${xBar}$ och $s = ${s}$. Beräkna testvariabeln $t_{\\text{obs}} = \\frac{\\bar{x} - \\mu_0}{s / \\sqrt{n}}$.`,
        givenValues: { mu0, xBar, s, n },
        correctAnswer: ans,
        tolerance: 0.04,
        hints: [
          'Beräkna medelfelet $s / \\sqrt{n}$ och dela avvikelsen $\\bar{x} - \\mu_0$ med detta.',
          'Var noga med tecknet om $\\bar{x} < \\mu_0$.',
        ],
        steps: [
          {
            title: 'Beräkna medelfelet',
            math: `\\frac{s}{\\sqrt{n}} = \\frac{${s}}{\\sqrt{${n}}} = ${se.toFixed(4)}`,
            explanation: 'Dela stickprovsstandardavvikelsen med $\\sqrt{n}$.',
          },
          {
            title: 'Beräkna t_obs och jämför med kritisk gräns',
            math: `t_{\\text{obs}} = \\frac{${xBar} - ${mu0}}{${se.toFixed(4)}} = ${ans}`,
            explanation: `Med $df = ${n - 1}$ är $t_{0.025}(${n - 1}) = ${res.criticalValue.toFixed(3)}$, så på 5% nivå ${res.rejectH0 ? 'förkastas $H_0$' : 'kan $H_0$ inte förkastas'}.`,
          },
        ],
      };
    },
  },
  {
    templateId: 'sg7_medel_pvalue_z',
    topicId: 'sg7',
    difficulty: 'Medel',
    label: 'Beräkna p-värde vid ensidigt eller tvåsidigt z-test',
    generate: (): GeneratedQuestion => {
      const mu0 = randChoice([50, 100, 200]);
      const sigma = randChoice([8, 10, 12, 16]);
      const n = randChoice([16, 25, 64]);
      const se = sigma / Math.sqrt(n);
      const alt = randChoice(['two-sided', 'greater', 'less'] as const);
      const zVal =
        alt === 'less'
          ? randChoice([-2.5, -2.0, -1.75, -1.5, -1.25])
          : alt === 'greater'
            ? randChoice([1.25, 1.5, 1.75, 2.0, 2.5])
            : randChoice([-2.25, -2.0, -1.5, 1.5, 2.0, 2.25]);
      const xBar = roundTo(mu0 + zVal * se, 3);
      const res = zTestMean(xBar, mu0, sigma, n, 0.05, alt);
      const ans = roundTo(res.pValue, 4);
      const h1Text =
        alt === 'two-sided' ? 'H_1: \\mu \\neq ' + mu0 : alt === 'greater' ? 'H_1: \\mu > ' + mu0 : 'H_1: \\mu < ' + mu0;

      return {
        id: nextId('sg7_pval'),
        templateId: 'sg7_medel_pvalue_z',
        topicId: 'sg7',
        topicTitle: 'Hypotesprövning: Beräkning av p-värde',
        difficulty: 'Medel',
        question: `Vid test av $H_0: \\mu = ${mu0}$ mot $${h1Text}$ (känd $\\sigma = ${sigma}$) erhölls ett stickprov med $n = ${n}$ och $\\bar{x} = ${xBar}$. Beräkna testets **$p$-värde**.`,
        givenValues: { mu0, sigma, n, xBar, alt },
        correctAnswer: ans,
        tolerance: 0.01,
        unit: 'sannolikhet (0–1)',
        hints: [
          `Beräkna först $z_{\\text{obs}} = \\frac{\\bar{x} - \\mu_0}{\\sigma / \\sqrt{n}} = ${zVal.toFixed(2)}$.`,
          alt === 'two-sided'
            ? 'För ett tvåsidigt test är $p = 2(1 - \\Phi(|z_{\\text{obs}}|))$ — glöm inte faktorn 2!'
            : alt === 'greater'
              ? 'För ett högersidigt test är $p = 1 - \\Phi(z_{\\text{obs}})$.'
              : 'För ett vänstersidigt test är $p = \\Phi(z_{\\text{obs}})$.',
        ],
        steps: [
          {
            title: 'Testvariabeln z_obs',
            math: `z_{\\text{obs}} = \\frac{${xBar} - ${mu0}}{${sigma} / \\sqrt{${n}}} = ${zVal.toFixed(2)}`,
            explanation: 'Standardisera avvikelsen från nollhypotesen.',
          },
          {
            title: 'Beräkna p-värdet',
            math:
              alt === 'two-sided'
                ? `p = 2(1 - \\Phi(${Math.abs(zVal).toFixed(2)})) = 2(1 - ${stdNormCdf(Math.abs(zVal)).toFixed(4)}) = ${ans}`
                : alt === 'greater'
                  ? `p = 1 - \\Phi(${zVal.toFixed(2)}) = 1 - ${stdNormCdf(zVal).toFixed(4)} = ${ans}`
                  : `p = \\Phi(${zVal.toFixed(2)}) = ${ans}`,
            explanation: ans < 0.05 ? 'Eftersom $p < 0.05$ förkastas $H_0$ på 5% nivå.' : 'Eftersom $p \\ge 0.05$ förkastas inte $H_0$ på 5% nivå.',
          },
        ],
      };
    },
  },
  {
    templateId: 'sg7_tenta_prop_test',
    topicId: 'sg7',
    difficulty: 'Tenta',
    label: 'Hypotestest för andel p (med p0 i nämnaren)',
    generate: (): GeneratedQuestion => {
      const config = randChoice([
        { p0: 0.5, n: 100, x: 58 },
        { p0: 0.5, n: 100, x: 39 },
        { p0: 0.5, n: 400, x: 222 },
        { p0: 0.2, n: 100, x: 28 },
        { p0: 0.25, n: 100, x: 18 },
        { p0: 0.4, n: 200, x: 96 },
        { p0: 0.3, n: 200, x: 46 },
      ]);
      const pHat = config.x / config.n;
      const se0 = Math.sqrt((config.p0 * (1 - config.p0)) / config.n);
      const zObs = (pHat - config.p0) / se0;
      const ans = roundTo(zObs, 3);

      return {
        id: nextId('sg7_prop'),
        templateId: 'sg7_tenta_prop_test',
        topicId: 'sg7',
        topicTitle: 'Hypotesprövning: Test för andel p (z-test)',
        difficulty: 'Tenta',
        question: `Man vill pröva nollhypotesen $H_0: p = ${config.p0}$ mot $H_1: p \\neq ${config.p0}$. I ett slumpmässigt stickprov på $n = ${config.n}$ observationer noterades $x = ${config.x}$ gynnsamma utfall. Beräkna testvariabeln $z_{\\text{obs}}$ med normalapproximation.`,
        givenValues: { p0: config.p0, n: config.n, x: config.x, pHat },
        correctAnswer: ans,
        tolerance: 0.04,
        hints: [
          'Vid hypotestest för andel används $p_0$ (inte $\\hat{p}$) i nämnarens standardfel eftersom vi antar att $H_0$ är sann!',
          'Formeln är $z_{\\text{obs}} = \\frac{\\hat{p} - p_0}{\\sqrt{p_0(1 - p_0)/n}}$.',
        ],
        steps: [
          {
            title: 'Skattad andel och standardfel under H0',
            math: `\\hat{p} = \\frac{${config.x}}{${config.n}} = ${pHat}, \\quad \\text{SE}_0 = \\sqrt{\\frac{${config.p0} \\cdot ${roundTo(1 - config.p0, 2)}}{${config.n}}} = ${se0.toFixed(4)}`,
            explanation: 'Använd $p_0$ i standardfelet enligt nollhypotesen.',
          },
          {
            title: 'Testvariabeln z_obs',
            math: `z_{\\text{obs}} = \\frac{${pHat} - ${config.p0}}{${se0.toFixed(4)}} = ${ans}`,
            explanation: Math.abs(zObs) > 1.96
              ? `Eftersom $|z_{\\text{obs}}| > 1.960$ förkastas $H_0$ på 5% nivå.`
              : `Eftersom $|z_{\\text{obs}}| \\le 1.960$ kan $H_0$ inte förkastas på 5% nivå.`,
          },
        ],
      };
    },
  },
  {
    templateId: 'sg7_tenta_power_type2',
    topicId: 'sg7',
    difficulty: 'Tenta',
    label: 'Typ II-fel (β) och teststyrka (1 - β) vid z-test',
    generate: (): GeneratedQuestion => {
      const mu0 = randChoice([50, 100, 200]);
      const sigma = randChoice([8, 10, 12, 16]);
      const n = randChoice([16, 25, 64]);
      const se = sigma / Math.sqrt(n);
      const alpha = randChoice([0.05, 0.01]);
      const zAlpha = lambdaQuantile(alpha);
      const shiftInSe = randChoice([2.0, 2.5, 3.0, 3.5]);
      const mu1 = roundTo(mu0 + shiftInSe * se, 2);
      const xCrit = mu0 + zAlpha * se;
      const zBeta = (xCrit - mu1) / se;
      const beta = stdNormCdf(zBeta);
      const power = 1 - beta;
      const ask = randChoice(['beta', 'power'] as const);
      const ans = roundTo(ask === 'beta' ? beta : power, 4);

      return {
        id: nextId('sg7_power'),
        templateId: 'sg7_tenta_power_type2',
        topicId: 'sg7',
        topicTitle: `Hypotesprövning: ${ask === 'beta' ? 'Typ II-fel (β)' : 'Teststyrka (1 - β)'}`,
        difficulty: 'Tenta',
        question: `Vid ett ensidigt $z$-test prövas $H_0: \\mu = ${mu0}$ mot $H_1: \\mu > ${mu0}$ på signifikansnivån $\\alpha = ${alpha}$ med känd $\\sigma = ${sigma}$ och $n = ${n}$. Anta nu att det sanna medelvärdet faktiskt är $\\mu_1 = ${mu1}$. Beräkna ${ask === 'beta' ? 'sannolikheten för **Typ II-fel** ($\\beta$)' : '**teststyrkan** ($1 - \\beta$)'}.`,
        givenValues: { mu0, sigma, n, alpha, mu1, ask },
        correctAnswer: ans,
        tolerance: 0.015,
        unit: 'sannolikhet (0–1)',
        hints: [
          `Bestäm först förkastelsegränsen för stickprovsmedelvärdet: $\\bar{x}_{\\text{krit}} = \\mu_0 + \\lambda_{${alpha}}\\frac{\\sigma}{\\sqrt{n}}$.`,
          ask === 'beta'
            ? 'Typ II-fel innebär att $H_0$ inte förkastas trots att $\\mu = \\mu_1$, dvs $\\beta = P(\\bar{X} \\le \\bar{x}_{\\text{krit}} \\mid \\mu = \\mu_1)$.'
            : 'Teststyrkan är sannolikheten att korrekt förkasta $H_0$ när $\\mu = \\mu_1$, dvs $1 - \\beta = P(\\bar{X} > \\bar{x}_{\\text{krit}} \\mid \\mu = \\mu_1)$.',
        ],
        steps: [
          {
            title: 'Bestäm kritisk gräns för medelvärdet',
            math: `\\bar{x}_{\\text{krit}} = ${mu0} + ${zAlpha.toFixed(3)} \\cdot \\frac{${sigma}}{\\sqrt{${n}}} = ${xCrit.toFixed(3)}`,
            explanation: `Vi förkastar $H_0$ om $\\bar{X} > ${xCrit.toFixed(3)}$.`,
          },
          {
            title: 'Standardisera under det sanna medelvärdet μ1',
            math: `z = \\frac{\\bar{x}_{\\text{krit}} - \\mu_1}{\\sigma / \\sqrt{n}} = \\frac{${xCrit.toFixed(3)} - ${mu1}}{${se.toFixed(3)}} = ${zBeta.toFixed(3)}`,
            explanation: `Under $\\mu_1 = ${mu1}$ är $\\bar{X} \\sim N(${mu1}, ${se.toFixed(3)})$.`,
          },
          {
            title: ask === 'beta' ? 'Beräkna Typ II-fel β' : 'Beräkna teststyrkan 1 - β',
            math:
              ask === 'beta'
                ? `\\beta = \\Phi(${zBeta.toFixed(3)}) = ${ans}`
                : `1 - \\beta = 1 - \\Phi(${zBeta.toFixed(3)}) = ${ans}`,
            explanation:
              ask === 'beta'
                ? 'Sannolikheten att missa den verkliga effekten.'
                : 'Sannolikheten att upptäcka att $\\mu = \\mu_1 > \\mu_0$.',
          },
        ],
      };
    },
  },

  // =========================================================================
  // MODUL 8 (sg8): Linjär regression & Flerdimensionella modeller
  // =========================================================================
  {
    templateId: 'sg8_grund_ols_basic',
    topicId: 'sg8',
    difficulty: 'Grund',
    label: 'Minsta kvadrat-skattning av lutning b1 eller intercept b0',
    generate: (): GeneratedQuestion => {
      const mode = randChoice(['slope', 'intercept'] as const);
      if (mode === 'slope') {
        const sxx = randChoice([16, 20, 25, 40, 50]);
        const sxy = randChoice([-60, -35, -20, 30, 45, 60, 80]);
        const ans = roundTo(sxy / sxx, 3);

        return {
          id: nextId('sg8_b1'),
          templateId: 'sg8_grund_ols_basic',
          topicId: 'sg8',
          topicTitle: 'Linjär regression: Lutningsskattning b1',
          difficulty: 'Grund',
          question: `I en enkel linjär regressionsanalys har man beräknat kvadratsummorna $S_{xx} = ${sxx}$ och $S_{xy} = ${sxy}$. Beräkna minsta kvadrat-skattningen för lutningen $b_1 = \\frac{S_{xy}}{S_{xx}}$.`,
          givenValues: { mode, sxx, sxy },
          correctAnswer: ans,
          tolerance: 0.02,
          hints: [
            'Lutningen skattas som $b_1 = \\frac{S_{xy}}{S_{xx}}$. Beakta tecknet på $S_{xy}$!',
          ],
          steps: [
            {
              title: 'Minsta kvadrat-skattning av lutning',
              math: `b_1 = \\frac{S_{xy}}{S_{xx}} = \\frac{${sxy}}{${sxx}} = ${ans}`,
              explanation: sxy < 0 ? 'Negativt $S_{xy}$ ger en fallande regressionslinje.' : 'Positivt $S_{xy}$ ger en stigande regressionslinje.',
            },
          ],
        };
      }

      const xBar = randChoice([4, 5, 6, 8, 10]);
      const yBar = randChoice([12, 18, 25, 30, 40]);
      const b1 = randChoice([-2.5, -1.5, 1.5, 2.0, 2.5, 3.2]);
      const ans = roundTo(yBar - b1 * xBar, 3);

      return {
        id: nextId('sg8_b0'),
        templateId: 'sg8_grund_ols_basic',
        topicId: 'sg8',
        topicTitle: 'Linjär regression: Skattning av intercept b0',
        difficulty: 'Grund',
        question: `I en linjär regression är stickprovsmedelvärdena $\\bar{x} = ${xBar}$ och $\\bar{y} = ${yBar}$, och den skattade lutningen är $b_1 = ${b1}$. Beräkna skattningen för skärningspunkten (interceptet) $b_0$.`,
        givenValues: { mode, xBar, yBar, b1 },
        correctAnswer: ans,
        tolerance: 0.02,
        hints: [
          'Minsta kvadrat-linjen passerar alltid genom tyngdpunkten $(\\bar{x}, \\bar{y})$, så $b_0 = \\bar{y} - b_1 \\bar{x}$.',
        ],
        steps: [
          {
            title: 'Beräkna interceptet b0',
            math: `b_0 = \\bar{y} - b_1\\bar{x} = ${yBar} - (${b1}) \\cdot ${xBar} = ${ans}`,
            explanation: 'Sätt in medelvärdena och lutningen.',
          },
        ],
      };
    },
  },
  {
    templateId: 'sg8_grund_cov_corr',
    topicId: 'sg8',
    difficulty: 'Grund',
    label: 'Kovarians Cov(X, Y) eller korrelation ρ',
    generate: (): GeneratedQuestion => {
      const mode = randChoice(['cov', 'corr'] as const);
      if (mode === 'cov') {
        const ex = randChoice([2, 3, 4, 5, 6]);
        const ey = randChoice([3, 4, 5, 8]);
        const delta = randChoice([-3.5, -2, -1.5, 1.5, 2.5, 4]);
        const exy = roundTo(ex * ey + delta, 2);
        const ans = roundTo(exy - ex * ey, 3);

        return {
          id: nextId('sg8_cov'),
          templateId: 'sg8_grund_cov_corr',
          topicId: 'sg8',
          topicTitle: 'Flerdimensionella variabler: Kovarians',
          difficulty: 'Grund',
          question: `För två slumpvariabler $X$ och $Y$ gäller $E[X] = ${ex}$, $E[Y] = ${ey}$ och $E[XY] = ${exy}$. Beräkna kovariansen $\\text{Cov}(X, Y)$.`,
          givenValues: { mode, ex, ey, exy },
          correctAnswer: ans,
          tolerance: 0.02,
          hints: [
            'Använd beräkningsformeln $\\text{Cov}(X, Y) = E[XY] - E[X]E[Y]$.',
          ],
          steps: [
            {
              title: 'Beräkningsformeln för kovarians',
              math: `\\text{Cov}(X, Y) = E[XY] - E[X]E[Y] = ${exy} - ${ex} \\cdot ${ey} = ${ans}`,
              explanation: 'Subtrahera produkten av väntevärdena från $E[XY]$.',
            },
          ],
        };
      }

      const dx = randChoice([2, 3, 4, 5]);
      const dy = randChoice([2, 4, 5, 6]);
      const maxCov = dx * dy;
      const rhoTrue = randChoice([-0.8, -0.6, -0.4, 0.3, 0.5, 0.75, 0.8]);
      const cov = roundTo(rhoTrue * maxCov, 2);
      const ans = roundTo(cov / (dx * dy), 4);

      return {
        id: nextId('sg8_rho'),
        templateId: 'sg8_grund_cov_corr',
        topicId: 'sg8',
        topicTitle: 'Flerdimensionella variabler: Korrelationskoefficient ρ',
        difficulty: 'Grund',
        question: `Två slumpvariabler har standardavvikelserna $D(X) = ${dx}$ och $D(Y) = ${dy}$ samt kovariansen $\\text{Cov}(X, Y) = ${cov}$. Beräkna korrelationskoefficienten $\\rho(X, Y)$.`,
        givenValues: { mode, dx, dy, cov },
        correctAnswer: ans,
        tolerance: 0.01,
        hints: [
          'Korrelationskoefficienten definieras som $\\rho = \\frac{\\text{Cov}(X, Y)}{D(X) \\cdot D(Y)}$ och ligger alltid mellan $-1$ och $1$.',
        ],
        steps: [
          {
            title: 'Beräkna korrelationen ρ',
            math: `\\rho = \\frac{\\text{Cov}(X, Y)}{D(X)D(Y)} = \\frac{${cov}}{${dx} \\cdot ${dy}} = \\frac{${cov}}{${dx * dy}} = ${ans}`,
            explanation: 'Normalisera kovariansen med produkten av standardavvikelserna.',
          },
        ],
      };
    },
  },
  {
    templateId: 'sg8_medel_regression_predict',
    topicId: 'sg8',
    difficulty: 'Medel',
    label: 'Anpassa regressionslinje och prediktera ŷ(x0)',
    generate: (): GeneratedQuestion => {
      const sxx = randChoice([20, 25, 40, 50]);
      const sxy = randChoice([-50, -30, 30, 40, 60, 75]);
      const xBar = randChoice([4, 5, 6, 8, 10]);
      const yBar = randChoice([20, 25, 30, 40]);
      const x0 = xBar + randChoice([-3, -2, 2, 4, 5]);
      const b1 = sxy / sxx;
      const b0 = yBar - b1 * xBar;
      const ans = roundTo(b0 + b1 * x0, 3);

      return {
        id: nextId('sg8_pred'),
        templateId: 'sg8_medel_regression_predict',
        topicId: 'sg8',
        topicTitle: 'Linjär regression: Regressionslinje & prediktion',
        difficulty: 'Medel',
        question: `I en regressionsanalys har man erhållit $\\bar{x} = ${xBar}$, $\\bar{y} = ${yBar}$, $S_{xx} = ${sxx}$ och $S_{xy} = ${sxy}$. Bestäm den anpassade regressionslinjen $\\hat{y} = b_0 + b_1 x$ och beräkna det predikterade värdet $\\hat{y}$ när $x = ${x0}$.`,
        givenValues: { xBar, yBar, sxx, sxy, x0 },
        correctAnswer: ans,
        tolerance: 0.03,
        hints: [
          'Beräkna först lutningen $b_1 = S_{xy} / S_{xx}$.',
          'Bestäm sedan $b_0 = \\bar{y} - b_1 \\bar{x}$ och sätt in $x = x_0$ i $\\hat{y} = b_0 + b_1 x_0$.',
        ],
        steps: [
          {
            title: 'Beräkna lutning b1 och intercept b0',
            math: `b_1 = \\frac{${sxy}}{${sxx}} = ${roundTo(b1, 4)}, \\quad b_0 = ${yBar} - (${roundTo(b1, 4)}) \\cdot ${xBar} = ${roundTo(b0, 4)}`,
            explanation: 'Minsta kvadrat-skattningar för linjens parametrar.',
          },
          {
            title: 'Prediktion vid x = x0',
            math: `\\hat{y}(${x0}) = ${roundTo(b0, 4)} + (${roundTo(b1, 4)}) \\cdot ${x0} = ${ans}`,
            explanation: 'Sätt in $x_0$ i den anpassade linjen.',
          },
        ],
      };
    },
  },
  {
    templateId: 'sg8_medel_r_and_r2',
    topicId: 'sg8',
    difficulty: 'Medel',
    label: 'Korrelationskoefficient r och förklaringsgrad R² ur kvadratsummor',
    generate: (): GeneratedQuestion => {
      const sxx = randChoice([16, 25, 36, 40, 50]);
      const syy = randChoice([25, 36, 64, 80, 100]);
      const maxProd = Math.sqrt(sxx * syy);
      const frac = randChoice([-0.85, -0.7, -0.5, 0.5, 0.75, 0.85, 0.9]);
      const sxy = roundTo(frac * maxProd, 1);
      const r = sxy / Math.sqrt(sxx * syy);
      const r2 = r * r;
      const ask = randChoice(['r', 'r2'] as const);
      const ans = roundTo(ask === 'r' ? r : r2, 4);

      return {
        id: nextId('sg8_r_r2'),
        templateId: 'sg8_medel_r_and_r2',
        topicId: 'sg8',
        topicTitle: `Linjär regression: ${ask === 'r' ? 'Korrelationskoefficient r' : 'Förklaringsgrad R²'}`,
        difficulty: 'Medel',
        question: `För ett datamaterial gäller kvadratsummorna $S_{xx} = ${sxx}$, $S_{yy} = ${syy}$ och $S_{xy} = ${sxy}$. Beräkna ${ask === 'r' ? 'stickprovskorrelationen $r$' : 'determinationskoefficienten (förklaringsgraden) $R^2$ (som decimaltal mellan 0 och 1)'}.`,
        givenValues: { sxx, syy, sxy, ask },
        correctAnswer: ans,
        tolerance: 0.01,
        hints: [
          'Stickprovskorrelationen ges av $r = \\frac{S_{xy}}{\\sqrt{S_{xx} \\cdot S_{yy}}}$.',
          ...(ask === 'r2' ? ['Förklaringsgraden vid enkel linjär regression är $R^2 = r^2 = \\frac{S_{xy}^2}{S_{xx} S_{yy}}$.'] : ['Beakta tecknet på $S_{xy}$!']),
        ],
        steps: [
          {
            title: 'Korrelationskoefficient r',
            math: `r = \\frac{${sxy}}{\\sqrt{${sxx} \\cdot ${syy}}} = \\frac{${sxy}}{${Math.sqrt(sxx * syy).toFixed(4)}} = ${r.toFixed(4)}`,
            explanation: 'Kvoten mäter styrkan och riktningen i det linjära sambandet.',
          },
          ...(ask === 'r2'
            ? [
                {
                  title: 'Determinationskoefficient R²',
                  math: `R^2 = r^2 = (${r.toFixed(4)})^2 = ${ans}`,
                  explanation: `Andelen (${roundTo(r2 * 100, 1)}%) av variationen i $y$ som förklaras av den linjära modellen.`,
                },
              ]
            : []),
        ],
      };
    },
  },
  {
    templateId: 'sg8_tenta_var_correlated',
    topicId: 'sg8',
    difficulty: 'Tenta',
    label: 'Varians av linjärkombination med korrelerade variabler V(aX ± bY)',
    generate: (): GeneratedQuestion => {
      const dx = randChoice([2, 3, 4, 5]);
      const dy = randChoice([2, 3, 4]);
      const vx = dx * dx;
      const vy = dy * dy;
      const rho = randChoice([-0.6, -0.5, -0.25, 0.25, 0.5, 0.6]);
      const cov = roundTo(rho * dx * dy, 2);
      const a = randChoice([1, 2, 3]);
      const b = randChoice([1, 2, 3]);
      const sign = randChoice([1, -1] as const);
      const ans = roundTo(a * a * vx + b * b * vy + 2 * a * (sign * b) * cov, 3);
      const giveRho = randChoice([false, true]);
      const aStr = a === 1 ? 'X' : `${a}X`;
      const bStr = b === 1 ? 'Y' : `${b}Y`;
      const combStr = sign === 1 ? `${aStr} + ${bStr}` : `${aStr} - ${bStr}`;

      return {
        id: nextId('sg8_var_corr'),
        templateId: 'sg8_tenta_var_correlated',
        topicId: 'sg8',
        topicTitle: 'Flerdimensionella variabler: Varians med kovarians',
        difficulty: 'Tenta',
        question: giveRho
          ? `Två korrelerade slumpvariabler har standardavvikelserna $D(X) = ${dx}$ och $D(Y) = ${dy}$ samt korrelationen $\\rho(X, Y) = ${rho}$. Beräkna variansen $V(${combStr})$.`
          : `Två korrelerade slumpvariabler har varianserna $V(X) = ${vx}$ och $V(Y) = ${vy}$ samt kovariansen $\\text{Cov}(X, Y) = ${cov}$. Beräkna variansen $V(${combStr})$.`,
        givenValues: { dx, dy, vx, vy, rho, cov, a, b, sign, giveRho: giveRho ? 1 : 0 },
        correctAnswer: ans,
        tolerance: 0.03,
        hints: [
          'När $X$ och $Y$ är beroende tillkommer kovarianstermen: $V(aX + bY) = a^2 V(X) + b^2 V(Y) + 2ab\\,\\text{Cov}(X, Y)$.',
          sign === -1
            ? 'Eftersom koefficienten framför $Y$ är negativ ($-b$) blir $2ab$ negativt i kovarianstermen!'
            : 'Kom ihåg faktorn 2 framför $ab\\,\\text{Cov}(X, Y)$.',
        ],
        steps: [
          ...(giveRho
            ? [
                {
                  title: 'Beräkna varianser och kovarians',
                  math: `V(X) = ${vx}, \\quad V(Y) = ${vy}, \\quad \\text{Cov}(X, Y) = \\rho D(X)D(Y) = ${rho} \\cdot ${dx} \\cdot ${dy} = ${cov}`,
                  explanation: 'Räkna om korrelationen till kovarians.',
                },
              ]
            : []),
          {
            title: 'Allmän variansformel med kovarians',
            math: `V(${combStr}) = ${a}^2(${vx}) + (${sign * b})^2(${vy}) + 2(${a})(${sign * b})(${cov}) = ${a * a * vx} + ${b * b * vy} ${fmtSigned(2 * a * sign * b * cov, 2)} = ${ans}`,
            explanation: 'Addera variansbidragen och kovarianstermen med rätt tecken.',
          },
        ],
      };
    },
  },
  {
    templateId: 'sg8_tenta_joint_or_se',
    topicId: 'sg8',
    difficulty: 'Tenta',
    label: 'Simultan 2×2-tabell (Cov(X,Y)) eller residualstandardavvikelse s_e',
    generate: (): GeneratedQuestion => {
      const mode = randChoice(['joint_table', 'residual_se'] as const);
      if (mode === 'joint_table') {
        // Non-trivial 2x2 distributions on X in {0, 1}, Y in {0, 1}
        const table = randChoice([
          { p00: 0.1, p01: 0.4, p10: 0.3, p11: 0.2 },
          { p00: 0.3, p01: 0.2, p10: 0.1, p11: 0.4 },
          { p00: 0.4, p01: 0.1, p10: 0.2, p11: 0.3 },
          { p00: 0.2, p01: 0.3, p10: 0.4, p11: 0.1 },
          { p00: 0.3, p01: 0.1, p10: 0.2, p11: 0.4 },
          { p00: 0.1, p01: 0.3, p10: 0.4, p11: 0.2 },
        ]);
        const ex = roundTo(table.p10 + table.p11, 4);
        const ey = roundTo(table.p01 + table.p11, 4);
        const exy = table.p11;
        const ans = roundTo(exy - ex * ey, 4);

        return {
          id: nextId('sg8_joint'),
          templateId: 'sg8_tenta_joint_or_se',
          topicId: 'sg8',
          topicTitle: 'Flerdimensionella variabler: Simultan fördelning & kovarians',
          difficulty: 'Tenta',
          question: `För två binära slumpvariabler $X \\in \\{0, 1\\}$ och $Y \\in \\{0, 1\\}$ ges den simultana sannolikhetsfunktionen av $p(0,0) = ${table.p00}$, $p(0,1) = ${table.p01}$, $p(1,0) = ${table.p10}$ och $p(1,1) = ${table.p11}$. Beräkna kovariansen $\\text{Cov}(X, Y)$.`,
          givenValues: { mode, ...table },
          correctAnswer: ans,
          tolerance: 0.005,
          hints: [
            'Beräkna marginalfördelningarna $P(X = 1) = p(1,0) + p(1,1)$ och $P(Y = 1) = p(0,1) + p(1,1)$.',
            'För $X, Y \\in \\{0, 1\\}$ är $E[X] = P(X=1)$, $E[Y] = P(Y=1)$ och $E[XY] = p(1,1)$.',
          ],
          steps: [
            {
              title: 'Marginalfördelningar och väntevärden',
              math: `E[X] = P(X = 1) = ${table.p10} + ${table.p11} = ${ex}, \\quad E[Y] = P(Y = 1) = ${table.p01} + ${table.p11} = ${ey}`,
              explanation: 'Summera radvis och kolumnvis för marginalfördelningarna.',
            },
            {
              title: 'Beräkna E[XY] och kovariansen',
              math: `E[XY] = 1 \\cdot 1 \\cdot p(1,1) = ${exy} \\implies \\text{Cov}(X, Y) = ${exy} - ${ex} \\cdot ${ey} = ${ans}`,
              explanation: 'Endast termen $(x, y) = (1, 1)$ ger nollskilt bidrag till $E[XY]$.',
            },
          ],
        };
      }

      const n = randChoice([8, 10, 12, 14, 18]);
      const sxx = randChoice([20, 25, 40, 50]);
      const sxy = randChoice([30, 40, 50, -40]);
      const ssReg = (sxy * sxy) / sxx;
      const sseExtra = randChoice([18, 24, 32, 48, 60]);
      const syy = roundTo(ssReg + sseExtra, 2);
      const sse = syy - ssReg;
      const se = Math.sqrt(sse / (n - 2));
      const ans = roundTo(se, 3);

      return {
        id: nextId('sg8_res_se'),
        templateId: 'sg8_tenta_joint_or_se',
        topicId: 'sg8',
        topicTitle: 'Linjär regression: Residualstandardavvikelse s_e',
        difficulty: 'Tenta',
        question: `I en enkel linjär regressionsanalys baserad på $n = ${n}$ datapar erhölls kvadratsummorna $S_{xx} = ${sxx}$, $S_{yy} = ${syy}$ och $S_{xy} = ${sxy}$. Beräkna residualstandardavvikelsen $s_e = \\sqrt{\\frac{SS_E}{n - 2}}$.`,
        givenValues: { mode, n, sxx, syy, sxy },
        correctAnswer: ans,
        tolerance: 0.03,
        hints: [
          'Beräkna först residualkvadratsumman $SS_E = S_{yy} - \\frac{S_{xy}^2}{S_{xx}}$.',
          `Dividera sedan med $n - 2 = ${n - 2}$ frihetsgrader och ta kvadratroten.`,
        ],
        steps: [
          {
            title: 'Residualkvadratsumman SS_E',
            math: `SS_E = S_{yy} - \\frac{S_{xy}^2}{S_{xx}} = ${syy} - \\frac{(${sxy})^2}{${sxx}} = ${syy} - ${roundTo(ssReg, 4)} = ${roundTo(sse, 4)}`,
            explanation: 'Dra bort den förklarade kvadratsumman från totala variationen $S_{yy}$.',
          },
          {
            title: 'Residualstandardavvikelse s_e',
            math: `s_e = \\sqrt{\\frac{SS_E}{n - 2}} = \\sqrt{\\frac{${roundTo(sse, 4)}}{${n - 2}}} = ${ans}`,
            explanation: 'Två frihetsgrader förloras eftersom både $b_0$ och $b_1$ skattas.',
          },
        ],
      };
    },
  },
];

export function generateQuestionByTemplate(templateId: string): GeneratedQuestion {
  const tpl = QUESTION_TEMPLATES.find((t) => t.templateId === templateId);
  if (!tpl) {
    throw new Error(`Unknown question template: ${templateId}`);
  }
  return tpl.generate();
}

export function generateQuestion(
  topicFilter?: StudyGuideId,
  difficultyFilter?: QuestionDifficulty,
  excludeTemplateId?: string,
): GeneratedQuestion {
  let candidates = QUESTION_TEMPLATES.filter((t) => {
    if (topicFilter && t.topicId !== topicFilter) return false;
    if (difficultyFilter && t.difficulty !== difficultyFilter) return false;
    return true;
  });

  if (candidates.length === 0) {
    candidates = [...QUESTION_TEMPLATES];
  }

  if (excludeTemplateId && candidates.length > 1) {
    const filtered = candidates.filter((t) => t.templateId !== excludeTemplateId);
    if (filtered.length > 0) {
      candidates = filtered;
    }
  }

  return randChoice(candidates).generate();
}
