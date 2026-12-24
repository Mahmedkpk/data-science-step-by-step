mod(String.raw`
3.1 | Counts, categories and surveys
@intro
Many datasets contain counts, such as accidents per intersection, or categories, such as "agree" and "disagree". Ordinary linear regression does not fit this kind of data well.

In this lesson you learn which models to use instead, and how to weight a survey so that it represents the whole population.
@idea
### Counts and rates
A community with many residents reports more problems than a small one, simply because more people live there. To compare communities, you need a rate, such as requests per 1,000 residents.

Counts are also different from other numbers: they are never negative, they are whole numbers, and they vary more when they are larger. {{Poisson regression::A regression for counts. It models the logarithm of the expected count, so the effects are multiplied instead of added.}} takes this into account:

$$\log(\text{expected count}) = b_0 + b_1x + \log(\text{exposure})$$

The last term is the {{offset::A term with a fixed weight of 1. It turns a model of counts into a model of rates.}}. It contains the number that the count should be compared with, such as residents, hours or kilometres. Because of the logarithm, $e^{b_1}$ tells you by what factor the rate is multiplied when $x$ increases by one.

### Overdispersion
The Poisson model assumes that the variance of the counts is equal to their mean. Real counts usually vary more than that, which is called {{overdispersion::The counts vary more than the Poisson model allows. Its intervals are then too narrow.}}. If you ignore it, your intervals are too narrow and too many effects look significant.

To check for it, calculate the dispersion statistic, which is the sum of the squared, scaled residuals divided by the degrees of freedom. A value near 1 is fine. If it is much larger, use a negative binomial model or robust standard errors.

### Models for categories
- **Two categories**, such as yes and no: logistic regression.
- **Several categories without an order**, such as bus, car and bike: multinomial logistic regression. It compares each category with a reference category.
- **Several categories with an order**, such as poor, fair and good: ordinal logistic regression.

### Weighting a survey
The people who answer a survey are often different from the population. For example, half of a city may be under 40, but only 23% of the answers come from this group. You can correct this by giving each answer a weight:

$$\text{weight} = \frac{\text{share in the population}}{\text{share in the sample}}$$

{{Weighting::Giving some answers more weight, so that the sample matches the population in known characteristics such as age.}} only corrects characteristics that you know. It cannot correct differences between people who answer surveys and people who don't, if they are the same age.

Weighting also makes the result less certain. The {{effective sample size::The number of unweighted answers that would give the same precision as your weighted sample.}} tells you how much:

$$n_\text{eff} = \frac{(\sum w)^2}{\sum w^2}$$

For example, 2,000 answers with very different weights may be worth only 900. Report this number as well.
@try
The community Beltline has 900 service requests a year, and Bel-Aire has 40. Which community has more problems?
- Beltline :: Many more people live in Beltline, so more requests are expected.
- Bel-Aire, because it is small :: The size alone does not tell you this either.
+ You can't tell without knowing the population :: You need the number of requests per resident to compare the two.
@play weights
A survey asks residents of a city a yes-or-no question. If everyone answered, 55% would say yes: 70% of the people under 40 and 40% of the older people. The slider sets how many of the younger people answer. The bars show the result with and without weights.
? Only 15% of the younger people answer, compared with 50% of the older ones. Can weighting still bring the estimate to 55%?
- No, because the missing answers are lost :: The answers you do have still show how each group votes. They only need the right weight.
+ Yes, but each younger answer then counts for several people :: This is the disadvantage: a small number of people has a large influence on the result.
- Yes, without any disadvantage :: The result becomes less certain, because each younger answer has to represent more people.
= Move the slider to 5% and look at the weights in the text below it. :: s1<=0.05
= Move the slider to the point where both groups answer equally often. :: s1>=0.5
> With weights, the estimate is correct on average. But when only 5% of the younger people answer, each of their answers counts more than five times. The result then depends on very few people and changes a lot from one survey to the next.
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
Calculate the weights, the weighted share and the effective sample size.
--- start
import numpy as np
group = np.array(["young"] * 150 + ["older"] * 500)
yes = np.concatenate([np.repeat([1, 0], [105, 45]), np.repeat([1, 0], [200, 300])])
city = {"young": 0.5, "older": 0.5}

def weights(group, city):
    return np.ones(len(group))        # your code here: population share / sample share, for each answer

def weighted_share(yes, w):
    return yes.mean()                 # write your code here

def effective_n(w):
    return len(w)                     # write your code here

w = weights(group, city)
print(f"raw {yes.mean():.1%}, weighted {weighted_share(yes, w):.1%}, effective sample size {effective_n(w):.0f} of {len(w)}")
--- check
import numpy as np
w = weights(group, city)
ok(abs(w[0] / w[-1] - 500 / 150) < 1e-9, "Every answer from a younger person counts 3.3 times as much")
ok(abs(weighted_share(yes, w) - 0.55) < 1e-9, "The weighted share is 55%, the average of 70% and 40%")
ok(abs(effective_n(np.ones(80)) - 80) < 1e-9, "With equal weights, the effective sample size does not change")
ok(450 < effective_n(w) < 470, "The 650 answers have an effective sample size of about 460")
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
print(f"raw {yes.mean():.1%}, weighted {weighted_share(yes, w):.1%}, effective sample size {effective_n(w):.0f} of {len(w)}")
@lab 3-1-count-models.ipynb | A model for the number of service requests | 90
You load one year of service requests for every community in Calgary and add the population. First you fit a Poisson model with an offset. Then you check for overdispersion, change to a negative binomial model and see which effects are still significant. At the end you describe one community in a sentence that a city councillor would understand.
@quiz
? A Poisson model gives a weight of 0.7 for "downtown". What does it say about the rate there? !
- It's 0.7 higher
- It's 70% higher
+ It's about twice as high
- It's 7 times as high
> In a Poisson model, you calculate $e^{0.7} \approx 2.0$. The rate is therefore about twice as high.
? You model accidents per intersection. What goes in the offset? !
- The number of accidents
+ The log of the traffic through each intersection
- The city's average
- Nothing, because offsets are not needed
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
+ A few people have a very large influence on the result
- Nothing, they average to 1
- The survey is too long
- The population is wrong
> Someone with weight 14 counts as much as 70 people with weight 0.2. Trim the largest weights, or weight on fewer things.
@back
A councillor shows you a list and says "these five communities complain the most". What should you add before anyone makes a decision?
> These are mostly the communities with the most residents. If we calculate requests per 1,000 residents, the order changes. For small communities the rate also varies a lot from year to year. I would show the rate with an interval and compare each community with similar ones.
`);

mod(String.raw`
3.2 | Experiments and A/B tests
@intro
If you want to know whether a change has an effect, an experiment is the most reliable method. On websites and in apps, it is usually called an A/B test: some people see version A, the others see version B.

In this lesson you learn how to plan such a test, how many people you need and which mistakes lead to wrong conclusions.
@idea
### Why experiments work
In an experiment, chance decides who belongs to which group. For this reason the two groups are similar in every way, including things you did not think of. If the results differ in the end, the difference is caused either by your change or by chance, and statistics can tell you how likely chance is.

### What to decide before you start
1. **The main metric.** Choose one number that decides the result.
2. **The unit.** Usually you assign people and not visits. Otherwise the same person may see both versions.
3. **The smallest effect that matters.** If an improvement of 0.1 percentage points would not change your decision, there is no need to detect it.
4. **The number of people**, and therefore how long the test runs.
5. **What must not get worse**, such as loading time or the number of complaints. These are called guardrail metrics.

### How many people you need
Suppose a rate changes from $p_1$ to $p_2$. With 5% false alarms and 80% {{power::The probability of detecting an effect of a certain size if it really exists.}}, each group needs about

$$n = \frac{(1.96+0.84)^2\,\big[p_1(1-p_1)+p_2(1-p_2)\big]}{(p_1-p_2)^2}$$

people. The difference is squared, so an effect that is half as large needs four times as many people. To detect a change from 5% to 6%, you need about 8,200 people in each group.

### Do not stop early
It is tempting to check the result every day and to stop when it is significant. This is called {{peeking::Checking repeatedly whether a result is significant and stopping at the first time it is. This leads to many more false alarms.}}, and it leads to many false alarms, because random differences come and go. Wait until you have the planned number of people, or use a sequential method that is made for repeated checks. Run the test for at least one full week, because people behave differently on weekends.

### Checks before you trust the result
- **Compare the group sizes.** If you planned 50/50 and got 50.8% and 49.2% of 100,000 people, something went wrong. This is a {{sample ratio mismatch::The group sizes differ more than chance can explain. Something is removing people from one group, so the result cannot be trusted.}}, and you have to find the cause first.
- **Look at the confidence interval** and not only at whether the result is significant.
- **Don't search through many subgroups.** If you look at twenty of them, one will probably be significant by chance.
- **Remember the novelty effect.** People click on new things because they are new, and this effect becomes smaller with time.

### Needing fewer people
If you know how each person behaved before the test, you can subtract the part of the result that this predicts. The method is called CUPED and often reduces the number of people you need by a third or more.
@try
You check your A/B test every morning and stop on the first day with $p < 0.05$. How large is the real probability of a false alarm?
- 5% :: This is only true if you check once.
+ Much larger, about 20 to 30% over a few weeks :: Every check is another opportunity for a random difference to look significant.
- Less than 5%, because you are careful :: Checking more often increases the probability of a false alarm.
@play peek
In this figure, two identical versions of a page are compared again and again. Because they are identical, every "winner" is a false alarm. Each line is one test while the data comes in. The buttons set how often you look at the result.
# 0 | 100 | 1 | 25 | 6 | {} of 100 tests | about 25 of 100 tests
? You look at the result 20 times and stop as soon as one version is ahead by a significant amount. In how many of 100 such tests do you announce a winner?
= Select “Look once” and read the share of tests with a winner. :: p1=0
= Select “20 looks” and compare. :: p1=4
> If you look once, about 5% of the tests give a false alarm, as planned. If you look 20 times, it is about 25%. Decide before the test when you will look at the result.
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
### Sample size and group sizes
Write a function that calculates the necessary sample size, and a second one that checks whether the group sizes are too different.
--- start
import math
from scipy import stats

def people_needed(p1, p2, alpha=0.05, power=0.80):
    """Returns the number of people in each group."""
    z = stats.norm.ppf(1 - alpha / 2) + stats.norm.ppf(power)
    return 0                       # your code here: the formula above, rounded up with math.ceil

def split_p(a, b):
    """Returns the p-value for the assumption that people were divided equally between a and b."""
    return 1.0                     # your code here: stats.chisquare([a, b]).pvalue

for new in (0.06, 0.055, 0.051):
    print(f"5% to {new:.1%}: {people_needed(0.05, new):,} in each group")
print("50,800 against 49,200:", split_p(50800, 49200))
--- check
n = people_needed(0.05, 0.06)
ok(8100 < n < 8200, "5% to 6% needs about 8,160 in each group")
ok(3.7 < people_needed(0.05, 0.055) / n < 4.0, "For half the effect, you need almost four times as many people")
ok(people_needed(0.05, 0.06, power=0.9) > n, "For more power, you need more people")
ok(split_p(50800, 49200) < 0.001 and split_p(50100, 49900) > 0.3, "The first split is not equal, and the second one is")
--- answer
import math
from scipy import stats

def people_needed(p1, p2, alpha=0.05, power=0.80):
    """Returns the number of people in each group."""
    z = stats.norm.ppf(1 - alpha / 2) + stats.norm.ppf(power)
    return math.ceil(z ** 2 * (p1 * (1 - p1) + p2 * (1 - p2)) / (p1 - p2) ** 2)

def split_p(a, b):
    """Returns the p-value for the assumption that people were divided equally between a and b."""
    return stats.chisquare([a, b]).pvalue

for new in (0.06, 0.055, 0.051):
    print(f"5% to {new:.1%}: {people_needed(0.05, new):,} in each group")
print("50,800 against 49,200:", split_p(50800, 49200))
@code numpy
### Simulate 1,000 tests without an effect
Both versions are identical in this simulation. Simulate 1,000 tests that run for 20 days. Count how often a test announces a winner if you check only at the end, and how often if you check every day and stop at the first $|z| > 1.96$.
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
once = 0.0                                   # your code here: share of tests with |z| > 1.96 on the last day
daily = 0.0                                  # your code here: share with |z| > 1.96 on any day
print(f"one check: {once:.1%} false positives, daily checks: {daily:.1%}")
--- check
ok(0.03 < once < 0.07, "With one check, the rate of false positives is about 5%")
ok(0.2 < daily < 0.32, "With daily checks, about a quarter of the tests are false positives")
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
print(f"one check: {once:.1%} false positives, daily checks: {daily:.1%}")
@quiz
? You want to detect an effect half as large. How many more people do you need? !
- Twice as many
- The same number, for longer
+ About four times as many
- Half as many
> The sample you need grows with one over the effect squared. Half the effect takes four times the people.
? The test hits $p = 0.04$ on day 3 of a planned 14. What do you do? !
- Introduce the new version
+ Keep going to day 14
- Stop, the effect is proven
- Double the traffic
> If you stop the first time p dips under 0.05, you'll call far more than 5% of useless changes a win. Decide the end before you start.
? A new search function is shown in half of all page views, so one person can see both versions. What is wrong?
- Nothing, it's random
+ You should assign people and not page views, because one version influences the other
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
- A reason to introduce it for this group
- Proof of discrimination
+ Probably chance. It may be an idea for the next test
- A reason to stop testing
> Check 20 segments and you expect about one below 0.05 with nothing going on. Write it down and test it on new people.
? The result is +0.4 points, with an interval from −0.1 to +0.9. How do you put it?
- It didn't work
- It works
+ The effect could be slightly negative or as large as +0.9. If this matters, we need more data
- The p-value is missing
> The interval includes zero, so you can't rule out no effect. It also includes gains worth having, so "it didn't work" says too much.
@back
Your manager wants to stop a test early because one version is "clearly winning". What do you answer?
> Early differences are common, even when both versions are the same. If we stop at the first good result, about a quarter of our winners would be false alarms. We planned two weeks because we need that much data to be sure. If the new version really is better, we will still see it then.
`);

mod(String.raw`
3.3 | Cause and effect
@intro
Many important questions are about causes: did the new policy reduce accidents, does tutoring improve marks? Often you cannot run an experiment, and you only have data about what happened.

In this lesson you learn why a simple comparison can be misleading, and four methods for estimating an effect anyway. This topic is not part of the Calgary program, but it is useful in almost every data job.
@idea
### The basic problem
For each person there are two possible outcomes: one with the treatment and one without it. You can only observe one of them. The effect is the difference between the two, so half of the information is always missing.

An experiment solves this by assigning people at random, which makes the two groups comparable. Without an experiment, you have to find another way to compare similar people.

### Drawing the causes
Before you calculate anything, draw a diagram with an arrow from each cause to its effect. Three patterns are important:

| Pattern | Example | What to do |
| {{Confounder::Something that influences both the treatment and the outcome.}} | Motivation influences both tutoring and marks | Adjust for it |
| {{Mediator::A step between the treatment and the outcome.}} | Tutoring leads to more hours of study, which lead to better marks | Do not adjust for it |
| {{Collider::Something that is influenced by two other things. Adjusting for it creates a connection that does not exist.}} | Talent and looks both make people famous | Do not adjust for it |

It is therefore wrong to simply adjust for every column you have. Adjusting for a mediator removes part of the effect you want to measure, and adjusting for a collider creates a false connection.

### Four methods
1. **Adjustment.** You compare people who are similar in all known confounders. You can do this with regression, with matching, or by weighting each person with the {{propensity score::The probability that a person receives the treatment, given what you know about them.}}. It only works for confounders that you have measured.
2. **Difference in differences.** One city raises its bus fares and a similar city does not. You compare how much each city changed. The method assumes that both would have developed in the same way without the policy, so plot the years before it.
3. **Regression discontinuity.** A scholarship goes to everyone with at least 80%. Students with 79.9% and 80.1% are almost the same, so you can compare them.
4. **Instrumental variables.** Sometimes something influences who gets the treatment but has no other effect on the outcome, for example a lottery for places in a school. It then works almost like an experiment, but such cases are rare.

### Testing your result
- Repeat the analysis for an outcome that the treatment cannot influence, or for a date before it started. The result should be zero.
- Check that the groups were similar before the treatment.
- Calculate how strong an unknown confounder would have to be to explain your result. If a weak one is enough, say so in your report.
@try
Students who sign up for tutoring have marks that are 15 points higher than those of other students. Does tutoring improve marks by 15 points?
- Yes, this is the measured difference :: The two groups may have been different before the tutoring began.
+ Not necessarily, because motivated students sign up more often :: Motivation leads to more sign-ups and to better marks. Part of the 15 points may come from motivation.
- No, tutoring has no effect :: You cannot conclude this either.
@play confound
In this simulation, students can sign up for tutoring. The first slider sets how much more often motivated students sign up. The second slider sets the true effect of tutoring. The bars show the effect you would calculate in two ways: by comparing all students, and by comparing only students with the same motivation.
? Suppose tutoring has no effect at all. Can the students who took it still have better marks?
- No, without an effect there is no difference :: This would only be true if both groups were alike from the beginning.
+ Yes, if motivated students sign up more often :: You then compare motivated students with the others, and the difference looks like an effect of tutoring.
- Only by chance :: It is not chance. You would find the same difference with ten times as many students.
= Set the true effect to zero, and let motivated students sign up much more often. :: s2<=0 & s1>=0.5
= Keep the effect at zero, and let all students sign up equally often. :: s2<=0 & s1<=0.05
> In the first case, comparing all students shows a large effect that does not exist. The comparison within groups shows the correct result. In practice the difficulty is to know which characteristics you have to compare within, because you can only adjust for what you have measured.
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
### Estimate the effect in two ways
The true effect of tutoring in this data is 5 points, but a simple comparison shows almost 14. Find the correct effect in two ways. First compare within the motivated and the other students. Then weight each student by one divided by the probability of the treatment they received.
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
    """Returns the average of the differences within the groups, weighted by the size of the groups."""
    total = 0.0
    for g in (True, False):
        inside = keen == g
        gap = 0.0                       # write your code here
        total += gap * inside.mean()
    return total

def by_weighting():
    chance = np.where(keen, tutored[keen].mean(), tutored[~keen].mean())     # probability of tutoring for each student
    w = np.ones(n)                      # your code here: 1/chance if tutored, 1/(1 - chance) if not
    return np.average(marks[tutored], weights=w[tutored]) - np.average(marks[~tutored], weights=w[~tutored])

print(f"simple comparison {naive():.1f}, within groups {within_groups():.1f}, by weighting {by_weighting():.1f}, truth 5.0")
--- check
ok(naive() > 12, "The simple comparison gives a value that is much too large")
ok(abs(within_groups() - 5) < 0.4, "The comparison within groups gives about 5 marks, the true effect")
ok(abs(by_weighting() - 5) < 0.4, "The weighting gives the same result")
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
    """Returns the average of the differences within the groups, weighted by the size of the groups."""
    total = 0.0
    for g in (True, False):
        inside = keen == g
        gap = marks[inside & tutored].mean() - marks[inside & ~tutored].mean()
        total += gap * inside.mean()
    return total

def by_weighting():
    chance = np.where(keen, tutored[keen].mean(), tutored[~keen].mean())     # probability of tutoring for each student
    w = np.where(tutored, 1 / chance, 1 / (1 - chance))
    return np.average(marks[tutored], weights=w[tutored]) - np.average(marks[~tutored], weights=w[~tutored])

print(f"simple comparison {naive():.1f}, within groups {within_groups():.1f}, by weighting {by_weighting():.1f}, truth 5.0")
@code numpy
### Difference in differences
City A made its buses free in month 13, and city B did not. The number of riders was growing in both cities. Calculate the effect of the free buses. Then repeat the calculation with month 7 as a false starting date, using only the first 12 months. This second result should be close to zero.
--- start
import numpy as np
rng = np.random.default_rng(1)
month = np.arange(1, 25)
b = 200 + 2.0 * month + rng.normal(0, 1.5, 24)
a = 150 + 2.0 * month + 18 * (month >= 13) + rng.normal(0, 1.5, 24)

def did(a, b, month, start):
    """Returns how much more A changed than B between the time before and after the start."""
    before, after = month < start, month >= start
    return 0.0                          # write your code here

first = month <= 12
print("only before and after in A:", round(a[12:].mean() - a[:12].mean(), 1))
print("difference in differences: ", round(did(a, b, month, 13), 1))
print("with a false date (should be about 0):   ", round(did(a[first], b[first], month[first], 7), 1))
--- check
ok(abs(did(a, b, month, 13) - 18) < 2, "The effect is about 18 thousand riders, not 42")
ok(abs(did(a[first], b[first], month[first], 7)) < 2.5, "With a false date, the effect is about zero")
ok(abs(did(b, a, month, 13) + did(a, b, month, 13)) < 1e-9, "If you exchange the cities, the sign changes")
--- answer
import numpy as np
rng = np.random.default_rng(1)
month = np.arange(1, 25)
b = 200 + 2.0 * month + rng.normal(0, 1.5, 24)
a = 150 + 2.0 * month + 18 * (month >= 13) + rng.normal(0, 1.5, 24)

def did(a, b, month, start):
    """Returns how much more A changed than B between the time before and after the start."""
    before, after = month < start, month >= start
    return (a[after].mean() - a[before].mean()) - (b[after].mean() - b[before].mean())

first = month <= 12
print("only before and after in A:", round(a[12:].mean() - a[:12].mean(), 1))
print("difference in differences: ", round(did(a, b, month, 13), 1))
print("with a false date (should be about 0):   ", round(did(a[first], b[first], month[first], 7), 1))
@lab 3-3-cause.ipynb | Can you find the true effect without the experiment? | 120
In the 1970s, a job training program was tested in a real experiment, so its true effect is known. Later, researchers tried to find the same effect with ordinary survey data. In this notebook you do the same. You begin with a simple comparison, which is far from the truth, and then improve it with matching and weighting.
@quiz
? You study whether a drug lowers heart attacks, and adjust for blood pressure measured during treatment. The drug works by lowering blood pressure. What happens? !
- A cleaner estimate
+ You remove a large part of the effect, because the drug works through blood pressure
- Nothing changes
- The drug looks better than it is
> Blood pressure is a step on the way from the drug to the heart attack. Adjust only for things that were settled before treatment started.
? Among film stars, talent and looks are negatively related. In the population they aren't. Why? !
- Beautiful people practise less
- The sample is too small
+ You only looked at people who became famous, and either one can get you there
- Critics are biased
> Fame is a collider, because both talent and looks can lead to it. If you look only at famous people, you see a connection that does not exist in the population.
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
> Families just above and just below the limit are almost the same. Only the rule separates them, so the comparison is almost like an experiment.
? You matched people by age, sex and income. What can still make the result wrong?
- Rounding
+ A cause of both treatment and outcome that you didn't measure
- Having too many controls
- A large sample
> Matching balances what you measured and nothing else. If motivation drives both, the groups still differ in it.
? How do you check a result with an outcome the treatment can't affect?
+ If you find an effect on it, your groups were not comparable
- If you find no effect, the method failed
- You can't, it proves nothing
- It replaces the main analysis
> An outcome the treatment can't touch should show nothing. If it shows something, the groups already differed, and your main result may be the same thing.
@back
Someone says "people who use our app more often also spend more, so we should get everyone to use the app". What do you answer?
> People who already like our products probably use the app more and also spend more, so the app may not be the cause. Before we spend money on this, we could invite a random half of our less active customers to use the app and see whether they spend more. If that is not possible, we should at least compare customers who spent the same amount in the past.
`);

mod(String.raw`
3.4 | Time series and forecasting
@intro
A time series is a sequence of measurements over time, such as daily sales or hourly power use. In this lesson you learn how to forecast the next values, how to test a forecast on past data and how to describe its uncertainty.

You need this for project 2.
@idea
### What a time series consists of
Most time series have three parts: a {{trend::The long-term direction, up or down.}}, one or more {{seasonal patterns::Patterns that repeat after a fixed time, such as a day, a week or a year.}}, and random variation. Plot the data first to see them.

The {{autocorrelation::How strongly the values are related to earlier values, for each distance in time.}} shows how strongly a value is related to earlier values. For daily data, a peak at 7 means that there is a weekly pattern.

### Begin with a simple forecast
Every forecast should be compared with a simple rule:

- Naive forecast: tomorrow will be the same as today.
- Seasonal naive forecast: tomorrow will be the same as this day last week.

These rules are surprisingly hard to beat. If a complicated model is not better, there is no reason to use it.

### Two classical methods
**Exponential smoothing** keeps an estimate of the current level and updates it with each new value $y_t$:

$$\text{level}_t = \alpha\,y_t + (1-\alpha)\,\text{level}_{t-1}$$

A larger $\alpha$ gives more weight to the newest value. The method can also include a trend and a season.

**ARIMA** predicts the next value from recent values and recent errors. If the series has a trend, it uses the differences between neighbouring values.

Both methods are fast, provide prediction intervals and work well for a single series with a few years of data.

### Forecasting with machine learning
You can also turn the series into a table with one row per day. The columns contain the value 1, 7 and 14 days earlier, the weekday, holidays and the temperature. Then you can use any model for prediction, such as the boosted trees from lesson 4.3.

Two things often go wrong. A column may contain information that you would not have at the time of the forecast. And tree models cannot predict values above the highest one they have seen, so they cannot continue a trend.

### Testing a forecast
Never mix the days at random when you split the data. Instead, choose a date in the past, forecast the days after it and compare with what really happened. Then move forward and repeat. This is called a {{backtest::A test on past data. You forecast from several dates in the past and compare each forecast with what happened.}}.

Measure the average error in real units, the mean absolute error. To compare different series, divide it by the error of the seasonal naive forecast. The result is called MASE, and a value below 1 means that your model is better than the simple rule.

### Give a range
A single number is almost never exactly right. It is more useful to say "between 9,600 and 10,100 MW, with 90% probability". Check on past data whether about 90% of the values really were within your range. If it was only 70%, the range is too narrow.
@try
Your new forecast of daily demand has an average error of 5%. What should you compare this with?
- 0% :: No forecast is perfect, so this does not help you.
+ The error of "the same as this day last week" :: If a simple rule is just as good, the more complicated model is not worth the effort.
- The error of last year's average :: This is too easy to beat.
@play smooth
You see the daily demand of a shop as dots. It grows slowly and is lower on weekends. The line is a forecast that follows the recent level. The slider sets how much weight the newest day has.
? Which forecast has the smaller average error?
- The one that follows the newest values closely :: On Saturday it still expects the demand of Friday, so it is wrong every weekend.
- The one that follows them slowly :: It also knows nothing about weekends.
+ “The same as this day last week” :: This simple rule includes the weekly pattern.
= Set the weight of the newest day to a low value and read the average error. :: s1<=0.15
= Set it to a high value and compare. :: s1>=0.8
= Select “Level and weekday”, so that the forecast also uses the day of the week. :: p1=1
> As long as the model does not know about weekdays, changing the slider hardly helps. A model can only use patterns that it has information about. Always calculate the error of “the same as last week” first, because many complicated forecasts are not better.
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
### Test a forecast on past data
Compare two forecasts with a backtest. At the end of each week, forecast the next seven days, compare them with the real values and continue with the next week. Write the seasonal naive forecast and the loop for the backtest.
--- start
import numpy as np
rng = np.random.default_rng(2)
day = np.arange(364)
y = 100 + 0.05 * day + np.array([8, 10, 9, 8, 4, -18, -21])[day % 7] + rng.normal(0, 4, 364)

def average_forecast(past, h=7):
    return np.full(h, past[-28:].mean())

def seasonal_naive(past, h=7):
    return np.zeros(h)                    # your code here: repeat the last seven values

def backtest(y, forecast, first=56, h=7):
    """Returns the average error of all weeks from day 'first' on."""
    misses = []
    for start in range(first, len(y) - h + 1, h):
        past, future = y[:start], y[start:start + h]
        misses.append(0.0)                # your code here: mean absolute error of this week's forecast
    return np.mean(misses)

print("28-day average:", round(backtest(y, average_forecast), 2))
print("seasonal naive:", round(backtest(y, seasonal_naive), 2))
--- check
import numpy as np
ok(list(seasonal_naive(np.arange(20.0))) == [13, 14, 15, 16, 17, 18, 19], "Seasonal naive repeats last week")
seen = []
backtest(y, lambda past, h=7: (seen.append(len(past)), np.zeros(h))[1])
ok(seen[0] == 56 and seen[-1] <= 357 and len(seen) == 44, "The forecast does not use the week that it predicts")
ok(backtest(y, average_forecast) > 1.8 * backtest(y, seasonal_naive), "With the day of the week, the error is only half as large")
ok(3 < backtest(y, seasonal_naive) < 6, "The average error of the seasonal naive forecast is about 4.5")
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
    """Returns the average error of all weeks from day 'first' on."""
    misses = []
    for start in range(first, len(y) - h + 1, h):
        past, future = y[:start], y[start:start + h]
        misses.append(np.mean(np.abs(future - forecast(past, h))))
    return np.mean(misses)

print("28-day average:", round(backtest(y, average_forecast), 2))
print("seasonal naive:", round(backtest(y, seasonal_naive), 2))
@code numpy
### Check a prediction interval
Use past errors to create a range. Take the 5th and the 95th percentile of the errors from a calibration period and add them to the forecast. Then check how many of the later values are within the range.
--- start
import numpy as np
rng = np.random.default_rng(3)
truth = 100 + rng.standard_t(4, 1000) * 5        # errors with many extreme values
forecast = np.full(1000, 100.0)
old, new = slice(0, 500), slice(500, 1000)

def bell_range(miss):
    s = miss.std()
    return -1.645 * s, 1.645 * s                 # assumes a normal distribution

def past_range(miss):
    return 0.0, 0.0                              # your code here: 5th and 95th percentile of the errors

def coverage(lo, hi, truth, forecast):
    return 0.0                                   # your code here: share of days inside [forecast + lo, forecast + hi]

miss = (truth - forecast)[old]
for name, f in [("bell curve", bell_range), ("past misses", past_range)]:
    lo, hi = f(miss)
    print(f"{name}: {lo:.1f} to +{hi:.1f}, correct on {coverage(lo, hi, truth[new], forecast[new]):.1%} of the later days")
--- check
import numpy as np
lo, hi = past_range(np.arange(101.0) - 50)
ok(abs(lo + 45) < 1e-6 and abs(hi - 45) < 1e-6, "The range goes from the 5th to the 95th percentile")
ok(coverage(-1, 1, np.array([1.0, 5.0]), np.array([1.5, 1.0])) == 0.5, "The coverage is the share of values inside the range")
l, h = past_range(miss)
ok(0.86 < coverage(l, h, truth[new], forecast[new]) < 0.94, "On later days, the range contains about 90% of the values")
--- answer
import numpy as np
rng = np.random.default_rng(3)
truth = 100 + rng.standard_t(4, 1000) * 5        # errors with many extreme values
forecast = np.full(1000, 100.0)
old, new = slice(0, 500), slice(500, 1000)

def bell_range(miss):
    s = miss.std()
    return -1.645 * s, 1.645 * s                 # assumes a normal distribution

def past_range(miss):
    return np.quantile(miss, 0.05), np.quantile(miss, 0.95)

def coverage(lo, hi, truth, forecast):
    return np.mean((truth >= forecast + lo) & (truth <= forecast + hi))

miss = (truth - forecast)[old]
for name, f in [("bell curve", bell_range), ("past misses", past_range)]:
    lo, hi = f(miss)
    print(f"{name}: {lo:.1f} to +{hi:.1f}, correct on {coverage(lo, hi, truth[new], forecast[new]):.1%} of the later days")
@lab 3-4-forecast.ipynb | Compare three forecasts on past data | 120
You forecast the daily number of service requests in Calgary with three methods: seasonal naive, exponential smoothing and boosted trees. You test them on past data for one day and for two weeks ahead, and add a prediction interval to the best one. This notebook prepares you for project 2.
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
+ Theirs is too narrow, and people who rely on it will be surprised
- Both are fine
- Yours is too wide
> A 95% range should hold the truth about 95 times in 100. One that holds it 71 times looks precise and hides the risk.
? A series jumps to a new level in March 2020 and stays there. What do you do?
- Replace the jump with a smooth line
- Delete 2019
+ Find out why, then let the model know, or train mostly on data since then
- Use a longer season
> A model that averages over both levels sits between them and fits neither. A step column, or only recent data, lets it use the new level.
@back
A manager asks you for "the number" for next month. How do you give a forecast that is useful?
> Our best estimate is 12,400. With 90% probability it will be between 11,600 and 13,300. We calculated this range from the errors that our forecast would have made in the last two years. If it is more expensive to have too little than too much, you should plan for a number near the top of the range.
`);

mod(String.raw`
3.5 | Bayesian thinking
@intro
Bayesian statistics combines what you knew before with what the data shows. The result is a probability for each possible answer, which is easy to explain to others.

The method is especially useful when you have many small groups with little data. You will learn the basic idea with a simple example, and then how it is used for small groups.
@idea
### Prior, data, posterior
You begin with what you believe before you see the data. This is the {{prior::What you believe about an unknown value before you see the data, written as a probability distribution.}}. Then you ask how well each possible value explains the data, which is the {{likelihood::How probable the data is for each possible value of the unknown.}}. When you multiply the two, you get the {{posterior::What you believe after you have seen the data. It is a probability for every possible value.}}:

$$P(\theta \mid \text{data}) \propto P(\text{data} \mid \theta)\,P(\theta)$$

The posterior is a complete distribution, so you can read many things from it, for example "the probability that version B is better is 87%" or "the value is between 3 and 9 with a probability of 95%". Many people think that p-values and confidence intervals tell them this, but only the Bayesian method does.

### An example you can calculate by hand
Suppose you want to estimate the share of late buses. As the prior you use a Beta distribution with two numbers, $\text{Beta}(a, b)$. It has the same effect as if you had already seen $a$ late and $b$ punctual buses. If you then observe $s$ late and $f$ punctual buses, the posterior is

$$\text{Beta}(a+s,\; b+f)$$

A strong prior corresponds to many buses that you imagine you have seen. The more real data you have, the less the prior matters.

### Choosing a prior
A prior can come from earlier data, from physical limits or from experience, for example "effects larger than 50% almost never happen in this field". Always say which prior you used, and repeat the calculation with a different one. If the result changes a lot, your data does not contain enough information to answer the question.

### Estimates for small groups
Suppose you want to estimate a rate for 200 communities, and some of them have only 5 requests. If you look at each one separately, the small ones often get extreme rates such as 0% or 100%. If you combine all of them, you lose the differences.

A {{multilevel model::A model in which each group has its own value, and all these values come from a common distribution that is learned from the data.}} is a compromise. It moves the estimates of small groups towards the overall average and leaves large groups almost unchanged. How far it moves them is learned from the data. This is also called shrinkage or partial pooling.

### Calculating the posterior
Most models have no simple formula for the posterior. Programs such as PyMC and Stan draw a large number of samples from it instead. The methods they use are called {{MCMC::Markov chain Monte Carlo. A group of algorithms that draw samples from a distribution that cannot be calculated directly.}}.

Before you use the results, check that several independent runs, called chains, agree with each other. The value $\hat R$ should be below 1.01. Then create artificial data with the fitted model and compare it with the real data. If they look different, the model does not fit.
@try
A new café has two reviews, both with five stars. Another café has 400 reviews with an average of 4.6. Which one is probably better?
- The first one, because its average is higher :: Two reviews tell you very little. They could be from friends of the owner.
+ The second one :: You probably know that most cafés do not deserve five stars, and two reviews are not enough to change that. This is Bayesian thinking.
- They are equally good :: The number of reviews makes an important difference.
@play beta
Someone believes that half of all buses are late. The slider sets how strong this opinion is before any data. With the buttons you add buses that were late or on time, and you see how the estimate changes.
# 50 | 100 | 1 | 57 | 4 | {}% | 57%
? The person is as certain as if they had already seen 60 buses. Then ten buses come, and all are late. Which share of late buses does the person expect now?
= Move the slider to “stubborn” and press “Late bus” ten times. :: s1>=30 & n1>=57
= Press “Clear”, move the slider to “no idea” and press “Late bus” ten times. :: s1<=1 & n1>=91
> With a strong opinion, the estimate moves only from 50% to 57%. Without an opinion, it moves to 92%. The data was the same in both cases, only the prior was different. If you keep adding buses, both estimates come closer together, because more data makes the prior less important.
@watch
- ztbYkBPDOgU | Statistical Rethinking 2026 - Lecture A01 - Introduction to Bayesian Workflow | Richard McElreath | 60
- pGVkCWlXnlg | Statistical Rethinking 2026 - Lecture A02 - Garden of Forking Data | Richard McElreath | 59
- JX_UyidsQNg | Statistical Rethinking 2026 - Lecture A03 - Geocentric Models | Richard McElreath | 61
@read
- Statistical Rethinking 2026, course page and homework | https://github.com/rmcelreath/stat_rethinking_2026
- Bayes Rules!, a free book | https://www.bayesrulesbook.com/
- PyMC, first steps | https://www.pymc.io/projects/docs/en/stable/learn/core_notebooks/pymc_overview.html
@code numpy
### Calculate a posterior step by step
Test 1,001 possible values for the share of late buses. For each one, multiply its prior probability by the probability of seeing 7 late buses out of 20. Then divide by the sum, so that the total is 1.
--- start
import numpy as np
rate = np.linspace(0, 1, 1001)
late, total = 7, 20

def posterior(prior, late, total):
    likelihood = np.ones_like(rate)          # your code here: rate^late * (1 - rate)^(total - late)
    p = prior * likelihood
    return p / p.sum()

def summary(p):
    """Returns the average and the 95% interval of the posterior."""
    c = p.cumsum()
    return (rate * p).sum(), rate[np.searchsorted(c, 0.025)], rate[np.searchsorted(c, 0.975)]

flat = np.ones_like(rate)
sceptic = rate ** 19 * (1 - rate) ** 79      # the same information as 20 late buses out of 100
for name, prior in [("no idea", flat), ("sceptic", sceptic)]:
    m, lo, hi = summary(posterior(prior, late, total))
    print(f"{name}: {m:.0%}, between {lo:.0%} and {hi:.0%}")

p = posterior(flat, late, total)
over_half = 0.0                              # your code here: the chance that the true rate is above 50%
print("probability that the rate is above 50%:", round(float(over_half), 3))
--- check
import numpy as np
m, lo, hi = summary(posterior(flat, 7, 20))
ok(abs(m - 8 / 22) < 0.002, "With a flat prior the average is 8/22, which matches the Beta formula")
ok(abs(summary(posterior(sceptic, 7, 20))[0] - 27 / 120) < 0.002, "With the strong prior, the average is only 22.5%")
ok(abs(over_half - 0.0946) < 0.006, "The probability that the true rate is above 50% is about 9%")
--- answer
import numpy as np
rate = np.linspace(0, 1, 1001)
late, total = 7, 20

def posterior(prior, late, total):
    likelihood = rate ** late * (1 - rate) ** (total - late)
    p = prior * likelihood
    return p / p.sum()

def summary(p):
    """Returns the average and the 95% interval of the posterior."""
    c = p.cumsum()
    return (rate * p).sum(), rate[np.searchsorted(c, 0.025)], rate[np.searchsorted(c, 0.975)]

flat = np.ones_like(rate)
sceptic = rate ** 19 * (1 - rate) ** 79      # the same information as 20 late buses out of 100
for name, prior in [("no idea", flat), ("sceptic", sceptic)]:
    m, lo, hi = summary(posterior(prior, late, total))
    print(f"{name}: {m:.0%}, between {lo:.0%} and {hi:.0%}")

p = posterior(flat, late, total)
over_half = p[rate > 0.5].sum()              # add up the posterior above 50%
print("probability that the rate is above 50%:", round(float(over_half), 3))
@code numpy
### Better estimates for small groups
There are 100 communities, each with its own true rate. Some have only 3 requests and others have 300. Move each observed rate towards the overall rate, as if each community already had \`strength\` additional requests with the overall rate. Then compare the result with the true rates.
--- start
import numpy as np
rng = np.random.default_rng(6)
truth = rng.beta(8, 32, 100)
n = rng.choice([3, 5, 10, 40, 300], 100)
late = rng.binomial(n, truth)
raw = late / n
overall = late.sum() / n.sum()

def shrink(late, n, overall, strength=40):
    return raw                      # your code here: (late + strength * overall) / (n + strength)

better = shrink(late, n, overall)
for name, est in [("raw", raw), ("everyone the same", np.full(100, overall)), ("shrunk", better)]:
    print(f"{name:>18}: average error {np.abs(est - truth).mean():.3f}, for very small groups {np.abs(est - truth)[n <= 5].mean():.3f}")
--- check
import numpy as np
s = shrink(late, n, overall)
miss = lambda e: np.abs(e - truth).mean()
ok(miss(s) < miss(raw) and miss(s) < miss(np.full(100, overall)), "Partial pooling has the smallest error")
big, small = n == 300, n == 3
ok(np.abs(s - raw)[big].mean() < 0.02, "The estimates of large groups hardly change")
ok(np.abs(s - raw)[small].mean() > 3 * np.abs(s - raw)[big].mean(), "The estimates of very small groups change a lot")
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
    print(f"{name:>18}: average error {np.abs(est - truth).mean():.3f}, for very small groups {np.abs(est - truth)[n <= 5].mean():.3f}")
@lab 3-5-bayes.ipynb | A multilevel model for small groups | 120
In which communities do people really wait longer for the city to answer a request? Many communities have only a few requests. In this notebook you build a multilevel model with PyMC, check that the chains agree and compare the estimates with requests from a later month.
@quiz
? Your prior is Beta(2, 8). You then see 6 late buses out of 10. What's the posterior? !
- Beta(6, 4)
+ Beta(8, 12)
- Beta(12, 32)
- Beta(2, 8)
> You add the 6 late buses to the first number and the 4 punctual ones to the second.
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
> Four pupils provide very little information, so the model relies more on the average of all schools. For a large school, its own data is sufficient.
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
+ With small numbers, the rates vary a lot by chance
- The table is sorted wrongly
- Large hospitals do not report all deaths
> With few patients, one death moves the rate a lot. A multilevel model pulls the small ones towards the average before you rank anything.
@back
Explain shrinkage to someone who likes sports.
> If a player scores twice in the first match, you don't expect 76 goals in the season. You combine what the player has done so far with what similar players usually do. After one match, you rely mostly on the usual number. After thirty matches, you rely mostly on the player's own results. Shrinkage does this for every group at the same time.
`);
