mod(String.raw`
1.1 | Python and pandas
@intro
pandas is the Python library that data scientists use most to work with tables. In this lesson you learn how to clean, reshape, group and join tables without writing loops.

You probably know some pandas already. The focus here is on the methods that make your code shorter and faster, and on mistakes that are easy to miss.
@idea
### Work with whole columns
A loop in Python handles one value at a time. pandas can apply an operation to a whole column at once, which is often 100 times faster. If you find yourself writing \`for i, row in df.iterrows()\`, there is almost always a way to do the same thing with columns.

| Instead of | Write |
| A loop with if and else | \`np.where(df.late > 5, "late", "ok")\` or \`np.select\` |
| \`apply\` on text | \`df.name.str.strip().str.lower()\` |
| \`apply\` on dates | \`df.when.dt.hour\` |
| A loop over groups | \`df.groupby("line").late.mean()\` |

### Changing some of the rows
To change only certain rows, use \`.loc\` with a condition and a column name:

\`\`\`
df.loc[df.late > 5, "flag"] = 1
\`\`\`

A common mistake is to write \`df[df.late > 5]["flag"] = 1\`. This creates a new, temporary table, changes that one, and leaves \`df\` as it was.

### Tidy data
A table is {{tidy::Each row is one observation, each column is one variable, and each cell holds one value.}} when each row is one observation and each column is one variable. Most methods in pandas and most chart libraries expect this shape.

Spreadsheets often have a different shape, for example with one column per month. \`melt\` turns such a wide table into a long, tidy one, and \`pivot_table\` does the reverse. As a rule, keep your data long while you work and make it wide only to show it to people.

### Three ways to use groupby
All three start with \`groupby\`. The difference is how many rows you get back.

- \`agg\` returns one row per group. Use it for "the average delay per line".
- \`transform\` returns as many rows as you started with. Use it for "how much later was this trip than the average of its line".
- \`filter\` returns only the rows of groups that meet a condition. Use it for "only lines with at least 100 trips".

### Safe joins
A join can add rows without warning if the key appears more than once in both tables. You can tell pandas what you expect, and it raises an error if the data is different:

\`\`\`
trips.merge(stops, on="stop_id", how="left", validate="many_to_one", indicator=True)
\`\`\`

Count the rows before and after each join. With \`indicator=True\`, rows without a match are marked \`left_only\`, so you can check those too.

### Method chains
You can write several steps as one chain, with one step per line. This is easier to read than many temporary variables.

\`\`\`
late = (trips
        .query("status == 'done'")
        .assign(late=lambda d: (d.actual - d.planned).dt.total_seconds() / 60)
        .groupby("line", as_index=False).agg(trips=("late", "size"), late=("late", "median"))
        .sort_values("late", ascending=False))
\`\`\`

### Large tables
pandas loads the whole table into memory, so it becomes slow with many millions of rows. In that case, load only the columns you need, save your files as Parquet instead of CSV, and try {{DuckDB::A free database that runs inside Python and answers SQL questions directly on CSV and Parquet files.}} or Polars. Lesson 5.1 compares them.
@try
You run \`df[df.late > 5]["flag"] = 1\`. What happens to \`df\`?
- The late rows get the value 1 :: It looks that way, but the change goes into a temporary table.
+ Nothing :: \`df[df.late > 5]\` creates a new table, and only that one is changed. Write \`df.loc[df.late > 5, "flag"] = 1\` instead.
- Every row gets the value 1 :: The filter works. The problem is that the change goes into a temporary table.
@play reshape
This small table shows how many buses ran late. Each row is one bus line on one day, so there are four rows: two lines on two days. With the buttons you can group the table, make it wide or make it long again.
? You group the table by line and add up the late buses. How many rows does the result have?
- One :: You would get one row if you added up everything without groups.
+ Two :: You get one row per group, and there are two lines.
- Four :: Grouping combines all rows of a group into one.
= Select the button that groups the table by line. Count the rows. :: p1=1
= Select the button that makes the table wide. Each day becomes a column. :: p1=2
= Select the button that makes it long again. :: p1=3
> Each operation changes what one row stands for: first a line on one day, then a line, then a day. Before you write the next line of code, say to yourself what one row of your table is. This prevents many mistakes in pandas.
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
### Clean and reshape a table
This table has one column per month, the numbers are text with commas, and missing values are written in three different ways. Return a tidy table with the columns \`station\`, \`month\` and \`riders\`. \`riders\` must be a number, and rows with missing values must be removed.
--- start
import pandas as pd

raw = pd.DataFrame({
    "Station ": [" Chinook", "Brentwood ", "Dalhousie", "Sunnyside"],
    "Jan": ["12,400", "9,100", "n/a", "4,050"],
    "Feb": ["11,950", "-", "7,300", "4,200"],
    "Mar": ["13,010", "9,870", "7,450", ""],
})

def tidy(raw):
    # your code here: clean the column name, melt, convert text to numbers, remove the missing values
    return raw

print(tidy(raw))
--- check
t = tidy(raw)
ok(list(t.columns) == ["station", "month", "riders"], "The columns are station, month, riders")
ok(len(t) == 9, "The three missing values are removed and nine rows remain")
ok(t.riders.sum() == 79330, "The total number of riders is correct")
ok("Chinook" in set(t.station) and "Brentwood" in set(t.station), "The station names contain no extra spaces")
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
### Compare each trip with its own line
Add a column \`extra\` that shows how many minutes later each trip was than the median trip of the same line. Then return the three trips with the largest \`extra\`. Do not use a loop.
--- start
import pandas as pd, numpy as np
rng = np.random.default_rng(7)
trips = pd.DataFrame({"trip": range(300), "line": rng.choice(["Red", "Blue", "MAX"], 300)})
trips["late"] = rng.normal(3, 2, 300) + trips.line.map({"Red": 0, "Blue": 4, "MAX": 9})

def worst(trips, n=3):
    out = trips.copy()
    out["extra"] = 0.0          # your code here: use groupby(...).late.transform(...)
    return out.head(n)          # your code here: the n largest

print(worst(trips))
--- check
w = worst(trips)
med = trips.groupby("line").late.median()
ok(len(w) == 3 and list(w.extra) == sorted(w.extra, reverse=True), "Three trips, largest first")
ok(all(abs(r.late - med[r.line] - r.extra) < 1e-9 for r in w.itertuples()), "extra compares each trip with the median of its own line")
ok(w.extra.min() >= (trips.late - trips.line.map(med)).nlargest(3).min() - 1e-9, "These are the three trips with the largest delay")
ok("extra" not in trips.columns, "The original table has not changed")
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
### A join that does not duplicate rows
In \`stops\`, one id appears twice, so an ordinary merge creates extra trips. Write \`safe_join\`, which keeps one row per stop and every trip. Return the joined table and the number of trips whose stop is unknown.
--- start
import pandas as pd
trips = pd.DataFrame({"trip": [1, 2, 3, 4, 5], "stop_id": ["A", "B", "B", "C", "Z"]})
stops = pd.DataFrame({"stop_id": ["A", "B", "B", "C"], "name": ["Chinook", "Heritage", "Heritage", "Anderson"]})
print("a plain merge gives", len(trips.merge(stops, on="stop_id")), "rows from", len(trips), "trips")

def safe_join(trips, stops):
    joined = trips.merge(stops, on="stop_id")     # write your code here
    unknown = 0                                   # write your code here
    return joined, unknown

print(safe_join(trips, stops))
--- check
j, u = safe_join(trips, stops)
ok(len(j) == 5 and sorted(j.trip) == [1, 2, 3, 4, 5], "The result has all five trips and no duplicates")
ok(u == 1, "One trip has an unknown stop")
ok(j.loc[j.trip == 3, "name"].iloc[0] == "Heritage", "Every trip has the correct stop name")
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
> \`transform\` returns one value for each original row, so you can divide each sale by it directly.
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
> Values that cannot be converted become missing. Count the missing values before and after, so that you notice if there are too many.
? What's the main reason to avoid \`iterrows\`?
- It changes the data
+ It handles one row at a time in slow Python
- It only works on numbers
- It was removed from pandas
> Every step of the loop builds a row object in Python. Column operations do the same work in compiled code.
@back
What makes a table tidy, and why does this shape make your work easier?
> In a tidy table each row is one observation and each column is one variable. Then every tool works in the same way: filters choose rows, groups summarize them, and a chart uses the columns for its axes. If each month has its own column, I have to reshape the table before I can do any of that.
`);

mod(String.raw`
1.2 | Algorithms, the useful parts
@intro
Some code finishes in a second, and other code that does the same job runs for hours. In this lesson you learn how to tell the difference by reading the code, and how to make slow code fast.

You don't need this for programming contests. You need it to know whether your analysis will still finish when the data gets ten times larger.
@idea
### How the work grows
{{Big O::A way to describe how the work grows when the input grows. O(n²) means that ten times more data takes a hundred times more work.}} notation describes how the amount of work grows with the number of items, $n$. You can usually see it in the structure of the code:

| Structure | Cost | Steps for a million rows |
| Looking something up in a dict or set | $O(1)$ | 1 |
| Binary search in sorted data | $O(\log n)$ | 20 |
| One loop | $O(n)$ | 1 million |
| Sorting | $O(n \log n)$ | 20 million |
| A loop inside a loop | $O(n^2)$ | 1 trillion |

When code takes far too long, there is often a hidden loop inside a loop. Two common examples are \`if x in some_list\` inside a loop, because Python searches the whole list each time, and adding rows to a DataFrame one by one, because pandas copies the whole table each time.

### Four ways to make code faster
1. **Use a dict or a set.** Both find an item in one step, however many items they hold. Use them whenever you need to check "have I seen this before?" or match two lists.
2. **Sort the data first.** In sorted data, duplicates are next to each other and searches are fast.
3. **Use whole-column operations.** NumPy and pandas run them in compiled code, which is often 50 to 100 times faster than a Python loop.
4. **Store results you need again.** In Python you can do this by adding \`@functools.cache\` to a function. Solving a large problem from stored solutions of smaller ones is called {{dynamic programming::Solving a large problem by solving smaller, overlapping problems once each and storing their results.}}.

### Memory
Speed is not the only limit. An array of a million decimal numbers takes 8 MB, while a Python list of the same numbers takes about 32 MB. A table with the distance between every pair of 50,000 rows takes 20 GB, which is more than most laptops have. Some clustering methods need such a table, so they don't work on large datasets.

### Measure before you change anything
It is hard to guess which line is slow. In a notebook, \`%timeit\` measures one line, and \`%prun\` shows where the time goes.

To estimate the total time, run your code on 1,000 rows and then on 10,000. If it takes about 10 times longer, the work grows in proportion to the data. If it takes about 100 times longer, there is a loop inside a loop.
@try
You have 10,000 ids and check for each one whether it is in a list of another 10,000. How many comparisons can this take?
- About 10,000 :: This would be true if each check took one step. In a list, Python may have to compare with every item.
- About 20,000 :: This is the number of ids in total, not the number of comparisons.
+ About 100 million :: It is 10,000 times 10,000. If you put the second list in a set, it takes only about 10,000 steps.
@play growth
The figure shows how long four methods take to go through a list of n items, on a computer that does ten million steps per second. Move the slider to change the length of the list.
? One loop over a hundred million items takes 10 seconds. How long does a loop inside a loop take?
- About 20 seconds :: That is the time for two loops after each other. When one loop is inside the other, the steps are multiplied.
- About a day :: It takes much longer than that. For each of the hundred million items, the inner loop does a hundred million steps.
+ More than 30 years :: A hundred million times a hundred million steps is too much for any computer.
= Move the slider to a hundred million items and compare the four times. :: s1>=8
= Find the list length where the loop inside a loop takes about 2 minutes. :: s1=4.5
> With a short list, all four methods are fast, so you don't notice the problem while testing. With about 30,000 items, a loop inside a loop already takes minutes. This is why code can work well in a test and fail with the real data.
@watch
- 6V3xcziRM-c | [DSCI 512] Big O Notation | Mike Gelbart | 60
- EYc2S3KweHs | [DSCI 512] Searching, Sorting, and Hash Tables | Mike Gelbart | 57
@read
- UBC lecture notes, algorithms and data structures | https://github.com/UBC-MDS/DSCI_512_alg-data-struct
- Problem Solving with Algorithms and Data Structures, a free book | https://runestone.academy/ns/books/published/pythonds3/index.html
- What costs what in Python | https://wiki.python.org/moin/TimeComplexity
@code
### Make a slow function fast
\`slow\` finds the first pair of trips whose fares add up to a target. The result is correct, but with 20,000 fares it would take minutes. Write \`fast\` with a single loop and a dict.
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
        pass                         # your code here: is (target - f) already in seen?
    return None

print(slow([4, 9, 2, 7], 11), fast([4, 9, 2, 7], 11))
--- check
import random, time
ok(fast([4, 9, 2, 7], 11) == (1, 2), "Finds the pair at positions 1 and 2")
ok(fast([5, 5], 10) == (0, 1) and fast([5], 10) is None, "Two equal fares are a pair, but a single fare is not")
big = [random.randrange(1, 10**9) * 2 for _ in range(200000)]
t = time.perf_counter(); r = fast(big, 1); s = time.perf_counter() - t
ok(r is None and s < 2, "It searches 200,000 fares in " + str(round(s, 2)) + " s")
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
### Replace a loop with NumPy
For each passenger, calculate how long it takes until the next bus. All times are in minutes after midnight, and the buses are sorted. The loop version compares every passenger with every bus. Use \`np.searchsorted\` instead, which finds the positions for all passengers at once.
--- start
import numpy as np, time
rng = np.random.default_rng(0)
buses = np.sort(rng.uniform(300, 1440, 5000))
people = rng.uniform(300, 1400, 200000)

def wait_slow(people, buses):
    return np.array([buses[buses >= p].min() - p for p in people])

def wait_fast(people, buses):
    # your code here: np.searchsorted(buses, people) gives the position of the next bus
    return np.zeros(len(people))

print(wait_slow(people[:3], buses), wait_fast(people[:3], buses))
--- check
import numpy as np, time
people2 = people[people < buses[-1]]
ok(np.allclose(wait_fast(people2[:300], buses), wait_slow(people2[:300], buses)), "The results are the same as with the slow version")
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
> With ten times more data, it takes a hundred times longer. This is typical for $O(n^2)$.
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
> There are 100,000² distances, and each needs 8 bytes. Choose a method that does not need the full table.
@back
A colleague's script has been running for three hours. How would you find out whether it will ever finish?
> I would run it on 1,000 rows and then on 10,000 rows and compare the times. If the second run takes about ten times longer, I can calculate how long the full dataset needs. If it takes a hundred times longer, there is a loop inside a loop. Then I would look for a list that is searched again and again, and replace it with a set or a join.
`);

mod(String.raw`
1.3 | The maths under the models
@intro
Almost every model in this course uses the same few ideas from mathematics: matrices, slopes and a number that measures how wrong the model is. This lesson explains them, with simple linear regression as the example.

Take your time with this one. If you understand it well, modules 4 and 6 will be much easier.
@idea
### Data as a matrix
Put your data in a matrix $X$ with one row per example and one column per feature. Put one weight per column in a vector $w$. Then

$$\hat y = Xw$$

gives all predictions at once. Each prediction is a {{dot product::Multiply two lists of numbers pair by pair and add up the results. The result is large when both lists point in the same direction.}}: you multiply each value in the row by its weight and add up the results. A dot product also measures how similar two vectors are. Search engines, recommenders and language models all use it for that.

You can also think of a matrix as something that moves points: it can stretch, rotate or flatten space. If it flattens a dimension completely, the step cannot be reversed, and the matrix has no inverse. In data, this happens when one column can be calculated from the others.

### Slopes
A derivative tells you how much a result changes when you change an input a little. A model has many weights, so there is one slope for each. Together they form the {{gradient::A list with one slope per weight. It points in the direction in which the loss increases fastest.}}.

The {{loss::One number that measures how wrong the predictions are. Smaller is better.}} most often used for regression is the mean squared error. This is the loss and its gradient:

$$L(w) = \frac1n\lVert Xw - y\rVert^2 \qquad \nabla L = \frac2n X^T(Xw - y)$$

In words: $Xw - y$ contains the errors. Multiplying by $X^T$ measures, for each column, how strongly the errors go along with that column. If they still do, changing that weight will make the predictions better.

The gradient points in the direction in which the loss increases fastest. Training should reduce the loss, so it moves the weights the opposite way.

### The chain rule
If $y$ depends on $u$, and $u$ depends on $x$, you multiply the slopes:

$$\frac{dy}{dx} = \frac{dy}{du}\cdot\frac{du}{dx}$$

Neural networks are trained with this rule. It is applied from the last layer back to the first, which is called backpropagation. Lesson 6.1 shows how.

### Why the squared error?
Suppose the errors follow a normal distribution, the bell curve. You can then ask which weights make the data you observed most probable. This is called {{maximum likelihood::Choosing the parameters that make the observed data most probable.}}, and the answer is the weights with the smallest squared error.

For yes-or-no outcomes, the same reasoning gives a different loss, the log loss:

$$-\frac1n\sum_i\big[y_i\log p_i + (1-y_i)\log(1-p_i)\big]$$

The log loss becomes very large when the model is confident and wrong, because the logarithm of a number near zero is a large negative number.

### Finding the best weights
At the lowest point of the loss, the gradient is zero. For linear regression you can solve $X^T(Xw-y)=0$ directly. The result is called the normal equations: $X^TXw = X^Ty$.

For large tables and for most other models there is no direct solution. Then you start with any weights and improve them step by step in the direction that reduces the loss.
@try
The gradient of the loss points in one direction. Which one?
+ The direction in which the loss increases fastest :: This is why training subtracts the gradient from the weights.
- Straight to the lowest point :: If it did, training would need only one step.
- The direction in which the loss decreases fastest :: It is the opposite direction, which is why the update has a minus sign.
@play line
You see some data points and a line. Use the two sliders to change the slope and the height of the line. The thin vertical lines show the error at each point.
? How do you know that you have found the best line?
- It goes through as many points as possible :: A line can go through two points and be far away from all the others.
- Half of the points are above it and half below :: Many bad lines do this too, for example one that crosses the points at a right angle.
+ The sum of the squared errors is as small as possible :: This is the definition of “best” in linear regression.
= Move both sliders until the error is below 0.30. :: n1<0.3
= Set both sliders to a bad position. Then press “100 steps” and watch the computer find the line. :: b2>=1 & n1<0.3
> You have just trained a model, first by hand and then automatically. The two hints in the figure are the slopes of the error, and they tell you in which direction to move each slider. Training a larger model works the same way, with more weights.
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
### Linear regression in three ways
Solve the same regression in three ways: with the formula, with a library function and with gradient descent. All three should give the same weights.
--- start
import numpy as np
rng = np.random.default_rng(1)
X = np.column_stack([np.ones(200), rng.normal(size=(200, 2))])     # the column of ones is for the intercept
y = X @ np.array([4.0, 2.5, -1.0]) + rng.normal(0, 0.5, 200)

def by_formula(X, y):
    return np.zeros(3)        # your code here: solve X'X w = X'y with np.linalg.solve

def by_library(X, y):
    return np.zeros(3)        # your code here: np.linalg.lstsq(X, y, rcond=None)[0]

def by_walking(X, y, rate=0.1, steps=500):
    w = np.zeros(X.shape[1])
    for _ in range(steps):
        grad = np.zeros(3)    # your code here: 2/n * X'(Xw - y)
        w = w - rate * grad
    return w

for f in (by_formula, by_library, by_walking):
    print(f.__name__, np.round(f(X, y), 3))
--- check
import numpy as np
best = np.linalg.lstsq(X, y, rcond=None)[0]
ok(np.allclose(by_formula(X, y), best), "The formula gives the correct result")
ok(np.allclose(by_library(X, y), best), "The library gives the same result")
ok(np.allclose(by_walking(X, y), best, atol=1e-3), "Gradient descent gives the same result")
--- answer
import numpy as np
rng = np.random.default_rng(1)
X = np.column_stack([np.ones(200), rng.normal(size=(200, 2))])     # the column of ones is for the intercept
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
### Check a gradient
It is easy to make a mistake when you write a gradient. To check it, change each weight by a tiny amount and measure how much the loss changes. Write \`numeric\`, which does this. Then use it to find and correct the mistake in the gradient of the log loss.
--- start
import numpy as np
rng = np.random.default_rng(2)
X, y = rng.normal(size=(50, 3)), rng.integers(0, 2, 50)

def loss(w):
    p = 1 / (1 + np.exp(-X @ w))
    return -np.mean(y * np.log(p) + (1 - y) * np.log(1 - p))

def gradient(w):
    p = 1 / (1 + np.exp(-X @ w))
    return X.T @ (y - p) / len(y)        # your code here: there is one mistake in this line

def numeric(f, w, h=1e-5):
    g = np.zeros_like(w)
    for i in range(len(w)):
        pass                             # your code here: (f(w + step) - f(w - step)) / (2h), where only weight i changes
    return g

w = np.array([0.3, -0.2, 0.5])
print("yours  ", np.round(gradient(w), 4))
print("numeric", np.round(numeric(loss, w), 4))
--- check
import numpy as np
ok(np.allclose(numeric(lambda v: np.sum(v ** 2), np.array([1.0, 2.0])), [2, 4], atol=1e-4), "The slope of w squared is 2w")
ok(np.allclose(gradient(w), numeric(loss, w), atol=1e-6), "Your gradient matches the numeric one")
--- answer
import numpy as np
rng = np.random.default_rng(2)
X, y = rng.normal(size=(50, 3)), rng.integers(0, 2, 50)

def loss(w):
    p = 1 / (1 + np.exp(-X @ w))
    return -np.mean(y * np.log(p) + (1 - y) * np.log(1 - p))

def gradient(w):
    p = 1 / (1 + np.exp(-X @ w))
    return X.T @ (p - y) / len(y)        # prediction minus true value, and not the opposite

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
> A negative slope means that the loss becomes smaller when the weight increases.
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
? Why does the assumption of normally distributed errors lead to the squared error?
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
Explain to a friend what a gradient is, without using a formula. Then explain how it helps to train a model.
> Imagine you are on a hill in fog and can only feel the ground under your feet. The gradient tells you in which direction the ground rises most. If you want to get down, you take a small step the other way and check again. Training a model works like this: the height is the error of the model, and each step changes the weights a little so that the error becomes smaller.
`);

mod(String.raw`
1.4 | Probability and inference
@intro
You usually have data about a sample, but you want to say something about everyone. Statistical inference tells you how much you can conclude from the sample. In this lesson you learn what standard errors, confidence intervals and p-values mean and how to choose a test.

This covers the main ideas of DATA 602. If you know them already, take the quiz first and read only what you need.
@idea
### Estimates vary from sample to sample
If you took another sample, you would get a slightly different result. The typical size of these differences is the {{standard error::How much an estimate typically varies from sample to sample. For an average, it is the standard deviation divided by the square root of the sample size.}}. For an average it is

$$SE = \frac{s}{\sqrt n}$$

where $s$ is the standard deviation of the data and $n$ is the sample size. Because of the square root, you need four times as much data to make the standard error half as large.

Most of the methods below are based on the standard error. A 95% confidence interval is roughly the estimate plus or minus two standard errors. A test statistic tells you how many standard errors your result is away from "no difference".

### Confidence intervals
If you repeated the study many times and calculated a 95% interval each time, about 95% of those intervals would contain the true value. You cannot know whether one particular interval does.

Report the interval and not only the p-value. "The new route is between 0.1 and 4.2 minutes faster" shows people how large the effect might be.

### P-values
A p-value answers this question: if there were no effect at all, how often would we see data at least as extreme as ours? A small p-value means that the data would be unusual without an effect. It is not the probability that the result is due to chance.

### Which test to use
| You compare | Numbers | Counts or yes/no |
| One group with a fixed value | One-sample t-test | One-proportion z-test |
| Two separate groups | Two-sample t-test (Welch) | Two-proportion z-test or chi-squared |
| The same people twice | Paired t-test | McNemar's test |
| Three or more groups | ANOVA | Chi-squared |
| Two numeric columns | Correlation or regression | |

If your sample is small and far from a normal distribution, use a {{permutation test::Shuffle the group labels many times and count how often a difference as large as yours appears by chance.}} instead. It does not need a normal distribution.

### The bootstrap
There is no simple formula for the uncertainty of a median or a percentile. The bootstrap works for almost any number. You draw a new sample from your own data, with replacement, and calculate the number. You repeat this a few thousand times, and the middle 95% of the results is your interval.

### Common mistakes
- **Testing many things.** If you run twenty tests at the 5% level, about one will be significant by chance. Use a correction, or treat the result as an idea to test again.
- **Reading "not significant" as "no effect".** You may simply not have had enough data.
- **Reading "significant" as "important".** With a million rows, even a tiny difference is significant.
- **Treating related rows as independent.** Ten measurements from one patient are similar to each other. If you count them as ten separate people, your intervals are too narrow.
@try
A test gives $p = 0.04$. What does this mean?
- There is a 4% chance that the result is due to chance :: This is the most common misunderstanding. To know that, you would also need to know how likely an effect was before the study.
+ If there were no effect, you would see data this extreme 4% of the time :: The p-value describes how unusual the data would be if there were no effect.
- There is a 96% chance that the effect is real :: This is the same misunderstanding, expressed the other way round.
@play ci
Fifty researchers each ask 20 people and calculate a 95% confidence interval for the average. Each horizontal line is the interval of one researcher. The vertical line is the true average.
# 0 | 25 | 1 | 2.5 | 1 | {} of 50 | 2 or 3 of 50
? How many of the 50 intervals do you expect to miss the true average?
= Press the button that draws 50 new samples five times. Count how many intervals miss each time. :: b1>=5
= Move the slider so that each researcher asks 80 people or more. :: s1>=80
> With a 95% interval, about 1 in 20 misses the true value. If each researcher asks more people, the intervals become shorter, but the share that misses stays the same. The 95% describes how reliable the method is, for any sample size.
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
### Bootstrap and permutation test
Write a function that calculates a bootstrap interval for any statistic, and a permutation test for the difference between two groups. The waiting times in this data are not normally distributed, so the usual formulas are not reliable here.
--- start
import numpy as np
rng = np.random.default_rng(0)
before = rng.exponential(12, 60)
after = rng.exponential(8, 60)

def bootstrap(x, stat, times=4000):
    draws = []
    for _ in range(times):
        sample = x                     # your code here: len(x) values from x, with replacement
        draws.append(stat(sample))
    return np.quantile(draws, [0.025, 0.975])

def permutation(a, b, times=4000):
    """Returns the share of shuffles in which the difference between the averages is at least as large as the real one, in either direction."""
    real = abs(a.mean() - b.mean())
    both, hits = np.concatenate([a, b]), 0
    for _ in range(times):
        mixed = rng.permutation(both)
        gap = 0                        # your code here: split mixed into two groups of the original sizes
        hits += gap >= real
    return hits / times

print("median wait before:", np.median(before).round(1), "interval", bootstrap(before, np.median).round(1))
print("p for the difference:", permutation(before, after))
--- check
import numpy as np
lo, hi = bootstrap(before, np.median)
ok(lo < np.median(before) < hi and 2 < hi - lo < 14, "The interval contains the median and has a realistic width")
l, h = bootstrap(np.arange(100.0), np.mean)
ok(abs((h - l) - 4 * 28.9 / 10) < 1.6, "For an average, the width matches the formula, about 4 standard errors")
ok(permutation(before, before + 0.0) > 0.9, "For two identical groups, p is close to 1")
ok(permutation(np.zeros(20), np.ones(20)) < 0.01, "For two completely different groups, p is close to 0")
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
    """Returns the share of shuffles in which the difference between the averages is at least as large as the real one, in either direction."""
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
> The same people were measured twice, so you compare the two values of each person.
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
> With six separate tests, the probability of a false alarm is much higher. Do one test first, and then compare pairs with a correction.
? You want to check whether bottles contain 500 ml on average. Which test?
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
> Both variables are categories, so the data is a table of counts.
? You compare 14 delivery times of one company with 11 of another. The times are far from normally distributed. Which test is the safest?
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
- Introduce it, because it is significant
- It is certainly due to chance
+ The effect is probably real but too small to matter
- Collect more data
> With a very large sample, even tiny differences are significant. This only means that the effect is probably not zero. Whether it matters depends on its size, which is 0.02 percentage points here.
? You took 10 readings from each of 6 patients and ran a t-test on 60 rows. What's wrong?
- Nothing
- Too few readings
+ The rows aren't independent, so the test thinks it has far more evidence than it does
- You needed a z-test
> Ten readings from one patient resemble each other. You have 6 independent people, so average per patient first, or use a model that knows about patients.
@back
Your manager reads "$p = 0.03$" and says "so we are 97% sure that it works". Explain what the number really means.
> It means that if the change had no effect, we would still see a difference this large about 3 times in 100. This suggests that there is an effect, but it doesn't tell us how likely the change is to work or how large the effect is. The confidence interval is more useful here: it says that the gain is probably between half a minute and four minutes.
`);

mod(String.raw`
1.5 | Regression
@intro
Regression describes how one number depends on several others, for example how the price of a home depends on its size and location. It is one of the most used methods in data science, and interviewers ask about it often.

This lesson covers the main ideas of DATA 603. The focus is on interpreting the results correctly.
@idea
### What a weight means
$$\text{price} = b_0 + b_1\cdot\text{area} + b_2\cdot\text{bedrooms} + \text{noise}$$

The weight $b_2$ is the difference in average price between two homes with the same area, where one has one more bedroom. The other columns are held constant. This is why every weight can change, and even switch its sign, when you add or remove a column.

Some special cases:

- If $y$ is on a log scale, a weight of 0.05 means about 5% more for each unit of $x$.
- If both are on a log scale, the weight tells you by how many percent $y$ changes when $x$ increases by 1%.
- With an {{interaction::The product of two columns. It allows the effect of one column to depend on the value of the other.}}, the effect of one column depends on another. For example, a garage may add more value in the suburbs than downtown.
- A category becomes several columns of 0 and 1. Each one is compared with the category you left out.

### Assumptions, from most to least important
1. **The data fits the question.** You have the right rows and the right columns.
2. **The relationship has the right shape.** Plot the {{residuals::The differences between the actual values and the predictions.}} against the predictions. If you see a curve, the model is missing something.
3. **The rows are independent.** Repeated measurements of one person, or days in a sequence, are not independent.
4. **The errors have about the same spread everywhere.** If the spread grows, the weights are still correct but the intervals are not. Use robust standard errors: \`fit(cov_type="HC3")\`.
5. **The errors are normally distributed.** This matters mainly in small samples.

### Points with a large influence
A row whose $x$ values are far from the others has high {{leverage::How far a row is from the others on the input side. A row with high leverage can change the line a lot.}}. If it also has a large error, it can pull the whole line towards itself. Look for such rows and find out what they are. Report the result with and without them, and don't delete a row just because it doesn't fit.

### Yes-or-no outcomes
Logistic regression predicts a probability. It uses a straight line for the logarithm of the odds:

$$\log\frac{p}{1-p} = b_0 + b_1x$$

The value $e^{b_1}$ is called an {{odds ratio::How many times the odds are multiplied when x increases by one unit. Odds of 3 to 1 are a probability of 75%.}}. An odds ratio of 2 does not mean that the probability doubles. Starting from 50%, it rises to 67%, and starting from 1%, it rises to about 2%. When you explain a result to others, use probabilities.

### Explaining or predicting
Decide first what the model is for. If you want to **explain** something, choose the columns by thinking about causes, and look closely at the weights. If you want to **predict**, choose the columns that give the smallest error on new data. The weights are then less important.
@try
In a model of house prices, the weight for the number of bedrooms is negative. How is this possible?
- The model is wrong :: Checking the data is a good idea, but there is a normal explanation.
- People don't like bedrooms :: There is no reason to conclude this.
+ The model also contains the floor area, so more bedrooms means smaller rooms :: Each weight describes what happens when the other columns stay the same. For the same area, more bedrooms means that each room is smaller.
@play leverage
Fourteen points lie along a line. You can drag the large point anywhere, and the regression line is calculated again each time.
? You move the large point far above the line. In which position does it change the slope most?
- In the middle :: There it lifts the whole line a little but hardly changes its slope.
+ At the left or right edge :: The further a point is from the centre, the more it can tilt the line.
- It is the same everywhere :: The error depends only on the height, but the effect on the slope also depends on how far the point is from the centre.
= Drag the point to the top of the figure, in the middle. Look at the line. :: x>=3 & x<=5.5 & y>=7
= Now drag it to the top right corner and compare. :: x>=9 & y>=7
> One unusual row at the edge of your data can change the whole result. Always plot your data before you trust a slope, and take a closer look at the rows that are far from the others.
@watch
- vCHtY6Me5FI | Statistical Learning: 3.1 Simple linear regression | Stanford Online | 13
- yIYKR4sgzI8 | Logistic Regression | StatQuest | 8
- ARfXDSkQf1Y | Odds and Log(Odds), Clearly Explained!!! | StatQuest | 11
@read
- Your own DATA Toolkit | https://mahmedkpk.github.io/Data_602_stats_toolkit/
- ISLP, chapters 3 and 4 | https://www.statlearning.com/
- Linear regression, MLU-Explain | https://mlu-explain.github.io/linear-regression/
@code numpy pandas statsmodels
### A regression with an interaction
In this rental data, being near a train station adds more value to small apartments than to large ones. Fit a model with an interaction between \`near\` and \`area\`, and use it to answer the question in the last function.
--- start
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
rng = np.random.default_rng(3)
n = 500
d = pd.DataFrame({"area": rng.uniform(35, 150, n), "near": rng.integers(0, 2, n)})
d["rent"] = 700 + 11 * d.area + 450 * d.near - 3 * d.near * d.area + rng.normal(0, 90, n)

fit = smf.ols("rent ~ area + near", data=d).fit(cov_type="HC3")      # your code here: add the interaction
print(fit.params.round(1))

def station_premium(area):
    """Returns the additional rent per month near a station for an apartment of this size."""
    return fit.params["near"]                                        # write your code here

for a in (40, 100, 140):
    print(a, "square metres:", round(station_premium(a)))
--- check
ok(len(fit.params) == 4, "The model has four weights: the intercept, area, near and their product")
ok(abs(station_premium(40) - 330) < 45, "For 40 square metres, the additional rent is about 330")
ok(abs(station_premium(140) - 30) < 45, "For 140 square metres, it is close to zero")
ok(abs(fit.params.iloc[-1] + 3) < 0.6, "With each additional square metre, it decreases by about 3")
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
    """Returns the additional rent per month near a station for an apartment of this size."""
    return fit.params["near"] + fit.params["area:near"] * area

for a in (40, 100, 140):
    print(a, "square metres:", round(station_premium(a)))
@code numpy
### From odds to probabilities
A logistic model describes the probability that a bus trip arrives late. Its values are $b_0 = -4$ and $b_1 = 0.08$ per kilometre. Calculate the probabilities, and find the distance from which a trip is more likely to be late than on time.
--- start
import numpy as np
b0, b1 = -4.0, 0.08

def chance(km):
    return 0.0           # write your code here

def odds_ratio(extra_km):
    return 1.0           # your code here: the factor by which the odds increase

def even_odds():
    return 0.0           # your code here: the distance where the chance is 50%

for km in (10, 30, 50, 70):
    print(km, "km:", round(float(chance(km)), 2))
--- check
import numpy as np
ok(abs(chance(50) - 0.5) < 1e-9 and abs(chance(10) - 0.0392) < 0.001, "The probability is 4% at 10 km and 50% at 50 km")
ok(abs(odds_ratio(10) - np.exp(0.8)) < 1e-9, "Ten additional kilometres multiply the odds by about 2.2")
ok(abs(even_odds() - 50) < 1e-9, "The probability reaches 50% at 50 km")
ok(abs((chance(60) / (1 - chance(60))) / (chance(50) / (1 - chance(50))) - odds_ratio(10)) < 1e-6, "The odds ratio does not depend on the starting distance")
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
? You plot the residuals against the predictions, and they form a clear U. What does this mean? !
- An outlier
- The spread is uneven
+ The straight line is missing a curve
- The rows aren't independent
> The residuals of a good model look random. A U means that the predictions are too low at both ends and too high in the middle. Add a squared term to the model.
? An odds ratio of 3 for smokers. The base chance is 1%. What's the smokers' chance?
- 30%
- 33%
+ About 3%
- 4%
> When chances are small, odds and probabilities are nearly the same. At 50%, the same ratio gives 75%.
? You add a column to a regression, and the weight of advertising changes from positive to negative. What is the reason?
- One of the two models contains an error
+ The new column is related to advertising, so the weight now has a different meaning
- Advertising stopped working
- You need more decimals
> A weight says what changes when everything else in the model stays fixed. Add a related column and "everything else" changes, so the question does too.
? The residuals vary more for larger predictions. What do you do?
- Remove the large values
- Nothing can be done
+ Use robust standard errors or model the log
- Switch to logistic regression
> The fit itself can be fine while the errors are uneven. Robust standard errors repair the intervals, and a log often evens out the spread.
@back
Someone shows you a model with $R^2 = 0.92$ and says that it is very good. What would you ask?
> First I would ask whether this was measured on new data or on the data the model was trained on. Then I would ask to see the residual plot and check for patterns. I would also ask what the model is for. If it should predict, I want to know the typical error in real units on new data. If it should explain, a high $R^2$ does not show that the weights are interpreted correctly.
`);
