mod(String.raw`
3.1 | Counts, categories and surveys
@try
Beltline logs 900 requests a year and Bel-Aire logs 40. Which community has more problems?
- Beltline, clearly :: It has many times the people. More people, more calls.
- Bel-Aire, because it's small :: Small alone doesn't tell you either.
+ You can't tell until you divide by population :: Yes. A count needs something to be counted against.
@idea
### Counts aren't ordinary numbers
A count can't be negative, it's a whole number, and it spreads out more as it gets bigger. An ordinary straight line ignores all three. {{Poisson regression::A regression for counts. It models the logarithm of the expected count, so effects multiply instead of add.}} respects them:

$$\log(\text{expected count}) = b_0 + b_1x + \log(\text{exposure})$$

The last term, the {{offset::A term with its weight fixed at 1. It turns a model of counts into a model of rates, such as calls per resident.}}, is what the count is counted against: people, hours, kilometres. With it, you're modelling a rate. And because of the log, $e^{b_1}$ is how many times the rate is multiplied when $x$ goes up by one.

### When the spread is too big
Poisson assumes the variance equals the mean. Real counts nearly always vary more, because people and places differ in ways you didn't measure. That's {{overdispersion::The counts vary more than a Poisson model allows. Its intervals come out too narrow and everything looks significant.}}. Check it: divide the squared, scaled leftovers by the degrees of freedom. Around 1 is fine. At 5, your standard errors are less than half what they should be. Use a negative binomial model, or robust errors.

### More than two categories
- Yes/no: logistic regression.
- Bus, car, bike or walk: multinomial logistic. It gives a set of odds against one reference choice.
- Poor, fair, good, excellent: ordinal logistic. It uses the order instead of throwing it away.

### Surveys
Who answered is rarely who you asked about. If half the city is under 40 but only 23% of your answers are, each younger answer has to count for more:

$$\text{weight} = \frac{\text{share in the population}}{\text{share in the sample}}$$

{{Weighting::Making some answers count for more so the sample matches the population on known traits such as age and district.}} fixes imbalance on things you know. It can't fix the difference between people who answer surveys and people who don't, inside the same age group. And it costs you precision. The {{effective sample size::How many unweighted answers your weighted sample is worth.}} is

$$n_\text{eff} = \frac{(\sum w)^2}{\sum w^2}$$

So 2,000 answers with wild weights may be worth 900. Report that number too.
@play weights
Would people vote yes? In this city 55% would: 70% of those under 40 and 40% of the rest. But younger people answer surveys less often.
? Only 15% of younger people answer, against 50% of older ones. Can weighting still get you to 55%?
- No, what's missing is missing :: The answers you have still tell you how each group votes. They only need the right share.
+ Yes, but each younger answer then counts for several people :: That's the price: a few people carry a lot.
- Yes, and it costs nothing :: It costs certainty. Each younger answer now speaks for more people.
= Let only 5% of younger people answer :: s1<=0.05
= Let both groups answer equally often :: s1>=0.5
> At 5%, each younger answer counts more than five times. The estimate is right on average, but it rests on a handful of people, so it jumps a lot from one survey to the next.
@watch
- n8Nj64FyjSo | Statistical Learning: 4.8 Generalized Linear Models | Stanford Online | 9
- 8nm0G-1uJzA | Odds Ratios and Log(Odds Ratios), Clearly Explained!!! | StatQuest | 16
- 9T0wlKdew6I | Saturated Models and Deviance | StatQuest | 18
@read
- Regression II notes, UBC, on counts and categories | https://ubc-mds.github.io/DSCI_562_regr-2/
- ISLP, sections 4.3 and 4.6 | https://www.statlearning.com/
- Survey weighting, how Pew Research does it | https://www.pewresearch.org/methods/2018/01/26/how-different-weighting-methods-work/
@code numpy
### Weight a survey
Fill in the weights, the weighted share, and the effective sample size.
--- start
import numpy as np
group = np.array(["young"] * 150 + ["older"] * 500)
yes = np.concatenate([np.repeat([1, 0], [105, 45]), np.repeat([1, 0], [200, 300])])
city = {"young": 0.5, "older": 0.5}

def weights(group, city):
    return np.ones(len(group))        # your turn: population share / sample share, for each answer

def weighted_share(yes, w):
    return yes.mean()                 # your turn

def effective_n(w):
    return len(w)                     # your turn

w = weights(group, city)
print(f"raw {yes.mean():.1%}, weighted {weighted_share(yes, w):.1%}, worth {effective_n(w):.0f} of {len(w)} answers")
--- check
import numpy as np
w = weights(group, city)
ok(abs(w[0] / w[-1] - 500 / 150) < 1e-9, "Each younger answer counts 3.3 times an older one")
ok(abs(weighted_share(yes, w) - 0.55) < 1e-9, "The weighted share is 55%, the average of 70% and 40%")
ok(abs(effective_n(np.ones(80)) - 80) < 1e-9, "Equal weights cost nothing")
ok(450 < effective_n(w) < 470, "650 answers are worth about 460")
--- answer
import numpy as np
group = np.array(["young"] * 150 + ["older"] * 500)
yes = np.concatenate([np.repeat([1, 0], [105, 45]), np.repeat([1, 0], [200, 300])])
city = {"young": 0.5, "older": 0.5}

def weights(group, city):
    sample = {g: np.mean(group == g) for g in city}
    return np.array([city[g] / sample[g] for g in group])

def weighted_share(yes, w):
    return np.sum(w * yes) / np.sum(w)

def effective_n(w):
    return np.sum(w) ** 2 / np.sum(w ** 2)

w = weights(group, city)
print(f"raw {yes.mean():.1%}, weighted {weighted_share(yes, w):.1%}, worth {effective_n(w):.0f} of {len(w)} answers")
@lab 3-1-count-models.ipynb | A count model of 311 calls by community | 90
Pull a year of requests for every community, add population, and fit Poisson with an offset. Find out it's overdispersed, switch to a negative binomial, and see which "significant" results survive. End with a sentence about one community that a councillor would understand.
@quiz
? A Poisson model gives a weight of 0.7 for "downtown". What does it say about the rate there? !
- It's 0.7 higher
- It's 70% higher
+ It's about twice as high
- It's 7 times as high
> $e^{0.7} \approx 2.0$.
? You model accidents per intersection. What goes in the offset? !
- The number of accidents
+ The log of the traffic through each intersection
- The city's average
- Nothing, offsets are optional decoration
> A busy crossing has more accidents because it has more cars. The offset makes the model compare rates, and it's a log because the model works on the log scale.
? The dispersion statistic is 6.2. What's the consequence of ignoring it?
- The estimates are far off
+ The intervals are too narrow, so weak effects look certain
- The model won't fit
- The counts turn negative
> Counts that vary more than Poisson expects carry less information than the model believes. Quasi-Poisson or negative binomial widens the intervals.
? Survey answers are "never, sometimes, often, always". Which model keeps the order?
- Multinomial logistic
- Poisson
+ Ordinal logistic
- Linear regression on 1 to 4, always
> The answers have an order but no known distance between them. Ordinal logistic uses the order without pretending that every step is the same size.
? After weighting by age, your online survey still overstates support for a new app. Why?
- The weights were rounded
+ People who answer online surveys like apps more than others their own age
- The sample is too large
- Weighting only works on paper surveys
> Weights can only fix what you weight on. Inside each age group, the people who answered still differ from those who didn't.
? Your weights range from 0.2 to 14. What should worry you?
+ A few people are deciding the result
- Nothing, they average to 1
- The survey is too long
- The population is wrong
> Someone with weight 14 counts as much as 70 people with weight 0.2. Trim the largest weights, or weight on fewer things.
@back
A councillor points at a list and says "these five communities complain the most". What do you add before anything's decided?
> Those are the five largest communities, more or less. Per thousand residents the order changes completely, and for the small ones the rate bounces around from year to year. I'd show calls per thousand with a range, and compare each with similar communities.
`);

mod(String.raw`
3.2 | Experiments and A/B tests
@try
You check your A/B test every morning and stop the first day $p < 0.05$. What's your real chance of a false win?
- 5% :: That's the promise if you look once.
+ Much higher, around 20–30% over a few weeks :: Yes. Each look is another chance to be fooled by a lucky streak.
- Lower, because you're being careful :: Looking more often feels careful. It does the opposite.
@idea
### Why experiments win
Assign people at random and the two groups are alike in everything, including things you never thought to measure. Any difference left is either your change or luck, and luck is what statistics can measure. No other method gives you that.

### Decide before you start
Write these down, in this order, before a single person is assigned:

1. **The one metric that decides.** Others are context.
2. **Who gets assigned.** Usually people, not visits. If the same person can land in both groups, the comparison is muddy.
3. **The smallest effect worth having.** If a 0.1 point lift wouldn't change your decision, don't build a test to find it.
4. **How many people, and so how long.**
5. **What must not get worse.** Load time, refunds, complaints: your guardrails.

### How many people?
For a rate that goes from $p_1$ to $p_2$, at 5% false alarms and 80% {{power::The chance of detecting an effect of a given size if it's really there.}}, each group needs about

$$n = \frac{(1.96+0.84)^2\,\big[p_1(1-p_1)+p_2(1-p_2)\big]}{(p_1-p_2)^2}$$

The difference is squared on the bottom. Halve the effect you're looking for and you need four times the people. To spot 5% going to 6% takes about 8,200 in each group.

### Then keep your hands still
Stopping when it looks good is {{peeking::Checking for significance repeatedly and stopping at the first good result. It multiplies the false-alarm rate.}}. Either wait for the planned number, or use a sequential method built for repeated looks. Run at least one full week, since Mondays aren't Saturdays.

### Before you believe it
- **Count the groups.** You planned 50/50 and got 50.8/49.2 on 100,000 people? That's a {{sample ratio mismatch::The group sizes differ by more than chance allows, which means something is dropping people from one side. The result can't be trusted.}}. Find the bug first.
- **Look at the interval**, not only whether it crosses zero.
- **Don't hunt through segments.** Twenty slices will hand you a "significant" one for free.
- **Beware novelty.** People click new things because they're new.

### Getting more from the same traffic
If you know each person's behaviour from before the test, subtract the part it predicts. This trick is called CUPED, and it often cuts the needed sample by a third or more.
@play peek
You compare two versions of a page that are exactly the same. You look at the numbers 20 times while the data comes in, and stop as soon as one “wins”.
# 0 | 100 | 1 | 25 | 6 | {} of 100 tests | about 25 of 100 tests
? In how many of 100 such tests will you announce a winner?
= Look only once, at the end :: p1=0
= Look 20 times :: p1=4
> Every look is another chance for luck to win. One look keeps the promise of 5%, twenty looks break it five times over. Decide before you start when you'll look.
@watch
- HDCOUXE3HMM | p-hacking: What it is and how to avoid it! | StatQuest | 13
- Rsc5znwR5FA | Statistical Power, Clearly Explained!!! | StatQuest | 8
- VX_M3tIyiYk | Power Analysis, Clearly Explained!!! | StatQuest | 16
- L3nlGfSyHV0 | False Discovery Rates, FDR, clearly explained | StatQuest | 18
@read
- A/B Testing by Google, Udacity | https://www.udacity.com/course/ab-testing--ud257
- Experimentation notes, UBC | https://ubc-mds.github.io/DSCI_554_exper-causal-inf/
- How not to run an A/B test, Evan Miller | https://www.evanmiller.org/how-not-to-run-an-ab-test.html
@code scipy
### Size it, then check it
Write the sample-size formula, and the check for lopsided groups.
--- start
import math
from scipy import stats

def people_needed(p1, p2, alpha=0.05, power=0.80):
    """People in each group."""
    z = stats.norm.ppf(1 - alpha / 2) + stats.norm.ppf(power)
    return 0                       # your turn: the formula above, rounded up with math.ceil

def split_p(a, b):
    """p-value for the idea that a and b came from a fair 50/50 split."""
    return 1.0                     # your turn: stats.chisquare([a, b]).pvalue

for new in (0.06, 0.055, 0.051):
    print(f"5% to {new:.1%}: {people_needed(0.05, new):,} in each group")
print("50,800 against 49,200:", split_p(50800, 49200))
--- check
n = people_needed(0.05, 0.06)
ok(8100 < n < 8200, "5% to 6% needs about 8,160 in each group")
ok(3.7 < people_needed(0.05, 0.055) / n < 4.0, "Half the effect needs nearly four times the people")
ok(people_needed(0.05, 0.06, power=0.9) > n, "More power costs more people")
ok(split_p(50800, 49200) < 0.001 and split_p(50100, 49900) > 0.3, "The first split is broken, the second is fine")
--- answer
import math
from scipy import stats

def people_needed(p1, p2, alpha=0.05, power=0.80):
    """People in each group."""
    z = stats.norm.ppf(1 - alpha / 2) + stats.norm.ppf(power)
    return math.ceil(z ** 2 * (p1 * (1 - p1) + p2 * (1 - p2)) / (p1 - p2) ** 2)

def split_p(a, b):
    """p-value for the idea that a and b came from a fair 50/50 split."""
    return stats.chisquare([a, b]).pvalue

for new in (0.06, 0.055, 0.051):
    print(f"5% to {new:.1%}: {people_needed(0.05, new):,} in each group")
print("50,800 against 49,200:", split_p(50800, 49200))
@code numpy
### 1,000 tests of nothing
Both versions are the same. Simulate 1,000 tests that run for 20 days. Count how often you'd call a winner if you look only at the end, and how often if you look every day and stop at the first $|z| > 1.96$.
--- start
import numpy as np
rng = np.random.default_rng(0)
tests, days, people = 1000, 20, 500          # people per group per day
a = rng.binomial(people, 0.10, (tests, days)).cumsum(axis=1)
b = rng.binomial(people, 0.10, (tests, days)).cumsum(axis=1)
n = people * np.arange(1, days + 1)          # people per group so far

def z_scores(a, b, n):
    pooled = (a + b) / (2 * n)
    return (b - a) / n / np.sqrt(2 * pooled * (1 - pooled) / n)

z = z_scores(a, b, n)                        # one row per test, one column per day
once = 0.0                                   # your turn: share of tests with |z| > 1.96 on the last day
daily = 0.0                                  # your turn: share with |z| > 1.96 on any day
print(f"look once: {once:.1%} false wins, look daily: {daily:.1%}")
--- check
ok(0.03 < once < 0.07, "Looking once keeps the promise: about 5%")
ok(0.2 < daily < 0.32, "Looking daily breaks it: about a quarter of tests of nothing 'win'")
--- answer
import numpy as np
rng = np.random.default_rng(0)
tests, days, people = 1000, 20, 500          # people per group per day
a = rng.binomial(people, 0.10, (tests, days)).cumsum(axis=1)
b = rng.binomial(people, 0.10, (tests, days)).cumsum(axis=1)
n = people * np.arange(1, days + 1)          # people per group so far

def z_scores(a, b, n):
    pooled = (a + b) / (2 * n)
    return (b - a) / n / np.sqrt(2 * pooled * (1 - pooled) / n)

z = z_scores(a, b, n)                        # one row per test, one column per day
once = np.mean(np.abs(z[:, -1]) > 1.96)
daily = np.mean((np.abs(z) > 1.96).any(axis=1))
print(f"look once: {once:.1%} false wins, look daily: {daily:.1%}")
@quiz
? You want to detect an effect half as large. How many more people do you need? !
- Twice as many
- The same number, for longer
+ About four times as many
- Half as many
> The sample you need grows with one over the effect squared. Half the effect takes four times the people.
? The test hits $p = 0.04$ on day 3 of a planned 14. What do you do? !
- Ship it
+ Keep going to day 14
- Stop, the effect is proven
- Double the traffic
> If you stop the first time p dips under 0.05, you'll call far more than 5% of useless changes a win. Decide the end before you start.
? A search box shows new results to half of all page views. One person sees both versions in a session. What's wrong?
- Nothing, it's random
+ The unit should be the person, or the versions leak into each other
- Page views are too many
- It needs a third version
> Page views from one person aren't independent, and what they saw in one version affects what they do in the next. Split by person and keep them there.
? 100,000 people split 50,800 to 49,200. What now?
- That's close enough
- Weight the groups
+ Stop and find what's dropping people from one side
- Run it a week longer
> With 100,000 people, a fair split almost never ends up this uneven. Something, such as a crash or a redirect, is losing people, so the comparison can't be trusted.
? No overall effect, but women aged 25–34 on Android show $p = 0.03$. What is it?
- A finding to ship for that segment
- Proof of discrimination
+ Probably luck, and at best an idea for the next test
- A reason to stop testing
> Check 20 segments and you expect about one below 0.05 with nothing going on. Write it down and test it on new people.
? The result is +0.4 points, with an interval from −0.1 to +0.9. How do you put it?
- It didn't work
- It works
+ It could be slightly harmful, or as good as +0.9. If that range matters, we need more data
- The p-value is missing
> The interval includes zero, so you can't rule out no effect. It also includes gains worth having, so "it didn't work" says too much.
@back
Your boss wants to stop a test early because "it's obviously winning". What do you say?
> Early leads happen all the time, even when both versions are the same. If we stop at the first good day, about a quarter of our "wins" would be nothing. We planned for two weeks because that's how long it takes to tell. If it really is this good, it'll still be winning then.
`);

mod(String.raw`
3.3 | Cause and effect
@try
Students who sign up for tutoring score 15 marks higher than those who don't. Is tutoring worth 15 marks?
- Yes, that's the measured difference :: It's a difference between two kinds of people as well as two kinds of evening.
+ Not necessarily, since keen students sign up more :: Right. Keenness raises both sign-ups and marks, and some of the 15 belongs to it.
- No, tutoring does nothing :: You can't conclude that either.
@idea
Your program barely touches this, and it's what separates "the data shows" from "we should".

### The missing half
For each person there are two outcomes: with the treatment and without it. You only ever see one. The effect is the gap between them, so causal inference is a missing-data problem. Random assignment solves it by making the two groups interchangeable. Without it, you have to argue for a fair comparison.

### Draw what causes what
Before any model, draw boxes and arrows. Three shapes matter:

| Shape | Example | What to do |
| {{Confounder::Something that causes both the treatment and the outcome.}} | Keenness → tutoring, keenness → marks | Adjust for it |
| {{Mediator::A step on the path from treatment to outcome.}} | Tutoring → hours studied → marks | Leave it alone, it's how the effect works |
| {{Collider::Something caused by both. Adjusting for it creates a link that isn't there.}} | Talent → famous ← looks | Never adjust for it |

"Control for everything" is bad advice. Adjusting for a mediator erases the effect you want, and adjusting for a collider invents one.

### Four ways to a fair comparison
1. **Adjust.** Compare like with like: within each level of the confounder, or with regression, matching, or by weighting each person by one over their chance of getting the treatment they got (the {{propensity score::The probability of being treated, given what you know about someone.}}). Works only for confounders you measured.
2. **Difference in differences.** One city raises its fares, a similar one doesn't. Compare the changes, not the levels. Rests on the two moving in parallel beforehand, so plot it.
3. **Regression discontinuity.** A scholarship goes to everyone above 80%. Someone at 79.9 and someone at 80.1 are practically twins. Compare them.
4. **Instrument.** Something that nudges people into treatment and affects the outcome in no other way, such as a lottery for places. Powerful, and rare.

### Then attack your own result
- Test it where it shouldn't work: an outcome the treatment can't touch, or a date before it began.
- Check the groups looked alike before.
- Ask how strong an unmeasured confounder would have to be to wipe out the effect. If a weak one would do it, say so.
@play confound
Students can sign up for tutoring. You compare the marks of those who did with the marks of those who didn't.
? Suppose tutoring does nothing at all. Could those who took it still have better marks?
- No, no effect means no difference :: Only if both groups were alike to begin with.
+ Yes, if keen students sign up more :: Then you're comparing keen students with the rest, and calling it tutoring.
- Only by luck :: It's not luck. It happens again with ten times as many students.
= Set the true effect to zero and let keen students sign up a lot more :: s2<=0 & s1>=0.5
= Keep it at zero, and let everyone sign up alike :: s2<=0 & s1<=0.05
> The first bar finds a big effect where there is none. Comparing keen with keen and the rest with the rest makes it go away. The hard part in real life: you have to know what to compare alike.
@watch
- zeuW1Z2EtLs | 1.2 - Motivating Example: Simpson's Paradox | Brady Neal - Causal Inference | 11
- DFPm_a-_uJM | 1.3 - Correlation Does Not Imply Causation and Why | Brady Neal - Causal Inference | 7
- gGaWU8XEoGk | 1.4 - What Does Imply Causation? Randomized Control Trials | Brady Neal - Causal Inference | 8
- MrZDBsS7hG4 | 1.5 - Causation in Observational Studies | Brady Neal - Causal Inference | 11
- FFjL5Hkeap4 | 2.6 - Conditional Exchangeability and the Adjustment Formula | Brady Neal - Causal Inference | 4
- IRV0OeV8H0g | 2.11 - A Complete Example with Estimation | Brady Neal - Causal Inference | 8
@read
- Causal Inference for the Brave and True | https://matheusfacure.github.io/python-causality-handbook/landing-page.html
- The Effect, a free book by Nick Huntington-Klein | https://theeffectbook.net/
- Causal Inference: The Mixtape | https://mixtape.scunning.com/
@code numpy
### Two routes to the same truth
The true effect of tutoring is 5 marks. The naive gap says nearly 14. Recover it by comparing within keen and not-keen students, then again by weighting each student by one over their chance of getting what they got.
--- start
import numpy as np
rng = np.random.default_rng(0)
n = 40000
keen = rng.random(n) < 0.4
tutored = rng.random(n) < np.where(keen, 0.8, 0.2)
marks = 60 + 15 * keen + 5 * tutored + rng.normal(0, 8, n)

def naive():
    return marks[tutored].mean() - marks[~tutored].mean()

def within_groups():
    """The gap inside each group, averaged by group size."""
    total = 0.0
    for g in (True, False):
        inside = keen == g
        gap = 0.0                       # your turn
        total += gap * inside.mean()
    return total

def by_weighting():
    chance = np.where(keen, tutored[keen].mean(), tutored[~keen].mean())     # chance of tutoring for each student
    w = np.ones(n)                      # your turn: 1/chance if tutored, 1/(1 - chance) if not
    return np.average(marks[tutored], weights=w[tutored]) - np.average(marks[~tutored], weights=w[~tutored])

print(f"naive {naive():.1f}, within groups {within_groups():.1f}, by weighting {by_weighting():.1f}, truth 5.0")
--- check
ok(naive() > 12, "The naive gap is far too big")
ok(abs(within_groups() - 5) < 0.4, "Like with like finds the true 5 marks")
ok(abs(by_weighting() - 5) < 0.4, "Weighting finds it too")
--- answer
import numpy as np
rng = np.random.default_rng(0)
n = 40000
keen = rng.random(n) < 0.4
tutored = rng.random(n) < np.where(keen, 0.8, 0.2)
marks = 60 + 15 * keen + 5 * tutored + rng.normal(0, 8, n)

def naive():
    return marks[tutored].mean() - marks[~tutored].mean()

def within_groups():
    """The gap inside each group, averaged by group size."""
    total = 0.0
    for g in (True, False):
        inside = keen == g
        gap = marks[inside & tutored].mean() - marks[inside & ~tutored].mean()
        total += gap * inside.mean()
    return total

def by_weighting():
    chance = np.where(keen, tutored[keen].mean(), tutored[~keen].mean())     # chance of tutoring for each student
    w = np.where(tutored, 1 / chance, 1 / (1 - chance))
    return np.average(marks[tutored], weights=w[tutored]) - np.average(marks[~tutored], weights=w[~tutored])

print(f"naive {naive():.1f}, within groups {within_groups():.1f}, by weighting {by_weighting():.1f}, truth 5.0")
@code numpy
### Difference in differences
City A made buses free in month 13. City B didn't. Both were growing anyway. Work out the effect on riders, then run the same calculation on a fake date, month 7, using only the first 12 months. That one should come out near zero.
--- start
import numpy as np
rng = np.random.default_rng(1)
month = np.arange(1, 25)
b = 200 + 2.0 * month + rng.normal(0, 1.5, 24)
a = 150 + 2.0 * month + 18 * (month >= 13) + rng.normal(0, 1.5, 24)

def did(a, b, month, start):
    """How much more A changed than B, before and after start."""
    before, after = month < start, month >= start
    return 0.0                          # your turn

first = month <= 12
print("just before and after in A:", round(a[12:].mean() - a[:12].mean(), 1))
print("difference in differences: ", round(did(a, b, month, 13), 1))
print("fake date, should be ~0:   ", round(did(a[first], b[first], month[first], 7), 1))
--- check
ok(abs(did(a, b, month, 13) - 18) < 2, "The effect is about 18 thousand riders, not 42")
ok(abs(did(a[first], b[first], month[first], 7)) < 2.5, "The fake date finds nothing, as it should")
ok(abs(did(b, a, month, 13) + did(a, b, month, 13)) < 1e-9, "Swap the cities and the sign flips")
--- answer
import numpy as np
rng = np.random.default_rng(1)
month = np.arange(1, 25)
b = 200 + 2.0 * month + rng.normal(0, 1.5, 24)
a = 150 + 2.0 * month + 18 * (month >= 13) + rng.normal(0, 1.5, 24)

def did(a, b, month, start):
    """How much more A changed than B, before and after start."""
    before, after = month < start, month >= start
    return (a[after].mean() - a[before].mean()) - (b[after].mean() - b[before].mean())

first = month <= 12
print("just before and after in A:", round(a[12:].mean() - a[:12].mean(), 1))
print("difference in differences: ", round(did(a, b, month, 13), 1))
print("fake date, should be ~0:   ", round(did(a[first], b[first], month[first], 7), 1))
@lab 3-3-cause.ipynb | An experiment's answer, recovered without the experiment | 120
In the 1970s a job program was tested with a real experiment, so the true effect is known. Researchers then threw away the control group and tried to get the same answer from ordinary survey data. You'll do the same: naive first, embarrassingly wrong, then matched and weighted, and see how close you get.
@quiz
? You study whether a drug lowers heart attacks, and adjust for blood pressure measured during treatment. The drug works by lowering blood pressure. What happens? !
- A cleaner estimate
+ You erase much of the effect, because that's how the drug works
- Nothing changes
- The drug looks better than it is
> Blood pressure is a step on the way from the drug to the heart attack. Adjust only for things that were settled before treatment started.
? Among film stars, talent and looks are negatively related. In the population they aren't. Why? !
- Beautiful people practise less
- The sample is too small
+ You only looked at people who became famous, and either one can get you there
- Critics are biased
> Fame is a collider. Selecting on it creates a link out of nothing.
? A free-bus policy started in one city. What makes a good comparison city?
- The largest one
- One with the same number of riders on day one
+ One whose riders were moving in parallel before the policy
- One in another country
> The method assumes both cities would have kept moving alike without the policy. Years of moving in parallel are the best evidence for that.
? A program accepts families with income under \$40,000. Which comparison is most convincing?
- Everyone in against everyone out
+ Families just under \$40,000 against families just over it
- Rich against poor
- The same families next year
> Families just either side of the line are nearly alike, and only the rule separates them. That's close to a coin flip.
? You matched on age, sex and income. What can still ruin the result?
- Rounding
+ A cause of both treatment and outcome that you didn't measure
- Having too many controls
- A large sample
> Matching balances what you measured and nothing else. If motivation drives both, the groups still differ in it.
? How do you check a result with an outcome the treatment can't affect?
+ If you still "find" an effect there, your groups weren't comparable
- If you find no effect, the method failed
- You can't, it proves nothing
- It replaces the main analysis
> An outcome the treatment can't touch should show nothing. If it shows something, the groups already differed, and your main result may be the same thing.
@back
Someone says "people who use our app more, spend more, so let's push everyone to use the app". What's your reply?
> People who already love us probably use the app more and spend more, so the app may be a sign of loyalty and not the cause of it. Before we spend money, let's invite a random half of our quieter customers to use it and see whether that half spends more. If we can't, I'd at least compare people with the same past spending.
`);

mod(String.raw`
3.4 | Time series and forecasting
@try
You build a clever forecast of daily demand with an average miss of 5%. What do you compare it with?
- 0%, perfection :: Nobody gets that, so it tells you nothing.
+ "Same as this day last week" :: Yes. If a rule that takes one line does as well, the clever model isn't worth its keep.
- Last year's average :: Too easy to beat.
@idea
### What's in a series
Most series are a slow {{trend::The long-run direction, up or down.}}, one or more {{seasonal patterns::A pattern that repeats at a fixed length: hours in a day, days in a week, months in a year.}} and what's left. Plot first. Then look at the {{autocorrelation::How strongly a series is related to its own past values, at each distance back in time.}}: a spike at 7 means weeks matter.

### Beat the dull ones first
- Naive: tomorrow = today.
- Seasonal naive: tomorrow = same day last week.
- Average of the last few of those.

A surprising number of expensive models lose to the second.

### Two classic families
**Exponential smoothing** keeps a running level (and trend, and season) and updates each with the newest miss:

$$\text{level}_t = \alpha\,y_t + (1-\alpha)\,\text{level}_{t-1}$$

**ARIMA** predicts from recent values and recent misses, after taking differences until the series stops wandering. Both are quick, both give ranges, and both work well on a single series with a few years of history.

### Or turn it into a table
Make a row per day, with columns for the value 1, 7 and 14 days ago, a rolling average, the weekday, the temperature and holidays. Now it's an ordinary prediction problem, and boosted trees from 4.3 do well, especially with many related series. Two traps: every column must be known at the time you'd be forecasting, and trees can't follow a trend past what they've seen.

### Test the way you'd use it
Never shuffle. Stand at a date, forecast the next stretch, step forward, repeat. That's a {{backtest::Pretending to stand at past dates, forecasting forward from each, and scoring against what then happened.}}. Then average the misses, and look at them by how far ahead you were and by weekday.

Use mean absolute error in real units. To compare across series, divide by the seasonal-naive error, which gives MASE. Under 1 beats naive. Avoid percentage error when values get near zero.

### Ranges, not points
"9,840 MW" is nearly certain to be wrong. "Between 9,600 and 10,100, nine times out of ten" is something a person can plan with. Check it on past data: a 90% range should contain about 90% of what happened. If it holds 70%, you're overconfident.
@play smooth
A shop's demand, day by day. It grows slowly, and weekends are quiet. A simple forecast follows the recent level.
? Which forecast is off by less?
- The one that follows the recent level closely :: It follows Friday into Saturday, and it's wrong every weekend.
- The one that follows it slowly :: Slowly or closely, it doesn't know what a weekend is.
+ “Same as this day last week” :: It costs nothing, and it knows about weekends.
= Try a low weight on the newest day :: s1<=0.15
= Try a high one :: s1>=0.8
= Tell the model about weekdays :: p1=1
> No setting of the slider makes up for something the model doesn't know. Always write down what “same as last week” scores first. Many clever forecasts lose to it.
@watch
- oY-j2Wof51c | Time Series Talk : Stationarity | ritvikmath | 10
- 4hrMdu9CSQs | Time Series Talk : What is Seasonality ? | ritvikmath | 5
- 3UmyHed0iYE | Time Series Talk : ARIMA Model | ritvikmath | 9
- WjeGUs6mzXg | Time Series Talk : Seasonal ARIMA Model | ritvikmath | 11
- V2qAHYmDqpY | Backtesting : Time Series Talk | ritvikmath | 14
@read
- Forecasting: Principles and Practice, Python edition | https://otexts.com/fpppy/
- statsforecast, fast classic models in Python | https://nixtlaverse.nixtla.io/statsforecast/index.html
- Time-based splits, scikit-learn guide | https://scikit-learn.org/stable/modules/cross_validation.html#time-series-split
@code numpy
### A backtest you can trust
Score two forecasts the honest way. Stand at the end of each week, forecast the next seven days, move forward. Write the seasonal naive forecast and the backtest loop.
--- start
import numpy as np
rng = np.random.default_rng(2)
day = np.arange(364)
y = 100 + 0.05 * day + np.array([8, 10, 9, 8, 4, -18, -21])[day % 7] + rng.normal(0, 4, 364)

def average_forecast(past, h=7):
    return np.full(h, past[-28:].mean())

def seasonal_naive(past, h=7):
    return np.zeros(h)                    # your turn: repeat the last seven values

def backtest(y, forecast, first=56, h=7):
    """Average miss over every week from day 'first' on."""
    misses = []
    for start in range(first, len(y) - h + 1, h):
        past, future = y[:start], y[start:start + h]
        misses.append(0.0)                # your turn: mean absolute error of this week's forecast
    return np.mean(misses)

print("28-day average:", round(backtest(y, average_forecast), 2))
print("seasonal naive:", round(backtest(y, seasonal_naive), 2))
--- check
import numpy as np
ok(list(seasonal_naive(np.arange(20.0))) == [13, 14, 15, 16, 17, 18, 19], "Seasonal naive repeats last week")
seen = []
backtest(y, lambda past, h=7: (seen.append(len(past)), np.zeros(h))[1])
ok(seen[0] == 56 and seen[-1] <= 357 and len(seen) == 44, "The forecast never gets to see the week it's predicting")
ok(backtest(y, average_forecast) > 1.8 * backtest(y, seasonal_naive), "Knowing the weekday halves the miss")
ok(3 < backtest(y, seasonal_naive) < 6, "The seasonal naive miss is about 4.5")
--- answer
import numpy as np
rng = np.random.default_rng(2)
day = np.arange(364)
y = 100 + 0.05 * day + np.array([8, 10, 9, 8, 4, -18, -21])[day % 7] + rng.normal(0, 4, 364)

def average_forecast(past, h=7):
    return np.full(h, past[-28:].mean())

def seasonal_naive(past, h=7):
    return past[-7:][:h]

def backtest(y, forecast, first=56, h=7):
    """Average miss over every week from day 'first' on."""
    misses = []
    for start in range(first, len(y) - h + 1, h):
        past, future = y[:start], y[start:start + h]
        misses.append(np.mean(np.abs(future - forecast(past, h))))
    return np.mean(misses)

print("28-day average:", round(backtest(y, average_forecast), 2))
print("seasonal naive:", round(backtest(y, seasonal_naive), 2))
@code numpy
### Is your 90% range really 90%?
Turn past misses into a range: take the 5th and 95th percentile of the misses from a calibration period and add them to the forecast. Then check how often the truth lands inside on later days.
--- start
import numpy as np
rng = np.random.default_rng(3)
truth = 100 + rng.standard_t(4, 1000) * 5        # misses with fat tails
forecast = np.full(1000, 100.0)
old, new = slice(0, 500), slice(500, 1000)

def bell_range(miss):
    s = miss.std()
    return -1.645 * s, 1.645 * s                 # assumes a bell curve

def past_range(miss):
    return 0.0, 0.0                              # your turn: 5th and 95th percentile of the misses

def coverage(lo, hi, truth, forecast):
    return 0.0                                   # your turn: share of days inside [forecast + lo, forecast + hi]

miss = (truth - forecast)[old]
for name, f in [("bell curve", bell_range), ("past misses", past_range)]:
    lo, hi = f(miss)
    print(f"{name}: {lo:.1f} to +{hi:.1f}, holds {coverage(lo, hi, truth[new], forecast[new]):.1%} of later days")
--- check
import numpy as np
lo, hi = past_range(np.arange(101.0) - 50)
ok(abs(lo + 45) < 1e-6 and abs(hi - 45) < 1e-6, "The range runs from the 5th to the 95th percentile")
ok(coverage(-1, 1, np.array([1.0, 5.0]), np.array([1.5, 1.0])) == 0.5, "Coverage is the share inside")
l, h = past_range(miss)
ok(0.86 < coverage(l, h, truth[new], forecast[new]) < 0.94, "On later days the range holds about 90%")
--- answer
import numpy as np
rng = np.random.default_rng(3)
truth = 100 + rng.standard_t(4, 1000) * 5        # misses with fat tails
forecast = np.full(1000, 100.0)
old, new = slice(0, 500), slice(500, 1000)

def bell_range(miss):
    s = miss.std()
    return -1.645 * s, 1.645 * s                 # assumes a bell curve

def past_range(miss):
    return np.quantile(miss, 0.05), np.quantile(miss, 0.95)

def coverage(lo, hi, truth, forecast):
    return np.mean((truth >= forecast + lo) & (truth <= forecast + hi))

miss = (truth - forecast)[old]
for name, f in [("bell curve", bell_range), ("past misses", past_range)]:
    lo, hi = f(miss)
    print(f"{name}: {lo:.1f} to +{hi:.1f}, holds {coverage(lo, hi, truth[new], forecast[new]):.1%} of later days")
@lab 3-4-forecast.ipynb | Three forecasts, scored on the past | 120
Daily 311 requests for all of Calgary, several years of them. You backtest seasonal naive, exponential smoothing and boosted trees with lag columns, see who wins at one day and at two weeks ahead, and put an honest range around the winner. It's the rehearsal for project 2.
@quiz
? You predict next week's sales and one of your columns is "sales yesterday". What's the problem? !
- Nothing, it's the best predictor
+ For Friday's forecast, made on Sunday, you won't know Thursday's sales
- It's correlated with sales
- It needs scaling
> A forecast can only use what's known when you make it. For a week ahead, use values at least that old, such as sales on the same day last week.
? Your model's MASE is 1.3. What does that mean? !
- It explains 130% of the variance
- It's 30% better than naive
+ It's 30% worse than repeating last season
- It's off by 1.3 units
> MASE compares your miss with that of a naive forecast. Above 1, simply repeating last season would have been better, by 30% here.
? Hourly power demand has which seasons?
- Yearly only
- Daily only
+ Daily, weekly and yearly
- None, it's random
> People follow the clock, the working week and the weather, and all three show up in hourly demand.
? Why not use random cross-validation on a series?
+ The training folds would contain days after the ones being predicted
- It takes too long
- There aren't enough rows
- The folds would be uneven
> Random folds let the model learn from the future of the days it predicts. Cut by time instead: train on the past, test on what comes after.
? Your 95% range held the truth on 96 of 100 past days. Your colleague's held it on 71. What do you tell them?
- Theirs is sharper, so it's better
+ Theirs is overconfident, and people planning on it will be caught out
- Both are fine
- Yours is too wide
> A 95% range should hold the truth about 95 times in 100. One that holds it 71 times looks precise and hides the risk.
? A series jumps to a new level in March 2020 and stays there. What do you do?
- Smooth over it
- Delete 2019
+ Find out why, then let the model know, or train mostly on data since then
- Use a longer season
> A model that averages over both levels sits between them and fits neither. A step column, or only recent data, lets it use the new level.
@back
A manager wants "the number" for next month. How do you give them a forecast they can use?
> Our best guess is 12,400, and in nine months out of ten we'd expect it to fall between 11,600 and 13,300. That range comes from how far off we'd have been over the last two years. If running short costs you more than having spare, plan nearer the top.
`);

mod(String.raw`
3.5 | Bayesian thinking
@try
A new café has two reviews, both five stars. Another has 400 reviews averaging 4.6. Where would you go?
- The first, its average is higher :: Two reviews. Probably the owner's cousins.
+ The second :: Yes. You just did Bayesian statistics: you pulled the tiny sample back towards what's normal for cafés.
- They're equal :: Your gut knew better than that.
@idea
### Update, don't decide
Start with what you believed, see data, end with what you believe now:

$$P(\theta \mid \text{data}) \propto P(\text{data} \mid \theta)\,P(\theta)$$

The {{prior::What you believed about the unknown before this data, written as a distribution.}} times the {{likelihood::How probable the data is for each possible value of the unknown.}} gives the {{posterior::What you believe after the data. The answer is this whole distribution, not one number.}}. The answer is a whole distribution. You can read anything off it: "there's an 87% chance B is better", "it's between 3 and 9, 95% sure". Those are the sentences people wrongly think p-values give them.

### The one you can do by hand
For a rate, such as the share of late buses, start with a Beta distribution. A $\text{Beta}(a, b)$ prior acts like having already seen $a$ late and $b$ on-time buses. See $s$ late and $f$ on time, and the posterior is simply

$$\text{Beta}(a+s,\; b+f)$$

A strong prior is a lot of imaginary buses. With enough real ones, it drowns.

### Where do priors come from?
From past data, from physics, from common sense. "Between 0 and 100%" is a prior. "Effects bigger than 50% basically never happen here" is a very useful one. State it, then try another and see whether the answer moves. If it does, your data isn't saying much, and that's worth knowing.

### Sharing strength
This is the part you'll use most. You have 200 communities, some with 5 requests. Estimate each alone and the small ones jump to 0% or 100%. Pool everyone and you lose the differences. A {{multilevel model::A model in which each group has its own value, and those values are assumed to come from a common distribution that's learned from the data.}} does what you did with the cafés: small groups are pulled towards the average, large groups are left alone, and the data decides how hard to pull.

### Getting the answer
Past the simple cases there's no formula, so you sample. {{MCMC::A family of algorithms that wander around the posterior, spending more time where it's high. The places visited are the answer.}} does it, and PyMC or Stan run it for you. Before trusting a run, check that several chains agree ($\hat R$ below 1.01), then simulate fake data from the fitted model and see whether it looks like the real thing. If it doesn't, no amount of sampling will help.
@play beta
Someone is convinced that half of all buses run late, as sure as if they'd watched 60 of them. Then ten buses come, all late.
# 50 | 100 | 1 | 57 | 4 | {}% | 57%
? Which share of late buses do they believe in now?
= Slide to “stubborn”, then add ten late buses :: s1>=30 & n1>=57
= Clear it, slide to “no idea”, and add ten late buses :: s1<=1 & n1>=91
> The stubborn one goes from 50% to 57%, the one with no idea to 92%. Same data, different start. Keep adding buses and the two meet: enough data beats any opinion.
@watch
- ztbYkBPDOgU | Statistical Rethinking 2026 - Lecture A01 - Introduction to Bayesian Workflow | Richard McElreath | 60
- pGVkCWlXnlg | Statistical Rethinking 2026 - Lecture A02 - Garden of Forking Data | Richard McElreath | 59
- JX_UyidsQNg | Statistical Rethinking 2026 - Lecture A03 - Geocentric Models | Richard McElreath | 61
@read
- Statistical Rethinking 2026, course page and homework | https://github.com/rmcelreath/stat_rethinking_2026
- Bayes Rules!, a free book | https://www.bayesrulesbook.com/
- PyMC, first steps | https://www.pymc.io/projects/docs/en/stable/learn/core_notebooks/pymc_overview.html
@code numpy
### The posterior on a grid
Try 1,001 possible rates. For each, multiply how plausible it was by how well it explains 7 late buses out of 20. Divide so the total is 1. That's the whole of Bayes.
--- start
import numpy as np
rate = np.linspace(0, 1, 1001)
late, total = 7, 20

def posterior(prior, late, total):
    likelihood = np.ones_like(rate)          # your turn: rate^late * (1 - rate)^(total - late)
    p = prior * likelihood
    return p / p.sum()

def summary(p):
    """Average, and the middle 95% of belief."""
    c = p.cumsum()
    return (rate * p).sum(), rate[np.searchsorted(c, 0.025)], rate[np.searchsorted(c, 0.975)]

flat = np.ones_like(rate)
sceptic = rate ** 19 * (1 - rate) ** 79      # like having seen 20 late buses in 100
for name, prior in [("no idea", flat), ("sceptic", sceptic)]:
    m, lo, hi = summary(posterior(prior, late, total))
    print(f"{name}: {m:.0%}, between {lo:.0%} and {hi:.0%}")

p = posterior(flat, late, total)
over_half = 0.0                              # your turn: the chance that the true rate is above 50%
print("chance it's above half:", round(float(over_half), 3))
--- check
import numpy as np
m, lo, hi = summary(posterior(flat, 7, 20))
ok(abs(m - 8 / 22) < 0.002, "With no prior opinion the average is 8/22, as the Beta formula says")
ok(abs(summary(posterior(sceptic, 7, 20))[0] - 27 / 120) < 0.002, "The sceptic only moves to 22.5%")
ok(abs(over_half - 0.0946) < 0.006, "There's about a 9% chance the true rate is above half")
--- answer
import numpy as np
rate = np.linspace(0, 1, 1001)
late, total = 7, 20

def posterior(prior, late, total):
    likelihood = rate ** late * (1 - rate) ** (total - late)
    p = prior * likelihood
    return p / p.sum()

def summary(p):
    """Average, and the middle 95% of belief."""
    c = p.cumsum()
    return (rate * p).sum(), rate[np.searchsorted(c, 0.025)], rate[np.searchsorted(c, 0.975)]

flat = np.ones_like(rate)
sceptic = rate ** 19 * (1 - rate) ** 79      # like having seen 20 late buses in 100
for name, prior in [("no idea", flat), ("sceptic", sceptic)]:
    m, lo, hi = summary(posterior(prior, late, total))
    print(f"{name}: {m:.0%}, between {lo:.0%} and {hi:.0%}")

p = posterior(flat, late, total)
over_half = p[rate > 0.5].sum()              # just add up the belief above 50%
print("chance it's above half:", round(float(over_half), 3))
@code numpy
### Pull the small ones in
100 communities, each with its own true rate, some with 3 requests and some with 300. Shrink every raw rate towards the overall one, as if each community had already seen \`strength\` requests at that rate. Then compare with the truth.
--- start
import numpy as np
rng = np.random.default_rng(6)
truth = rng.beta(8, 32, 100)
n = rng.choice([3, 5, 10, 40, 300], 100)
late = rng.binomial(n, truth)
raw = late / n
overall = late.sum() / n.sum()

def shrink(late, n, overall, strength=40):
    return raw                      # your turn: (late + strength * overall) / (n + strength)

better = shrink(late, n, overall)
for name, est in [("raw", raw), ("everyone the same", np.full(100, overall)), ("shrunk", better)]:
    print(f"{name:>18}: typical miss {np.abs(est - truth).mean():.3f}, on tiny groups {np.abs(est - truth)[n <= 5].mean():.3f}")
--- check
import numpy as np
s = shrink(late, n, overall)
miss = lambda e: np.abs(e - truth).mean()
ok(miss(s) < miss(raw) and miss(s) < miss(np.full(100, overall)), "Shrinking beats both extremes")
big, small = n == 300, n == 3
ok(np.abs(s - raw)[big].mean() < 0.02, "Large groups hardly move")
ok(np.abs(s - raw)[small].mean() > 3 * np.abs(s - raw)[big].mean(), "Tiny groups move a lot")
--- answer
import numpy as np
rng = np.random.default_rng(6)
truth = rng.beta(8, 32, 100)
n = rng.choice([3, 5, 10, 40, 300], 100)
late = rng.binomial(n, truth)
raw = late / n
overall = late.sum() / n.sum()

def shrink(late, n, overall, strength=40):
    return (late + strength * overall) / (n + strength)

better = shrink(late, n, overall)
for name, est in [("raw", raw), ("everyone the same", np.full(100, overall)), ("shrunk", better)]:
    print(f"{name:>18}: typical miss {np.abs(est - truth).mean():.3f}, on tiny groups {np.abs(est - truth)[n <= 5].mean():.3f}")
@lab 3-5-bayes.ipynb | A multilevel model for small groups | 120
Which communities really wait longer for 311? Many have only a handful of requests. You build the model in PyMC, watch it decide for itself how hard to pull the small ones in, check that the chains agree, and check it on requests from a later month.
@quiz
? Your prior is Beta(2, 8). You then see 6 late buses out of 10. What's the posterior? !
- Beta(6, 4)
+ Beta(8, 12)
- Beta(12, 32)
- Beta(2, 8)
> Add the late ones to the first number and the on-time ones to the second.
? Which sentence can you say with a Bayesian interval but not with an ordinary confidence interval? !
- "95% of intervals built this way contain the truth"
- "The result is significant"
+ "Given my model and prior, there's a 95% chance the value is in here"
- "The sample was random"
> A Bayesian interval is a statement about the value, given the model and the prior. An ordinary one is about the method: how often such intervals catch the truth.
? In a multilevel model, which school's estimate moves most towards the average?
- The largest school
+ The one with four pupils and an extreme result
- The one already at the average
- None, estimates stay put
> Four pupils say little, so the model leans on what it knows about all schools. A large school has enough data to speak for itself.
? You change the prior and the answer changes a lot. What have you learned?
- The method is broken
- You should hide the first prior
+ The data on its own doesn't settle the question
- You need more chains
> With enough data, sensible priors end up in the same place. If yours don't, report both answers and say so.
? $\hat R$ is 1.4 for one parameter. What do you do?
+ Don't use the results, since the chains disagree about where the answer is
- Report it to two decimals
- Drop the parameter
- Widen the interval by 40%
> The chains start in different places and should all end up in the same one. Near 1.0 they have. At 1.4 they haven't.
? A league table ranks hospitals by raw death rate, and small rural ones fill both the top and the bottom. Why?
- Rural care is unpredictable
+ Small numbers swing wildly, so extremes are mostly noise
- The table is sorted wrongly
- Large hospitals hide deaths
> With few patients, one death moves the rate a lot. A multilevel model pulls the small ones towards the average before you rank anything.
@back
Explain shrinkage to someone who follows sport.
> A player who scores twice in his first match isn't going to score 76 goals this season. You mix what he's done with what players like him usually do. After one match you lean on the usual. After thirty, you go by him. Shrinkage does the same for every player at once, and the data tells you how much to lean.
`);
