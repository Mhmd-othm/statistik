import type { SpotTheErrorItem } from '../math/types.ts';

export const SPOT_THE_ERROR_ITEMS: SpotTheErrorItem[] = [
  {
    id: 'err1',
    title: 'Glömd rot ur n i medelfelet vid konfidensintervall',
    topic: 'Intervallskattning',
    problemStatement:
      'Ett stickprov med $n = 25$ mätningar har stickprovsmedelvärde $\\bar{x} = 100$ och känd populationsstandardavvikelse $\\sigma = 15$. Bestäm ett 95% konfidensintervall för $\\mu$.',
    studentSolution: [
      {
        stepNumber: 1,
        text: 'Identifiera parametrar: $n = 25, \\bar{x} = 100, \\sigma = 15$. Konfidensgrad $95\\% \\implies \\lambda_{0.025} = 1.96$.',
        math: 'n = 25, \\quad \\bar{x} = 100, \\quad \\lambda_{0.025} = 1.96',
      },
      {
        stepNumber: 2,
        text: 'Konfidensintervallet beräknas enligt formeln:',
        math: 'I_\\mu = \\bar{x} \\pm \\lambda_{0.025} \\cdot \\sigma',
      },
      {
        stepNumber: 3,
        text: 'Sätt in siffrorna: $100 \\pm 1.96 \\cdot 15 = 100 \\pm 29.4$.',
        math: 'I_\\mu = [70.6, \\; 129.4]',
      },
    ],
    erroneousStep: 2,
    explanation:
      'I steg 2 glömde studenten att dividera standardavvikelsen $\\sigma$ med $\\sqrt{n}$. Standardenheten för medelvärdet $\\bar{X}$ är medelfelet $\\sigma/\\sqrt{n}$, inte $\\sigma$! Formeln ska vara $\\bar{x} \\pm \\lambda_{\\alpha/2} \\frac{\\sigma}{\\sqrt{n}}$.',
    correctSolution: [
      {
        text: 'Medelfelet för medelvärdet är:',
        math: 'D(\\bar{X}) = \\frac{\\sigma}{\\sqrt{n}} = \\frac{15}{\\sqrt{25}} = \\frac{15}{5} = 3.0',
      },
      {
        text: 'Felmarginalen blir därför:',
        math: 'd = 1.96 \\cdot 3.0 = 5.88',
      },
      {
        text: 'Korrekt konfidensintervall är:',
        math: 'I_\\mu = 100 \\pm 5.88 = [94.12, \\; 105.88]',
      },
    ],
    correctAnswer: '[94.12, 105.88]',
    examAdvice:
      'Kom ihåg: Stickprovet gör att medelvärdet sprider sig mycket mindre än enskilda individer. Dividera ALLTID med $\\sqrt{n}$ när du räknar på medelvärden!',
  },

  {
    id: 'err2',
    title: 'Varians för differens av två variabler: V(X - Y)',
    topic: 'Linjärkombinationer',
    problemStatement:
      'Låt $X$ och $Y$ vara två oberoende slumpvariabler med varianser $V(X) = 9$ och $V(Y) = 16$. Beräkna variansen och standardavvikelsen för differensen $D = X - Y$.',
    studentSolution: [
      {
        stepNumber: 1,
        text: 'Vi söker variansen för linjärkombinationen $X - Y$.',
        math: 'D = X - Y',
      },
      {
        stepNumber: 2,
        text: 'Eftersom det är en differens subtraherar vi varianserna:',
        math: 'V(X - Y) = V(X) - V(Y) = 9 - 16 = -7',
      },
      {
        stepNumber: 3,
        text: 'Standardavvikelsen fås genom att dra roten ur variansen:',
        math: 'D(X - Y) = \\sqrt{-7} \\quad (\\text{studenten blir förvirrad av negativt tal})',
      },
    ],
    erroneousStep: 2,
    explanation:
      'I steg 2 subtraherades varianserna. Varianser kan ALDRIG subtraheras för oberoende variabler, och en varians kan aldrig vara negativ! Enligt räknereglerna är $V(aX + bY) = a^2 V(X) + b^2 V(Y)$. Här är $a = 1, b = -1$, så $(-1)^2 = +1$. Alltså är $V(X - Y) = V(X) + V(Y)$!',
    correctSolution: [
      {
        text: 'Konstanten framför $Y$ är $-1$, vilken kvadreras i variansen:',
        math: 'V(X - Y) = 1^2 \\cdot V(X) + (-1)^2 \\cdot V(Y) = V(X) + V(Y)',
      },
      {
        text: 'Sätt in givna varianser:',
        math: 'V(X - Y) = 9 + 16 = 25',
      },
      {
        text: 'Standardavvikelsen är roten ur variansen:',
        math: 'D(X - Y) = \\sqrt{25} = 5.0',
      },
    ],
    correctAnswer: 'V(X - Y) = 25, D(X - Y) = 5',
    examAdvice:
      'Osäkerhet adderas alltid när man kombinerar oberoende variabler! Att mäta skillnaden mellan två osäkra mätningar ger mer brus, inte mindre.',
  },

  {
    id: 'err3',
    title: 'Felaktigt komplement i Binomialtabell: P(X ≥ 5)',
    topic: 'Diskreta fördelningar',
    problemStatement:
      'Låt $X \\sim \\text{Bin}(10, 0.30)$. Använd formelsamlingens binomialtabell för att beräkna sannolikheten $P(X \\ge 5)$.',
    studentSolution: [
      {
        stepNumber: 1,
        text: 'Vi söker sannolikheten $P(X \\ge 5)$.',
        math: 'P(X \\ge 5)',
      },
      {
        stepNumber: 2,
        text: 'Skriv om till komplementhändelse för att kunna slå i tabell:',
        math: 'P(X \\ge 5) = 1 - P(X \\le 5)',
      },
      {
        stepNumber: 3,
        text: 'Slå upp $n=10, p=0.30, k=5$ i tabellen: $P(X \\le 5) = 0.9527$.',
        math: 'P(X \\ge 5) = 1 - 0.9527 = 0.0473',
      },
    ],
    erroneousStep: 2,
    explanation:
      'I steg 2 skrevs $P(X \\ge 5) = 1 - P(X \\le 5)$. Det är felaktigt! Händelsen $X \\ge 5$ omfattar utfallen $\{5, 6, 7, 8, 9, 10\}$. Komplementet till detta är $\{0, 1, 2, 3, 4\}$, vilket skrivs $P(X \\le 4)$! Genom att dra bort $P(X \\le 5)$ tog studenten bort utfallet $X = 5$ två gånger.',
    correctSolution: [
      {
        text: 'Komplementet till $X \\ge 5$ är $X < 5$, dvs $X \\le 4$ för heltal:',
        math: 'P(X \\ge 5) = 1 - P(X \\le 4)',
      },
      {
        text: 'Slå upp $P(X \\le 4)$ i binomialtabellen för $n=10, p=0.30$:',
        math: 'P(X \\le 4) = 0.8497',
      },
      {
        text: 'Beräkna sannolikheten:',
        math: 'P(X \\ge 5) = 1 - 0.8497 = 0.1503',
      },
    ],
    correctAnswer: '0.1503',
    examAdvice:
      'Tänk alltid på talraden: Om du vill ha från 5 och uppåt ($5, 6, \\dots$), måste du ta bort allt upp till och med 4 ($1 - P(X \\le 4)$)!',
  },

  {
    id: 'err4',
    title: 'Använde z-tabell istället för t-tabell vid okänd varians',
    topic: 'Intervallskattning',
    problemStatement:
      'Från en normalfördelad population med okänd varians $\\sigma^2$ dras ett stickprov med $n = 9$ observationer, vilket ger $\\bar{x} = 22.0$ och stickprovsstandardavvikelse $s = 3.0$. Bestäm ett 95% konfidensintervall för $\\mu$.',
    studentSolution: [
      {
        stepNumber: 1,
        text: 'Givna data: $n = 9, \\bar{x} = 22.0, s = 3.0$. Konfidensgrad $95\\%$.',
        math: 'n = 9, \\quad \\bar{x} = 22.0, \\quad s = 3.0',
      },
      {
        stepNumber: 2,
        text: 'För 95% konfidensgrad slås kvantilen 1.96 upp i tabellen:',
        math: '\\lambda_{0.025} = 1.96',
      },
      {
        stepNumber: 3,
        text: 'Beräkna intervallet med $s$ insatt istället för $\\sigma$:',
        math: 'I_\\mu = 22.0 \\pm 1.96 \\cdot \\frac{3.0}{\\sqrt{9}} = 22.0 \\pm 1.96 \\cdot 1.0 = [20.04, \\; 23.96]',
      },
    ],
    erroneousStep: 2,
    explanation:
      'I steg 2 användes normalfördelningskvantilen $\\lambda_{0.025} = 1.96$. Men populationsvariansen $\\sigma^2$ är OKÄND och stickprovet är litet ($n = 9$). Då måste Student\'s $t$-fördelning med $n - 1 = 8$ frihetsgrader användas! Ur $t$-tabellen fås $t_{0.025}(8) = 2.306$.',
    correctSolution: [
      {
        text: 'Eftersom $\\sigma$ är okänd är teststorheten $t$-fördelad med $f = 9 - 1 = 8$ frihetsgrader:',
        math: 't_{0.025}(8) = 2.306',
      },
      {
        text: 'Felmarginalen beräknas med $t$-kvantilen:',
        math: 'd = t_{0.025}(8) \\cdot \\frac{s}{\\sqrt{n}} = 2.306 \\cdot \\frac{3.0}{3} = 2.306',
      },
      {
        text: 'Korrekt konfidensintervall är:',
        math: 'I_\\mu = 22.0 \\pm 2.306 = [19.69, \\; 24.31]',
      },
    ],
    correctAnswer: '[19.69, 24.31]',
    examAdvice:
      'Ställ alltid frågan: "Är $\\sigma$ känd i uppgiftstexten?". Om $\\sigma$ beräknats ur stickprovet som $s$ ska du ALLTID använda $t$-tabellen!',
  },

  {
    id: 'err5',
    title: 'Glömd halvkorrektion vid CGS-approximation',
    topic: 'CGS & Kvantiler',
    problemStatement:
      'Ett symmetriskt mynt singlas 100 gånger. Låt $X$ vara antalet klave ($X \\sim \\text{Bin}(100, 0.50)$). Beräkna $P(X \\le 45)$ med normalapproximation.',
    studentSolution: [
      {
        stepNumber: 1,
        text: 'Beräkna väntevärde och varians för binomialfördelningen:',
        math: '\\mu = np = 50, \\quad \\sigma = \\sqrt{np(1-p)} = \\sqrt{100 \\cdot 0.5 \\cdot 0.5} = 5.0',
      },
      {
        stepNumber: 2,
        text: 'Kontrollera tumregel: $np(1-p) = 25 \\ge 10$, normalapproximation är tillåten.',
        math: 'X \\approx N(50, 5)',
      },
      {
        stepNumber: 3,
        text: 'Standardisera direkt $x = 45$:',
        math: 'P(X \\le 45) \\approx \\Phi\\left(\\frac{45 - 50}{5}\\right) = \\Phi(-1.0) = 1 - \\Phi(1.0) = 1 - 0.8413 = 0.1587',
      },
    ],
    erroneousStep: 3,
    explanation:
      'I steg 3 standardiserades 45 direkt utan halvkorrektion (kontinuitetskorrektion). När en diskret heltalsvariabel approximeras med en kontinuerlig normalfördelning representeras heltalet 45 av intervallet $[44.5, 45.5]$. Därför ska $P(X \\le 45)$ approximeras med $P(Y \\le 45.5)$!',
    correctSolution: [
      {
        text: 'Tillämpa halvkorrektion: heltalet 45 inkluderas genom att ta övre gränsen 45.5:',
        math: 'P(X \\le 45) \\approx P(Y \\le 45.5)',
      },
      {
        text: 'Standardisera med 45.5:',
        math: 'z = \\frac{45.5 - 50}{5} = \\frac{-4.5}{5} = -0.90',
      },
      {
        text: 'Slå upp i tabell med symmetri:',
        math: 'P(Y \\le 45.5) = \\Phi(-0.90) = 1 - \\Phi(0.90) = 1 - 0.8159 = 0.1841',
      },
    ],
    correctAnswer: '0.1841',
    examAdvice:
      'På tentan ger utelämnad halvkorrektion vid approximation av diskreta variabler poängavdrag. Rita en liten skiss av stapeln för att se om du ska lägga till eller dra ifrån 0.5!',
  },

  {
    id: 'err6',
    title: 'Felaktig slutsats: Att "bevisa att nollhypotesen är sann"',
    topic: 'Hypotesprövning',
    problemStatement:
      'Ett $t$-test av $H_0: \\mu = 50$ mot $H_1: \\mu \\neq 50$ på nivån $\\alpha = 0.05$ gav teststatistikan $t = 1.10$. Kritiskt värde var $t_{0.025}(19) = 2.093$. Vilken slutsats ska dras?',
    studentSolution: [
      {
        stepNumber: 1,
        text: 'Jämför teststorheten med det kritiska värdet: $|t| = 1.10 < 2.093$.',
        math: '|1.10| < 2.093',
      },
      {
        stepNumber: 2,
        text: 'Eftersom värdet inte hamnar i förkastelseområdet förkastas inte $H_0$.',
        math: 'H_0 \\text{ förkastas ej}',
      },
      {
        stepNumber: 3,
        text: 'Slutsats: Vi har bevisat att nollhypotesen stämmer, dvs $\\mu$ är exakt lika med 50.',
      },
    ],
    erroneousStep: 3,
    explanation:
      'I steg 3 drar studenten slutsatsen att nollhypotesen är "bevisad sann". Inom hypotesprövning kan en nollhypotes ALDRIG bevisas sann! Att inte förkasta $H_0$ betyder endast att vi saknar tillräckliga bevis i stickprovet för att motbevisa den. Det sanna medelvärdet kan exempelvis vara 50.4, vilket stickprovet var för litet för att upptäcka.',
    correctSolution: [
      {
        text: 'Korrekt statistisk formulering är:',
        math: 'H_0 \\text{ kan inte förkastas på signifikansnivån 5\\%}',
      },
      {
        text: 'Slutsats i ord:',
        math: '\\text{Data ger inte tillräcklig evidens för att medelvärdet skiljer sig från 50.}',
      },
    ],
    correctAnswer: 'H0 kan inte förkastas (icke-signifikant resultat). Data är förenligt med H0.',
    examAdvice:
      'Skriv aldrig "H0 är sann" på tentan! Skriv alltid: "H0 kan inte förkastas på signifikansnivån ... Data ger inte tillräckligt stöd för H1."',
  },
];
