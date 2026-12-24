/* The six projects and the capstone. Titles, data, hours and branches live in js/outline.js; the briefs, steps and marking tables are here. */
(function () {
  const P = COURSE.projects;
  const step = (n, text, tasks, hand, hint) => ({ n, text, tasks, hand, hint });

P['1'] = { file: 'p1-calgary-311.ipynb',
  brief: `Half a million times a year, someone in Calgary asks the city for something: a pothole filled, a cart replaced, a noisy neighbour dealt with. You work for the person who plans next year’s crews. They’ll give you a page and ten minutes.

If you’ve done Google’s capstone, you know these six steps. What’s new is the tools: a live API instead of a download, SQL over half a million rows, and a dashboard anyone can open.`,
  links: [
    ['311 service requests', 'https://data.calgary.ca/d/iahh-g8bj', 'Live. 494,183 requests from December 2025 to November 2026.'],
    ['Residents by community', 'https://data.calgary.ca/d/jtpc-xgsh', 'The last full count is from 2019.'],
    ['Communities and sectors', 'https://data.calgary.ca/d/jd78-wxjp', ''],
  ],
  phases: [
    step('Ask', 'Pick one question and name the person who’ll act on it. “Which services are getting slower?” is a question. “What trends are there?” isn’t.', [
      'Write who it’s for and what they’ll decide',
      'Say what “slow” means, in days, and why that number',
      'Write down what you expect to find. You’ll want it later',
    ], 'a one-paragraph brief', `Three that work:

- Which services got slower during the year, and is it only because more people asked?
- For the same service, do some parts of the city wait longer?
- How much of the year’s work could you have predicted from the calendar alone: snow, grass, tax season?`),
    step('Prepare', 'Run the starter. It fetches a year of requests, month by month, and compares the count with the city’s own.', [
      'Your count matches the city’s',
      'A half-page data note: what one row is, what’s missing, and who never calls 311',
      'Look at the `status` column and decide what to do with duplicates, about 1% of the rows',
      'Find one service where “closed” doesn’t mean the work is done',
    ], 'the raw files, untouched, and the data note', 'Count the days it takes to close long-grass complaints, day by day. Half of them close on day 31 exactly. That’s a calendar, not a crew.'),
    step('Process', 'One SQL script that goes from raw to clean, with a reason next to every decision.', [
      'Every filter has a comment that says why',
      'Five checks that pass, two of them your own',
      'Population joined by community name, not by code',
      'Delete the clean table and rebuild it in one go',
    ], 'a script anyone can run twice and get the same table', 'Four community codes in the population file belong to other communities. A join on the code gives you wrong numbers and no error.'),
    step('Analyze', 'Three findings. Each one has a number, a comparison and a doubt.', [
      'Compare like with like: the same service, or the same month',
      'Use the median and the slowest tenth, not the average',
      'For each finding, write the dullest explanation and test it',
      'Drop the finding you’d hate to defend',
    ], 'three sentences with numbers in them, and the queries behind them', 'A community that “waits longer” may only ask for slower things. Work out how long each request would usually take for its kind, then compare communities with that.'),
    step('Share', 'A dashboard with at most four things on it, and a one-page memo that starts with the answer.', [
      'Every chart’s title says what it shows',
      'Someone finds your main point in ten seconds without help',
      'The memo has the finding, the evidence, what to do, and what you’re not sure of',
      'The dashboard is online and linked from your README',
    ], 'a link and a page', 'The starter ends with a small [Streamlit](https://docs.streamlit.io/deploy/streamlit-community-cloud) app. Public ones are hosted for free. Give it a summary table, not half a million rows.'),
    step('Act', 'Recommend one thing, with a cost and a date to check it.', [
      'One recommendation, not five',
      'What you’d measure, and when you’d know',
      'Write it up with the [case-study template](#portfolio)',
    ], 'the last paragraph of the memo'),
  ],
  rubric: [
    ['Question', '“What’s in the data?”', 'Names who decides and what slow means', 'Also says what would change your mind'],
    ['Data', 'A file you edited by hand', 'One script from raw to clean, with checks', 'Finds something the city’s own columns get wrong, and deals with it'],
    ['Analysis', 'Totals and averages', 'Compares like with like and shows the slow tail', 'Rules out a dull explanation for each finding'],
    ['Story', 'Every chart you made', 'One page that gets a decision', 'A stranger explains it back correctly'],
  ],
  next: 'Load the year before as well and see which of your three findings show up twice. The ones that don’t were probably noise, and saying so is worth more than a fourth chart.' };

P['2'] = { file: 'p2-power-demand.ipynb',
  guess: { q: 'How much power does Alberta use on a cold day, a mild one and a hot one? Draw it before you look at any data. The dot is real.',
    curve: { xs: ['−30', '−25', '−20', '−15', '−10', '−5', '0', '5', '10', '15', '20', '25'], ys: [11194, 11139, 10944, 10782, 10435, 10299, 10064, 9648, 9199, 9304, 9793, 10539], lo: 6000, hi: 14000, step: 2000, nudge: 200, given: 7, unit: '', x: 'Average temperature that day, °C', y: 'Average power use, MW' },
    say: (g, off) => `You were about ${off.toLocaleString()} MW off on average. ` + (g[0] > 11900 ? 'You expected more from the cold: a day at −30° takes only a sixth more power than one at 5°. One reason: most homes here heat with gas. ' : g[0] < 10500 ? 'The cold takes more than you drew: a day at −30° needs a sixth more power than one at 5°. ' : 'You had the cold about right. ') + (g[11] - g[8] > 500 ? 'And you saw it coming that heat needs power too: a day that averages 25° takes as much as one at −10°. ' : 'The surprise is on the right: a day that averages 25° takes as much power as one at −10°. ') + 'So a straight line won’t do for your forecast.',
    from: 'Averages of 2,039 days, January 2020 to July 2025. Power from the Alberta Electric System Operator, temperature from Environment Canada, average of Calgary and Edmonton.' },
  brief: `It’s noon. A control room needs to know how many megawatts Alberta will use in each hour of tomorrow. Guess too low and they buy expensive power at the last minute. Guess too high and someone’s paid to wait.

The simple rule is “same as this hour last week”. Over the last twelve months in the data it’s off by 321 MW on average, about 3%. Beat it, and say how sure you are.`,
  links: [
    ['Hourly demand and price since 2020', 'https://www.aeso.ca/market/market-and-system-reporting/data-requests/', 'Alberta Electric System Operator. The starter fetches the file.'],
    ['Hourly weather', 'https://climate.weather.gc.ca/historical_data/search_historic_data_e.html', 'What really happened, from Environment Canada.'],
    ['Old weather forecasts', 'https://open-meteo.com/en/docs/previous-runs-api', 'What people thought would happen, the day before.'],
  ],
  phases: [
    step('Ask', 'Decide what you’d hand over at noon, and to whom.', [
      'Two lists: what’s known at noon, and what isn’t yet',
      'Say which is worse, too low or too high',
      'Choose the shape: 24 numbers, 24 ranges, or one warning',
    ], 'a one-paragraph brief and the two lists', 'Yesterday’s demand is only half known at noon. So “the same hour yesterday” isn’t available for most of tomorrow.'),
    step('Prepare', 'The starter fetches demand, the real weather, and the forecasts people had at the time. The third one is what makes this honest.', [
      'A data note: gaps, clock changes, odd days',
      'Plot two weeks in January and two in July',
      'Plot demand against temperature and name the shape',
    ], 'the data note and three plots', 'It’s a V. Cold and heat both push demand up, and the bottom is somewhere between 10 and 15 degrees. One straight line would say temperature doesn’t matter.'),
    step('Process', 'Build your columns from nothing newer than noon the day before.', [
      'The peeking check says “none”',
      'Alberta’s holidays are in',
      'Temperature is the forecast, never what happened',
      'A short note on each column: why should it help?',
    ], 'a table of columns that passes the check'),
    step('Analyze', 'Choose on the years before August 2024. Then score the last twelve months once.', [
      'A straight-line model first, then boosted trees',
      'Settings chosen by walking forward in time',
      'A range meant to hold 90% of the time. Count how often it does',
      'What the weather forecast is worth, in megawatts',
    ], 'one table: simple rule, line, trees, with and without weather', `Predict the *change* from last week, not the demand. Our quick version, boosted trees on a dozen columns, was off by 166 MW (1.6%). Without weather it was 217 MW, and with the true temperature, which is cheating, 159.

Its 90% range held only 69% of the time. The new year is never quite like the old ones. Widen the range using the most recent months you’re allowed to look at.`),
    step('Share', 'One page for someone who reads it at noon every day.', [
      'Tomorrow’s curve, with its range',
      'The usual miss, in megawatts and in percent',
      'Your worst week, drawn, with the reason',
      'Which days to distrust',
    ], 'the page', 'Ours was the week of New Year’s Day.'),
    step('Act', 'Say when to use it and when to phone someone.', [
      'A rule for when not to trust it',
      'How you’d notice it getting worse, and what you’d do',
      'Write it up with the [case-study template](#portfolio)',
    ], 'the recommendation'),
  ],
  rubric: [
    ['Question', '“Predict demand”', 'Says who uses it and which mistake costs more', 'The forecast itself is shaped by that cost'],
    ['Honesty', 'Uses something nobody had at noon', 'Passes the peeking check and is tested on a later year', 'Separates what the weather forecast adds from what the model adds'],
    ['Forecast', 'No better than last week', 'A third better, so a miss under 215 MW', 'Close to half, with a range that holds'],
    ['Story', 'One error number', 'Shows good days and bad ones', 'The reader knows when not to trust it'],
  ],
  next: 'The file has hourly prices too. Predicting those is a harder and different problem: a few evenings hold most of the money. It’s the project in the [finance and energy direction](#d-fin).' };

P['3'] = { file: 'p3-chance-quality.ipynb',
  brief: `A striker puts three over the bar and the coach says he was unlucky. Was he? Take every shot of a Premier League season and work out how often a chance like that goes in. Then see whether your answer still holds about seven years later, for other players, at two World Cups.

The companies that sell this number use the same idea. You’ll compare yours with one of theirs.`,
  links: [
    ['StatsBomb open data', 'https://github.com/statsbomb/open-data', 'Free for study. Name them as the source and show their logo when you publish.'],
    ['Soccermatics, lesson on expected goals', 'https://soccermatics.readthedocs.io/en/latest/lesson2/introducingExpectedGoals.html', 'If you want to see how others start.'],
  ],
  phases: [
    step('Ask', '“Who deserved to win?” can’t be answered. “How often does an average player score from there?” can.', [
      'Choose a reader: a coach, a scout or a fan',
      'Write what they’d do differently once they know',
      'Decide which shots don’t count, and why',
    ], 'a one-paragraph brief'),
    step('Prepare', 'The starter loads 9,908 shots from 380 matches, with the keeper’s position and the defenders in the way, plus the two World Cups.', [
      'A data note: who’s in this sample, and who isn’t',
      'Which columns did a person judge by eye?',
      'Find one shot that looks wrong and look it up',
    ], 'the data note', 'It’s one men’s league, ten years ago. A header at the World Cup is still a header, but keepers, balls and habits change.'),
    step('Process', 'Turn a place on the pitch into numbers that matter.', [
      'From the penalty spot you get 11.0 metres and 36.9 degrees of goal',
      'No column that’s only known after the shot',
      'Split by date, so whole matches stay together',
    ], 'a table that’s ready for a model', 'Two shots in the same match share a keeper, a referee and the weather. Split by shot, and the test isn’t a test.'),
    step('Analyze', 'Three yardsticks: the average, distance and angle, and StatsBomb’s own number.', [
      'A logistic model first, then your best',
      'Calibration drawn for all three samples',
      'Resample whole matches to see whether your gain is real',
      'Say what their number knows that yours doesn’t',
    ], 'one table with three samples, and the calibration plot', `Log loss on the spring matches, lower is better: always the average 0.327, distance, angle and header 0.290, everything in the starter 0.283, StatsBomb’s own 0.271. Anything under 0.285 is solid work.

How sure can you be? When we resampled the matches, the gain from the extra columns came out anywhere between 0.000 and 0.015. One spring isn’t much data.`),
    step('Share', 'One picture and one sentence for a coach.', [
      'A pitch map of chances, headers drawn separately',
      'One sentence with no jargon in it',
      'Three real shots and what your model says about each',
    ], 'the picture, the sentence, the three shots'),
    step('Act', 'Turn it into something to practise.', [
      'One change, and roughly how many goals a season it’s worth',
      'What you couldn’t judge from this data',
      'Write it up with the [case-study template](#portfolio), StatsBomb named and its logo shown',
    ], 'the recommendation', 'Count the team’s shots from outside the box and what they were worth. Then ask what happens if one in five became a pass into the box. Say which part of that is a guess.'),
  ],
  rubric: [
    ['Question', '“Who deserved to win?”', 'Says what a chance means and who’d use it', 'Ends in something to practise on Tuesday'],
    ['Fair test', 'Shots split at random', 'Later matches, kept whole', 'Holds on the World Cups, or fails and you say why'],
    ['Model', 'Accuracy, which is 90% if you say “no goal”', 'Beats distance and angle, and 20% means 20%', 'Explains the gap to StatsBomb’s number'],
    ['Story', 'A table of coefficients', 'A map a coach reads in ten seconds', 'The coach asks for another one'],
  ],
  next: 'If cricket is more your thing, [Cricsheet](https://cricsheet.org/) has every ball of thousands of matches. The same question becomes: how many runs should an average batter have scored off that over?' };

P['4'] = { file: 'p4-late-buses.ipynb',
  brief: `Calgary Transit shows where its buses are, this minute. Nobody keeps it. For two weeks, you will.

Then answer what every rider wants to know: will it be late? The city’s own forecast is good ten minutes ahead and shakier at twenty. That’s your opening.

From here on you get a brief and checkpoints instead of steps.`,
  links: [
    ['When buses are expected, live', 'https://data.calgary.ca/d/gs4m-mdc2', 'Trip updates. Refreshed about every half minute.'],
    ['Where buses are, live', 'https://data.calgary.ca/d/am7c-qe3u', 'Vehicle positions.'],
    ['Detours and closures, live', 'https://data.calgary.ca/d/jhgn-ynqj', 'Service alerts.'],
    ['The timetable', 'https://data.calgary.ca/d/npk7-z3bj', 'Replaced every few weeks. Keep a dated copy.'],
  ],
  phases: [
    step('Ask', 'Rider or control room? Pick one. They need different answers.', [
      'The question in one sentence, with what “late” means',
      'Which mistake is worse, and by how much',
    ], 'a one-paragraph brief', 'Tell a rider “late” when it isn’t, and they miss the bus. Tell the control room “fine” when it isn’t, and nobody acts. So the same model needs two different cut-offs.'),
    step('Prepare', 'Start collecting tonight, before you’ve planned the rest. A minute you don’t save is gone.', [
      'The collector runs somewhere that stays on, and starts again by itself',
      'You get a message when a day has fewer than 1,300 minutes',
      'A dated timetable sits next to the data',
      '**Checkpoint after one day:** open the log. How many minutes are missing, and why?',
    ], 'raw files, a log with its gaps, and a data note', 'The feed has bad moments. On the evening we built this, some files arrived cut in half, every predicted time was a day ahead, and the buses’ own clocks said 1989. The starter’s collector lives with all three. Read how.'),
    step('Process', 'Turn each day into one small table of arrivals, every night, without you.', [
      'A rule for when a bus really arrived, and how sure you are of it',
      'A daily job that can run twice without doubling anything',
      'Checks: every trip has a plan, no bus is six hours late, the count is near yesterday’s',
      '**Checkpoint after three days:** delete one day’s table and let the job rebuild it',
    ], 'a clean table that passes its checks', 'What happens in the feed when a bus passes a stop? The stop disappears from the list. So the last thing the city said before that is very close to the truth.'),
    step('Analyze', 'Where, when and how late. Then the forecast, twenty minutes ahead.', [
      'Three findings, each with a range',
      'Test the dull explanations: snow, one bad day, a timetable nobody could keep',
      'Train on the first days, test on the last ones, never split by row',
      '**Checkpoint:** compare with “as late as it is now” and with the city’s own forecast',
    ], 'three findings and one table of scores', 'On our hour of data, twenty minutes ahead, the city’s own forecast was typically off by 2.3 minutes and “as late as it is now” by 2.6. Ten minutes ahead it was 1.7 and 2.0. A quick model of ours didn’t beat the city’s. An hour of data isn’t enough, and that’s why you collect two weeks.'),
    step('Share', 'Something a person can read standing up, and one page for the control room.', [
      'Route, stop, likely late or not, and how often that’s been right',
      'One page: which route, when, and what you’d look at first',
    ], 'a dashboard and a memo'),
    step('Act', 'Recommend one change, and say how they’d know within a month if it worked.', [
      'One route or one time of day, not “improve reliability”',
      'What to measure before and after, and what else could explain a change',
      'Write it up with the [case-study template](#portfolio)',
    ], 'a recommendation and a test plan', 'If you change one route, compare it with a similar route you left alone. Module 3.3 has the method.'),
  ],
  rubric: [
    ['Question', '“What’s the delay?”', 'Names who decides and what late means', 'Also says what would change your mind'],
    ['Pipeline', 'Ran once, on your laptop', 'Runs every day and checks itself', 'Recovers alone after a missed day'],
    ['Analysis', 'Averages only', 'Compares like with like, with ranges', 'Rules out a rival explanation'],
    ['Forecast', 'Split by row, so it’s seen the answer', 'Beats “as late as now” on days it never saw', 'Beats the city’s own forecast at twenty minutes'],
    ['Story', 'Every chart you made', 'One page that gets a decision', 'A stranger explains it back correctly'],
  ],
  next: 'Leave the collector on through a snowstorm. Then see how far your model falls, and whether it knew it was out of its depth. It’s a good start for project 6.' };

P['5'] = { file: 'p5-ask-the-filings.ipynb',
  brief: `An analyst has two annual reports, 320 pages, and a call in an hour. Build something that answers their questions and gives the page, so they can check.

Anyone can make a demo that answers one question nicely. You’ll be judged on forty, with a number for each kind of failure.`,
  links: [
    ['Enbridge, annual report for 2025', 'https://www.sec.gov/Archives/edgar/data/895728/000119312526049810/enb-20251231.htm', 'Filed 13 February 2026.'],
    ['CPKC, annual report for 2025', 'https://www.sec.gov/Archives/edgar/data/16875/000001687526000008/cp-20251231.htm', 'Filed 26 February 2026.'],
    ['EDGAR, search any company', 'https://www.sec.gov/edgar/search/', 'Open to programs, if they say who’s calling.'],
    ['SEDAR+, Canadian filings', 'https://www.sedarplus.ca/', 'No programs allowed. Download the PDF by hand.'],
  ],
  phases: [
    step('Ask', 'Decide what’s worse here: no answer, or a wrong one.', [
      'Who it’s for, and what they do today without it',
      'What it should say when the report doesn’t have the answer',
    ], 'a one-paragraph brief', 'For a financial report, a wrong number is far worse. So it should say “I can’t find that” sooner than you’d like.'),
    step('Prepare', 'The starter fetches both reports and cuts them into pages. Add a third company of your own.', [
      'Look at five pages with tables. What became of the columns?',
      'Forty test questions with their pages, written before you build anything',
      'At least five that should be refused, and five that compare the companies',
      '**Checkpoint:** someone else can answer three of your questions using only the page you gave',
    ], 'the test set', 'Ask the way an analyst would, not the way the report is written. “Out of every dollar earned, how much went on running the railway?” is a harder and better question than “What was the operating ratio?”'),
    step('Process', 'Cut the pages into pieces that make sense on their own.', [
      'Every piece carries its company, section and page',
      'Tables keep their headings',
      'You’ve read twenty random pieces and could tell what each is about',
    ], 'a table of pieces'),
    step('Analyze', 'Change one thing at a time and rerun the forty questions.', [
      'Word search first. That’s the score to beat',
      'Then meaning, both, and only the company the question names',
      '**Checkpoint:** the right page is in the top five for at least 85% of your questions, before you let a model write anything',
      'Every number in an answer is printed on the page it cites. The starter has the check',
    ], 'a table: what you changed, right page found, right answer, wrongly refused, wrongly answered', 'On the starter’s eight questions, word search over whole pages finds 5. Search by meaning over pieces of about 130 words finds 7. The one it misses needs to know that “running the railway” is called the operating ratio.'),
    step('Share', 'A page with one box. The answer, the page number, and the sentence it came from.', [
      'The source is one click away',
      'It says no in a useful way: what it looked for, and where the reader could look',
      'If the writer isn’t good enough yet, ship the search. A right page beats a wrong answer',
    ], 'a working page, and one page about how good it is'),
    step('Act', 'Say who may use it, and for what.', [
      'Which questions you’d trust it with, and which you wouldn’t, with numbers',
      'What it costs per hundred questions',
      'Write it up with the [case-study template](#portfolio)',
    ], 'the recommendation'),
  ],
  rubric: [
    ['Question', '“A chatbot for PDFs”', 'Names the reader and what a wrong answer costs', 'Built around when it should refuse'],
    ['Test set', 'Ten questions in the report’s own words', 'Forty in the reader’s words, with pages and refusals', 'Someone else checked them and you agree on nine in ten'],
    ['Search', 'One setting, no score', 'Right page in the top five 85% of the time', 'Shows what each change was worth'],
    ['Answers', 'Sounds right', 'Every number is on the cited page', 'Wrong answers under 5%, and you can show the ones left'],
    ['Story', 'A demo', 'A table of failures by kind', 'The analyst knows when to open the report'],
  ],
  next: 'Ask the same question of last year’s report and this one, and have it say what changed. It’s what analysts really do with their evenings.' };

P['6'] = {
  brief: `Take project 3, 4 or 5 and put it where people can use it. Someone who’s never met you should be able to open it on a Tuesday at 7 am. And you should know that it broke before they do.

You get the brief and the marking table. The rest is lessons 7.1, 7.2 and 7.3, put to work.`,
  links: [
    ['Streamlit Community Cloud', 'https://docs.streamlit.io/deploy/streamlit-community-cloud', 'Free for public apps. They fall asleep after 12 quiet hours and wake up when someone comes.'],
    ['GitHub Actions, on a schedule', 'https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/events-that-trigger-workflows#schedule', 'Free for public repos. Good for a nightly job.'],
    ['GitHub Pages', 'https://docs.github.com/en/pages', 'For results that only change once a day, a plain page never sleeps.'],
    ['Model cards, the paper', 'https://arxiv.org/abs/1810.03993', ''],
  ],
  phases: [
    step('Ask', 'What does it do, for whom, and what happens to them when it’s down?', [
      'One sentence a stranger understands',
      'Overnight, on request, or on the device? Choose the simplest that works, and say why',
    ], 'the sentence and the choice', 'Most projects only need a nightly job that writes its results to a page. No server, nothing to wake up, nothing to pay.'),
    step('Prepare', 'Make the repo something a teammate can run first time.', [
      'One command to set up, one to run, one to test',
      'Pinned versions, no keys in the repo, tests on every push',
    ], 'a repo that works on someone else’s machine'),
    step('Process', 'The model, its version and its inputs travel together.', [
      'Preprocessing saved with the model as one thing',
      'Bad input gets a clear message, not a crash',
      'Every answer says which model version gave it',
    ], 'version 1, with a tag'),
    step('Analyze', 'Break it on purpose, before someone else does.', [
      'Wrong input, no input, last month’s data, the source offline',
      'What did the user see each time? What did you see?',
      'Practise going back to the old version. Time it',
    ], 'a table: what you broke, what happened, what you changed'),
    step('Share', 'Put it online, with a model card one click away.', [
      'The card says who it works less well for, with numbers',
      'Watch three people use it without helping them',
      'Change the one thing that confused two of them',
    ], 'the link, the card and your notes'),
    step('Act', 'Run it for two weeks, then decide: keep it, change it, or switch it off.', [
      'An alarm that has gone off at least once, even if you set it off yourself',
      'A short log: what broke, when you knew, how long it took',
      'Write it up with the [case-study template](#portfolio)',
    ], 'the log and the decision', 'Switching it off is a perfectly good ending, if you can say why.'),
  ],
  rubric: [
    ['Works for others', 'Only with you in the room', 'A stranger gets something useful in a minute', 'Someone comes back a second time'],
    ['Watched', 'You’d hear about it from a user', 'An alarm tells you, and it’s been tested', 'You can say what changed and when'],
    ['Safe to change', 'Edited live', 'Tests run on every push, versions are tagged', 'Back to the old version in five minutes, practised'],
    ['Honest', 'No mention of limits', 'A card with results by group and what it’s not for', 'The app itself says when it isn’t sure'],
  ],
  next: 'Write down what it would take to hand this to someone else for good. If the answer is longer than a page, that’s your next week of work.' };

P.C = { file: 'capstone.ipynb',
  brief: `Your question, your data, start to finish. About 30 hours, spread over a month or so.

It’s also what you’ll talk about in interviews for the next two years, so pick something you won’t get bored of. A small question answered properly beats a big one left open.`,
  links: [
    ['Calgary open data', 'https://data.calgary.ca/', 'Permits, traffic, trees, money.'],
    ['Statistics Canada', 'https://www.statcan.gc.ca/en/start', 'Prices, jobs, people.'],
    ['Cricsheet', 'https://cricsheet.org/', 'Every ball, thousands of matches.'],
    ['Google Dataset Search', 'https://datasetsearch.research.google.com/', 'When you have a question and no data.'],
  ],
  phases: [
    step('Ask', 'Write three questions. Test each one, then choose. About three hours.', [
      'Someone would do something different depending on the answer. Who?',
      'The data exists, you’re allowed to use it, and you’ve opened it',
      'A dull version could be done in ten hours. That’s your safety net',
      'You’ve said what answer would surprise you',
    ], 'one page: the question, the person, the data, the ten-hour version', `Starting points, if you’re stuck:

- Which Calgary crossings should get a signal next?
- When will a building permit be approved, and what slows it down?
- What did one rule change do to T20 scoring?
- Do grocery prices fall as fast as they rise?
- Which chargebacks, claims or complaints should a person look at first?
- Something from a job you’ve had. You know things about it that no dataset says.`),
    step('Prepare', 'Get the data, and know it better than anyone else will. About six hours.', [
      'Licence and privacy checked and written down',
      'A data note: who isn’t in it, and which column lies',
      'A plan with dates: the ten-hour version first, then two improvements',
    ], 'the data note and the plan'),
    step('Process', 'From raw to ready, in one command. About six hours.', [
      'Checks that stop the run when something’s off',
      'Tests for the parts that would hurt',
      'A friend can rebuild it from your README',
    ], 'a repo that runs from a fresh copy'),
    step('Analyze', 'The simple version first, all the way to an answer. Then make it better. About eight hours.', [
      'A baseline anyone would accept',
      'One main method, chosen for the question and not to show off',
      'A test you couldn’t fool: later data, other places or an experiment',
      'The strongest rival explanation, tested',
      'A range on every number that matters',
    ], 'the answer, how sure you are, and what you tried that didn’t work', 'If the result looks too good, look for the leak before you look for champagne.'),
    step('Share', 'A four-page report, something live, and a ten-minute talk. About five hours.', [
      'The report opens with the answer. A busy person can stop after the first paragraph',
      'Something people can try: an app, a page, a dashboard',
      'The talk, recorded. Watch it once. Cut the first two minutes',
    ], 'three links'),
    step('Act', 'Say what should happen now. About two hours.', [
      'One recommendation, what it costs, how you’d know it worked',
      'What you’d do with another month, and what you’d stop doing',
      'Two people mark it with the table below. Fix the lowest row',
    ], 'the final version, and their marks'),
  ],
  rubric: [
    ['Question', 'A topic', 'A question someone needs answered', 'The answer changed what somebody did'],
    ['Data', 'Taken as it came', 'Checked, documented, allowed', 'You found what’s wrong with it and dealt with it'],
    ['Method', 'The fanciest one you know', 'Right for the question, against a fair baseline', 'Survives the test you were afraid of'],
    ['Result', 'A score', 'An answer, with a range and its limits', 'The rival explanation is dead, or honestly alive'],
    ['Engineering', 'One long notebook', 'Runs from a fresh copy with one command', 'Runs without you, and says when it breaks'],
    ['Telling it', 'You need to be there to explain', 'Clear to someone in another job', 'People repeat your main sentence without you'],
  ],
  next: 'Send it to one person who works on that problem. Ask one question: what did I get wrong? It’s the best hour of the whole course.' };
})();
