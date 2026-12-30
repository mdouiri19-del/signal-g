# Signal G

See which signals book meetings.

A small browser tool for B2B outbound teams. Import the results of your prospecting, one row per account, and see which buying signals are associated with the most meetings, and which ones you cannot judge yet.

Portfolio project for a GTM engineer role.

## The problem

Outbound teams contact accounts for a reason: a funding round, a new hire, a regulation. After a quarter, someone asks which reasons are worth more budget. The usual answer is a pivot table sorted by meeting rate, and it misleads: a signal with 4 meetings out of 12 accounts sits at the top next to one with 18 out of 52, and nobody can say whether either is really better than average.

Signal G answers that one question. For each signal it shows the meeting rate, a 95% range around it, and a verdict:

| Verdict | Rule, checked in this order |
| --- | --- |
| Need more data | Fewer than 20 accounts |
| Scale | The low end of the range is above the overall meeting rate |
| Stop | The high end of the range is below the overall meeting rate |
| Keep testing | The range still includes the overall rate |

The range is a Wilson interval. A verdict describes an association in your file. It does not prove that a signal produced the meetings.

## Run it

```bash
npm install
npm run dev
```

Open the address shown in the terminal, then click "Try demo data". The home page shows the demo chart; the tool itself lives at the same address followed by `#/app`.

```bash
npm test        # 25 tests
npm run build   # type check + production build in dist/
```

Two files in `samples/` let you try the import: `dental-software.csv` (another industry, other column names, semicolons, yes/no, two flawed rows) and `invalid.csv` (not a table, shows the error message).

## The file it expects

One row per account.

| Column | Meaning |
| --- | --- |
| account | Company name |
| signal | Why you contacted them. Names come from your file. |
| contacted_at | Date of first contact. Optional. |
| replied | 1/0, true/false or yes/no |
| meeting | Same |
| won | Same |

Commas or semicolons. Your column names can differ: the Match columns screen proposes a match and you can change it.

## Choices

- **Everything runs in the browser.** No backend, no account, no API key. The file is never uploaded, and the font is bundled so the page makes no third-party request.
- **The numbers come from real SQL.** Clean rows are loaded into SQLite compiled to WebAssembly (sql.js). Two queries produce everything on the Results screen, including the Wilson interval and the verdict. "View SQL" shows them exactly as they ran.
- **Nothing is silently fixed.** A row that contradicts itself (won without a meeting), an unknown value, an empty cell: each is excluded, counted and listed with its row number. Empty cells only become 0 if the user ticks a box. An ambiguous date format triggers a question.
- **One chart carries the page.** One line per signal: a dot for the rate, a bar for the range, one vertical line for the average. A verdict can be read off the chart: bar entirely right of the line, entirely left, or across it.
- **One settings file.** `src/config.ts` holds the product name, texts, accent colour, font, the 20-account threshold, the confidence level and the verdict names.
- **Small stack.** Vite, React, TypeScript, plain CSS with variables, Papa Parse, sql.js. No component library.

More detail on each small decision is in [DECISIONS.md](DECISIONS.md).

## Publish

The build is a static folder (`dist/`): no server, no environment variable. On Vercel, import the GitHub repository and keep the defaults (framework: Vite, build: `npm run build`, output: `dist`). Before publishing, fill in `author` and `repoUrl` in `src/config.ts` to sign the footer.

## Limits

- **Association, not cause.** Accounts were not assigned to signals at random. A signal can look good because of who was targeted with it, when, or by which rep.
- **Six verdicts at once.** Each range is 95% on its own. With many signals, one can land outside the average by chance. No correction for multiple comparisons is applied.
- **The average includes the signal itself.** Each signal is compared with the rate of the whole file, which it contributes to. This makes verdicts slightly conservative for large signals.
- **One row per account is assumed.** Repeated account names are reported but still counted.
- **Only the meeting rate gets a verdict.** Replies and wins are shown as counts.
- **No time dimension.** Dates only show the period covered.
- **Nothing is saved.** Reloading the page clears the data.
- **Comma or semicolon CSV only.** No Excel files, no tabs.

## Next

- Compare each signal with the rest of the file rather than with the overall rate.
- A second view by win rate, with the same chart.
- Filter by contact period, to see whether a signal is wearing out.
- Export the results table as CSV.
- Show how many more accounts a "Need more data" or "Keep testing" signal needs before a verdict is likely.

## Project layout

```
src/config.ts              every setting and every text
src/lib/csv.ts             file text -> table
src/lib/mapping.ts         proposes which column is which
src/lib/dates.ts           date formats, asks when ambiguous
src/lib/clean.ts           checks every row, keeps or reports it
src/lib/analysis.ts        the two SQL queries
src/lib/demo.ts            the 282 fictional accounts
src/components/            the home page, the three screens and the chart
src/lib/signal-g.test.ts   the tests
samples/                   two files to try the import
```

Demo data is fictional.
