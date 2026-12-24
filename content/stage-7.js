mod(String.raw`
7.1 | Code other people can trust
@intro
Your code is more useful when others can run it, understand it and rely on it. In this lesson you learn how to write tests, how to run them automatically on GitHub and how to work with other people's code.
@idea
### Code that can be tested
A function that receives values and returns a value is easy to test. A function that reads a file, changes global settings and draws a chart is not. Put reading and writing in separate functions, and keep the calculations in between.

### What to test
You don't need hundreds of tests. For data analysis, these kinds find most errors:

| Kind of test | Example |
| A simple case you can calculate by hand | 5 late buses out of 10 are 0.5 |
| Special cases | No trips, only one trip, all trips late |
| Something that is always true | A share is between 0 and 1 |
| An error you once had | The day with a missing stop id |
| The data itself | Keys are unique, dates are possible |

With pytest, a test is a function whose name begins with \`test_\`:

\`\`\`
from delays import late_rate

def test_half_late():
    assert late_rate(late=5, total=10) == 0.5

def test_no_trips():
    assert late_rate(late=0, total=0) == 0
\`\`\`

When you find an error, first write a test that fails because of it, and then correct the code. The test prevents the error from coming back.

### Running tests automatically
{{Continuous integration::A service that runs your tests on a new, empty computer each time you push code.}} runs your tests each time you push code to GitHub. Because it uses an empty computer, you also notice when something only works on your own. With GitHub Actions, you need one file, \`.github/workflows/tests.yml\`:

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

\`ruff\` finds unused variables, unknown names and similar problems.

### Code reviews
When you want to add a change to a project, you open a pull request. Keep it small, with one purpose and fewer than about 300 changed lines. Describe what you changed, why, and how you tested it.

When you review someone else's code, run it, read the tests first and ask questions instead of giving orders. Also say what you like. In an analysis, check the reasoning too: does it answer the right question with the right data?

### Releases
When a version is finished, give it a number and describe in a few lines what is new. Make sure that someone else can get a result with the help of the README alone. The best way to find out is to watch someone try.
@try
All of your tests pass. What do you know about your code?
- It is correct :: The tests may not cover the part that contains an error.
+ It passes the cases you have tested :: You know nothing about cases for which there is no test.
- It is fast :: Tests usually do not measure this.
@play tests
A function calculates the share of late buses by dividing the late ones by all buses. Below you see four tests. The buttons add an error to the function, and you see which tests fail.
? You have only one test: 0 late buses out of 10 should give 0. How many of the three errors does this test miss?
- None :: The result 0 is correct with all three errors, so the test always passes.
- One :: It misses more than one.
+ All three :: If you multiply or round zero, it is still zero, so the errors have no effect on this test.
= Select “Divides by zero” and choose a test that fails. :: bug=1 & caught=1
= Select “Returns 50, not 0.5” and choose a test that fails. :: bug=2 & caught=1
= Select “Rounds down” and choose a test that fails. :: bug=3 & caught=1
> Two tests are enough to find all three errors: 5 of 10, and 3 of 0. One normal case and one special case are more useful than ten similar ones. If all tests pass, this does not prove that the code is correct.
@watch
- 6tNS--WetLI | Python Tutorial: Unit Testing Your Code with the unittest Module | Corey Schafer | 40
- DhUpxWjOhME | Automated Testing in Python with pytest, tox, and GitHub Actions | mCoding | 0
@read
- Collaborative Software Development, UBC | https://ubc-mds.github.io/DSCI_524_collab-sw-dev/
- The Missing Semester, on code quality | https://missing.csail.mit.edu/
- pytest, get started | https://docs.pytest.org/en/stable/getting-started.html
- Google's guide to code review | https://google.github.io/eng-practices/review/
@code
### Write tests that find errors
Below are one correct version of \`late_rate\` and three with an error. Write \`passes(f)\`, which returns True only if \`f\` works correctly. It should accept the correct version and reject the three others.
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
    """Returns True if f calculates the rate of late trips correctly."""
    try:
        assert f(0, 10) == 0
        # your code here: add checks that find the three mistakes
    except (AssertionError, ZeroDivisionError):
        return False
    return True

for f in (good, crashes, percent, rounds):
    print(f"{f.__name__:>8}: {'accepted' if passes(f) else 'mistake found'}")
--- check
ok(passes(good), "The correct version is accepted")
ok(not passes(crashes), "Found: this version causes an error if there are no trips")
ok(not passes(percent), "Found: this version returns 50 instead of 0.5")
ok(not passes(rounds), "Found: this version rounds the result")
ok(passes(lambda late, total: (late * 1.0) / total if total > 0 else 0), "A different correct version is also accepted, because the test checks the result and not the code")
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
    """Returns True if f calculates the rate of late trips correctly."""
    try:
        assert f(0, 10) == 0
        assert f(1, 4) == 0.25           # an example that you can calculate yourself
        assert f(0, 0) == 0              # a special case: no trips
        assert 0 <= f(9, 9) <= 1         # a rate is always between 0 and 1
    except (AssertionError, ZeroDivisionError):
        return False
    return True

for f in (good, crashes, percent, rounds):
    print(f"{f.__name__:>8}: {'accepted' if passes(f) else 'mistake found'}")
@todo Add tests to one of your projects and publish a release
Choose project 1, 2 or 3 and do the following.

1. Move the cleaning steps from the notebook to \`src/clean.py\`, as functions that receive a table and return a table.
2. Write five tests: one simple case, two special cases, one rule that is always true and one error you really had.
3. Add the file \`tests.yml\` from above and push it. Then create a branch, add an error on purpose, open a pull request and check that the tests fail.
4. Run \`ruff check --fix .\` and commit the result separately.
5. Ask someone to clone the project and to get a result with the help of the README only. Improve everything that causes problems.
6. Create a version with \`git tag v1.0\` and \`git push --tags\`. Then publish a release on GitHub with three lines of notes.
@quiz
? You find an error in a program that is already in use. What do you do first? !
- Fix it quickly
+ Write a test that fails because of it, then fix it
- Roll back everything
- Wait whether someone notices it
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
> It is almost impossible to find an error in 2,400 changed lines. Small changes can be read carefully and undone separately.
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
A classmate says that tests are a waste of time for data analysis. What is your opinion?
> For a chart that I use only once, I agree. If I run the analysis again later, or if someone makes a decision with it, a few tests are worth the time. They take me twenty minutes and can save a whole day of searching for an error. The most useful ones check the data and not the code.
`);

mod(String.raw`
7.2 | Putting a model into use
@intro
A model is only useful when people or programs can use its predictions. In this lesson you learn how to put a model into use, how to notice when its predictions become worse and how to replace it safely.
@idea
### Three ways to provide predictions
| Method | When to use it |
| **In batches**, for example every night into a table | The predictions can wait. This is the simplest method, so begin here |
| **On request**, through a web address | The prediction depends on something that has just happened |
| **In the app or device** | There is no connection, or the data must not leave the device |

For the second method, you can use FastAPI, which turns a Python function into a web service. Check the input before the model uses it, load the model only once when the service starts, and return the version of the model with each answer.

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

Save the preparation of the data together with the model in one pipeline. If a column is calculated in one way during training and in another way later, the predictions become worse without an error message. This is called {{training–serving skew::A column is calculated differently during training and in live use, so the model receives inputs it was not trained for.}}.

### What to monitor
1. **The service**: is it available, how fast is it and how many errors occur?
2. **The inputs**: are there more gaps, new categories or different values?
3. **The predictions**: has the share of "late" suddenly changed?
4. **The real outcomes**: weeks later, you find out what really happened. Compare it with the predictions.

A change in the inputs is called drift. It is often measured with the {{population stability index::Compares the share of values in each of ten bins today with the share during training. Below 0.1 there is little change, and above 0.25 the change is large.}}:

$$\text{PSI} = \sum_{\text{bins}} (q_i - p_i)\ln\frac{q_i}{p_i}$$

Here $p$ is the share of each bin during training, and $q$ is the share today. A common rule is that values below 0.1 are normal, values between 0.1 and 0.25 should be checked, and values above 0.25 require action. Drift is less important in columns that the model hardly uses.

### Replacing a model
- **Shadow mode**: the new model runs next to the old one, but its predictions are only recorded.
- **Canary release**: the new model first answers 5% of the requests, then 25%, then all.
- **Rollback**: you can return to the old version with one command. Practise this before you need it.

Train the model again at regular intervals or when the alarm goes off. Use the new version only if it is better than the old one on recent data.

### Keeping records
Record which data, code and settings you used for each model and which score it reached. You can use MLflow or a simple table. Someone may ask months later why the model made a certain prediction.
@try
Your model had a score of 0.91 in testing. Six months later, nobody has complained. How good is the model now?
- Still good, because there are no complaints :: Users often don't notice wrong predictions, or they simply stop using the model.
+ You don't know :: The data has probably changed, and nobody has measured the results since then.
- Better, because it has learned in the meantime :: A model does not continue to learn unless you train it again.
@play drift
A model was right in 90% of cases when it was trained. The two curves show the data during training and the data today. With the slider you make them more and more different. An alarm goes off when the drift score reaches 0.25.
# 50 | 90 | 1 | 87 | 3 | {}% | about 87%
? How often is the model still right when the alarm goes off?
= Move the slider until the drift score reaches 0.25. :: n1>=0.25
= Move the slider to the end and read the accuracy. :: s1>=2.5
> When the alarm goes off, the accuracy has decreased by only three percentage points. This gives you time to react, and you don't have to wait for the real outcomes. If you ignored the alarm, the accuracy would go down to 62%.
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
### Calculate a drift score
Divide the training values into ten bins of equal size. Compare them with the shares of the new data, calculate the PSI and turn it into a decision.
--- start
import numpy as np
rng = np.random.default_rng(0)
train = rng.gamma(2, 3, 20000)

def psi(train, live, bins=10):
    edges = np.quantile(train, np.linspace(0, 1, bins + 1))
    edges[0], edges[-1] = -np.inf, np.inf
    p = np.histogram(train, edges)[0] / len(train)
    q = np.histogram(live, edges)[0] / len(live)
    p, q = np.clip(p, 1e-4, None), np.clip(q, 1e-4, None)     # avoids the logarithm of zero
    return 0.0                    # write your code here

def decide(score):
    return "calm"                 # your code here: "calm" under 0.1, "look" up to 0.25, otherwise "alarm"

for name, live in [("a normal week", rng.gamma(2, 3, 2000)), ("slightly slower", rng.gamma(2, 3.8, 2000)), ("a snowstorm", rng.gamma(2, 6, 2000))]:
    s = psi(train, live)
    print(f"{name:>16}: {s:.3f}  {decide(s)}")
--- check
import numpy as np
r = np.random.default_rng(5); base = r.normal(0, 1, 50000)
ok(psi(base, r.normal(0, 1, 50000)) < 0.01, "If the data has not changed, the value is close to zero")
ok(abs(psi(base, r.normal(0.5, 1, 50000)) - 0.25) < 0.05, "A shift of half a standard deviation gives about 0.25")
ok(psi(base, np.full(100, 99.0)) > 5, "New, unknown values lead to an alarm")
ok([decide(x) for x in (0.05, 0.1, 0.2, 0.3)] == ["calm", "look", "look", "alarm"], "Every value leads to the correct decision")
--- answer
import numpy as np
rng = np.random.default_rng(0)
train = rng.gamma(2, 3, 20000)

def psi(train, live, bins=10):
    edges = np.quantile(train, np.linspace(0, 1, bins + 1))
    edges[0], edges[-1] = -np.inf, np.inf
    p = np.histogram(train, edges)[0] / len(train)
    q = np.histogram(live, edges)[0] / len(live)
    p, q = np.clip(p, 1e-4, None), np.clip(q, 1e-4, None)     # avoids the logarithm of zero
    return float(np.sum((q - p) * np.log(q / p)))

def decide(score):
    return "calm" if score < 0.1 else "look" if score <= 0.25 else "alarm"

for name, live in [("a normal week", rng.gamma(2, 3, 2000)), ("slightly slower", rng.gamma(2, 3.8, 2000)), ("a snowstorm", rng.gamma(2, 6, 2000))]:
    s = psi(train, live)
    print(f"{name:>16}: {s:.3f}  {decide(s)}")
@lab 7-2-serve-and-watch.ipynb | Put a model into use and monitor it | 150
You turn the model for late requests from module 4 into a web service with FastAPI. It rejects incorrect input and records every call. You send it the requests of a whole winter until the drift alarm goes off, train the model again and compare both versions on the same recent weeks. Then you replace the old model, and practise going back to it.
@quiz
? The model needs "average wait last week". In training you computed it in pandas, live in SQL, and they differ slightly. What's this called? !
- Overfitting
- Concept drift
+ Training–serving skew
- A canary
> Two programs that should do the same thing drift apart. Compute it in one place and use it in both.
? You want to test a new model with real requests without any risk for users. What do you use? !
- A canary at 50%
+ Shadow mode
- Replacing the old model completely
- A larger test set
> In shadow mode the new model sees real traffic and its answers are only logged. A canary does show them to some people.
? Predictions of "late" jump from 12% to 41% overnight. What do you check first?
- Whether the buses got worse
+ Whether an input broke, such as a column that's now blank or in new units
- Whether to retrain
- Whether the threshold is fair
> Real conditions rarely change so much in one night. An empty column or a different unit is more likely, and you can check it quickly.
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
- Use the new model, because it is more recent
+ Keep the old one and find out what's different
- Average the two
- Retrain until it's higher
> Newer isn't better by itself. A new model has to win on the same recent data, and a drop may point to a problem in last month's rows.
@back
Explain to a manager why a finished model still costs money every month.
> The model learned from data that was collected last spring. Prices, customers and the weather change, so its predictions slowly become worse, and there is no error message when this happens. The money pays for monitoring the model, comparing its predictions with the real outcomes and updating it before the errors affect our business.
`);

mod(String.raw`
7.3 | Ethics, privacy and fairness
@intro
Models influence decisions about people, such as who gets a loan or a job interview. In this lesson you learn how a model can be unfair, how to measure this and what to consider when you work with personal data.

You also get an overview of the privacy laws in Canada.
@idea
### Questions to ask first
Before you build a model, find out which decision it supports, who is affected, what happens to someone if the model is wrong, and whether this person can find out and object.

Also ask what your target column really measures. One system was supposed to find the sickest patients, but it was trained on health costs. It rated Black patients as healthier than white patients who were equally sick, because less money had been spent on their care. The model predicted the costs correctly, but costs were the wrong target.

### Three definitions of fairness
| Rule | Meaning | When it fits |
| Equal selection | The same share of each group is accepted | You doubt that the labels are fair |
| Equal opportunity | Among the people who should be accepted, the same share of each group is accepted | Rejecting a qualified person is the main harm |
| Calibration | A score of 0.7 means the same in each group | People make decisions based on the score |

If the groups have different underlying rates, a model cannot satisfy all three rules at once. This is a mathematical fact. People therefore have to decide which rule is most important, and it should not be one data scientist alone. Record who made the decision and why.

### Measuring fairness
Calculate the results separately for each group: the share of accepted people, the false alarms, the missed cases and the calibration. Report the size of each group as well, because results for 12 people are not reliable. Also look at combinations of groups. A model can be fair to women and to immigrants, but not to immigrant women.

### Protecting privacy
- **Collect less data.** Data that you don't have cannot be stolen.
- **Removing names is not enough.** Date of birth, sex and postal code together identify most people. In a {{k-anonymous::Every combination of identifying values is shared by at least k people.}} table, each person has the same values as at least $k - 1$ others.
- **Use data only for the purpose you named.** A new purpose needs a new permission.
- **Decide when the data will be deleted.**

### Laws in Canada and Europe
This is an overview and not legal advice. It was checked in December 2026.

- **Private companies in Canada.** The federal law is PIPEDA. Companies have to explain why they collect data, ask for meaningful consent, protect the data, allow people to see it and report serious breaches. [Bill C-36](https://gowlingwlg.com/en/insights-resources/articles/2026/understanding-bill-c36), introduced in June 2026, would replace the privacy part of the law and add rules for automated decisions. It had not been passed when this was written.
- **Alberta.** For most private organizations, the province's own law, [PIPA](https://www.alberta.ca/personal-information-protection-act-engagement), applies. It is currently being updated. Public bodies have a newer law. They have to tell you when they use your data in an automated system.
- **Quebec.** Organizations have to tell people when a decision about them was made entirely by a computer, and people can present their case to a person.
- **Europe.** Systems for hiring, credit and similar decisions are classified as [high-risk](https://www.europarl.europa.eu/legislative-train/package-digital-package/file/digital-omnibus-on-ai). The rules for them begin on 2 December 2027. They also apply to you if your system is used in Europe.

### Model cards
A model card describes a model on one page: what it is for and what it is not for, which data it was trained on and who is missing from this data, how good it is for each group, which errors it makes and whom to contact. Write one before you put a model into use.
@try
You remove the column "gender" from a hiring model so that it cannot discriminate. Does this solve the problem?
- Yes, because the model no longer knows the gender :: The column is gone, but other columns still contain this information.
+ Probably not :: Hobbies, first names, career breaks and part-time work are all related to gender. And without the column, you can no longer check whether the model is fair.
- Yes, if you also remove the age :: The same problem exists for age.
@play fair
A bank's model gives a score to people in two groups. Everyone above the cut-off gets a loan. Coloured dots are people who would pay the loan back. The buttons change the rule for the cut-offs, and the slider moves the cut-off for group A.
? The cut-off is the same for everyone. Do people who would pay back have the same chance of a loan in both groups?
- Yes, because the rule is the same for all :: The rule is the same, but the scores of group B are lower, even for people who would pay back.
+ No, in group B fewer of them get a loan :: In group A, 96% of them get a loan, and in group B only 77%.
- No, in group A fewer of them get a loan :: It is the other way round.
= Select “Same share of loans” and compare the numbers. :: p1=1
= Select “Same chance for good payers” and compare the numbers. :: p1=2
> Each of the three rules can be called fair, but they lead to different decisions, and you cannot satisfy all of them at once. Data cannot tell you which rule is right. People have to decide, and the decision should be recorded with its reasons.
@watch
- CyCUZAf8xSU | MIT 6.S191 (2025): A Hipocratic Oath, for *your* AI (Comet ML) | Alexander Amini | 51
@read
- Practical Data Ethics, fast.ai | https://ethics.fast.ai/
- Fairness and Machine Learning, a free book | https://fairmlbook.org/
- Privacy Commissioner of Canada | https://www.priv.gc.ca/en/
- Model Cards for Model Reporting | https://arxiv.org/abs/1810.03993
- Dissecting racial bias in a health algorithm | https://www.science.org/doi/10.1126/science.aax2342
@code numpy
### Measure the results per group
This loan model has good results overall. Calculate the three measures for each group and find the group for which it works badly.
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
                  "approved": 0.0,          # your code here: share of the group approved
                  "good approved": 0.0,     # your code here: of those who repay, the share approved
                  "bad approved": 0.0}      # your code here: of those who don't, the share approved
    return out

print("overall right:", round(float(np.mean(yes == repays)), 3))
for g, r in report(group, repays, yes).items():
    print(g, {k: round(v, 2) for k, v in r.items()})
--- check
import numpy as np
r = report(group, repays, yes)
g = group == "B"
ok(abs(r["B"]["approved"] - yes[g].mean()) < 1e-9, "The selection rate is right")
ok(abs(r["B"]["good approved"] - yes[g & repays].mean()) < 1e-9 and abs(r["A"]["bad approved"] - yes[(group == "A") & ~repays].mean()) < 1e-9, "The two rates that depend on the outcome are right")
ok(r["A"]["good approved"] - r["B"]["good approved"] > 0.15, "Reliable borrowers in group B are rejected much more often")
t = report(np.array(["A", "A", "B", "B"]), np.array([True, False, True, False]), np.array([True, True, False, False]))
ok(t["A"]["good approved"] == 1 and t["B"]["approved"] == 0, "It also works for a small table that you can check yourself")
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
### Check whether people can be identified
The names have been removed from this table. Write \`smallest_crowd\`, which returns the size of the smallest group of people with the same values in the given columns. Then make the values less precise until every group has at least 3 people.
--- start
import pandas as pd
people = pd.DataFrame({
    "age": [23, 24, 27, 31, 33, 38, 41, 44, 47, 52, 55, 58],
    "postal": ["T2P 1J9", "T2P 3K2", "T2P 0A1", "T3A 2B4", "T3A 5C1", "T3A 1J1", "T2P 9Z9", "T2P 4T4", "T2P 6N6", "T3A 8K8", "T3A 3V3", "T3A 7B2"],
    "visits": [1, 4, 2, 9, 0, 3, 2, 7, 1, 5, 2, 6],
})

def smallest_crowd(df, columns):
    return 0                      # your code here: group by the columns and take the smallest size

def blur(df):
    out = df.copy()
    # your code here: convert age to a group of ten years such as "20s", and keep only the first 3 characters of postal
    return out

print("before:", smallest_crowd(people, ["age", "postal"]), " after:", smallest_crowd(blur(people), ["age", "postal"]))
--- check
ok(smallest_crowd(people, ["age", "postal"]) == 1, "In the original table, every person is unique")
b = blur(people)
ok(smallest_crowd(b, ["age", "postal"]) == 3, "After the change, every person has the same values as at least two others")
ok(list(b.visits) == list(people.visits) and people.age.iloc[0] == 23, "The values for your analysis and the original table have not changed")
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
@lab 7-3-bias-audit.ipynb | Check a model for bias and write a model card | 100
You work with the public data about a risk score that is used in US courts. Journalists called it unfair, and its makers disagreed. You repeat the calculations of both sides and see that both are correct, because they use different definitions of fairness. Then you write a model card for this score.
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
> Where there are more police, there are more arrests. The model therefore learns where the police were and not where crimes happened.
@back
Someone was rejected by your model and asks for the reason. What should you be able to tell this person?
> I should be able to explain in simple words what the decision was based on and which facts counted most against them. I should tell them which of these facts they can check and correct. They should also know that a person will look at the decision again if they ask, and how to do this. If I cannot tell them these things, the model should not make this decision.
`);
