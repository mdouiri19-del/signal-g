# Decisions

Choices made where the brief left a detail open. Each one is the simplest option that respects the brief.

## Data

- **Rows that fail the data check are excluded and reported, never repaired.** This covers inconsistent rows (won without a meeting, meeting without a reply), rows with no account or no signal, and rows with a value that is not 1/0, true/false or yes/no. The Match columns screen lists them with their row numbers.
- **Empty cells in replied, meeting or won: the row is excluded by default.** A checkbox, "Count empty cells as 0", lets the user accept them. Nothing becomes 0 before that.
- **Ambiguous dates.** `2026-03-04` is always read as is. For dates like `03/04/2026` the app looks at the whole column: if one value has a first part above 12 it is day first, if one has a second part above 12 it is month first. If no value settles it, or the file contradicts itself, the app asks and blocks the Results screen until the user answers.
- **Unreadable dates do not exclude the row**, because `contacted_at` is optional. The row is kept without its date and reported.
- **Repeated account names are reported but kept.** The app cannot know which row is the right one.
- **Dates are only used to show the contact period** in the key figures. No date filter was requested.
- **Delimiters: comma or semicolon only**, as specified. Tabs are not detected.
- **Column matching** first compares header names with a short list of common words, then, for `account` and `signal` only, looks at the values (account names are almost all different, signal names repeat). A required column with no confident match is left empty for the user to choose.

## Results

- **"Account count always visible"** is read as: no rate is shown without its number of accounts. Each signal shows accounts, replies, meetings and wins, and its sentence starts with "18 of 52 accounts".
- **Signals are ranked by meeting rate, highest first**, whatever the verdict. A signal with under 20 accounts can therefore rank high; its range is drawn dotted with a hollow dot so it does not read as a strong result.
- **The Wilson interval is computed in SQL**, not in JavaScript, so that "View SQL" shows the whole calculation. A second TypeScript version exists only so the tests can compare the two.
- **Bounds at 0 and 1 are exact in SQL** (`CASE WHEN meetings = 0 THEN 0.0`), to avoid values like 0.000000001 from rounding.
- **z comes from the confidence level in `config.ts`** (0.95 gives 1.959964) and is written as a number in the query.
- **"Try demo data" opens Results directly.** The demo is generated as CSV text and goes through the same parsing, matching and checks as a real file; Match columns stays reachable from the header.
- **Demo rows are shuffled with a fixed seed**, so the file is identical on every load. Company names are invented from made-up word parts.

## Design and code

- **The font is installed from npm (`@fontsource/schibsted-grotesk`)**, weights 400 and 600, and served with the app. No request to Google Fonts, so the "data stays in the browser" claim also holds for the network tab.
- **The SQL block uses the system monospace font.** It is code, and its alignment needs fixed-width characters. Everything else is Schibsted Grotesk.
- **Tabular figures are applied only where numbers are stacked in columns.** Applied to the whole page, they widened every full stop and comma in sentences.
- **Verdicts are plain text.** "Scale" and "Stop" are semi-bold, the two undecided verdicts are regular grey. No colour, no pill.
- **Errors use the near-black ink and a thick left rule**, not red, because the vermillion accent is reserved for the average and the main action.
- **`config.ts` holds every setting and every visible sentence.** The product name reaches `index.html` through a small plugin in `vite.config.ts`; the colour and font reach the CSS as variables set in `main.tsx`. One exception: the two font imports in `main.tsx` name the font package, because an import path cannot come from a variable.
- **No router.** Three screens, one `step` value in `App.tsx`.
- **Three "template" points corrected after looking at screenshots:** (1) four equal key-figure boxes became one ledger line with unequal columns; (2) the chart header lost its floating legend, now part of the note under the chart; (3) uneven punctuation spacing caused by page-wide tabular figures.

## Home page (added on request, after the first version)

- **The app now opens on a home page**, at the user's request. This replaces the first brief ("opens directly on the tool"). The tool is one click away and has its own address, ending in `#/app`.
- **The page shows the real chart, not a picture of it.** The demo file is parsed, checked and queried in SQL when the page loads, so the home page cannot drift from the product.
- **Short page**: title, two buttons, an animated preview, a band of logos, footer. The verdict rules and the limits stay in the tool and in the README.
- **The preview is the real product, not a video.** A framed area shows the three actual screens filled with the demo file and walks through them once (Import, Match columns, Results), then stops. Tabs let the visitor jump, Replay starts again. It is hidden from the keyboard and screen readers (`inert`), since it is an illustration.
- **Motion, added at the user's request.** The chart draws itself once: the average line comes down, each bar grows out of its dot, the rates count up. Everything is switched off when the visitor's system asks for reduced motion. No scroll-triggered animation, as the first brief requires.
- **Real logos, only for what is true.** A band shows the official marks of the tools the app is built with (React, TypeScript, Vite, SQLite), of its host (Render) and of GitHub, taken from the `simple-icons` package and drawn in the ink colour. No customer or partner logos: the product has none, and showing some would be a false claim. This relaxes the first brief's ban on icons, at the user's request.
- **No component library added.** The first brief excludes one, and the page has two buttons and a list.
- **Address with `#`** rather than a router: no dependency, and it works on any static host with no rewrite rule.
- **Tab icon and sharing tags are generated from `config.ts`** by the plugin in `vite.config.ts`. The sharing image (`public/share.jpg`) is a real screenshot of the Results screen on the demo file.
- **`author` and `repoUrl` in `config.ts` are empty.** Fill them in and they appear in the footer.

## Polish pass with unslop

At the user's request, the interface was reviewed with [unslop](https://github.com/heydamir/unslop), a design-review skill by Damir Sokolovsky (@heydamir), licensed CC BY 4.0. Only its method was used; none of its files are in this repository.

**Audit result: light.** No gradients, glows, emoji, pills, uppercase labels, hype words or looping motion. Per the skill, that means polish only: keep the palette, type and layout.

**Direction**
- Product: ranks a B2B team's buying signals by meeting rate and says which have enough data to act on.
- Character: exact, dense, plain-spoken.
- World: a printed results sheet. Paper, ink, ruled lines, one red editor's mark.
- Moment: the chart of dots and ranges.
- Signature: the vermillion average line, also used as the tab icon.

**Fixed**
- Spacing: 35 margins, paddings and gaps moved onto a 4px grid (10px, 14px, 15px, 18px and similar are gone).
- Copy: no full stop at the end of the home title, the three steps and one column description.
- Type: negative letter spacing removed from the product name (small text).
- Motion: buttons and links now change colour over 140ms on one easing curve, with a slight press. Switched off for people who ask for reduced motion.
- Home hero: larger title (44px, 32px on phones), 18px subhead, 44px buttons, more space above the title.

**Kept on purpose, although the skill suggests otherwise**
- Near-square corners (2px), not 8 to 10px. The first brief asks for them and they belong to the printed-sheet world.
- Pure white and neutral grey, no warm tint. The first brief asks for a white background.
- Weights 400 and 600, not 400 and 500. The first brief sets two weights.
- The full stop in the subtitle and in "Demo data is fictional." Both sentences are quoted from the first brief.
- No generated hero image. The hero shows the real chart, which is what the skill recommends first.

## Review with impeccable

At the user's request, the interface was checked against [impeccable](https://github.com/pbakaus/impeccable), a design skill by Paul Bakaus, licensed Apache 2.0. Its written rules (the "craft floor", `audit` and `polish` guides) were applied by hand. Its scripts were not run and none of its files are in this repository.

**Fixed**
- Touch targets: step tabs, header link, buttons, "Replay", "Review the data check" and the GitHub link are now at least 44px tall (they were 19 to 41px).
- The preview no longer cuts a screen in the middle of a row: the frame grows to show each screen whole.
- Titles break into balanced lines; paragraphs avoid a last line of one word.
- Selected text, the typing cursor and scrollbars use the page's ink instead of the browser's blue.
- The error message has a full border instead of a bar down one side.

**Checked, nothing to change**
- Contrast (grey text on white is 5.9:1), line length, letter spacing, one motion moment (the chart drawing itself), reduced-motion fallback, no horizontal scroll at 390px.

**Kept on purpose, although the rules warn against them**
- The row of key figures (big number, small label). The first brief asks for key figures.
- The numbers 1, 2, 3 in the step tabs. They are a real sequence.
- Monospace for the SQL only: it is code.
