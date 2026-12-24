mod(String.raw`
1.1 | Python and pandas
@try
You run \`df[df.late > 5]["flag"] = 1\`. What happens to \`df\`?
- The late rows get flagged :: It looks that way, but no.
+ Nothing :: Right. The filter makes a new table, you change that one, and it's thrown away. Write \`df.loc[df.late > 5, "flag"] = 1\`.
- Every row gets flagged :: The filter does its job. The change just lands somewhere else.
@idea
You already use pandas. This module is about using it the way it wants to be used.

### Think in columns
Python loops touch one value at a time. pandas works on whole columns in compiled code. If you're writing \`for i, row in df.iterrows()\`, there's nearly always a column version, and it's often 100 times faster.

| Instead of | Write |
| A loop with if/else | \`np.where(df.late > 5, "late", "ok")\` or \`np.select\` |
| \`apply\` on text | \`df.name.str.strip().str.lower()\` |
| \`apply\` on dates | \`df.when.dt.hour\` |
| A loop over groups | \`df.groupby("line").late.mean()\` |

### Tidy first
In a {{tidy table::Each row is one observation, each column is one variable, each cell holds one value.}}, each row is one observation and each column is one variable. Spreadsheets rarely arrive that way: they put months across the top. \`melt\` makes a wide table long, \`pivot_table\` makes a long one wide. Work in long, present in wide.

### Three kinds of group
All three start with \`groupby\` and differ in what comes back.

- \`agg\`: one row per group. "Average delay per line."
- \`transform\`: same number of rows as you started with. "Each trip's delay minus its line's average."
- \`filter\`: some of the rows. "Only lines with at least 100 trips."

### Joins that don't lie
A merge can quietly double your rows if the key repeats on both sides. Say what you expect and let pandas check it:

\`\`\`
trips.merge(stops, on="stop_id", how="left", validate="many_to_one", indicator=True)
\`\`\`

Then count the rows before and after, and look at the ones marked \`left_only\`.

### Read a chain like a recipe
\`\`\`
late = (trips
        .query("status == 'done'")
        .assign(late=lambda d: (d.actual - d.planned).dt.total_seconds() / 60)
        .groupby("line", as_index=False).agg(trips=("late", "size"), late=("late", "median"))
        .sort_values("late", ascending=False))
\`\`\`

### When it no longer fits
Past a few million rows, read only the columns you need, store files as Parquet instead of CSV, and try {{DuckDB::A free database that runs inside Python and answers SQL directly from CSV and Parquet files.}} or Polars. You'll time the difference in stage 5.
@play reshape
A small table. One row says how many buses on one line ran late on one day. There are four rows: two days, two lines.
? You group the table by line and add up the late buses. How many rows are left?
- One :: One total for everything would need no groups at all.
+ Two :: One row per group, and there are two lines.
- Four :: Grouping squeezes all rows of a group into one.
= Group it :: p1=1
= Make it wide with a pivot :: p1=2
= Make it long again with a melt :: p1=3
> Each of these changes what one row stands for: a day and a line, then a line, then a day. Say it out loud before you write the next line of code. Most mistakes in pandas are a row that doesn't mean what you think.
@watch
- ZyhVh-qRZPA | Python Pandas Tutorial (Part 1): Getting Started with Data Analysis - Installation and Loading Data | Corey Schafer | 23
- Lw2rlcxScZY | Python Pandas Tutorial (Part 4): Filtering - Using Conditionals to Filter Rows and Columns | Corey Schafer | 23
- txMdrV1Ut64 | Python Pandas Tutorial (Part 8): Grouping and Aggregating - Analyzing and Exploring Your Data | Corey Schafer | 49
- KdmPHEnPJPs | Python Pandas Tutorial (Part 9): Cleaning Data - Casting Datatypes and Handling Missing Values | Corey Schafer | 31
@read
- Python for Data Analysis, chapters 5, 8 and 10 | https://wesmckinney.com/book/
- Tidy Data, the paper | https://www.jstatsoft.org/article/view/v059i10
- pandas cookbook | https://pandas.pydata.org/docs/user_guide/cookbook.html
@code pandas
### Wide and dirty to long and clean
Months sit across the top, numbers are text with commas, and missing values are written three different ways. Return a tidy table with columns \`station\`, \`month\` and \`riders\`, where \`riders\` is a number and missing rows are gone.
--- start
import pandas as pd

raw = pd.DataFrame({
    "Station ": [" Chinook", "Brentwood ", "Dalhousie", "Sunnyside"],
    "Jan": ["12,400", "9,100", "n/a", "4,050"],
    "Feb": ["11,950", "-", "7,300", "4,200"],
    "Mar": ["13,010", "9,870", "7,450", ""],
})

def tidy(raw):
    # your turn: clean the column name, melt, turn text into numbers, drop the gaps
    return raw

print(tidy(raw))
--- check
t = tidy(raw)
ok(list(t.columns) == ["station", "month", "riders"], "The columns are station, month, riders")
ok(len(t) == 9, "Three gaps are gone, nine rows are left")
ok(t.riders.sum() == 79330, "The riders add up")
ok("Chinook" in set(t.station) and "Brentwood" in set(t.station), "Station names have no stray spaces")
--- answer
import pandas as pd

raw = pd.DataFrame({
    "Station ": [" Chinook", "Brentwood ", "Dalhousie", "Sunnyside"],
    "Jan": ["12,400", "9,100", "n/a", "4,050"],
    "Feb": ["11,950", "-", "7,300", "4,200"],
    "Mar": ["13,010", "9,870", "7,450", ""],
})

def tidy(raw):
    return (raw
            .rename(columns=lambda c: c.strip().lower() if "station" in c.lower() else c)
            .melt(id_vars="station", var_name="month", value_name="riders")
            .assign(station=lambda d: d.station.str.strip(),
                    riders=lambda d: pd.to_numeric(d.riders.str.replace(",", ""), errors="coerce"))
            .dropna(subset=["riders"])
            .reset_index(drop=True))

print(tidy(raw))
@code pandas numpy
### One row per trip, compared with its own line
Add a column \`extra\`: how many minutes later each trip was than the median trip on the same line. Then return the three trips with the largest \`extra\`. No loops.
--- start
import pandas as pd, numpy as np
rng = np.random.default_rng(7)
trips = pd.DataFrame({"trip": range(300), "line": rng.choice(["Red", "Blue", "MAX"], 300)})
trips["late"] = rng.normal(3, 2, 300) + trips.line.map({"Red": 0, "Blue": 4, "MAX": 9})

def worst(trips, n=3):
    out = trips.copy()
    out["extra"] = 0.0          # your turn: use groupby(...).late.transform(...)
    return out.head(n)          # your turn: the n largest

print(worst(trips))
--- check
w = worst(trips)
med = trips.groupby("line").late.median()
ok(len(w) == 3 and list(w.extra) == sorted(w.extra, reverse=True), "Three trips, largest first")
ok(all(abs(r.late - med[r.line] - r.extra) < 1e-9 for r in w.itertuples()), "extra is measured against each trip's own line")
ok(w.extra.min() >= (trips.late - trips.line.map(med)).nlargest(3).min() - 1e-9, "They really are the worst three")
ok("extra" not in trips.columns, "The original table was left alone")
--- answer
import pandas as pd, numpy as np
rng = np.random.default_rng(7)
trips = pd.DataFrame({"trip": range(300), "line": rng.choice(["Red", "Blue", "MAX"], 300)})
trips["late"] = rng.normal(3, 2, 300) + trips.line.map({"Red": 0, "Blue": 4, "MAX": 9})

def worst(trips, n=3):
    out = trips.copy()
    out["extra"] = out.late - out.groupby("line").late.transform("median")
    return out.nlargest(n, "extra")

print(worst(trips))
@code pandas
### Catch the join that doubles your rows
\`stops\` has a repeated id, so a plain merge invents trips. Write \`safe_join\`: keep one row per stop, keep every trip, and return the joined table together with the number of trips whose stop is unknown.
--- start
import pandas as pd
trips = pd.DataFrame({"trip": [1, 2, 3, 4, 5], "stop_id": ["A", "B", "B", "C", "Z"]})
stops = pd.DataFrame({"stop_id": ["A", "B", "B", "C"], "name": ["Chinook", "Heritage", "Heritage", "Anderson"]})
print("a plain merge gives", len(trips.merge(stops, on="stop_id")), "rows from", len(trips), "trips")

def safe_join(trips, stops):
    joined = trips.merge(stops, on="stop_id")     # your turn
    unknown = 0                                   # your turn
    return joined, unknown

print(safe_join(trips, stops))
--- check
j, u = safe_join(trips, stops)
ok(len(j) == 5 and sorted(j.trip) == [1, 2, 3, 4, 5], "Five trips in, five trips out")
ok(u == 1, "One trip has an unknown stop")
ok(j.loc[j.trip == 3, "name"].iloc[0] == "Heritage", "The names landed on the right trips")
--- answer
import pandas as pd
trips = pd.DataFrame({"trip": [1, 2, 3, 4, 5], "stop_id": ["A", "B", "B", "C", "Z"]})
stops = pd.DataFrame({"stop_id": ["A", "B", "B", "C"], "name": ["Chinook", "Heritage", "Heritage", "Anderson"]})
print("a plain merge gives", len(trips.merge(stops, on="stop_id")), "rows from", len(trips), "trips")

def safe_join(trips, stops):
    one = stops.drop_duplicates("stop_id")
    joined = trips.merge(one, on="stop_id", how="left", validate="many_to_one")
    unknown = int(joined.name.isna().sum())
    return joined, unknown

print(safe_join(trips, stops))
@quiz
? You want each sale as a percentage of its store's total, with one row per sale. Which do you use? !
- \`groupby().agg()\`
+ \`groupby().transform()\`
- \`groupby().filter()\`
- \`pivot_table()\`
> transform returns one value per original row, so you can divide straight away.
? A left join of 1,000 orders to a customers table returns 1,040 rows. Why? !
- 40 orders have no customer
+ Some customer ids appear more than once in the customers table
- Left joins always add rows
- 40 customers have no orders
> A left join keeps every order and repeats it for each matching customer row. Extra rows mean the key isn't unique on the right side.
? Which layout is easiest to filter, group and chart in code?
+ One row per station per month
- One row per station, one column per month
- One sheet per month
- One row per month, one column per station
> Each row is one observation and each column one variable. Grouping, filtering and plotting all expect that shape.
? \`pd.to_numeric(col, errors="coerce")\` turns "n/a" into what?
- 0
- An error
+ A missing value
- The text "n/a"
> Count the missing values before and after. If coerce wiped out half the column, you want to know.
? What's the main reason to avoid \`iterrows\`?
- It changes the data
+ It handles one row at a time in slow Python
- It only works on numbers
- It was removed from pandas
> Every step of the loop builds a row object in Python. Column operations do the same work in compiled code.
@back
What makes a table tidy, and why does it save you work later?
> Each row is one observation and each column is one thing you measured. Then every tool works the same way: filter picks rows, group summarizes them, and a chart maps columns to axes. If months are columns, I have to reshape before I can do anything.
`);

mod(String.raw`
1.2 | Algorithms, the useful parts
@try
You have 10,000 ids and check each against a list of another 10,000. How many comparisons could that take?
- About 10,000 :: That would need each check to be instant. In a list, each check may walk the whole list.
- About 20,000 :: That's how many ids there are, not how many comparisons.
+ About 100 million :: 10,000 × 10,000. Put the second list in a set and it's back to about 10,000.
@idea
You don't need competitive programming. You need to look at code and know whether it'll finish.

### Count the loops
{{Big O::How the work grows as the input grows, ignoring constants. O(n²) means ten times the data takes a hundred times the work.}} says how work grows with size. Read it off the code:

| Shape | Cost | At a million rows |
| Look up in a dict or set | $O(1)$ | Instant |
| Binary search in sorted data | $O(\log n)$ | 20 steps |
| One loop | $O(n)$ | A million steps |
| Sort | $O(n \log n)$ | 20 million |
| A loop inside a loop | $O(n^2)$ | A trillion |

When something takes for ever, you've usually got the last row by accident: \`if x in some_list\` inside a loop, or adding to a DataFrame one row at a time.

### Four tools that cover most cases
1. **Hashing.** A dict or set finds an item in one step. Any "have I seen this before?" or "match these two lists" problem starts here.
2. **Sorting.** Once data is sorted, duplicates sit side by side and searches are quick. Many hard problems turn easy after a sort.
3. **Vectorizing.** The same $O(n)$, but in compiled code over a block of memory. Often 50 to 100 times faster than a Python loop.
4. **Remembering.** If you compute the same thing twice, store it. In Python, that's \`@functools.cache\`. Build an answer from stored smaller answers and you have {{dynamic programming::Solving a big problem by solving overlapping small ones once each and storing the results.}}.

### Memory counts too
An array of a million \`float64\` numbers takes 8 MB. A Python list of the same numbers takes about 32 MB, scattered around. And a table of all pairs of 50,000 rows takes 20 GB, which is why many clustering methods die on big data.

### Measure, then fix
Guessing which line is slow rarely works. In a notebook, \`%timeit\` times one line and \`%prun\` shows where the time goes. Time it at 1,000 rows, then 10,000. If ten times the data takes a hundred times as long, you've found an $O(n^2)$.
@play growth
Four ways to go through a list of n items, on a computer that does ten million small steps a second.
? One loop over a hundred million items takes 10 seconds. How long does a loop inside a loop take?
- About 20 seconds :: That would be two loops, one after the other. Inside each other, they multiply.
- About a day :: Much longer. It does a hundred million steps for each of a hundred million items.
+ More than 30 years :: A hundred million times a hundred million steps. No faster computer saves you from that.
= Go up to a hundred million items :: s1>=8
= Find the size where the loop inside a loop takes 2 minutes :: s1=4.5
> With small lists you can't tell the four apart. That's why slow code gets through testing and falls over with real data. About 30,000 items is where a loop inside a loop starts to hurt.
@watch
- 6V3xcziRM-c | [DSCI 512] Big O Notation | Mike Gelbart | 60
- EYc2S3KweHs | [DSCI 512] Searching, Sorting, and Hash Tables | Mike Gelbart | 57
@read
- UBC lecture notes, algorithms and data structures | https://github.com/UBC-MDS/DSCI_512_alg-data-struct
- Problem Solving with Algorithms and Data Structures, a free book | https://runestone.academy/ns/books/published/pythonds3/index.html
- What costs what in Python | https://wiki.python.org/moin/TimeComplexity
@code
### Slow, then fast
\`slow\` finds the first pair of trips whose fares add up to a target. It's correct and hopeless: 20,000 fares would take minutes. Write \`fast\` with one loop and a dict.
--- start
import random, time
random.seed(1)

def slow(fares, target):
    for i in range(len(fares)):
        for j in range(i):
            if fares[i] + fares[j] == target:
                return (j, i)
    return None

def fast(fares, target):
    seen = {}                        # fare -> position
    for i, f in enumerate(fares):
        pass                         # your turn: is (target - f) already in seen?
    return None

print(slow([4, 9, 2, 7], 11), fast([4, 9, 2, 7], 11))
--- check
import random, time
ok(fast([4, 9, 2, 7], 11) == (1, 2), "Finds the pair at positions 1 and 2")
ok(fast([5, 5], 10) == (0, 1) and fast([5], 10) is None, "Two equal fares count as a pair, one fare on its own doesn't")
big = [random.randrange(1, 10**9) * 2 for _ in range(200000)]
t = time.perf_counter(); r = fast(big, 1); s = time.perf_counter() - t
ok(r is None and s < 2, "Searches 200,000 fares in " + str(round(s, 2)) + " s")
--- answer
import random, time
random.seed(1)

def slow(fares, target):
    for i in range(len(fares)):
        for j in range(i):
            if fares[i] + fares[j] == target:
                return (j, i)
    return None

def fast(fares, target):
    seen = {}                        # fare -> position
    for i, f in enumerate(fares):
        if target - f in seen:
            return (seen[target - f], i)
        seen.setdefault(f, i)
    return None

print(slow([4, 9, 2, 7], 11), fast([4, 9, 2, 7], 11))
@code numpy
### No loop at all
For every passenger, how long until the next bus? Both lists are in minutes after midnight and the buses are sorted. The loop version looks at every bus for every passenger. Do it with \`np.searchsorted\`, which runs a binary search for all of them at once.
--- start
import numpy as np, time
rng = np.random.default_rng(0)
buses = np.sort(rng.uniform(300, 1440, 5000))
people = rng.uniform(300, 1400, 200000)

def wait_slow(people, buses):
    return np.array([buses[buses >= p].min() - p for p in people])

def wait_fast(people, buses):
    # your turn: np.searchsorted(buses, people) gives the position of the next bus
    return np.zeros(len(people))

print(wait_slow(people[:3], buses), wait_fast(people[:3], buses))
--- check
import numpy as np, time
people2 = people[people < buses[-1]]
ok(np.allclose(wait_fast(people2[:300], buses), wait_slow(people2[:300], buses)), "Same answers as the slow version")
t = time.perf_counter(); w = wait_fast(people2, buses); s = time.perf_counter() - t
ok(len(w) == len(people2) and s < 1, "200,000 passengers in " + str(round(s, 3)) + " s")
--- answer
import numpy as np, time
rng = np.random.default_rng(0)
buses = np.sort(rng.uniform(300, 1440, 5000))
people = rng.uniform(300, 1400, 200000)

def wait_slow(people, buses):
    return np.array([buses[buses >= p].min() - p for p in people])

def wait_fast(people, buses):
    return buses[np.searchsorted(buses, people)] - people

print(wait_slow(people[:3], buses), wait_fast(people[:3], buses))
@quiz
? A script takes 4 seconds on 10,000 rows and 400 seconds on 100,000. What's its cost? !
- $O(n)$
- $O(n \log n)$
+ $O(n^2)$
- $O(2^n)$
> Ten times the data, a hundred times the work.
? You check \`if id in ids\` a million times. What should \`ids\` be? !
- A list
- A sorted list
+ A set
- A string
> A set looks an item up in about one step, whatever its size. \`in\` on a list reads from the start, even when the list is sorted.
? Why is \`df = pd.concat([df, row])\` inside a loop so slow?
+ It copies the whole table every time
- concat sorts the rows
- Rows can't be added to a DataFrame
- pandas checks for duplicates
> Copying 1, then 2, then 3… rows adds up to $n^2$. Collect the rows in a list and build the table once.
? Two versions are both $O(n)$. One is 80 times faster. How?
- One of them must be wrong
+ One runs as compiled code over a block of memory, the other as Python steps
- Big O was measured badly
- The fast one uses less data
> Big O only says how the work grows. The cost of each step can differ a hundredfold, and compiled code over one block of memory has a small one.
? You need all pairwise distances between 100,000 points as \`float64\`. Roughly how much memory?
- 80 MB
- 800 MB
- 8 GB
+ 80 GB
> 100,000² × 8 bytes. Use a method that never builds the full table.
@back
Your colleague's script has been running for three hours. How would you find out whether it'll ever finish?
> I'd time it on 1,000 rows and on 10,000. If the time grows about ten times, I can multiply up and tell them when it'll end. If it grows a hundred times, there's a loop inside a loop, and I'd look for a list being searched over and over and swap it for a set or a merge.
`);

mod(String.raw`
1.3 | The maths under the models
@try
The gradient of the loss points in one direction. Which?
+ Steepest uphill :: Yes. That's why training subtracts it.
- Straight to the lowest point :: If it did, training would take one step.
- Steepest downhill :: The opposite. That's why there's a minus sign in the update.
@idea
Slow down here. This is the module that makes the later ones easy.

### A table is a matrix
Put your data in a matrix $X$: one row per example, one column per feature. Put a weight for each column in a vector $w$. Then

$$\hat y = Xw$$

is every prediction at once. Each prediction is a {{dot product::Multiply two lists of numbers pairwise and add up. It's large when both point the same way.}}: multiply the row by the weights and add. A dot product also measures how alike two vectors are, which is what search, recommenders and attention all use.

Two ways to picture a matrix: as rows of data, or as a machine that moves points. It stretches, turns and squashes space. If it squashes a dimension flat, you can't undo it. That's a matrix with no inverse, and in data it means two columns say the same thing.

### Slopes
A derivative is the answer to "if I nudge this, how much does that change?" With many weights, collect the slopes in one vector, the {{gradient::All the slopes together, one per weight. It points in the direction of steepest increase.}}. For squared error,

$$L(w) = \frac1n\lVert Xw - y\rVert^2 \qquad \nabla L = \frac2n X^T(Xw - y)$$

Read it: compute the misses, then ask each column how much it lines up with them. If a column still lines up with the misses, its weight should move.

### The chain rule
If $y$ depends on $u$ and $u$ depends on $x$, multiply the slopes:

$$\frac{dy}{dx} = \frac{dy}{du}\cdot\frac{du}{dx}$$

Backpropagation, which trains every neural network, is this rule applied from the last layer to the first. That's module 6.1.

### Where losses come from
Why squares? Suppose the misses are bell-shaped. The weights that make your data most probable, the {{maximum likelihood::Choosing the parameters under which the data you actually saw would have been most probable.}} answer, are exactly the ones with the smallest squared error. For yes/no outcomes the same argument gives log loss:

$$-\frac1n\sum_i\big[y_i\log p_i + (1-y_i)\log(1-p_i)\big]$$

Being sure and wrong costs a lot, because $\log$ of a number near zero is hugely negative.

### Setting the slope to zero
At the bottom of the valley the gradient is zero. Solve $X^T(Xw-y)=0$ and you get the normal equations, $X^TXw = X^Ty$. For a small table, that's the whole of linear regression. When it's too big or the loss is a different shape, you walk down instead.
@play line
The dots stay where they are. You move the line. The thin sticks show how far off it is at each dot.
? How will you know you've found the best line?
- It goes through as many dots as possible :: A line can hit two dots and miss all the others by a lot.
- Half of the dots are above it, half below :: Plenty of bad lines do that too. Try one that crosses the dots at a right angle.
+ The squared misses add up to the least :: That one number is what “best” means here. Everything else follows from it.
= By hand, get the error below 0.30 :: n1<0.3
= Put both sliders somewhere silly, then let “100 steps” walk it back :: b2>=1 & n1<0.3
> You've just trained a model. The two hints are the slopes of the error: they say which way to turn each slider. The computer does the same, only with more sliders.
@watch
- fNk_zzaMoSs | Vectors – Chapter 1, Essence of linear algebra | 3Blue1Brown | 9
- kYB8IZa5AuE | Linear transformations and matrices – Chapter 3, Essence of linear algebra | 3Blue1Brown | 10
- LyGKycYT2v0 | Dot products and duality – Chapter 9, Essence of linear algebra | 3Blue1Brown | 14
- PFDu9oVAE-g | Eigenvectors and eigenvalues – Chapter 14, Essence of linear algebra | 3Blue1Brown | 17
- WUvTyaaNkzM | The essence of calculus | 3Blue1Brown | 17
- YG15m2VwSjA | Visualizing the chain rule and product rule – Chapter 4, Essence of calculus | 3Blue1Brown | 15
@read
- Mathematics for Machine Learning, chapters 2, 5 and 7 | https://mml-book.github.io/
- The Matrix Calculus You Need for Deep Learning | https://explained.ai/matrix-calculus/
- Immersive linear algebra, a free interactive book | https://immersivemath.com/ila/
@code numpy
### Least squares three ways
Same data, same answer, three routes. Fill in the formula, the library call and the walk downhill.
--- start
import numpy as np
rng = np.random.default_rng(1)
X = np.column_stack([np.ones(200), rng.normal(size=(200, 2))])     # a column of ones gives the intercept
y = X @ np.array([4.0, 2.5, -1.0]) + rng.normal(0, 0.5, 200)

def by_formula(X, y):
    return np.zeros(3)        # your turn: solve X'X w = X'y with np.linalg.solve

def by_library(X, y):
    return np.zeros(3)        # your turn: np.linalg.lstsq(X, y, rcond=None)[0]

def by_walking(X, y, rate=0.1, steps=500):
    w = np.zeros(X.shape[1])
    for _ in range(steps):
        grad = np.zeros(3)    # your turn: 2/n * X'(Xw - y)
        w = w - rate * grad
    return w

for f in (by_formula, by_library, by_walking):
    print(f.__name__, np.round(f(X, y), 3))
--- check
import numpy as np
best = np.linalg.lstsq(X, y, rcond=None)[0]
ok(np.allclose(by_formula(X, y), best), "The formula gives the least-squares answer")
ok(np.allclose(by_library(X, y), best), "So does the library")
ok(np.allclose(by_walking(X, y), best, atol=1e-3), "And so does walking downhill")
--- answer
import numpy as np
rng = np.random.default_rng(1)
X = np.column_stack([np.ones(200), rng.normal(size=(200, 2))])     # a column of ones gives the intercept
y = X @ np.array([4.0, 2.5, -1.0]) + rng.normal(0, 0.5, 200)

def by_formula(X, y):
    return np.linalg.solve(X.T @ X, X.T @ y)

def by_library(X, y):
    return np.linalg.lstsq(X, y, rcond=None)[0]

def by_walking(X, y, rate=0.1, steps=500):
    w = np.zeros(X.shape[1])
    for _ in range(steps):
        grad = 2 / len(y) * X.T @ (X @ w - y)
        w = w - rate * grad
    return w

for f in (by_formula, by_library, by_walking):
    print(f.__name__, np.round(f(X, y), 3))
@code numpy
### Check a gradient without trusting yourself
Everyone gets a gradient wrong sometimes. The cure: nudge each weight by a tiny amount, measure the change in loss, and compare. Write \`numeric\`, then fix the gradient of the log loss, which has a mistake in it.
--- start
import numpy as np
rng = np.random.default_rng(2)
X, y = rng.normal(size=(50, 3)), rng.integers(0, 2, 50)

def loss(w):
    p = 1 / (1 + np.exp(-X @ w))
    return -np.mean(y * np.log(p) + (1 - y) * np.log(1 - p))

def gradient(w):
    p = 1 / (1 + np.exp(-X @ w))
    return X.T @ (y - p) / len(y)        # your turn: one thing here is wrong

def numeric(f, w, h=1e-5):
    g = np.zeros_like(w)
    for i in range(len(w)):
        pass                             # your turn: (f(w + step) - f(w - step)) / (2h), nudging only weight i
    return g

w = np.array([0.3, -0.2, 0.5])
print("yours  ", np.round(gradient(w), 4))
print("numeric", np.round(numeric(loss, w), 4))
--- check
import numpy as np
ok(np.allclose(numeric(lambda v: np.sum(v ** 2), np.array([1.0, 2.0])), [2, 4], atol=1e-4), "The slope of w squared is 2w")
ok(np.allclose(gradient(w), numeric(loss, w), atol=1e-6), "Your gradient agrees with the numeric one")
--- answer
import numpy as np
rng = np.random.default_rng(2)
X, y = rng.normal(size=(50, 3)), rng.integers(0, 2, 50)

def loss(w):
    p = 1 / (1 + np.exp(-X @ w))
    return -np.mean(y * np.log(p) + (1 - y) * np.log(1 - p))

def gradient(w):
    p = 1 / (1 + np.exp(-X @ w))
    return X.T @ (p - y) / len(y)        # prediction minus truth, not the other way round

def numeric(f, w, h=1e-5):
    g = np.zeros_like(w)
    for i in range(len(w)):
        step = np.zeros_like(w)
        step[i] = h
        g[i] = (f(w + step) - f(w - step)) / (2 * h)
    return g

w = np.array([0.3, -0.2, 0.5])
print("yours  ", np.round(gradient(w), 4))
print("numeric", np.round(numeric(loss, w), 4))
@quiz
? $X$ has 500 rows and 12 columns. What shape is $w$ in $Xw$? !
- 500 numbers
+ 12 numbers
- 500 × 12
- 1 number
> There's one weight per column, so that each row times $w$ gives one prediction. The result, $Xw$, has 500 numbers.
? At the current weights, the slope of the loss for weight 3 is −4. What should training do to weight 3? !
+ Increase it
- Decrease it
- Leave it alone
- Set it to zero
> A negative slope means raising the weight lowers the loss.
? $X^TX$ has no inverse. What does that usually mean about your data?
- Too many rows
+ Some columns are combinations of others
- The target has missing values
- The data is not normal
> If one column can be built from the others, many sets of weights fit equally well, and there's no single answer to solve for.
? A model says 0.01 and the truth is yes. Another says 0.4. Which gets the bigger log loss?
+ The first, by a lot
- The second
- They're equal, both are wrong
- Neither gets any
> $-\log(0.01) = 4.6$, against $-\log(0.4) = 0.9$.
? Why do we get squared error when we assume bell-shaped misses?
- Because squares are easy to differentiate
+ Because the log of the bell curve is a negative square, so the most likely fit has the smallest squares
- Because the bell curve has no outliers
- It's a coincidence
> Most likely means the largest product of bell curves. Take the log and each becomes minus a squared miss, so maximizing one is minimizing the other.
? $y = 3u$ and $u = x^2$. What's $dy/dx$ at $x = 2$?
- 6
+ 12
- 3
- 4
> $3 \times 2x = 6x = 12$.
@back
Explain a gradient to someone who hikes but has never done calculus.
> You're on a hillside in fog and can only feel the ground under your feet. The gradient is an arrow pointing straight up the steepest part, and its length is how steep it is. To get down, step the other way, feel again and repeat. Training a model is that walk, with one direction for every number in the model.
`);

mod(String.raw`
1.4 | Probability and inference
@try
A test comes back with $p = 0.04$. What does that mean?
- There's a 4% chance the result is a fluke :: That's what everyone wants it to mean. It needs an extra ingredient: how likely an effect was before you looked.
+ If there were no effect, you'd see data this extreme 4% of the time :: Right. It's a statement about the data, assuming nothing is going on.
- There's a 96% chance the effect is real :: Same trap from the other side.
@idea
This is a review of DATA 602. If the quiz goes well, move on.

### One idea behind all of it
You have one sample. Imagine drawing thousands. Your estimate would bounce around, and the size of the bounce is the {{standard error::How much an estimate would vary from sample to sample. For an average, it's the spread of the data divided by the square root of the sample size.}}:

$$SE = \frac{s}{\sqrt n}$$

Everything else is built on it. A 95% interval is roughly the estimate ± 2 standard errors. A test statistic is how many standard errors you are from "nothing going on". And because of the square root, halving your uncertainty takes four times the data.

### What an interval promises
Of all the 95% intervals you'll ever compute, about 95% will contain the truth. This one either does or doesn't. Report the interval, not only the p-value: "between 0.1 and 4.2 minutes faster" tells people whether it matters.

### Which test?
| You're comparing | Numbers | Counts or yes/no |
| One group with a fixed value | One-sample t | One-proportion z |
| Two separate groups | Two-sample t (Welch) | Two-proportion z, chi-squared |
| The same people twice | Paired t | McNemar |
| Three or more groups | ANOVA | Chi-squared |
| Two numeric columns | Correlation, regression | |

If the sample is small and lopsided, use a {{permutation test::Shuffle the group labels many times and see how often a difference as large as yours appears by chance.}} instead. It needs no bell curve.

### The bootstrap
No formula for the uncertainty of a median, or of anything odd? Resample your own data with replacement a few thousand times, compute the thing each time, and take the middle 95%. It's the most useful trick in this module.

### Four ways to fool yourself
- Test twenty things at 5% and one will "work". Correct for it, or treat it as a hint.
- "Not significant" isn't "no effect". You may simply have had too little data.
- Significant isn't important. With a million rows, everything is significant.
- Rows that aren't independent, such as ten readings from the same patient, make every interval too narrow.
@play ci
Fifty researchers each ask 20 people and report a range that should hold the true average, with 95% confidence. Each line is one range.
# 0 | 25 | 1 | 2.5 | 1 | {} of 50 | 2 or 3 of 50
? How many of the 50 ranges will miss the truth?
= Draw 50 more, five times :: b1>=5
= Now let each of them ask 80 people or more :: s1>=80
> With 95%, about 1 in 20 misses. Asking more people makes the ranges shorter, but just as many miss. The 95% is a promise about the method, and it's the same for every sample size.
@watch
- YAlJCEDH2uY | The Central Limit Theorem, Clearly Explained!!! | StatQuest | 7
- TqOeMYtOc1w | Confidence Intervals, Clearly Explained!!! | StatQuest | 6
- vemZtEM63GY | p-values: What they are and how to interpret them | StatQuest | 11
- Xz0x-8-cgaQ | Bootstrapping Main Ideas!!! | StatQuest | 9
@read
- Your own DATA Toolkit | https://mahmedkpk.github.io/Data_602_stats_toolkit/
- Statistics 110, Harvard lectures | https://www.youtube.com/playlist?list=PL2SOU6wwxB0uwwH80KTQ6ht66KWxbzTIo
- The ASA's statement on p-values | https://www.tandfonline.com/doi/full/10.1080/00031305.2016.1154108
@code numpy
### The two tools that always work
Write a bootstrap interval for any statistic, and a permutation test for the difference between two groups. Waiting times are lopsided, so the textbook formulas are shaky here.
--- start
import numpy as np
rng = np.random.default_rng(0)
before = rng.exponential(12, 60)
after = rng.exponential(8, 60)

def bootstrap(x, stat, times=4000):
    draws = []
    for _ in range(times):
        sample = x                     # your turn: len(x) values from x, with replacement
        draws.append(stat(sample))
    return np.quantile(draws, [0.025, 0.975])

def permutation(a, b, times=4000):
    """Share of shuffles with a gap in averages at least as large as the real one, in either direction."""
    real = abs(a.mean() - b.mean())
    both, hits = np.concatenate([a, b]), 0
    for _ in range(times):
        mixed = rng.permutation(both)
        gap = 0                        # your turn: split mixed into two groups of the original sizes
        hits += gap >= real
    return hits / times

print("median wait before:", np.median(before).round(1), "interval", bootstrap(before, np.median).round(1))
print("p for the difference:", permutation(before, after))
--- check
import numpy as np
lo, hi = bootstrap(before, np.median)
ok(lo < np.median(before) < hi and 2 < hi - lo < 14, "The interval surrounds the median and has a sensible width")
l, h = bootstrap(np.arange(100.0), np.mean)
ok(abs((h - l) - 4 * 28.9 / 10) < 1.6, "For an average it agrees with the formula, about 4 standard errors wide")
ok(permutation(before, before + 0.0) > 0.9, "Two identical groups are never surprising")
ok(permutation(np.zeros(20), np.ones(20)) < 0.01, "Two completely different groups are")
--- answer
import numpy as np
rng = np.random.default_rng(0)
before = rng.exponential(12, 60)
after = rng.exponential(8, 60)

def bootstrap(x, stat, times=4000):
    draws = []
    for _ in range(times):
        sample = rng.choice(x, size=len(x), replace=True)
        draws.append(stat(sample))
    return np.quantile(draws, [0.025, 0.975])

def permutation(a, b, times=4000):
    """Share of shuffles with a gap in averages at least as large as the real one, in either direction."""
    real = abs(a.mean() - b.mean())
    both, hits = np.concatenate([a, b]), 0
    for _ in range(times):
        mixed = rng.permutation(both)
        gap = abs(mixed[:len(a)].mean() - mixed[len(a):].mean())
        hits += gap >= real
    return hits / times

print("median wait before:", np.median(before).round(1), "interval", bootstrap(before, np.median).round(1))
print("p for the difference:", permutation(before, after))
@quiz
? Commute times of 40 people, before and after a new train line. Which test? !
- Two-sample t
+ Paired t
- Chi-squared
- ANOVA
> Same people twice. Work with each person's difference.
? You want an interval half as wide. How much more data do you need? !
- Twice as much
+ Four times as much
- Half as much again
- Ten times as much
> The width shrinks with the square root of the sample size, so half the width takes four times the data.
? Share of buses late on Monday against Tuesday. Which test?
- Two-sample t
+ Two-proportion z
- Paired t
- Correlation
> Each bus is late or it isn't, so you compare two shares from two separate groups. The t-tests compare averages.
? Average response time in four city quadrants. Which test?
- Six t-tests
+ ANOVA
- Two-proportion z
- One-sample t
> Six separate t-tests give you six chances to be fooled. Test once, then look at pairs with a correction.
? Is the average fill of these bottles really 500 ml? Which test?
+ One-sample t
- Paired t
- Two-sample t
- Chi-squared
> You have one group and a fixed number to compare it with. Paired and two-sample tests need a second set of measurements.
? Does choice of travel mode depend on age group? Which test?
- ANOVA
- Correlation
+ Chi-squared
- Paired t
> Two categories, one table of counts.
? 14 lopsided delivery times against 11 from another firm. What's safest?
- z-test
+ Permutation test
- ANOVA
- Treat them as paired
> With samples this small and lopsided, the formulas behind t and z can't be trusted. A permutation test only shuffles the labels and needs no bell shape.
? You need an interval for the 90th percentile of wait times. How?
- Mean ± 2 standard errors
+ Bootstrap it
- It can't be done
- Use a t-table
> The simple formulas are for averages. The bootstrap works for almost any number: resample the data, take the 90th percentile each time, and look at the spread.
? With 2 million rows, a colour change lifts clicks from 3.10% to 3.12%, $p = 0.01$. What do you say?
- Ship it, it's significant
- It's a fluke
+ It's probably real and probably too small to care about
- Collect more data
> A huge sample makes tiny differences significant. Significant only says it's probably not zero. The size, 0.02 points, says whether it matters.
? You took 10 readings from each of 6 patients and ran a t-test on 60 rows. What's wrong?
- Nothing
- Too few readings
+ The rows aren't independent, so the test thinks it has far more evidence than it does
- You needed a z-test
> Ten readings from one patient resemble each other. You have 6 independent people, so average per patient first, or use a model that knows about patients.
@back
Your manager reads "$p = 0.03$" as "97% sure it works". Set them straight, kindly.
> It means that if the change did nothing at all, we'd still see a gap this big about 3 times in 100. That's a decent hint that something's going on, but it doesn't tell us how likely the change is to work, or how much. The interval does more: it says the gain is probably somewhere between half a minute and four minutes.
`);

mod(String.raw`
1.5 | Regression
@try
In a model of house prices, the weight on number of bedrooms is negative. How can that be?
- The model is broken :: Check the data, but there's a plain reason.
- People dislike bedrooms :: Not on their own.
+ Floor area is also in the model, so more bedrooms means smaller rooms :: Yes. Each weight describes a change while everything else in the model stands still.
@idea
A review of DATA 603, with the parts people get wrong in interviews.

### Reading a weight
$$\text{price} = b_0 + b_1\cdot\text{area} + b_2\cdot\text{bedrooms} + \text{noise}$$

$b_2$ is the difference in average price between two homes with the same area and one more bedroom. "Holding the rest fixed" is the whole meaning. Add or remove a column and every other weight can change, even its sign.

Some shapes worth knowing:

- If $y$ is logged, a weight of 0.05 means roughly 5% more per unit.
- If both are logged, it's a percentage per percent.
- An {{interaction::A product of two columns. It lets the effect of one depend on the value of the other.}} lets one effect depend on another: a garage may be worth more in the suburbs.
- A category becomes several 0/1 columns, each compared with the level you left out.

### Assumptions, in order of importance
1. **The right question.** The columns and rows match what you're asking.
2. **The shape is right.** Plot what's left over against the predictions. A curve means you missed something.
3. **Rows are independent.** Repeated people or days in sequence break this.
4. **Even spread.** If the leftovers fan out, the weights are fine but the intervals aren't. Use robust standard errors: \`fit(cov_type="HC3")\`.
5. **Bell-shaped leftovers.** Matters least, and mostly in small samples.

### Points with too much pull
A point far out on $x$ has {{leverage::How far a row sits from the others on the input side. High leverage gives a row the power to swing the line.}}. If it's also off the line, it drags the whole fit. Look for it, find out what it is, and report the fit with and without. Don't delete it because it's inconvenient.

### Yes/no outcomes
Logistic regression puts a line on the log-odds:

$$\log\frac{p}{1-p} = b_0 + b_1x$$

Then $e^{b_1}$ is an {{odds ratio::How many times the odds are multiplied for a one-unit increase. Odds of 3 to 1 mean a probability of 75%.}}. An odds ratio of 2 doesn't double the probability: from 50% it goes to 67%, from 1% to about 2%. Tell people probabilities.

### Two jobs, two mindsets
To explain, choose columns by thinking about cause, and care about the weights. To predict, choose whatever lowers error on new data, and ignore the weights. Most confused regressions are trying to do both.
@play leverage
Fourteen dots follow a line. The big dot is yours, and you can put it anywhere.
? You lift the big dot far above the line. Where does it tilt the line the most?
- In the middle :: There it lifts the whole line a little, and hardly tilts it.
+ Far out at the edge :: The further out, the longer the lever.
- It's the same everywhere :: Only the height counts for how wrong it is. For the tilt, the place counts too.
= Put it high up in the middle :: x>=3 & x<=5.5 & y>=7
= Put it high up at the right edge :: x>=9 & y>=7
> One strange row at the edge of your data can turn a whole result. So plot the data before you trust a slope, and look at the rows that are far out.
@watch
- vCHtY6Me5FI | Statistical Learning: 3.1 Simple linear regression | Stanford Online | 13
- yIYKR4sgzI8 | Logistic Regression | StatQuest | 8
- ARfXDSkQf1Y | Odds and Log(Odds), Clearly Explained!!! | StatQuest | 11
@read
- Your own DATA Toolkit | https://mahmedkpk.github.io/Data_602_stats_toolkit/
- ISLP, chapters 3 and 4 | https://www.statlearning.com/
- Linear regression, MLU-Explain | https://mlu-explain.github.io/linear-regression/
@code numpy pandas statsmodels
### One model, explained in plain words
The rental data has a hidden twist: being near a train station is worth more for small flats. Fit the model with an interaction between \`near\` and \`area\`, then use it to answer the question in the last function.
--- start
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
rng = np.random.default_rng(3)
n = 500
d = pd.DataFrame({"area": rng.uniform(35, 150, n), "near": rng.integers(0, 2, n)})
d["rent"] = 700 + 11 * d.area + 450 * d.near - 3 * d.near * d.area + rng.normal(0, 90, n)

fit = smf.ols("rent ~ area + near", data=d).fit(cov_type="HC3")      # your turn: add the interaction
print(fit.params.round(1))

def station_premium(area):
    """Extra rent per month for being near a station, for a flat of this area."""
    return fit.params["near"]                                        # your turn

for a in (40, 100, 140):
    print(a, "square metres:", round(station_premium(a)))
--- check
ok(len(fit.params) == 4, "The model has four weights: base, area, near and their product")
ok(abs(station_premium(40) - 330) < 45, "A 40 square metre flat gains about 330 a month")
ok(abs(station_premium(140) - 30) < 45, "A 140 square metre one gains almost nothing")
ok(abs(fit.params.iloc[-1] + 3) < 0.6, "Each extra square metre takes about 3 off the premium")
--- answer
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
rng = np.random.default_rng(3)
n = 500
d = pd.DataFrame({"area": rng.uniform(35, 150, n), "near": rng.integers(0, 2, n)})
d["rent"] = 700 + 11 * d.area + 450 * d.near - 3 * d.near * d.area + rng.normal(0, 90, n)

fit = smf.ols("rent ~ area * near", data=d).fit(cov_type="HC3")      # a * b means a + b + a:b
print(fit.params.round(1))

def station_premium(area):
    """Extra rent per month for being near a station, for a flat of this area."""
    return fit.params["near"] + fit.params["area:near"] * area

for a in (40, 100, 140):
    print(a, "square metres:", round(station_premium(a)))
@code numpy
### Odds into something people understand
A logistic model gives you $b_0 = -4$ and $b_1 = 0.08$ per kilometre for the chance that a bus trip arrives late. Turn it into probabilities and find the distance at which late becomes more likely than not.
--- start
import numpy as np
b0, b1 = -4.0, 0.08

def chance(km):
    return 0.0           # your turn

def odds_ratio(extra_km):
    return 1.0           # your turn: how many times the odds grow

def even_odds():
    return 0.0           # your turn: the distance where the chance is 50%

for km in (10, 30, 50, 70):
    print(km, "km:", round(float(chance(km)), 2))
--- check
import numpy as np
ok(abs(chance(50) - 0.5) < 1e-9 and abs(chance(10) - 0.0392) < 0.001, "Chances run from 4% at 10 km to 50% at 50 km")
ok(abs(odds_ratio(10) - np.exp(0.8)) < 1e-9, "Ten more kilometres multiply the odds by about 2.2")
ok(abs(even_odds() - 50) < 1e-9, "Even odds at 50 km")
ok(abs((chance(60) / (1 - chance(60))) / (chance(50) / (1 - chance(50))) - odds_ratio(10)) < 1e-6, "The odds ratio is the same wherever you start")
--- answer
import numpy as np
b0, b1 = -4.0, 0.08

def chance(km):
    return 1 / (1 + np.exp(-(b0 + b1 * km)))

def odds_ratio(extra_km):
    return np.exp(b1 * extra_km)

def even_odds():
    return -b0 / b1

for km in (10, 30, 50, 70):
    print(km, "km:", round(float(chance(km)), 2))
@quiz
? $\log(\text{price})$ is modelled on age, and the weight is −0.02. What does one more year do? !
- Takes off \$0.02
+ Takes off about 2% of the price
- Takes off 2 log points of \$1,000
- Nothing worth mentioning
> On a log scale, small weights read as percentages: −0.02 is close to −2%. Large ones need the exact version, $e^w - 1$.
? The leftovers form a clear U against the predictions. What does it tell you? !
- An outlier
- The spread is uneven
+ The straight line is missing a curve
- The rows aren't independent
> Leftovers from a good fit look like noise. A U means the line sits too low at both ends and too high in the middle, so add a squared term or a bend.
? An odds ratio of 3 for smokers. The base chance is 1%. What's the smokers' chance?
- 30%
- 33%
+ About 3%
- 4%
> When chances are small, odds and probabilities are nearly the same. At 50%, the same ratio gives 75%.
? You add a column and the weight on advertising flips from + to −. What's going on?
- One of the two fits is a bug
+ The new column was tangled up with advertising, and the weight now means something different
- Advertising stopped working
- You need more decimals
> A weight says what changes when everything else in the model stays fixed. Add a related column and "everything else" changes, so the question does too.
? The leftovers spread out as predictions grow. What do you do?
- Throw away the big ones
- Nothing can be done
+ Use robust standard errors or model the log
- Switch to logistic regression
> The fit itself can be fine while the errors are uneven. Robust standard errors repair the intervals, and a log often evens out the spread.
@back
Someone shows you $R^2 = 0.92$ and says the model is great. What do you ask?
> On new data or the data it was fitted to? Does the leftover plot show a pattern? And what's it for: if it's for prediction, I want the typical error in real units on data it hasn't seen. If it's for explaining, a high $R^2$ says nothing about whether the weights mean what you think.
`);
