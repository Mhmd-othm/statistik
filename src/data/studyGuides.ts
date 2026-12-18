import type { StudyGuideDetail, StudyGuideId } from '../math/types.ts';

export const STUDY_GUIDE_IDS: StudyGuideId[] = [
  'sg1',
  'sg2',
  'sg3',
  'sg4',
  'sg5',
  'sg6',
  'sg7',
  'sg8',
];

export function isValidGuideId(id: string): id is StudyGuideId {
  return STUDY_GUIDE_IDS.includes(id as StudyGuideId);
}

export const STUDY_GUIDES: Record<StudyGuideId, StudyGuideDetail> = {
  sg1: {
    id: 'sg1',
    title: 'Modul 1: Sannolikhetsteori & Kombinatorik',
    subtitle: 'Utfallsrum, händelser, betingad sannolikhet, Bayes sats och kombinatorik',
    chapterRef: 'Kapitel 1 & 2',
    readingRef: 'Vännman kap. 1.1–1.3, 2.1–2.3',
    examRelevance: 'Obligatorisk (Alla)',
    courseCode: 'Alla',
    keyFormulas: [
      'P(A \\cup B) = P(A) + P(B) - P(A \\cap B)',
      'P(A | B) = \\frac{P(A \\cap B)}{P(B)}',
      'P(A \\cap B) = P(A) \\cdot P(B) \\quad \\text{(om oberoende)}',
      'P(A_i | B) = \\frac{P(B | A_i)P(A_i)}{\\sum_{j} P(B | A_j)P(A_j)}',
      '\\binom{n}{k} = \\frac{n!}{k!(n-k)!}',
    ],
    learningGoals: [
      'Definiera utfallsrum, elementarhändelser och räkna med mängdoperationer (union, snitt, komplement).',
      'Behärska multiplikationsprincipen, permutationer och kombinationer för dragning med/utan återläggning.',
      'Förstå och tillämpa betingad sannolikhet samt skilja på oberoende och disjunkta händelser.',
      'Använda lagen om total sannolikhet och Bayes sats för diagnostiska och villkorade sannolikheter.',
    ],
    introduction:
      'Sannolikhetsläran är grunden för all matematisk statistik. Här lär du dig hur man modellerar osäkerhet, räknar gynnsamma utfall genom kombinatorik och uppdaterar sannolikheter med hjälp av Bayes sats när ny information blir tillgänglig.',
    coreConcepts: [
      {
        title: 'Mängdlära & Kolmogorovs axiom',
        description:
          'Ett utfallsrum $S$ innehåller alla möjliga utfall. En händelse $A$ är en delmängd av $S$. Sannolikheten $P(A)$ uppfyller tre axiom: $0 \\le P(A) \\le 1$, $P(S) = 1$, och för oförenliga händelser gäller $P(A \\cup B) = P(A) + P(B)$.',
        formulas: [
          'P(A\') = 1 - P(A)',
          'P(A \\cup B) = P(A) + P(B) - P(A \\cap B)',
        ],
        intuition:
          'När du beräknar unionen $A \\cup B$ summeras sannolikheterna, men snittet $A \\cap B$ har då räknats två gånger och måste dras bort.',
        pitfall:
          'Att tro att $P(A \\cup B) = P(A) + P(B)$ alltid gäller! Det gäller ENDAST om händelserna är disjunkta (oförenliga, $A \\cap B = \\emptyset$).',
      },
      {
        title: 'Kombinatorik: Permutationer och Kombinationer',
        description:
          'Vid val av $k$ element bland $n$ objekt avgörs beräkningen av om ordningen spelar roll eller ej.',
        formulas: [
          '\\text{Permutationer (ordning spelar roll): } P(n, k) = \\frac{n!}{(n-k)!}',
          '\\text{Kombinationer (ordning spelar ej roll): } \\binom{n}{k} = \\frac{n!}{k!(n-k)!}',
        ],
        intuition:
          'I en pokerhand med 5 kort spelar det ingen roll i vilken ordning korten drogs – därför används alltid kombinationer $\\binom{52}{5}$.',
        pitfall:
          'Att blanda ihop dragning med återläggning ($n^k$) och dragning utan återläggning ($P(n,k)$ eller $\\binom{n}{k}$).',
      },
      {
        title: 'Betingad sannolikhet & Oberoende',
        description:
          'Sannolikheten för händelse $A$ givet att händelse $B$ har inträffat betecknas $P(A|B)$. Två händelser är oberoende om vetskapen om att $B$ har inträffat inte ändrar sannolikheten för $A$.',
        formulas: [
          'P(A|B) = \\frac{P(A \\cap B)}{P(B)} \\iff P(A \\cap B) = P(A|B)P(B)',
          'A, B \\text{ oberoende } \\iff P(A \\cap B) = P(A)P(B) \\iff P(A|B) = P(A)',
        ],
        intuition:
          'Betingning minskar det effektiva utfallsrummet från hela $S$ till enbart den delmängd där $B$ inträffat.',
        pitfall:
          'Klassiskt tentafel: Att förväxla oberoende med oförenliga händelser! Om $A$ och $B$ är oförenliga och $P(A), P(B) > 0$, är de extremt BEROENDE, eftersom om $B$ inträffar är det omöjligt att $A$ inträffar!',
      },
      {
        title: 'Lagen om total sannolikhet & Bayes sats',
        description:
          'Om utfallsrummet är uppdelat i disjunkta händelser $H_1, H_2, \\dots, H_k$, kan sannolikheten för vilken händelse $A$ som helst uttryckas som en viktad summa över dessa delar.',
        formulas: [
          'P(A) = \\sum_{i=1}^k P(A|H_i)P(H_i)',
          'P(H_j|A) = \\frac{P(A|H_j)P(H_j)}{\\sum_{i=1}^k P(A|H_i)P(H_i)}',
        ],
        intuition:
          'Bayes sats vänder på betingningen: vi vet ofta $P(\\text{positivt test} | \\text{sjuk})$, men vill veta $P(\\text{sjuk} | \\text{positivt test})$.',
      },
    ],
    workedExamples: [
      {
        title: 'Extenta BTH: Par i Ess i Pokerhand',
        problemStatement:
          'En pokerhand består av fem kort valda slumpmässigt utan återläggning från en vanlig kortlek med 52 kort. Beräkna sannolikheten att handen innehåller exakt ett par i ess (övriga tre kort får vara vilka som helst utom ess och får inte bilda ytterligare ess).',
        solutionSteps: [
          {
            title: 'Beräkna totalt antal pokerhänder',
            explanation: 'Eftersom ordningen inte spelar roll väljs 5 kort bland 52 med kombinationer:',
            formula: '\\binom{52}{5} = \\frac{52!}{5!47!} = 2\\,598\\,960',
          },
          {
            title: 'Välj ut de två essen',
            explanation: 'Det finns 4 ess i leken. Antalet sätt att välja exakt 2 av dem är:',
            formula: '\\binom{4}{2} = \\frac{4 \\cdot 3}{2} = 6',
          },
          {
            title: 'Välj ut de resterande 3 korten',
            explanation:
              'För att undvika fler ess måste de 3 övriga korten väljas bland de $52 - 4 = 48$ icke-ess-korten:',
            formula: '\\binom{48}{3} = \\frac{48 \\cdot 47 \\cdot 46}{6} = 17\\,296',
          },
          {
            title: 'Beräkna sannolikheten',
            explanation: 'Multiplicera antalet gynnsamma utfall och dividera med totalt antal:',
            formula: 'P(\\text{exakt två ess}) = \\frac{\\binom{4}{2}\\binom{48}{3}}{\\binom{52}{5}} = \\frac{6 \\cdot 17\\,296}{2\\,598\\,960} \\approx 0.0399 \\quad (3.99\\%)',
          },
        ],
        finalAnswer: 'Sannolikheten är cirka 0.0399 (3.99%).',
        examTip:
          'På tentan: Var noga med att de övriga korten väljs bland 48 kort (inte 50), annars riskerar du att räkna med triss eller fyrtal i ess!',
      },
      {
        title: 'Bayes Sats: Medicinskt diagnostiskt test',
        problemStatement:
          'En ovanlig sjukdom drabbar 1 av 1000 personer ($P(S) = 0.001$). Ett test har 98% sensitivitet ($P(T^+|S) = 0.98$) och 95% specificitet ($P(T^-|S\') = 0.95$). Vad är sannolikheten att en person som testar positivt faktiskt har sjukdomen?',
        solutionSteps: [
          {
            title: 'Identifiera givna sannolikheter',
            explanation:
              'Sjukdom: $P(S) = 0.001, P(S\') = 0.999$. Test: $P(T^+|S) = 0.98, P(T^+|S\') = 1 - 0.95 = 0.05$.',
          },
          {
            title: 'Beräkna total sannolikhet för positivt test',
            explanation: 'Använd lagen om total sannolikhet:',
            formula: 'P(T^+) = P(T^+|S)P(S) + P(T^+|S\')P(S\') = 0.98 \\cdot 0.001 + 0.05 \\cdot 0.999 = 0.00098 + 0.04995 = 0.05093',
          },
          {
            title: 'Tillämpa Bayes sats',
            explanation: 'Beräkna den aposterioriska sannolikheten $P(S|T^+)$:',
            formula: 'P(S|T^+) = \\frac{P(T^+|S)P(S)}{P(T^+)} = \\frac{0.00098}{0.05093} \\approx 0.0192',
          },
        ],
        finalAnswer: 'Endast cirka 1.92% av de som testar positivt är faktiskt sjuka.',
        examTip:
          'Detta kallas baskvotsfelet (base rate fallacy). Eftersom sjukdomen är så ovanlig kommer falska positiva svar att dominera kraftigt över sanna positiva svar.',
      },
    ],
    exercises: [
      {
        id: 'ex1_1',
        title: 'Komplement och union',
        question:
          'Låt $P(A) = 0.4$, $P(B) = 0.5$ och antag att $A$ och $B$ är oberoende. Beräkna $P(A \\cup B)$.',
        hints: [
          'Eftersom $A$ och $B$ är oberoende gäller $P(A \\cap B) = P(A)P(B)$.',
          'Använd sedan additionsregeln $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$.',
        ],
        solution: [
          'Eftersom händelserna är oberoende: $P(A \\cap B) = 0.4 \\cdot 0.5 = 0.20$.',
          'Additionsregeln ger: $P(A \\cup B) = 0.4 + 0.5 - 0.20 = 0.70$.',
        ],
        answer: '0.70',
        tolerance: 0.01,
      },
      {
        id: 'ex1_2',
        title: 'Kombinatorik i tillverkningskontroll',
        question:
          'I en sändning med 10 komponenter är 3 defekta. Om man väljer ut 2 komponenter slumpmässigt utan återläggning, vad är sannolikheten att exakt 1 är defekt?',
        hints: [
          'Detta är en hypergeometrisk situation med $N=10, n=2, Np=3$.',
          'Välj 1 defekt bland 3, och 1 hel bland 7.',
        ],
        solution: [
          'Totalt antal sätt att välja 2 komponenter: $\\binom{10}{2} = 45$.',
          'Antal sätt att få 1 defekt och 1 hel: $\\binom{3}{1} \\cdot \\binom{7}{1} = 3 \\cdot 7 = 21$.',
          'Sannolikheten blir: $21 / 45 = 7/15 \\approx 0.4667$.',
        ],
        answer: '0.467',
        tolerance: 0.01,
      },
    ],
    examChecklist: [
      'Kan skilja på oberoende händelser ($P(A \\cap B) = P(A)P(B)$) och disjunkta händelser ($A \\cap B = \\emptyset$).',
      'Vet när permutationer respektive kombinationer ska användas.',
      'Kan ställa upp och lösa problem med lagen om total sannolikhet och Bayes formel.',
      'Dubbelkollar alltid att sannolikheter ligger mellan 0 och 1.',
    ],
  },

  sg2: {
    id: 'sg2',
    title: 'Modul 2: Diskreta slumpvariabler & Fördelningar',
    subtitle: 'Väntevärde, varians, Binomial-, Poisson- och Hypergeometriska fördelningen',
    chapterRef: 'Kapitel 3',
    readingRef: 'Vännman kap. 3.1–3.4',
    examRelevance: 'Obligatorisk (Alla)',
    courseCode: 'Alla',
    keyFormulas: [
      'E[X] = \\sum x_i p_X(x_i)',
      'V(X) = E[X^2] - (E[X])^2',
      'X \\sim \\text{Bin}(n, p): P(X=k) = \\binom{n}{k}p^k(1-p)^{n-k}, \\quad E[X]=np, \\quad V(X)=np(1-p)',
      'X \\sim \\text{Po}(\\lambda): P(X=k) = \\frac{\\lambda^k}{k!}e^{-\\lambda}, \\quad E[X]=\\lambda, \\quad V(X)=\\lambda',
      'X \\sim \\text{Hyp}(N, n, p): P(X=k) = \\frac{\\binom{Np}{k}\\binom{N(1-p)}{n-k}}{\\binom{N}{n}}',
    ],
    learningGoals: [
      'Beräkna väntevärde och varians för godtyckliga diskreta slumpvariabler.',
      'Känna igen och modellera situationer med Binomial-, Hypergeometrisk och Poissonfördelning.',
      'Behärska tabellavläsning för kumulativa fördelningar $P(X \\le k)$.',
      'Veta när Poissonapproximation och Normalapproximation till Binomialfördelningen får användas.',
    ],
    introduction:
      'Diskreta slumpvariabler antar isolerade värden (ofta heltal vid räkning). Denna modul behandlar de mest fundamentala fördelningarna som dyker upp på varje tentamen: Binomial, Poisson och Hypergeometrisk fördelning.',
    coreConcepts: [
      {
        title: 'Väntevärde & Varians',
        description:
          'Väntevärdet $E[X]$ är tyngdpunkten för fördelningen. Variansen $V(X)$ mäter den förväntade kvadratiska avvikelsen från väntevärdet.',
        formulas: [
          'E[X] = \\sum_{x} x P(X = x)',
          'E[g(X)] = \\sum_{x} g(x) P(X = x)',
          'V(X) = E[(X - E[X])^2] = E[X^2] - (E[X])^2',
          'D(X) = \\sqrt{V(X)}',
        ],
        intuition:
          'Beräkningsformeln $V(X) = E[X^2] - (E[X])^2$ är nästan alltid snabbare att använda än definitionen.',
        pitfall:
          'Glöm inte att variansen har kvadratisk enhet. Standardavvikelsen $D(X)$ har samma enhet som variabeln själv.',
      },
      {
        title: 'Binomialfördelningen Bin(n, p)',
        description:
          'Modellerar antalet lyckade utfall i $n$ oberoende försök där varje försök har samma sannolikhet $p$ att lyckas.',
        formulas: [
          'P(X = k) = \\binom{n}{k} p^k (1-p)^{n-k}, \\quad k = 0, 1, \\dots, n',
          'E[X] = np, \\quad V(X) = np(1-p)',
        ],
        intuition:
          'Om du kastar en tärning 10 gånger och räknar antalet sexor är $n=10$ och $p=1/6$.',
      },
      {
        title: 'Poissonfördelningen Po(λ)',
        description:
          'Modellerar antalet sällsynta händelser under ett fixt tidsintervall eller en volym när händelser inträffar med konstant intensitet oberoende av varandra.',
        formulas: [
          'P(X = k) = \\frac{\\lambda^k}{k!} e^{-\\lambda}, \\quad k = 0, 1, 2, \\dots',
          'E[X] = \\lambda, \\quad V(X) = \\lambda',
        ],
        intuition:
          'Ett unikt drag hos Poissonfördelningen är att väntevärdet och variansen är exakt lika: $E[X] = V(X) = \\lambda$.',
      },
      {
        title: 'Approximationsregler',
        description:
          'När tabellvärden saknas kan vi approximera: Hypergeometrisk $\\to$ Binomial när urvalet är litet relativt populationen ($n/N \\le 0.10$). Binomial $\\to$ Poisson när $n \\ge 10, p \\le 0.10$ med $\\lambda = np$.',
        formulas: [
          '\\text{Bin}(n, p) \\approx \\text{Po}(np) \\quad \\text{om } n \\ge 10, p \\le 0.10',
          '\\text{Bin}(n, p) \\approx N(np, \\sqrt{np(1-p)}) \\quad \\text{om } np(1-p) \\ge 10',
        ],
        intuition:
          'Vid stort $n$ och litet $p$ är Poisson en utmärkt snabb metod för att beräkna sannolikheter utan enorma fakulteter.',
      },
    ],
    workedExamples: [
      {
        title: 'Extenta BTH: Försenade resor & Binomialtabell',
        problemStatement:
          'Varje resa med tåg är försenad med sannolikheten 0.40 oberoende av andra resor. Låt $X$ beteckna antalet försenade resor under $n = 12$ resor. Beräkna $P(X \\ge 7)$.',
        solutionSteps: [
          {
            title: 'Identifiera fördelningen',
            explanation: 'Eftersom resorna är oberoende med samma sannolikhet är $X \\sim \\text{Bin}(12, 0.40)$.',
          },
          {
            title: 'Skriv om till kumulativ sannolikhet',
            explanation:
              'Tabeller i formelsamlingen anger $P(X \\le k)$. Använd komplementhändelsen:',
            formula: 'P(X \\ge 7) = 1 - P(X \\le 6)',
          },
          {
            title: 'Läs av tabellvärdet',
            explanation: 'Slå upp i Binomialtabellen för $n=12, p=0.40, k=6$:',
            formula: 'P(X \\le 6) = 0.8418',
          },
          {
            title: 'Beräkna svaret',
            explanation: 'Subtrahera från 1:',
            formula: 'P(X \\ge 7) = 1 - 0.8418 = 0.1582 \\approx 16\\%',
          },
        ],
        finalAnswer: 'Sannolikheten är cirka 0.158 (16%).',
        examTip:
          'Ett mycket vanligt tentamisstag är att skriva $1 - P(X \\le 7)$. Kom ihåg: $X \\ge 7$ innebär $\{7, 8, \\dots\}$, så komplementet är $\{0, 1, \\dots, 6\}$, dvs $X \\le 6$!',
      },
    ],
    exercises: [
      {
        id: 'ex2_1',
        title: 'Poisson-sannolikhet vid kundtjänst',
        question:
          'Antalet inkommande supportsamtal per timme är Poissonfördelat med väntevärde $\\lambda = 3$. Beräkna sannolikheten att det under en timme kommer exakt 2 samtal.',
        hints: ['Använd Poisson-formeln $P(X = k) = \\frac{\\lambda^k}{k!}e^{-\\lambda}$ med $\\lambda=3, k=2$.'],
        solution: [
          'Formeln ger: $P(X = 2) = \\frac{3^2}{2!}e^{-3} = \\frac{9}{2} e^{-3} \\approx 4.5 \\cdot 0.049787 = 0.2240$.',
        ],
        answer: '0.224',
        tolerance: 0.005,
      },
      {
        id: 'ex2_2',
        title: 'Minst ett lyckat utfall i Binomialfördelning',
        question:
          'Låt $X \\sim \\text{Bin}(5, 0.20)$. Beräkna sannolikheten $P(X \\ge 1)$ för minst ett lyckat utfall.',
        hints: [
          'Använd komplementhändelsen: $P(X \\ge 1) = 1 - P(X = 0)$.',
          'Sannolikheten för 0 lyckade är $(1 - p)^n = 0.80^5$.',
        ],
        solution: [
          '$P(X = 0) = \\binom{5}{0} 0.2^0 \\cdot 0.8^5 = 0.8^5 = 0.32768$.',
          'Komplementet ger: $P(X \\ge 1) = 1 - 0.32768 = 0.67232 \\approx 0.672$.',
        ],
        answer: '0.672',
        tolerance: 0.005,
      },
    ],
    examChecklist: [
      'Kan använda formeln $V(X) = E[X^2] - (E[X])^2$.',
      'Skriver alltid om $P(X \\ge k) = 1 - P(X \\le k-1)$ vid tabellavläsning.',
      'Kan förutsättningarna för när Binomial- respektive Poissonfördelning gäller.',
    ],
  },

  sg3: {
    id: 'sg3',
    title: 'Modul 3: Kontinuerliga slumpvariabler & Fördelningar',
    subtitle: 'Frekvensfunktion, fördelningsfunktion, Exponential- och Normalfördelning',
    chapterRef: 'Kapitel 4',
    readingRef: 'Vännman kap. 4.1–4.5',
    examRelevance: 'Obligatorisk (Alla)',
    courseCode: 'Alla',
    keyFormulas: [
      'P(a \\le X \\le b) = \\int_a^b f(x) dx = F(b) - F(a)',
      'F(x) = \\int_{-\\infty}^x f(t) dt \\iff f(x) = F\'(x)',
      'E[X] = \\int_{-\\infty}^\\infty x f(x) dx',
      'X \\sim \\text{Exp}(\\lambda): f(x) = \\lambda e^{-\\lambda x}, \\quad F(x) = 1 - e^{-\\lambda x}, \\quad E[X] = \\frac{1}{\\lambda}',
      'X \\sim N(\\mu, \\sigma): Z = \\frac{X - \\mu}{\\sigma} \\sim N(0, 1), \\quad F(x) = \\Phi\\left(\\frac{x - \\mu}{\\sigma}\\right)',
    ],
    learningGoals: [
      'Förstå sambandet mellan täthetsfunktion (frekvensfunktion) $f(x)$ och fördelningsfunktion $F(x)$.',
      'Kunna integrera för att bestämma normeringskonstant, väntevärde och varians.',
      'Standardisera en normalfördelad variabel och slå upp sannolikheter i standardnormaltabellen $\\Phi(z)$.',
      'Använda exponentialfördelningen för livslängder och förstå dess minneslösa egenskap.',
    ],
    introduction:
      'Kontinuerliga variabler kan anta vilket reellt värde som helst inom ett intervall. Till skillnad från diskreta variabler är sannolikheten för varje enskild punkt noll: $P(X = x_0) = 0$. Sannolikheter motsvaras här istället av arean under täthetsfunktionen $f(x)$.',
    coreConcepts: [
      {
        title: 'Täthetsfunktion f(x) & Fördelningsfunktion F(x)',
        description:
          'En funktion $f(x)$ är en täthetsfunktion om $f(x) \\ge 0$ och $\\int_{-\\infty}^\\infty f(x)dx = 1$. Fördelningsfunktionen $F(x) = P(X \\le x)$ är arean från $-\\infty$ till $x$.',
        formulas: [
          'F(x) = \\int_{-\\infty}^x f(t) dt',
          'f(x) = F\'(x)',
          'P(a < X \\le b) = F(b) - F(a)',
        ],
        intuition:
          'Eftersom $P(X = c) = 0$ för kontinuerliga variabler spelar det ingen roll om olikheten är strikt eller inte: $P(a < X < b) = P(a \\le X \\le b)$.',
      },
      {
        title: 'Normalfördelningen N(μ, σ)',
        description:
          'Den i särklass viktigaste fördelningen i statistiken. Klockformad, symmetrisk kring sitt väntevärde $\\mu$, med spridning styrd av $\\sigma$.',
        formulas: [
          'Z = \\frac{X - \\mu}{\\sigma} \\sim N(0, 1)',
          'P(X \\le x) = \\Phi\\left(\\frac{x - \\mu}{\\sigma}\\right)',
          '\\Phi(-z) = 1 - \\Phi(z) \\quad \\text{(symmetri)}',
        ],
        intuition:
          'Standardiseringen $Z = (X-\\mu)/\\sigma$ mäter helt enkelt hur många standardavvikelser från medelvärdet en punkt ligger.',
        pitfall:
          'Tänk på att vissa böcker betecknar fördelningen $N(\\mu, \\sigma^2)$ och andra $N(\\mu, \\sigma)$. I Vännman och BTH:s formelsamling är den andra parametern standardavvikelsen $\\sigma$!',
      },
      {
        title: 'Exponentialfördelningen Exp(λ)',
        description:
          'Modellerar tiden mellan på varandra följande Poisson-händelser, eller livslängden hos komponenter som inte åldras mekaniskt.',
        formulas: [
          'f(x) = \\lambda e^{-\\lambda x}, \\quad x \\ge 0',
          'F(x) = 1 - e^{-\\lambda x}, \\quad P(X > x) = e^{-\\lambda x}',
          'E[X] = \\frac{1}{\\lambda}, \\quad V(X) = \\frac{1}{\\lambda^2}',
        ],
        intuition:
          'Minneslöshet innebär att $P(X > s + t \\mid X > s) = P(X > t)$. Att komponenten har överlevt $s$ timmar ger ingen information om framtida återstående livslängd.',
      },
    ],
    workedExamples: [
      {
        title: 'Normalfördelning: Beräkning med standardisering',
        problemStatement:
          'Vikten hos en förpackning kaffe är $X \\sim N(500, 10)$ gram. Vad är sannolikheten att en slumpmässigt vald förpackning väger mellan 485 och 515 gram?',
        solutionSteps: [
          {
            title: 'Ställ upp sannolikhetsuttrycket',
            explanation: 'Vi söker $P(485 \\le X \\le 515)$.',
          },
          {
            title: 'Standardisera båda gränserna',
            explanation: 'Subtrahera $\\mu = 500$ och dividera med $\\sigma = 10$:',
            formula: 'P\\left(\\frac{485 - 500}{10} \\le Z \\le \\frac{515 - 500}{10}\\right) = P(-1.5 \\le Z \\le 1.5)',
          },
          {
            title: 'Använd symmetrin för standardnormalfördelningen',
            explanation:
              'Arean mellan $-1.5$ och $1.5$ är $\\Phi(1.5) - \\Phi(-1.5) = \\Phi(1.5) - (1 - \\Phi(1.5)) = 2\\Phi(1.5) - 1$.',
            formula: '2\\Phi(1.50) - 1',
          },
          {
            title: 'Slå upp i tabell och beräkna',
            explanation: 'Tabellen ger $\\Phi(1.50) = 0.9332$:',
            formula: '2 \\cdot 0.9332 - 1 = 1.8664 - 1 = 0.8664',
          },
        ],
        finalAnswer: 'Sannolikheten är cirka 0.8664 (86.6%).',
      },
    ],
    exercises: [
      {
        id: 'ex3_1',
        title: 'Överlevnad med exponentialfördelning',
        question:
          'Livslängden $T$ hos en LED-lampa är exponentialfördelad med väntevärde 5000 timmar. Vad är sannolikheten att lampan fungerar i mer än 7500 timmar?',
        hints: [
          'Väntevärdet $E[T] = 1/\\lambda = 5000$, vilket ger $\\lambda = 1/5000 = 0.0002$.',
          'Sannolikheten för överlevnad är $P(T > t) = e^{-\\lambda t}$.',
        ],
        solution: [
          'Här är $\\lambda = 1/5000$.',
          '$P(T > 7500) = e^{-7500 / 5000} = e^{-1.5} \\approx 0.2231$.',
        ],
        answer: '0.223',
        tolerance: 0.005,
      },
      {
        id: 'ex3_2',
        title: 'Normalfördelning med standardisering',
        question:
          'Låt $X \\sim N(100, 15)$. Beräkna sannolikheten $P(X \\le 130)$.',
        hints: [
          'Standardisera med $Z = (X - \\mu) / \\sigma$.',
          'Slå upp $\\Phi(z)$ för det standardiserade värdet.',
        ],
        solution: [
          'Standardisera: $z = \\frac{130 - 100}{15} = \\frac{30}{15} = 2.0$.',
          'Sannolikheten är $\\Phi(2.00) = 0.9772$.',
        ],
        answer: '0.977',
        tolerance: 0.005,
      },
    ],
    examChecklist: [
      'Kommer ihåg standardiseringsformeln $Z = (X-\\mu)/\\sigma$.',
      'Behärskar regeln $\\Phi(-z) = 1 - \\Phi(z)$.',
      'Kommer ihåg att för $Exp(\\lambda)$ är $E[X] = 1/\\lambda$, inte $\\lambda$.',
    ],
  },

  sg4: {
    id: 'sg4',
    title: 'Modul 4: Linjärkombinationer, Kvantiler & CGS',
    subtitle: 'Räkneregler för väntevärde och varians, Centrala gränsvärdessatsen och kontinuitetskorrektion',
    chapterRef: 'Kapitel 5 & 6',
    readingRef: 'Vännman kap. 5.1–5.2, 6.1–6.4',
    examRelevance: 'Högprioriterad Tenta',
    courseCode: 'Alla',
    keyFormulas: [
      'E[aX + bY + c] = aE[X] + bE[Y] + c',
      'V(aX + bY + c) = a^2 V(X) + b^2 V(Y) \\quad \\text{(om oberoende)}',
      '\\text{CGS: } \\sum_{i=1}^n X_i \\approx N(n\\mu, \\sigma\\sqrt{n})',
      '\\bar{X} = \\frac{1}{n}\\sum_{i=1}^n X_i \\approx N\\left(\\mu, \\frac{\\sigma}{\\sqrt{n}}\\right)',
      '\\text{Halvkorrektion: } P(X \\le k) \\approx \\Phi\\left(\\frac{k + 0.5 - np}{\\sqrt{np(1-p)}}\\right)',
    ],
    learningGoals: [
      'Beräkna väntevärde och varians för linjära kombinationer av slumpvariabler.',
      'Förstå varför konstanter kvadreras i variansen ($V(aX) = a^2 V(X)$).',
      'Tillämpa Centrala gränsvärdessatsen (CGS) på summor och medelvärden av godtyckliga variabler.',
      'Utföra halvkorrektion (kontinuitetskorrektion) vid normalapproximation av heltalsvariabler.',
    ],
    introduction:
      'I praktiken arbetar vi sällan med en enstaka mätning, utan med summor eller medelvärden av många observationer. Denna modul introducerar statistikens mest kraftfulla teorem: Centrala gränsvärdessatsen (CGS).',
    coreConcepts: [
      {
        title: 'Räkneregler för väntevärde och varians',
        description:
          'Väntevärdet är linjärt under alla omständigheter. Variansen är INTE linjär: konstanter kvadreras, och addition av varianser kräver oberoende!',
        formulas: [
          'E[aX + bY + c] = aE[X] + bE[Y] + c',
          'V(aX + b) = a^2 V(X)',
          'V(X + Y) = V(X) + V(Y) \\quad \\text{om } X, Y \\text{ är oberoende}',
          'V(X - Y) = V(X) + V(Y) \\quad \\text{om } X, Y \\text{ är oberoende (notera plustecknet!)}',
        ],
        intuition:
          'Att subtrahera två oberoende variabler minskar inte osäkerheten – den sammanlagda spridningen ökar alltid!',
        pitfall:
          'Klassiskt tentamisstag: Att skriva $V(X - Y) = V(X) - V(Y)$. Det är alltid plus!',
      },
      {
        title: 'Centrala gränsvärdessatsen (CGS)',
        description:
          'Låt $X_1, X_2, \\dots, X_n$ vara oberoende och likafördelade slumpvariabler med väntevärde $\\mu$ och varians $\\sigma^2$. Då är summan $\\sum X_i$ och medelvärdet $\\bar{X}$ approximativt normalfördelade för stora $n$ (vanligen $n \\ge 30$).',
        formulas: [
          '\\sum_{i=1}^n X_i \\approx N(n\\mu, \\sigma\\sqrt{n})',
          '\\bar{X} \\approx N\\left(\\mu, \\frac{\\sigma}{\\sqrt{n}}\\right)',
        ],
        intuition:
          'Oavsett hur sned eller icke-normal grundfördelningen är (likformig, exponential, tärningskast), blir medelvärdet av många observationer alltid klockformat!',
      },
      {
        title: 'Halvkorrektion (kontinuitetskorrektion)',
        description:
          'När en diskret heltalsvariabel approximeras med en kontinuerlig normalfördelning representeras heltalet $k$ av intervallet $[k - 0.5, k + 0.5]$.',
        formulas: [
          'P(X \\le k) \\approx P(Y \\le k + 0.5)',
          'P(X \\ge k) = P(X > k - 1) \\approx P(Y \\ge k - 0.5)',
          'P(X = k) \\approx P(k - 0.5 \\le Y \\le k + 0.5)',
        ],
        intuition:
          'Utan halvkorrektion missar man halva stapelns area i histogrammet.',
      },
    ],
    workedExamples: [
      {
        title: 'CGS på hisslast med 25 personer',
        problemStatement:
          'En hiss har en maxlast på 2000 kg. Vikten av en slumpmässig passagerare har väntevärde $\\mu = 75$ kg och standardavvikelse $\\sigma = 15$ kg. Vad är sannolikheten att 25 slumpmässigt valda passagerare överstiger maxlasten?',
        solutionSteps: [
          {
            title: 'Definiera totalvikten',
            explanation: 'Låt $S = \\sum_{i=1}^{25} X_i$ vara totalvikten för de 25 passagerarna.',
          },
          {
            title: 'Beräkna väntevärde och standardavvikelse för summan',
            explanation: 'Eftersom $n = 25$ kan vi använda CGS:',
            formula: 'E[S] = n\\mu = 25 \\cdot 75 = 1875 \\text{ kg}, \\quad V(S) = n\\sigma^2 = 25 \\cdot 15^2 = 5625 \\implies D(S) = \\sigma\\sqrt{n} = 15 \\cdot 5 = 75 \\text{ kg}',
          },
          {
            title: 'Standardisera',
            explanation: 'Enligt CGS är $S \\approx N(1875, 75)$. Vi söker $P(S > 2000)$:',
            formula: 'P(S > 2000) = 1 - P(S \\le 2000) \\approx 1 - \\Phi\\left(\\frac{2000 - 1875}{75}\\right) = 1 - \\Phi\\left(\\frac{125}{75}\\right) = 1 - \\Phi(1.67)',
          },
          {
            title: 'Slå upp tabellvärdet',
            explanation: 'Normalfördelningstabellen ger $\\Phi(1.67) = 0.9525$:',
            formula: '1 - 0.9525 = 0.0475 \\approx 4.75\\%',
          },
        ],
        finalAnswer: 'Sannolikheten för överlast är cirka 0.0475 (4.8%).',
      },
    ],
    exercises: [
      {
        id: 'ex4_1',
        title: 'Medelvärdets standardavvikelse',
        question:
          'Om ett stickprov med storlek $n = 100$ dras från en population med standardavvikelse $\\sigma = 20$, vad är standardavvikelsen för stickprovsmedelvärdet $\\bar{X}$ (dvs medelfelet)?',
        hints: ['Använd formeln $D(\\bar{X}) = \\sigma / \\sqrt{n}$.'],
        solution: [
          '$D(\\bar{X}) = \\frac{\\sigma}{\\sqrt{n}} = \\frac{20}{\\sqrt{100}} = \\frac{20}{10} = 2.0$.',
        ],
        answer: '2',
        tolerance: 0.01,
      },
      {
        id: 'ex4_2',
        title: 'Varians för linjärkombination',
        question:
          'Låt $X$ och $Y$ vara oberoende slumpvariabler med varianser $V(X) = 4$ och $V(Y) = 9$. Beräkna variansen för $W = 2X - 3Y$.',
        hints: [
          'Använd räkneregeln $V(aX + bY) = a^2 V(X) + b^2 V(Y)$ vid oberoende.',
          'Konstanten framför $Y$ är $-3$, vilket ger $(-3)^2 = 9$.',
        ],
        solution: [
          '$V(2X - 3Y) = 2^2 V(X) + (-3)^2 V(Y) = 4 \\cdot 4 + 9 \\cdot 9 = 16 + 81 = 97$.',
        ],
        answer: '97',
        tolerance: 0.1,
      },
    ],
    examChecklist: [
      'Multiplicerar $\\sigma$ med $\\sqrt{n}$ för summor, men dividerar med $\\sqrt{n}$ för medelvärden.',
      'Kommer ihåg $V(aX + bY) = a^2 V(X) + b^2 V(Y)$ vid oberoende.',
      'Använder halvkorrektion $(\\pm 0.5)$ när diskreta variabler approximeras med CGS.',
    ],
  },

  sg5: {
    id: 'sg5',
    title: 'Modul 5: Punktskattningar & Maximum Likelihood',
    subtitle: 'Väntevärdesriktighet, effektivitet och Maximum Likelihood-metoden (ML)',
    chapterRef: 'Kapitel 7',
    readingRef: 'Vännman kap. 7.1–7.4',
    examRelevance: 'Obligatorisk (Alla)',
    courseCode: 'Alla',
    keyFormulas: [
      '\\text{Väntevärdesriktig: } E[\\hat{\\theta}] = \\theta \\iff \\text{Bias } B(\\hat{\\theta}) = 0',
      '\\text{Medelkvadratfel (MSE): } MSE(\\hat{\\theta}) = V(\\hat{\\theta}) + [B(\\hat{\\theta})]^2',
      '\\bar{x} = \\frac{1}{n}\\sum x_i, \\quad s^2 = \\frac{1}{n-1}\\sum (x_i - \\bar{x})^2',
      'L(\\theta) = \\prod_{i=1}^n f(x_i; \\theta)',
      'l(\\theta) = \\ln L(\\theta) = \\sum_{i=1}^n \\ln f(x_i; \\theta), \\quad \\frac{d}{d\\theta} l(\\theta) = 0',
    ],
    learningGoals: [
      'Definiera och kontrollera väntevärdesriktighet (unbiasedness) för en punktskattare.',
      'Förstå varför stickprovsvariansen divideras med $n-1$ för att bli väntevärdesriktig.',
      'Utföra Maximum Likelihood-skattning i fem distinkta steg: Likelihood $\\to$ Log-likelihood $\\to$ Derivering $\\to$ Nollställelse $\\to$ Andraderivata.',
      'Känna till skillnaden mellan MS1418 (ML behandlas i datorlab) och MS1419 (ML examineras på tentan).',
    ],
    introduction:
      'Inom statistiken vill vi utifrån observationer skatta okända parametrar i en sannolikhetsmodell. Här lär du dig kraven på en bra skattare (väntevärdesriktighet och minimal varians) samt den universella skattningsmetoden: Maximum Likelihood.',
    coreConcepts: [
      {
        title: 'Egenskaper hos skattningar: Väntevärdesriktighet & Effektivitet',
        description:
          'En skattare $\\hat{\\theta}$ kallas väntevärdesriktig om dess förväntade värde över alla tänkbara stickprov sammanfaller med det sanna parametervärdet $\\theta$, dvs $E[\\hat{\\theta}] = \\theta$.',
        formulas: [
          '\\text{Bias: } B(\\hat{\\theta}) = E[\\hat{\\theta}] - \\theta',
          'E[\\bar{X}] = \\mu \\quad (\\bar{X} \\text{ är alltid väntevärdesriktig})',
          'E[s^2] = \\sigma^2 \\quad \\text{där } s^2 = \\frac{1}{n-1}\\sum_{i=1}^n (X_i - \\bar{X})^2',
        ],
        intuition:
          'Om vi delade med $n$ istället för $n-1$ skulle $s^2$ systematiskt underskatta den sanna variansen, eftersom avvikelserna mäts mot stickprovsmedelvärdet $\\bar{x}$ istället för det sanna $\\mu$.',
      },
      {
        title: 'Maximum Likelihood-metoden (ML)',
        description:
          'Tanken är intuitiv: Välj det parametervärde $\\hat{\\theta}$ som maximerar sannolikheten (eller tätheten) för att just det observerade stickprovet ska uppstå.',
        formulas: [
          'L(\\theta) = f(x_1; \\theta) \\cdot f(x_2; \\theta) \\cdots f(x_n; \\theta) = \\prod_{i=1}^n f(x_i; \\theta)',
          'l(\\theta) = \\ln L(\\theta) = \\sum_{i=1}^n \\ln f(x_i; \\theta)',
          'l\'(\\hat{\\theta}) = 0 \\quad \\text{och } l\'\'(\\hat{\\theta}) < 0',
        ],
        intuition:
          'Att maximera logaritmen $l(\\theta)$ ger exakt samma optimum som att maximera $L(\\theta)$, men förvandlar besvärliga produkter till enkla summor som är lätta att derivera!',
      },
    ],
    workedExamples: [
      {
        title: 'Extenta BTH: ML-skattning för Exponentialfördelning',
        problemStatement:
          'Låt $x_1, x_2, \\dots, x_n$ vara oberoende observationer från en exponentialfördelning $f(x; \\lambda) = \\lambda e^{-\\lambda x}$ för $x \\ge 0$. Bestäm Maximum Likelihood-skattningen $\\hat{\\lambda}$ och avgör om den är väntevärdesriktig.',
        solutionSteps: [
          {
            title: 'Ställ upp likelihood-funktionen',
            explanation: 'Multiplicera tätheterna för de oberoende observationerna:',
            formula: 'L(\\lambda) = \\prod_{i=1}^n \\lambda e^{-\\lambda x_i} = \\lambda^n e^{-\\lambda \\sum_{i=1}^n x_i}',
          },
          {
            title: 'Logga funktionen',
            explanation: 'Ta den naturliga logaritmen:',
            formula: 'l(\\lambda) = \\ln L(\\lambda) = n \\ln \\lambda - \\lambda \\sum_{i=1}^n x_i',
          },
          {
            title: 'Derivera och sätt till noll',
            explanation: 'Derivera med avseende på $\\lambda$:',
            formula: 'l\'(\\lambda) = \\frac{n}{\\lambda} - \\sum_{i=1}^n x_i = 0 \\iff \\frac{n}{\\lambda} = \\sum_{i=1}^n x_i \\iff \\hat{\\lambda} = \\frac{n}{\\sum x_i} = \\frac{1}{\\bar{x}}',
          },
          {
            title: 'Kontrollera andraderivatan',
            explanation: 'Verifera att det verkligen är ett maximum:',
            formula: 'l\'\'(\\lambda) = -\\frac{n}{\\lambda^2} < 0 \\quad \\text{för alla } \\lambda > 0 \\implies \\text{strikt maximum!}',
          },
        ],
        finalAnswer: 'ML-skattningen är $\\hat{\\lambda} = \\frac{1}{\\bar{x}}$.',
        examTip:
          'Glöm aldrig att redovisa andraderivatan $l\'\'(\\hat{\\theta}) < 0$ på tentan! Det ger ofta 1–2 poäng avdrag om du utelämnar den.',
      },
    ],
    exercises: [
      {
        id: 'ex5_1',
        title: 'ML-skattning för Poissonfördelning',
        question:
          'Ett stickprov från en Poissonfördelning $\\text{Po}(\\lambda)$ gav observationerna $[2, 3, 5, 2]$. Vad blir Maximum Likelihood-skattningen $\\hat{\\lambda}$?',
        hints: [
          'ML-skattningen för Poisson är stickprovsmedelvärdet $\\hat{\\lambda} = \\bar{x}$.',
          'Summera observationerna och dividera med antalet observationer $n = 4$.',
        ],
        solution: [
          '$\\bar{x} = \\frac{2 + 3 + 5 + 2}{4} = \\frac{12}{4} = 3.0$.',
          'Eftersom $\\hat{\\lambda}_{ML} = \\bar{x}$ är skattningen 3.0.',
        ],
        answer: '3',
        tolerance: 0.01,
      },
      {
        id: 'ex5_2',
        title: 'Stickprovsvarians s²',
        question:
          'Beräkna den väntevärdesriktiga stickprovsvariansen $s^2$ för stickprovet $[2, 4, 6]$.',
        hints: [
          'Beräkna först medelvärdet $\\bar{x}$.',
          'Använd formeln $s^2 = \\frac{1}{n-1}\\sum (x_i - \\bar{x})^2$ med $n-1 = 2$.',
        ],
        solution: [
          '$\\bar{x} = (2 + 4 + 6) / 3 = 4$.',
          'Kvadrerade avvikelser: $(2 - 4)^2 + (4 - 4)^2 + (6 - 4)^2 = 4 + 0 + 4 = 8$.',
          '$s^2 = \\frac{8}{3 - 1} = \\frac{8}{2} = 4.0$.',
        ],
        answer: '4',
        tolerance: 0.01,
      },
    ],
    examChecklist: [
      'Kommer ihåg formeln för stickprovsvarians med division med $n-1$.',
      'Kan de fem stegen i Maximum Likelihood-metoden utantill.',
      'Visar alltid att andraderivatan är negativ vid ML-optimering.',
    ],
  },

  sg6: {
    id: 'sg6',
    title: 'Modul 6: Intervallskattning (Konfidensintervall)',
    subtitle: 'Konfidensintervall för medelvärden (känd/okänd varians), skillnad mellan två medelvärden, varians och andel',
    chapterRef: 'Kapitel 8',
    readingRef: 'Vännman kap. 8.1–8.5',
    examRelevance: 'Högprioriterad Tenta',
    courseCode: 'Alla',
    keyFormulas: [
      '\\text{För } \\mu \\text{ (} \\sigma \\text{ känd): } I_\\mu = \\bar{x} \\pm \\lambda_{\\alpha/2} \\frac{\\sigma}{\\sqrt{n}}',
      '\\text{För } \\mu \\text{ (} \\sigma \\text{ okänd): } I_\\mu = \\bar{x} \\pm t_{\\alpha/2}(n-1) \\frac{s}{\\sqrt{n}}',
      '\\text{Parvisa stickprov: } I_{\\mu_D} = \\bar{d} \\pm t_{\\alpha/2}(n-1) \\frac{s_d}{\\sqrt{n}}',
      '\\text{Två oberoende: } I_{\\mu_1 - \\mu_2} = (\\bar{x}_1 - \\bar{x}_2) \\pm t_{\\alpha/2}(n_1+n_2-2) s_p \\sqrt{\\frac{1}{n_1} + \\frac{1}{n_2}}',
      's_p^2 = \\frac{(n_1-1)s_1^2 + (n_2-1)s_2^2}{n_1+n_2-2}',
      '\\text{För varians: } I_{\\sigma^2} = \\left[ \\frac{(n-1)s^2}{\\chi^2_{\\alpha/2}(n-1)}, \\; \\frac{(n-1)s^2}{\\chi^2_{1-\\alpha/2}(n-1)} \\right]',
    ],
    learningGoals: [
      'Tolka ett konfidensintervall korrekt (metodens täckningsgrad vid upprepad provtagning).',
      'Välja rätt fördelning: Normalfördelning ($z / \\lambda$) när $\\sigma$ är känd, $t$-fördelning när $\\sigma$ skattas med $s$.',
      'Avgöra om observationer är i par (beroende) eller från två oberoende stickprov.',
      'Beräkna poolad varians $s_p^2$ och bestämma frihetsgrader ($n_1 + n_2 - 2$).',
    ],
    introduction:
      'En punktskattning ger bara en gissning utan felmarginal. Ett konfidensintervall ger ett intervall som med hög sannolikhet (t.ex. 95% eller 99%) täcker den sanna parametern. Detta är ett av de mest poänggivande områdena på tentan.',
    coreConcepts: [
      {
        title: 'Tolkning av konfidensgrad 1 - α',
        description:
          'Ett 95% konfidensintervall betyder att om vi skulle upprepa experimentet och samla in stickprov 100 gånger, skulle cirka 95 av de beräknade intervallen täcka det sanna parametervärdet $\\mu$.',
        formulas: [
          'P(L \\le \\theta \\le U) = 1 - \\alpha',
        ],
        intuition:
          'Parametern $\\mu$ är en fix (men okänd) konstant. Det är intervallets ändpunkter som är slumpmässiga variabler innan mätningen görs!',
        pitfall:
          'Tentamisstag: Att säga "det är 95% sannolikhet att $\\mu$ ligger i intervallet $[5.2, 7.8]$". När intervallet väl är beräknat ligger $\\mu$ antingen där eller inte. Sannolikheten 95% avser metoden!',
      },
      {
        title: 'Val av metod: σ känd vs okänd',
        description:
          'Om populationsstandardavvikelsen $\\sigma$ är given används normalfördelningens kvantiler $\\lambda_{\\alpha/2}$. Om $\\sigma$ är okänd och ersätts med stickprovets standardavvikelse $s$ måste Student\'s $t$-fördelning med $n-1$ frihetsgrader användas.',
        formulas: [
          '\\sigma \\text{ känd: } \\bar{x} \\pm \\lambda_{\\alpha/2}\\frac{\\sigma}{\\sqrt{n}}',
          '\\sigma \\text{ okänd: } \\bar{x} \\pm t_{\\alpha/2}(n-1)\\frac{s}{\\sqrt{n}}',
        ],
        intuition:
          '$t$-fördelningen har tjockare svansar än normalfördelningen för att kompensera för den extra osäkerheten i att skatta variansen med $s$.',
      },
      {
        title: 'Två stickprov: Parade vs Oberoende',
        description:
          'Om samma individer mäts före och efter (eller matchade par), bildar vi differenser $d_i = x_i - y_i$ och gör ett vanligt enstickprovs-$t$-intervall på differenserna. Om mätningarna kommer från två separata grupper används poolad varians $s_p^2$.',
        formulas: [
          's_p = \\sqrt{\\frac{(n_1-1)s_1^2 + (n_2-1)s_2^2}{n_1+n_2-2}}',
          'I_{\\mu_1 - \\mu_2} = (\\bar{x}_1 - \\bar{x}_2) \\pm t_{\\alpha/2}(n_1+n_2-2) s_p \\sqrt{\\frac{1}{n_1} + \\frac{1}{n_2}}',
        ],
        intuition:
          'Den poolade variansen $s_p^2$ är ett vägt medelvärde av de två stickprovsvarianserna, vägt med deras respektive frihetsgrader.',
      },
    ],
    workedExamples: [
      {
        title: 'Extenta BTH: Värmepumpar A och B (Två oberoende stickprov)',
        problemStatement:
          'Man jämför värmefaktorn för två pumptyper. Pump A har $n_A = 11, \\bar{x}_A = 5.2, s_A = 0.37$. Pump B har $n_B = 13, \\bar{x}_B = 4.8, s_B = 0.42$. Bestäm ett 99% konfidensintervall för $\\mu_A - \\mu_B$ under antagande om normalfördelade data med samma okända varians. Vilken slutsats dras?',
        solutionSteps: [
          {
            title: 'Beräkna poolad varians och standardavvikelse',
            explanation: 'Frihetsgraderna är $f = n_A + n_B - 2 = 11 + 13 - 2 = 22$:',
            formula: 's_p^2 = \\frac{(11 - 1)0.37^2 + (13 - 1)0.42^2}{22} = \\frac{10 \\cdot 0.1369 + 12 \\cdot 0.1764}{22} = \\frac{3.4858}{22} \\approx 0.15845 \\implies s_p \\approx 0.3981',
          },
          {
            title: 'Hitta tabellvärde för t-fördelningen',
            explanation: 'Med konfidensgrad 99% är $\\alpha = 0.01$, så $\\alpha/2 = 0.005$. Slå upp i $t$-tabellen med 22 frihetsgrader:',
            formula: 't_{0.005}(22) = 2.819',
          },
          {
            title: 'Beräkna medelfelet och felmarginalen',
            explanation: 'Standardavvikelsen för skillnaden är $s_p\\sqrt{1/n_A + 1/n_B}$:',
            formula: 'd = t_{0.005}(22) \\cdot s_p \\sqrt{\\frac{1}{11} + \\frac{1}{13}} = 2.819 \\cdot 0.3981 \\cdot \\sqrt{0.0909 + 0.0769} = 2.819 \\cdot 0.3981 \\cdot 0.4097 \\approx 0.4598',
          },
          {
            title: 'Ställ upp intervallet',
            explanation: 'Differensen mellan stickprovsmedelvärdena är $\\bar{x}_A - \\bar{x}_B = 5.2 - 4.8 = 0.40$:',
            formula: 'I_{\\mu_A - \\mu_B} = 0.40 \\pm 0.46 = [-0.06, \\; 0.86]',
          },
          {
            title: 'Dra slutsats',
            explanation:
              'Eftersom intervallet innehåller 0 kan vi inte på 99% konfidensnivå utesluta att $\\mu_A = \\mu_B$. Det finns inte tillräcklig evidens för att Pump A är bättre!',
          },
        ],
        finalAnswer: 'Konfidensintervallet är [-0.06, 0.86]. Eftersom 0 ingår kan vi inte säkert påstå att Pump A är bättre.',
        examTip:
          'Lägg märke till hur en fråga om "vilken slutsats kan dras?" alltid ska kopplas till om värdet 0 ingår i differensintervallet eller ej!',
      },
    ],
    exercises: [
      {
        id: 'ex6_1',
        title: 'Konfidensintervall för medelvärde med okänd varians',
        question:
          'Ett stickprov med $n = 16$ mätningar har $\\bar{x} = 25.0$ och $s = 4.0$. Bestäm den övre gränsen i ett 95% konfidensintervall för $\\mu$. ($t_{0.025}(15) = 2.131$).',
        hints: ['Använd formeln $\\bar{x} + t_{0.025}(n-1) \\frac{s}{\\sqrt{n}}$.'],
        solution: [
          'Medelfelet är $s / \\sqrt{n} = 4.0 / \\sqrt{16} = 4.0 / 4 = 1.0$.',
          'Felmarginalen är $2.131 \\cdot 1.0 = 2.131$.',
          'Övre gräns: $25.0 + 2.131 = 27.131$.',
        ],
        answer: '27.13',
        tolerance: 0.05,
      },
      {
        id: 'ex6_2',
        title: 'Felmarginal i konfidensintervall (känd varians)',
        question:
          'Från en population med känd standardavvikelse $\\sigma = 10$ dras ett stickprov med $n = 100$ mätningar. Beräkna felmarginalen $d = \\lambda_{0.025} \\frac{\\sigma}{\\sqrt{n}}$ för ett 95% konfidensintervall för $\\mu$. (Använd $\\lambda_{0.025} = 1.96$).',
        hints: [
          'Medelfelet är $\\sigma / \\sqrt{n} = 10 / \\sqrt{100} = 1.0$.',
          'Multiplicera med $\\lambda_{0.025} = 1.96$.',
        ],
        solution: [
          '$d = 1.96 \\cdot \\frac{10}{\\sqrt{100}} = 1.96 \\cdot 1.0 = 1.96$.',
        ],
        answer: '1.96',
        tolerance: 0.02,
      },
    ],
    examChecklist: [
      'Använder $t$-tabell när $\\sigma$ är okänd och $n$ inte är mycket stort.',
      'Frihetsgrader är $n-1$ för ett stickprov och $n_1+n_2-2$ för två oberoende stickprov.',
      'Identifierar direkt om data är parade eller oberoende.',
    ],
  },

  sg7: {
    id: 'sg7',
    title: 'Modul 7: Hypotesprövning & Signifikanstest',
    subtitle: 'Noll- och mothypotes, testvariabel, förkastelseområde, p-värde, typ I/II-fel och teststyrka',
    chapterRef: 'Kapitel 9',
    readingRef: 'Vännman kap. 9.1–9.5',
    examRelevance: 'Högprioriterad Tenta',
    courseCode: 'Alla',
    keyFormulas: [
      '\\text{z-test (} \\sigma \\text{ känd): } z = \\frac{\\bar{x} - \\mu_0}{\\sigma / \\sqrt{n}}',
      '\\text{t-test (} \\sigma \\text{ okänd): } t = \\frac{\\bar{x} - \\mu_0}{s / \\sqrt{n}} \\sim t(n-1) \\quad \\text{under } H_0',
      '\\text{Typ I-fel: } \\alpha = P(\\text{förkasta } H_0 \\mid H_0 \\text{ sann})',
      '\\text{Typ II-fel: } \\beta = P(\\text{ej förkasta } H_0 \\mid H_1 \\text{ sann})',
      '\\text{Styrka (Power): } 1 - \\beta = P(\\text{förkasta } H_0 \\mid H_1 \\text{ sann})',
      'p\\text{-värde: } P(|T| \\ge |t_{obs}| \\mid H_0 \\text{ sann}) \\quad \\text{(tvåsidigt)}',
    ],
    learningGoals: [
      'Formulera korrekta noll- och mothypoteser ($H_0$ och $H_1$) för ensidiga och tvåsidiga frågeställningar.',
      'Beräkna testvariabel ($z$ eller $t$) och bestämma förkastelseområde utifrån signifikansnivån $\\alpha$.',
      'Beräkna och tolka p-värdet (förkasta $H_0$ om $p < \\alpha$).',
      'Beräkna testets styrkefunktion och sannolikheten för typ I- och typ II-fel.',
    ],
    introduction:
      'Hypotesprövning är metodiken för att avgöra om en observerad effekt i ett stickprov är statistiskt signifikant eller bara en slumpmässig tillfällighet. Denna modul täcker exakt de test och teoretiska begrepp som krävs på tentan.',
    coreConcepts: [
      {
        title: 'Hypotesuppställning: H0 och H1',
        description:
          'Nollhypotesen $H_0$ representerar "status quo", ingen skillnad eller oförändrat tillstånd. Mothypotesen $H_1$ är det påstående som forskaren/ingenjören vill påvisa.',
        formulas: [
          'H_0: \\mu = \\mu_0 \\quad \\text{mot} \\quad H_1: \\mu \\neq \\mu_0 \\quad \\text{(tvåsidigt)}',
          'H_0: \\mu = \\mu_0 \\quad \\text{mot} \\quad H_1: \\mu > \\mu_0 \\quad \\text{(ensidigt)}',
        ],
        intuition:
          'Nollhypotesen betraktas som oskyldig tills motsatsen bevisats. Vi förkastar den bara om stickprovet är extremt osannolikt givet att $H_0$ vore sann.',
      },
      {
        title: 'Typ I-fel, Typ II-fel & Styrka',
        description:
          'Typ I-fel är att förkasta en sann $H_0$ (falskt larm, risk $\\alpha$). Typ II-fel är att missa en verklig effekt (risk $\\beta$). Teststyrkan är sannolikheten att lyckas upptäcka en sann effekt: $1 - \\beta$.',
        formulas: [
          '\\alpha = P(\\text{Förkasta } H_0 \\mid H_0 \\text{ sann})',
          '\\beta(\\mu_1) = P(\\text{Acceptera } H_0 \\mid \\mu = \\mu_1)',
          '\\text{Styrka } = 1 - \\beta(\\mu_1)',
        ],
        intuition:
          'Om du minskar signifikansnivån $\\alpha$ (t.ex. från 5% till 1%) minskar risken för typ I-fel, men då ökar samtidigt risken $\\beta$ för typ II-fel!',
      },
      {
        title: 'p-värde och beslut',
        description:
          'p-värdet är sannolikheten att under $H_0$ få ett minst lika extremt värde på teststorheten som det observerade. Beslutsregel: Förkasta $H_0$ om och endast om $p < \\alpha$.',
        formulas: [
          'p < \\alpha \\implies \\text{Förkasta } H_0 \\quad (\\text{Signifikant resultat})',
          'p \\ge \\alpha \\implies \\text{Kan ej förkasta } H_0',
        ],
        intuition:
          'Ett mycket litet p-värde (t.ex. $p = 0.002$) betyder att våra data vore oerhört osannolika om nollhypotesen stämde.',
      },
    ],
    workedExamples: [
      {
        title: 'Extenta BTH: Test av koncentration (t-test)',
        problemStatement:
          'En tillverkare påstår att kemikaliekoncentrationen i snitt är $\\mu = 68\\%$. Ett stickprov med $n = 10$ mätningar ger $\\bar{x} = 69.25$ och $s^2 = 7.7406$. Testa på signifikansnivån $\\alpha = 0.05$ om påståendet kan förkastas (tvåsidigt test).',
        solutionSteps: [
          {
            title: 'Formulera hypoteser',
            explanation: 'Noll- och mothypotes ställs upp:',
            formula: 'H_0: \\mu = 68 \\quad \\text{mot} \\quad H_1: \\mu \\neq 68',
          },
          {
            title: 'Beräkna testvariabeln',
            explanation: 'Eftersom $\\sigma$ är okänd används $t$-testvariabeln med $s = \\sqrt{7.7406} \\approx 2.782$:',
            formula: 't = \\frac{\\bar{x} - \\mu_0}{s / \\sqrt{n}} = \\frac{69.25 - 68}{\\sqrt{7.7406 / 10}} = \\frac{1.25}{\\sqrt{0.77406}} = \\frac{1.25}{0.8798} \\approx 1.42',
          },
          {
            title: 'Bestäm kritiskt värde',
            explanation: 'Frihetsgraderna är $n - 1 = 9$. För ett tvåsidigt test med $\\alpha = 0.05$ är gränsen $t_{0.025}(9)$:',
            formula: 't_{0.025}(9) = 2.262',
          },
          {
            title: 'Dra slutsats',
            explanation:
              'Eftersom $|t_{obs}| = 1.42 < 2.262$ hamnar teststorheten INTE i förkastelseområdet. $H_0$ kan inte förkastas!',
          },
        ],
        finalAnswer: 'H0 kan inte förkastas (t = 1.42 < 2.26). Det finns inget stöd för att medelkoncentrationen skiljer sig från 68%.',
      },
    ],
    exercises: [
      {
        id: 'ex7_1',
        title: 'Z-test med känd standardavvikelse',
        question:
          'Under $H_0: \\mu = 100$ med känd $\\sigma = 10$ och $n = 25$ erhålls $\\bar{x} = 104$. Vad blir testvariabelns värde $z$?',
        hints: ['Använd $z = (\\bar{x} - \\mu_0) / (\\sigma / \\sqrt{n})$.'],
        solution: [
          'Medelfelet är $\\sigma / \\sqrt{n} = 10 / 5 = 2.0$.',
          '$z = (104 - 100) / 2.0 = 4 / 2.0 = 2.00$.',
        ],
        answer: '2',
        tolerance: 0.01,
      },
      {
        id: 'ex7_2',
        title: 'Kritiskt t-värde vid hypotesprövning',
        question:
          'Vid ett tvåsidigt $t$-test på signifikansnivån $\\alpha = 0.05$ med $n = 16$ observationer, vilket kritiskt tabellvärde $t_{0.025}(n-1)$ ska testvariabeln jämföras med?',
        hints: [
          'Frihetsgraderna är $df = n - 1 = 16 - 1 = 15$.',
          'Slå upp $t_{0.025}(15)$ i t-tabellen.',
        ],
        solution: [
          'Frihetsgrader: $df = 15$.',
          'Ur formelsamlingens t-tabell fås $t_{0.025}(15) = 2.131$.',
        ],
        answer: '2.131',
        tolerance: 0.02,
      },
    ],
    examChecklist: [
      'Placerar alltid likhetstecknet i $H_0$ (t.ex. $\\mu = \\mu_0$).',
      'Skiljer på $\\alpha$ (ensidigt) och $\\alpha/2$ (tvåsidigt) vid tabelluppslag.',
      'Kommer ihåg regeln: Förkasta $H_0$ om $p < \\alpha$ eller om testvariabeln överstiger den kritiska gränsen.',
    ],
  },

  sg8: {
    id: 'sg8',
    title: 'Modul 8: Linjär regression & Flerdimensionella modeller',
    subtitle: 'Minsta kvadrat-metoden, korrelation, determinationskoefficient samt tvådimensionella variabler (MS1419)',
    chapterRef: 'Kapitel 10 & 11',
    readingRef: 'Vännman kap. 10.1–10.2, 11.1–11.6',
    examRelevance: 'Endast MS1419',
    courseCode: 'MS1419',
    keyFormulas: [
      'y = b_0 + b_1 x \\quad \\text{där } b_1 = \\frac{S_{xy}}{S_{xx}}, \\quad b_0 = \\bar{y} - b_1\\bar{x}',
      'S_{xx} = \\sum (x_i - \\bar{x})^2, \\quad S_{xy} = \\sum (x_i - \\bar{x})(y_i - \\bar{y})',
      'r = \\frac{S_{xy}}{\\sqrt{S_{xx}S_{yy}}}, \\quad R^2 = r^2',
      'Cov(X, Y) = E[XY] - E[X]E[Y]',
      '\\rho = \\frac{Cov(X, Y)}{D(X)D(Y)}, \\quad -1 \\le \\rho \\le 1',
      'V(aX + bY) = a^2 V(X) + b^2 V(Y) + 2ab\\, Cov(X, Y)',
    ],
    learningGoals: [
      'Beräkna regressionskoefficienter $b_0$ och $b_1$ med minsta kvadrat-metoden.',
      'Tolka korrelationskoefficienten $r$ och determinationskoefficienten $R^2$.',
      'Bestämma marginalfördelningar och betingade fördelningar för tvådimensionella diskreta variabler (MS1419).',
      'Beräkna kovarians $Cov(X, Y)$ och varians för linjärkombinationer med beroende variabler (MS1419).',
    ],
    introduction:
      'Denna modul behandlar samband mellan två eller flera variabler. Observera: Linjär regression behandlas på föreläsning och inlämningsuppgift 2, men ingår inte i skriftlig tentamen. Däremot ingår flerdimensionella slumpvariabler i tentan för studenter som läser MS1419!',
    coreConcepts: [
      {
        title: 'Minsta kvadrat-skattning i regression',
        description:
          'Vi vill anpassa en linje $\\hat{y} = b_0 + b_1 x$ till datapunkter så att summan av de kvadratiska avvikelserna (residualerna $e_i = y_i - \\hat{y}_i$) minimeras.',
        formulas: [
          'b_1 = \\frac{\\sum (x_i - \\bar{x})(y_i - \\bar{y})}{\\sum (x_i - \\bar{x})^2} = \\frac{S_{xy}}{S_{xx}}',
          'b_0 = \\bar{y} - b_1 \\bar{x}',
        ],
        intuition:
          'Regressionslinjen går alltid garanterat genom tyngdpunkten $(\\bar{x}, \\bar{y})$.',
      },
      {
        title: 'Tvådimensionella stokastiska variabler (MS1419)',
        description:
          'För två diskreta slumpvariabler $(X, Y)$ beskriver den simultana sannolikhetsfunktionen $p(x, y) = P(X=x, Y=y)$ den gemensamma fördelningen.',
        formulas: [
          'p_X(x) = \\sum_y p(x, y) \\quad \\text{(marginalfördelning)}',
          'P(Y = y \\mid X = x) = \\frac{p(x, y)}{p_X(x)} \\quad \\text{(betingad fördelning)}',
          'X, Y \\text{ oberoende } \\iff p(x, y) = p_X(x)p_Y(y) \\quad \\text{för alla } x, y',
        ],
        intuition:
          'Marginalfördelningen fås genom att summera ("projicera") bort den andra variabeln.',
      },
      {
        title: 'Kovarians & Korrelation',
        description:
          'Kovariansen $Cov(X, Y)$ mäter den linjära samvariationen. Om $X$ och $Y$ är oberoende är $Cov(X, Y) = 0$ (omvändningen gäller dock inte generellt!).',
        formulas: [
          'Cov(X, Y) = E[(X - \\mu_X)(Y - \\mu_Y)] = E[XY] - E[X]E[Y]',
          '\\rho = \\frac{Cov(X, Y)}{D(X)D(Y)}',
          'V(X + Y) = V(X) + V(Y) + 2 Cov(X, Y)',
        ],
        intuition:
          'Korrelationen $\\rho$ är en dimensionslös version av kovariansen som alltid ligger mellan $-1$ och $+1$.',
      },
    ],
    workedExamples: [
      {
        title: 'Beräkning av simultan fördelning och kovarians',
        problemStatement:
          'Två variabler $X$ och $Y$ kan anta värdena 0 och 1 med simultanfördelning: $P(0,0)=0.2, P(0,1)=0.3, P(1,0)=0.3, P(1,1)=0.2$. Beräkna $Cov(X, Y)$ och avgör om de är oberoende.',
        solutionSteps: [
          {
            title: 'Beräkna marginalfördelningar',
            explanation: 'Summera rad- och kolumnvis:',
            formula: 'P(X=0) = 0.2 + 0.3 = 0.5, \\quad P(X=1) = 0.3 + 0.2 = 0.5 \\implies E[X] = 0.5',
          },
          {
            title: 'Beräkna E[Y]',
            explanation: 'Samma symmetri gäller för $Y$:',
            formula: 'P(Y=0) = 0.2 + 0.3 = 0.5, \\quad P(Y=1) = 0.3 + 0.2 = 0.5 \\implies E[Y] = 0.5',
          },
          {
            title: 'Beräkna E[XY]',
            explanation: '$XY = 1$ inträffar enbart när både $X=1$ och $Y=1$:',
            formula: 'E[XY] = 1 \\cdot 1 \\cdot P(1, 1) = 0.20',
          },
          {
            title: 'Beräkna kovariansen',
            explanation: 'Använd räknesatsen $Cov(X, Y) = E[XY] - E[X]E[Y]$:',
            formula: 'Cov(X, Y) = 0.20 - (0.50 \\cdot 0.50) = 0.20 - 0.25 = -0.05',
          },
          {
            title: 'Kontrollera oberoende',
            explanation: 'Eftersom $Cov(X, Y) = -0.05 \\neq 0$ är variablerna BEROENDE.',
          },
        ],
        finalAnswer: 'Cov(X, Y) = -0.05. Variablerna är inte oberoende.',
      },
    ],
    exercises: [
      {
        id: 'ex8_1',
        title: 'Varians med positiv kovarians',
        question:
          'Låt $V(X) = 4, V(Y) = 9$ och $Cov(X, Y) = 2$. Beräkna variansen för $X + Y$.',
        hints: ['Använd $V(X + Y) = V(X) + V(Y) + 2 Cov(X, Y)$.'],
        solution: [
          '$V(X + Y) = 4 + 9 + 2 \\cdot 2 = 13 + 4 = 17$.',
        ],
        answer: '17',
        tolerance: 0.01,
      },
      {
        id: 'ex8_2',
        title: 'Minsta kvadrat-skattning av regressionslinjens lutning',
        question:
          'I en regressionsstudie har man beräknat $S_{xx} = 20$ och $S_{xy} = 40$. Vad blir minsta kvadrat-skattningen för linjens lutning $b_1$?',
        hints: ['Använd formeln $b_1 = \\frac{S_{xy}}{S_{xx}}$.'],
        solution: [
          '$b_1 = \\frac{S_{xy}}{S_{xx}} = \\frac{40}{20} = 2.0$.',
        ],
        answer: '2',
        tolerance: 0.01,
      },
    ],
    examChecklist: [
      'MS1418: Vet att linjär regression enbart behandlas i inlämningsuppgift 2.',
      'MS1419: Kan beräkna marginalfördelningar och kovarians på tentan.',
      'Kommer ihåg $V(X + Y) = V(X) + V(Y) + 2Cov(X, Y)$.',
    ],
  },
};
