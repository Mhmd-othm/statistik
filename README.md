# Matematisk Statistik (MS1418 / MS1419) — Interaktiv Studieportal

Denna applikation är en heltäckande studie- och tentamensportal skapad för studenter som läser **Matematisk statistik (MS1419, 6 hp)** eller **Matematisk statistik med programvara (MS1418, 6 hp)** vid Blekinge Tekniska Högskola (BTH), baserad på kursboken *Matematisk Statistik* av Kerstin Vännman & Adam Olsson (3:e upplagan).

## 🚀 Hur du startar applikationen

Dubbelklicka på filen:
`start.bat`

eller kör följande kommando i terminalen:
```bash
npm run dev -- --open
```

Portalen öppnas automatiskt i din standardwebbläsare på `http://localhost:5173/`.

---

## 🎯 Kursinnehåll & Moduler till Tentamen

Portalen är uppdelad i 8 fullständiga moduler med teorigenomgång, interaktiva laboratorier och lösta tentauppgifter:

1. **Modul 1: Sannolikhetsteori & Kombinatorik** (Vännman kap. 1 & 2)
   - Utfallsrum, händelser, oberoende, betingad sannolikhet, lagen om total sannolikhet, Bayes sats.
   - *Interaktiv laboration:* Bayes sats & diagnostiska test (10 000 personers visualisering).

2. **Modul 2: Diskreta slumpvariabler & Fördelningar** (Vännman kap. 3)
   - Väntevärde $E[X]$, varians $V(X)$, Binomial-, Poisson- och Hypergeometrisk fördelning, tabellavläsning och approximationer.
   - *Interaktiv laboration:* Stolpdiagram och parameterval med Poisson-approximation overlay.

3. **Modul 3: Kontinuerliga slumpvariabler & Fördelningar** (Vännman kap. 4)
   - Täthetsfunktion $f(x)$, fördelningsfunktion $F(x)$, Exponential- och Normalfördelning $N(\mu, \sigma)$.
   - *Interaktiv laboration:* Klockkurva med area-skuggning för vänstersvans, högersvans, intervall och centrerat $1-\alpha$.

4. **Modul 4: Linjärkombinationer, Kvantiler & CGS** (Vännman kap. 5 & 6)
   - Räkneregler för $E[aX+bY]$ och $V(aX+bY)$, Centrala gränsvärdessatsen (CGS) och halvkorrektion ($\pm 0.5$).
   - *Interaktiv laboration:* CGS Monte Carlo-simulator som visar hur medelvärdet av skeva fördelningar konvergerar mot en normalfördelning.

5. **Modul 5: Punktskattningar & Maximum Likelihood** (Vännman kap. 7)
   - Väntevärdesriktighet $E[\hat{\theta}] = \theta$, effektivitet, Maximum Likelihood-metoden (5 steg).
   - *Interaktiv laboration:* Log-likelihoodkurva $l(\theta)$ som visar optimum där $l'(\hat{\theta}) = 0$.

6. **Modul 6: Intervallskattning (Konfidensintervall)** (Vännman kap. 8)
   - Konfidensintervall för $\mu$ ($\sigma$ känd vs okänd $t$-intervall), parade differenser $d_i$, två oberoende stickprov med poolad varians $s_p^2$, varians $\sigma^2$ ($\chi^2$), och andel $p$.
   - *Interaktiv laboration:* Monte Carlo-simulator med 50/100 horisontella intervall som visar hur många som fångar det sanna $\mu$.

7. **Modul 7: Hypotesprövning & Signifikanstest** (Vännman kap. 9)
   - $H_0$ mot $H_1$, testvariabler $z$ och $t$, kritiskt område, p-värde, typ I-fel ($\alpha$), typ II-fel ($\beta$) och styrka.
   - *Interaktiv laboration:* Förkastelseområden, testvariabelns läge och direkt beslut.

8. **Modul 8: Linjär regression & Flerdimensionella modeller** (Vännman kap. 10 & 11)
   - Minsta kvadrat-metoden, regressionslinje $\hat{y} = b_0 + b_1 x$, korrelation $r$, samt simultana/marginella fördelningar och kovarians $Cov(X, Y)$ för MS1419.
   - *Interaktiv laboration:* Punktdiagram där du kan klicka för att lägga till punkter och se regressionslinjen anpassa sig i realtid.

---

## ⚡ Unika funktioner i applikationen

- **Övningsgenerator:** Slumpmässigt genererade parametriserade tentauppgifter med självrättande tolerans och utförliga steg-för-steg-lösningar.
- **Hitta felet! (Spot the Error):** Autentiska studentlösningar med klassiska tentamisstag (t.ex. glömd $\sqrt{n}$, glömd halvkorrektion, felaktig varians för differens $V(X-Y)$, felaktiga frihetsgrader, förväxling av $z$ och $t$).
- **Formeldrill:** Flashcard-träning för aktiv framkallning av formler och tentaregler inför tentan.
- **Officiell formelsamling & Interaktiva tabeller:** Fullständig formelkatalog med inbyggd sökfunktion, samt interaktiva tabeller för Standardnormalfördelningen ($Z$), Student's $t$-fördelning och $\chi^2$-fördelningen med direkt snabbslagning.
- **Kursfilter:** Växla enkelt mellan **Alla**, **MS1418** och **MS1419** för att belysa exakt vad som krävs för din specifika kurskod.
- **Mörkt & Ljust tema:** Fullt stöd för både mörkt och ljust läge.
- **Lokal sparad framgång:** Dina avklarade moduler och övningsresultat sparas automatiskt i webbläsaren.

---

## 🧪 Tester & Verifiering

Alla matematiska beräkningar och fördelningsfunktioner är strikt verifierade med enhetstester:
```bash
npm test
```
Alla 12 testsviter körs och passerar med högsta precision mot BTH:s officiella tabellverk.
