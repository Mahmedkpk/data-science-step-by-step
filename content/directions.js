/* Stage 8. Five directions, three short modules and a project each. Same lesson format as the stages. */
(function () {
  const D = COURSE.dirs, L = (t) => parseCourse.mod(parseCourse.raw(t));

D.fin = { id: 'fin', title: 'Finance and energy markets', match: 'DATA 609, 610', covers: 'Risk, option prices, backtests and electricity prices',
  intro: `In this specialization you apply forecasting to financial markets and to Alberta’s electricity market, where the price can increase from \uE00030 to \uE000999 within an hour. You learn how to measure risk, how options are priced and how to test a trading rule without fooling yourself. The lessons explain methods and do not give investment advice.`,
  mods: [L(String.raw`
fin:1 | Returns and risk
@idea
Prices are difficult to model directly, so analysts work with **returns**, the percentage change from one period to the next. Log returns, $r_t = \ln(P_t/P_{t-1})$, are practical because you can add them up over time.

Three patterns appear in almost every market, and each contradicts a common assumption:

- **Fat tails.** Extreme days are much more frequent than a normal distribution predicts.
- **Volatility clustering.** Days with large changes follow each other. You can therefore predict the risk of the next day to some degree, even if you cannot predict the direction.
- **Correlations increase in a crisis.** Assets that usually move independently fall at the same time.

### Three ways to measure risk
- {{Value at risk::The loss that is not exceeded on, for example, 95% of days.}} (VaR) is the loss that is not exceeded on 95% of days. It says nothing about the other 5%.
- {{Expected shortfall::The average loss on the days that are worse than the value at risk.}} is the average loss on these worst 5% of days, so it contains more information.
- {{Maximum drawdown::The largest decrease from a highest point to a later lowest point.}} is the largest decrease from a peak.

### Diversification
For weights $w$ and a covariance matrix $\Sigma$, the variance of a portfolio is $w^T\Sigma w$. If you combine assets that do not move together, the risk becomes smaller, but the average return does not.

The problem is that $\Sigma$ is only an estimate. A program that searches for the best portfolio often puts too much money into the asset with the largest estimation error. This is why simple, equal weights are hard to beat. To reduce the problem, you can move the estimates towards their average, as in lesson 3.5.
@watch
- 92WaNz9mPeY | Value At Risk (VAR) Models | MIT OpenCourseWare | 81
- ywl3pq6yc54 | Portfolio Theory | MIT OpenCourseWare | 85
@read
- QuantEcon lectures | https://quantecon.org/lectures/
- MIT 18.S096, all lectures | https://www.youtube.com/playlist?list=PLUl4u3cNGP63ctJIEC1UnZ0btsphnnoHR
@code numpy
### Calculate three measures of risk
Calculate the value at risk, the expected shortfall and the maximum drawdown from a list of daily returns.
--- start
import numpy as np
rng = np.random.default_rng(4)
returns = 0.0003 + 0.01 * rng.standard_t(3, 2500) / np.sqrt(3)       # ten years of daily returns with many extreme values

def value_at_risk(r, level=0.95):
    return 0.0               # your code here: a positive number, the loss exceeded on 5% of days

def expected_shortfall(r, level=0.95):
    return 0.0               # your code here: the average loss on the days beyond the VaR

def max_drawdown(r):
    wealth = np.cumprod(1 + r)
    return 0.0               # your code here: the largest fall from an earlier highest point, as a share (np.maximum.accumulate)

print(f"VaR {value_at_risk(returns):.2%}, shortfall {expected_shortfall(returns):.2%}, drawdown {max_drawdown(returns):.1%}")
--- check
import numpy as np
r = np.array([-0.10, -0.05, 0.01, 0.02] + [0.0] * 16)
ok(value_at_risk(returns) > 0 and abs(np.mean(returns < -value_at_risk(returns)) - 0.05) < 0.005, "5% of days are worse than the VaR")
ok(expected_shortfall(returns) > 1.2 * value_at_risk(returns), "The expected shortfall is clearly larger than the VaR")
ok(abs(max_drawdown(np.array([0.1, -0.5, 0.2, -0.1])) - 0.5) < 0.05, "The drawdown is measured from the highest point so far")
--- answer
import numpy as np
rng = np.random.default_rng(4)
returns = 0.0003 + 0.01 * rng.standard_t(3, 2500) / np.sqrt(3)       # ten years of daily returns with many extreme values

def value_at_risk(r, level=0.95):
    return -np.quantile(r, 1 - level)

def expected_shortfall(r, level=0.95):
    return -r[r <= -value_at_risk(r, level)].mean()

def max_drawdown(r):
    wealth = np.cumprod(1 + r)
    peak = np.maximum.accumulate(np.concatenate([[1.0], wealth]))[1:]
    return np.max(1 - wealth / peak)

print(f"VaR {value_at_risk(returns):.2%}, shortfall {expected_shortfall(returns):.2%}, drawdown {max_drawdown(returns):.1%}")
@quiz
? A fund's 95% daily VaR is \$2 million. What does it tell you about the worst day of the year?
- It'll lose at most \$2 million
+ Almost nothing, except that it'll be more than \$2 million
- It'll lose exactly \$2 million
- It happens 5 days a year
> About 12 trading days a year should be worse. How much worse is what expected shortfall is for.
? You model returns with a bell curve. What do you underestimate?
- The average
+ The chance of extreme days
- The number of trading days
- The correlation with interest rates
> Real returns have fat tails. Days that a bell curve expects once in a lifetime turn up every few years.
? Your optimizer puts 80% into one asset. What's the likely reason?
+ Its past returns look best partly by luck, and the optimizer believes every decimal
- It really is the best
- The covariance matrix is too small
- Other assets are illegal
> An optimizer treats estimates as facts and piles into the luckiest one. Limit each weight, or pull the estimates towards the average.
`), L(String.raw`
fin:2 | The value of an option
@idea
A call option gives you the right to buy something at a fixed price, the strike $K$, on a fixed date. You do not have to use it. If the market price is below $K$ on that date, you lose only what you paid for the option.

Black and Scholes found a formula for its fair price. The price does not depend on whether you expect the asset to go up. You can get the same payout by holding a changing amount of the asset itself, so the option must cost the same:

$$C = S\,N(d_1) - Ke^{-rT}N(d_2), \qquad d_{1,2} = \frac{\ln(S/K) + (r \pm \sigma^2/2)T}{\sigma\sqrt T}$$

$S$ is the current price, $T$ the remaining time in years, $r$ the interest rate and $N$ the cumulative normal distribution. The only unknown value is the volatility $\sigma$, which measures how strongly the price changes.

In practice, the formula is often used the other way round. You take the price at which the option is traded and calculate the volatility that fits it. This is called the {{implied volatility::The volatility for which the formula gives the market price of the option.}}. If the formula were completely correct, it would be the same for every strike. In reality it is higher for strikes far from the current price, because the market expects extreme changes more often than the formula does.

If there is no formula for an option, you can use a simulation. You simulate thousands of price paths, calculate the average payout and discount it to today. This is called Monte Carlo pricing. Its error decreases with $\sqrt n$, as in lesson 1.4.
@play option
An option gives you the right to buy a share for \$100 later. The sliders set the volatility, which is how strongly the price of the share changes, and the remaining time. The curve shows how much the option is worth today for each share price.
? The volatility increases, but the current share price stays the same. What happens to the value of the option?
- It decreases, because there is more risk :: A larger loss of the share does not affect you, because you can lose only what you paid for the option.
+ It increases :: Large increases bring you more, and large decreases do not cost you more.
- It stays the same, because the share price is the same :: The current price is the same, but the possible prices in the future are not.
= Set the volatility to 80% or more. :: s1>=0.8
= Set the remaining time to zero and the volatility to a low value. :: s1<=0.1 & s2<=0
> The dashed line shows what the option is worth on its last day. The difference between the two lines is the value of the remaining uncertainty. It becomes smaller when there is less time or less volatility.
@watch
- TnS8kI_KuJc | Black-Scholes Formula, Risk-neutral Valuation | MIT OpenCourseWare | 50
@read
- Black–Scholes and Monte Carlo, QuantEcon | https://python.quantecon.org/
@code
### Option price and implied volatility
Write the Black–Scholes formula for a call option. Then write a function that finds the volatility for a given price.
--- start
import math

def N(x):
    return 0.5 * (1 + math.erf(x / math.sqrt(2)))

def call(S, K, T, r, sigma):
    return 0.0               # your code here: the formula above

def implied(price, S, K, T, r):
    """Finds the sigma that gives this price. The price rises with sigma, so the function halves the range in every step."""
    low, high = 1e-4, 5.0
    for _ in range(80):
        mid = (low + high) / 2
        pass                 # your code here: move low or high
    return (low + high) / 2

p = call(100, 105, 0.5, 0.04, 0.25)
print(f"price {p:.3f}, implied volatility {implied(p, 100, 105, 0.5, 0.04):.3f}")
--- check
ok(abs(call(100, 100, 1, 0.05, 0.2) - 10.4506) < 1e-3, "Matches the textbook value, 10.45")
ok(abs(call(100, 60, 0.0001, 0.05, 0.2) - 40) < 0.01, "Just before the end, the option is worth its pay-off")
ok(call(100, 100, 1, 0.05, 0.4) > call(100, 100, 1, 0.05, 0.2), "A higher volatility leads to a higher price")
ok(abs(implied(call(100, 105, 0.5, 0.04, 0.33), 100, 105, 0.5, 0.04) - 0.33) < 1e-4, "Your second function finds the original volatility")
--- answer
import math

def N(x):
    return 0.5 * (1 + math.erf(x / math.sqrt(2)))

def call(S, K, T, r, sigma):
    d1 = (math.log(S / K) + (r + sigma ** 2 / 2) * T) / (sigma * math.sqrt(T))
    d2 = d1 - sigma * math.sqrt(T)
    return S * N(d1) - K * math.exp(-r * T) * N(d2)

def implied(price, S, K, T, r):
    """Finds the sigma that gives this price. The price rises with sigma, so the function halves the range in every step."""
    low, high = 1e-4, 5.0
    for _ in range(80):
        mid = (low + high) / 2
        if call(S, K, T, r, mid) < price:
            low = mid
        else:
            high = mid
    return (low + high) / 2

p = call(100, 105, 0.5, 0.04, 0.25)
print(f"price {p:.3f}, implied volatility {implied(p, 100, 105, 0.5, 0.04):.3f}")
@quiz
? You're sure a share will rise. Does that make its call option worth more, according to Black–Scholes?
- Yes, much more
+ No, your view on direction isn't in the formula
- Only for short options
- Only if interest rates are low
> The seller can hedge by holding some of the share, so the price depends on how much it moves, not on where you think it's going.
? Why does an option gain value when the price gets jumpier?
- Interest goes up
- The strike falls
+ You keep the upside, and the downside stops at zero
- It doesn't
> The most you can lose is what you paid. Wider swings make the good outcomes better and leave the worst one where it is.
? Implied volatility is 18% near today's price and 30% for a strike far below. What is the market saying?
- The formula has a bug
+ It thinks a large fall is more likely than a bell curve says
- The far option is a bargain
- Volatility will be 24%
> People pay extra for insurance against a crash. The bell curve in the formula calls such falls almost impossible, so the extra shows up as higher volatility.
`), L(String.raw`
fin:3 | Fair backtests and electricity prices
@idea
A backtest shows what would have happened if you had followed a trading rule in the past. Most backtests look better than reality, for one of these reasons:

1. **Information from the future.** If your signal uses today's closing price, you cannot buy at this price any more.
2. **Missing costs.** Fees and the difference between the buying and the selling price reduce the profit. For a rule that trades every day, this can be 10% per year.
3. **Survivorship bias.** If you use today's list of companies, those that went bankrupt are missing.
4. **Many attempts.** If you test 200 rules, the best one looks very good by chance. Record how many rules you have tested.

Keep the last part of the data separate and use it only once, at the end.

### Alberta's electricity price
Electricity is difficult to store, so production and demand have to match at every moment. In Alberta, power plants offer their electricity at a price. The most expensive plant that is still needed sets the price for all, in each hour. The price can be between \$0 and \$999.99 per megawatt-hour. In most hours it is low, and a few very cold evenings without wind are responsible for a large share of the money in a year.

The rules will change. A new market design will begin in mid-2027, with a higher maximum price and other changes. A model that was trained with the old rules will then no longer be reliable.

Because most hours are easy to predict, the average error is not a useful measure here. It is better to ask how well your model finds the hours with very high prices, and how much a warning would be worth, for example to a factory that can stop for two hours. Lesson 4.4 explains how to calculate this.

Some of the factors are known one day in advance: the approximate temperature and wind, the hour, the day of the week and which plants are being repaired. The offers of the other companies are not known.
@watch
- nmehlS-8b3Y | Commodity Models | MIT OpenCourseWare | 81
@read
- AESO data requests, prices and demand by hour | https://www.aeso.ca/market/market-and-system-reporting/data-requests/
- The new market rules, AESO | https://www.aeso.ca/rem
- The probability of backtest overfitting, the paper | https://www.davidhbailey.com/dhbpapers/backtest-prob.pdf
@code numpy
### Correct a backtest
This rule seems to make a large profit, although the prices are random. It holds the asset on days on which the closing price is above the average of 10 days, but it uses the closing price of the same day for the decision. Correct the timing, and then subtract 0.1% each time the position changes.
--- start
import numpy as np
rng = np.random.default_rng(0)
r = rng.normal(0, 0.01, 5000)                    # random prices, so no rule can make a profit
price = 100 * np.cumprod(1 + r)
average = np.convolve(price, np.ones(10) / 10, "full")[:5000]; average[:9] = price[:9]
signal = (price > average).astype(float)         # known only at the end of the day

def cheating():
    return np.mean(signal * r) * 252             # average yearly return

def honest(cost=0.001):
    held = signal                                # your code here: what you hold today must depend on yesterday's signal
    trades = np.zeros(5000)                      # your code here: 1 on days the holding changes
    return np.mean(held * r - cost * trades) * 252

print(f"with the error: {cheating():.0%} per year. Corrected: {honest():.0%} per year")
--- check
ok(cheating() > 0.3, "The version with the error shows a large profit")
ok(abs(honest(0)) < 0.06, "With the correct timing, there is no profit")
ok(honest(0.001) < honest(0) - 0.02, "With trading costs, the rule loses money")
--- answer
import numpy as np
rng = np.random.default_rng(0)
r = rng.normal(0, 0.01, 5000)                    # random prices, so no rule can make a profit
price = 100 * np.cumprod(1 + r)
average = np.convolve(price, np.ones(10) / 10, "full")[:5000]; average[:9] = price[:9]
signal = (price > average).astype(float)         # known only at the end of the day

def cheating():
    return np.mean(signal * r) * 252             # average yearly return

def honest(cost=0.001):
    held = np.concatenate([[0.0], signal[:-1]])  # decided at the end of the previous day
    trades = np.abs(np.diff(held, prepend=0.0))
    return np.mean(held * r - cost * trades) * 252

print(f"with the error: {cheating():.0%} per year. Corrected: {honest():.0%} per year")
@quiz
? You tested 300 rules and the best has a yearly return of 22%. What do you know?
- You've found something
+ Very little until you compare it with the best of 300 rules on random data
- The other 299 were wrong
- It will return 22%
> Try 300 useless rules and the best will still look brilliant. The random ones tell you how brilliant.
? Your model misses the typical hour's power price by \$9, and the ten worst spikes by \$700. Is it good?
- Yes, \$9 is small
+ Not if the money is in the spikes, which it is
- No model can do better
- It depends on the units
> Most hours are dull and easy to predict. The money is made or lost in a handful of extreme ones, so score those separately.
? You test a stock rule on today's 500 largest companies over 20 years. What's wrong?
- 500 is too few
+ Companies that failed aren't on today's list, so the past looks kinder than it was
- 20 years is too long
- Nothing
> It's called survivorship bias. Use the list as it stood on each date, including companies that later went under.
`)],
  project: { t: 'Predict hours with very high prices', body: String.raw`Predict one day in advance in which hours Alberta's electricity price will be above \$300.

1. Get hourly prices and demand from the [AESO's data page](https://www.aeso.ca/market/market-and-system-reporting/data-requests/), and hourly weather for Calgary and Edmonton from [Environment Canada](https://climate.weather.gc.ca/historical_data/search_historic_data_e.html).
2. Write down what is known at noon on the day before, and use only this information.
3. Create two baselines: the same hour on the day before, and the usual share of high prices for each hour and month.
4. Train a model with boosted trees. Test it month by month over two years, moving forward in time.
5. Suppose you warn about the 100 hours per year with the highest risk. Calculate how many of the really expensive hours you find.
6. Calculate the value of the warnings. A factory uses 5 MW and can stop for one hour at a cost of \$800. How much would it save in a year with your warnings, including the false alarms?

**Result:** a chart that shows the number of warnings and the number of high prices found, the saving per year, and a paragraph about the week with the worst predictions.`.replace(/\\\$/g, '\uE000') } };

D.biz = { id: 'biz', title: 'Business analytics', match: 'DATA 611–614', covers: 'Optimization, simulation, decisions, customer value',
  intro: `A prediction tells you what will probably happen. In this specialization you learn how to use it to decide what to do when money, people and time are limited. The topics are optimization, simulation and the value of customers.`,
  mods: [L(String.raw`
biz:1 | Optimization
@idea
Every planning problem has three parts:

- **Decisions**: the numbers you can choose.
- **Goal**: what you want to make as large or as small as possible.
- **Constraints**: limits that you must not exceed.

If the goal and the constraints are weighted sums of the decisions, the problem is a {{linear program::A problem in which the goal and the constraints are weighted sums of the decisions. Computers can solve such problems with millions of decisions.}}. It can be solved exactly:

$$\max_x\; c^Tx \quad \text{subject to} \quad Ax \le b,\; x \ge 0$$

The best solution is always at a corner, where several constraints meet. For this reason, it often looks extreme, with a lot of one thing and nothing of another.

### Shadow prices
After you have solved the problem, you can ask how much one more hour of work would be worth. This is the {{shadow price::How much the goal would improve if a constraint were relaxed by one unit.}} of the constraint. If one more hour is worth \$18 but overtime costs \$25, overtime is not worth it. If you do not use all of a resource, its shadow price is zero. This information is often more useful to managers than the plan itself.

### Whole numbers and yes-or-no decisions
You cannot open 2.4 warehouses. Problems with whole numbers are much harder to solve, but modern programs can handle large ones. With yes-or-no decisions, you can express rules such as "if we open this location, we have to pay its rent" or "no more than three of these".

### Uncertain numbers
The program treats all your numbers as exact. If the demand is only an estimate, test the plan with other values too. A plan that is slightly worse on paper but works in many situations is better than one that only works if every estimate is correct.
@play lp
A workshop makes tables and chairs and has a limited number of working hours and wooden boards. The shaded area shows all plans that are possible, and the large dot is the plan with the highest profit. At the moment, this is about 7 tables and 53 chairs, with a profit of \$30 per chair.
? The profit per chair increases to \$35. How does the best plan change?
+ It does not change :: You earn more, but the best plan stays the same.
- It contains a few more chairs :: The plan cannot change by a small amount, because the best plan is always at a corner of the area.
- It contains only chairs :: This happens only after a much larger increase.
= Increase the profit per chair until the plan contains no tables. :: n1<=0
= Decrease the profit per chair until the plan contains no chairs. :: n2<=0
> The best plan stays at one corner until the profit has changed enough, and then it jumps to the next one. A manager therefore does not need to know the exact profits. It is more important to know how much they may change before the plan changes.
@read
- Hands-On Mathematical Optimization with Python | https://mobook.github.io/MO-book/intro.html
- Linear programming with SciPy | https://docs.scipy.org/doc/scipy/tutorial/optimize.html
@code scipy
### Plan a week and calculate the value of an hour
The city’s teams can repair potholes (2 hours, value 5), trim trees (3 hours, value 8) or remove graffiti (1 hour, value 2). There are 120 hours and at most 40 potholes, 25 trees and 50 graffiti jobs. Find the best plan and calculate how much one more hour is worth.
--- start
from scipy.optimize import linprog
value = [5, 8, 2]
hours = [2, 3, 1]
most = [40, 25, 50]

def best_plan(total_hours):
    """Return (plan, total value). linprog makes things small, so it needs the values with a minus sign."""
    r = linprog(c=[0, 0, 0], A_ub=[hours], b_ub=[total_hours], bounds=[(0, m) for m in most])     # your code here: c
    return r.x, 0.0                       # your code here: the value of the plan

def worth_of_an_hour(total_hours):
    return 0.0                            # your code here: how much the value rises with one more hour

plan, v = best_plan(120)
print("potholes, trees, graffiti:", plan.round(1), "value", round(v, 1), "| one more hour adds", round(worth_of_an_hour(120), 2))
--- check
plan, v = best_plan(120)
ok(abs(v - 312.5) < 1e-6, "The best plan is worth 312.5")
ok(abs(plan[1] - 25) < 1e-6 and plan[2] < 1e-6, "The plan includes all the trees and as many potholes as possible, but no graffiti")
ok(abs(worth_of_an_hour(120) - 2.5) < 1e-6, "One more hour is worth 2.5, which is half a pothole")
ok(abs(worth_of_an_hour(400)) < 1e-6, "With more hours than jobs, another hour is worth nothing")
--- answer
from scipy.optimize import linprog
value = [5, 8, 2]
hours = [2, 3, 1]
most = [40, 25, 50]

def best_plan(total_hours):
    """Return (plan, total value). linprog makes things small, so it needs the values with a minus sign."""
    r = linprog(c=[-v for v in value], A_ub=[hours], b_ub=[total_hours], bounds=[(0, m) for m in most])
    return r.x, -r.fun

def worth_of_an_hour(total_hours):
    return best_plan(total_hours + 1)[1] - best_plan(total_hours)[1]

plan, v = best_plan(120)
print("potholes, trees, graffiti:", plan.round(1), "value", round(v, 1), "| one more hour adds", round(worth_of_an_hour(120), 2))
@quiz
? The shadow price of warehouse space is zero. What does that mean?
- Space is free
+ You aren't using all of it, so more wouldn't help
- The model is wrong
- Space can't be bought
> A shadow price is what one more unit would add. If there's space left over, one more unit adds nothing.
? Your optimal plan drops to 60% of its value when demand is 5% lower. What do you do?
- Introduce the new version anyway
- Round the numbers
+ Look for a plan that's slightly worse on paper and holds up in more scenarios
- Use a bigger computer
> The plan rests on a number nobody knows exactly. Try it against many possible demands and pick one that holds up.
? "Either rent site A or site B, not both." How do you put that in a model?
- It can't be done
+ Two yes/no decisions that add up to at most 1
- Two decisions between 0 and 100
- A penalty in the title
> Each decision is 0 or 1, so a sum of at most 1 allows one site or neither. Numbers between 0 and 100 would allow half a site.
`), L(String.raw`
biz:2 | Simulation and uncertain decisions
@idea
For some systems there is no formula, for example for a clinic where patients arrive irregularly. In this case you can write a small simulation, run it ten thousand times and look at how the results vary.

### Why averages can be misleading
If you plan with the average, you do not get the average result. Suppose the average demand is 100 and you keep 100 items in stock. On about half of the days you will have too few, and on the other days you cannot make up for this. Simulate the whole range of possible demands instead.

### The newsvendor problem
How much bread should a bakery bake? If it bakes too much, each loaf that is left over costs $c_o$. If it bakes too little, each lost sale costs $c_u$. The best amount covers the demand with a probability of

$$\frac{c_u}{c_u + c_o}$$

For example, if a lost sale costs three times as much as a loaf that is thrown away, the bakery should bake enough for 75% of the days. This is the same calculation as the best cut-off in lesson 4.4.

### Queues
When the staff of a service desk become busier, the waiting time increases slowly at first and then very quickly. If people arrive at random, the average number of people waiting is about $\rho^2/(1-\rho)$, where $\rho$ is the share of time in which the staff are busy. This is 3.2 people at 80% and 18 people at 95%. If the staff are always fully busy, there will be long queues.

### The value of information
Before you pay for a survey, ask what you would do with each possible result. If you would do the same in every case, the survey has no value. Otherwise, its value is the average improvement of your result.
@read
- Hands-On Mathematical Optimization, on uncertainty | https://mobook.github.io/MO-book/intro.html
- SimPy, simulating queues and processes in Python | https://simpy.readthedocs.io/en/latest/
@code numpy
### Find the best number of loaves
The average demand is 100 loaves, with a standard deviation of 25. A loaf costs \$2 and is sold for \$8. Bread that is not sold is thrown away. Find the best number with a simulation, and compare it with the formula.
--- start
import numpy as np
rng = np.random.default_rng(0)
demand = np.clip(rng.normal(100, 25, 20000), 0, None)
COST, PRICE = 2, 8

def average_profit(baked):
    return 0.0                        # your code here: average over all the days. You cannot sell more than you baked

def best_amount():
    amounts = np.arange(60, 181)
    return 100                        # your code here: the amount with the highest average profit

covered = 0.5                         # your code here: the formula, c_u / (c_u + c_o). A lost sale costs the profit that you miss
print("bake", best_amount(), "| the formula gives", round(float(np.quantile(demand, covered))), "| average profit", round(float(average_profit(best_amount()))))
--- check
import numpy as np
ok(abs(covered - 0.75) < 1e-9, "According to the formula, the bread should be enough on 75% of the days")
ok(abs(best_amount() - np.quantile(demand, 0.75)) <= 3, "The simulation and the formula give the same result, about 117 loaves")
ok(average_profit(best_amount()) > average_profit(100) + 8, "If you bake only the average, the profit is lower")
--- answer
import numpy as np
rng = np.random.default_rng(0)
demand = np.clip(rng.normal(100, 25, 20000), 0, None)
COST, PRICE = 2, 8

def average_profit(baked):
    return float(np.mean(PRICE * np.minimum(demand, baked) - COST * baked))

def best_amount():
    amounts = np.arange(60, 181)
    return int(amounts[np.argmax([average_profit(a) for a in amounts])])

covered = (PRICE - COST) / ((PRICE - COST) + COST)     # a lost sale costs 6, an unsold loaf costs 2
print("bake", best_amount(), "| the formula gives", round(float(np.quantile(demand, covered))), "| average profit", round(float(average_profit(best_amount()))))
@quiz
? A help desk is busy 95% of the time. Calls go up by 3%. What happens to waiting?
- It rises by about 3%
+ It gets dramatically worse
- Nothing
- It falls, because staff are warmed up
> Waiting depends on the spare time, and that falls from 5% to about 2%. The queue more than doubles.
? A simulation of 100 runs says project A finishes on time in 62 and project B in 57. Which is better?
- A
+ You can't tell yet, so run many more
- B
- Neither will finish
> With 100 runs, each share is uncertain by about 10 points either way. With 10,000 it's about 1.
? A \$20,000 survey will tell you whether customers prefer blue or green. You'll launch in blue either way. What's the survey worth?
- \$20,000
+ Nothing
- It depends on the sample size
- Half
> Information is worth what it changes. If the decision stays the same whatever you learn, it's worth nothing.
`), L(String.raw`
biz:3 | The value of customers
@idea
### Customer lifetime value
Suppose a customer brings a profit of $m$ per month and stays from one month to the next with probability $r$. With a monthly discount rate $d$, this customer is worth

$$\text{value} = \sum_{t=0}^\infty m\left(\frac{r}{1+d}\right)^t = m\,\frac{1+d}{1+d-r}$$

With a profit of \$20 per month and no discount rate, the value is \$200 if 90% of the customers stay each month and \$400 if 95% stay. An increase of five percentage points doubles the value. This is why it is often more profitable to keep customers than to find new ones.

Customers are not all alike. New customers leave more often than those who have been there for a long time. If you use one average rate for all, the value of loyal customers is too low and that of new customers too high.

### Which customers should get an offer?
With the methods from lesson 4.3 you can predict who will leave. But some of these people will leave in any case, and others would stay without an offer. You want to find the people who stay *because of* the offer. This difference is called {{uplift::The difference that an action makes for one person: the probability of buying with it minus the probability without it.}}. To measure it, you need an experiment in which a random half of the customers gets the offer.

| | Buys with the offer | Does not buy with the offer |
| **Buys without the offer** | No offer needed | The offer has a negative effect |
| **Does not buy without the offer** | The offer works, so contact these people | The offer has no effect |

### Simple customer groups
A simple and useful method is to divide customers by three characteristics: when they last bought something, how often they buy and how much they spend. Divide each into three levels. Everyone in the company understands these groups, so begin with them before you use clustering.
@read
- The Effect, a free book, chapter 16 on finding who responds | https://theeffectbook.net/
- Uplift modelling, scikit-uplift user guide | https://www.uplift-modeling.com/en/latest/user_guide/index.html
@code numpy
### Calculate the uplift
A random half of the customers got an offer worth \$10. Calculate the uplift for each group. Then find the groups that are worth contacting if a sale brings a profit of \$40.
--- start
import numpy as np
rng = np.random.default_rng(2)
n = 40000
segment = rng.choice(["new", "regular", "loyal", "lapsed"], n)
offered = rng.random(n) < 0.5
without = {"new": 0.10, "regular": 0.30, "loyal": 0.70, "lapsed": 0.04}
extra = {"new": 0.12, "regular": 0.13, "loyal": 0.01, "lapsed": 0.0}
buys = rng.random(n) < np.array([without[s] + extra[s] * o for s, o in zip(segment, offered)])

def uplift(s):
    return 0.0                    # your code here: share buying with the offer minus share buying without it

def gain_per_person(s, margin=40, offer=10):
    """Returns the additional profit per person if you send the offer. The \$10 is paid only if the person buys."""
    with_offer = buys[(segment == s) & offered].mean(); left_alone = buys[(segment == s) & ~offered].mean()
    return 0.0                    # write your code here

for s in without: print(f"{s:>8}: uplift {uplift(s):.3f}, gain per person \${gain_per_person(s):.2f}")
print("contact:", [s for s in without if gain_per_person(s) > 0])
--- check
ok(abs(uplift("new") - 0.12) < 0.03 and abs(uplift("loyal")) < 0.04, "The offer has an effect on new customers, but not on loyal ones")
ok(gain_per_person("loyal") < -3, "For loyal customers the offer loses money, because most of them buy anyway")
ok({s for s in without if gain_per_person(s) > 0} == {"new", "regular"}, "Contact new and regular customers only")
--- answer
import numpy as np
rng = np.random.default_rng(2)
n = 40000
segment = rng.choice(["new", "regular", "loyal", "lapsed"], n)
offered = rng.random(n) < 0.5
without = {"new": 0.10, "regular": 0.30, "loyal": 0.70, "lapsed": 0.04}
extra = {"new": 0.12, "regular": 0.13, "loyal": 0.01, "lapsed": 0.0}
buys = rng.random(n) < np.array([without[s] + extra[s] * o for s, o in zip(segment, offered)])

def uplift(s):
    here = segment == s
    return buys[here & offered].mean() - buys[here & ~offered].mean()

def gain_per_person(s, margin=40, offer=10):
    """Returns the additional profit per person if you send the offer. The \$10 is paid only if the person buys."""
    with_offer = buys[(segment == s) & offered].mean(); left_alone = buys[(segment == s) & ~offered].mean()
    return with_offer * (margin - offer) - left_alone * margin

for s in without: print(f"{s:>8}: uplift {uplift(s):.3f}, gain per person \${gain_per_person(s):.2f}")
print("contact:", [s for s in without if gain_per_person(s) > 0])
@quiz
? Your churn model finds the 1,000 customers most likely to leave. Should they all get a discount?
- Yes, that's what it's for
+ Not before you know whether a discount changes their minds
- Only the richest
- No, discounts never work
> Some will leave whatever you do, and some would have stayed without it. Only the ones a discount persuades earn it back.
? Monthly retention rises from 80% to 90%, with no discounting. What happens to lifetime value?
- Up by 10%
- Up by 12.5%
+ It doubles
- It depends on the price
> 1 ÷ 0.2 = 5 months against 1 ÷ 0.1 = 10.
? What do you need before you can model uplift?
- A larger churn model
+ A group that was randomly left alone
- Customer ages
- A neural network
> Uplift is the difference between being contacted and not. Without people left alone at random, there's nothing to compare with.
`)],
  project: { t: 'Plan next week’s work for the city', body: `In this project you turn a forecast into a plan.

1. From the 311 data, forecast next week’s requests for five kinds of work (potholes, trees, graffiti, long grass, missed pickups) in each of the city’s eight sectors.
2. Choose reasonable numbers for the hours per job and the value of finishing each kind on time. Write them in a table at the beginning, so that others can check them.
3. Write a linear program that decides which team works in which sector on each day, with constraints for hours, travel and skills.
4. Look at the shadow prices. Decide which kind of team you would hire next and how much it may cost.
5. Replace each forecast with 500 random values from its range, and count how often the plan fails. Change the plan until it works in 90% of the cases.

**Result:** the plan as a table, the value of one more team, and a paragraph that compares the first plan with the more reliable one.` } };

D.hea = { id: 'hea', title: 'Health data', match: 'DATA 621–624', covers: 'Study design, survival analysis, clinical prediction',
  intro: `In this specialization you learn how medical studies are designed, how to analyse the time until an event and what makes a prediction useful in a clinic. Many methods are familiar, but errors can have serious consequences here, so it is important to say how certain a result is. The lessons do not give medical advice.`,
  mods: [L(String.raw`
hea:1 | Study design
@idea
In health research, the way in which data is collected is often more important than the analysis.

| Design | How it works | Main weakness |
| Randomized trial | Chance decides who is treated | Expensive, short, and participants may be different from ordinary patients |
| Cohort study | People are observed over time | The groups may differ in other ways |
| Case–control study | People with and without the disease are compared, looking back | It is hard to find a fair comparison group, and people forget things |
| Cross-sectional study | Everything is measured once | You don't know what happened first |

### Relative and absolute effects
Suppose that 2% of untreated people and 1% of treated people have a heart attack. You can describe this in different ways:

- **Relative risk**: the risk is only half as large.
- **Absolute difference**: the risk decreases by one percentage point.
- {{Number needed to treat::How many people have to be treated so that one of them benefits. It is 1 divided by the absolute difference.}}: 1 ÷ 0.01 = 100 people have to be treated so that one of them benefits.

All three are correct, but the first one sounds much more impressive. Always report the absolute difference too. A case–control study cannot measure risks. It gives an odds ratio, which is close to the relative risk if the disease is rare.

### Common sources of error
- **Immortal time bias.** "People who completed the six-month program lived longer." To complete it, they had to be alive for six months.
- **Healthy user effect.** People who take vitamins often also do more exercise and see their doctor more regularly.
- **Reverse causation.** Weight loss seems to cause cancer, but in fact an undetected cancer causes the weight loss.
- **Lead time bias.** Screening detects a disease two years earlier. The time between diagnosis and death becomes two years longer, even if nobody lives longer.

### Target trial emulation
Before you analyse existing records, describe the experiment you would like to run: who can take part, when the treatment begins, what is compared and when the observation starts. Then follow this plan as closely as the data allows. This prevents most of the errors above.
@watch
- gRkUhg9Wb-I | Causal Inference, Part 1 | MIT OpenCourseWare | 79
@read
- Causal Inference: What If, Hernán and Robins, a free book | https://miguelhernan.org/whatifbook
- MIT 6.S897, all lectures | https://www.youtube.com/playlist?list=PLUl4u3cNGP60B0PQXVQyGNdCyCTDU1Q5j
@code
### Calculate four measures from one table
Calculate the relative risk, the absolute difference, the number needed to treat and the odds ratio for a treatment.
--- start
def effect(treated_ill, treated_total, control_ill, control_total):
    a, b = treated_ill / treated_total, control_ill / control_total
    return {
        "relative risk": 0.0,            # write your code here
        "absolute difference": 0.0,      # your code here: control minus treated
        "needed to treat": 0.0,          # write your code here
        "odds ratio": 0.0,               # write your code here
    }

for name, row in {"common illness": (300, 1000, 400, 1000), "rare illness": (3, 10000, 4, 10000)}.items():
    print(name, {k: round(v, 4) for k, v in effect(*row).items()})
--- check
c, r = effect(300, 1000, 400, 1000), effect(3, 10000, 4, 10000)
ok(abs(c["relative risk"] - 0.75) < 1e-9 and abs(r["relative risk"] - 0.75) < 1e-9, "The relative risk is 0.75 in both studies")
ok(abs(c["needed to treat"] - 10) < 1e-6 and abs(r["needed to treat"] - 10000) < 1e-3, "To avoid one case, you treat 10 people in the first study and 10,000 in the second")
ok(abs(r["odds ratio"] - r["relative risk"]) < 0.001 < abs(c["odds ratio"] - c["relative risk"]), "The odds ratio is close to the relative risk only if the disease is rare")
--- answer
def effect(treated_ill, treated_total, control_ill, control_total):
    a, b = treated_ill / treated_total, control_ill / control_total
    return {
        "relative risk": a / b,
        "absolute difference": b - a,
        "needed to treat": 1 / (b - a),
        "odds ratio": (a / (1 - a)) / (b / (1 - b)),
    }

for name, row in {"common illness": (300, 1000, 400, 1000), "rare illness": (3, 10000, 4, 10000)}.items():
    print(name, {k: round(v, 4) for k, v in effect(*row).items()})
@quiz
? "This pill cuts your risk by 50%." What do you ask?
- Who makes it?
+ From what to what?
- How large is the pill?
- Is it natural?
> From 2 in 10,000 to 1 in 10,000 is also 50%. The absolute change says whether it's worth taking.
? A study finds that people who finished a year of rehab live longer than those who dropped out early. What's the trap?
+ To finish a year, you had to be alive for a year
- The sample is too small
- Rehab is expensive
- Nothing
> It's called immortal time. Compare people who are still alive at one year, and start the clock there for both groups.
? Screening raises five-year survival from 40% to 70%, and the death rate in the population doesn't change. What happened?
- Screening works
- The data is wrong
+ People are diagnosed earlier, so the clock starts sooner
- Treatment got worse
> An earlier diagnosis makes the time after it longer, even if nobody lives a day more. Look at deaths in the whole population instead.
`), L(String.raw`
hea:2 | Survival analysis
@idea
Suppose you observe 200 patients for three years. Some have an event, such as a relapse. Others are still well at the end of the study, or they have moved away. For these patients you only know that they were well for at least a certain time. This is called {{censoring::You know that the event had not happened up to a certain time, but not what happened afterwards.}}.

You should not leave these patients out, because they are often the healthiest ones. You also cannot assume that they stay well forever. Survival analysis provides methods for this situation.

### Kaplan–Meier curve
At each event, you calculate which share of the people **who are still being observed** had no event, and you multiply these shares:

$$\hat S(t) = \prod_{t_i \le t}\left(1 - \frac{d_i}{n_i}\right)$$

$d_i$ is the number of events at time $t_i$, and $n_i$ is the number of people who were still being observed just before. People who leave the study are counted until they leave. The result is a curve in the form of steps. Two curves can be compared with the log-rank test.

### Cox regression
To consider several factors at once, such as age and treatment, you can model the {{hazard::The rate at which the event happens at a certain moment, among the people for whom it has not happened yet.}}:

$$h(t\mid x) = h_0(t)\,e^{\beta x}$$

$e^\beta$ is called the hazard ratio. A value of 0.7 means that at any moment, events are 30% less frequent among treated people. The method assumes that this ratio stays the same over time. If the two survival curves cross, this is not the case.

### The most important assumption
All these methods assume that people who leave the study are similar to those who stay. If the sickest patients stop coming, the results look better than they are.

You can use the same methods for other questions, such as when a customer will leave, when a machine will break down or how long it takes to close a service request.
@play km
A study observes patients for 48 months. Some of them leave the study while they are still well, so you don't know what happens to them later. The curve shows which share of the patients is still well. With the buttons you choose how to handle the patients who left.
? You leave these patients out of the calculation. How does the treatment look then?
- Better than it is :: The patients you left out were all still well, so the result cannot become better.
- The same, only with fewer patients :: This would be true if they had been chosen at random. But all of them were still well.
+ Worse than it is :: All patients you left out were still well when they were last seen.
= Select “Leave them out” and read the result after 24 months. :: p1=1
= Select “Kaplan–Meier” and compare. :: p1=0
> If you leave these patients out, only 19% are still well after 24 months. The true share is 45%. The Kaplan–Meier method counts each patient for as long as they were observed, and its result is 47%.
@watch
- wqI_z1yumzY | Risk Stratification, Part 2 | MIT OpenCourseWare | 80
@read
- lifelines, survival analysis in Python | https://lifelines.readthedocs.io/en/latest/Survival%20Analysis%20intro.html
@code numpy
### Write the Kaplan–Meier method
Write a function that calculates the share of people without an event at each point in time.
--- start
import numpy as np
time = np.array([2, 3, 3, 5, 8, 8, 9, 12, 12, 15])
event = np.array([1, 1, 0, 1, 1, 0, 1, 0, 0, 1])          # 0 means that there was no event until the last observation

def kaplan_meier(time, event):
    """Return a list of (time, share still fine) at each time with an event."""
    share, steps = 1.0, []
    for t in np.unique(time[event == 1]):
        at_risk = len(time)                 # your code here: people who are still observed just before t
        happened = 0                        # your code here: events at exactly t
        share *= 1 - happened / at_risk
        steps.append((int(t), round(float(share), 4)))
    return steps

print(kaplan_meier(time, event))
print("without the incomplete observations:", kaplan_meier(time[event == 1], event[event == 1]))
--- check
import numpy as np
k = dict(kaplan_meier(time, event))
ok(abs(k[2] - 0.9) < 1e-6 and abs(k[3] - 0.8) < 1e-6, "After month 2 the share is 90%, and after month 3 it is 80%")
ok(abs(k[5] - 0.6857) < 1e-3, "In month 5 only seven people are still observed, so one event has a larger effect")
ok(abs(k[9] - 0.4286) < 0.02, "After month 9 the share is about 43%")
d = dict(kaplan_meier(time[event == 1], event[event == 1]))
ok(d[9] < k[9] - 0.15, "Without the incomplete observations, the result is much too low")
--- answer
import numpy as np
time = np.array([2, 3, 3, 5, 8, 8, 9, 12, 12, 15])
event = np.array([1, 1, 0, 1, 1, 0, 1, 0, 0, 1])          # 0 means that there was no event until the last observation

def kaplan_meier(time, event):
    """Return a list of (time, share still fine) at each time with an event."""
    share, steps = 1.0, []
    for t in np.unique(time[event == 1]):
        at_risk = np.sum(time >= t)
        happened = np.sum((time == t) & (event == 1))
        share *= 1 - happened / at_risk
        steps.append((int(t), round(float(share), 4)))
    return steps

print(kaplan_meier(time, event))
print("without the incomplete observations:", kaplan_meier(time[event == 1], event[event == 1]))
@quiz
? A patient is well at 14 months and then moves abroad. How do you record them?
- Delete them
- As an event at 14 months
+ As still well at 14 months, then no longer watched
- As well for ever
> You know they were well for 14 months, and that counts. Deleting them or guessing the rest would bend the curve.
? The hazard ratio for a new drug is 0.7. What does that say?
- People live 30% longer
- 30% fewer people die in the end
+ At any moment, treated people have the event at 70% of the rate of the others
- 70% are cured
> It compares rates over time, not how long people live or how many die in the end. A survival curve for each group shows that.
? The sickest patients stop coming to check-ups. What does it do to your curve?
+ Makes it too hopeful
- Makes it too gloomy
- Nothing, censoring handles it
- Makes it smoother
> The curve assumes that those who left were like those who stayed. If the sickest leave, the ones still watched are healthier.
`), L(String.raw`
hea:3 | Prediction models for clinics
@idea
Thousands of prediction models have been published in medicine, but only a few are used. The reason is usually not their accuracy.

### What makes a model useful in a clinic
1. **It supports a decision.** A predicted risk is only useful if someone does something at a certain level, for example at 20%.
2. **The information is available in time.** A model that needs tomorrow's lab result cannot help today.
3. **Its probabilities are correct.** Doctors and patients rely on statements such as "15%", so calibration is more important than ranking.
4. **It was tested in another hospital.** Other hospitals have different patients, devices and habits. Expect worse results there, and measure how much worse.

### Medical records are not neutral measurements
If a lab test was ordered at 3 am, someone was probably worried about the patient. A model learns such habits, and it no longer works when they change. One well-known model for pneumonia learned that patients with asthma have a *lower* risk of dying. The real reason was that these patients were sent to intensive care immediately. If doctors had relied on the model, they would have treated them less.

### Does the model improve decisions?
{{Net benefit::The number of true positives minus the number of false positives, weighted by the harm they cause at the chosen threshold, per person.}} combines benefit and harm in one number. For a risk threshold $p_t$ it is

$$\text{net benefit} = \frac{TP}{n} - \frac{FP}{n}\cdot\frac{p_t}{1-p_t}$$

Compare the model with two simple strategies: treat everyone, and treat no one. If the model is not better than both, it does not help, even if its AUC is high.

### Reporting guidelines
Use a checklist when you describe your work: TRIPOD+AI for prediction models and STROBE for observational studies. They are also useful for planning, because they contain the questions that reviewers will ask.
@watch
- _shuV1tJbTU | Risk Stratification, Part 1 | MIT OpenCourseWare | 73
- MdUnh4PaGKw | Robustness to Dataset Shift | MIT OpenCourseWare | 75
@read
- TRIPOD+AI checklist | https://www.tripod-statement.org/
- MIMIC-IV, hospital records for research, after a short course | https://physionet.org/content/mimiciv/
@code numpy
### Calculate the net benefit
Compare the net benefit of a model with treating everyone and treating no one.
--- start
import numpy as np
rng = np.random.default_rng(3)
risk = rng.beta(1.2, 8, 20000)                       # the true risk of each patient
ill = rng.random(20000) < risk
model = np.clip(risk + rng.normal(0, 0.05, 20000), 0.001, 0.999)

def net_benefit(ill, treat, threshold):
    return 0.0                                       # your code here: the formula above

print("threshold   model   everyone   (no one: always 0)")
for t in (0.05, 0.10, 0.20, 0.40):
    print(f"{t:>8.0%} {net_benefit(ill, model >= t, t):>8.3f} {net_benefit(ill, np.ones(len(ill), bool), t):>9.3f}")
--- check
import numpy as np
i, t = np.array([True, True, False, False]), np.array([True, False, True, False])
ok(abs(net_benefit(i, t, 0.5)) < 1e-9 and abs(net_benefit(i, t, 0.2) - (0.25 - 0.25 * 0.25)) < 1e-9, "At a threshold of 50%, one correct and one wrong decision cancel out. At 20% they do not")
ok(all(net_benefit(ill, model >= p, p) > max(0, net_benefit(ill, np.ones(len(ill), bool), p)) for p in (0.1, 0.2, 0.3)), "From 10% to 30%, the model is better than treating everyone and better than treating no one")
ok(net_benefit(ill, np.ones(len(ill), bool), 0.4) < 0, "At 40%, treating everyone has a negative net benefit")
--- answer
import numpy as np
rng = np.random.default_rng(3)
risk = rng.beta(1.2, 8, 20000)                       # the true risk of each patient
ill = rng.random(20000) < risk
model = np.clip(risk + rng.normal(0, 0.05, 20000), 0.001, 0.999)

def net_benefit(ill, treat, threshold):
    n = len(ill)
    right, wrong = np.sum(treat & ill), np.sum(treat & ~ill)
    return right / n - wrong / n * threshold / (1 - threshold)

print("threshold   model   everyone   (no one: always 0)")
for t in (0.05, 0.10, 0.20, 0.40):
    print(f"{t:>8.0%} {net_benefit(ill, model >= t, t):>8.3f} {net_benefit(ill, np.ones(len(ill), bool), t):>9.3f}")
@quiz
? A model learned that asthma patients with pneumonia are at low risk. Should they be sent home?
- Yes, the data says so
+ No, they did well because they were treated quickly
- Only the young ones
- Yes, if AUC is above 0.8
> The data shows what happened with care, not what would happen without it. Always ask what was done for the patients in it.
? A model has AUC 0.85 and its "20%" means 8% in your hospital. What's needed first?
- A larger model
+ Recalibration with local data
- A new threshold of 20%
- Nothing, AUC is high
> It puts patients in the right order, but the numbers are too high here. Adjust the probabilities to your own patients and keep the rest of the model.
? A net benefit below "treat everyone" at the threshold your clinic uses means…
- The model is 100% wrong
+ You'd do better without it
- More patients are needed
- The threshold is illegal
> Net benefit weighs the cases found against the false alarms at your threshold. If treating everyone scores higher, the model isn't helping.
`)],
  project: { t: 'Predict which patients return within 30 days', file: 'd-back-to-hospital.ipynb', body: `In this project you predict which patients have to return to the hospital within 30 days. The starter notebook loads the data and prepares a fair test.

1. Use the public [Diabetes 130-US Hospitals](https://archive.ics.uci.edu/dataset/296/diabetes+130-us+hospitals+for+years+1999-2008) data: 100,000 hospital stays, without registration.
2. First describe the decision. Suppose a nurse can call 50 patients per week and needs a list of whom to call.
3. Keep one stay per patient, or split the data by patient. Remove patients who died or went to a hospice, and explain why.
4. Compare a logistic model on ten sensible columns with a boosted model on everything.
5. Report calibration, net benefit at the threshold that gives 50 calls a week, and results by age group, sex and race.
6. Fill in the TRIPOD+AI checklist. If you cannot answer a question, leave it empty. This shows you what is still missing.

**Result:** a two-page report in simple language, the calibration plot, and a list of conditions that must be met before a hospital could try the model.` } };

D.spo = { id: 'spo', title: 'Sport analytics', match: 'Not in the program', covers: 'Event and tracking data, possession value, player ratings',
  intro: `In this specialization you learn how to judge shots, passes, players and teams with data. The examples are from football, because it has the best public data. You can use the same methods for cricket, hockey and basketball.`,
  mods: [L(String.raw`
spo:1 | Event data and expected goals
@idea
There are two kinds of sports data. **Event data** is a list of what happened with the ball, such as passes and shots, each with its position, time and player. **Tracking data** contains the positions of all players 25 times per second. Event data is easier to get and shows what players did. Tracking data also shows which other options they had.

### Comparable rows
A match has about 3,000 events. You can also summarize the data per possession, per match or per season. Many errors in sports analysis come from comparing things that are not comparable, such as the total goals of a player with 3,000 minutes and one with 600. Calculate values per 90 minutes, and move the values of players with little playing time towards the average, as in lesson 3.5.

### Expected goals
How likely was it that a certain shot would become a goal? To answer this, you collect thousands of shots and fit a logistic regression. The columns are the distance, the visible angle of the goal, whether it was a header and what happened before. The result is called {{expected goals::The probability that an average player scores from this shot. The sum over a match shows how many goals the chances were worth.}}, or xG.

Goals are rare and depend a lot on chance. Expected goals are more stable, so they predict a team's future goals better than its past goals do.

### Which shots are in your data?
Better teams get better chances, and defenders shoot only when it is easy. A model that was trained with men's top leagues will not be correct for a youth team. Always say where your shots come from.
@play pitch
You see half of a football pitch. Select any point, and the figure shows the probability that a shot from there becomes a goal, calculated with a simple formula. With the buttons you can choose between a shot with the foot and a header.
# 0 | 100 | 1 | 24 | 6 | {}% | about 24%
? A player shoots from 11 metres, directly in front of the goal, during normal play. What is the probability of a goal?
= Select “Foot” and find a position with a probability of about 10%. :: p1=0 & n1>=9 & n1<=11
= Select “Header” and find a position with a probability of about 10%. :: p1=1 & n1>=9 & n1<=11
> The probability is lower than most people expect, and it decreases quickly when the distance grows or the angle becomes smaller. This is why many teams now shoot less often from a long distance. The numbers here come from a simplified formula. In project 3 you can train a real model.
@read
- Soccermatics, a free course with code | https://soccermatics.readthedocs.io/en/latest/
- StatsBomb open data | https://github.com/statsbomb/open-data
- Cricsheet, ball-by-ball cricket data, free | https://cricsheet.org/
@code numpy
### Distance and angle
The pitch is 105 by 68 metres. The goal is 7.32 metres wide, and its centre is at (105, 34). Calculate the distance and the angle for any shot.
--- start
import numpy as np
GOAL = np.array([105.0, 34.0]); HALF = 7.32 / 2

def distance(x, y):
    return 0.0               # your code here: metres to the middle of the goal

def angle(x, y):
    """Degrees of goal in view: the angle between the lines to the two posts."""
    left, right = np.array([105 - x, 34 - HALF - y]), np.array([105 - x, 34 + HALF - y])
    return 0.0               # your code here: arccos of the dot product over the two lengths, in degrees

for name, spot in {"penalty spot": (94, 34), "edge of the box": (88.5, 34), "tight angle": (100, 45)}.items():
    print(f"{name:>16}: {distance(*spot):5.1f} m, {angle(*spot):5.1f} degrees")
--- check
ok(abs(distance(94, 34) - 11) < 1e-9 and abs(distance(100, 46) - 13) < 1e-9, "The distance from the penalty spot is 11 metres")
ok(abs(angle(94, 34) - 36.8) < 0.1, "The angle from the penalty spot is 36.8 degrees")
ok(angle(104.999, 34) > 179 and angle(105 - 1e-6, 50) < 0.01, "The angle is almost 180 degrees on the goal line and almost 0 next to the goal")
--- answer
import numpy as np
GOAL = np.array([105.0, 34.0]); HALF = 7.32 / 2

def distance(x, y):
    return float(np.hypot(105 - x, 34 - y))

def angle(x, y):
    """Degrees of goal in view: the angle between the lines to the two posts."""
    left, right = np.array([105 - x, 34 - HALF - y]), np.array([105 - x, 34 + HALF - y])
    c = left @ right / (np.linalg.norm(left) * np.linalg.norm(right))
    return float(np.degrees(np.arccos(np.clip(c, -1, 1))))

for name, spot in {"penalty spot": (94, 34), "edge of the box": (88.5, 34), "tight angle": (100, 45)}.items():
    print(f"{name:>16}: {distance(*spot):5.1f} m, {angle(*spot):5.1f} degrees")
@quiz
? A striker scored 9 goals from 4.5 xG over ten matches. What's the best guess for the next ten?
- 9 goals
+ Somewhat above the xG of his chances, and well below 9
- 0, because he has been lucky so far
- 4.5 exactly
> Some of those extra goals were skill and many were luck. After ten matches, lean on the chances and add a little.
? A substitute has 3 goals in 90 minutes this season. Is he the league's best?
- Yes, 3 per 90
+ There's far too little to go on, so pull his rate towards the average
- No, substitutes don't count
- Only if they were headers
> A rate from 90 minutes is mostly chance. Mix in the league average until he's played more.
? What does tracking data show that event data can't?
- Who scored
+ The passes that were open and weren't played
- The final score
- Which foot was used
> Event data records what was done with the ball. Tracking follows all 22 players, so you can see the choices that weren't taken.
`), L(String.raw`
spo:2 | The value of a pass
@idea
Only about 1% of all events are shots. To find out how valuable a pass was, you can compare the probability of a goal before and after it.

### Expected threat
Divide the pitch into zones. For each zone, use past matches to count:

- $s$: how often players shoot from there, and $g$: how often these shots become goals
- $m$: how often they move the ball instead, and $T$: to which zones

The value of a zone is the probability of scoring directly plus the value of the zones to which the ball is moved:

$$V = s\cdot g + m\cdot(T V)$$

$V$ appears on both sides of the equation. You begin with zeros and apply the equation again and again until the values no longer change. After the first round, the values include only direct shots. After the second, they also include a pass followed by a shot. This method is called {{value iteration::Calculating the value of each state by repeatedly adding the value of the states that can be reached from it.}} and is also used in reinforcement learning.

The value of a pass is $V_{\text{end}} - V_{\text{start}}$. If you add up the values of all passes, you see which players bring the ball into dangerous positions, and not only who scores.

### Limitations
The method does not know where the defenders are. It treats all passes between two zones as equal and ignores the risk of losing the ball. More complex models, such as VAEP, include this information. Compare them with this simple one first.
@read
- Expected threat, explained by Karun Singh | https://karun.in/blog/expected-threat.html
- socceraction, possession-value models in Python | https://socceraction.readthedocs.io/en/latest/
@code numpy
### Calculate the value of each zone
The pitch is divided into four zones, from your own goal to the other one. Write one round of the calculation. The code repeats it until the values no longer change.
--- start
import numpy as np
zones = ["own box", "midfield", "final third", "their box"]
shoot = np.array([0.0, 0.01, 0.10, 0.50])
goal = np.array([0.0, 0.02, 0.05, 0.25])
move = np.array([0.85, 0.80, 0.70, 0.30])           # otherwise the ball is lost
T = np.array([[0.5, 0.4, 0.1, 0.0],                 # row: where the ball is. Column: where a move takes it
              [0.1, 0.5, 0.35, 0.05],
              [0.0, 0.3, 0.45, 0.25],
              [0.0, 0.1, 0.4, 0.5]])

def threat(rounds=50):
    V = np.zeros(4)
    for _ in range(rounds):
        V = V                                       # write your code here
    return V

V = threat()
print(dict(zip(zones, V.round(4))))
print("a pass from midfield into the final third is worth", round(float(V[2] - V[1]), 4))
--- check
import numpy as np
V = threat(200)
ok(np.allclose(V, shoot * goal + move * (T @ V)), "The values satisfy the equation")
ok(np.allclose(threat(1), shoot * goal), "After one round, the values include only direct shots")
ok(all(np.diff(V) > 0), "The value increases towards the goal")
--- answer
import numpy as np
zones = ["own box", "midfield", "final third", "their box"]
shoot = np.array([0.0, 0.01, 0.10, 0.50])
goal = np.array([0.0, 0.02, 0.05, 0.25])
move = np.array([0.85, 0.80, 0.70, 0.30])           # otherwise the ball is lost
T = np.array([[0.5, 0.4, 0.1, 0.0],                 # row: where the ball is. Column: where a move takes it
              [0.1, 0.5, 0.35, 0.05],
              [0.0, 0.3, 0.45, 0.25],
              [0.0, 0.1, 0.4, 0.5]])

def threat(rounds=50):
    V = np.zeros(4)
    for _ in range(rounds):
        V = shoot * goal + move * (T @ V)
    return V

V = threat()
print(dict(zip(zones, V.round(4))))
print("a pass from midfield into the final third is worth", round(float(V[2] - V[1]), 4))
@quiz
? A backward pass has negative expected threat. Was it a bad pass?
- Always
+ Not necessarily, since the model can't see that a defender was closing in
- No, the model is wrong
- Only in the first half
> The value of a zone ignores pressure. Going back can be the only way to keep the ball, and keeping it has value too.
? After one round of updates, what does the value of a zone know about?
- Everything
+ Shots from that zone only
- Passes only
- The defence
> Each round looks one move further. After the second, a zone also knows about shots one pass away.
? A player leads the league in total threat added. What do you check first?
- His age
+ How many minutes he played and how often his team has the ball
- His nationality
- Whether he's left-footed
> Totals grow with minutes and with the ball. Compare per 90 minutes and per possession before you praise anyone.
`), L(String.raw`
spo:3 | Rating players and teams
@idea
### Elo ratings
In an Elo system, each team has a number. The probability that team A beats team B depends on the difference:

$$P(A) = \frac{1}{1 + 10^{(R_B - R_A)/400}}$$

After the match, both numbers are changed: $R_A \leftarrow R_A + K(\text{result} - P(A))$. If a strong team beats a weak one, its rating hardly changes. If it loses, the rating goes down a lot. The value $K$ determines how strongly each result counts. The system is used for chess, tennis and football, and also for comparing chatbots.

### Ratings for players
It is harder to rate single players, because they play together. There are two methods:

- **Plus-minus** measures how the score changes while a player is on the pitch. The simple version rewards players with good teammates. A better version uses ridge regression with all players on the pitch, which separates their effects as well as the data allows.
- **Adding up actions**, such as expected goals and threat. This is easier to explain, but it ignores everything that is not recorded.

### Testing a rating
A good rating should predict future results. Test it on later matches with the log loss, and compare it with betting odds if you can. These are very hard to beat, so they are a good reference.

### Presenting the results
A coach does not need a table with 40 numbers. Three short video clips that show what a number means are more useful.
@read
- Soccermatics, lessons on player ratings | https://soccermatics.readthedocs.io/en/latest/
- Ball Radar and tracking work, Friends of Tracking lectures | https://www.youtube.com/@friendsoftracking755
@code numpy
### Write an Elo rating
Twelve simulated teams play 3,000 matches. Write the two formulas and check whether the ratings show the right order of the teams.
--- start
import numpy as np
rng = np.random.default_rng(1)
strength = np.linspace(-250, 250, 12)
games = [tuple(rng.choice(12, 2, replace=False)) for _ in range(3000)]
wins = [rng.random() < 1 / (1 + 10 ** ((strength[b] - strength[a]) / 400)) for a, b in games]

def chance(ra, rb):
    return 0.5                          # write your code here

def rate(games, wins, K=20):
    R, loss = np.zeros(12), []
    for (a, b), won in zip(games, wins):
        p = chance(R[a], R[b])
        loss.append(-np.log(p if won else 1 - p))
        change = 0.0                    # your code here: K times the difference between the result and the expected result
        R[a] += change; R[b] -= change
    return R, np.mean(loss[-1500:])

for K in (2, 10, 20, 80):
    R, l = rate(games, wins, K)
    print(f"K {K:>2}: loss on the last 1,500 games {l:.4f} (guessing gives 0.6931)")
--- check
import numpy as np
ok(abs(chance(1700, 1500) - 0.7597) < 1e-3, "With 200 points more, the chance of winning is 76%")
R, l = rate(games, wins, 10)
ok(abs(R.sum()) < 1e-6, "One team gains as many points as the other one loses")
ok(np.corrcoef(R, strength)[0, 1] > 0.95, "The ratings show the real order of the teams")
ok(l < 0.66 and rate(games, wins, 80)[1] > l, "The ratings are better than guessing, and a very large K makes them worse")
--- answer
import numpy as np
rng = np.random.default_rng(1)
strength = np.linspace(-250, 250, 12)
games = [tuple(rng.choice(12, 2, replace=False)) for _ in range(3000)]
wins = [rng.random() < 1 / (1 + 10 ** ((strength[b] - strength[a]) / 400)) for a, b in games]

def chance(ra, rb):
    return 1 / (1 + 10 ** ((rb - ra) / 400))

def rate(games, wins, K=20):
    R, loss = np.zeros(12), []
    for (a, b), won in zip(games, wins):
        p = chance(R[a], R[b])
        loss.append(-np.log(p if won else 1 - p))
        change = K * (won - p)
        R[a] += change; R[b] -= change
    return R, np.mean(loss[-1500:])

for K in (2, 10, 20, 80):
    R, l = rate(games, wins, K)
    print(f"K {K:>2}: loss on the last 1,500 games {l:.4f} (guessing gives 0.6931)")
@quiz
? A strong team beats a very weak one. How much does its Elo rating rise?
+ Hardly at all, it was expected
- By K
- By 400
- It falls
> Elo moves by the surprise, the result minus what was expected. A near-certain win brings almost no points.
? A defender has a great raw plus-minus. What's the first doubt?
- Defenders don't score
+ He plays with great teammates
- Plus-minus is only for hockey
- He's too old
> Raw plus-minus gives everyone on the pitch the same credit. An adjusted version separates him from the people he plays with.
? How do you decide between two rating systems?
- The one the coach likes
- The one with more inputs
+ The one that predicts matches it hasn't seen better
- The one that agrees with the league table
> A good rating predicts future results. Let both predict next month's matches and compare the errors.
`)],
  project: { t: 'Write a scouting report based on data', body: `Find one interesting player and convince a coach to watch him. If you would like to begin with something smaller, the project [How likely is a goal?](#p3-football) contains one season of shots.

1. Take one competition from [StatsBomb’s open data](https://github.com/statsbomb/open-data). For cricket, choose one league from [Cricsheet](https://cricsheet.org/). Instead of threat, use the runs saved and the wickets compared with an average bowler in the same over.
2. Calculate the expected threat of each zone with 80% of the matches.
3. Rate every player per 90 minutes, and move the ratings of players with little playing time towards the average of their position.
4. Check whether the ratings from the first half of the season predict the second half. If they do not, find out why before you continue.
5. Choose one player who is better than most people think, and three moments that show why.

**Result:** one page for a coach without technical terms. It says who the player is, what he does well, describes three moments with their time in the match, and says what the data cannot show.` } };

D.aie = { id: 'aie', title: 'AI engineering', match: 'Not in the program', covers: 'Fine-tuning, testing at scale, serving, cost',
  intro: `In this specialization you learn how to turn a demo with a language model into a reliable application: how to adapt a model, how to test it with many questions and how to control its cost. It builds on lessons 6.3, 6.4 and 6.5.`,
  mods: [L(String.raw`
aie:1 | Fine-tuning a small model
@idea
Before you fine-tune a model, try a better prompt, examples in the prompt and retrieval, in this order. Fine-tuning is useful when you need the same behaviour thousands of times, when a small model should do the work of a large one, or when the output must always have the same format.

### Training data
500 very good examples are better than 50,000 of mixed quality. Each example consists of an input and the exact output you want. Write the first 50 yourself. If you and a colleague don't agree on the right output, the model cannot learn it either. Keep 100 examples separate for testing.

You can use a large model to write more examples and then check them. Read its licence first, because some licences do not allow this.

### LoRA
A layer has a weight matrix $W$ of size $d \times d$. LoRA does not change it. Instead, it learns a small correction that consists of two narrow matrices:

$$W' = W + \frac{\alpha}{r}BA, \qquad B: d \times r,\; A: r \times d$$

For $d = 4096$ and $r = 16$, you train 131,000 numbers instead of 16.8 million, which is less than 1%. $B$ is zero at the beginning, so the training starts from the original model. {{QLoRA::LoRA with a model whose original weights are stored with 4 bits each, so that it needs much less memory.}} also stores the original weights with only 4 bits each. This makes it possible to train a model with 7 billion weights on an ordinary graphics card.

### Learning from preferences
Sometimes it is hard to write a perfect answer but easy to say which of two answers is better. Direct preference optimization (DPO) uses such pairs for training. Do ordinary fine-tuning first.

### Possible problems
The model may lose abilities it had before, so test some other tasks too. It also learns the errors in your data. When a better base model is published, you will want to repeat the training, so keep your data and your code.
@watch
- Dfu7vC9jo4w | Alignment - SFT/RLHF | Stanford Online | 75 | link
@read
- LoRA, the paper | https://arxiv.org/abs/2106.09685
- PEFT, fine-tuning library by Hugging Face | https://huggingface.co/docs/peft/index
@code numpy
### Write LoRA
Add the small correction with two narrow matrices to a fixed weight matrix.
--- start
import numpy as np
rng = np.random.default_rng(0)

def lora_size(d, r):
    """Returns the number of trained values and their share of the full matrix."""
    return 0, 0.0                            # write your code here

def forward(x, W, A, B, alpha=16):
    r = A.shape[0]
    return x @ W.T                           # your code here: add the correction without calculating the large matrix B @ A

d, r = 64, 4
W, A, B = rng.normal(size=(d, d)), rng.normal(size=(r, d)), np.zeros((d, r))
x = rng.normal(size=(3, d))
print("d 4096, r 16:", lora_size(4096, 16))
print("unchanged at the start:", np.allclose(forward(x, W, A, B), x @ W.T))
--- check
import numpy as np
n, s = lora_size(4096, 16)
ok(n == 131072 and abs(s - 131072 / 4096 ** 2) < 1e-12, "131,072 values, which is 0.8% of the matrix")
B2 = np.random.default_rng(1).normal(size=(d, r))
ok(np.allclose(forward(x, W, A, B2, 16), x @ (W + 16 / r * B2 @ A).T), "The result is the same as with a changed matrix")
ok(np.allclose(forward(x, W, A, np.zeros((d, r))), x @ W.T), "If B is zero, the output does not change")
--- answer
import numpy as np
rng = np.random.default_rng(0)

def lora_size(d, r):
    """Returns the number of trained values and their share of the full matrix."""
    n = 2 * d * r
    return n, n / d ** 2

def forward(x, W, A, B, alpha=16):
    r = A.shape[0]
    return x @ W.T + alpha / r * (x @ A.T) @ B.T

d, r = 64, 4
W, A, B = rng.normal(size=(d, d)), rng.normal(size=(r, d)), np.zeros((d, r))
x = rng.normal(size=(3, d))
print("d 4096, r 16:", lora_size(4096, 16))
print("unchanged at the start:", np.allclose(forward(x, W, A, B), x @ W.T))
@quiz
? A chatbot doesn't know your new product. Do you fine-tune?
- Yes, on the brochure
+ No, give it the facts through retrieval
- Yes, with DPO
- Only for popular products
> Fine-tuning teaches style and format better than facts, and it's out of date when the product changes. Retrieval reads the current page.
? Why does LoRA start with one of its two matrices at zero?
- To save memory
+ So training starts from exactly the original model
- Because of rounding
- So it can be skipped
> Zero times anything is zero, so at the start the added part does nothing. Training then moves away from a model that already works.
? You have 40,000 mixed-quality examples or 600 checked ones. Which first?
- The 40,000
+ The 600
- Both, shuffled
- Neither, use a bigger model
> The model copies what it's shown, mistakes included. A small clean set gives you a baseline you can trust, and you can add more later.
`), L(String.raw`
aie:2 | Testing language applications
@idea
Applications with language models can fail in unexpected situations, and every change can cause new errors. You therefore need tests that you can repeat after each change.

### Three kinds of tests
1. **Automatic checks**, after every change: is the JSON valid, does the quoted text exist, is the answer fast enough? They are free and take only seconds.
2. **A language model as judge**, for example every night: is the answer correct, complete and supported by its sources? Give it a short scale, the right answer and an example for each score. Ask it to give its reason first and the score afterwards.
3. **People**, every week: read 50 real conversations. This shows you problems that the other two do not find.

### Can you trust the judge?
Grade 100 answers yourself and compare. The simple percentage of agreement is misleading: if two people both say "good" in 90% of cases, they agree in 82% of cases by chance alone. {{Cohen's kappa::The agreement beyond what would be expected by chance. 0 is chance and 1 is perfect. A value above 0.6 is usually sufficient.}} takes this into account. Judge models also prefer long answers, the first answer they read and texts by similar models. Change the order at random and check for this.

### Comparing two versions
Test both versions with the same questions and compare them question by question. Then you need far fewer questions. Resample the questions to see how certain the difference is. With 50 questions, a difference of 4 percentage points means nothing.

Ask each question several times. If the answer is right in only 7 of 10 attempts, the application is not reliable for this question.

### Where to get test questions
Use real questions from your users, without private data. Add a new question for every error you correct. Public benchmarks help you choose a model, but they do not show whether your application works.
@watch
- x-R5l2HsXqM | Evaluation | Stanford Online | 81 | link
@read
- Your AI product needs evals | https://hamel.dev/blog/posts/evals/
- Judging LLM-as-a-Judge, the paper | https://arxiv.org/abs/2306.05685
@code numpy
### Check the judge and compare two versions
Calculate Cohen's kappa for a judge model. Then compare two versions of an application question by question.
--- start
import numpy as np
rng = np.random.default_rng(0)
you = rng.random(200) < 0.9
judge = np.where(rng.random(200) < 0.75, you, rng.random(200) < 0.9)

def kappa(a, b):
    agree = np.mean(a == b)
    by_chance = 0.0                # your code here: the chance that both say yes plus the chance that both say no
    return (agree - by_chance) / (1 - by_chance)

hard = rng.random(300)                                       # some questions are hard for everyone
A = rng.random(300) > hard * 0.9
B = np.where(rng.random(300) < 0.7, A, rng.random(300) > hard * 0.6)

def range_of_gap(a, b, times=4000):
    """Returns the 95% range of the accuracy of b minus the accuracy of a. It draws random samples of questions and keeps the pairs together."""
    gaps = [0.0]                   # write your code here
    return np.quantile(gaps, 0.025), np.quantile(gaps, 0.975)

print(f"agreement {np.mean(you == judge):.0%}, kappa {kappa(you, judge):.2f}")
print(f"A {A.mean():.1%}, B {B.mean():.1%}, range of the difference {range_of_gap(A, B)[0]:+.1%} to {range_of_gap(A, B)[1]:+.1%}")
--- check
import numpy as np
r = np.random.default_rng(9)
ok(abs(kappa(np.array([1, 1, 0, 0]) == 1, np.array([1, 1, 0, 0]) == 1) - 1) < 1e-9, "Complete agreement gives 1")
ok(abs(kappa(r.random(20000) < 0.9, r.random(20000) < 0.9)) < 0.03, "Two raters who answer at random get about 0, although they agree in 82% of the cases")
lo, hi = range_of_gap(A, B)
ok(lo < B.mean() - A.mean() < hi and 0.03 < hi - lo < 0.2, "The range contains the difference")
two = np.sqrt(A.var() / 300 + B.var() / 300) * 3.92
ok(hi - lo < 0.92 * two, "With pairs, the range is narrower than with two separate samples")
--- answer
import numpy as np
rng = np.random.default_rng(0)
you = rng.random(200) < 0.9
judge = np.where(rng.random(200) < 0.75, you, rng.random(200) < 0.9)

def kappa(a, b):
    agree = np.mean(a == b)
    by_chance = np.mean(a) * np.mean(b) + (1 - np.mean(a)) * (1 - np.mean(b))
    return (agree - by_chance) / (1 - by_chance)

hard = rng.random(300)                                       # some questions are hard for everyone
A = rng.random(300) > hard * 0.9
B = np.where(rng.random(300) < 0.7, A, rng.random(300) > hard * 0.6)

def range_of_gap(a, b, times=4000):
    """Returns the 95% range of the accuracy of b minus the accuracy of a. It draws random samples of questions and keeps the pairs together."""
    pick = np.random.default_rng(1).integers(0, len(a), (times, len(a)))
    gaps = b[pick].mean(axis=1) - a[pick].mean(axis=1)
    return np.quantile(gaps, 0.025), np.quantile(gaps, 0.975)

print(f"agreement {np.mean(you == judge):.0%}, kappa {kappa(you, judge):.2f}")
print(f"A {A.mean():.1%}, B {B.mean():.1%}, range of the difference {range_of_gap(A, B)[0]:+.1%} to {range_of_gap(A, B)[1]:+.1%}")
@quiz
? Your judge model agrees with you 88% of the time, and 90% of answers are good. Is that impressive?
- Yes
+ Not very, since always saying "good" would agree 90% of the time
- Only if it's fast
- No judge can do better
> Look at how often it catches the bad answers, or use Cohen's kappa, which takes out the agreement you'd get by luck.
? B scores 74% and A 70%, on the same 50 questions. Ship B?
- Yes
+ Not on this evidence, since 4 points is two questions
- No, A is older
- Average them
> Two questions can flip by chance. Compare the two versions question by question, on a few hundred, before you decide.
? Which test set best tells you whether your support bot works?
- A public leaderboard
- 200 questions you made up
+ 200 real questions from users, with checked answers
- The questions from the vendor's demo
> Users ask things you'd never make up, with typos and missing details. A leaderboard tests other people's tasks.
`), L(String.raw`
aie:3 | Speed, memory and cost
@idea
### Speed
A model first reads the whole prompt and then writes one token at a time. There are two measures: the **time to the first token**, which depends on the length of the prompt, and the number of **tokens per second** after that. For users, the first one is usually more important. Show the answer while it is being written, so that they see that something is happening.

### Memory
The weights need (number of weights) × (bytes per weight). With 7 billion weights and 16 bits each, this is 14 GB. In addition, there is the {{KV cache::The keys and values of all previous tokens. They are stored so that they do not have to be calculated again for each new token.}} for every user:

$$2 \times \text{layers} \times \text{heads}_{kv} \times \text{head size} \times \text{tokens} \times \text{bytes}$$

With long conversations and many users, it becomes very large. The memory, and not the computing speed, usually limits how many people one graphics card can serve.

### Four ways to save memory and money
- **Quantization**: store the weights with 8 or 4 bits instead of 16. This needs much less memory, and the quality is often almost the same. Test it with your own questions.
- **Continuous batching**: process the requests of many users at the same time. Programs such as vLLM do this automatically, and one card can handle ten times as many requests or more.
- **Prompt caching**: a fixed beginning of the prompt is processed once and used again. Put the parts that never change first.
- **A smaller model** for easy requests, and a simple rule that decides which model is used.

### Use an API or run the model yourself?
With an API, you pay only for what you use. Your own graphics card costs the same at night as during the day. Running a model yourself is worth it if it is busy most of the time, if the data must not leave your company or if you have fine-tuned a small model. Calculate the cost per 1,000 requests, including your own working time.

### Handling errors
Set a time limit for each request. If it fails, try once more and then use another model or show a clear message. Set a daily limit for the cost, per user and in total. Record the number of tokens, because a small programming error can quickly become expensive.
@play quant
A language model with 7 billion weights needs 14 GB if each weight is stored with 16 bits. If you round the weights, you need fewer bits. The figure shows how some weights are rounded, how large the model becomes and how large the average rounding error is.
# 0.5 | 14 | 0.5 | 3.5 | 1 | {} GB | 3.5 GB
? How large is the model if each weight is stored with 4 bits?
= Move the slider to 16 bits. :: s1>=16
= Move the slider to 2 bits and look at the rounding error. :: s1<=2
> With half as many bits, the model needs half as much memory, but the weights become less accurate. From 4 to 2 bits, the error becomes about six times larger. With about 4 bits, many models still give good answers and fit on a laptop.
@watch
- fcgPYo3OtV0 | Inference | Stanford Online | 83 | link
@read
- vLLM, a fast open server for language models | https://docs.vllm.ai/en/latest/
- Making deep learning go brrrr from first principles | https://horace.io/brrr_intro.html
@code
### Calculate how many users fit on one graphics card
The model has 8 billion weights, 32 layers and 8 key-value heads of size 128. The graphics card has 24 GB of memory.
--- start
GB = 1e9

def weights_gb(billions, bits):
    return 0.0                    # write your code here

def cache_gb(tokens, layers=32, heads=8, head_size=128, bytes_each=2):
    return 0.0                    # your code here: the formula above, in GB

def users(card_gb, billions, bits, tokens, spare=1.5):
    """Returns how many conversations of this length fit into the memory. A part of the memory stays free."""
    return 0                      # write your code here

for bits in (16, 8, 4):
    print(f"{bits:>2} bits: weights {weights_gb(8, bits):4.1f} GB, users with 8,000 tokens each: {users(24, 8, bits, 8000)}")
--- check
ok(abs(weights_gb(8, 16) - 16) < 1e-9 and abs(weights_gb(8, 4) - 4) < 1e-9, "16 GB at 16 bits, 4 GB at 4 bits")
ok(abs(cache_gb(8000) - 1.048576) < 1e-6, "One 8,000-token conversation needs about 1 GB")
ok(users(24, 8, 16, 8000) == 6 and users(24, 8, 4, 8000) == 17, "6 users at 16 bits, 17 at 4 bits")
ok(users(8, 8, 16, 8000) == 0, "0 users if there is not enough memory for the weights")
--- answer
GB = 1e9

def weights_gb(billions, bits):
    return billions * bits / 8

def cache_gb(tokens, layers=32, heads=8, head_size=128, bytes_each=2):
    return 2 * layers * heads * head_size * tokens * bytes_each / GB

def users(card_gb, billions, bits, tokens, spare=1.5):
    """Returns how many conversations of this length fit into the memory. A part of the memory stays free."""
    free = card_gb - weights_gb(billions, bits) - spare
    return max(0, int(free / cache_gb(tokens)))

for bits in (16, 8, 4):
    print(f"{bits:>2} bits: weights {weights_gb(8, bits):4.1f} GB, users with 8,000 tokens each: {users(24, 8, bits, 8000)}")
@quiz
? Your app feels slow, though it writes 80 tokens a second. What do you look at?
- A faster writing speed
+ The time to the first token, and whether you stream
- The size of the text
- The temperature
> People feel the wait before anything appears. 80 tokens a second is already faster than anyone reads.
? Your prompt starts with the user's question, followed by 6,000 tokens of fixed instructions. What's wasteful?
- Nothing
+ The fixed part can't be cached, because what comes before it changes every time
- The question should be longer
- Instructions slow the model's thinking
> A cache only works on a beginning that's the same every time. Put the instructions first and the question last.
? You get 200 requests a day. Should you rent a graphics card by the month?
- Yes, it's cheaper per token
+ Almost certainly not, since it would sit idle all day
- Yes, for speed
- Only a small one
> A rented card costs the same for 200 requests as for 200,000. Pay per call until you can keep one busy.
`)],
  project: { t: 'Train a small model for one task', body: `Choose one clearly defined task and train a small model until it is as good as a large one. Use the free GPU in Colab.

1. The task is to turn a description of a city problem into JSON with four fields: type of service, place, urgency and a short summary.
2. Write 60 examples yourself with the real names of Calgary’s 311 services. Let a large model write 500 more, and check each one that you keep.
3. Keep 100 examples separate for testing. Write automatic checks (valid JSON, allowed values) and a rule for scoring the rest.
4. Compare three versions: a small open model with a prompt, the same model fine-tuned with LoRA, and a large model through an API or a chat window.
5. Quantize your fine-tuned model to 4 bits and test it again. Measure the tokens per second for both.
6. Calculate the cost of 1,000 requests for each version.

**Result:** a table with the quality, speed and cost of each version, your recommendation, and ten examples that your model still gets wrong.` } };
})();
