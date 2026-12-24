# Data science, step by step

This is a free data science course that you take at your own pace. It has ten modules with 35 lessons, six projects, a capstone and five specializations.

Every lesson begins with an overview and then goes through the same steps: read the explanation, try it in an interactive figure, watch a video, practise, take a quiz and explain the topic in your own words. Python and SQL run in the page. Quiz questions you got wrong come back later for review. Most of the data is about Calgary and Alberta.

The projects follow one of three themes: **Energy and climate**, **City and maps**, or **Health**. You choose one and can change it at any time.

There's nothing to install and no account. Progress is saved in your browser. Under Progress, Settings you can save a backup, load one, and choose light or dark.

## What's in here

| Folder | What it holds |
|---|---|
| `index.html`, `css/site.css` | The page around everything, and the look |
| `js/app.js`, `js/ui.js` | The pages, and the small parts they share: icons, messages, definitions, options |
| `js/outline.js` | Modules, lessons, projects, subjects, and the machine-learning-first order. A module is called `stage` in the code, a subject `branch` |
| `content/` | The lessons, projects, specializations, SQL questions and interview questions |
| `js/figures.js` | The interactive figures |
| `js/guess.js` | The guess that comes before a figure, and the things to find out |
| `labs/` | 39 notebooks for Google Colab: 21 labs, 16 project starters, one for the Health specialization and one for the capstone |
| `data/`, `labs/data/` | Small samples: 311 requests, buses, the power mix, wildfires |
| `tools/check_lessons.py` | Checks every exercise |

## Change a lesson

Lessons are plain text in `content/stage-N.js`. Each one is a `mod(...)` block, and sections start with `@`:

```
mod(String.raw`
4.3 | Trees, forests and boosting
@intro
What the lesson is about and why it is useful, in two or three sentences. Shown in the overview.
@idea
The explanation. ### makes a heading, | makes a table, {{term::meaning}} makes a word with a definition.
@try
The question of the quick check below the explanation?
- A wrong answer :: The reason why it is wrong.
+ The right answer :: The reason why it is right.
@play tree
What the figure called "tree" shows and what its controls do (see js/figures.js).
? What do you expect to happen?
- A wrong answer :: What to say about it afterwards.
+ The right one :: What to say about it afterwards.
= A task that names the button or slider :: s1>=12
= Another task :: p1=2 & n1<0.3
> The explanation, shown when all tasks are completed.
@watch
- videoId | Title | Who | minutes
- videoId | Title | Who | minutes | link      (add "link" if the owner has switched off playing on other sites)
@read
- Title | https://address
@code numpy scikit-learn
### An exercise that runs in the page
--- start
the code people see first
--- check
ok(condition, "what it proves")
--- answer
the working answer
@lab 4-3-late-requests.ipynb | Title
What they'll do in the notebook.
@quiz
? A question? !                               (the ! puts it in the placement test)
- Wrong
+ Right
> Why.
@back
The question to explain back.
> A sample answer.
@more
Where to go next.
`);
```

Instead of options, a guess can be a number: `# from | to | step | the truth | how near counts as close | {} percent | about 25 percent`. Or a line to draw: `~ draw`, if the figure has an `a.curve(...)`.

After `::` stands what has to be true in the figure: `s1` is the first slider, `p1` the first row of choices (from 0), `n1` the first number shown, `b1` how often the first button was pressed, and `t~word` means the typed text has that word. A figure can add names of its own with `a.state(...)`.

Inside a lesson, write a backtick as `` \` `` and a dollar sign as `\$`. A formula goes between two dollar signs.

How to write: use complete sentences and ordinary words, say what to do before you say why, and explain a term when it first appears. No slogans, no jokes at the end of a paragraph, no estimates of how long something takes.

Then run `python tools/check_lessons.py 4.3`. It needs Node, numpy, pandas, scipy, scikit-learn and statsmodels. The answer must pass its own checks, and the starting code must not.

## Change a project or a theme

- What each project is called, what it uses and how long it takes: `projects` in `js/outline.js`.
- Which projects a theme has: `streams` in `js/outline.js`. The first character of a project's id is its place on the route, so `1`, `1e` and `1h` are three versions of project 1. Give all versions of one place the same hours and branches, so the route stays the same for everyone.
- The pages themselves: `content/projects.js` for the first six, `content/streams.js` for the other ones. Every page has a brief, links to the data, six steps, a marking table and what to do next.

## Look at it on your computer

Open `index.html`. That's it. Python, fonts and videos come from the internet, so you need to be online.

## Put it online

In the repo on GitHub: **Settings → Pages → Deploy from a branch → `main`, `/ (root)` → Save**. A minute later it's at `https://<you>.github.io/data-science-step-by-step/`.

If you use another repo name, change `repo` in `js/outline.js`, and the address inside `labs/6-4-ask-this-course.ipynb`, `labs/p3-wildfires.ipynb`, `labs/p4-late-buses.ipynb` and `labs/p4-cleanest-hour.ipynb`. The badges at the top of the notebooks point to the repo too.

## Credits

- Contains information licensed under the Open Government Licences of the [City of Calgary](https://data.calgary.ca/stories/s/Open-Calgary-Terms-of-Use/u45n-7awa) (311 requests, buses) and [Alberta](https://open.alberta.ca/licence) (wildfires).
- `labs/data/power-sample.zip` holds reports of the Alberta Electric System Operator, unchanged. [Their terms](https://www.aeso.ca/legal/) allow copies for personal, educational and non-commercial use. Ask them before anything else.
- Nothing from Alberta Health Services is in here, because [their terms](https://www.albertahealthservices.ca/about/page635.aspx) don't allow passing it on. The emergency project comes with made-up practice data instead.
- Everything else is fetched by the notebooks when you run them, and each project page names the source. Name it too when you publish.
- Icons by [Lucide](https://lucide.dev), ISC License, full text in `icons-license.txt`.
- The videos, books and notes belong to the people who made them. The site only links to them.
- Runs on [Pyodide](https://pyodide.org/), [sql.js](https://sql.js.org/) and [KaTeX](https://katex.org/).
