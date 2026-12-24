/* The six projects and the capstone. Titles, data, hours and branches live in js/outline.js; the briefs, steps and marking tables are here. */
(function () {
  const P = COURSE.projects;
  const step = (n, text, tasks, hand, hint) => ({ n, text, tasks, hand, hint });

P['1'] = { file: 'p1-calgary-311.ipynb',
  brief: `Residents of Calgary contact the city about half a million times a year, for example because of a pothole, a broken garbage cart or a noisy neighbour. These service requests are public data.

In this project you help the person who plans the work teams for next year. You find out what residents ask for and how long they wait. You present your results in a dashboard and a one-page report.

The project has the same six steps as Google’s data analytics capstone. The tools are new: you load the data from an API, analyse it with SQL and publish a dashboard online.`,
  links: [
    ['311 service requests', 'https://data.calgary.ca/d/iahh-g8bj', 'Updated continuously. There were 494,183 requests from December 2025 to November 2026.'],
    ['Residents by community', 'https://data.calgary.ca/d/jtpc-xgsh', 'The last complete count is from 2019.'],
    ['Communities and sectors', 'https://data.calgary.ca/d/jd78-wxjp', ''],
  ],
  phases: [
    step('Ask', 'Choose one question, and decide who will use the answer. “Which services are becoming slower?” is a good question. “What trends are there?” is too general.', [
      'Write down who the result is for and what they have to decide',
      'Define what “slow” means in days, and give a reason',
      'Write down what you expect to find, so that you can compare it later',
    ], 'a short description of your question, in one paragraph', `Examples of good questions:

- Which services became slower during the year, and is the only reason that there were more requests?
- For the same service, do people in some parts of the city wait longer?
- How much of the work follows the calendar, such as snow removal or cutting grass?`),
    step('Prepare', 'Run the starter notebook. It downloads one year of requests, month by month, and compares the number of rows with the city’s own count.', [
      'Check that your number of rows matches the city’s count',
      'Write half a page about the data: what one row is, what is missing and which residents may not use 311',
      'Look at the `status` column and decide what to do with duplicates, which are about 1% of the rows',
      'Find one service for which “closed” does not mean that the work is finished',
    ], 'the original files without changes, and your notes about the data', 'Look at the complaints about long grass and calculate how many days it takes until they are closed. Half of them are closed on exactly day 31. This suggests that they are closed automatically and not when the work is done.'),
    step('Process', 'Write one SQL script that turns the raw data into a clean table. Explain each decision in a comment.', [
      'Every filter has a comment with the reason',
      'There are five checks, including two of your own, and all of them pass',
      'The population is joined by the name of the community and not by its code',
      'You can delete the clean table and create it again with one command',
    ], 'a script that gives the same table every time it runs', 'Four community codes in the population file belong to different communities. If you join on the code, the numbers are wrong, but there is no error message.'),
    step('Analyze', 'Find three results. For each one, give a number, a comparison and one reason why it could be wrong.', [
      'Compare similar things, such as the same service or the same month',
      'Use the median and the slowest 10% instead of the average',
      'For each result, think of the simplest explanation and test it',
      'Leave out a result if you cannot defend it',
    ], 'three sentences with numbers, and the queries behind them', 'If people in a community seem to wait longer, they may only ask for services that take longer. Calculate how long each kind of request usually takes, and compare each community with that.'),
    step('Share', 'Create a dashboard with no more than four elements and a one-page report that begins with the answer.', [
      'The title of each chart says what it shows',
      'Someone else can find your main result within ten seconds',
      'The report contains the result, the evidence, a recommendation and the limits',
      'The dashboard is online, and your README links to it',
    ], 'a link to the dashboard and a one-page report', 'The starter notebook contains a small [Streamlit](https://docs.streamlit.io/deploy/streamlit-community-cloud) app. Public apps are hosted for free. Use a summary table for it and not all half a million rows.'),
    step('Act', 'Recommend one action. Include its cost and a date on which its effect should be checked.', [
      'There is one recommendation and not several',
      'You explain what should be measured and when the result will be known',
      'You have described the project with the [case-study template](#portfolio)',
    ], 'the last paragraph of your report'),
  ],
  rubric: [
    ['Question', 'The question is very general, such as “what is in the data?”', 'It says who will decide something and what “slow” means', 'It also says which result would lead to a different decision'],
    ['Data', 'The file was edited by hand', 'One script turns the raw data into a clean table and checks it', 'It also finds and handles an error in the city’s data'],
    ['Analysis', 'Only totals and averages', 'Similar things are compared, and the slowest cases are shown', 'A simple alternative explanation is tested for each result'],
    ['Presentation', 'All charts are shown', 'One page that helps someone decide', 'A person who does not know the project can explain the result correctly'],
  ],
  next: 'Load the data of the year before and check which of your three results you find again. If a result appears only once, it may have been chance. Mention this in your report.' };

P['2'] = { file: 'p2-power-demand.ipynb',
  guess: { q: 'How much power does Alberta use on a cold day, a mild one and a hot one? Draw it before you look at any data. The dot is real.',
    curve: { xs: ['−30', '−25', '−20', '−15', '−10', '−5', '0', '5', '10', '15', '20', '25'], ys: [11194, 11139, 10944, 10782, 10435, 10299, 10064, 9648, 9199, 9304, 9793, 10539], lo: 6000, hi: 14000, step: 2000, nudge: 200, given: 7, unit: '', x: 'Average temperature that day, °C', y: 'Average power use, MW' },
    say: (g, off) => `You were about ${off.toLocaleString()} MW off on average. ` + (g[0] > 11900 ? 'You expected more from the cold: a day at −30° takes only a sixth more power than one at 5°. One reason: most homes here heat with gas. ' : g[0] < 10500 ? 'The cold takes more than you drew: a day at −30° needs a sixth more power than one at 5°. ' : 'You had the cold about right. ') + (g[11] - g[8] > 500 ? 'And you saw it coming that heat needs power too: a day that averages 25° takes as much as one at −10°. ' : 'The surprise is on the right: a day that averages 25° takes as much power as one at −10°. ') + 'So a straight line won’t do for your forecast.',
    from: 'Averages of 2,039 days, January 2020 to July 2025. Power from the Alberta Electric System Operator, temperature from Environment Canada, average of Calgary and Edmonton.' },
  brief: `The operator of Alberta’s power grid needs to know in advance how much electricity will be used. If the forecast is too low, expensive power has to be bought at the last minute. If it is too high, power plants are paid although they are not needed.

In this project you forecast the demand for each hour of the next day. The forecast is made at noon on the day before.

A simple rule is “the same as this hour last week”. In the last twelve months of the data, it had an average error of 321 MW, which is about 3%. Your forecast should be better, and it should say how certain it is.`,
  links: [
    ['Hourly demand and price since 2020', 'https://www.aeso.ca/market/market-and-system-reporting/data-requests/', 'From the Alberta Electric System Operator. The starter notebook downloads the file.'],
    ['Hourly weather', 'https://climate.weather.gc.ca/historical_data/search_historic_data_e.html', 'The measured weather, from Environment Canada.'],
    ['Old weather forecasts', 'https://open-meteo.com/en/docs/previous-runs-api', 'The weather forecasts as they were made on the day before.'],
  ],
  phases: [
    step('Ask', 'Decide what you will deliver at noon, and who will use it.', [
      'Make two lists: what is known at noon and what is not known yet',
      'Say which error is worse, a forecast that is too low or one that is too high',
      'Choose the form of the result: 24 numbers, 24 ranges or one warning',
    ], 'a short description in one paragraph, and the two lists', 'At noon you know only the first half of the current day. For most hours of tomorrow, you therefore cannot use “the same hour on the day before”.'),
    step('Prepare', 'The starter notebook downloads the demand, the measured weather and the weather forecasts from the day before. You need the old forecasts, because the real weather of tomorrow is not known at noon.', [
      'Write notes about the data: gaps, changes to daylight saving time and unusual days',
      'Plot two weeks in January and two weeks in July',
      'Plot the demand against the temperature and describe the shape',
    ], 'your notes and three charts', 'The shape is a V. Demand is higher when it is cold and when it is hot, and lowest between 10 and 15 degrees. A straight line would suggest that the temperature has no effect.'),
    step('Process', 'Create the columns for your model. Use only information that was available at noon on the day before.', [
      'The check for future information in the notebook finds no problems',
      'Alberta’s public holidays are included',
      'The temperature comes from the forecast and not from the measurement',
      'You have written down for each column why it should help',
    ], 'a table of columns that passes the check'),
    step('Analyze', 'Choose your model with the data before August 2024. Then test it once on the last twelve months.', [
      'Begin with a linear model and then try boosted trees',
      'Choose the settings by moving forward in time',
      'Calculate a range that should contain 90% of the values, and check how often it does',
      'Calculate how much the weather forecast improves the result, in megawatts',
    ], 'a table that compares the simple rule, the linear model and the trees, with and without weather', `Predict the *change* compared with last week and not the demand itself. Our own simple version, boosted trees with twelve columns, had an average error of 166 MW (1.6%). Without the weather, it was 217 MW. With the measured temperature, which you would not know in advance, it was 159 MW.

The 90% range contained only 69% of the values, because the last year was different from the years before. Use the most recent months you are allowed to look at to make the range wider.`),
    step('Share', 'Create one page for a person who looks at it every day at noon.', [
      'It shows the forecast for tomorrow with its range',
      'It gives the usual error in megawatts and in percent',
      'It shows your worst week and explains the reason',
      'It says on which days the forecast is less reliable',
    ], 'the page', 'In our version, the worst week was the week of New Year’s Day.'),
    step('Act', 'Explain when the forecast can be used and when a person should check it.', [
      'Write a rule for when the forecast should not be trusted',
      'Explain how you would notice that it is becoming worse and what you would do',
      'Describe the project with the [case-study template](#portfolio)',
    ], 'the recommendation'),
  ],
  rubric: [
    ['Question', 'The question is only “predict the demand”', 'It says who uses the forecast and which error is more expensive', 'The forecast itself takes this cost into account'],
    ['Fair test', 'The model uses information that was not known at noon', 'It passes the check and is tested on a later year', 'It shows separately what the weather and the model contribute'],
    ['Forecast', 'It is not better than last week’s value', 'The error is a third smaller, below 215 MW', 'The error is almost half as large, and the range is reliable'],
    ['Presentation', 'There is only one number for the error', 'Good and bad days are shown', 'The reader knows when not to trust the forecast'],
  ],
  next: 'The file also contains the hourly prices. They are harder to predict, because most of the money is made in a few evening hours. This is the project of the [finance and energy specialization](#d-fin).' };

P['3'] = { file: 'p3-chance-quality.ipynb',
  brief: `In football, “expected goals” describes how likely it is that a shot becomes a goal. Clubs and television use this number to judge how good a chance was.

In this project you build such a model from every shot of one Premier League season. Then you test whether it still works about seven years later, with other players, at two World Cups. At the end you compare it with the model of StatsBomb, a professional data company.`,
  links: [
    ['StatsBomb open data', 'https://github.com/statsbomb/open-data', 'Free for study. If you publish your work, name them as the source and show their logo.'],
    ['Soccermatics, lesson on expected goals', 'https://soccermatics.readthedocs.io/en/latest/lesson2/introducingExpectedGoals.html', 'Another introduction to the topic.'],
  ],
  phases: [
    step('Ask', 'Choose a question that data can answer. “Who deserved to win?” is not one. “How often does an average player score from this position?” is.', [
      'Choose your reader: a coach, a scout or a fan',
      'Write down what this person would do differently with the answer',
      'Decide which shots you leave out, and why',
    ], 'a short description in one paragraph'),
    step('Prepare', 'The starter notebook loads 9,908 shots from 380 matches and the two World Cups. The data includes the positions of the goalkeeper and the defenders.', [
      'Write notes about the data: which players and matches are included and which are not',
      'Find out which columns were judged by a person',
      'Find one shot that looks wrong and check it',
    ], 'your notes about the data', 'The data comes from one men’s league ten years ago. Goalkeepers, balls and playing styles have changed since then.'),
    step('Process', 'Calculate useful numbers from the position of each shot.', [
      'Check your calculation: from the penalty spot, the distance is 11.0 metres and the angle to the goal is 36.9 degrees',
      'Do not use columns that are only known after the shot',
      'Split the data by date, so that complete matches stay together',
    ], 'a table that is ready for a model', 'Two shots in the same match have the same goalkeeper, the same referee and the same weather. If one is in the training data and the other in the test data, the test result is too good.'),
    step('Analyze', 'Compare your model with three others: the average, a model with only distance and angle, and the number from StatsBomb.', [
      'Begin with logistic regression and then try to improve it',
      'Draw the calibration for all three samples',
      'Resample complete matches to check whether an improvement is more than chance',
      'Explain which information StatsBomb has that your model does not',
    ], 'a table with the results for three samples, and a calibration plot', `These are the log losses on the matches in spring, where lower is better: 0.327 for the average, 0.290 for distance, angle and headers, 0.283 with all columns in the starter notebook and 0.271 for StatsBomb. A result below 0.285 is good.

When we resampled the matches, the improvement from the additional columns was between 0.000 and 0.015. One spring does not contain enough data for a more precise answer.`),
    step('Share', 'Create one picture and one sentence for a coach.', [
      'Draw a map of the pitch that shows how good the chances are, with headers separately',
      'Write one sentence without technical terms',
      'Show three real shots and the prediction of your model for each',
    ], 'the picture, the sentence and the three shots'),
    step('Act', 'Recommend something the team can practise.', [
      'Suggest one change and estimate how many goals per season it is worth',
      'Say what this data cannot tell you',
      'Describe the project with the [case-study template](#portfolio), name StatsBomb and show its logo',
    ], 'the recommendation', 'Count the shots from outside the penalty area and calculate how many goals they were worth. Then calculate what would happen if one in five of them became a pass into the area. Say which part of this is an assumption.'),
  ],
  rubric: [
    ['Question', 'The question is “who deserved to win?”', 'It says what the number means and who would use it', 'It leads to something the team can practise'],
    ['Fair test', 'The shots are split at random', 'The test uses later, complete matches', 'It also covers the World Cups and explains the differences'],
    ['Model', 'Only the accuracy is given, which is 90% if you always predict “no goal”', 'It is better than distance and angle, and its probabilities are correct', 'It explains the difference to StatsBomb’s number'],
    ['Presentation', 'A table of coefficients', 'A map that a coach understands quickly', 'The coach would like to see more'],
  ],
  next: 'If you prefer cricket, [Cricsheet](https://cricsheet.org/) contains every ball of thousands of matches. A similar question is how many runs an average batter would have scored from the same balls.' };

P['4'] = { file: 'p4-late-buses.ipynb',
  brief: `Calgary Transit publishes the live positions of its buses, but it does not keep the old ones. In this project you collect them yourself for two weeks. For this you build a pipeline that runs on its own.

Then you predict whether a bus will be late. The city also publishes a prediction. It is good ten minutes in advance but less reliable twenty minutes in advance, so this is where you can try to do better.

From this project on, the instructions are shorter. You get checkpoints at which you test your own work.`,
  links: [
    ['When buses are expected, live', 'https://data.calgary.ca/d/gs4m-mdc2', 'Trip updates. New data about every 30 seconds.'],
    ['Where buses are, live', 'https://data.calgary.ca/d/am7c-qe3u', 'Vehicle positions.'],
    ['Detours and closures, live', 'https://data.calgary.ca/d/jhgn-ynqj', 'Service alerts.'],
    ['The timetable', 'https://data.calgary.ca/d/npk7-z3bj', 'It is replaced every few weeks, so save a copy with the date.'],
  ],
  phases: [
    step('Ask', 'Decide whether your result is for passengers or for the control room. They need different answers.', [
      'Write your question in one sentence and define what “late” means',
      'Say which error is worse, and by how much',
    ], 'a short description in one paragraph', 'If you tell a passenger that the bus is late and it is not, they miss it. If you tell the control room that everything is fine and it is not, nobody reacts. The same model therefore needs two different cut-offs.'),
    step('Prepare', 'Begin to collect the data as soon as possible, because you cannot get missing minutes back later.', [
      'The collector runs on a computer that is always on and restarts by itself after an error',
      'You get a message if a day has fewer than 1,300 minutes of data',
      'A copy of the timetable with its date is stored with the data',
      '**Checkpoint after one day:** open the log and find out how many minutes are missing and why',
    ], 'the original files, a log with the gaps and your notes about the data', 'The live data sometimes contains errors. On the evening on which we wrote this project, some files were incomplete, all predicted times were one day ahead and the clocks of the buses showed the year 1989. The collector in the starter notebook can handle all three problems, so look at how it does this.'),
    step('Process', 'Every night, turn the data of the day into one small table of arrivals. This should happen automatically.', [
      'Define a rule for the time at which a bus really arrived, and estimate how accurate it is',
      'The daily job can be repeated without creating duplicates',
      'Add checks: every trip is in the timetable, no bus is six hours late and the number of rows is similar to the day before',
      '**Checkpoint after three days:** delete the table of one day and let the job create it again',
    ], 'a clean table that passes its checks', 'When a bus has passed a stop, the stop disappears from the live data. The last prediction before this moment is therefore very close to the real arrival time.'),
    step('Analyze', 'First describe where, when and by how much buses are late. Then predict the delay twenty minutes in advance.', [
      'Find three results and give a range for each',
      'Test simple explanations, such as snow, one bad day or a timetable that is too tight',
      'Train on the first days and test on the last ones, and never split the rows at random',
      '**Checkpoint:** compare your model with “as late as it is now” and with the city’s prediction',
    ], 'three results and a table that compares the predictions', 'We tested this with one hour of data. Twenty minutes in advance, the city’s prediction had a typical error of 2.3 minutes, and “as late as it is now” had 2.6 minutes. Ten minutes in advance, the errors were 1.7 and 2.0 minutes. Our simple model was not better than the city’s prediction, because one hour of data is not enough. This is why you collect two weeks.'),
    step('Share', 'Create a simple display for passengers and one page for the control room.', [
      'The display shows the route, the stop, whether the bus will probably be late and how often this was right',
      'The page shows which routes are affected, when, and what should be checked first',
    ], 'a dashboard and a one-page report'),
    step('Act', 'Recommend one change, and explain how to find out within a month whether it worked.', [
      'Choose one route or one time of day instead of “improve reliability”',
      'Say what should be measured before and after, and what else could explain a difference',
      'Describe the project with the [case-study template](#portfolio)',
    ], 'a recommendation and a plan for testing it', 'If one route is changed, compare it with a similar route that stays the same. Lesson 3.3 explains this method.'),
  ],
  rubric: [
    ['Question', 'The question is only “how late are buses?”', 'It says who will decide something and what “late” means', 'It also says which result would lead to a different decision'],
    ['Pipeline', 'It ran once on your laptop', 'It runs every day and checks its results', 'It continues by itself after a missed day'],
    ['Analysis', 'Only averages', 'Similar things are compared, with ranges', 'Another explanation is tested and ruled out'],
    ['Prediction', 'The rows are split at random, so the test is too easy', 'It is better than “as late as now” on new days', 'It is better than the city’s prediction twenty minutes in advance'],
    ['Presentation', 'All charts are shown', 'One page that helps someone decide', 'A person who does not know the project can explain the result correctly'],
  ],
  next: 'Let the collector continue during a snowstorm. Then find out how much worse your model becomes and whether you would have noticed. This is good preparation for project 6.' };

P['5'] = { file: 'p5-ask-the-filings.ipynb',
  brief: `A financial analyst has two annual reports with 320 pages and a phone call in one hour. In this project you build a tool that answers questions about these reports and names the page, so that the analyst can check the answer.

It is easy to build a demo that answers one question well. The important part of this project is to measure the quality with forty questions and to find out which kinds of errors occur.`,
  links: [
    ['Enbridge, annual report for 2025', 'https://www.sec.gov/Archives/edgar/data/895728/000119312526049810/enb-20251231.htm', 'Published on 13 February 2026.'],
    ['CPKC, annual report for 2025', 'https://www.sec.gov/Archives/edgar/data/16875/000001687526000008/cp-20251231.htm', 'Published on 26 February 2026.'],
    ['EDGAR, search any company', 'https://www.sec.gov/edgar/search/', 'Programs may use it if they identify themselves.'],
    ['SEDAR+, Canadian filings', 'https://www.sedarplus.ca/', 'Automatic downloads are not allowed. Download the PDF yourself.'],
  ],
  phases: [
    step('Ask', 'Decide which is worse for your users: no answer or a wrong one.', [
      'Say who the tool is for and how they find the information today',
      'Decide what the tool should say when the report does not contain the answer',
    ], 'a short description in one paragraph', 'In a financial report, a wrong number is much worse than no answer. The tool should therefore say “I can’t find that” rather than guess.'),
    step('Prepare', 'The starter notebook downloads both reports and divides them into pages. Add the report of a third company.', [
      'Look at five pages with tables and check whether their columns are still readable',
      'Write forty test questions with the correct pages before you build anything',
      'At least five questions should have no answer in the reports, and five should compare the companies',
      '**Checkpoint:** another person can answer three of your questions with only the page you named',
    ], 'the test questions', 'Write the questions in the words of an analyst and not in the words of the report. “How much of each dollar earned was spent on running the railway?” is a better test than “What was the operating ratio?”'),
    step('Process', 'Divide the pages into passages that can be understood on their own.', [
      'Each passage contains the company, the section and the page number',
      'Tables keep their headings',
      'You have read twenty passages chosen at random and understood what they are about',
    ], 'a table of passages'),
    step('Analyze', 'Change one thing at a time and repeat the forty questions after each change.', [
      'Begin with a keyword search as the baseline',
      'Then try embeddings, a combination of both, and a filter for the company named in the question',
      '**Checkpoint:** for at least 85% of your questions, the right page is among the first five results. Only then add a language model',
      'Every number in an answer appears on the page that is named. The starter notebook contains this check',
    ], 'a table with each change and its effect on the search and the answers', 'With the eight example questions in the starter notebook, a keyword search over complete pages finds the right page for 5 of them. Embeddings with passages of about 130 words find 7. For the last one, the search would need to know that the cost of “running the railway” is called the operating ratio.'),
    step('Share', 'Create a page with one text box. It shows the answer, the page number and the sentence it is based on.', [
      'The source can be opened with one click',
      'If there is no answer, the page says what it searched for and where the reader could look',
      'If the written answers are not reliable enough yet, publish only the search',
    ], 'a working page, and one page about its quality'),
    step('Act', 'Explain who may use the tool, and for what.', [
      'Say for which questions it is reliable and for which it is not, with numbers',
      'Calculate the cost per hundred questions',
      'Describe the project with the [case-study template](#portfolio)',
    ], 'the recommendation'),
  ],
  rubric: [
    ['Question', 'The goal is “a chatbot for PDF files”', 'It says who the reader is and what a wrong answer costs', 'The design is based on when the tool should not answer'],
    ['Test questions', 'Ten questions in the words of the report', 'Forty questions in the words of the reader, with pages and without answers', 'Another person has checked them and agrees with nine out of ten'],
    ['Search', 'One setting without a measurement', 'The right page is among the first five results for 85% of the questions', 'The effect of each change is shown'],
    ['Answers', 'They sound right', 'Every number appears on the named page', 'Fewer than 5% are wrong, and you can show which ones'],
    ['Presentation', 'Only a demo', 'A table of errors by type', 'The analyst knows when to read the report instead'],
  ],
  next: 'Let the tool compare last year’s report with this year’s and describe what has changed. Analysts often need this.' };

P['6'] = {
  brief: `In this project you take project 3, 4 or 5 and make it available to other people. Someone who does not know you should be able to use it at any time, and you should notice a problem before your users do.

You get only a short description and the assessment table. The methods you need are in lessons 7.1, 7.2 and 7.3.`,
  links: [
    ['Streamlit Community Cloud', 'https://docs.streamlit.io/deploy/streamlit-community-cloud', 'Free for public apps. They pause after 12 hours without visitors and start again when someone opens them.'],
    ['GitHub Actions, on a schedule', 'https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/events-that-trigger-workflows#schedule', 'Free for public repositories. Suitable for a nightly job.'],
    ['GitHub Pages', 'https://docs.github.com/en/pages', 'Suitable for results that change once a day. The page is always available.'],
    ['Model cards, the paper', 'https://arxiv.org/abs/1810.03993', ''],
  ],
  phases: [
    step('Ask', 'Describe what your project does, who it is for and what happens to the users if it is not available.', [
      'Write one sentence that everyone understands',
      'Decide whether predictions are made every night, on request or on the device, and choose the simplest option that works',
    ], 'the sentence and your decision', 'For most projects, a nightly job that writes its results to a page is enough. Then you don’t need a server, and there is nothing to pay.'),
    step('Prepare', 'Prepare the repository so that a colleague can run it without help.', [
      'There is one command for the setup, one to run the project and one to test it',
      'The versions of all libraries are fixed, there are no keys in the repository and the tests run on every push',
    ], 'a repository that works on another computer'),
    step('Process', 'Keep the model, its version and the preparation of the data together.', [
      'The preparation steps are saved with the model',
      'Incorrect input leads to a clear message and not to a crash',
      'Every answer includes the version of the model',
    ], 'version 1 with a tag in Git'),
    step('Analyze', 'Cause errors on purpose, to see what happens.', [
      'Test it with wrong input, without input, with old data and without a connection to the data source',
      'Note what the user saw each time and what you noticed',
      'Practise returning to the previous version and measure how long it takes',
    ], 'a table with each error, what happened and what you changed'),
    step('Share', 'Publish it with a link to a model card.', [
      'The model card says for whom the model works less well, with numbers',
      'Watch three people use it without helping them',
      'Improve what was unclear to at least two of them',
    ], 'the link, the model card and your notes'),
    step('Act', 'Run it for two weeks. Then decide whether to keep it, change it or switch it off.', [
      'An alarm has gone off at least once, even if you caused it yourself',
      'You have kept a short log: what went wrong, when you noticed and how long it took to repair',
      'Describe the project with the [case-study template](#portfolio)',
    ], 'the log and your decision', 'It is fine to switch the project off if you can explain why.'),
  ],
  rubric: [
    ['Useful for others', 'It only works with your help', 'A new user gets a useful result within a minute', 'Someone uses it a second time'],
    ['Monitoring', 'You learn about problems from users', 'An alarm informs you, and you have tested it', 'You can say what changed and when'],
    ['Safe changes', 'Changes are made directly in the live version', 'Tests run on every push, and versions have tags', 'You can return to the old version within five minutes and have practised it'],
    ['Limits', 'They are not mentioned', 'A model card shows the results by group and what the model is not for', 'The app itself says when it is uncertain'],
  ],
  next: 'Write down everything another person would need to know to take over this project permanently.' };

P.C = { file: 'capstone.ipynb',
  brief: `In the capstone you work on a question of your own, from the first idea to the finished result. It shows everything you have learned in the course.

You will probably talk about this project in job interviews, so choose a topic that interests you. A small question with a complete answer is better than a large one that you cannot finish.`,
  links: [
    ['Calgary open data', 'https://data.calgary.ca/', 'Building permits, traffic, trees, budgets and more.'],
    ['Statistics Canada', 'https://www.statcan.gc.ca/en/start', 'Prices, jobs and population.'],
    ['Cricsheet', 'https://cricsheet.org/', 'Every ball of thousands of cricket matches.'],
    ['Google Dataset Search', 'https://datasetsearch.research.google.com/', 'Helps you find data for a question.'],
  ],
  phases: [
    step('Ask', 'Write down three questions, check each of them with the list below and then choose one.', [
      'Someone would do something differently depending on the answer, and you know who',
      'The data exists, you are allowed to use it and you have opened it',
      'There is a simple version that you could finish in a short time if necessary',
      'You have written down which answer would surprise you',
    ], 'one page with the question, the person who needs the answer, the data and the simple version', `Some ideas:

- Which crossings in Calgary should get a traffic light next?
- When will a building permit be approved, and what causes delays?
- How did one change of the rules affect scoring in T20 cricket?
- Do food prices go down as fast as they go up?
- Which insurance claims or complaints should a person check first?
- A question from one of your own jobs, where you know the subject well`),
    step('Prepare', 'Get the data and examine it carefully.', [
      'The licence and the privacy rules are checked and written down',
      'Your notes say who is missing from the data and which columns are unreliable',
      'You have a plan that begins with the simple version and then adds two improvements',
    ], 'your notes about the data and the plan'),
    step('Process', 'Write code that turns the raw data into the final table with one command.', [
      'Checks stop the program if something is wrong',
      'There are tests for the most important parts',
      'A friend can repeat all steps with the help of your README',
    ], 'a repository that runs after a fresh download'),
    step('Analyze', 'First finish the simple version, including an answer. Then improve it.', [
      'There is a simple baseline for comparison',
      'You use one main method that fits the question',
      'You test it with later data, other places or an experiment',
      'You have tested the most likely alternative explanation',
      'Every important number has a range',
    ], 'the answer, how certain it is and what did not work', 'If the result looks too good, check for data leakage first.'),
    step('Share', 'Write a report of four pages, publish something people can use and give a ten-minute talk.', [
      'The report begins with the answer, so that a reader can stop after the first paragraph',
      'There is an app, a page or a dashboard that people can try',
      'You have recorded your talk, watched it and shortened it',
    ], 'three links'),
    step('Act', 'Say what should happen now.', [
      'Give one recommendation, its cost and how its effect can be measured',
      'Say what you would do with more time',
      'Two people have assessed the project with the table below, and you have improved the weakest part',
    ], 'the final version and the two assessments'),
  ],
  rubric: [
    ['Question', 'It is only a topic', 'It is a question to which someone needs the answer', 'The answer led someone to do something differently'],
    ['Data', 'Used without checking', 'Checked, documented and allowed', 'Errors in the data are found and handled'],
    ['Method', 'It is more complicated than necessary', 'It fits the question and is compared with a fair baseline', 'The result also holds in a difficult test'],
    ['Result', 'Only a score', 'An answer with a range and its limits', 'The alternative explanation is ruled out or openly discussed'],
    ['Code', 'One long notebook', 'It runs with one command after a fresh download', 'It runs on its own and reports errors'],
    ['Presentation', 'It needs your explanation', 'People with a different job understand it', 'People can repeat your main result in their own words'],
  ],
  next: 'Send the project to someone who works on this problem, and ask what you could have done better.' };
})();
