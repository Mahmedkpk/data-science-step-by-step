/* The projects of the three streams that aren't in projects.js. Same shape and same learning goals: 1 analysis, 2 forecast,
   3 model, 4 pipeline, 5 answers with sources. Titles, data, hours and branches live in js/outline.js, next to the list of streams. */
(function () {
  const P = COURSE.projects;
  const step = (n, text, tasks, hand, hint) => ({ n, text, tasks, hand, hint });
  const STREAMLIT = 'The starter notebook contains a small [Streamlit](https://docs.streamlit.io/deploy/streamlit-community-cloud) app. Public apps are hosted for free.';

/* ================= Energy and climate ================= */

P['1e'] = { file: 'p1-alberta-carbon.ipynb',
  brief: `More than half of the greenhouse gases that Canada’s large plants report come from Alberta. The government publishes the emissions of each of its 769 plants. In this project you help the person who decides which climate projects get money. You find out where the emissions come from and what has reduced them, and present the results in a dashboard with a map and a one-page report.

The project has the same six steps as Google’s data analytics capstone. The tools are new: you use SQL on twenty years of official reports and publish a dashboard with a map.`,
  links: [
    ['Greenhouse gas reports by plant', 'https://open.canada.ca/data/en/dataset/a8ba14b7-7f23-462a-bdbb-83b0ef629823', 'Government of Canada. 20,685 reports from 2004 to 2024.'],
    ['What the program covers', 'https://www.canada.ca/en/environment-climate-change/services/climate-change/greenhouse-gas-emissions/facility-reporting/overview-2024.html', 'Read this before you compare different years.'],
  ],
  phases: [
    step('Ask', 'Choose one question, and decide who will use the answer. “Which plants reduced their emissions most, and why?” is a good question. “What are the trends?” is too general.', [
      'Write down who the result is for and what they have to decide',
      'Define what “better” means, for example fewer tonnes in total or fewer tonnes per unit produced',
      'Write down what you expect to find, so that you can compare it later',
    ], 'a short description in one paragraph', `Examples of good questions:

- Where did Alberta’s largest reductions come from, and can they be repeated?
- How many plants produce half of all emissions?
- Which towns depend on a plant that will change soon?`),
    step('Prepare', 'Run the starter notebook. It downloads one file and counts the plants in each year. Look at this count first.', [
      'You can explain what happens between 2016 and 2017 without looking at the answer',
      'Write half a page about the data: what one row is, what is missing and which large sources are not included',
      'Your total for 2024 matches the official number',
      'Find a plant whose address does not match its position on the map',
    ], 'the original file without changes, and your notes about the data', 'All plants together produced 43% of Canada’s emissions in 2024. Cars, home heating, farm animals and small oil wells are not included in this data.'),
    step('Process', 'Write one SQL script that turns the raw data into a clean table. Explain each decision in a comment.', [
      'Every filter has a comment with the reason',
      'There are five checks, including two of your own, and all of them pass',
      'Plants are identified by their number, because names and owners change',
      'You can delete the clean table and create it again with one command',
    ], 'a script that gives the same table every time it runs', 'Between 2022 and 2023, the emissions of “conventional oil and gas” go down by 99%, although no plants were closed. Look at the category of these plants in the following year.'),
    step('Analyze', 'Find three results. For each one, give a number, a comparison and one reason why it could be wrong.', [
      'Compare similar things: the same plants, or the same industry with the same name',
      'For every change, separate plants that stayed, plants that are new and plants that closed',
      'For each result, think of the simplest explanation and test it',
      'Leave out a result if you cannot defend it',
    ], 'three sentences with numbers in them, and the queries behind them', 'From 2017 to 2024, the emissions of Alberta’s power plants went down from 46 to 22 million tonnes. In the same years, the total for the province only went down from 159 to 153. The emissions of another industry must have increased. Find out which one and by how much.'),
    step('Share', 'Create a dashboard with no more than four elements and a one-page report that begins with the answer.', [
      'The title of each chart says what it shows',
      'Someone else can find your main result within ten seconds',
      'The report contains the result, the evidence, a recommendation and the limits',
      'The dashboard is online, and your README links to it',
    ], 'a link to the dashboard and a one-page report', STREAMLIT + ' The data contains the position of almost every plant, so you need only one line of code for the map.'),
    step('Act', 'Recommend one action. Include its cost and a date on which its effect should be checked.', [
      'There is one recommendation and not several',
      'You explain what should be measured and when the result will be known',
      'Describe the project with the [case-study template](#portfolio)',
    ], 'the last paragraph of your report'),
  ],
  rubric: [
    ['Question', 'The question is very general, such as “what is in the data?”', 'It says who will decide something and what “better” means', 'It also says which result would lead to a different decision'],
    ['Data', 'The increase in 2017 is treated as real', 'One script turns the raw data into a clean table and checks it', 'It also finds and handles an error in the official data'],
    ['Analysis', 'Only totals and averages', 'Plants that stayed, are new or closed are separated', 'A simple alternative explanation is tested for each result'],
    ['Presentation', 'All charts are shown', 'One page that helps someone decide', 'A person who does not know the project can explain the result correctly'],
  ],
  next: 'The number of tonnes shows which plants are large, but not how clean they are. For power plants, the [grid operator](https://www.aeso.ca/market/market-and-system-reporting/data-requests/) publishes how much electricity each one produced. Use this to calculate the tonnes per megawatt-hour for each plant. You will need these numbers in project 4.' };

P['3e'] = { file: 'p3-wildfires.ipynb',
  brief: `When several wildfires are reported at the same time, the fire service has to decide which one gets a helicopter first. Most fires stay small, but a few of them grow quickly.

In this project you use the 26,869 wildfires in Alberta’s forests since 2006 that were still small when they were first assessed. About one in twenty became large. You predict which ones, using only what was known at that moment. You train the model on the years up to 2020 and test it on the five years after that, in which more land burned than in the fifteen years before.`,
  links: [
    ['Alberta’s wildfires, 2006 to 2025', 'https://open.alberta.ca/opendata/wildfire-data', 'Open Government Licence. A separate file explains all fifty columns.'],
    ['Older years and the shapes of the fires', 'https://www.alberta.ca/wildfire-maps-and-data', 'Data since 1931 that can be shown on a map.'],
  ],
  phases: [
    step('Ask', 'Choose a question that this data can answer. “Where will there be fires next summer?” is not one. “Which of the fires that were just found will become large?” is.', [
      'Choose your reader: the person who sends the aircraft or the person who plans the budget',
      'Say which error is worse, and roughly by how much',
      'Define what “large” means. Alberta uses 4 hectares, but you can choose a different limit',
    ], 'a short description in one paragraph'),
    step('Prepare', 'The starter notebook loads 27,828 fires, including the wind, the temperature and the type of vegetation at the first assessment.', [
      'Write notes about the data: which fires are missing and who recorded the wind',
      'Plot the number of fires per year and the area per year, and explain what the second chart adds',
      'Find one fire that looks wrong and check it',
    ], 'your notes about the data', 'One fire in twelve is larger than 4 hectares, and these fires are responsible for 99.9% of the burned land. An average size is therefore not useful.'),
    step('Process', 'Sort the fifty columns by the time at which their values became known.', [
      'Make three lists: known at the first assessment, known only later, and not sure',
      'Your table contains no column from the second list',
      'Train on the years 2006 to 2020 and test on 2021 to 2025',
    ], 'a table that is ready for a model', 'One column predicts almost perfectly which fires become large: the size when the fire was under control. But this value was recorded days later. This is a typical example of data leakage.'),
    step('Analyze', 'Compare your model with two simple ones: the average, and the size at the first assessment.', [
      'Begin with logistic regression and then try to improve it',
      'Draw the calibration for the later years and check whether 10% still means 10%',
      'Resample complete weeks to check whether an improvement is more than chance',
      'Say which columns are most important and whether this is plausible for a forest fire',
    ], 'a table with the results, and a calibration plot', `These are the log losses for the later years, where lower is better: 0.245 for the average, 0.171 for the size alone, 0.155 with wind, humidity and temperature, and 0.129 for boosted trees with fifteen columns. A result below 0.14 is good.

If you select one fire in twenty, the size alone finds 42% of the fires that became large, and our boosted trees find 49%. When we resampled the weeks, the improvement in log loss was always between 0.032 and 0.054, so it is not due to chance.`),
    step('Share', 'Create one picture and one sentence for the person who sends the teams.', [
      'Draw a map of one difficult week with every small fire, your prediction and which ones became large',
      'Write one sentence without technical terms',
      'Show three real fires by their number and the prediction of your model for each',
    ], 'the picture, the sentence and the three fires'),
    step('Act', 'Recommend a change for the first hour after a fire is reported.', [
      'Suggest one change to the order in which fires are handled, and estimate how many large fires it would have found',
      'Calculate how many false alarms per day this causes in July',
      'Say what this data cannot tell you',
      'Describe the project with the [case-study template](#portfolio)',
    ], 'the recommendation', 'People tried to stop every fire in this data. Your model therefore predicts what happens when a team is sent. It cannot tell you what would happen without a team, so you should mention this.'),
  ],
  rubric: [
    ['Question', 'The question is only “predict wildfires”', 'It says who uses the result and which error is more expensive', 'It leads to a practical change for the next fire season'],
    ['Fair test', 'A column is used that was filled in later', 'The model is trained on early years and tested on later ones', 'It also works in the later years, or you explain why it does not'],
    ['Model', 'Only the accuracy is given, which is 93% if you always predict “small”', 'It is better than the size alone, and its probabilities are correct', 'It explains which columns are important and why'],
    ['Presentation', 'A table of coefficients', 'A map that the fire service understands quickly', 'The fire service would like to use it every day'],
  ],
  next: 'Add the weather of the previous days from the nearest [weather station](https://climate.weather.gc.ca/). Two dry weeks have a large influence on a fire, and this information is not in the data.' };

P['4e'] = { file: 'p4-cleanest-hour.ipynb',
  brief: `In Alberta, electricity comes from gas, wind, sun and other sources, and the mix changes every hour. An electric car that is charged at the right time causes less carbon. The grid operator publishes the current mix and a forecast for wind and sun, but these live values are not kept. In this project you collect them yourself for two weeks. For this you build a pipeline that runs on its own.

Then you predict every evening which four hours of the next day will cause the least carbon.

From this project on, the instructions are shorter. You get checkpoints at which you test your own work.`,
  links: [
    ['What’s making the power, live', 'http://ets.aeso.ca/ets_web/ip/Market/Reports/CSDReportServlet', 'Alberta Electric System Operator. Every power plant, updated about once a minute.'],
    ['Wind and solar forecasts', 'https://www.aeso.ca/grid/grid-planning/forecasting/wind-and-solar-power-forecasting/', 'The next 12 hours and the next 7 days.'],
    ['Every plant, every hour, 2020 to July 2025', 'https://www.aeso.ca/market/market-and-system-reporting/data-requests/', 'Older data that you can use immediately.'],
    ['What you may do with it', 'https://www.aeso.ca/legal/', 'Personal, educational and non-commercial use is allowed if you do not change the files.'],
    ['Old weather forecasts', 'https://open-meteo.com/en/docs/previous-runs-api', 'The wind forecasts from the day before.'],
  ],
  phases: [
    step('Ask', 'Decide whether your result is for one driver or for a company with sixty vans. They need different answers.', [
      'Write your question in one sentence and define what “clean” means',
      'Decide whether you use the average carbon per megawatt-hour or the carbon of the additional electricity, and give a reason',
    ], 'a short description in one paragraph', 'When you charge a car, a power plant has to produce more. This is almost never a wind farm, because wind farms already produce as much as they can. The additional electricity therefore causes more carbon than the average. The average is easier to calculate, so many people use it. Say which of the two you used.'),
    step('Prepare', 'Begin to collect the data as soon as possible, because you cannot get an old forecast later.', [
      'The collector runs on a computer that is always on and restarts by itself after an error',
      'You get a message if a day has fewer than 270 of the 288 measurements',
      'The original files are not changed',
      '**Checkpoint after one day:** open the log and find out how many measurements are missing and why',
    ], 'the original files, a log with the gaps and your notes about the data', 'The live report was made for people and not for programs. After the fourth block, the lists of power plants have no titles. To identify them, add up the capacity of a block and look for the same number in the summary.'),
    step('Process', 'Every night, turn the data of the day into two small tables: what was produced and what was forecast. This should happen automatically.', [
      'Every row of the forecast has two times: when it was made and for which hour',
      'There is a table with the carbon per type of power plant and the source of each number',
      'Add checks: the types add up to the total, no report is stored twice and the time of the report is correct',
      '**Checkpoint after three days:** delete one day and let the job create it again',
    ], 'two clean tables that pass their checks', 'We calculated the carbon with the data from project 1, by dividing the tonnes of each plant by the megawatt-hours it produced. The result is 570 kg for old coal plants that now burn gas and 390 kg for modern gas plants. Some plants also produce heat, so you have to decide how to divide their emissions.'),
    step('Analyze', 'Predict the best four hours of the next day. Measure which part of the possible saving you reach.', [
      'Compare your prediction with two simple rules: always at noon, and the best hours of the day before',
      'Calculate the best possible result, which you would get if you knew the wind and the sun exactly',
      'Split the data by day and not by row',
      '**Checkpoint:** compare the forecast of each evening with the wind that was really measured',
    ], 'three results and a table that compares the predictions', 'We calculated this for one year of older data. At a random time, the average is 310 kg of carbon per megawatt-hour, and in the best four hours of the day it is 273 kg. If you always charge at noon, you reach 41% of this saving. The best hours of the day before give only 3%, because the wind does not follow a daily pattern. If you knew the wind, the sun and the demand exactly, you would reach 98%. The result therefore depends mostly on the wind forecast, and this is why you collect it.'),
    step('Share', 'Create a simple display that people understand quickly, and one page that explains how it works.', [
      'The display shows the four best hours, how much carbon they save and how often the prediction was right',
      'If there is hardly any difference between the hours, the display says so',
    ], 'a dashboard and one page of explanation'),
    step('Act', 'Recommend one change, and explain how to find out within a month whether it worked.', [
      'Calculate how many tonnes sixty vans would save in a year, with a range',
      'Say what should be measured before and after, and what else could explain a difference',
      'Describe the project with the [case-study template](#portfolio)',
    ], 'a recommendation and a plan for testing it', 'A good result could also be caused by two windy weeks. Compare your method with “always at noon” on the same days and not with the month before.'),
  ],
  rubric: [
    ['Question', 'The goal is only to “track the grid”', 'It says who will decide something and what “clean” means', 'It also says which result would lead to a different decision'],
    ['Pipeline', 'It ran once on your laptop', 'It runs every day and checks its results', 'It continues by itself after a missed day'],
    ['Analysis', 'Only averages', 'The same days are compared, with ranges', 'Another explanation is tested and ruled out'],
    ['Prediction', 'It uses the measured wind instead of the forecast', 'It is better than “always at noon” on new days', 'It reaches more than half of the possible saving'],
    ['Presentation', 'All charts are shown', 'One page that helps someone decide', 'Someone changes the time at which they charge'],
  ],
  next: 'If many people followed your advice, the demand at these hours would increase and the result would change. Calculate how many cars it takes until your advice is no longer correct. This is good preparation for project 6.' };

/* ================= City and maps ================= */

P['2c'] = { file: 'p2-bow-tomorrow.ipynb',
  brief: `When the Bow River is high, the pathways under Calgary’s bridges are flooded. This begins at a flow of about 290 cubic metres per second. Every evening in June, the city has to decide whether to close them on the next day. If they are closed without need, thousands of people have to take a longer way. If they stay open, someone may be in danger.

In this project you forecast the flow for the next day. A simple rule is “the same as today”. From May to July 2026, it had an average error of 19 cubic metres per second, and of 47 on days with high water. Your forecast should be better, and it should say how certain it is.

This is a study project. Official flood forecasts come from the city and from [Alberta’s River Forecast Centre](https://rivers.alberta.ca/). Mention this on everything you publish.`,
  links: [
    ['River flow, day by day since 1911', 'https://wateroffice.ec.gc.ca/', 'Water Survey of Canada. The starter notebook downloads the data of five places since 2000.'],
    ['What happens at which flow', 'https://www.calgary.ca/water/flooding/understanding-river-flow-rates.html', 'City of Calgary.'],
    ['Weather in Banff', 'https://climate.weather.gc.ca/historical_data/search_historic_data_e.html', 'Environment Canada. The river comes from the mountains near Banff.'],
  ],
  phases: [
    step('Ask', 'Decide what you will deliver at midnight, and who will use it.', [
      'Make two lists: what is known at midnight and what is not known yet',
      'Say which error is worse, a forecast that is too low or one that is too high',
      'Choose the form of the result: one number, a range or the probability of more than 290',
    ], 'a short description in one paragraph, and the two lists', 'The water needs most of a day to get from Banff to Calgary. The flow in Banff today therefore tells you something about Calgary tomorrow.'),
    step('Prepare', 'The starter notebook downloads the flow at five places and the weather in the mountains. The data up to 2025 has been checked by the Water Survey. The data for the summer of 2026 has not been checked yet.', [
      'Write notes about the data: gaps, ice, dams and who corrects the numbers',
      'Plot one June with all five places in one chart',
      'Show the five places on a map and mark the direction of the water',
    ], 'your notes, the chart and the map', 'Look at the order in which the highest values arrive at each place. Then look at 20 June 2013, when most of the water did not come from Banff.'),
    step('Process', 'Create the columns for your model. Use only information that was available at midnight.', [
      'The check for future information in the notebook finds no problems',
      'For every place there is the current flow and the change since the day before',
      'The weather includes only the rain up to midnight',
      'You have written down for each column why it should help',
    ], 'a table of columns that passes the check'),
    step('Analyze', 'Choose your model with the years before 2026. Then test it once on the high water of 2026.', [
      'Begin with a linear model and then try boosted trees',
      'Choose the settings by moving forward from one spring to the next',
      'Calculate a range that should contain 9 of 10 values, and check how often it does, also separately for days with high water',
      'Calculate how much each source improves the result: Calgary alone, the places upstream and the weather',
    ], 'a table that compares the simple rule, the linear model and the trees, with and without the other sources', `Predict the change of the *logarithm* and not the flow itself. The error of our own simple version was 12.8 cubic metres per second instead of 18.9, and 30 instead of 47 on days with high water.

The improvement came from the places upstream. Without them, the error was 17.7. The weather did not improve our result. Check whether this is also true for your model.`),
    step('Share', 'Create one page for a person who looks at it every evening in June.', [
      'It shows the flow for tomorrow, its range and the probability of more than 290',
      'It gives the usual error on normal days and on days with high water',
      'It shows your worst week and explains the reason',
      'It says on which days the forecast is less reliable and links to the official one',
    ], 'the page'),
    step('Act', 'Explain when the forecast can be used and when a person should check it.', [
      'Calculate what your model would have predicted on the evening of 20 June 2013',
      'Write a rule for when the forecast should not be trusted',
      'Describe the project with the [case-study template](#portfolio)',
    ], 'the recommendation', 'We trained our model on the years before 2013. On the evening of 20 June, it predicted 805 for the next day, but the real value was 1,750. A model cannot predict a flood if there was none in its training data. Your page has to say this clearly.'),
  ],
  rubric: [
    ['Question', 'The question is only “predict the river”', 'It says who uses the forecast and which error is more expensive', 'The forecast itself takes this cost into account'],
    ['Fair test', 'The model uses information that was not known at midnight', 'It passes the check and is tested on a later summer', 'It shows what each source contributes, even if this is nothing'],
    ['Forecast', 'It is not better than today’s value', 'The error is a quarter smaller, below 14', 'The error is a third smaller, and the range is reliable on days with high water'],
    ['Presentation', 'There is only one number for the error', 'Good and bad days are shown', 'The reader knows when not to trust the forecast'],
  ],
  next: 'Use hours instead of days. The live data has a new value every five minutes. Measure how long the water needs from Cochrane to downtown Calgary. This tells you how early a warning is possible.' };

P['3c'] = { file: 'p3-home-values.ipynb',
  brief: `Every January, the City of Calgary tells home owners the assessed value of their property. The property tax depends on it, and some owners think that the value is too high.

In this project you use one in ten detached homes, about 30,000, and predict the usual assessment for a home of this kind in this location. Then you find homes with an unusual value. The difficult part is the location: the values of neighbouring homes make the prediction very easy, and you have to decide whether this is a fair test.`,
  links: [
    ['This year’s assessments', 'https://data.calgary.ca/d/4bsw-nn7w', 'City of Calgary. Every property, including the shape of its lot.'],
    ['CTrain stations', 'https://data.calgary.ca/d/2axz-xm4q', ''],
    ['Schools', 'https://data.calgary.ca/d/fd9t-tdn2', ''],
    ['Parks', 'https://data.calgary.ca/d/kami-qbfh', ''],
  ],
  phases: [
    step('Ask', 'Choose a question that this data can answer. It does not contain sale prices, which are not public in Alberta. So you cannot answer “what would this home sell for?”, but you can answer “how does the city usually assess homes like this?”', [
      'Choose your reader: a home owner or the person at the city who checks the values',
      'Write down what this person would do differently with the answer',
      'Define in percent what an “unusual” value is, and give a reason',
    ], 'a short description in one paragraph'),
    step('Prepare', 'The starter notebook loads the homes, calculates the centre of each lot and draws a map.', [
      'Write notes about the data: which homes are missing and which important information is not included',
      'Decide what to do with very small lots, new homes and homes on two lots',
      'Find one home that looks wrong and check it on the city’s website',
    ], 'your notes about the data', 'The city knows the size of each house, but the file does not contain it. The size of the lot and the year of construction replace it only partly. This limits how good your model can be, so mention it in your report.'),
    step('Process', 'Calculate useful numbers from the location of each home.', [
      'Check your distances: from the Calgary Tower to the airport it is about 10 km',
      'Add three kinds of places, such as schools, parks, the river or a busy road',
      'Do not include addresses or names',
    ], 'a table that is ready for a model', 'The direct distance to a station is misleading if there is a river in between. Test with one community whether this makes a difference before you calculate walking distances for all of them.'),
    step('Analyze', 'Compare your model with the median of the city and the median of the community, and split the data in two ways.', [
      'Begin with a linear model and then try to improve it',
      'Do both tests: with homes chosen at random and with complete communities the model has not seen',
      'Draw a map of your errors. If they form clusters, information about the location is missing. If not, information about the house is missing',
      'Say which of the two tests fits your reader’s question',
    ], 'a table with both tests, and the map', `The median of the community has a typical error of 10.0%. Our boosted trees with seven columns had an error of 6.6% with homes chosen at random, and 8.4% for communities that were not in the training data.

Both numbers are correct. For an owner, the first test is suitable, because the values of the neighbours are known. For a new suburb, the second test is the right one.`),
    step('Share', 'Create one map and one sentence for a home owner.', [
      'Draw a map of the unusual values with a legend that everyone understands',
      'Write one sentence without technical terms',
      'Show three real homes with their community and year of construction, but without the address',
    ], 'the map, the sentence and the three homes'),
    step('Act', 'Explain who should ask for a review and who does not need to.', [
      'Write a rule that an owner can use without your help',
      'Calculate how many homes in a hundred would be unusual only by chance',
      'Describe the project with the [case-study template](#portfolio)',
    ], 'the recommendation', 'For one home in ten, the assessment differs from our model by more than 25%. Most of these are not errors. The homes have something that is not in the data, such as a river view or fire damage. Your page can therefore say “it may be worth checking”, but not “the city is wrong”.'),
  ],
  rubric: [
    ['Question', 'The question is “predict house prices”', 'It explains what an assessment is and who would use the result', 'It leads to a rule that an owner can use'],
    ['Fair test', 'The homes are split at random without an explanation', 'Both tests are shown, with the reason why they differ', 'The test that fits the reader is chosen and explained'],
    ['Model', 'One score for the whole city', 'It is better than the median of the community, and there is a map of the errors', 'The map led to a new column that improved the model'],
    ['Presentation', 'A table of coefficients', 'A map that everyone understands quickly', 'An owner knows whether to contact the city'],
  ],
  next: 'The values of [last year](https://data.calgary.ca/d/4ur7-wsgc) are also public. Find out in which communities the values increased most, and whether homes near a new station increased more than similar homes elsewhere. Lesson 3.3 explains the method.' };

P['5c'] = { file: 'p5-ask-the-bylaws.ipynb',
  brief: `May I have a fire in my garden on a Friday night? How many cats may I keep? By when do I have to clear the snow? The answers are in nine city bylaws with 262 pages of legal text. In this project you build a tool that answers such questions in simple language and names the page, so that people can check the answer.

It is easy to build a demo that answers one question well. The important part of this project is to measure the quality with forty questions and to find out which kinds of errors occur.`,
  links: [
    ['The city’s bylaw library', 'https://www.calgary.ca/bylaws/city-bylaw-library.html', 'The current version of each one.'],
    ['Bylaws by topic', 'https://www.calgary.ca/bylaws.html', 'The city’s own explanations. They are useful for finding questions and checking answers.'],
  ],
  phases: [
    step('Ask', 'Decide which is worse for your users: no answer or a wrong one.', [
      'Say who the tool is for and how they find the information today',
      'Decide what the tool should say when the bylaws do not contain the answer',
    ], 'a short description in one paragraph', 'A fire at the wrong time can cost $750, so the tool should say “I can’t find that” rather than guess. Some topics, such as rent, aircraft noise and speeding fines, are not decided by the city. In these cases, the tool should say who is responsible.'),
    step('Prepare', 'The starter notebook downloads nine bylaws and divides them into pages. Add a tenth one.', [
      'Look at five pages, including a table of fines, and check whether the columns are still readable',
      'Write forty test questions with the correct pages before you build anything',
      'At least five questions should have no answer in the bylaws, and five should need two pages',
      '**Checkpoint:** another person can answer three of your questions with only the page you named',
    ], 'the test questions', 'Write the questions in everyday language. “How fast can I ride my bike along the river?” is a better test than “What is the maximum speed on a pathway?”'),
    step('Process', 'Divide the pages into passages that can be understood on their own.', [
      'Each passage contains the bylaw, the section number and the page',
      'Notes about changes to the bylaw are stored separately from the text',
      'If the bylaw defines a word, the definition is stored with the passage',
      'You have read twenty passages chosen at random and understood what they are about',
    ], 'a table of passages'),
    step('Analyze', 'Change one thing at a time and repeat the forty questions after each change.', [
      'Begin with a keyword search as the baseline',
      'Then try embeddings and a combination of both',
      '**Checkpoint:** for at least 85% of your questions, the right page is among the first five results. Only then add a language model',
      'Every number in an answer appears on the page that is named. The starter notebook contains this check',
    ], 'a table with each change and its effect on the search and the answers', 'With the eight example questions in the starter notebook, a keyword search over complete pages finds the right page for 4 of them. Embeddings with passages of about 130 words find 7. For the last one, the search would need to know that a path along the river is called a “pathway” and a bike is called a “wheeled conveyance”.'),
    step('Share', 'Create a page with one text box. It shows the answer, the bylaw, the page number and the sentence it is based on.', [
      'The source can be opened with one click, and the date of the version is shown',
      'If there is no answer, the page says what it searched for and whom to ask',
      'If the written answers are not reliable enough yet, publish only the search',
    ], 'a working page, and one page about its quality'),
    step('Act', 'Explain who may use the tool, and for what.', [
      'Say for which questions it is reliable and for which it is not, with numbers',
      'Calculate the cost per hundred questions, and explain what happens when a bylaw changes',
      'Describe the project with the [case-study template](#portfolio)',
    ], 'the recommendation'),
  ],
  rubric: [
    ['Question', 'The goal is “a chatbot for PDF files”', 'It says who the reader is and what a wrong answer costs', 'The design is based on when the tool should not answer'],
    ['Test questions', 'Ten questions in the words of the bylaws', 'Forty questions in everyday language, with pages and without answers', 'Another person has checked them and agrees with nine out of ten'],
    ['Search', 'One setting without a measurement', 'The right page is among the first five results for 85% of the questions', 'The effect of each change is shown'],
    ['Answers', 'They sound right', 'Every number appears on the named page', 'Fewer than 5% are wrong, and you can show which ones'],
    ['Presentation', 'Only a demo', 'A table of errors by type', 'The users know when to call 311 instead'],
  ],
  next: 'The largest bylaw is not included. It says what may be built in which place, and it has more than a thousand pages and many maps. Add it, so that your tool can answer questions such as “may I build an apartment above my garage?”' };

/* ================= Health ================= */

P['1h'] = { file: 'p1-surgery-waits.ipynb',
  brief: `In 2022, half of the patients in Alberta who got a new knee had waited more than nine months. Two years later, it was less than five months. In this project you help the person who decides where the next operating room will be opened. You find out where people wait longest and present your results in a dashboard and a one-page report.

The project has the same six steps as Google’s data analytics capstone. The tools are new: you use SQL on seventeen years of data from every province and publish a dashboard online.`,
  links: [
    ['Wait times for priority procedures', 'https://www.cihi.ca/en/wait-times-for-priority-procedures-in-canada-2025', 'Canadian Institute for Health Information. Fourteen kinds of care, 2008 to 2024. Free for study. Name them as the source if you publish your work.'],
    ['How the waits are counted', 'https://www.cihi.ca/sites/default/files/document/wait-times-for-priority-procedures-in-canada-2025-meth-notes-en.pdf', 'Explains when a waiting time begins and ends.'],
  ],
  phases: [
    step('Ask', 'Choose one question, and decide who will use the answer. “Which patients still wait longer than before the pandemic?” is a good question. “How are the waiting times?” is too general.', [
      'Write down who the result is for and what they have to decide',
      'Define what “too long” means in days, and give a reason',
      'Write down what you expect to find, so that you can compare it later',
    ], 'a short description in one paragraph', `Examples of good questions:

- For which kinds of care are the waiting times in Alberta back to normal, and for which are they not?
- Does the waiting time in Alberta depend on the zone in which you live?
- How did the waiting times develop in the province with the shortest ones?`),
    step('Prepare', 'Run the starter notebook. It opens an Excel file that was made for people and not for programs. It has notes below the table, and some of the periods overlap.', [
      'Explain every value in the period column before you compare different years',
      'Write half a page about the data: what one row is, what is missing and who is not counted',
      'Find the kind of care that is measured in hours instead of days',
      'Decide what to do with “n/a”, and give a reason',
    ], 'the original file without changes, and your notes about the data', 'A waiting time is recorded when it ends, so the data contains only people who have had their operation. Someone who has already waited two years and is still waiting is not included.'),
    step('Process', 'Write one SQL script that turns the raw data into a clean table. Explain each decision in a comment.', [
      'Every filter has a comment with the reason',
      'There are five checks, including two of your own, and all of them pass',
      'There is one row per place, kind of care and year, with the measures in separate columns',
      'You can delete the clean table and create it again with one command',
    ], 'a script that gives the same table every time it runs', 'Add up the provinces and compare the result with the number for Canada. They are equal except for one kind of care in one year. Find this case.'),
    step('Analyze', 'Find three results. For each one, give a number, a comparison and one reason why it could be wrong.', [
      'Compare similar things: the same kind of care in the same half of the year',
      'Look at the 10% with the longest waiting times and not only at the median',
      'For each result, think of the simplest explanation and test it',
      'Leave out a result if you cannot defend it',
    ], 'three sentences with numbers in them, and the queries behind them', 'In Alberta, the waiting time for a new knee was longest in 2022 and then decreased. Look at how many people had an operation in these years. When a hospital treats many people who have waited for a long time, the typical waiting time goes up although the queue becomes shorter. A year with long waiting times can therefore be a good year.'),
    step('Share', 'Create a dashboard with no more than four elements and a one-page report that begins with the answer.', [
      'The title of each chart says what it shows',
      'Someone else can find your main result within ten seconds',
      'The report contains the result, the evidence, a recommendation and the limits',
      'The dashboard is online, and your README links to it',
    ], 'a link to the dashboard and a one-page report', STREAMLIT),
    step('Act', 'Recommend one action. Include its cost and a date on which its effect should be checked.', [
      'There is one recommendation and not several',
      'You explain what should be measured. If the action works, the typical waiting time may increase at first, so say what else should be observed',
      'Describe the project with the [case-study template](#portfolio)',
    ], 'the last paragraph of your report'),
  ],
  rubric: [
    ['Question', 'The question is very general, such as “what is in the data?”', 'It says who will decide something and what “too long” means', 'It also says which result would lead to a different decision'],
    ['Data', 'Overlapping periods are added together', 'One script turns the raw data into a clean table and checks it', 'It explains who is not counted and how this affects the numbers'],
    ['Analysis', 'One average per province', 'Similar things are compared, and the longest waiting times are shown', 'A simple alternative explanation is tested for each result'],
    ['Presentation', 'All charts are shown', 'One page that helps someone decide', 'A person who does not know the project can explain the result correctly'],
  ],
  next: 'There is also data for 62 regions. Find out whether regions with more operations have shorter waiting times, and think about which of the two could be the cause of the other.' };

P['2h'] = { file: 'p2-flu-next-week.ipynb',
  brief: `Every Wednesday in winter, research groups in the United States send a forecast to the government. They predict how many people will be admitted to hospital with flu in each state during the next weeks. All of these forecasts are public, and so are the real numbers.

In this project you make such a forecast yourself. A simple rule is “the same as last week”. In the winter of 2025, it had an average error of 63 people per state. The official forecast, which combines the forecasts of all groups, had an error of 50. Try to get as close to this as possible, and say how certain your forecast is.`,
  links: [
    ['The FluSight forecast hub', 'https://github.com/cdcepi/FluSight-forecast-hub', 'Centers for Disease Control and Prevention. The numbers, their earlier versions and all forecasts.'],
    ['This winter’s forecasts, drawn', 'https://www.cdc.gov/flu-forecasting/index.html', 'The official forecast as it is shown to the public.'],
  ],
  phases: [
    step('Ask', 'Decide what you will deliver on Wednesday, and who will use it.', [
      'Make two lists: what is known on Wednesday and what is not known yet',
      'Say which error is worse, a forecast that is too low or one that is too high',
      'Choose the form of the result: one number, a range or the probability that the number doubles',
    ], 'a short description in one paragraph, and the two lists', 'Be careful with the first list. On Wednesday there is already a number for the last week, but it is not final and usually too low.'),
    step('Prepare', 'The starter notebook downloads the current numbers and the numbers as they were on each Wednesday. For a fair test you need the second version, because it shows what was known at that time.', [
      'Write notes about the data: who is counted, since when, and how much the numbers change later',
      'Plot one winter of one state twice: with the first numbers and with the final ones',
      'Explain in one sentence why the first number is almost always too low',
    ], 'your notes and the chart', 'In a typical state, the first number was later increased by 9%. Some hospitals send their reports late, especially in the weeks with the most patients.'),
    step('Process', 'Write your forecast as a function that receives only the table from that Wednesday. Then it cannot use later information.', [
      'The numbers are converted to rates, so that the model can learn from large and small states together',
      'There are columns for the growth in the last one, two and three weeks, as logarithms',
      'You have written down for each column why it should help',
    ], 'a function that receives a table and returns one number per state'),
    step('Analyze', 'Choose your model with the winter of 2024. Then test it once on the winter of 2025.', [
      'Begin with a linear model and then try boosted trees',
      'Test the same model twice: with the numbers from that Wednesday and with the corrected ones',
      'Calculate a range that should contain 9 of 10 values, and check how often it does',
      'Compare with the official forecast for the same weeks and states',
    ], 'a table that compares the simple rule, your forecast, your forecast with corrected numbers and the official one', `In our test with the winter of 2024, a simple model with the corrected numbers had an error of 84 people, and the official forecast had 88. It looked as if our model was better.

With the numbers that were known on each Wednesday, the error was 120. This is worse than “the same as last week”, which had 98. In the winter of 2025, the result was better: 50.0, compared with 49.9 for the official forecast.`),
    step('Share', 'Create one page for a hospital manager in one state who looks at it every Thursday.', [
      'It shows this week and the next one with their ranges',
      'It gives the usual error in people and in percent',
      'It shows your worst week and explains the reason',
      'It says in which weeks the forecast is less reliable',
    ], 'the page', 'Your worst week will probably be near the peak of the flu season, because the trend of the last weeks changes there.'),
    step('Act', 'Explain when the forecast can be used and when a person should check it.', [
      'Write a rule for when the forecast should not be trusted',
      'Explain how you would notice that it is becoming worse and what you would do',
      'Describe the project with the [case-study template](#portfolio)',
    ], 'the recommendation'),
  ],
  rubric: [
    ['Question', 'The question is only “predict flu”', 'It says who uses the forecast and which error is more expensive', 'The forecast itself takes this cost into account'],
    ['Fair test', 'The model is tested with corrected numbers', 'It uses only what was known on that Wednesday', 'It shows how much the corrections matter'],
    ['Forecast', 'It is not better than last week’s value', 'The error is a fifth smaller, below 50', 'It is as good as the official one, and the range is reliable'],
    ['Presentation', 'There is only one number for the error', 'Good and bad weeks are shown', 'The reader knows when not to trust the forecast'],
  ],
  next: 'The current season runs until 26 May 2027. Save your forecast every Wednesday before the official one is published, and compare them later. This shows employers that your method also works with new data.' };

P['3h'] = { file: 'p3-hidden-diabetes.ipynb',
  brief: `Many people have diabetes for years without knowing it. A blood test can detect it, but not everyone can be tested. Imagine that a clinic can invite a thousand people to a free test and has to decide whom to invite.

In this project you use data about 32,041 adults in the United States who said that they did not have diabetes and then took a blood test. For 1,189 of them, the test showed diabetes. You predict who they are, using only information that you could ask for in a pharmacy. Doctors use a test with seven questions for this purpose, and you compare your model with it.

This is a study project and not a medical tool. Nobody should use your page to find out whether they have diabetes.`,
  links: [
    ['NHANES', 'https://wwwn.cdc.gov/nchs/nhanes/', 'The health survey of the US government, 2007 to 2023. Public, without names.'],
    ['The official risk test', 'https://www.niddk.nih.gov/-/media/Files/Health-Information/Health-Professionals/Diabetes/am-i-at-risk/Diabetes-Risk-Test-PDF_508_1.pdf', 'Seven questions with points. People with five or more points should take a blood test.'],
  ],
  phases: [
    step('Ask', 'Choose a question that this data can answer. “Who will get diabetes?” is not one. “Who has diabetes now without knowing it?” is.', [
      'Choose your reader: the person who sends the invitations or a pharmacist',
      'Say which error is worse, and what an invitation means for a healthy person',
      'Make a list of what you may ask people and what you may not',
    ], 'a short description in one paragraph'),
    step('Prepare', 'The starter notebook joins five small files for each of the seven rounds of the survey.', [
      'Write notes about the data: who was asked, who is missing and why the share is 3.7% in the sample but 2.5% in the country',
      'Find the column that is missing in the last round, and decide what to do',
      'Explain when you need the survey weights and when you don’t',
    ], 'your notes about the data', 'The survey includes more older people and minorities than their share of the population, so that there is enough data about small groups. For statements about the whole country, you have to correct this with weights.'),
    step('Process', 'Use only information that is known before the blood test.', [
      'The blood value and everything that follows from a diagnosis are removed',
      'Gaps are filled with a method that you can explain',
      'Train on the years 2007 to 2018 and test on 2021 to 2023',
    ], 'a table that is ready for a model', 'Think about whether you would ask people about their income or ethnic group. You can also use a column only to check your model, without using it for the prediction.'),
    step('Analyze', 'Compare your model with two others: the average and the official test.', [
      'Begin with logistic regression and the same questions, then add the waist measurement and then try to improve it',
      'Check the calibration for all people and for each group',
      'Resample the people to check whether an improvement is more than chance',
      'Calculate how many invitations are needed to find one case',
    ], 'a table with the results, and a table by group', `If a fifth of the people are invited, the official test finds 47% of the unknown cases. Logistic regression with the waist measurement finds 53%. Our boosted trees found 51%, so the simpler model was better.

There are only 152 cases in the test data, so the result is uncertain. When we resampled the people, the difference was between 2 points worse and 10 points better. Also look at the groups. For Mexican Americans, our model predicted 3.3%, but the real share was 6.0%. Many people in this group would not have been invited.`),
    step('Share', 'Create one picture and one sentence for the person who sends the invitations.', [
      'Draw the number of invitations against the number of cases found, for the official test and your model',
      'Write one sentence without technical terms',
      'Show three invented people and the prediction of your model for each',
    ], 'the picture, the sentence and the three people'),
    step('Act', 'Turn your model into a test that people can use on paper.', [
      'Write eight questions with points, and compare the result with your model',
      'Say what would have to be checked before anyone uses it in Alberta',
      'Describe the project with the [case-study template](#portfolio)',
    ], 'the recommendation', 'A simple test that people really use is better than a more accurate model that nobody uses. The official test has been used for years because it fits on one page.'),
  ],
  rubric: [
    ['Question', 'The question is only “predict diabetes”', 'It says who is invited and what an error means', 'It leads to something that a pharmacist could use'],
    ['Fair test', 'The blood value was used by mistake', 'The test uses later years and other people', 'It also works after the pandemic, or you explain why it does not'],
    ['Model', 'Only the accuracy is given, which is 97% if you always predict “no diabetes”', 'It is better than the official test, and its probabilities are correct', 'It works for every group, or you say for which it does not'],
    ['Presentation', 'A table of coefficients', 'A picture that shows how many invitations are needed', 'A test with points that fits on one page'],
  ],
  next: 'Canada has its own test with points, called CANRISK. Use it with the American data, and find out which of the two tests finds more cases. The Canadian survey with blood tests is not open to everyone.' };

P['4h'] = { file: 'p4-emergency-waits.ipynb',
  brief: `Alberta’s health service publishes how long people currently wait for a doctor in its emergency rooms. The numbers change every few minutes, and the old ones are not kept. In this project you collect them yourself for two weeks. For this you build a pipeline that runs on its own.

Then you find out whether a waiting time is normal for this day and hour, and predict how long it will be one hour later.

From this project on, the instructions are shorter. You get checkpoints at which you test your own work.

**The result is for people who plan the shifts of the staff and not for patients.** Nobody should choose a hospital with the help of your page. In an emergency, people should call 911. If they are not sure, they can call Health Link at 811.`,
  links: [
    ['The posted waits', 'https://www.albertahealthservices.ca/waittimes/waittimes.aspx', 'Alberta Health Services, with an explanation of how the numbers are calculated.'],
    ['What you may do with it', 'https://www.albertahealthservices.ca/about/page635.aspx', 'You may use the data yourself, but you need written permission to pass it on.'],
    ['Health Link, 811', 'https://www.albertahealthservices.ca/assets/healthinfo/link/index.html', 'Show this number on your page.'],
  ],
  phases: [
    step('Ask', 'Imagine a person who plans how many doctors will work next month. Decide how your result would help them.', [
      'Write your question in one sentence and define what “a long wait” means',
      'Say which error is worse, and by how much',
    ], 'a short description in one paragraph', '“Long” can mean longer than usual for this hospital and hour, or longer than three hours. With the first definition, you find unusual nights. With the second, you find the large hospitals every night.'),
    step('Prepare', 'Begin to collect the data as soon as possible, because you cannot get old values later. In the meantime, work with the two weeks of invented data in the starter notebook.', [
      'The collector runs on a computer that is always on and restarts by itself after an error',
      'You get a message if a day has fewer than 270 of the 288 measurements',
      'You have read how the number is calculated and what it does not include',
      'The folder with the original files is not in your public repository',
      '**Checkpoint after one day:** open the log and find out how many measurements are missing and why',
    ], 'the original files, a log with the gaps and your notes about the data', 'The published number is not a measurement. It is calculated from the number of people waiting and the number that can be treated in an hour. When another doctor begins a shift, the number goes down before anyone has been treated.'),
    step('Process', 'Every night, turn the data of the day into one small table. This should happen automatically.', [
      'Words such as “Closed” are stored separately from numbers and from gaps',
      'The daily job can be repeated without creating duplicates',
      'Add checks: one number per emergency room and measurement, no waiting time above one day and no missing emergency room',
      '**Checkpoint after three days:** delete the table of one day and let the job create it again',
    ], 'a clean table that passes its checks', 'One hospital reports two waiting times in the same row, one for children and one for adults, separated by a semicolon in brackets. Look at how the collector in the starter notebook separates them.'),
    step('Analyze', 'First describe what is usual for each emergency room, hour and type of day. Then predict the waiting time one hour in advance.', [
      'Find three results and give a range for each',
      'Test simple explanations, such as one bad night, a holiday or a hospital that treats the most serious cases',
      'Train on the first days and test on the last ones, and never split the rows at random',
      '**Checkpoint:** compare your model with “it stays as it is now”',
    ], 'three results and a table that compares the predictions', `We observed the real page for one hour. From one measurement to the next, a waiting time typically changed by 9 minutes. After only thirty minutes, “it stays as it is now” had a typical error of half an hour. Part of your task is to find out how much of this is random.

With the invented data, the following rule was two minutes better: take the usual value for the next hour, and add three quarters of the current difference from the usual value. Check whether it is also better with real data.`),
    step('Share', 'Create a display that a planner understands quickly, and one page about your results.', [
      'For every emergency room, it shows the current waiting time, the usual one, the prediction and how certain it is',
      'The numbers 911 and 811 are clearly visible',
      'The public version uses the invented data and says so. The real data stays on your computer until you have written permission from the health service',
    ], 'a dashboard and a one-page report'),
    step('Act', 'Recommend one change, and explain how to find out within a month whether it worked.', [
      'Choose one emergency room and one part of the week instead of “shorter waiting times”',
      'Say what should be measured before and after, and what else could explain a difference',
      'Describe the project with the [case-study template](#portfolio)',
    ], 'a recommendation and a plan for testing it', 'The published number can go down although nobody is treated earlier, because it depends on the number of doctors on duty. Think about what else you would like to measure, and ask for this data, even if you may not get it.'),
  ],
  rubric: [
    ['Question', 'The question is only “how long is the wait?”', 'It says who will decide something and what “long” means', 'It also says which result would lead to a different decision'],
    ['Pipeline', 'It ran once on your laptop', 'It runs every day and checks its results', 'It continues by itself after a missed day'],
    ['Analysis', 'Only averages', 'Each hospital is compared with its own usual values, with ranges', 'Another explanation is tested and ruled out'],
    ['Prediction', 'The rows are split at random, so the test is too easy', 'It is better than “as it is now” on new days', 'It also shows when it is uncertain'],
    ['Presentation', 'A ranking of hospitals', 'One page that helps someone decide', 'A planner would like to use it every month'],
  ],
  next: 'Let the collector continue until the first large snowstorm or the peak of the flu season. Then check whether your usual values are still correct. For project 6, use project 3 or 5, or ask the health service for permission first.' };

P['5h'] = { file: 'p5-ask-the-label.ipynb',
  brief: `Every prescription medicine has an official label. It says what the medicine is for, how it is taken and with which other medicines it must not be combined. The labels of twelve common medicines contain more than 100,000 words. In this project you build a tool that answers questions about them and shows the original sentence, so that people can check the answer.

It is easy to build a demo that answers one question well. The important part of this project is to measure the quality with forty questions and to find out which kinds of errors occur.

**The tool is for people who work with medicines and not for patients.** It never uses the general knowledge of the language model for an answer, and it never tells anyone what to do with their own medicine.`,
  links: [
    ['Drug labels, openFDA', 'https://open.fda.gov/apis/drug/label/', 'American labels that can be downloaded by programs.'],
    ['Drug Product Database', 'https://health-products.canada.ca/dpd-bdpp/', 'Health Canada. The Canadian documents as PDF files. They are different in some points.'],
  ],
  phases: [
    step('Ask', 'Decide which is worse for your users: no answer or a wrong one.', [
      'Say who the tool is for and how they find the information today',
      'Decide what the tool should say when the label does not contain the answer',
      'Decide what it should say when the label contains the answer but a pharmacist should still be asked',
    ], 'a short description in one paragraph', 'One of the twelve medicines is taken once a week. Its label says that people have died because they took it every day by mistake. In this project, a wrong answer could cause serious harm.'),
    step('Prepare', 'The starter notebook downloads twelve labels and divides them into sections. Add a thirteenth one.', [
      'Read one label completely',
      'Write forty test questions with the correct sections before you build anything',
      'At least five questions should have no answer in the labels, and five should have one but must still not be answered',
      '**Checkpoint:** another person can answer three of your questions with only the section you named',
    ], 'the test questions', 'Write the questions in everyday language. “Glandular fever” is a better test than “mononucleosis”, and “dye for a scan” is better than “iodinated contrast”.'),
    step('Process', 'Divide the sections into passages that can be understood on their own.', [
      'Each passage contains the medicine, the section and the number of the subsection, such as 5.9',
      'Brand names and generic names lead to the same label',
      'You have read twenty passages chosen at random and understood what they are about',
    ], 'a table of passages'),
    step('Analyze', 'Change one thing at a time and repeat the forty questions after each change.', [
      'Begin with a keyword search as the baseline',
      'Then try embeddings, a combination of both, and a filter for the medicine named in the question',
      '**Checkpoint:** for at least 85% of your questions, the right subsection is among the first five results. Only then add a language model',
      'Doses, how often to take a medicine and combinations are quoted word for word. The starter notebook contains checks for this',
    ], 'a table with each change and its effect on the search and the answers', 'With the eight example questions in the starter notebook, a keyword search over complete sections finds the right one for 6 of them. Embeddings with passages of about 130 words find all 8. But a section can have thousands of words, so this is not precise enough. Test whether the search finds the right subsection, for example 5.9 and not only “Warnings”.'),
    step('Share', 'Create a page with one text box. It first shows the sentence from the label and then an explanation in simple language.', [
      'Every answer shows the medicine, the section and the date of the label',
      'If there is no answer, the page says so and recommends asking a pharmacist',
      'If the written answers are not reliable enough yet, publish only the search',
    ], 'a working page, and one page about its quality'),
    step('Act', 'Explain who may use the tool, and for what.', [
      'List every remaining wrong answer. A percentage is not enough here',
      'Calculate the cost per hundred questions, and explain what happens when a label changes',
      'Describe the project with the [case-study template](#portfolio)',
    ], 'the recommendation'),
  ],
  rubric: [
    ['Question', 'The goal is “a chatbot for medicines”', 'It says who the reader is and what a wrong answer means', 'The design is based on when the tool should not answer'],
    ['Test questions', 'Ten questions in the words of the labels', 'Forty questions in everyday language, including both kinds that must not be answered', 'A pharmacist or nurse has checked them'],
    ['Search', 'One setting without a measurement', 'The right subsection is among the first five results for 85% of the questions', 'The effect of each change is shown'],
    ['Answers', 'They sound right', 'Every dose is quoted, and every number appears in the section', 'You can list every remaining wrong answer'],
    ['Presentation', 'Only a demo', 'A table of errors by type', 'The reader knows when to ask a person'],
  ],
  next: 'Labels change, and each new version replaces the old one. Download them again after a month, and let your tool describe what has changed.' };
})();
