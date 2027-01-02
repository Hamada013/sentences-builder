# جملة · Sentences

An app for children who are learning to say sentences, from two words to a short story. Arabic (spoken Syrian) for Arabic speakers, and English of its own for English rehabilitation, each with its own lessons, recordings and progress. Plain HTML, CSS and JavaScript, works offline, published with GitHub Pages: <https://hamada013.github.io/sentences-builder/>.

## A day

36 stops, 18 in each language, in three levels chosen by the therapist (never by age). A stop has three days and one short-term goal. A day:

1. meet 4 to 6 sentences, each with its picture and recording;
2. change one word and watch the picture change (in the stories: put three pictures in order);
3. find the picture of the sentence that is heard. A missed one comes once more, without a score;
4. build the sentence from cards; every place has its question and its colour (who orange, verb yellow, what green, where and when blue);
5. say it. The adult taps the words that were heard, then the app says the whole sentence.

The practised sentences become pages of the child's book. A stop gets its star when its three days reached 80%.

## Three ways in

The link that opened the device decides (`assets/suite-child.js`), there is no lock to show:

- **the owner**: level, first stop, plan, progress, report with PDF, tests, the sentence board, messages with the parents;
- **a specialist** (specialists' portal): the same for their own children, without messages;
- **the family** (their private link): practice, the book, messages to the owner. No goals, percentages, tests or level names.

## Files

| File | What it does |
| --- | --- |
| `assets/lessons.js` | The 36 stops: sentences, cards, pictures, recordings, days. Written by the preview's `install.cjs`, not by hand |
| `assets/jumla.js`, `jumla.css` | Home, road, the day, the book, the tests |
| `assets/store.js` | What is saved (`sentences-builder-v1`), the clinic, messages. Its first lines describe the shape |
| `assets/clinic.js`, `clinic.css` | Therapist's pages, graphs, report and PDF, messages |
| `assets/intervention-goals.js` | Goals, ready plans, automatic percentages. The boards load it alone. Goals from before 2027 stay readable |
| `board.html` and `assets/app.js`, `session.js`, `activities.js`, … | The sentence board from before 2027: free building, its sessions and its report. For the therapist only |
| `assets/accounts.js`, `speech-sync.js`, `speech-entry.js`, `suite-*.js`, `update-note.js` | Shared with the other apps, identical copies (`accounts.js` differs in `KEY`) |
| `sw.js`, `release.js`, `scripts/build-pwa.cjs` | The offline copy. The board's pictures and sounds are fetched only where the board was opened |

Before and after test: every stop has sentences that are never practised (`test: true`), understood and said without any sign of right or wrong.

## Sources

ASHA Practice Portal, Spoken Language Disorders and Late Language Emergence; Cleave et al. 2015 on recasts. The links are in `assets/intervention-goals.js`. 80% is the therapist's own criterion, not a published norm.

## Before publishing

```sh
node scripts/build-pwa.cjs        # after any change
npm test                          # lessons, goals, the board's own models
npm run test:browser              # pages, board, offline copy, needs Playwright
npm run test:practice             # plays every stop to its end
```

© 2026–2027 Ahmad Ghanem. All rights reserved.
