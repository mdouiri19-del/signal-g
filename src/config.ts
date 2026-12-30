// Every setting of the app lives in this file.
// Change a value here and it changes everywhere. Nothing below is repeated in the rest of the code.
// Words in {curly braces} are filled in by the app. Keep them as they are.

export const config = {
  productName: 'Signal G', // Product name, shown in the header and in the browser tab.
  tagline: 'See which signals book meetings.', // Subtitle shown next to the product name.

  author: '', // Your name, shown in the footer of the home page. Leave empty to show nothing.
  repoUrl: 'https://github.com/mdouiri19-del/signal-g', // Link to the code (your GitHub repository), shown in the footer. Leave empty to show nothing.

  accentColor: '#D9381E', // The single accent colour: the average line and the main button.
  fontFamily: 'Schibsted Grotesk', // Typeface. To change it, also change the two font imports in src/main.tsx.

  minAccounts: 20, // Below this number of accounts, a signal gets the "need more data" verdict.
  confidenceLevel: 0.95, // Confidence level of the Wilson interval. 0.95 means 95%.

  verdicts: {
    needMoreData: 'Need more data', // Verdict when the signal has too few accounts.
    scale: 'Scale', // Verdict when the whole range sits above the average.
    stop: 'Stop', // Verdict when the whole range sits below the average.
    keepTesting: 'Keep testing', // Verdict when the range still includes the average.
  },

  explanations: {
    needMoreData: '{meetings} of {accounts} booked a meeting. Under {min} accounts, the range is too wide to judge.', // Sentence shown with "need more data".
    scale: '{meetings} of {accounts} booked a meeting. Even the low end of the range, {low}, is above the {average} average.', // Sentence shown with "scale".
    stop: '{meetings} of {accounts} booked a meeting. Even the high end of the range, {high}, is below the {average} average.', // Sentence shown with "stop".
    keepTesting: '{meetings} of {accounts} booked a meeting. The range, {low} to {high}, still includes the {average} average.', // Sentence shown with "keep testing".
  },

  fields: {
    account: { name: 'account', help: 'Company name. One row per company.' }, // Our column 1.
    signal: { name: 'signal', help: 'Why you contacted them.' }, // Our column 2.
    contacted_at: { name: 'contacted_at', help: 'Date of first contact. Optional.' }, // Our column 3.
    replied: { name: 'replied', help: 'Did they reply?' }, // Our column 4.
    meeting: { name: 'meeting', help: 'Did they book a meeting?' }, // Our column 5.
    won: { name: 'won', help: 'Did they become a customer?' }, // Our column 6.
  },

  home: {
    title: 'Find the buying signals that book meetings, and the ones you cannot judge yet.', // Title of the home page.
    lead: 'Import your outreach results as a CSV, one row per account. Each signal gets its meeting rate, a {confidence}% range and a verdict.', // Line under that title.
    openTool: 'Import a CSV', // Second button of the home page, and the link in the header.
    demoTitle: 'The Results screen, on the demo file', // Title above the chart on the home page.
    demoNote: '{accounts} accounts, {meetings} meetings.', // Small line next to that title.
    rulesTitle: 'How a verdict is decided', // Title of the list of rules.
    rulesNote: 'Checked in this order. The range is a {confidence}% Wilson interval on the meeting rate.', // Line under the list of rules.
    rules: {
      needMoreData: 'The signal has fewer than {min} accounts.', // Rule 1.
      scale: 'Its whole range is above the average of the file.', // Rule 2.
      stop: 'Its whole range is below the average of the file.', // Rule 3.
      keepTesting: 'Its range still includes the average.', // Rule 4.
    },
    stepsTitle: 'Three screens', // Title of the list of steps.
    steps: [
      'Drop a CSV. Commas or semicolons, 1/0, true/false or yes/no.', // Step 1.
      'Check the proposed columns. Rows that contradict themselves are listed, never fixed in silence.', // Step 2.
      'Read the ranking. View SQL shows the query that produced it.', // Step 3.
    ],
    limitsTitle: 'What it will not tell you', // Title of the limits.
    limits: [
      'Why a signal works. A verdict shows an association in your file, not a cause.', // Limit 1.
      'Anything about your prospects to anyone else. The file is read in your browser and never uploaded.', // Limit 2.
    ],
    footer: 'No account. No upload. No tracking.', // Footer line of the home page.
    sourceLink: 'Source code', // Text of the link to the code in the footer.
  },

  texts: {
    stepImport: 'Import', // Name of screen 1.
    stepMatch: 'Match columns', // Name of screen 2.
    stepResults: 'Results', // Name of screen 3.

    importTitle: 'Import your outreach results', // Title of the import screen.
    importLead: 'One row per account you contacted. You get your buying signals ranked by meeting rate, and a verdict for each.', // Line under the import title.
    dropPrompt: 'Drop your CSV here', // Text inside the drop area.
    dropActive: 'Release to import', // Text inside the drop area while a file hovers over it.
    chooseFile: 'Choose a CSV', // Main button of the import screen.
    tryDemo: 'Try demo data', // Second button of the import screen.
    privacyNote: 'Your data stays in this browser. Nothing is uploaded.', // Privacy line.
    formatTitle: 'What the file needs', // Title above the list of columns.
    formatNote: 'Commas or semicolons. 1/0, true/false or yes/no. Your column names can differ: you match them on the next screen.', // Line under the list of columns.
    reading: 'Reading file…', // Shown while a file is being read.

    matchTitle: 'Match your columns to ours', // Title of screen 2.
    matchLead: 'Proposed from your headers and values. Change anything that looks wrong.', // Line under that title.
    matchOurs: 'Signal G column', // Heading of the first column of the matching table.
    matchYours: 'Your column', // Heading of the second column of the matching table.
    matchSample: 'First values in your file', // Heading of the third column of the matching table.
    matchMissing: 'Match {names} to continue.', // Shown while a required column has no match.
    matchNeedsDate: 'Answer the date question to continue.', // Shown while the date question is open.
    rowsCounted: '{counted} of {total} rows will be counted.', // Summary next to the main button of screen 2.
    notInFile: 'Not in my file', // Choice in the list for an optional column.
    chooseColumn: 'Choose a column', // Empty choice in the list for a required column.
    checkTitle: 'Data check', // Title above the list of problems found in the file.
    checkClean: 'No problem found. Every row will be counted.', // Shown when the file is clean.
    checkRows: 'Rows', // Heading above the number of rows of each problem.
    checkMissingKey: 'No account or no signal. Excluded.', // Problem: a row without a name or a signal.
    checkInvalid: 'A value that is not 1/0, true/false or yes/no, such as "{value}". Excluded.', // Problem: an unknown value.
    checkEmpty: 'An empty cell in replied, meeting or won. Excluded unless you tick the box.', // Problem: an empty cell.
    checkEmptyAccepted: 'An empty cell in replied, meeting or won. Counted as 0, as you asked.', // Same problem once the box is ticked.
    checkInconsistent: 'Won without a meeting, or a meeting without a reply. Excluded.', // Problem: a row that contradicts itself.
    checkBadDate: 'A date that cannot be read. Row kept, date left out.', // Problem: an unreadable date.
    checkDuplicates: 'An account name used on several rows, such as {value}. Every row is kept.', // Problem: a repeated account.
    emptyAsZero: 'Count empty cells as 0', // Checkbox the user ticks to accept empty cells as "no".
    dateQuestion: 'Dates like {example} can be read two ways. Which one is it?', // Question when a date is ambiguous.
    dateDayFirst: 'Day first ({example})', // First answer to the date question.
    dateMonthFirst: 'Month first ({example})', // Second answer to the date question.
    seeResults: 'See results', // Main button of screen 2.
    back: 'Import another file', // Link back to screen 1.

    resultsTitle: 'Signals ranked by meeting rate', // Title of screen 3.
    demoNotice: 'Demo data is fictional.', // Shown whenever the demo data is on screen.
    averageLabel: 'Average', // Label of the vertical average line.
    colSignal: 'Signal', // Column heading.
    colAccounts: 'Accounts', // Column heading.
    colReplied: 'Replied', // Column heading.
    colMeetings: 'Meetings', // Column heading.
    colWon: 'Won', // Column heading.
    colRate: 'Meeting rate', // Column heading.
    colVerdict: 'Verdict', // Column heading.
    figAccounts: 'Accounts contacted', // Key figure 1.
    figReplied: 'Replied', // Key figure 2.
    figMeetings: 'Booked a meeting', // Key figure 3.
    figWon: 'Won', // Key figure 4.
    figShare: '{rate} of accounts', // Line under key figures 2 and 4.
    figAverage: '{rate} of accounts, the average', // Line under key figure 3.
    figPeriod: '{from} to {to}', // Line under key figure 1 when the file has dates.
    figSignals: '{count} in this file', // Line under key figure 1 when the file has no dates.
    resultsRows: '{total} rows in {file}. {counted} counted, {excluded} excluded by the data check.', // Line under the chart.
    review: 'Review the data check', // Link from the results back to screen 2.
    viewSql: 'View SQL', // Button that shows the queries.
    hideSql: 'Hide SQL', // Same button once the queries are shown.
    sqlNote: 'These two queries ran in your browser on the rows that passed the data check.', // Line above the queries.
    methodNote: 'The dot is the meeting rate of a signal. The bar is its range: a {confidence}% Wilson interval, wider when there are fewer accounts. A verdict compares that range with the average of this file. It shows an association, not proof that the signal produced the meetings.', // Method note under the chart.

    loadingEngine: 'Loading the SQL engine…', // Shown while sql.js starts.
    errEngine: 'The SQL engine did not load. Reload the page to try again.', // Error if sql.js fails.
    errNotCsv: 'This file is not a CSV. Export your sheet as .csv and try again.', // Error for images, PDFs, Excel files.
    errEmpty: 'This file is empty.', // Error for a file with no content.
    errNoRows: 'This file has a header row but no data under it.', // Error for a file with headers only.
    errTooFewColumns: 'Only {found} found. The file needs at least {needed}: {names}. Check that it uses commas or semicolons.', // Error when columns are missing.
    errQuotes: 'Row {row} has a quote mark that never closes. Fix that row and try again.', // Error for a broken CSV.
    errNoUsableRows: 'No row passed the data check, so there is nothing to rank.', // Error when every row is excluded.
  },
} as const

export type VerdictKey = keyof typeof config.verdicts
export type FieldKey = keyof typeof config.fields
