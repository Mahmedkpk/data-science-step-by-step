/* The course in one place: branches, stages, modules, projects. Hours for modules are worked out from the lessons themselves. */
window.OUTLINE = {
  repo: 'Mahmedkpk/data-science-step-by-step',
  toolkit: 'https://mahmedkpk.github.io/Data_602_stats_toolkit/',
  // key, name, colour family
  branches: [
    ["code", "Programming and software", "teal"],
    ["stats", "Maths and statistics", "teal"],
    ["cause", "Experiments, cause and forecasting", "teal"],
    ["viz", "Analysis and visualization", "indigo"],
    ["eng", "Data engineering and big data", "indigo"],
    ["ml", "Machine learning", "burg"],
    ["ai", "Deep learning and AI", "burg"],
    ["use", "Models in use", "amber"],
    ["ethics", "Ethics and practice", "amber"],
  ],
  // module: id, title, after this you can, branch, tag (gap = not named in the program, review = fall core), matching DATA course
  stages: [
    { n: 0, name: "Getting started", short: "Start", aim: "Learn how the course works and set up your computer.", match: "", mods: [
      ["0.1", "Placement check", "Skip what you already know, with proof", "all", "", ""],
      ["0.2", "Set up your tools", "Start a project, save its versions with Git and publish it on GitHub", "code", "", ""],
    ] },
    { n: 1, name: "Foundations", short: "Foundations", aim: "Python, algorithms, maths and basic statistics. Much of it may be review.", match: "DATA 601, 602, 603", mods: [
      ["1.1", "Python and pandas", "Clean, reshape and summarize a table with pandas", "code", "review", "601"],
      ["1.2", "Algorithms and speed", "Explain why some code is slow and make it faster", "code", "", ""],
      ["1.3", "The maths behind models", "Read a loss function and explain what a gradient does", "stats", "", ""],
      ["1.4", "Probability and inference", "Choose the right statistical test and interpret its result correctly", "stats", "review", "602"],
      ["1.5", "Regression", "Build, check and explain a linear or logistic regression", "stats", "review", "603"],
    ] },
    { n: 2, name: "Working with data", short: "Data", aim: "Get data, clean it, and present what you found.", match: "DATA 604, 605", mods: [
      ["2.1", "SQL and databases", "Answer business questions with SQL and make your queries fast", "eng", "", "604"],
      ["2.2", "Getting, cleaning and exploring data", "Load data from an API, find errors in it and explore it", "viz", "", ""],
      ["2.3", "Charts, dashboards and reports", "Choose the right chart and summarize your findings on one page", "viz", "class", "605"],
    ], project: "1" },
    { n: 3, name: "Statistics for decisions", short: "Statistics", aim: "Surveys, experiments, cause and effect, forecasting and Bayesian statistics.", match: "DATA 606", mods: [
      ["3.1", "Counts, categories and surveys", "Model counts and categories, and weight a survey", "stats", "class", "606"],
      ["3.2", "Experiments and A/B tests", "Plan an A/B test, run it correctly and interpret the result", "cause", "", ""],
      ["3.3", "Cause and effect", "Estimate an effect when an experiment is not possible", "cause", "gap", ""],
      ["3.4", "Time series and forecasting", "Make a forecast with a realistic range and test it on past data", "cause", "gap", ""],
      ["3.5", "Bayesian thinking", "Combine earlier knowledge with new data and get better estimates for small groups", "stats", "gap", ""],
    ], project: "2" },
    { n: 4, name: "Machine learning", short: "Machine learning", aim: "The most important models, and how to evaluate and explain them.", match: "DATA 607", mods: [
      ["4.1", "How models learn", "Explain training, validation and test data, and recognize data leakage", "ml", "class", "607"],
      ["4.2", "Linear models, kNN and SVM", "Choose between ridge, lasso, kNN, naive Bayes and SVM", "ml", "class", "607"],
      ["4.3", "Trees, forests and boosting", "Train a boosted tree model and prevent it from overfitting", "ml", "class", "607"],
      ["4.4", "Evaluating and tuning models", "Choose a metric that fits the cost of each kind of error", "ml", "class", "607"],
      ["4.5", "Clustering and PCA", "Group similar records and reduce many columns to a few", "ml", "class", "607"],
      ["4.6", "Explaining models and recommenders", "Explain a single prediction and build a simple recommender", "ml", "", ""],
    ], project: "3" },
    { n: 5, name: "Big data and data engineering", short: "Big data", aim: "Large files, pipelines, Spark, live data and the cloud.", match: "DATA 604, 608", mods: [
      ["5.1", "How big-data systems work", "Decide whether a dataset needs a cluster or fits on one computer", "eng", "class", "608"],
      ["5.2", "Warehouses and pipelines", "Build a daily pipeline that loads and checks data", "eng", "class", "608"],
      ["5.3", "Spark in practice", "Process a table that does not fit in memory and speed up a slow join", "eng", "class", "608"],
      ["5.4", "Streams, NoSQL and spatial data", "Process live events and choose the right kind of database", "eng", "class", "608"],
      ["5.5", "Cloud basics", "Run a job in the cloud and control what it costs", "eng", "", ""],
    ], project: "4" },
    { n: 6, name: "Deep learning and AI", short: "AI", aim: "Neural networks, language models and agents.", match: "Part of DATA 607", mods: [
      ["6.1", "Neural networks from scratch", "Explain backpropagation and write it in plain Python", "ai", "", ""],
      ["6.2", "Training neural networks", "Adapt a pretrained image model to your own data", "ai", "", ""],
      ["6.3", "Language and transformers", "Explain attention and adapt a small text model to a task", "ai", "gap", ""],
      ["6.4", "Building with language models", "Build a tool that answers questions with sources, and measure how good it is", "ai", "gap", ""],
      ["6.5", "AI agents", "Give a model tools and set limits on what it can do", "ai", "gap", ""],
    ], project: "5" },
    { n: 7, name: "Deployment and ethics", short: "Deployment", aim: "Tested code, models in use, privacy and fairness.", match: "Ethics in DATA 604, 608", mods: [
      ["7.1", "Testing and sharing code", "Test and package code so that a colleague can run it", "code", "gap", ""],
      ["7.2", "Deploying and monitoring models", "Put a model into use, notice when it gets worse and retrain it", "use", "gap", ""],
      ["7.3", "Ethics, privacy and fairness", "Check a model for bias and explain the basics of Canadian privacy law", "ethics", "", ""],
    ], project: "6" },
    { n: 8, name: "Specialization", short: "Specialization", aim: "Apply what you learned to one field, such as finance, health or business.", match: "Your specialization", mods: [
    ] },
    { n: 9, name: "Capstone and job search", short: "Capstone", aim: "A project of your own, your portfolio and interview practice.", match: "DATA 692, 693 or 695", mods: [
      ["9.2", "Portfolio", "Present your projects as short case studies", "ethics", "", ""],
      ["9.3", "Interview practice", "Answer common SQL, statistics, modelling and case questions", "ethics", "", ""],
    ], project: "C" },
  ],
  // Three streams. You pick one, and projects 1 to 5 follow it. 6 and the capstone are the same for everyone.
  // key, name, what it is about, which project fills which place, the direction in stage 8 that goes with it
  streams: [
    ["energy", "Energy and climate", "Carbon emissions, electricity and wildfires, mostly in Alberta", { 1: "1e", 2: "2", 3: "3e", 4: "4e", 5: "5" }, "fin"],
    ["city", "City and maps", "Service requests, the Bow River, homes and buses in Calgary", { 1: "1", 2: "2c", 3: "3c", 4: "4", 5: "5c" }, "biz"],
    ["health", "Health", "Waiting times, flu, undiagnosed illness and drug labels", { 1: "1h", 2: "2h", 3: "3h", 4: "4h", 5: "5h" }, "hea"],
  ],
  // The first character is the place in the route. All projects in one place teach the same skills, so hours, branches and help are the same.
  projects: {
    "1": {"title": "What do Calgary’s residents ask for?", "data": "311 service requests, City of Calgary open data", "out": "A dashboard and a one-page memo", "h": 8, "br": ["viz", "eng"], "help": "Steps given, code is yours"},
    "1e": {"title": "Where does Alberta’s carbon come from?", "data": "Yearly reports from every large plant, Government of Canada", "out": "A dashboard with a map and a one-page memo", "h": 8, "br": ["viz", "eng"], "help": "Steps given, code is yours"},
    "1h": {"title": "Who waits longest for surgery?", "data": "Waits for 14 kinds of care since 2008, every province", "out": "A dashboard and a one-page memo", "h": 8, "br": ["viz", "eng"], "help": "Steps given, code is yours"},
    "2": {"title": "How much power will Alberta need tomorrow?", "data": "Hourly demand, Alberta Electric System Operator", "out": "A forecast for the next day, compared with “the same as last week”", "h": 9, "br": ["cause", "viz"], "help": "Steps given, code is yours"},
    "2c": {"title": "How high will the Bow be tomorrow?", "data": "River flow at five places, Water Survey of Canada", "out": "A forecast for the next day, compared with “the same as today”", "h": 9, "br": ["cause", "viz"], "help": "Steps given, code is yours"},
    "2h": {"title": "How many flu patients next week?", "data": "Hospital admissions for every US state, with the official forecasts", "out": "A forecast, compared with the official one", "h": 9, "br": ["cause", "viz"], "help": "Steps given, code is yours"},
    "3": {"title": "How likely is a goal?", "data": "Free StatsBomb football match data", "out": "An expected-goals model for a coach", "h": 10, "br": ["viz", "eng", "ml"], "help": "Steps given, code is yours"},
    "3e": {"title": "Which wildfires become large?", "data": "Every wildfire in Alberta’s forests since 2006", "out": "A risk score for the first hour of a fire, tested on five later years", "h": 10, "br": ["viz", "eng", "ml"], "help": "Steps given, code is yours"},
    "3c": {"title": "What is a home worth?", "data": "30,000 detached homes, City of Calgary assessments", "out": "A map of homes with an unusual assessment", "h": 10, "br": ["viz", "eng", "ml"], "help": "Steps given, code is yours"},
    "3h": {"title": "Who has diabetes without knowing it?", "data": "A US health survey with blood tests, 32,000 adults", "out": "A list of people to invite for a test, compared with the official method", "h": 10, "br": ["viz", "eng", "ml"], "help": "Steps given, code is yours"},
    "4": {"title": "Will the bus be late?", "data": "Live data from Calgary Transit, collected for two weeks", "out": "A pipeline that runs on its own, and a prediction of delays", "h": 14, "br": ["eng", "ml"], "help": "Brief and checkpoints"},
    "4e": {"title": "When does Alberta’s power cause the least carbon?", "data": "Alberta’s live power mix and wind forecasts, collected for two weeks", "out": "A pipeline that runs on its own, and the four best hours of the next day", "h": 14, "br": ["eng", "ml"], "help": "Brief and checkpoints"},
    "4h": {"title": "How long is the wait at emergency?", "data": "Published waiting times of Alberta’s emergency rooms, collected for two weeks", "out": "A pipeline that runs on its own, and a display that shows what is normal", "h": 14, "br": ["eng", "ml"], "help": "Brief and checkpoints"},
    "5": {"title": "Ask questions about annual reports", "data": "Public company reports from SEDAR+ and EDGAR", "out": "A tool that answers with page numbers, tested with your own questions", "h": 12, "br": ["eng", "ml", "ai"], "help": "Brief and checkpoints"},
    "5c": {"title": "Ask questions about city bylaws", "data": "Nine City of Calgary bylaws, 262 pages", "out": "A tool that answers with page numbers, tested with your own questions", "h": 12, "br": ["eng", "ml", "ai"], "help": "Brief and checkpoints"},
    "5h": {"title": "Ask questions about drug labels", "data": "Twelve official drug labels, openFDA", "out": "A tool that quotes the label, tested with your own questions", "h": 12, "br": ["eng", "ml", "ai"], "help": "Brief and checkpoints"},
    "6": {"title": "Put a project online", "data": "Project 3, 4 or 5, your choice", "out": "A public app with tests, monitoring and a model card", "h": 8, "br": ["use", "ethics"], "help": "Brief only"},
    "C": {"title": "A question of your own", "data": "Data of your choice", "out": "A report, code, an app and a ten-minute talk", "h": 30, "br": ["code", "stats", "cause", "viz", "eng", "ml", "ai", "use", "ethics"], "help": "Your own question"},
  },
  // the machine-learning-first path; everything else follows in the usual order
  mlFirst: ['0.2', '1.3', '4.1', '4.2', '4.3', '4.4', '4.5', '4.6', 'P3', '6.1', '6.2', '6.3', '6.4', '6.5', 'P5', '7.1', '7.2', '7.3', 'P6'],
};
