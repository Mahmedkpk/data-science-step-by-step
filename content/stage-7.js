mod(String.raw`
7.1 | Code other people can trust
@try
All your tests pass. What do you know?
- The code is correct :: Only as correct as your tests are curious.
+ The code does what your tests ask, and nothing more :: Yes. A test you didn't write is a question you didn't ask.
- The code is fast :: Tests rarely check that.
@idea
### Write it so it can be tested
A function that takes values and returns values is easy to check. A function that reads a file, changes a global and prints a chart isn't. Push the reading and writing to the edges and keep the middle pure.

### What to test
You don't need hundreds. For data work, these find most bugs:

| Kind | Example |
| A case you can do by hand | 5 late out of 10 is 0.5 |
| The edges | No trips at all, one trip, every trip late |
| Something that's always true | A rate is between 0 and 1 |
| A bug you once had | The day with a missing stop id |
| The data itself | Keys unique, dates in range |

With pytest, a test is a function whose name starts with \`test_\`:

\`\`\`
from delays import late_rate

def test_half_late():
    assert late_rate(late=5, total=10) == 0.5

def test_no_trips():
    assert late_rate(late=0, total=0) == 0
\`\`\`

When you find a bug, write the failing test first, then fix it. It can't come back quietly.

### Let a machine check every push
{{Continuous integration::A service that runs your tests automatically each time you push, on a clean machine.}} runs the tests on a clean computer each time you push, so "works on my laptop" stops being an answer. With GitHub Actions it's one file, \`.github/workflows/tests.yml\`:

\`\`\`
name: tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: astral-sh/setup-uv@v7
      - run: uv sync
      - run: uv run ruff check .
      - run: uv run pytest
\`\`\`

\`ruff\` finds unused variables, undefined names and messy formatting in a second.

### Reviews
Keep each pull request to one idea, under about 300 changed lines. Say what changed, why, and how you checked. When you review: run it, read the tests first, ask questions instead of giving orders, and say what's good. In analysis work, review the reasoning as well as the code: is this the right question, the right rows, the right comparison?

### A release
Tag a version, write three lines about what's new, and make sure a stranger can go from the README to a result in under five minutes. Then watch someone try.
@play tests
A function works out the share of late buses: late ones divided by all. You've written one test: 0 of 10 gives 0. Three bugs are waiting.
? How many of the three does your one test miss?
- None :: It asks for zero, and zero comes out right in all three.
- One :: More than that.
+ All three :: Zero divided, rounded or multiplied is still zero.
= Catch “Divides by zero” :: bug=1 & caught=1
= Catch “Returns 50, not 0.5” :: bug=2 & caught=1
= Catch “Rounds down” :: bug=3 & caught=1
> Two tests are enough: 5 of 10, and 3 of 0. One ordinary case and one strange case find more than ten easy ones. Green means your tests pass. It doesn't mean the code is right.
@watch
- 6tNS--WetLI | Python Tutorial: Unit Testing Your Code with the unittest Module | Corey Schafer | 40
- DhUpxWjOhME | Automated Testing in Python with pytest, tox, and GitHub Actions | mCoding | 0
@read
- Collaborative Software Development, UBC | https://ubc-mds.github.io/DSCI_524_collab-sw-dev/
- The Missing Semester, on code quality | https://missing.csail.mit.edu/
- pytest, get started | https://docs.pytest.org/en/stable/getting-started.html
- Google's guide to code review | https://google.github.io/eng-practices/review/
@code
### Write tests that catch bugs
Below are one correct version of \`late_rate\` and three broken ones. Write \`passes(f)\`: it returns True only if \`f\` behaves properly. It must accept the good one and reject all three others.
--- start
def good(late, total):
    return late / total if total else 0.0

def crashes(late, total):
    return late / total

def percent(late, total):
    return 100 * late / total if total else 0.0

def rounds(late, total):
    return round(late / total) if total else 0.0

def passes(f):
    """True if f behaves like a proper late rate."""
    try:
        assert f(0, 10) == 0
        # your turn: add the checks that catch the three bugs
    except (AssertionError, ZeroDivisionError):
        return False
    return True

for f in (good, crashes, percent, rounds):
    print(f"{f.__name__:>8}: {'passes' if passes(f) else 'caught'}")
--- check
ok(passes(good), "The correct version passes")
ok(not passes(crashes), "Caught: it crashes when there are no trips")
ok(not passes(percent), "Caught: it returns 50 instead of 0.5")
ok(not passes(rounds), "Caught: it rounds")
ok(passes(lambda late, total: (late * 1.0) / total if total > 0 else 0), "A different correct version passes too, so you're testing behaviour, not one way of writing it")
--- answer
def good(late, total):
    return late / total if total else 0.0

def crashes(late, total):
    return late / total

def percent(late, total):
    return 100 * late / total if total else 0.0

def rounds(late, total):
    return round(late / total) if total else 0.0

def passes(f):
    """True if f behaves like a proper late rate."""
    try:
        assert f(0, 10) == 0
        assert f(1, 4) == 0.25           # a case done by hand
        assert f(0, 0) == 0              # the edge: no trips at all
        assert 0 <= f(9, 9) <= 1         # always true of a rate
    except (AssertionError, ZeroDivisionError):
        return False
    return True

for f in (good, crashes, percent, rounds):
    print(f"{f.__name__:>8}: {'passes' if passes(f) else 'caught'}")
@todo Tests and a release for a project you've finished
Take project 1, 2 or 3 and bring it up to standard.

1. Move the cleaning steps out of the notebook into \`src/clean.py\`, as functions that take a table and return a table.
2. Write five tests: one by hand, two edges, one always-true, one bug you really had.
3. Add \`tests.yml\` from above and push. Then break something on purpose in a branch, open a pull request, and watch it turn red.
4. Run \`ruff check --fix .\` and commit the result on its own.
5. Ask someone to clone it and get to a result using only the README. Fix whatever they stumble on.
6. Tag it: \`git tag v1.0\`, \`git push --tags\`, then write a release on GitHub with three lines of notes.
@quiz
? You find a bug in production. What do you do first? !
- Fix it quickly
+ Write a test that fails because of it, then fix it
- Roll back everything
- Tell no one
> The failing test proves you've found the cause, and it stops the bug from coming back.
? Which function is easiest to test? !
+ One that takes a table and returns a table
- One that reads from the database and emails the result
- One that uses three global settings
- One that draws a chart
> Everything it needs comes in and everything it does comes out, so a test takes three lines. The others need a database, hidden settings or someone to look.
? A colleague's pull request changes 2,400 lines. What do you ask for?
- More comments
- A faster computer
+ Smaller pieces, each with one purpose
- A longer description
> Nobody spots a mistake in 2,400 lines. Small changes get read properly and can be undone one at a time.
? What does running tests on every push give you that running them yourself doesn't?
- Better tests
+ A clean machine, every time, even when you forget
- Faster code
- Fewer bugs in the data
> Your own machine has files and versions that others don't. A fresh one each time finds what works only for you.
? Your function should return a share. Which test is worth most for the least effort?
- It returns exactly 0.4371 on the full dataset
+ It's between 0 and 1 for a range of inputs, and right on one small case you did by hand
- It runs without an error
- It's faster than last week
> One exact number breaks whenever the data changes. A rule that must always hold, plus one small case by hand, catches most mistakes.
@back
A classmate says tests are a waste of time for data analysis. What's your honest answer?
> For a chart I'll throw away tomorrow, they're right. For anything I'll run again or someone will act on, a handful of tests costs twenty minutes and saves the day I'd spend working out why last month's number changed. The most valuable ones check the data, not the code.
`);

mod(String.raw`
7.2 | Putting a model into use
@try
Your model scored 0.91 in testing. Six months after launch nobody's complained. How's it doing?
- Fine, no complaints :: Users rarely know a prediction was wrong. They just stop trusting it.
+ You don't know :: Right. The world has moved and nothing's been measuring. Silence isn't a metric.
- Better, it's had time to learn :: Models don't learn on their own once they're deployed.
@idea
### Three ways to serve
| How | When it fits |
| **In batches**, overnight, results in a table | Predictions can wait. Simplest by far, so start here |
| **On request**, through a web address | The answer depends on something that's just happened |
| **Inside the app or device** | No connection, or no data may leave |

For the second, FastAPI turns a function into a service. Three rules: check the input before the model sees it, load the model once at startup, and return the model's version with each answer.

\`\`\`
class Request(BaseModel):
    service: str
    hour: int = Field(ge=0, le=23)

@app.post("/predict")
def predict(r: Request):
    chance = model.predict_proba(to_row(r))[0, 1]
    log(r, chance, VERSION)
    return {"chance_late": round(chance, 3), "model": VERSION}
\`\`\`

Save the preprocessing together with the model, as one pipeline. When training and serving compute a column in slightly different ways, the model is quietly fed nonsense. That's {{training–serving skew::The same feature is computed differently in training and in live use. The model works as designed on inputs it never learned about.}}.

### Watch four things
1. **The service**: is it up, how slow, how many errors?
2. **The inputs**: more blanks than usual, new categories, shifted values?
3. **The predictions**: did the share of "late" jump from 12% to 40% overnight?
4. **The truth**, when it arrives. Weeks later you find out what really happened. Join it to your log and score the model again.

The usual measure of a shifted input is the {{population stability index::Compares the share of values in each of ten bins now with the share at training time. Under 0.1 is calm, over 0.25 is an alarm.}}:

$$\text{PSI} = \sum_{\text{bins}} (q_i - p_i)\ln\frac{q_i}{p_i}$$

with $p$ the share in each bin at training time and $q$ the share now. Rules of thumb: under 0.1 calm, 0.1 to 0.25 look, over 0.25 act. Drift in an input the model barely uses doesn't matter, so weigh alarms by importance.

### Change it carefully
- **Shadow**: the new model runs beside the old one, and only its log is read.
- **Canary**: it answers 5% of requests, then 25%, then all.
- **Rollback**: going back to the old version must take one command. Practise it.

Retrain on a schedule or when an alarm goes off, and never let a new model replace the old one without beating it on recent data.

### Write down what ran
Which data, which code, which settings, which score. MLflow or a plain table will do. Six months on, someone will ask why the model said what it said.
@play drift
A model is right 90% of the time. Then the world changes slowly. You've set an alarm that goes off when today's data looks different enough, at a score of 0.25.
# 50 | 90 | 1 | 87 | 3 | {}% | about 87%
? How often is the model still right when the alarm goes off?
= Move the world until the alarm goes off :: n1>=0.25
= Move it as far as it goes :: s1>=2.5
> The alarm comes early, with only three points lost. That's what makes it useful: you see that the data changed long before you know which answers were wrong. Ignore it, and you end up at 62%.
@watch
- XwTH8BDGzYk | MLOps maturity model | MLOps Zoomcamp | 14
- cESCQE9J3ZE | Getting started with MLflow | MLOps Zoomcamp | 11
- JMGe4yIoBRA | Three ways of deploying a model | MLOps Zoomcamp | 13
- D7wfMAdgdF8 | Web-services: Deploying models with Flask and Docker | MLOps Zoomcamp | 28
- SQ0jBwd_3kk | Intro to ML monitoring | MLOps Zoomcamp | 12
- kP3lzh_HfWY | Evidently metrics calculation | MLOps Zoomcamp | 10
@read
- Made With ML | https://madewithml.com/
- Rules of Machine Learning, Google | https://developers.google.com/machine-learning/guides/rules-of-ml
- FastAPI, first steps | https://fastapi.tiangolo.com/tutorial/first-steps/
- Hidden Technical Debt in Machine Learning Systems | https://proceedings.neurips.cc/paper_files/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html
@code numpy
### Build the drift alarm
Cut the training values into ten bins with equal counts. Compare today's shares with those, and turn the score into a decision.
--- start
import numpy as np
rng = np.random.default_rng(0)
train = rng.gamma(2, 3, 20000)

def psi(train, live, bins=10):
    edges = np.quantile(train, np.linspace(0, 1, bins + 1))
    edges[0], edges[-1] = -np.inf, np.inf
    p = np.histogram(train, edges)[0] / len(train)
    q = np.histogram(live, edges)[0] / len(live)
    p, q = np.clip(p, 1e-4, None), np.clip(q, 1e-4, None)     # no zeros inside a log
    return 0.0                    # your turn

def decide(score):
    return "calm"                 # your turn: "calm" under 0.1, "look" up to 0.25, otherwise "alarm"

for name, live in [("a normal week", rng.gamma(2, 3, 2000)), ("slightly slower", rng.gamma(2, 3.8, 2000)), ("a snowstorm", rng.gamma(2, 6, 2000))]:
    s = psi(train, live)
    print(f"{name:>16}: {s:.3f}  {decide(s)}")
--- check
import numpy as np
r = np.random.default_rng(5); base = r.normal(0, 1, 50000)
ok(psi(base, r.normal(0, 1, 50000)) < 0.01, "The same world scores close to zero")
ok(abs(psi(base, r.normal(0.5, 1, 50000)) - 0.25) < 0.05, "Half a standard deviation of movement scores about 0.25")
ok(psi(base, np.full(100, 99.0)) > 5, "Values never seen before set it off")
ok([decide(x) for x in (0.05, 0.1, 0.2, 0.3)] == ["calm", "look", "look", "alarm"], "Each score leads to a decision")
--- answer
import numpy as np
rng = np.random.default_rng(0)
train = rng.gamma(2, 3, 20000)

def psi(train, live, bins=10):
    edges = np.quantile(train, np.linspace(0, 1, bins + 1))
    edges[0], edges[-1] = -np.inf, np.inf
    p = np.histogram(train, edges)[0] / len(train)
    q = np.histogram(live, edges)[0] / len(live)
    p, q = np.clip(p, 1e-4, None), np.clip(q, 1e-4, None)     # no zeros inside a log
    return float(np.sum((q - p) * np.log(q / p)))

def decide(score):
    return "calm" if score < 0.1 else "look" if score <= 0.25 else "alarm"

for name, live in [("a normal week", rng.gamma(2, 3, 2000)), ("slightly slower", rng.gamma(2, 3.8, 2000)), ("a snowstorm", rng.gamma(2, 6, 2000))]:
    s = psi(train, live)
    print(f"{name:>16}: {s:.3f}  {decide(s)}")
@lab 7-2-serve-and-watch.ipynb | A live service with a drift alarm | 150
Wrap the late-request model from stage 4 in a FastAPI service, reject bad input, and log every call. Replay a winter through it, watch the alarm go off, retrain, compare the new model with the old one on the same recent weeks, and only then switch. Then switch back, because you should know how.
@quiz
? The model needs "average wait last week". In training you computed it in pandas, live in SQL, and they differ slightly. What's this called? !
- Overfitting
- Concept drift
+ Training–serving skew
- A canary
> Two programs that should do the same thing drift apart. Compute it in one place and use it in both.
? You want to try a new model on real traffic with no risk to users. What do you use? !
- A canary at 50%
+ Shadow mode
- A full switch on a Friday
- A larger test set
> In shadow mode the new model sees real traffic and its answers are only logged. A canary does show them to some people.
? Predictions of "late" jump from 12% to 41% overnight. What do you check first?
- Whether the buses got worse
+ Whether an input broke, such as a column that's now blank or in new units
- Whether to retrain
- Whether the threshold is fair
> The world rarely triples overnight. A blank column or a changed unit does it easily, and it's quick to check.
? The true outcome arrives 30 days after each prediction. What can you watch in the meantime?
- Nothing
- Accuracy
+ Drift in the inputs and in the predictions
- Only uptime
> You can't score the model yet, but you can see whether its inputs or predictions have moved away from training. That's your early warning.
? A nightly job could do it, but the team wants a live prediction service. What's your question?
+ Does anything about the answer change between midnight and when it's used?
- Which cloud?
- How many machines?
- Which framework is fastest?
> If the answer at midnight is still right at noon, a table filled overnight is simpler, cheaper and easier to fix.
? You retrained on last month and the new model scores 0.01 lower on recent data. What do you do?
- Deploy it, it's fresher
+ Keep the old one and find out what's different
- Average the two
- Retrain until it's higher
> Newer isn't better by itself. A new model has to win on the same recent data, and a drop may point to a problem in last month's rows.
@back
Explain to a manager why a finished model still needs a monthly budget.
> The model learned what the world looked like last spring. Prices, customers and the weather keep moving, so it slowly gets worse, and nobody gets an error message when that happens. The budget pays for watching it, checking its answers against what really happened, and updating it before you'd notice in the sales figures.
`);

mod(String.raw`
7.3 | Ethics, privacy and fairness
@try
You remove gender from a hiring model so it can't discriminate. Did it work?
- Yes, it can't see gender :: It can't see the column. It can see everything that goes with it.
+ Probably not :: Right. Hobbies, first names, gaps in a CV and part-time work all carry it. Without the column, you can't even check.
- Yes, if you also remove age :: Same problem, twice.
@idea
### Start with whether, not how
Before the model: what decision does it feed, who's affected, what happens to someone it gets wrong, and can they find out and object? If you'd be uncomfortable explaining it to that person, that's information.

Ask what the label really measures. A system meant to find the sickest patients was trained on health spending. It ranked Black patients as healthier than equally sick white patients, because less had been spent on them. The model was accurate. The target was wrong.

### Fairness has more than one meaning
| Rule | In words | Fits when |
| Equal selection | Same share approved in each group | You doubt the labels themselves |
| Equal opportunity | Of those who deserve a yes, the same share get one | Missing a good candidate is the harm |
| Calibration | A score of 0.7 means the same in each group | People act on the score |

When groups differ in their underlying rates, you can't have all three. That's mathematics, not a failure of effort. So someone has to choose, and it shouldn't be you alone at midnight. Write down which was chosen, by whom, and why.

### Measure it
Score the model separately for each group: selection rate, false alarms, misses, calibration. Report the group sizes too, since 12 people prove nothing. Then look where groups overlap, because a model can be fair to women and fair to newcomers and still fail women who are newcomers.

### Privacy in practice
- **Collect less.** You can't leak what you don't have.
- **Removing names isn't enough.** Birth date, sex and postal code together single out most people. In a {{k-anonymous::Every combination of identifying traits is shared by at least k people, so nobody can be narrowed down to fewer than k.}} table, everyone hides in a crowd of at least $k$.
- **Use it for what you said.** New purpose, new permission.
- **Know when it'll be deleted.**

### What the law asks here
This is a map, not legal advice, checked in December 2026.

- **Canada, private companies.** The federal law is PIPEDA: say why you're collecting, get meaningful consent, keep it safe, let people see their data, report serious breaches. [Bill C-36](https://gowlingwlg.com/en/insights-resources/articles/2026/understanding-bill-c36), introduced in June 2026, would replace its privacy part and add rules on automated decisions. It was still a bill when this was written.
- **Alberta.** Most private organizations here fall under the province's own [PIPA](https://www.alberta.ca/personal-information-protection-act-engagement), which is being updated. Public bodies have a newer law that makes them tell you when they put your data into an automated system.
- **Quebec** already requires telling people when a decision about them was made entirely by a machine, and letting them put their case to a person.
- **Europe** treats hiring, credit and similar systems as [high-risk](https://www.europarl.europa.eu/legislative-train/package-digital-package/file-digital-omnibus-on-ai), with duties that start on 2 December 2027. They apply to you if your system is used there.

### The one-page model card
What it's for and what it isn't for. What it was trained on, and who's missing. How well it does, by group. What it gets wrong. Who to contact. If you can't fill it in, you're not ready to launch.
@play fair
A bank's model scores two groups. Everyone above the same cut-off gets a loan. Coloured dots are people who would have paid it back.
? Same cut-off for everyone. Do good payers in both groups have the same chance?
- Yes, it's the same rule for all :: The rule is the same. The scores aren't: group B's are lower, even for good payers.
+ No, good payers in group B get fewer loans :: 96% of good payers in A get one, and 77% in B.
- No, good payers in group A get fewer loans :: It's the other way round.
= Give both groups the same share of loans :: p1=1
= Give good payers in both groups the same chance :: p1=2
> Three rules, each somebody's idea of fair, and you can't have all of them at once. Which one is right isn't a question about data. People have to decide it, so write down who did, and why.
@watch
- CyCUZAf8xSU | MIT 6.S191 (2025): A Hipocratic Oath, for *your* AI (Comet ML) | Alexander Amini | 51
@read
- Practical Data Ethics, fast.ai | https://ethics.fast.ai/
- Fairness and Machine Learning, a free book | https://fairmlbook.org/
- Privacy Commissioner of Canada | https://www.priv.gc.ca/en/
- Model Cards for Model Reporting | https://arxiv.org/abs/1810.03993
- Dissecting racial bias in a health algorithm | https://www.science.org/doi/10.1126/science.aax2342
@code numpy
### Score each group on its own
A lending model looks fine overall. Fill in the three measures per group and find out who it's failing.
--- start
import numpy as np
rng = np.random.default_rng(1)
n = 6000
group = np.where(rng.random(n) < 0.8, "A", "B")
repays = rng.random(n) < 0.7
signal = np.where(group == "A", 1.6, 0.7)               # the model knows less about group B
score = 1 / (1 + np.exp(-(signal * np.where(repays, 1, -1) + rng.normal(0, 1, n) + np.where(group == "A", 0.4, -0.1))))
yes = score > 0.5

def report(group, repays, yes):
    out = {}
    for g in ("A", "B"):
        m = group == g
        out[g] = {"people": int(m.sum()),
                  "approved": 0.0,          # your turn: share of the group approved
                  "good approved": 0.0,     # your turn: of those who repay, the share approved
                  "bad approved": 0.0}      # your turn: of those who don't, the share approved
    return out

print("overall right:", round(float(np.mean(yes == repays)), 3))
for g, r in report(group, repays, yes).items():
    print(g, {k: round(v, 2) for k, v in r.items()})
--- check
import numpy as np
r = report(group, repays, yes)
g = group == "B"
ok(abs(r["B"]["approved"] - yes[g].mean()) < 1e-9, "The selection rate is right")
ok(abs(r["B"]["good approved"] - yes[g & repays].mean()) < 1e-9 and abs(r["A"]["bad approved"] - yes[(group == "A") & ~repays].mean()) < 1e-9, "So are the two rates that depend on the outcome")
ok(r["A"]["good approved"] - r["B"]["good approved"] > 0.15, "Good borrowers in group B are turned down far more often")
t = report(np.array(["A", "A", "B", "B"]), np.array([True, False, True, False]), np.array([True, True, False, False]))
ok(t["A"]["good approved"] == 1 and t["B"]["approved"] == 0, "It works on a table small enough to check by eye")
--- answer
import numpy as np
rng = np.random.default_rng(1)
n = 6000
group = np.where(rng.random(n) < 0.8, "A", "B")
repays = rng.random(n) < 0.7
signal = np.where(group == "A", 1.6, 0.7)               # the model knows less about group B
score = 1 / (1 + np.exp(-(signal * np.where(repays, 1, -1) + rng.normal(0, 1, n) + np.where(group == "A", 0.4, -0.1))))
yes = score > 0.5

def report(group, repays, yes):
    out = {}
    for g in ("A", "B"):
        m = group == g
        out[g] = {"people": int(m.sum()),
                  "approved": yes[m].mean(),
                  "good approved": yes[m & repays].mean(),
                  "bad approved": yes[m & ~repays].mean()}
    return out

print("overall right:", round(float(np.mean(yes == repays)), 3))
for g, r in report(group, repays, yes).items():
    print(g, {k: round(v, 2) for k, v in r.items()})
@code pandas
### Can you pick someone out?
Names are gone from this table. Write \`smallest_crowd\`: the size of the smallest group of people who share the same values in the given columns. Then blur the table until nobody stands in a crowd smaller than 3.
--- start
import pandas as pd
people = pd.DataFrame({
    "age": [23, 24, 27, 31, 33, 38, 41, 44, 47, 52, 55, 58],
    "postal": ["T2P 1J9", "T2P 3K2", "T2P 0A1", "T3A 2B4", "T3A 5C1", "T3A 1J1", "T2P 9Z9", "T2P 4T4", "T2P 6N6", "T3A 8K8", "T3A 3V3", "T3A 7B2"],
    "visits": [1, 4, 2, 9, 0, 3, 2, 7, 1, 5, 2, 6],
})

def smallest_crowd(df, columns):
    return 0                      # your turn: group by the columns and take the smallest size

def blur(df):
    out = df.copy()
    # your turn: turn age into a ten-year band such as "20s", keep only the first 3 letters of postal
    return out

print("before:", smallest_crowd(people, ["age", "postal"]), " after:", smallest_crowd(blur(people), ["age", "postal"]))
--- check
ok(smallest_crowd(people, ["age", "postal"]) == 1, "Before blurring, every person is one of a kind")
b = blur(people)
ok(smallest_crowd(b, ["age", "postal"]) == 3, "Afterwards everyone shares their traits with at least two others")
ok(list(b.visits) == list(people.visits) and people.age.iloc[0] == 23, "The numbers you study are intact, and so is the original")
--- answer
import pandas as pd
people = pd.DataFrame({
    "age": [23, 24, 27, 31, 33, 38, 41, 44, 47, 52, 55, 58],
    "postal": ["T2P 1J9", "T2P 3K2", "T2P 0A1", "T3A 2B4", "T3A 5C1", "T3A 1J1", "T2P 9Z9", "T2P 4T4", "T2P 6N6", "T3A 8K8", "T3A 3V3", "T3A 7B2"],
    "visits": [1, 4, 2, 9, 0, 3, 2, 7, 1, 5, 2, 6],
})

def smallest_crowd(df, columns):
    return int(df.groupby(columns).size().min())

def blur(df):
    out = df.copy()
    out["age"] = (out.age // 10 * 10).astype(str) + "s"
    out["postal"] = out.postal.str[:3]
    return out

print("before:", smallest_crowd(people, ["age", "postal"]), " after:", smallest_crowd(blur(people), ["age", "postal"]))
@lab 7-3-bias-audit.ipynb | A bias audit and a one-page model card | 100
A risk score used in US courts, and the public data journalists used to question it. You reproduce both sides of a famous argument, see that both are arithmetically right, and find the choice hiding underneath. Then you write the model card it should have had.
@quiz
? A model is 92% accurate overall. What do you need before calling it fair? !
- Nothing more, 92% is high
+ Its errors for each group, separately, with group sizes
- The list of columns, without gender
- A second model that agrees
> An average can hide a group it fails. Sizes matter too, because 60% right out of ten people says little.
? Two groups have different true default rates. Can one score be calibrated in both and also have equal false-alarm rates? !
- Yes, with enough data
- Yes, with a better model
+ In general, no
- Only for small groups
> When the true rates differ, a score that means the same in both groups gives different false-alarm rates, except in special cases. Someone has to choose what matters more.
? A table has birth date, sex and full postal code, but no names. Is it anonymous?
- Yes
+ No, that combination points to one person most of the time
- Only if it's encrypted
- Yes, if it's small
> Few people share all three, and another list with the same columns supplies the name.
? You collected emails to send receipts. Marketing wants to train a model on them. What do you ask?
- Whether the model is accurate
+ Whether people agreed to that use, because it's a new purpose
- Whether the emails are valid
- Whether it can be done by Friday
> People agreed to the purpose they were told about. A new one needs its own consent or another legal ground.
? A model predicts "future arrests" to estimate "future crime". What's the problem?
- Too few columns
- It needs calibration
+ Arrests depend on where police look, so the label itself is skewed
- Crime can't be a number
> More patrols mean more arrests, which bring more patrols. The model learns where police went, not where crime was.
@back
Someone was turned down by your model and asks why. What should you be able to tell them?
> What the decision was based on, in words they understand, and which facts counted most against them. Which of those facts they can check and correct. That a person will look at it again if they ask, and how to ask. If I can't say those four things, the model shouldn't be making that decision.
`);
