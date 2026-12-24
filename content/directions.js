/* Stage 8. Five directions, three short modules and a project each. Same lesson format as the stages. */
(function () {
  const D = COURSE.dirs, L = (t) => parseCourse.mod(parseCourse.raw(t));

D.fin = { id: 'fin', title: 'Finance and energy markets', match: 'DATA 609, 610', covers: 'Risk, option pricing, backtests that don’t cheat, power prices',
  intro: `Markets are where forecasting gets marked every day. The methods aren’t harder than what you’ve done. The discipline is: most published trading results disappear once you stop peeking at the future and start paying costs. Calgary adds its own twist, a power market where the price can go from \uE00030 to \uE000999 in an hour. This is about method, not advice on what to buy.`,
  mods: [L(String.raw`
fin:1 | Returns and risk
@idea
Prices wander, so nobody models them directly. Work with **returns**, the percentage change from one period to the next. Log returns, $r_t = \ln(P_t/P_{t-1})$, add up over time, which is handy.

Three facts hold in nearly every market, and each breaks a textbook assumption:

- **Fat tails.** Days that a bell curve calls once-in-a-century come every few years.
- **Volatility clusters.** Wild days follow wild days, so tomorrow's risk is partly predictable even when tomorrow's direction isn't.
- **Correlations rise in a crash.** Things that seemed unrelated fall together, right when you were counting on them not to.

### Three ways to say how bad it could get
- {{Value at risk::The loss you won't exceed on, say, 95% of days.}} (VaR): the loss you stay under on 95% of days. It says nothing about the other 5%.
- {{Expected shortfall::The average loss on the days worse than the value at risk.}}: the average loss on those worst 5% of days. More honest.
- {{Maximum drawdown::The largest fall from a peak to a later low.}}: the biggest drop from a peak. It's the one people feel.

### Spreading it out
For weights $w$ and a covariance matrix $\Sigma$, a portfolio's variance is $w^T\Sigma w$. Mixing things that don't move together lowers risk without lowering average return. But $\Sigma$ is estimated from noisy data, and an optimizer will happily pile everything into the biggest estimation error. That's why "a bit of everything" is so hard to beat, and why people shrink $\Sigma$ the way you shrank small groups in 3.5.
@watch
- 92WaNz9mPeY | Value At Risk (VAR) Models | MIT OpenCourseWare | 81
- ywl3pq6yc54 | Portfolio Theory | MIT OpenCourseWare | 85
@read
- QuantEcon lectures | https://quantecon.org/lectures/
- MIT 18.S096, all lectures | https://www.youtube.com/playlist?list=PLUl4u3cNGP63ctJIEC1UnZ0btsphnnoHR
@code numpy
### Three measures of pain
--- start
import numpy as np
rng = np.random.default_rng(4)
returns = 0.0003 + 0.01 * rng.standard_t(3, 2500) / np.sqrt(3)       # ten years of days, with fat tails

def value_at_risk(r, level=0.95):
    return 0.0               # your turn: a positive number, the loss exceeded on 5% of days

def expected_shortfall(r, level=0.95):
    return 0.0               # your turn: the average loss on the days beyond the VaR

def max_drawdown(r):
    wealth = np.cumprod(1 + r)
    return 0.0               # your turn: the largest fall from a running peak, as a share (np.maximum.accumulate)

print(f"VaR {value_at_risk(returns):.2%}, shortfall {expected_shortfall(returns):.2%}, drawdown {max_drawdown(returns):.1%}")
--- check
import numpy as np
r = np.array([-0.10, -0.05, 0.01, 0.02] + [0.0] * 16)
ok(value_at_risk(returns) > 0 and abs(np.mean(returns < -value_at_risk(returns)) - 0.05) < 0.005, "5% of days are worse than the VaR")
ok(expected_shortfall(returns) > 1.2 * value_at_risk(returns), "The average bad day is much worse than the VaR")
ok(abs(max_drawdown(np.array([0.1, -0.5, 0.2, -0.1])) - 0.5) < 0.05, "The drawdown is measured from the highest point so far")
--- answer
import numpy as np
rng = np.random.default_rng(4)
returns = 0.0003 + 0.01 * rng.standard_t(3, 2500) / np.sqrt(3)       # ten years of days, with fat tails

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
fin:2 | What an option is worth
@idea
A call option is the right, not the duty, to buy something at a fixed price (the strike, $K$) on a fixed date. If the price ends below $K$, you let it go and lose only what you paid.

The surprise in Black and Scholes' work is that its fair price doesn't depend on whether you think the asset will rise. You can copy the option's pay-off by holding a changing amount of the asset, so its price must equal the cost of the copy:

$$C = S\,N(d_1) - Ke^{-rT}N(d_2), \qquad d_{1,2} = \frac{\ln(S/K) + (r \pm \sigma^2/2)T}{\sigma\sqrt T}$$

$S$ is today's price, $T$ the time left in years, $r$ the interest rate, and $N$ the bell curve's cumulative chance. Everything is known except the volatility $\sigma$. So traders turn it round: from the price people pay, work out the volatility they must be expecting. That's {{implied volatility::The volatility that makes the formula's price equal the market's price.}}.

If the formula were right, implied volatility would be the same for every strike. It isn't. It's higher far from today's price, because markets know about fat tails and the formula doesn't.

When there's no formula, simulate: draw thousands of price paths, average the pay-off, discount it. That's Monte Carlo pricing, and its error shrinks with $\sqrt n$, like everything in module 1.4.
@play option
An option is the right to buy a share for \$100 later. If the price is higher then, you gain. If it's lower, you let it go.
? The share price starts to jump about more. What happens to the value of the option?
- It falls, because there's more risk :: More risk of a fall doesn't hurt you. Your loss stops at zero.
+ It rises :: Bigger jumps up earn more, and bigger jumps down cost nothing extra.
- Nothing, the price today is the same :: Today's price is the same, but what may happen until then isn't.
= Make the price very jumpy: 80% or more :: s1>=0.8
= Take away all the time, and nearly all the jumps :: s1<=0.1 & s2<=0
> The dashed line is what the option is worth on the last day. The gap between the lines is the price of not knowing yet. Less time and fewer jumps make it close.
@watch
- TnS8kI_KuJc | Black-Scholes Formula, Risk-neutral Valuation | MIT OpenCourseWare | 50
@read
- Black–Scholes and Monte Carlo, QuantEcon | https://python.quantecon.org/
@code
### Price it, then turn it round
--- start
import math

def N(x):
    return 0.5 * (1 + math.erf(x / math.sqrt(2)))

def call(S, K, T, r, sigma):
    return 0.0               # your turn: the formula above

def implied(price, S, K, T, r):
    """The sigma that gives this price. The price rises with sigma, so halve the range again and again."""
    low, high = 1e-4, 5.0
    for _ in range(80):
        mid = (low + high) / 2
        pass                 # your turn: move low or high
    return (low + high) / 2

p = call(100, 105, 0.5, 0.04, 0.25)
print(f"price {p:.3f}, implied volatility {implied(p, 100, 105, 0.5, 0.04):.3f}")
--- check
ok(abs(call(100, 100, 1, 0.05, 0.2) - 10.4506) < 1e-3, "Matches the textbook value, 10.45")
ok(abs(call(100, 60, 0.0001, 0.05, 0.2) - 40) < 0.01, "At the last moment it's worth its pay-off")
ok(call(100, 100, 1, 0.05, 0.4) > call(100, 100, 1, 0.05, 0.2), "Jumpier means dearer")
ok(abs(implied(call(100, 105, 0.5, 0.04, 0.33), 100, 105, 0.5, 0.04) - 0.33) < 1e-4, "Turning it round recovers the volatility")
--- answer
import math

def N(x):
    return 0.5 * (1 + math.erf(x / math.sqrt(2)))

def call(S, K, T, r, sigma):
    d1 = (math.log(S / K) + (r + sigma ** 2 / 2) * T) / (sigma * math.sqrt(T))
    d2 = d1 - sigma * math.sqrt(T)
    return S * N(d1) - K * math.exp(-r * T) * N(d2)

def implied(price, S, K, T, r):
    """The sigma that gives this price. The price rises with sigma, so halve the range again and again."""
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
fin:3 | Backtests that don't cheat, and power prices
@idea
A backtest asks: if I'd followed this rule in the past, what would have happened? Most answers are wrong in the same direction, too good. The usual reasons:

1. **Seeing the future.** A signal computed from today's closing price can't be traded at today's closing price.
2. **No costs.** Fees, the gap between buying and selling prices, and your own effect on the price. A rule that trades daily can lose 10% a year to them.
3. **Survivors only.** Testing on today's list of companies skips the ones that went bankrupt.
4. **Many tries.** Test 200 rules and the best will look brilliant by luck. Write down how many you tried and judge the winner against that.

Then hold back the last stretch, look at it once, and believe that number.

### Alberta's power price
Electricity can't be stored cheaply, so supply must match demand every second. In Alberta, generators bid, and the last one needed sets the price for everyone, each hour. The price has a floor of \$0 and a cap of \$999.99 per megawatt hour. Most hours are dull. A few very cold evenings with no wind make up a large share of the year's money.

The rules are about to change. A new market design comes in from mid-2027, with a higher cap, among other things. A model trained on the old rules won't know. It's the kind of drift you can read about in the newspaper, so do.

So the average miss is a poor score here. Ask instead: how well do you rank the hours most likely to spike? What would a warning be worth to a factory that could shut down for two hours? It's lesson 4.4 again, with bigger numbers.

The drivers are known a day ahead, roughly: temperature, wind, hour, weekday, plants out for repair. What's not known is how others will bid.
@watch
- nmehlS-8b3Y | Commodity Models | MIT OpenCourseWare | 81
@read
- AESO data requests, prices and demand by hour | https://www.aeso.ca/market/market-and-system-reporting/data-requests/
- The new market rules, AESO | https://www.aeso.ca/rem
- The probability of backtest overfitting, the paper | https://www.davidhbailey.com/dhbpapers/backtest-prob.pdf
@code numpy
### Take the cheating out
This rule "makes" a fortune on pure noise. It holds the asset on days when the price closed above its 10-day average, and it uses the same day's close to decide. Fix the timing, then charge 0.1% each time the position changes.
--- start
import numpy as np
rng = np.random.default_rng(0)
r = rng.normal(0, 0.01, 5000)                    # noise: no rule can really work
price = 100 * np.cumprod(1 + r)
average = np.convolve(price, np.ones(10) / 10, "full")[:5000]; average[:9] = price[:9]
signal = (price > average).astype(float)         # known only once the day is over

def cheating():
    return np.mean(signal * r) * 252             # average yearly return

def honest(cost=0.001):
    held = signal                                # your turn: today's holding must come from yesterday's signal
    trades = np.zeros(5000)                      # your turn: 1 on days the holding changes
    return np.mean(held * r - cost * trades) * 252

print(f"cheating: {cheating():.0%} a year. Honest: {honest():.0%} a year")
--- check
ok(cheating() > 0.3, "The cheating version looks brilliant")
ok(abs(honest(0)) < 0.06, "With the right timing there's nothing left")
ok(honest(0.001) < honest(0) - 0.02, "And costs turn nothing into a loss")
--- answer
import numpy as np
rng = np.random.default_rng(0)
r = rng.normal(0, 0.01, 5000)                    # noise: no rule can really work
price = 100 * np.cumprod(1 + r)
average = np.convolve(price, np.ones(10) / 10, "full")[:5000]; average[:9] = price[:9]
signal = (price > average).astype(float)         # known only once the day is over

def cheating():
    return np.mean(signal * r) * 252             # average yearly return

def honest(cost=0.001):
    held = np.concatenate([[0.0], signal[:-1]])  # decided last night, held today
    trades = np.abs(np.diff(held, prepend=0.0))
    return np.mean(held * r - cost * trades) * 252

print(f"cheating: {cheating():.0%} a year. Honest: {honest():.0%} a year")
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
  project: { t: 'Which hours will spike?', body: String.raw`Predict, a day ahead, which hours Alberta's power price will go above \$300. About eight hours of work.

1. Get hourly prices and demand from the [AESO's data page](https://www.aeso.ca/market/market-and-system-reporting/data-requests/), and hourly weather for Calgary and Edmonton from [Environment Canada](https://climate.weather.gc.ca/historical_data/search_historic_data_e.html).
2. Write down what's known at noon the day before, and use nothing else.
3. Baseline: the same hour yesterday, and the share of spikes for each hour and month.
4. Train a boosted model. Test it by walking forward, one month at a time, over two years.
5. Score it as a list: if you warn about the 100 riskiest hours a year, how many real spikes do you catch?
6. Put a price on it. A factory uses 5 MW and can stop for an hour at a cost of \$800. What does your list save it in a year, false alarms included?

**Hand in:** one chart of hours warned against spikes caught, the yearly saving, and a paragraph on the week it failed worst.`.replace(/\\\$/g, '\uE000') } };

D.biz = { id: 'biz', title: 'Business analytics', match: 'DATA 611–614', covers: 'Optimization, simulation, decisions, customer value',
  intro: `Prediction says what will happen. This direction is about the next step: what to do, with limited money, people and time. It’s where a data scientist stops reporting and starts recommending.`,
  mods: [L(String.raw`
biz:1 | Optimization: the best plan you can afford
@idea
Every planning problem has three parts. **Decisions**: the numbers you control. A **goal**: the thing to make as large or small as possible. **Limits**: what you can't exceed. If goal and limits are all weighted sums, it's a {{linear program::A problem whose goal and limits are weighted sums of the decisions. Computers solve ones with millions of decisions.}}, and it can be solved exactly, at almost any size:

$$\max_x\; c^Tx \quad \text{subject to} \quad Ax \le b,\; x \ge 0$$

The best plan always sits at a corner, where limits meet. That's why it often looks extreme: all of this, none of that.

### The number managers want most
Solve it, then ask: what would one more hour of labour be worth? The answer is the {{shadow price::How much the goal would improve if a limit were relaxed by one unit.}}. If an extra hour is worth \$18 and overtime costs \$25, don't. If a limit isn't binding, its shadow price is zero, and buying more of it is a waste. This is often more useful than the plan itself.

### Whole numbers and yes/no
You can't open 2.4 warehouses. Whole-number problems are much harder, but good solvers handle surprisingly large ones. Yes/no decisions let you say things like "if we open this site, pay its rent" or "at most three of these".

### Where it goes wrong
The solver believes every number you give it. If demand is a guess, test the plan against other guesses. A plan that's 2% worse on paper and holds up in ten scenarios beats the perfect plan for one.
@play lp
A workshop makes tables and chairs with limited hours and boards. The best plan right now: about 7 tables and 53 chairs, with a profit of \$30 on a chair.
? Now a chair earns \$35. How does the best plan change?
+ Not at all :: You earn more, but the best plan stays exactly where it is.
- A few more chairs :: You'd expect it, but the plan can't move a little. It sits on a corner.
- Only chairs from now on :: Not yet. That takes a much bigger change.
= Raise the profit on a chair until the plan jumps :: n1<=0
= Lower it until there are no chairs :: n2<=0
> The best plan is always at a corner, and it stays there until it jumps to the next one. So a manager doesn't need exact profits. They need to know how far they can be off before the plan changes.
@read
- Hands-On Mathematical Optimization with Python | https://mobook.github.io/MO-book/intro.html
- Linear programming with SciPy | https://docs.scipy.org/doc/scipy/tutorial/optimize.html
@code scipy
### Plan a shift, then price an hour
Crews can fix potholes (2 hours, value 5), trim trees (3 hours, value 8) or clear graffiti (1 hour, value 2). You have 120 hours, at most 40 potholes, 25 trees and 50 graffiti jobs. Find the best plan and what one more hour is worth.
--- start
from scipy.optimize import linprog
value = [5, 8, 2]
hours = [2, 3, 1]
most = [40, 25, 50]

def best_plan(total_hours):
    """Return (plan, total value). linprog makes things small, so it needs the values with a minus sign."""
    r = linprog(c=[0, 0, 0], A_ub=[hours], b_ub=[total_hours], bounds=[(0, m) for m in most])     # your turn: c
    return r.x, 0.0                       # your turn: the value of the plan

def worth_of_an_hour(total_hours):
    return 0.0                            # your turn: how much the value rises with one more hour

plan, v = best_plan(120)
print("potholes, trees, graffiti:", plan.round(1), "value", round(v, 1), "| one more hour adds", round(worth_of_an_hour(120), 2))
--- check
plan, v = best_plan(120)
ok(abs(v - 312.5) < 1e-6, "The best plan is worth 312.5")
ok(abs(plan[1] - 25) < 1e-6 and plan[2] < 1e-6, "Do every tree, then potholes, and leave the graffiti")
ok(abs(worth_of_an_hour(120) - 2.5) < 1e-6, "One more hour is worth 2.5, half a pothole")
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
- Ship it anyway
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
biz:2 | Simulation and decisions under doubt
@idea
Some systems have no formula: a clinic where patients arrive in bunches, a store that reorders on Fridays. So build a small copy, run it ten thousand times, and look at the spread of what happens.

### Averages mislead
Put the average into a plan and you don't get the average result. If demand averages 100 and you stock 100, you'll run out half the time and never make it up on the slow days. Sam Savage calls it the flaw of averages. Simulate the whole spread instead.

### One classic with a neat answer
How much bread to bake? Too much is wasted, at a cost of $c_o$ each. Too little loses a sale, at $c_u$ each. The best amount covers demand with probability

$$\frac{c_u}{c_u + c_o}$$

If a lost sale costs three times as much as a wasted loaf, stock enough for 75% of days. It's the cheapest cut-off from 4.4 wearing an apron.

### Queues
As a server gets close to fully busy, waiting doesn't grow steadily. It explodes. With random arrivals and service, the average number waiting is about $\rho^2/(1-\rho)$, where $\rho$ is the share of time busy: 3.2 people at 80%, 18 at 95%. So planning staff to be "fully used" is planning for a line out the door.

### What information is worth
Before paying for a survey, ask what you'd do differently if it said A or B. If the answer is "the same thing", it's worth nothing. If not, its value is how much better your average result gets.
@read
- Hands-On Mathematical Optimization, on uncertainty | https://mobook.github.io/MO-book/intro.html
- SimPy, simulating queues and processes in Python | https://simpy.readthedocs.io/en/latest/
@code numpy
### How much to bake
Demand is 100 loaves on average, with a spread of 25. A loaf costs \$2 and sells for \$8. Unsold bread is thrown away. Find the best amount by simulation, then check it against the rule.
--- start
import numpy as np
rng = np.random.default_rng(0)
demand = np.clip(rng.normal(100, 25, 20000), 0, None)
COST, PRICE = 2, 8

def average_profit(baked):
    return 0.0                        # your turn: average over all the days. You can't sell more than you baked

def best_amount():
    amounts = np.arange(60, 181)
    return 100                        # your turn: the amount with the highest average profit

covered = 0.5                         # your turn: the rule, c_u / (c_u + c_o). A lost sale costs the profit you'd have made
print("bake", best_amount(), "| the rule says", round(float(np.quantile(demand, covered))), "| average profit", round(float(average_profit(best_amount()))))
--- check
import numpy as np
ok(abs(covered - 0.75) < 1e-9, "The rule: cover 75% of days")
ok(abs(best_amount() - np.quantile(demand, 0.75)) <= 3, "Simulation and rule agree, at about 117 loaves")
ok(average_profit(best_amount()) > average_profit(100) + 8, "Baking the average leaves money on the table every day")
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

covered = (PRICE - COST) / ((PRICE - COST) + COST)     # losing a sale costs 6, throwing a loaf away costs 2
print("bake", best_amount(), "| the rule says", round(float(np.quantile(demand, covered))), "| average profit", round(float(average_profit(best_amount()))))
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
biz:3 | Customers: who they are and what they're worth
@idea
### Lifetime value
A customer who brings in margin $m$ each month and stays with probability $r$ from one month to the next is worth, with a monthly discount rate $d$,

$$\text{value} = \sum_{t=0}^\infty m\left(\frac{r}{1+d}\right)^t = m\,\frac{1+d}{1+d-r}$$

Watch what retention does. At \$20 a month and no discounting, 90% retention gives \$200 and 95% gives \$400. Five points double the value. That's why keeping people usually beats finding new ones.

Real customers aren't all alike. New ones leave fast, and the ones who stay, stay. If you use one average rate, you'll undervalue your loyal customers and overvalue last week's.

### Churn models, and the question they miss
Predicting who will leave is module 4.3. But the person most likely to leave may be beyond saving, and the person least likely to leave would've stayed without your discount. What you want is **who will stay because of the offer**. That's {{uplift::The difference an action makes for one person: their chance of buying with it, minus their chance without it.}}, a causal question, and it needs an experiment: send the offer to a random half, then model the difference between the halves.

| | Buys if contacted | Doesn't if contacted |
| **Buys if left alone** | Sure thing: save your money | Sleeping dog: leave alone |
| **Doesn't if left alone** | Persuadable: this is who you want | Lost cause |

### Segments people can use
Recency, frequency and money spent, each cut in three, still beats most fancy clustering, because everyone in the building understands it. Start there.
@read
- The Effect, a free book, chapter 16 on finding who responds | https://theeffectbook.net/
- Uplift modelling, scikit-uplift user guide | https://www.uplift-modeling.com/en/latest/user_guide/index.html
@code numpy
### Who should get the offer?
A random half got a \$10 offer. Work out the uplift per segment, and which segments are worth contacting when a sale earns \$40.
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
    return 0.0                    # your turn: share buying with the offer minus share buying without it

def gain_per_person(s, margin=40, offer=10):
    """Extra profit from sending the offer to one person here. The \$10 is only paid when they buy."""
    with_offer = buys[(segment == s) & offered].mean(); left_alone = buys[(segment == s) & ~offered].mean()
    return 0.0                    # your turn

for s in without: print(f"{s:>8}: uplift {uplift(s):.3f}, gain per person \${gain_per_person(s):.2f}")
print("contact:", [s for s in without if gain_per_person(s) > 0])
--- check
ok(abs(uplift("new") - 0.12) < 0.03 and abs(uplift("loyal")) < 0.04, "The offer changes new customers' minds, not loyal ones'")
ok(gain_per_person("loyal") < -3, "Sending it to loyal customers loses money: most would have bought anyway")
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
    """Extra profit from sending the offer to one person here. The \$10 is only paid when they buy."""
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
  project: { t: 'Where should Calgary’s crews go next week?', body: `Turn a forecast into a plan. About eight hours.

1. From the 311 data, forecast next week’s requests for five kinds of work (potholes, trees, graffiti, long grass, missed pickups) in each of the city’s eight sectors.
2. Make up reasonable numbers for hours per job and the value of finishing each kind on time. Write them in one table at the top, so anyone can argue with them.
3. Set up a linear program: which crew works in which sector each day, with limits on hours, travel and skills.
4. Read the shadow prices. Which crew would you hire next, and what would you pay?
5. Now replace each forecast with 500 random draws from its range. How often does the plan fall apart? Change it until it holds up in 90% of them.

**Hand in:** the plan as a table a supervisor could print, the value of one more crew, and one paragraph comparing the perfect plan with the sturdy one.` } };

D.hea = { id: 'hea', title: 'Health data', match: 'DATA 621–624', covers: 'Study design, survival analysis, clinical prediction',
  intro: `Health data has consequences attached. The methods overlap with what you know. What’s new is time, missing people, and the duty to be clear about how wrong you could be. Everything here is about method, not medical advice.`,
  mods: [L(String.raw`
hea:1 | Study design: where the answer is decided
@idea
In health research, how the data was gathered settles more than how it's analysed.

| Design | How it works | Main weakness |
| Randomized trial | Chance decides who's treated | Costly, short, and people unlike your patients |
| Cohort | Follow people forward, compare by exposure | Groups differ in other ways |
| Case–control | Start from the sick, look back | Choosing fair controls, and memory |
| Cross-section | One moment | No idea what came first |

### Say how big, not only whether
Suppose 2% of untreated and 1% of treated people have a heart attack.

- **Relative risk**: halved. It sounds enormous.
- **Absolute difference**: one percentage point.
- {{Number needed to treat::How many people must be treated for one of them to benefit. It's 1 divided by the absolute difference.}}: 1 ÷ 0.01 = 100 people treated for one to benefit.

All three are true. Report the absolute one, always. Case–control studies can't give risks at all, only an odds ratio, which is close to the relative risk when the disease is rare.

### Traps with names
- **Immortal time.** "People who completed the 6-month program lived longer." They had to live 6 months to complete it.
- **Healthy user.** People who take vitamins also exercise, sleep and see their doctor.
- **Reverse cause.** Weight loss "causes" cancer, because undiagnosed cancer causes weight loss.
- **Lead time.** Screening finds the disease two years earlier, so people "survive" two years longer without living a day more.

### A trick worth learning
Before analysing records, write the trial you wish you could run: who could join, when treatment starts, what's compared, when follow-up begins. Then copy it as closely as the data lets you. It's called emulating a target trial, and it prevents most of the list above.
@watch
- gRkUhg9Wb-I | Causal Inference, Part 1 | MIT OpenCourseWare | 79
@read
- Causal Inference: What If, Hernán and Robins, a free book | https://miguelhernan.org/whatifbook
- MIT 6.S897, all lectures | https://www.youtube.com/playlist?list=PLUl4u3cNGP60B0PQXVQyGNdCyCTDU1Q5j
@code
### One table, four answers
--- start
def effect(treated_ill, treated_total, control_ill, control_total):
    a, b = treated_ill / treated_total, control_ill / control_total
    return {
        "relative risk": 0.0,            # your turn
        "absolute difference": 0.0,      # your turn: control minus treated
        "needed to treat": 0.0,          # your turn
        "odds ratio": 0.0,               # your turn
    }

for name, row in {"common illness": (300, 1000, 400, 1000), "rare illness": (3, 10000, 4, 10000)}.items():
    print(name, {k: round(v, 4) for k, v in effect(*row).items()})
--- check
c, r = effect(300, 1000, 400, 1000), effect(3, 10000, 4, 10000)
ok(abs(c["relative risk"] - 0.75) < 1e-9 and abs(r["relative risk"] - 0.75) < 1e-9, "The same relative risk in both: 0.75")
ok(abs(c["needed to treat"] - 10) < 1e-6 and abs(r["needed to treat"] - 10000) < 1e-3, "But 10 people treated per case avoided in one, and 10,000 in the other")
ok(abs(r["odds ratio"] - r["relative risk"]) < 0.001 < abs(c["odds ratio"] - c["relative risk"]), "The odds ratio matches the relative risk only when the illness is rare")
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
hea:2 | Survival: when, not only whether
@idea
You follow 200 patients for three years. Some have the event. Some are still fine when the study ends, or move away. For them you know only "at least this long". That's {{censoring::You know the event hadn't happened by a certain time, and nothing after that.}}. Drop them and you throw away the healthiest people. Count them as well for ever and you're too cheerful.

### Kaplan–Meier
Walk through time. At each event, ask what share of those **still being watched** got through it, and multiply:

$$\hat S(t) = \prod_{t_i \le t}\left(1 - \frac{d_i}{n_i}\right)$$

$d_i$ is the number of events at time $t_i$ and $n_i$ the number still at risk just before. People who leave count in $n_i$ until they go. It draws a staircase. Compare two staircases with a log-rank test.

### Cox regression
To adjust for age, sex and treatment at once, model the {{hazard::The chance of the event in the next moment, for someone who has made it this far.}}:

$$h(t\mid x) = h_0(t)\,e^{\beta x}$$

$e^\beta$ is a hazard ratio. Of 0.7: at any moment, treated people have events at 70% of the rate of the others. It assumes that ratio is the same all the way through. Check it: if the two curves cross, it isn't.

### The key assumption
People who leave must be no more or less likely to have the event than people who stay. If the sickest stop turning up, every method here is wrong in the same hopeful direction.

The same tools work for "when will this customer leave?", "when will this pump fail?" and "how long until this 311 request is closed?"
@play km
A study follows patients for 48 months. Some leave early while they're still well, and you don't know what happened to them later.
? You throw those patients out. How does the treatment look?
- Better than it is :: You've thrown out only people who were well.
- The same, only with fewer patients :: Only if those who left were a random bunch. They were all still well.
+ Worse than it is :: Everyone you threw out was still well when last seen.
= Throw them out :: p1=1
= Go back to the honest way :: p1=0
> Thrown out, only 19% are still well after 24 months. The truth is 45%. Kaplan–Meier counts everyone for as long as they were seen, and ends up at 47%.
@watch
- wqI_z1yumzY | Risk Stratification, Part 2 | MIT OpenCourseWare | 80
@read
- lifelines, survival analysis in Python | https://lifelines.readthedocs.io/en/latest/Survival%20Analysis%20intro.html
@code numpy
### Build the staircase
--- start
import numpy as np
time = np.array([2, 3, 3, 5, 8, 8, 9, 12, 12, 15])
event = np.array([1, 1, 0, 1, 1, 0, 1, 0, 0, 1])          # 0 means still fine when last seen

def kaplan_meier(time, event):
    """Return a list of (time, share still fine) at each time with an event."""
    share, steps = 1.0, []
    for t in np.unique(time[event == 1]):
        at_risk = len(time)                 # your turn: people still being watched just before t
        happened = 0                        # your turn: events at exactly t
        share *= 1 - happened / at_risk
        steps.append((int(t), round(float(share), 4)))
    return steps

print(kaplan_meier(time, event))
print("dropping the unfinished:", kaplan_meier(time[event == 1], event[event == 1]))
--- check
import numpy as np
k = dict(kaplan_meier(time, event))
ok(abs(k[2] - 0.9) < 1e-6 and abs(k[3] - 0.8) < 1e-6, "9 of 10 get past month 2, and 80% past month 3")
ok(abs(k[5] - 0.6857) < 1e-3, "By month 5 only seven are still watched, so one event counts for more")
ok(abs(k[9] - 0.4286) < 0.02, "At month 9 it stands at about 43%")
d = dict(kaplan_meier(time[event == 1], event[event == 1]))
ok(d[9] < k[9] - 0.15, "Dropping the unfinished makes it look far worse")
--- answer
import numpy as np
time = np.array([2, 3, 3, 5, 8, 8, 9, 12, 12, 15])
event = np.array([1, 1, 0, 1, 1, 0, 1, 0, 0, 1])          # 0 means still fine when last seen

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
print("dropping the unfinished:", kaplan_meier(time[event == 1], event[event == 1]))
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
hea:3 | Predictions a clinic could use
@idea
There are thousands of published clinical prediction models. Few are used, and the reasons are mostly not about accuracy.

### What makes one useful
1. **A decision hangs on it.** "Risk of sepsis" matters if someone will do something at 20%.
2. **It's ready in time.** A model that uses tomorrow's lab result is a history lesson.
3. **Its numbers can be trusted.** Doctors and patients act on "15%", so calibration matters more than ranking.
4. **It's been checked elsewhere.** Another hospital has other patients, other machines and other habits of record-keeping. Expect it to get worse, and measure how much.

### Records aren't measurements
A lab test at 3 am is itself a sign that someone was worried. Models learn such habits, and they vanish when the habits change. A well-known pneumonia model learned that asthma *lowers* the risk of dying, because asthma patients went straight to intensive care. Acting on it would have sent them home.

### Is acting on it better than not?
{{Net benefit::True positives gained, minus false positives weighted by how much harm they do at the chosen risk level, per person.}} puts benefit and harm on one scale. At risk threshold $p_t$:

$$\text{net benefit} = \frac{TP}{n} - \frac{FP}{n}\cdot\frac{p_t}{1-p_t}$$

Compare the model with two simple policies: treat everyone, and treat no one. If it doesn't beat both over the range of thresholds people use, it doesn't help, whatever its AUC.

### Reporting
Follow a checklist. TRIPOD+AI covers prediction models, and STROBE covers observational studies. They're good even as a way to plan, because they ask the questions reviewers will.
@watch
- _shuV1tJbTU | Risk Stratification, Part 1 | MIT OpenCourseWare | 73
- MdUnh4PaGKw | Robustness to Dataset Shift | MIT OpenCourseWare | 75
@read
- TRIPOD+AI checklist | https://www.tripod-statement.org/
- MIMIC-IV, hospital records for research, after a short course | https://physionet.org/content/mimiciv/
@code numpy
### Does the model help anyone?
--- start
import numpy as np
rng = np.random.default_rng(3)
risk = rng.beta(1.2, 8, 20000)                       # the true risk of each patient
ill = rng.random(20000) < risk
model = np.clip(risk + rng.normal(0, 0.05, 20000), 0.001, 0.999)

def net_benefit(ill, treat, threshold):
    return 0.0                                       # your turn: the formula above

print("threshold   model   everyone   (no one is always 0)")
for t in (0.05, 0.10, 0.20, 0.40):
    print(f"{t:>8.0%} {net_benefit(ill, model >= t, t):>8.3f} {net_benefit(ill, np.ones(len(ill), bool), t):>9.3f}")
--- check
import numpy as np
i, t = np.array([True, True, False, False]), np.array([True, False, True, False])
ok(abs(net_benefit(i, t, 0.5)) < 1e-9 and abs(net_benefit(i, t, 0.2) - (0.25 - 0.25 * 0.25)) < 1e-9, "One right and one wrong cancel at 50%, and not at 20%")
ok(all(net_benefit(ill, model >= p, p) > max(0, net_benefit(ill, np.ones(len(ill), bool), p)) for p in (0.1, 0.2, 0.3)), "From 10% to 30% the model beats treating everyone and treating no one")
ok(net_benefit(ill, np.ones(len(ill), bool), 0.4) < 0, "At 40%, treating everyone does harm")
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

print("threshold   model   everyone   (no one is always 0)")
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
  project: { t: 'Who comes back within 30 days?', file: 'd-back-to-hospital.ipynb', body: `Build and honestly test a readmission model. About eight hours. The starter loads the data and sets up a fair test.

1. Use the public [Diabetes 130-US Hospitals](https://archive.ics.uci.edu/dataset/296/diabetes+130-us+hospitals+for+years+1999-2008) data: 100,000 stays, no login needed.
2. Write the decision first. Suppose a nurse can phone 50 patients a week. Who should be on the list?
3. Keep one stay per patient, or split by patient. Remove anyone who died or went to a hospice, and say why.
4. Compare a logistic model on ten sensible columns with a boosted model on everything.
5. Report calibration, net benefit at the threshold that gives 50 calls a week, and results by age group, sex and race.
6. Fill in the TRIPOD+AI checklist. Leave blanks where you can’t answer. They’re the most useful part.

**Hand in:** a two-page report in plain words, the calibration plot, and a list of what would have to be true before a hospital should try it.` } };

D.spo = { id: 'spo', title: 'Sport analytics', match: 'Outside the program', covers: 'Event and tracking data, possession value, player ratings',
  intro: `Sport is a lovely place to learn: the data is rich, the rules are fixed, and everyone in the room has an opinion you can test. The examples use football, because its open data is the best. The ideas carry over to cricket, hockey and basketball.`,
  mods: [L(String.raw`
spo:1 | Event data and shots
@idea
There are two kinds of data. **Event data** is a list of what happened on the ball: pass, shot, tackle, each with a place, a time and a player. **Tracking data** is where everyone was, 25 times a second. Event data is easier to get and tells you what was done. Tracking data shows what else was possible.

### Say what one row is, again
A match has about 3,000 events. A possession is a run of events by one team. A player's season is a row too. Most mistakes in sport analysis are comparisons between rows that shouldn't be compared: totals between a player with 3,000 minutes and one with 600. Work per 90 minutes, and pull small samples towards the average, as in 3.5.

### Expected goals
How likely was that shot to go in, given where and how it was taken? Collect thousands of shots and fit a logistic regression on distance, the angle of goal in view, header or foot, and what came before. That number is {{expected goals::The chance that an average player scores from this shot. Added up over a match, it says how many goals the chances were worth.}}, xG.

Its use isn't to say who deserved to win. Goals are rare and noisy, and xG settles down sooner, so it predicts next month's goals better than last month's goals do.

### Watch who's in the sample
Better teams take different shots. Defenders only shoot when it's easy. And a model fitted on men's top leagues will be off for a youth team. Say where your shots came from.
@play pitch
Half a football pitch. You can shoot from anywhere on it, and a simple formula gives the chance of a goal.
# 0 | 100 | 1 | 24 | 6 | {}% | about 24%
? A shot from 11 metres, straight in front of the goal, in open play. What's the chance?
= Find a place where the foot has about a 10% chance :: p1=0 & n1>=9 & n1<=11
= Find one where a header has about a 10% chance :: p1=1 & n1>=9 & n1<=11
> Lower than most people think, and it drops fast as you move away or to the side. That's why teams stopped shooting from far out once they saw the numbers. These come from a formula set by eye. In the project you fit a real one.
@read
- Soccermatics, a free course with code | https://soccermatics.readthedocs.io/en/latest/
- StatsBomb open data | https://github.com/statsbomb/open-data
- Cricsheet, ball-by-ball cricket data, free | https://cricsheet.org/
@code numpy
### Distance and angle
The pitch is 105 by 68 metres and the goal is 7.32 wide, centred at (105, 34). Work out the two numbers that matter most for any shot.
--- start
import numpy as np
GOAL = np.array([105.0, 34.0]); HALF = 7.32 / 2

def distance(x, y):
    return 0.0               # your turn: metres to the middle of the goal

def angle(x, y):
    """Degrees of goal in view: the angle between the lines to the two posts."""
    left, right = np.array([105 - x, 34 - HALF - y]), np.array([105 - x, 34 + HALF - y])
    return 0.0               # your turn: arccos of the dot product over the two lengths, in degrees

for name, spot in {"penalty spot": (94, 34), "edge of the box": (88.5, 34), "tight angle": (100, 45)}.items():
    print(f"{name:>16}: {distance(*spot):5.1f} m, {angle(*spot):5.1f} degrees")
--- check
ok(abs(distance(94, 34) - 11) < 1e-9 and abs(distance(100, 46) - 13) < 1e-9, "The penalty spot is 11 metres out")
ok(abs(angle(94, 34) - 36.8) < 0.1, "From the spot you see 36.8 degrees of goal")
ok(angle(104.999, 34) > 179 and angle(105 - 1e-6, 50) < 0.01, "On the line in front you see all of it, and from beside the post nothing")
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
- 0, he's used up his luck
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
spo:2 | What was that pass worth?
@idea
Shots are 1% of events. How do you value the pass before the pass before the shot? By asking how likely a goal was before it and after it.

### Expected threat
Cut the pitch into boxes. From past matches, count for each box:

- $s$: how often players shoot from there, and $g$: how often such shots go in
- $m$: how often they move the ball instead, and $T$: where it ends up

The value of having the ball in a box is the chance of scoring now, plus the value of where you'd move it:

$$V = s\cdot g + m\cdot(T V)$$

$V$ is on both sides. So start with zeros and apply the equation again and again. After one round, $V$ knows about shots. After two, about a pass and a shot. After five or so it stops changing. That's {{value iteration::Computing the value of being in each state by repeatedly adding the value of where you can go next.}}, the core of reinforcement learning, used on a football pitch.

A pass is worth $V_{\text{end}} - V_{\text{start}}$. Add them up and you can see who moves the ball into danger, not only who finishes.

### What it leaves out
It doesn't know where the defenders were, treats every pass between two boxes as equal, and ignores the risk of losing the ball. Richer models (VAEP, and those based on tracking data) add those. Compare them with this one first. As usual, the simple version gets you most of the way.
@read
- Expected threat, explained by Karun Singh | https://karun.in/blog/expected-threat.html
- socceraction, possession-value models in Python | https://socceraction.readthedocs.io/en/latest/
@code numpy
### Value a tiny pitch
Four zones from your own box to theirs. Fill in one round of the update, and it'll repeat until it settles.
--- start
import numpy as np
zones = ["own box", "midfield", "final third", "their box"]
shoot = np.array([0.0, 0.01, 0.10, 0.50])
goal = np.array([0.0, 0.02, 0.05, 0.25])
move = np.array([0.85, 0.80, 0.70, 0.30])           # the rest of the time the ball is lost
T = np.array([[0.5, 0.4, 0.1, 0.0],                 # row: where the ball is. Column: where a move takes it
              [0.1, 0.5, 0.35, 0.05],
              [0.0, 0.3, 0.45, 0.25],
              [0.0, 0.1, 0.4, 0.5]])

def threat(rounds=50):
    V = np.zeros(4)
    for _ in range(rounds):
        V = V                                       # your turn
    return V

V = threat()
print(dict(zip(zones, V.round(4))))
print("a pass from midfield into the final third is worth", round(float(V[2] - V[1]), 4))
--- check
import numpy as np
V = threat(200)
ok(np.allclose(V, shoot * goal + move * (T @ V)), "The values satisfy the equation")
ok(np.allclose(threat(1), shoot * goal), "After one round it knows only about shots")
ok(all(np.diff(V) > 0), "The closer to goal, the more the ball is worth")
--- answer
import numpy as np
zones = ["own box", "midfield", "final third", "their box"]
shoot = np.array([0.0, 0.01, 0.10, 0.50])
goal = np.array([0.0, 0.02, 0.05, 0.25])
move = np.array([0.85, 0.80, 0.70, 0.30])           # the rest of the time the ball is lost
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
### Elo
Give each team a number. The chance that A beats B depends on the gap:

$$P(A) = \frac{1}{1 + 10^{(R_B - R_A)/400}}$$

After the match, move both by the surprise: $R_A \leftarrow R_A + K(\text{result} - P(A))$. Beat a weak team and you barely move. Lose to one and you drop. $K$ sets how fast it forgets. It's logistic regression trained one match at a time, and it works for chess, tennis, football and comparing chatbots.

### From matches to players
Team results are easy to rate. Players are harder, because they share the pitch. Two routes:

- **Plus-minus**: how does the score change while someone is on? Raw versions mostly reward having good teammates. Regress the score difference in each stretch of play on who was on the field, with a ridge penalty, and you've separated them as well as the data allows.
- **Add up actions**: expected goals, threat added, defensive actions. Easier to explain, blind to what isn't recorded.

### Judge ratings by what they predict
A rating is a forecast. Test it on next month's matches with log loss, against the betting market if you can. The market is very hard to beat, which makes it an excellent yardstick. If your rating says a player is great and nothing about his team changes when he plays, believe the second.

### And talk to people
A coach doesn't want a table of 40 numbers. Three clips that show what the number means will get you further than a better model.
@read
- Soccermatics, lessons on player ratings | https://soccermatics.readthedocs.io/en/latest/
- Ball Radar and tracking work, Friends of Tracking lectures | https://www.youtube.com/@friendsoftracking755
@code numpy
### Elo from scratch
Twelve teams of hidden strength play 3,000 matches. Fill in the two formulas and see whether the ratings find the order.
--- start
import numpy as np
rng = np.random.default_rng(1)
strength = np.linspace(-250, 250, 12)
games = [tuple(rng.choice(12, 2, replace=False)) for _ in range(3000)]
wins = [rng.random() < 1 / (1 + 10 ** ((strength[b] - strength[a]) / 400)) for a, b in games]

def chance(ra, rb):
    return 0.5                          # your turn

def rate(games, wins, K=20):
    R, loss = np.zeros(12), []
    for (a, b), won in zip(games, wins):
        p = chance(R[a], R[b])
        loss.append(-np.log(p if won else 1 - p))
        change = 0.0                    # your turn: K times the surprise
        R[a] += change; R[b] -= change
    return R, np.mean(loss[-1500:])

for K in (2, 10, 20, 80):
    R, l = rate(games, wins, K)
    print(f"K {K:>2}: loss on the last 1,500 games {l:.4f} (guessing gives 0.6931)")
--- check
import numpy as np
ok(abs(chance(1700, 1500) - 0.7597) < 1e-3, "200 points ahead means a 76% chance")
R, l = rate(games, wins, 10)
ok(abs(R.sum()) < 1e-6, "What one team gains the other loses")
ok(np.corrcoef(R, strength)[0, 1] > 0.95, "The ratings recover the hidden order")
ok(l < 0.66 and rate(games, wins, 80)[1] > l, "It beats guessing, and a K that's too large chases luck")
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
> A rating is a forecast in disguise. Let both predict next month's matches and compare how they did.
`)],
  project: { t: 'A scouting report that starts from data', body: `Find one player worth watching and convince a coach to look. About eight hours. If you’d like something smaller first, [How good was that chance?](#p3-football) has a season of shots loaded and ready.

1. Take one competition from [StatsBomb’s open data](https://github.com/statsbomb/open-data). If you’d rather do cricket, take one league from [Cricsheet](https://cricsheet.org/) and replace threat with runs saved and wickets above what an average bowler would’ve got in the same over.
2. Build the threat grid from 80% of the matches.
3. Rate every player per 90 minutes, and pull small samples towards the average for their position.
4. Check it. Do ratings from the first half of the season predict the second half? If not, stop and find out why.
5. Pick one player who is better than his reputation. Choose three moments that show why.

**Hand in:** one page for a coach with no jargon: who, what he does well, three moments with their time in the match, and what you couldn’t judge from data.` } };

D.aie = { id: 'aie', title: 'AI engineering', match: 'Outside the program', covers: 'Fine-tuning, testing at scale, serving, cost',
  intro: `You can build a demo in an afternoon. This direction is about the part after that: making a model do one job reliably, knowing whether it does, and paying for it. It builds straight on 6.3, 6.4 and 6.5.`,
  mods: [L(String.raw`
aie:1 | Fine-tuning without a data centre
@idea
Try in this order: a better prompt, examples in the prompt, retrieval. Fine-tune when you need the same behaviour many thousands of times, when a small model has to do a big one's job, or when the format must never slip.

### Data decides
500 excellent examples beat 50,000 scraped ones. Each is an input and the exact output you'd be proud of. Write 50 by hand first. If you can't agree with a colleague on what's right, the model can't learn it either. Keep 100 aside that nobody trains on.

You can have a large model write drafts for the rest, then check them. Read its licence first: some forbid training a competitor on their output.

### LoRA
A layer's weight matrix $W$ is $d \times d$. Instead of changing it, freeze it and learn a small correction made of two thin matrices:

$$W' = W + \frac{\alpha}{r}BA, \qquad B: d \times r,\; A: r \times d$$

For $d = 4096$ and $r = 16$, that's 131,000 numbers to train instead of 16.8 million, under 1%. $B$ starts at zero, so training begins from exactly the original model. {{QLoRA::LoRA on top of a model whose frozen weights are stored in 4 bits, so it fits on a much smaller card.}} also stores the frozen part in 4 bits, which lets a 7-billion-weight model train on one ordinary graphics card.

### Preferences
Sometimes you can't write the perfect answer but can say which of two is better. Direct preference optimization (DPO) trains on such pairs. Do ordinary fine-tuning first.

### What can go wrong
It forgets things it used to do, so test some unrelated tasks too. It copies your data's quirks. And next year a better base model comes out, so keep the data and the script, because those are the asset.
@watch
- Dfu7vC9jo4w | Alignment - SFT/RLHF | Stanford Online | 75 | link
@read
- LoRA, the paper | https://arxiv.org/abs/2106.09685
- PEFT, fine-tuning library by Hugging Face | https://huggingface.co/docs/peft/index
@code numpy
### LoRA, by hand
--- start
import numpy as np
rng = np.random.default_rng(0)

def lora_size(d, r):
    """How many numbers are trained, and what share of the full matrix that is."""
    return 0, 0.0                            # your turn

def forward(x, W, A, B, alpha=16):
    r = A.shape[0]
    return x @ W.T                           # your turn: add the correction, without ever building the big product B @ A

d, r = 64, 4
W, A, B = rng.normal(size=(d, d)), rng.normal(size=(r, d)), np.zeros((d, r))
x = rng.normal(size=(3, d))
print("d 4096, r 16:", lora_size(4096, 16))
print("unchanged at the start:", np.allclose(forward(x, W, A, B), x @ W.T))
--- check
import numpy as np
n, s = lora_size(4096, 16)
ok(n == 131072 and abs(s - 131072 / 4096 ** 2) < 1e-12, "131,072 numbers, 0.8% of the matrix")
B2 = np.random.default_rng(1).normal(size=(d, r))
ok(np.allclose(forward(x, W, A, B2, 16), x @ (W + 16 / r * B2 @ A).T), "Same result as changing the matrix itself")
ok(np.allclose(forward(x, W, A, np.zeros((d, r))), x @ W.T), "With B at zero nothing has changed yet")
--- answer
import numpy as np
rng = np.random.default_rng(0)

def lora_size(d, r):
    """How many numbers are trained, and what share of the full matrix that is."""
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
- Only on weekends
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
aie:2 | Testing at scale
@idea
Language systems fail in odd corners, and every change you make moves the corners. Without a test you trust, you're steering by the last complaint.

### Three layers
1. **Hard checks**, on every change: valid JSON, no banned words, the quoted text exists, answers in under two seconds. Free and instant.
2. **A judge model**, every night: is the answer supported, complete, polite? Give it a short scale, the reference answer and examples of each score. Ask for the reason before the score.
3. **People**, every week: read 50 real conversations. It's the only way to learn what the other two are missing.

### Can you trust the judge?
Label 100 answers yourself and compare. Raw agreement flatters, because two raters who both say "good" 90% of the time agree on 82% by accident. {{Cohen's kappa::Agreement beyond what two raters would reach by chance. 0 is chance, 1 is perfect. Above 0.6 is usually good enough to use.}} corrects for it. Judges also prefer long answers, the first one they read, and text by their own family of models. So shuffle the order and check.

### Is B really better than A?
Run both on the same questions and compare question by question. That's a paired test, and it needs far fewer questions, because the hard ones are hard for both. Resample the questions and look at the range of the difference. With 50 questions, a gap of 4 points is nothing.

And run each question more than once. If the same input gives a right answer 7 times out of 10, "it works" isn't the word.

### Where test questions come from
Real logs, with private details removed. Every bug you fix becomes a new one. Public benchmarks tell you which model to try, not whether your product works.
@watch
- x-R5l2HsXqM | Evaluation | Stanford Online | 81 | link
@read
- Your AI product needs evals | https://hamel.dev/blog/posts/evals/
- Judging LLM-as-a-Judge, the paper | https://arxiv.org/abs/2306.05685
@code numpy
### Is the judge any good? Is B any better?
--- start
import numpy as np
rng = np.random.default_rng(0)
you = rng.random(200) < 0.9
judge = np.where(rng.random(200) < 0.75, you, rng.random(200) < 0.9)

def kappa(a, b):
    agree = np.mean(a == b)
    by_chance = 0.0                # your turn: both say yes by luck, plus both say no by luck
    return (agree - by_chance) / (1 - by_chance)

hard = rng.random(300)                                       # some questions are hard for everyone
A = rng.random(300) > hard * 0.9
B = np.where(rng.random(300) < 0.7, A, rng.random(300) > hard * 0.6)

def range_of_gap(a, b, times=4000):
    """95% range of the share right for b minus a, resampling questions and keeping pairs together."""
    gaps = [0.0]                   # your turn
    return np.quantile(gaps, 0.025), np.quantile(gaps, 0.975)

print(f"agreement {np.mean(you == judge):.0%}, kappa {kappa(you, judge):.2f}")
print(f"A {A.mean():.1%}, B {B.mean():.1%}, gap between {range_of_gap(A, B)[0]:+.1%} and {range_of_gap(A, B)[1]:+.1%}")
--- check
import numpy as np
r = np.random.default_rng(9)
ok(abs(kappa(np.array([1, 1, 0, 0]) == 1, np.array([1, 1, 0, 0]) == 1) - 1) < 1e-9, "Perfect agreement gives 1")
ok(abs(kappa(r.random(20000) < 0.9, r.random(20000) < 0.9)) < 0.03, "Two raters who ignore the answers get about 0, though they agree on 82%")
lo, hi = range_of_gap(A, B)
ok(lo < B.mean() - A.mean() < hi and 0.03 < hi - lo < 0.2, "The range surrounds the gap")
two = np.sqrt(A.var() / 300 + B.var() / 300) * 3.92
ok(hi - lo < 0.92 * two, "Pairing makes it narrower than treating them as separate samples")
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
    """95% range of the share right for b minus a, resampling questions and keeping pairs together."""
    pick = np.random.default_rng(1).integers(0, len(a), (times, len(a)))
    gaps = b[pick].mean(axis=1) - a[pick].mean(axis=1)
    return np.quantile(gaps, 0.025), np.quantile(gaps, 0.975)

print(f"agreement {np.mean(you == judge):.0%}, kappa {kappa(you, judge):.2f}")
print(f"A {A.mean():.1%}, B {B.mean():.1%}, gap between {range_of_gap(A, B)[0]:+.1%} and {range_of_gap(A, B)[1]:+.1%}")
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
aie:3 | Serving it, and paying for it
@idea
### Where the time goes
A model reads your prompt in one go, then writes one token at a time. So there are two clocks: **time to first token**, which depends on prompt length, and **tokens per second** after that. People judge an app by the first. Stream the output so they see it start.

### Memory is the limit
The weights take (number of weights) × (bytes each). Seven billion at 16 bits is 14 GB. On top comes the {{KV cache::The keys and values of every token so far, kept so they aren't recomputed for each new token. It grows with the length of the text and with the number of users.}}, for every user:

$$2 \times \text{layers} \times \text{heads}_{kv} \times \text{head size} \times \text{tokens} \times \text{bytes}$$

Long conversations and many users fill it up fast. That, not arithmetic speed, usually decides how many people one card can serve.

### Four tricks that matter
- **Quantization**: store weights in 8 or 4 bits. A quarter of the memory, often with little loss. Test it on your own questions.
- **Continuous batching**: serve many users at once, letting new ones join as others finish. Servers such as vLLM do it, and get ten times or more out of the same card.
- **Prompt caching**: a long, fixed start is processed once and reused. Put what never changes first.
- **A smaller model** for easy requests, with a rule or a tiny classifier deciding who gets the big one.

### Rent the model or run it?
An API costs nothing when idle and scales by itself. Your own card costs the same at 3 am as at noon. Running it yourself pays when it's busy most of the day, when data may not leave, or when you've tuned a small model. Work it out per 1,000 requests, and count your own time.

### Things break
Set a timeout. Retry once, then fall back to another model or an honest message. Put a daily limit on spending, per user and in total. Log the tokens in and out, because one bug in a loop can cost more than a month of normal use.
@play quant
A language model has 7 billion numbers, its weights. Stored with 16 bits each, they take 14 GB. You can round them and store them with fewer bits.
# 0.5 | 14 | 0.5 | 3.5 | 1 | {} GB | 3.5 GB
? How big is the model with 4 bits per number?
= Start with 16 bits :: s1>=16
= Go down to 2 :: s1<=2
> Half the bits, half the size. But the rounding gets coarser each time: from 4 bits to 2 the error grows about six times. Around 4 bits, many models still answer well and suddenly fit on a laptop.
@watch
- fcgPYo3OtV0 | Inference | Stanford Online | 83 | link
@read
- vLLM, a fast open server for language models | https://docs.vllm.ai/en/latest/
- Making deep learning go brrrr from first principles | https://horace.io/brrr_intro.html
@code
### How many users fit on one card?
A model with 8 billion weights, 32 layers, 8 key-value heads of size 128, on a 24 GB card.
--- start
GB = 1e9

def weights_gb(billions, bits):
    return 0.0                    # your turn

def cache_gb(tokens, layers=32, heads=8, head_size=128, bytes_each=2):
    return 0.0                    # your turn: the formula above, in GB

def users(card_gb, billions, bits, tokens, spare=1.5):
    """How many conversations of this length fit, keeping some memory spare."""
    return 0                      # your turn

for bits in (16, 8, 4):
    print(f"{bits:>2} bits: weights {weights_gb(8, bits):4.1f} GB, users with 8,000 tokens each: {users(24, 8, bits, 8000)}")
--- check
ok(abs(weights_gb(8, 16) - 16) < 1e-9 and abs(weights_gb(8, 4) - 4) < 1e-9, "16 GB at 16 bits, 4 GB at 4 bits")
ok(abs(cache_gb(8000) - 1.048576) < 1e-6, "One 8,000-token conversation needs about 1 GB")
ok(users(24, 8, 16, 8000) == 6 and users(24, 8, 4, 8000) == 17, "6 users at 16 bits, 17 at 4 bits")
ok(users(8, 8, 16, 8000) == 0, "And none if the weights alone don't fit")
--- answer
GB = 1e9

def weights_gb(billions, bits):
    return billions * bits / 8

def cache_gb(tokens, layers=32, heads=8, head_size=128, bytes_each=2):
    return 2 * layers * heads * head_size * tokens * bytes_each / GB

def users(card_gb, billions, bits, tokens, spare=1.5):
    """How many conversations of this length fit, keeping some memory spare."""
    free = card_gb - weights_gb(billions, bits) - spare
    return max(0, int(free / cache_gb(tokens)))

for bits in (16, 8, 4):
    print(f"{bits:>2} bits: weights {weights_gb(8, bits):4.1f} GB, users with 8,000 tokens each: {users(24, 8, bits, 8000)}")
@quiz
? Your app feels slow, though it writes 80 tokens a second. What do you look at?
- A faster writing speed
+ The time to the first token, and whether you stream
- The colour of the button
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
  project: { t: 'A small model that does one job', body: `Take one narrow job and make a small model do it as well as a big one. About eight hours, on Colab’s free GPU.

1. The job: turn a messy description of a city problem into JSON with four fields: kind of service, place, urgency, and a one-line summary.
2. Write 60 examples by hand from real 311 service names. Have a large model draft 500 more and check every one you keep.
3. Hold back 100. Write the hard checks (valid JSON, allowed values) and a scoring rule for the rest.
4. Score three ways: a small open model with a prompt, the same model fine-tuned with LoRA, and a large model through an API or a chat window.
5. Quantize your tuned model to 4 bits and score it again. Measure tokens per second for both.
6. Work out the cost of 1,000 requests for each option.

**Hand in:** one table with quality, speed and cost for each option, your recommendation, and the ten examples your model still gets wrong.` } };
})();
