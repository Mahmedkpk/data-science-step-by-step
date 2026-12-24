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
    { n: 0, name: "Set up and find your level", short: "Set up", aim: "An hour of questions decides what you can skip.", match: "", mods: [
      ["0.1", "Placement check", "Skip what you already know, with proof", "all", "", ""],
      ["0.2", "Your workbench", "Start a clean project, save versions and publish it", "code", "", ""],
    ] },
    { n: 1, name: "Foundations check", short: "Foundations", aim: "Mostly review. The maths is the part worth slowing down for.", match: "DATA 601, 602, 603", mods: [
      ["1.1", "Python and pandas", "Reshape and summarize a messy table without a loop", "code", "review", "601"],
      ["1.2", "Algorithms, the useful parts", "Say why one script takes a second and another an hour", "code", "", ""],
      ["1.3", "The maths under the models", "Read a loss function and find which way is downhill", "stats", "", ""],
      ["1.4", "Probability and inference", "Pick the right test and say what it does not prove", "stats", "review", "602"],
      ["1.5", "Regression", "Build, check and explain a linear or logistic model", "stats", "review", "603"],
    ] },
    { n: 2, name: "Working with data", short: "Data", aim: "Get it, trust it, then make someone act on it.", match: "DATA 604, 605", mods: [
      ["2.1", "SQL and databases", "Answer a business question in one query and make it fast", "eng", "", "604"],
      ["2.2", "Getting, cleaning and exploring data", "Pull from an API, catch bad rows and find what is worth asking", "viz", "", ""],
      ["2.3", "Charts, dashboards and the story", "Choose the right chart and brief a busy person in one page", "viz", "class", "605"],
    ], project: "1" },
    { n: 3, name: "Statistics for decisions", short: "Statistics", aim: "How to tell a real effect from noise. Three of these five fill a gap in your program.", match: "DATA 606", mods: [
      ["3.1", "Counts, categories and surveys", "Model counts and categories, and weight a survey properly", "stats", "class", "606"],
      ["3.2", "Experiments and A/B tests", "Size a test, run it without peeking and call the result", "cause", "", ""],
      ["3.3", "Cause and effect", "Estimate an effect when you could not run an experiment", "cause", "gap", ""],
      ["3.4", "Time series and forecasting", "Forecast with honest ranges and prove it on past data", "cause", "gap", ""],
      ["3.5", "Bayesian thinking", "Update a belief with data and share strength across small groups", "stats", "gap", ""],
    ], project: "2" },
    { n: 4, name: "Machine learning", short: "Machine learning", aim: "A few models, learned well and judged hard.", match: "DATA 607", mods: [
      ["4.1", "How models learn", "Explain training, validation and test, and spot a leak", "ml", "class", "607"],
      ["4.2", "Linear models, neighbours and margins", "Choose between ridge, lasso, kNN, naive Bayes and SVM", "ml", "class", "607"],
      ["4.3", "Trees, forests and boosting", "Train a boosted model on a table and stop it memorizing", "ml", "class", "607"],
      ["4.4", "Judging and tuning a model", "Pick a metric that matches the cost of being wrong", "ml", "class", "607"],
      ["4.5", "Finding structure without labels", "Group similar records and squeeze many columns into a few", "ml", "class", "607"],
      ["4.6", "Explaining models, and recommenders", "Show why a model said yes, and build a simple recommender", "ml", "", ""],
    ], project: "3" },
    { n: 5, name: "Big data and data engineering", short: "Big data", aim: "From files on a laptop to live events that never stop.", match: "DATA 604, 608", mods: [
      ["5.1", "How big-data systems work", "Say when you need a cluster and when a laptop will do", "eng", "class", "608"],
      ["5.2", "Warehouses and pipelines", "Build a daily pipeline that loads, checks and models data", "eng", "class", "608"],
      ["5.3", "Spark in practice", "Process a table too big for memory and fix a slow join", "eng", "class", "608"],
      ["5.4", "Streams, NoSQL and spatial data", "Handle live events and pick the right kind of database", "eng", "class", "608"],
      ["5.5", "Cloud basics", "Run a job in the cloud without a surprise bill", "eng", "", ""],
    ], project: "4" },
    { n: 6, name: "Deep learning and AI", short: "AI", aim: "Build a small one by hand, then use the big ones properly.", match: "Part of DATA 607", mods: [
      ["6.1", "Neural networks from scratch", "Write backpropagation yourself in plain Python", "ai", "", ""],
      ["6.2", "Training networks that work", "Fine-tune an image model and know why it improved", "ai", "", ""],
      ["6.3", "Language and transformers", "Explain attention and fine-tune a small text model", "ai", "gap", ""],
      ["6.4", "Building with language models", "Build a tool that answers with sources, and score it", "ai", "gap", ""],
      ["6.5", "Agents", "Give a model tools, limits and a way to check its work", "ai", "gap", ""],
    ], project: "5" },
    { n: 7, name: "Shipping and responsibility", short: "Shipping", aim: "What turns a notebook into something people rely on.", match: "Ethics in DATA 604, 608", mods: [
      ["7.1", "Code other people can trust", "Test, package and review code so a teammate can run it first time", "code", "gap", ""],
      ["7.2", "Putting a model into use", "Serve a model, notice when it drifts and retrain it", "use", "gap", ""],
      ["7.3", "Ethics, privacy and fairness", "Audit a model for bias and know what Canadian privacy law asks", "ethics", "", ""],
    ], project: "6" },
    { n: 8, name: "Your direction", short: "Direction", aim: "Pick one of five. Each is three modules and a small project.", match: "Your specialization", mods: [
    ] },
    { n: 9, name: "Capstone and getting hired", short: "Capstone", aim: "Your question, your data, start to finish.", match: "DATA 692, 693 or 695", mods: [
      ["9.2", "Portfolio", "Show three case studies a hiring manager can read in five minutes", "ethics", "", ""],
      ["9.3", "Interview practice", "Answer SQL, statistics, modelling and case questions out loud", "ethics", "", ""],
    ], project: "C" },
  ],
  // Three streams. You pick one, and projects 1 to 5 follow it. 6 and the capstone are the same for everyone.
  // key, name, what it is about, which project fills which place, the direction in stage 8 that goes with it
  streams: [
    ["energy", "Energy and climate", "Carbon, power and wildfires, mostly with Alberta’s own numbers", { 1: "1e", 2: "2", 3: "3e", 4: "4e", 5: "5" }, "fin"],
    ["city", "City and maps", "How Calgary works, street by street: requests, river, homes, buses", { 1: "1", 2: "2c", 3: "3c", 4: "4", 5: "5c" }, "biz"],
    ["health", "Health", "Waits, flu, hidden illness and what drug labels say", { 1: "1h", 2: "2h", 3: "3h", 4: "4h", 5: "5h" }, "hea"],
  ],
  // The first character is the place in the route. All projects in one place teach the same skills, so hours, branches and help are the same.
  projects: {
    "1": {"title": "What is Calgary asking for?", "data": "311 service requests, City of Calgary open data", "out": "A dashboard and a one-page memo", "h": 8, "br": ["viz", "eng"], "help": "Steps given, code is yours"},
    "1e": {"title": "Where does Alberta’s carbon come from?", "data": "Yearly reports from every large plant, Government of Canada", "out": "A dashboard with a map and a one-page memo", "h": 8, "br": ["viz", "eng"], "help": "Steps given, code is yours"},
    "1h": {"title": "Who waits longest for surgery?", "data": "Waits for 14 kinds of care since 2008, every province", "out": "A dashboard and a one-page memo", "h": 8, "br": ["viz", "eng"], "help": "Steps given, code is yours"},
    "2": {"title": "How much power will Alberta need tomorrow?", "data": "Hourly load, Alberta Electric System Operator", "out": "A day-ahead forecast scored against “same as last week”", "h": 9, "br": ["cause", "viz"], "help": "Steps given, code is yours"},
    "2c": {"title": "How high will the Bow be tomorrow?", "data": "River flow at five places, Water Survey of Canada", "out": "A day-ahead forecast scored against “same as today”", "h": 9, "br": ["cause", "viz"], "help": "Steps given, code is yours"},
    "2h": {"title": "How much flu next week?", "data": "Hospital admissions for every US state, with the official forecasts", "out": "A forecast scored against the official one", "h": 9, "br": ["cause", "viz"], "help": "Steps given, code is yours"},
    "3": {"title": "How good was that chance?", "data": "Free StatsBomb football match data", "out": "An expected-goals model a coach could read", "h": 10, "br": ["viz", "eng", "ml"], "help": "Steps given, code is yours"},
    "3e": {"title": "Which small wildfires get big?", "data": "Every wildfire in Alberta’s forests since 2006", "out": "A risk score for the first hour, tested on five later years", "h": 10, "br": ["viz", "eng", "ml"], "help": "Steps given, code is yours"},
    "3c": {"title": "What is a home worth?", "data": "30,000 detached homes, City of Calgary assessments", "out": "A map of homes that stand out, with a fair test behind it", "h": 10, "br": ["viz", "eng", "ml"], "help": "Steps given, code is yours"},
    "3h": {"title": "Who has diabetes and doesn’t know it?", "data": "A US health survey with blood tests, 32,000 adults", "out": "A list of whom to invite, compared with the official test", "h": 10, "br": ["viz", "eng", "ml"], "help": "Steps given, code is yours"},
    "4": {"title": "Will the bus be late?", "data": "The live Calgary Transit feed, kept running for two weeks", "out": "A pipeline that survives, and a model that predicts lateness", "h": 14, "br": ["eng", "ml"], "help": "Brief and checkpoints"},
    "4e": {"title": "When is the power cleanest?", "data": "Alberta’s live power mix and wind forecasts, kept for two weeks", "out": "A pipeline that survives, and tomorrow’s four cleanest hours", "h": 14, "br": ["eng", "ml"], "help": "Brief and checkpoints"},
    "4h": {"title": "How long is the wait at emergency?", "data": "Posted waits at Alberta’s emergency rooms, kept for two weeks", "out": "A pipeline that survives, and a board that says what’s normal", "h": 14, "br": ["eng", "ml"], "help": "Brief and checkpoints"},
    "5": {"title": "Ask the filings", "data": "Public company reports from SEDAR+ and EDGAR", "out": "Answers with page references, scored on a test set you write", "h": 12, "br": ["eng", "ml", "ai"], "help": "Brief and checkpoints"},
    "5c": {"title": "Ask the bylaws", "data": "Nine City of Calgary bylaws, 262 pages", "out": "Plain answers with the page, scored on a test set you write", "h": 12, "br": ["eng", "ml", "ai"], "help": "Brief and checkpoints"},
    "5h": {"title": "Ask the drug label", "data": "Twelve official drug labels, openFDA", "out": "Answers in the label’s own words, scored on a test set you write", "h": 12, "br": ["eng", "ml", "ai"], "help": "Brief and checkpoints"},
    "6": {"title": "Make it live", "data": "Project 3, 4 or 5, your choice", "out": "A public app with tests, monitoring and a model card", "h": 8, "br": ["use", "ethics"], "help": "Brief only"},
    "C": {"title": "Capstone: a question of your own", "data": "You choose", "out": "Report, code, live app and a ten-minute talk", "h": 30, "br": ["code", "stats", "cause", "viz", "eng", "ml", "ai", "use", "ethics"], "help": "Your own question"},
  },
  // the machine-learning-first path; everything else follows in the usual order
  mlFirst: ['0.2', '1.3', '4.1', '4.2', '4.3', '4.4', '4.5', '4.6', 'P3', '6.1', '6.2', '6.3', '6.4', '6.5', 'P5', '7.1', '7.2', '7.3', 'P6'],
};
