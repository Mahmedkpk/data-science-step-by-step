/* The projects of the three streams that aren't in projects.js. Same shape and same learning goals: 1 analysis, 2 forecast,
   3 model, 4 pipeline, 5 answers with sources. Titles, data, hours and branches live in js/outline.js, next to the list of streams. */
(function () {
  const P = COURSE.projects;
  const step = (n, text, tasks, hand, hint) => ({ n, text, tasks, hand, hint });
  const STREAMLIT = 'The starter ends with a small [Streamlit](https://docs.streamlit.io/deploy/streamlit-community-cloud) app. Public ones are hosted for free.';

/* ================= Energy and climate ================= */

P['1e'] = { file: 'p1-alberta-carbon.ipynb',
  brief: `More than half of the greenhouse gas that Canada’s large plants report comes from Alberta. 769 plants, each with a name, a place and a number of tonnes. You work for the person who decides where the next climate money goes. They’ll give you a page and ten minutes.

If you’ve done Google’s capstone, you know these six steps. What’s new is the tools: SQL over twenty years of official reports, and a dashboard with a map that anyone can open.`,
  links: [
    ['Greenhouse gas reports by plant', 'https://open.canada.ca/data/en/dataset/a8ba14b7-7f23-462a-bdbb-83b0ef629823', 'Government of Canada. 20,685 reports from 2004 to 2024.'],
    ['What the program covers', 'https://www.canada.ca/en/environment-climate-change/services/climate-change/greenhouse-gas-emissions/facility-reporting/overview-2024.html', 'Read this before you draw a line through the years.'],
  ],
  phases: [
    step('Ask', 'Pick one question and name the person who’ll act on it. “Which plants cut the most, and why?” is a question. “What are the trends?” isn’t.', [
      'Write who it’s for and what they’ll decide',
      'Say what “better” means: fewer tonnes, or fewer tonnes per something',
      'Write down what you expect to find. You’ll want it later',
    ], 'a one-paragraph brief', `Three that work:

- Where did Alberta’s biggest cuts come from, and could they happen a second time?
- How few plants would you have to visit to reach half of all the tonnes?
- Which towns depend on a plant that’s about to change?`),
    step('Prepare', 'Run the starter. It fetches one file and counts the plants, year by year. Look at that count before anything else.', [
      'You can explain what happens between 2016 and 2017 without opening the answer',
      'A half-page data note: what one row is, what’s missing, and which big sources aren’t on any list of plants',
      'Your total for 2024 matches the one the government gives',
      'Find a plant whose address and place on the map don’t agree',
    ], 'the raw file, untouched, and the data note', 'All plants together are 43% of Canada’s emissions in 2024. Cars, furnaces, cows and small oil wells aren’t in here.'),
    step('Process', 'One SQL script that goes from raw to clean, with a reason next to every decision.', [
      'Every filter has a comment that says why',
      'Five checks that pass, two of them your own',
      'Plants are followed by their number, not by name. Names and owners change',
      'Delete the clean table and rebuild it in one go',
    ], 'a script anyone can run twice and get the same table', 'Between 2022 and 2023 “conventional oil and gas” falls by 99%. Nothing closed. Look at what those plants are called the year after.'),
    step('Analyze', 'Three findings. Each one has a number, a comparison and a doubt.', [
      'Compare like with like: the same plants, or the same industry with the same name',
      'Split every change into plants that stayed, came and went',
      'For each finding, write the dullest explanation and test it',
      'Drop the finding you’d hate to defend',
    ], 'three sentences with numbers in them, and the queries behind them', 'From 2017 to 2024 Alberta’s power stations halved, from 46 to 22 million tonnes. Over the same years the province’s total only fell from 159 to 153. Something else grew. Find out what, and by how much.'),
    step('Share', 'A dashboard with at most four things on it, and a one-page memo that starts with the answer.', [
      'Every chart’s title says what it shows',
      'Someone finds your main point in ten seconds without help',
      'The memo has the finding, the evidence, what to do, and what you’re not sure of',
      'The dashboard is online and linked from your README',
    ], 'a link and a page', STREAMLIT + ' You have a place for almost every plant, so the map takes one line.'),
    step('Act', 'Recommend one thing, with a cost and a date to check it.', [
      'One recommendation, not five',
      'What you’d measure, and when you’d know',
      'Write it up with the [case-study template](#portfolio)',
    ], 'the last paragraph of the memo'),
  ],
  rubric: [
    ['Question', '“What’s in the data?”', 'Names who decides and what better means', 'Also says what would change your mind'],
    ['Data', 'Takes the jump in 2017 for real', 'One script from raw to clean, with checks', 'Finds something the official columns get wrong, and deals with it'],
    ['Analysis', 'Totals and averages', 'Separates plants that stayed, came and went', 'Rules out a dull explanation for each finding'],
    ['Story', 'Every chart you made', 'One page that gets a decision', 'A stranger explains it back correctly'],
  ],
  next: 'Tonnes say who’s big, not who’s clean. For the power stations you can do better: the [grid operator](https://www.aeso.ca/market/market-and-system-reporting/data-requests/) publishes how much each one made. Tonnes per megawatt-hour, plant by plant, is a table few people have seen. You’ll use it in project 4.' };

P['3e'] = { file: 'p3-wildfires.ipynb',
  brief: `A crew stands in front of a fire the size of a living room. Three more were reported in the last hour. Which one needs the helicopter?

Take every wildfire in Alberta’s forests since 2006 that was still small when somebody first sized it up: 26,869 of them. One in twenty got away. Work out which, from what the crew knew at that moment. Learn on the years to 2020, then see whether your answer holds in the five that followed. They burned more land than the fifteen before them.`,
  links: [
    ['Alberta’s wildfires, 2006 to 2025', 'https://open.alberta.ca/opendata/wildfire-data', 'Open Government Licence. The dictionary beside it explains all fifty columns.'],
    ['Older years and the shapes of the fires', 'https://www.alberta.ca/wildfire-maps-and-data', 'Back to 1931, ready for a map.'],
  ],
  phases: [
    step('Ask', '“Where will it burn next summer?” can’t be answered from this. “Which of the fires we’ve just reached will run?” can.', [
      'Choose a reader: the person who sends the aircraft, or the one who plans the budget',
      'Write which mistake is worse, and roughly by how much',
      'Say what “big” means. Alberta draws a line at 4 hectares. Is it yours?',
    ], 'a one-paragraph brief'),
    step('Prepare', 'The starter loads 27,828 fires, with the wind, the heat and what was burning when the crew arrived.', [
      'A data note: which fires aren’t in here, and who wrote down the wind',
      'Fires a year next to hectares a year. Say what the second picture adds',
      'Find one fire that looks wrong and look it up',
    ], 'the data note', 'One fire in twelve is over 4 hectares, and those are 99.9% of the burned land. An average fire doesn’t exist.'),
    step('Process', 'Sort the fifty columns by when somebody could have known them.', [
      'Three lists: known at the first look, known only later, not sure',
      'Nothing from the second list gets into your table',
      'Learn on 2006 to 2020, test on 2021 to 2025',
    ], 'a table that’s ready for a model', 'One column alone “predicts” which fires get big almost perfectly: the size when it was brought under control. It was written down days later. That’s how most models that look too good got that way.'),
    step('Analyze', 'Two yardsticks: the average, and nothing but the size at first look.', [
      'A logistic model first, then your best',
      'Calibration drawn on the later years. Does 10% still mean 10%?',
      'Resample whole weeks to see whether your gain is real',
      'Say which columns do the work, and whether that makes sense in a forest',
    ], 'one table of scores, and the calibration plot', `Log loss on the later years, lower is better: always the average 0.245, size at first look 0.171, with wind, humidity and heat 0.155, boosted trees on fifteen columns 0.129. Anything under 0.14 is solid work.

If you may only worry about one fire in twenty, size alone finds 42% of the ones that ran, and our trees 49%. When we resampled the weeks, the gain in log loss stayed between 0.032 and 0.054, so it’s real.`),
    step('Share', 'One picture and one sentence for the person on the radio.', [
      'A map of one bad week: every small fire, what your model said, and which ones ran',
      'One sentence with no jargon in it',
      'Three real fires, by number, and what your model says about each',
    ], 'the picture, the sentence, the three fires'),
    step('Act', 'Turn it into something that changes the first hour.', [
      'One change to how fires are ranked, and roughly how many it would have caught',
      'How many false alarms a day that costs in July',
      'What you couldn’t judge from this data',
      'Write it up with the [case-study template](#portfolio)',
    ], 'the recommendation', 'Every fire in the file was fought. So your model says how a fire goes when people come. It can’t say what happens if you leave one alone, and that’s the question somebody will ask you.'),
  ],
  rubric: [
    ['Question', '“Predict wildfires”', 'Says who acts on it, and which mistake costs more', 'Ends in something that changes on the first bad day in May'],
    ['Fair test', 'Uses a column filled in later', 'Learns on early years, tests on late ones', 'Holds in the late years, or fails and you say why'],
    ['Model', 'Accuracy, which is 93% if you say “none”', 'Beats size at first look, and 20% means 20%', 'Explains which columns matter and why'],
    ['Story', 'A table of coefficients', 'A map a duty officer reads in ten seconds', 'The officer asks for tomorrow’s'],
  ],
  next: 'Add the weather of the days before, from the nearest [weather station](https://climate.weather.gc.ca/). A dry fortnight matters more than the wind at noon, and the crews don’t write it down.' };

P['4e'] = { file: 'p4-cleanest-hour.ipynb',
  brief: `Plug a car in at noon and it may run on sun and wind. Plug it in at eight in the evening and it runs on gas. Alberta’s grid operator shows what’s making the power this minute, and what it expects from the wind. Nobody keeps either. For two weeks, you will.

Then answer one question every evening: which four hours of tomorrow are the cleanest?

From here on you get a brief and checkpoints instead of steps.`,
  links: [
    ['What’s making the power, live', 'http://ets.aeso.ca/ets_web/ip/Market/Reports/CSDReportServlet', 'Alberta Electric System Operator. Every plant, updated every minute or so.'],
    ['Wind and solar forecasts', 'https://www.aeso.ca/grid/grid-planning/forecasting/wind-and-solar-power-forecasting/', 'The next 12 hours and the next 7 days.'],
    ['Every plant, every hour, 2020 to July 2025', 'https://www.aeso.ca/market/market-and-system-reporting/data-requests/', 'The history you can start on today.'],
    ['What you may do with it', 'https://www.aeso.ca/legal/', 'Personal, educational and non-commercial use is fine. Keep their files as they are.'],
    ['Old weather forecasts', 'https://open-meteo.com/en/docs/previous-runs-api', 'Wind as it was forecast the day before.'],
  ],
  phases: [
    step('Ask', 'One driver, or a company with sixty vans? Pick one. They need different answers.', [
      'The question in one sentence, with what “clean” means',
      'The average megawatt-hour, or the extra one your car asks for? Choose and say why',
    ], 'a one-paragraph brief', 'When you plug in, some plant works harder. It’s hardly ever a wind farm, because the wind farms were already running flat out. So the extra megawatt-hour is dirtier than the average one. The average is easier to compute. Be honest about which you used.'),
    step('Prepare', 'Start collecting tonight, before you’ve planned the rest. A forecast you don’t save is gone.', [
      'The collector runs somewhere that stays on, and starts again by itself',
      'You get a message when a day has fewer than 270 rounds out of 288',
      'The raw files stay as they came',
      '**Checkpoint after one day:** open the log. How many rounds are missing, and why?',
    ], 'raw files, a log with its gaps, and a data note', 'The live report was made for a screen. After the fourth block, the lists of plants have no titles. You can still tell them apart: add up a block’s capacity and look for the same number in the summary.'),
    step('Process', 'Turn each day into two small tables, every night, without you: what was made, and what was expected.', [
      'Every forecast row has two times: when it was said, and the hour it’s about',
      'A table of carbon per kind of plant, with where each number comes from',
      'Checks: the kinds add up to the total, no report twice, the report’s clock agrees with yours',
      '**Checkpoint after three days:** delete one day and let the job rebuild it',
    ], 'two clean tables that pass their checks', 'We worked the carbon out from project 1: a plant’s tonnes divided by the megawatt-hours it sent out. Old coal plants that now burn gas come to 570 kg, modern gas plants to 390. For plants that make heat as well, any number is a decision.'),
    step('Analyze', 'Name tomorrow’s best four hours. The score is how much of the possible saving you catch.', [
      'Two rules to beat: always at noon, and yesterday’s best hours',
      'The ceiling: how well would you do if you knew the wind and the sun exactly?',
      'Split by day, never by row',
      '**Checkpoint:** AESO’s forecast from each evening, laid over what the wind really did',
    ], 'three findings and one table of scores', 'On a year of history, a random time costs 310 kg per megawatt-hour and the best four hours of the day 273. Always starting at noon catches 41% of that. Yesterday’s best hours catch 3%: wind doesn’t keep office hours. Knowing wind, sun and demand exactly would catch 98%. So it all hangs on the wind forecast, and that’s why you collect it.'),
    step('Share', 'Something a person can read in the hallway, and one page on how it works.', [
      'Tomorrow’s four hours, how much cleaner they are, and how often that’s been right',
      'When there’s nothing in it, it says “doesn’t matter tomorrow”',
    ], 'a dashboard and a page'),
    step('Act', 'Recommend one change, and say how they’d know within a month if it worked.', [
      'What sixty vans would save in a year, in tonnes, with a range',
      'What to measure before and after, and what else could explain a change',
      'Write it up with the [case-study template](#portfolio)',
    ], 'a recommendation and a test plan', 'Was it your method, or a windy fortnight? Compare with “always at noon” on the same days, not with last month.'),
  ],
  rubric: [
    ['Question', '“Track the grid”', 'Names who decides and what clean means', 'Also says what would change your mind'],
    ['Pipeline', 'Ran once, on your laptop', 'Runs every day and checks itself', 'Recovers alone after a missed day'],
    ['Analysis', 'Averages only', 'Compares the same days, with ranges', 'Rules out a rival explanation'],
    ['Forecast', 'Uses the wind that really blew', 'Beats “always at noon” on days it never saw', 'Catches more than half of what could be saved'],
    ['Story', 'Every chart you made', 'One page that gets a decision', 'Someone changes when they plug in'],
  ],
  next: 'What if everybody did what your page says? Sixty thousand cars at noon would change the noon. Work out how many it takes before your advice stops being true. It’s a good start for project 6.' };

/* ================= City and maps ================= */

P['2c'] = { file: 'p2-bow-tomorrow.ipynb',
  brief: `It’s midnight in June. Someone at the city has to decide whether to close the pathways under the bridges tomorrow. From 290 cubic metres a second the low ones flood. Close them for nothing and thousands of people go round. Leave them open and somebody wades.

The simple rule is “the same as today”. From May to July 2026 it was off by 19 cubic metres a second on average, and by 47 on the days that mattered. Beat it, and say how sure you are.

This is a study project. Official flood forecasts come from the city and from [Alberta’s River Forecast Centre](https://rivers.alberta.ca/). Say so on anything you publish.`,
  links: [
    ['River flow, day by day since 1911', 'https://wateroffice.ec.gc.ca/', 'Water Survey of Canada. The starter fetches five places since 2000.'],
    ['What happens at which flow', 'https://www.calgary.ca/water/flooding/understanding-river-flow-rates.html', 'City of Calgary.'],
    ['Weather in Banff', 'https://climate.weather.gc.ca/historical_data/search_historic_data_e.html', 'Environment Canada. The river starts up there.'],
  ],
  phases: [
    step('Ask', 'Decide what you’d hand over at midnight, and to whom.', [
      'Two lists: what’s known at midnight, and what isn’t yet',
      'Say which is worse, too low or too high',
      'Choose the shape: one number, a range, or the chance of passing 290',
    ], 'a one-paragraph brief and the two lists', 'Water takes most of a day to come down from Banff. So the river upstream tonight knows something about Calgary tomorrow. That’s your opening.'),
    step('Prepare', 'The starter fetches five places on the map and the weather in the mountains. The years up to 2025 have been through the Water Survey’s checks. The summer of 2026 is live data that hasn’t.', [
      'A data note: gaps, ice, dams, and who corrects these numbers',
      'Draw one June with all five places in it',
      'Lay the five places on a map and mark which way the water goes',
    ], 'the data note, the drawing and the map', 'Look for the order in which the peaks arrive. Then look at 20 June 2013, when it wasn’t the Bow at Banff that did it.'),
    step('Process', 'Build your columns from nothing newer than midnight.', [
      'The peeking check says “none”',
      'Every place has its level and its change since yesterday',
      'The weather is what had fallen by midnight, not tomorrow’s rain',
      'A short note on each column: why should it help?',
    ], 'a table of columns that passes the check'),
    step('Analyze', 'Choose on the years before 2026. Then score the high water of 2026 once.', [
      'A straight-line model first, then boosted trees',
      'Settings chosen by walking forward from spring to spring',
      'A range meant to hold 9 days in 10. Count how often it does, and count the high days apart',
      'What each source is worth: Calgary alone, the places upstream, the weather',
    ], 'one table: simple rule, line, trees, with and without upstream and weather', `Predict the change of the *logarithm*, not the flow. Our quick version was off by 12.8 cubic metres a second instead of 18.9, and by 30 instead of 47 on the high days.

All of that came from the places upstream. Without them it was 17.7. The weather added nothing we could measure, which surprised us. Does it for you?`),
    step('Share', 'One page for someone who reads it every evening in June.', [
      'Tomorrow’s flow, with its range and the chance of passing 290',
      'The usual miss, on ordinary days and on high ones',
      'Your worst week, drawn, with the reason',
      'Which days to distrust, and where the official forecast is',
    ], 'the page'),
    step('Act', 'Say when to use it and when to phone someone.', [
      'What your model would have said on the evening of 20 June 2013',
      'A rule for when not to trust it',
      'Write it up with the [case-study template](#portfolio)',
    ], 'the recommendation', 'We trained ours on the years before 2013. On the evening of the 20th it said 805 for the next day. The river brought 1,750. A model that has never seen a flood can’t imagine one, and the page has to say so.'),
  ],
  rubric: [
    ['Question', '“Predict the river”', 'Says who uses it and which mistake costs more', 'The forecast itself is shaped by that cost'],
    ['Honesty', 'Uses something nobody had at midnight', 'Passes the peeking check and is tested on a later summer', 'Says what each source adds, also when it’s nothing'],
    ['Forecast', 'No better than the same as today', 'A quarter better, so a miss under 14', 'A third better, with a range that holds on the high days'],
    ['Story', 'One error number', 'Shows good days and bad ones', 'The reader knows when not to trust it'],
  ],
  next: 'Go from days to hours. The live record has a value every five minutes, and a wave takes about as long from Cochrane to downtown as you’d expect from a brisk walk. Measure it, and you have a warning time.' };

P['3c'] = { file: 'p3-home-values.ipynb',
  brief: `Every January the City of Calgary tells each owner what it thinks their home is worth, and the tax bill follows. Some owners disagree. Are they right?

Take one detached home in ten, about 30,000, and work out what a home like that, in a place like that, is usually assessed at. Then find the ones that stand out. The hard part isn’t the model. It’s the map: a home’s neighbours give the answer away, and you have to decide whether that’s allowed.`,
  links: [
    ['This year’s assessments', 'https://data.calgary.ca/d/4bsw-nn7w', 'City of Calgary. Every property, with its lot drawn as a shape.'],
    ['CTrain stations', 'https://data.calgary.ca/d/2axz-xm4q', ''],
    ['Schools', 'https://data.calgary.ca/d/fd9t-tdn2', ''],
    ['Parks', 'https://data.calgary.ca/d/kami-qbfh', ''],
  ],
  phases: [
    step('Ask', '“What would it sell for?” can’t be answered. There are no sale prices in here, and in Alberta they aren’t open data. “What does the city usually say about homes like this?” can.', [
      'Choose a reader: an owner with the January letter, or the person who checks the values before they go out',
      'Write what they’d do differently once they know',
      'Say what “stands out” means, in percent, and why that number',
    ], 'a one-paragraph brief'),
    step('Prepare', 'The starter loads the homes, finds the middle of each lot and draws the city.', [
      'A data note: which homes are missing, and the biggest thing the file doesn’t say',
      'Decide what to do with tiny lots, new homes and homes on two lots',
      'Find one home that looks wrong and look it up on the city’s site',
    ], 'the data note', 'The city knows how big each house is. The file doesn’t say. Lot size and year stand in for it, a little. That’s your ceiling, and it’s worth a sentence in the memo.'),
    step('Process', 'Turn a place into numbers that matter.', [
      'Distances that pass a check: the Calgary Tower to the airport is about 10 km',
      'Three layers of your own: schools, parks, the river, a busy road',
      'No addresses, and no names',
    ], 'a table that’s ready for a model', 'Straight-line distance to a station on the other side of the river is a lie. How much does it matter? Try it for one community before you worry about all of them.'),
    step('Analyze', 'Two yardsticks, the city’s median and the community’s, and two ways to split.', [
      'A straight-line model first, then your best',
      'Both tests: homes at random, and whole communities held back',
      'A map of your errors. Clumps mean the place is missing something, scatter means the house is',
      'Say which of the two tests answers your reader’s question',
    ], 'one table with both tests, and the map', `How far off, typically: the community’s median 10.0%. Our boosted trees on seven columns 6.6% when homes are drawn at random, and 8.4% when they’ve never seen the community.

Neither number is wrong. An owner has neighbours, so the first is fair for them. A city with a new suburb needs the second.`),
    step('Share', 'One map and one sentence for the owner with the letter.', [
      'A map of what stands out, with a legend a neighbour can read',
      'One sentence with no jargon in it',
      'Three real homes, by community and year built, never by address',
    ], 'the map, the sentence, the three homes'),
    step('Act', 'Say who should ask for a review, and who shouldn’t bother.', [
      'A rule an owner can follow without you',
      'How many homes in a hundred would stand out by chance alone',
      'Write it up with the [case-study template](#portfolio)',
    ], 'the recommendation', 'One home in ten is more than 25% away from our model. Most of them aren’t mistakes. They’re homes with something the file doesn’t know, like a river view or a burned kitchen. So your page can say “worth a look”, never “the city is wrong”.'),
  ],
  rubric: [
    ['Question', '“Predict house prices”', 'Says what an assessment is and who’d use this', 'Ends in a rule an owner can follow'],
    ['Fair test', 'Homes split at random, and no word about it', 'Both tests, and why they differ', 'Chooses the one that fits the reader and defends it'],
    ['Model', 'One score for the whole city', 'Beats the community’s median, with a map of errors', 'The map led to a column that helped'],
    ['Story', 'A table of coefficients', 'A map a neighbour reads in ten seconds', 'An owner knows whether to phone the city'],
  ],
  next: 'Last year’s values are [open too](https://data.calgary.ca/d/4ur7-wsgc). Which communities rose the most, and did homes near a new station rise faster than similar ones that weren’t? Lesson 3.3 has the method, and it’s harder than it looks.' };

P['5c'] = { file: 'p5-ask-the-bylaws.ipynb',
  brief: `May I light a fire in the garden on a Friday night? How many cats are too many? By when do I have to shovel? The answers are in nine city bylaws, 262 pages of them, written by lawyers. Build something that answers in plain words and gives the page, so people can check.

Anyone can make a demo that answers one question nicely. You’ll be judged on forty, with a number for each kind of failure.`,
  links: [
    ['The city’s bylaw library', 'https://www.calgary.ca/bylaws/city-bylaw-library.html', 'The current version of each one.'],
    ['Bylaws by topic', 'https://www.calgary.ca/bylaws.html', 'How the city explains them to people. Good for ideas, and for checking yourself.'],
  ],
  phases: [
    step('Ask', 'Decide what’s worse here: no answer, or a wrong one.', [
      'Who it’s for, and what they do today without it',
      'What it should say when the bylaws don’t have the answer',
    ], 'a one-paragraph brief', 'A fire at the wrong hour can cost $750. So it should say “I can’t find that” sooner than you’d like. And the rent, the noise of planes and the price of a speeding ticket aren’t set by the city, so it should say who does set them.'),
    step('Prepare', 'The starter fetches nine bylaws and cuts them into pages. Add a tenth of your own.', [
      'Look at five pages, one of them a table of fines. What became of the columns?',
      'Forty test questions with their pages, written before you build anything',
      'At least five that should be refused, and five that need two pages',
      '**Checkpoint:** someone else can answer three of your questions using only the page you gave',
    ], 'the test set', 'Ask the way people ask at the kitchen table. “How fast can I go on my bike along the river?” is a harder and better question than “What is the maximum speed on a pathway?”'),
    step('Process', 'Cut the pages into pieces that make sense on their own.', [
      'Every piece carries its bylaw, section number and page',
      'The notes about who changed what are out of the text and kept beside it',
      'A word the bylaw defines has its definition within reach',
      'You’ve read twenty random pieces and could tell what each is about',
    ], 'a table of pieces'),
    step('Analyze', 'Change one thing at a time and rerun the forty questions.', [
      'Word search first. That’s the score to beat',
      'Then meaning, then both',
      '**Checkpoint:** the right page is in the top five for at least 85% of your questions, before you let a model write anything',
      'Every number in an answer is printed on the page it cites. The starter has the check',
    ], 'a table: what you changed, right page found, right answer, wrongly refused, wrongly answered', 'On the starter’s eight questions, word search over whole pages finds 4. Search by meaning over pieces of about 130 words finds 7. The one it misses needs to know that the path along the river is a “pathway”, and that a bylaw calls your bike a “wheeled conveyance”.'),
    step('Share', 'A page with one box. The answer, the bylaw and page, and the sentence it came from.', [
      'The source is one click away, with the date of the version you used',
      'It says no in a useful way: what it looked for, and whom to ask',
      'If the writer isn’t good enough yet, ship the search. A right page beats a wrong answer',
    ], 'a working page, and one page about how good it is'),
    step('Act', 'Say who may use it, and for what.', [
      'Which questions you’d trust it with, and which you wouldn’t, with numbers',
      'What it costs per hundred questions, and what happens when a bylaw changes',
      'Write it up with the [case-study template](#portfolio)',
    ], 'the recommendation'),
  ],
  rubric: [
    ['Question', '“A chatbot for PDFs”', 'Names the reader and what a wrong answer costs', 'Built around when it should refuse'],
    ['Test set', 'Ten questions in the bylaw’s own words', 'Forty in people’s words, with pages and refusals', 'Someone else checked them and you agree on nine in ten'],
    ['Search', 'One setting, no score', 'Right page in the top five 85% of the time', 'Shows what each change was worth'],
    ['Answers', 'Sounds right', 'Every number is on the cited page', 'Wrong answers under 5%, and you can show the ones left'],
    ['Story', 'A demo', 'A table of failures by kind', 'The person knows when to phone 311'],
  ],
  next: 'The biggest bylaw isn’t in here: the one that says what may be built where. It’s over a thousand pages, with maps. If you can answer “may I put a suite over my garage?” with a page number, people will use it.' };

/* ================= Health ================= */

P['1h'] = { file: 'p1-surgery-waits.ipynb',
  brief: `In 2022, half the people in Alberta who got a new knee had waited more than nine months for it. Two years later it was under five. You work for the person who decides where the next operating room opens. They’ll give you a page and ten minutes.

If you’ve done Google’s capstone, you know these six steps. What’s new is the tools: SQL over seventeen years of every province’s waits, and a dashboard anyone can open.`,
  links: [
    ['Wait times for priority procedures', 'https://www.cihi.ca/en/wait-times-for-priority-procedures-in-canada-2025', 'Canadian Institute for Health Information. Fourteen kinds of care, 2008 to 2024. Free for study. Name them when you publish.'],
    ['How the waits are counted', 'https://www.cihi.ca/sites/default/files/document/wait-times-for-priority-procedures-in-canada-2025-meth-notes-en.pdf', 'When a wait starts, and when it ends.'],
  ],
  phases: [
    step('Ask', 'Pick one question and name the person who’ll act on it. “Who’s still waiting longer than before the pandemic?” is a question. “How are wait times?” isn’t.', [
      'Write who it’s for and what they’ll decide',
      'Say what “too long” means, in days, and why that number',
      'Write down what you expect to find. You’ll want it later',
    ], 'a one-paragraph brief', `Three that work:

- For which kinds of care has Alberta caught up, and for which hasn’t it?
- Inside Alberta, does it matter which zone you live in?
- What did the province that waits least do in the same years?`),
    step('Prepare', 'Run the starter. It opens an Excel file that was made for people, with notes under the table and years that overlap.', [
      'Explain every value in the period column before you draw a line through the years',
      'A half-page data note: what one row is, what’s missing, and who isn’t counted',
      'Find the kind of care that’s measured in hours, not days',
      'Decide what to do with “n/a”, and say why',
    ], 'the raw file, untouched, and the data note', 'A wait is counted when it ends. So only people who got the operation are in here. Someone who’s waited two years and still is, isn’t.'),
    step('Process', 'One SQL script that goes from raw to clean, with a reason next to every decision.', [
      'Every filter has a comment that says why',
      'Five checks that pass, two of them your own',
      'One row per place, kind of care and year, with the measures side by side',
      'Delete the clean table and rebuild it in one go',
    ], 'a script anyone can run twice and get the same table', 'Add up the provinces and compare them with Canada. They match to the person, except for one kind of care in one year. Find it. A check like that is worth ten that always pass.'),
    step('Analyze', 'Three findings. Each one has a number, a comparison and a doubt.', [
      'Compare like with like: the same care, the same half of the year',
      'Look at the slowest tenth, not only the middle',
      'For each finding, write the dullest explanation and test it',
      'Drop the finding you’d hate to defend',
    ], 'three sentences with numbers in them, and the queries behind them', 'Alberta’s wait for a knee peaked in 2022 and fell after that. Look at how many people were operated on in those years. When a hospital works through a backlog, it finally treats the people who’ve waited longest, and the typical wait goes up while the queue gets shorter. A bad-looking year can be a good one.'),
    step('Share', 'A dashboard with at most four things on it, and a one-page memo that starts with the answer.', [
      'Every chart’s title says what it shows',
      'Someone finds your main point in ten seconds without help',
      'The memo has the finding, the evidence, what to do, and what you’re not sure of',
      'The dashboard is online and linked from your README',
    ], 'a link and a page', STREAMLIT),
    step('Act', 'Recommend one thing, with a cost and a date to check it.', [
      'One recommendation, not five',
      'What you’d measure. If it works, the typical wait may rise first. Say what you’d watch instead',
      'Write it up with the [case-study template](#portfolio)',
    ], 'the last paragraph of the memo'),
  ],
  rubric: [
    ['Question', '“What’s in the data?”', 'Names who decides and what too long means', 'Also says what would change your mind'],
    ['Data', 'Overlapping years added together', 'One script from raw to clean, with checks', 'Knows who isn’t counted, and what that does to the number'],
    ['Analysis', 'One average per province', 'Compares like with like and shows the slow tail', 'Rules out a dull explanation for each finding'],
    ['Story', 'Every chart you made', 'One page that gets a decision', 'A stranger explains it back correctly'],
  ],
  next: 'Some regions report as well, 62 of them. Do places that do more operations have shorter waits? Before you say yes, think about which of the two causes the other.' };

P['2h'] = { file: 'p2-flu-next-week.ipynb',
  brief: `Every Wednesday in winter, research groups all over the United States send their government a forecast: how many people will be admitted to hospital with flu in each state, this week and the next few. Every one of those forecasts is public, and so is the truth.

The simple rule is “the same as last week”. In the winter of 2025 it was off by 63 people per state. The official forecast, which combines all the groups, was off by 50. Get as close as you can, and say how sure you are.`,
  links: [
    ['The FluSight forecast hub', 'https://github.com/cdcepi/FluSight-forecast-hub', 'Centers for Disease Control and Prevention. Counts, old versions of the counts, and every forecast.'],
    ['This winter’s forecasts, drawn', 'https://www.cdc.gov/flu-forecasting/index.html', 'What the official one looks like for the public.'],
  ],
  phases: [
    step('Ask', 'Decide what you’d hand over on Wednesday, and to whom.', [
      'Two lists: what’s known on Wednesday, and what isn’t yet',
      'Say which is worse, too low or too high',
      'Choose the shape: one number, a range, or the chance of doubling',
    ], 'a one-paragraph brief and the two lists', 'There’s a trap in the first list. The count for last week is known on Wednesday. It’s also wrong.'),
    step('Prepare', 'The starter fetches the counts as they are today, and the counts as they stood on each Wednesday. The second one is what makes this honest.', [
      'A data note: who’s counted, since when, and how much the counts change later',
      'Draw one state’s winter twice: as it was first reported, and as it turned out',
      'Say in one sentence why the first count is nearly always too low',
    ], 'the data note and the drawing', 'In a typical state the first count was later raised by 9%. Hospitals send their forms late, and more of them in the busiest weeks.'),
    step('Process', 'Write your forecast as a function that gets only the table as it stood. Then it can’t peek.', [
      'Counts turned into rates, so that Texas and Vermont can teach each other',
      'Growth over the last one, two and three weeks, in logarithms',
      'A short note on each column: why should it help?',
    ], 'a function that takes a table and returns a number per state'),
    step('Analyze', 'Choose on the winter of 2024. Then score the winter of 2025 once.', [
      'A straight-line model first, then boosted trees',
      'The same model scored twice: on the numbers as they stood, and on the corrected ones',
      'A range meant to hold 9 times in 10. Count how often it does',
      'The official forecast, on the same weeks and states',
    ], 'one table: simple rule, yours, yours with corrected numbers, official', `In our practice winter, a quick model on the corrected numbers was off by 84 people. The official forecast was off by 88. We’d have thought we’d won.

Then we gave it the numbers as they stood on each Wednesday. It was off by 120, worse than saying “the same as last week”, which was off by 98. In the test winter it did better: 50.0 against the official 49.9.`),
    step('Share', 'One page for a hospital manager in one state, who reads it every Thursday.', [
      'This week and next, with their ranges',
      'The usual miss, in people and in percent',
      'Your worst week, drawn, with the reason',
      'Which weeks to distrust',
    ], 'the page', 'Yours will be near the peak. That’s when the last three weeks stop being a guide to the next one.'),
    step('Act', 'Say when to use it and when to phone someone.', [
      'A rule for when not to trust it',
      'How you’d notice it getting worse, and what you’d do',
      'Write it up with the [case-study template](#portfolio)',
    ], 'the recommendation'),
  ],
  rubric: [
    ['Question', '“Predict flu”', 'Says who uses it and which mistake costs more', 'The forecast itself is shaped by that cost'],
    ['Honesty', 'Trained and tested on corrected numbers', 'Gets only what stood there on the Wednesday', 'Shows what the corrections were worth'],
    ['Forecast', 'No better than last week', 'A fifth better, so a miss under 50', 'Level with the official one, with a range that holds'],
    ['Story', 'One error number', 'Shows good weeks and bad ones', 'The reader knows when not to trust it'],
  ],
  next: 'This winter’s round is running until 26 May 2027. Save your forecast every Wednesday before the official one appears, and keep score. A month of that is worth more in an interview than any backtest.' };

P['3h'] = { file: 'p3-hidden-diabetes.ipynb',
  brief: `Diabetes can sit quietly for years. A blood test finds it, but nobody tests everyone. A clinic can send a thousand letters: come in for a free test. Who gets one?

Take 32,041 American adults who said no doctor had ever told them, and then gave blood. For 1,189 of them the test said otherwise. Work out who, from things you could ask at a pharmacy counter. Doctors have a test with seven questions for exactly this. You’ll compare yours with it.

This is a study project, not a medical tool. Nobody should learn from your page whether they have diabetes.`,
  links: [
    ['NHANES', 'https://wwwn.cdc.gov/nchs/nhanes/', 'The health survey of the US government, 2007 to 2023. Public, without names.'],
    ['The official risk test', 'https://www.niddk.nih.gov/-/media/Files/Health-Information/Health-Professionals/Diabetes/am-i-at-risk/Diabetes-Risk-Test-PDF_508_1.pdf', 'Seven questions with points. Five or more means get tested.'],
  ],
  phases: [
    step('Ask', '“Who’ll get diabetes?” can’t be answered with this. “Who has it now, and hasn’t been told?” can.', [
      'Choose a reader: the person who sends the letters, or a pharmacist with a clipboard',
      'Write which mistake is worse, and what a letter does to someone who’s fine',
      'List what you may ask, and what you can’t',
    ], 'a one-paragraph brief'),
    step('Prepare', 'The starter joins five small files for each of seven survey rounds.', [
      'A data note: who’s asked, who’s left out, and why the sample says 3.7% and the country 2.5%',
      'Find the column that vanishes in the last round, and decide what to do',
      'Say when you need the survey weights and when you don’t',
    ], 'the data note', 'They ask older people and minorities more often than their share, on purpose, so that small groups aren’t lost. For a number about the country you have to undo that.'),
    step('Process', 'Only what the letter-sender could know.', [
      'The blood value is out, and so is everything that follows from a diagnosis',
      'Gaps filled in a way you can defend',
      'Learn on 2007 to 2018, test on 2021 to 2023',
    ], 'a table that’s ready for a model', 'Would you ask people for their income? Their group? You can use a column to check your model without putting it in.'),
    step('Analyze', 'Two yardsticks: the average, and the official points.', [
      'A logistic model on the same questions first, then add the waist, then your best',
      'Calibration, for everybody and for each group',
      'Resample the people to see whether your gain is real',
      'How many letters for each case found',
    ], 'one table of scores, and the table by group', `Letters to a fifth of the people find 47% of the hidden cases with the official points. A plain logistic model with the waist added finds 53%. Our boosted trees found 51%, so the simpler one won.

How sure can you be? With 152 cases in the test, the gain came out anywhere between 2 points worse and 10 better. And look at the groups: ours said 3.3% for Mexican Americans, and it was 6.0%. Those are the people who wouldn’t have got a letter.`),
    step('Share', 'One picture and one sentence for the person who sends the letters.', [
      'Letters sent against cases found, with the points and your model',
      'One sentence with no jargon in it',
      'Three made-up people, and what your model says about each',
    ], 'the picture, the sentence, the three people'),
    step('Act', 'Turn it into something people can use with a pencil.', [
      'Eight questions with points, and what that costs compared with your model',
      'What you’d have to check before anyone uses it in Alberta',
      'Write it up with the [case-study template](#portfolio)',
    ], 'the recommendation', 'A test that people use beats a model that nobody opens. The official one has survived for years because it fits on one page.'),
  ],
  rubric: [
    ['Question', '“Predict diabetes”', 'Says who gets a letter and what a mistake costs', 'Ends in something a pharmacist could use on Monday'],
    ['Fair test', 'The blood value sneaked in', 'Later years, other people', 'Holds after the pandemic, or fails and you say why'],
    ['Model', 'Accuracy, which is 97% if you say “nobody”', 'Beats the official points, and 5% means 5%', 'Works for every group, or you say for which it doesn’t'],
    ['Story', 'A table of coefficients', 'A picture that says how many letters it takes', 'It fits on one page, with points'],
  ],
  next: 'Canada has its own survey with blood tests, and its own points test, called CANRISK. The survey isn’t open to everyone, but the points are. Score the Americans with the Canadian test. Which one finds more?' };

P['4h'] = { file: 'p4-emergency-waits.ipynb',
  brief: `Alberta’s health service posts how long people are waiting to see a doctor at its emergency rooms. The numbers change every few minutes, and the old ones are gone. For two weeks, you’ll keep them.

Then answer what the page doesn’t: is this normal for a Tuesday night, and what will it be in an hour?

From here on you get a brief and checkpoints instead of steps.

**It’s for people who plan shifts, not for patients.** Nobody should pick a hospital from your page. In an emergency it’s 911, and if you’re not sure, Health Link at 811.`,
  links: [
    ['The posted waits', 'https://www.albertahealthservices.ca/waittimes/waittimes.aspx', 'Alberta Health Services, with an explanation of how they work them out.'],
    ['What you may do with it', 'https://www.albertahealthservices.ca/about/page635.aspx', 'Use it for yourself: yes. Pass it on: only with their written permission.'],
    ['Health Link, 811', 'https://www.albertahealthservices.ca/assets/healthinfo/link/index.html', 'Put it on your page.'],
  ],
  phases: [
    step('Ask', 'Someone plans how many doctors are on next month. What would they do with this?', [
      'The question in one sentence, with what “a long wait” means',
      'Which mistake is worse, and by how much',
    ], 'a one-paragraph brief', 'Longer than usual for this place and hour, or longer than three hours? The first finds the bad nights. The second finds the big hospitals, every night.'),
    step('Prepare', 'Start collecting tonight. A round you don’t save is gone. While yours come in, build on the two made-up weeks in the starter.', [
      'The collector runs somewhere that stays on, and starts again by itself',
      'You get a message when a day has fewer than 270 rounds out of 288',
      'You’ve read what the number is, and what it isn’t',
      'The folder with the raw files stays out of your public repo',
      '**Checkpoint after one day:** open the log. How many rounds are missing, and why?',
    ], 'raw files, a log with its gaps, and a data note', 'It isn’t a measurement. They work it out from how many people wait and how many can be seen in an hour. So when a doctor starts a shift, the wait drops before anybody has been seen.'),
    step('Process', 'Turn each day into one small table, every night, without you.', [
      'Words such as “Closed” are kept apart from numbers, and from gaps',
      'A daily job that can run twice without doubling anything',
      'Checks: one number per door and round, no wait over a day, every door there each time',
      '**Checkpoint after three days:** delete one day’s table and let the job rebuild it',
    ], 'a clean table that passes its checks', 'One hospital sends two waits in one row, one for children and one for everybody else, glued together with a semicolon in brackets. The collector takes them apart. Read how.'),
    step('Analyze', 'What’s usual, for each door, hour and kind of day. Then the forecast, an hour ahead.', [
      'Three findings, each with a range',
      'Test the dull explanations: one bad night, a holiday, a hospital that takes the hardest cases',
      'Train on the first days, test on the last ones, never split by row',
      '**Checkpoint:** compare with “it stays as it is now”',
    ], 'three findings and one table of scores', `We watched the real page for an hour one evening. A wait moved by 9 minutes from one round to the next, and “it stays as it is now” was typically off by half an hour only thirty minutes later. These numbers jump about, and part of your job is to say how much of that is noise.

On the made-up weeks this rule wins, by two minutes: what’s usual an hour from now, plus three quarters of how far from usual it is now. Does it win on the real ones?`),
    step('Share', 'A board a planner can read from across a room, and one page on what you learned.', [
      'Every door: the wait now, what’s usual, where it’s heading, and how sure you are',
      'The line about 911 and 811, where nobody can miss it',
      'What’s public runs on the made-up weeks and says so. The real waits stay on your computer until the health service says yes in writing',
    ], 'a dashboard and a memo'),
    step('Act', 'Recommend one change, and say how they’d know within a month if it worked.', [
      'One door and one part of the week, not “shorter waits”',
      'What to measure before and after, and what else could explain a change',
      'Write it up with the [case-study template](#portfolio)',
    ], 'a recommendation and a test plan', 'The posted number can fall without anyone being seen sooner, because it’s worked out from who’s on shift. What else would you want to measure? You may not be able to get it. Ask for it anyway.'),
  ],
  rubric: [
    ['Question', '“What’s the wait?”', 'Names who decides and what long means', 'Also says what would change your mind'],
    ['Pipeline', 'Ran once, on your laptop', 'Runs every day and checks itself', 'Recovers alone after a missed day'],
    ['Analysis', 'Averages only', 'Compares each place with its own usual, with ranges', 'Rules out a rival explanation'],
    ['Forecast', 'Split by row, so it’s seen the answer', 'Beats “as it is now” on days it never saw', 'Knows when it doesn’t know'],
    ['Story', 'A ranking of hospitals', 'One page that gets a decision', 'A planner asks for next month’s'],
  ],
  next: 'Leave the collector on until the first big snowstorm or the peak of the flu. Then see how far your idea of “usual” holds, and whether your page noticed. For project 6, take project 3 or 5, or write to the health service first.' };

P['5h'] = { file: 'p5-ask-the-label.ipynb',
  brief: `Every prescription medicine has an official label: what it’s for, how it’s taken, what it mustn’t meet. Twelve common ones come to more than 100,000 words. Build something that answers a question about them and shows the sentence it came from, so people can check.

Anyone can make a demo that answers one question nicely. You’ll be judged on forty, with a number for each kind of failure.

**It’s for people who work with medicines, not for patients.** It never answers from the model’s own memory, and it never tells anyone what to do with their own medicine.`,
  links: [
    ['Drug labels, openFDA', 'https://open.fda.gov/apis/drug/label/', 'American labels, open to programs.'],
    ['Drug Product Database', 'https://health-products.canada.ca/dpd-bdpp/', 'Health Canada. The Canadian documents, as PDFs. They differ in places.'],
  ],
  phases: [
    step('Ask', 'Decide what’s worse here: no answer, or a wrong one.', [
      'Who it’s for, and what they do today without it',
      'What it should say when the label doesn’t have the answer',
      'What it should say when the label has it and the question is still for a pharmacist',
    ], 'a one-paragraph brief', 'One of the twelve is taken once a week. Its label says that people who took it every day by mistake have died. For this project, a wrong answer isn’t a bad score.'),
    step('Prepare', 'The starter fetches twelve labels and cuts them into sections. Add a thirteenth of your own.', [
      'Read one whole label. Yes, all of it',
      'Forty test questions with their sections, written before you build anything',
      'At least five that aren’t in there, and five that are and still mustn’t be answered',
      '**Checkpoint:** someone else can answer three of your questions using only the section you gave',
    ], 'the test set', 'Ask the way people talk. “Glandular fever” is a harder and better question than “mononucleosis”, and “dye for a scan” than “iodinated contrast”.'),
    step('Process', 'Cut the sections into pieces that make sense on their own.', [
      'Every piece carries its medicine, section and the label’s own number, such as 5.9',
      'Brand names and generic names lead to the same place',
      'You’ve read twenty random pieces and could tell what each is about',
    ], 'a table of pieces'),
    step('Analyze', 'Change one thing at a time and rerun the forty questions.', [
      'Word search first. That’s the score to beat',
      'Then meaning, both, and only the medicine the question names',
      '**Checkpoint:** the right numbered part is in the top five for at least 85% of your questions, before you let a model write anything',
      'How much, how often and with what are quoted word for word. The starter has the checks',
    ], 'a table: what you changed, right part found, right answer, wrongly refused, wrongly answered', 'On the starter’s eight questions, word search over whole sections finds 6, and search by meaning over pieces of about 130 words finds all 8. That sounds finished. It isn’t: a section can run to thousands of words. Ask for the numbered part, 5.9 and not “Warnings”, and score again.'),
    step('Share', 'A page with one box. The sentence from the label first, then a line in plain words.', [
      'The medicine, the section and the date of the label are on every answer',
      'It says no in a useful way, and points to a pharmacist',
      'If the writer isn’t good enough yet, ship the search. The right section beats a wrong answer',
    ], 'a working page, and one page about how good it is'),
    step('Act', 'Say who may use it, and for what.', [
      'Every wrong answer that’s left, listed one by one. A percentage isn’t enough here',
      'What it costs per hundred questions, and what happens when a label changes',
      'Write it up with the [case-study template](#portfolio)',
    ], 'the recommendation'),
  ],
  rubric: [
    ['Question', '“A chatbot for medicines”', 'Names the reader and what a wrong answer costs', 'Built around when it should refuse'],
    ['Test set', 'Ten questions in the label’s own words', 'Forty in people’s words, with both kinds of refusal', 'A pharmacist or nurse checked them'],
    ['Search', 'One setting, no score', 'Right part in the top five 85% of the time', 'Shows what each change was worth'],
    ['Answers', 'Sounds right', 'Every dose is quoted, every number is in the section', 'You can list every wrong answer that’s left'],
    ['Story', 'A demo', 'A table of failures by kind', 'The reader knows when to ask a person'],
  ],
  next: 'Labels change, and each new version replaces the old one. Fetch them again next month and have your tool say what’s different. Somebody in every hospital does that by hand.' };
})();
