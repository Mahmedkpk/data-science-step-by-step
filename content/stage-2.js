mod(String.raw`
2.1 | SQL and databases
@try
\`SELECT COUNT(*) FROM requests WHERE closed = NULL\`. Two hundred requests are still open. What does it return?
- 200 :: It reads that way in English. SQL has other ideas.
+ 0 :: Right. Nothing equals NULL, not even NULL, so no row passes. You want \`IS NULL\`.
- An error :: That would be kinder. It runs happily and gives you the wrong number.
@idea
SQL is the one skill every data job asks for. You'll learn it by doing forty queries on real Calgary data, so read this once and start.

### The order it really runs in
You write SELECT first. The database reads it nearly last:

1. \`FROM\` and \`JOIN\`: gather the rows
2. \`WHERE\`: drop rows
3. \`GROUP BY\`: make piles
4. \`HAVING\`: drop piles
5. \`SELECT\` and window functions: work out the columns
6. \`ORDER BY\`, then \`LIMIT\`

Half of all SQL confusion clears up once you know this. It's why WHERE can't see a count, and HAVING can.

### Joins
An inner join keeps matches only. A left join keeps every row on the left and fills the gaps with NULL. Two habits save you: say in words which table's rows you're counting, and check the row count before and after. If a key repeats on both sides, the join multiplies.

### Window functions
\`GROUP BY\` squashes a pile into one row. A {{window function::A calculation across a set of related rows that keeps every row in the result.}} keeps the rows and writes the answer beside each one:

\`\`\`
SELECT day, n,
       n - LAG(n) OVER (ORDER BY day)                       AS change,
       SUM(n) OVER (ORDER BY day)                           AS running_total,
       ROW_NUMBER() OVER (PARTITION BY dept ORDER BY n DESC) AS place
FROM daily
\`\`\`

"The top one in each group", "compared with last week" and "share of the total" are all window questions.

### Name your steps
A {{CTE::Common table expression. A named step written as WITH name AS (SELECT …), used by the query below it.}} gives a step a name. Three short named steps beat one clever query nested four deep, for you next month as much as for anyone else.

### Making it fast
An {{index::A sorted copy of a column with pointers back to the rows, so the database can jump to a value instead of reading the whole table.}} is like the one at the back of a book. Put them on columns you filter and join on. Ask the database what it plans to do with \`EXPLAIN\`: "scan" means it reads everything, "search" means it used an index. Wrapping a column in a function, as in \`WHERE YEAR(day) = 2026\`, usually stops an index from helping. \`WHERE day >= '2026-01-01'\` doesn't.

### Designing tables
Store each fact once. If a community's population sits on every request row, then one day two rows will disagree. Split it into two tables linked by a key. That's normalization. Warehouses for analysis bend this rule on purpose, which you'll meet in 5.2.
@play joins
Two small tables: requests to the city, and the names of communities. Request 3 has no community filled in.
? You join the two with a plain \`JOIN\`. What happens to request 3?
- It stays, with an empty name :: That's what a left join does.
+ It disappears, without a warning :: A plain join keeps only rows that match on both sides, and says nothing about the rest.
- You get an error :: No error, no message. That's what makes it dangerous.
= Find the join that keeps every request and adds nothing :: p1=1
= Find the join that shows Mission, which has no requests :: p1=2
> Count the rows before and after every join. If the number changed and you can't say why, stop there. When you count requests, you almost always want the left join.
@watch
- vHYeChEf2lA | CS50 SQL - Lecture 0 - Querying | CS50 | 79
- _2t18Hy9Z0Y | CS50 SQL - Lecture 1 - Relating | CS50 | 101
- qa5-mKVSQHQ | CS50 SQL - Lecture 5 - Optimizing | CS50 | 88
@read
- PostgreSQL Exercises, if you want more after the forty | https://pgexercises.com/
- Use The Index, Luke, on making SQL fast | https://use-the-index-luke.com/
- Database Systems, CMU lectures, for how it works inside | https://www.youtube.com/playlist?list=PLSE8ODhjZXjYMAgsGH-GtY5rJYZ6zjsd5
@sql
@quiz
? You want departments with more than 50 requests. Where does the condition go? !
- WHERE
+ HAVING
- ORDER BY
- ON
> The count doesn't exist until after grouping, and WHERE runs before it.
? You left join communities to requests and use \`COUNT(*)\`. A community with no requests shows 1. Why? !
- A bug in the database
- The join should be inner
+ The left join keeps one row for it, full of NULLs, and COUNT(*) counts rows. Count r.id
- The community has one hidden request
> A left join fills the missing side with NULLs, and \`COUNT(*)\` counts that row too. \`COUNT(r.id)\` skips NULLs, so it gives 0.
? You need each customer's most recent order, with all its columns. What do you reach for?
- \`GROUP BY customer\` and \`MAX(date)\`
+ \`ROW_NUMBER()\` partitioned by customer, newest first, then keep row 1
- \`DISTINCT customer\`
- \`LIMIT 1\`
> MAX gives you the date but not the rest of that row.
? \`WHERE status <> 'Closed'\`. Which rows are missing from the result?
- None
- The closed ones, as you wanted
+ The closed ones, and also the ones where status is NULL
- The open ones
> A comparison with NULL is neither true nor false, and WHERE keeps only what's true. Add \`OR status IS NULL\` if you want those rows.
? A query filtering on \`email\` takes 9 seconds on 40 million rows. First thing to check?
- Buy more memory
+ Whether \`email\` has an index, and whether the plan uses it
- Rewrite it with a CTE
- Add \`DISTINCT\`
> Without an index the database reads all 40 million rows. The plan shows whether it scans the table or uses the index.
? Total sales doubled overnight after you added a join to a "tags" table. What happened?
- Sales really doubled
+ Some sales have two tags, so their rows appear twice and are added twice
- The join lost rows
- SUM was run before the join
> A join repeats a row for every match. Add up the sales before joining, or join to a table with one row per sale.
@back
Explain to a new analyst when to use GROUP BY and when to use a window function.
> Use GROUP BY when you want one row per group and don't need the originals, like total sales per store. Use a window when you want to keep every row and put the group's number next to it, like each sale with its share of the store's total, or its rank, or the change since last time.
`);

mod(String.raw`
2.2 | Getting, cleaning and exploring data
@try
Half the people with high incomes skip the income question. You fill the gaps with the average. What happens to the estimate?
- It gets fixed :: The average you filled in was itself missing the high earners.
+ It stays too low, and now looks complete :: Yes. The gap depends on the thing you're measuring, and filling it hides the problem.
- It gets too high :: The missing people are the rich ones, so what's left is low.
@idea
### Getting it
Most public data comes from an {{API::A web address a program can ask for data, with the question written into the address.}}. Four habits keep you out of trouble:

- Read the documentation for limits, then ask for only the columns and rows you need.
- Page through results until a page comes back short. Many APIs stop at 1,000 rows and don't tell you.
- Expect failures. Check the status code, wait and retry a few times, and give up loudly.
- Save the raw response, untouched, with the date in its name. When the numbers look odd in March, you'll want to see what you were sent in January.

### Refuse bad rows at the door
Write down what a good table looks like and check it every time it loads. A useful minimum:

| Check | Example |
| Columns are there, with the right types | \`requested\` is a date |
| Keys are unique | One row per request id |
| Values make sense | Nothing closes before it opens |
| Not too many gaps | Under 10% without a community |
| It's fresh | The newest row is from yesterday |
| About the usual size | Within half and double of last week |

Put failing rows aside with a reason. Don't fix them silently, and don't let them stop everything unless the damage is serious.

### Why is it missing?
Ask before you fill. A sensor that dies at random is harmless. A sensor that dies when it's very cold hides exactly the days you care about. There are three cases: missing at random, missing for a reason you can see in other columns, and {{missing because of the value itself::The reason a value is missing is the value. High earners hiding their income is the classic case. No amount of filling fixes it.}}. Only the first is safe to drop. For the second, fill using those other columns. For the third, say so in the write-up and show how far off you could be.

Add a column that says "this was filled in". The fact that it was missing is often informative.

### Exploring
Explore to find out what's worth asking. A good first hour:

1. What is one row? Say it out loud.
2. Count rows, gaps and distinct values for each column.
3. Draw every numeric column. Look for spikes at 0, 999 or midnight.
4. Plot counts over time. Gaps and jumps are usually about how data was collected.
5. Compare two groups you already know differ. If they don't here, distrust the data.
6. Write five questions. Pick the one whose answer would change what someone does.

Anything you find this way is a hint, not a result. Test it on data you haven't looked at.
@play missing
A survey asks 600 people what they earn. High earners skip the question more often.
? You fill each gap with the average of the answers you have. Is the result closer to the truth than leaving the gaps out?
- Closer :: The average you fill in comes from the same lopsided answers.
- Further away :: Not further either.
+ Exactly as wrong :: Adding the average to an average changes nothing.
= Let nobody skip on purpose: 0% :: s1<=0
= Let 80% of high earners skip :: s1>=0.8
> Filling with the average looks careful and does nothing here. Filling with the middle of each person's own group works, because within a group it hardly matters who skipped. So ask why something is missing before you fill it.
@watch
- xi0vhXFPegw | Exploratory Data Analysis with Pandas Python | Rob Mulla | 40
@read
- Data Cleaning, Kaggle Learn | https://www.kaggle.com/learn/data-cleaning
- Python for Data Analysis, chapters 6 and 7 | https://wesmckinney.com/book/
- Quartz guide to bad data | https://github.com/Quartz/bad-data-guide
- How Calgary's data API works | https://dev.socrata.com/docs/queries/
@code pandas
### Sort the good rows from the bad
Write \`check\`: return the good rows, and the bad rows with a \`reason\` column. Use the first rule that fails, in the order they're listed.
--- start
import pandas as pd
rows = pd.DataFrame({
    "id": ["a1", "a2", "a2", "a3", "a4", "a5"],
    "requested": ["2026-05-01", "2026-05-02", "2026-05-02", "2026-05-09", "bad date", "2026-05-11"],
    "closed": ["2026-05-04", None, None, "2026-05-03", "2026-05-20", None],
})

def check(rows):
    d = rows.copy()
    d["requested"] = pd.to_datetime(d.requested, errors="coerce")
    d["closed"] = pd.to_datetime(d.closed, errors="coerce")
    d["reason"] = ""
    # your turn, in this order:
    # "no request date", "repeated id" (keep the first one), "closed before it opened"
    good = d[d.reason == ""].drop(columns="reason")
    bad = d[d.reason != ""]
    return good, bad

good, bad = check(rows)
print(bad)
--- check
good, bad = check(rows)
ok(sorted(good.id) == ["a1", "a2", "a5"], "Three good rows get through")
ok(dict(zip(bad.id, bad.reason)) == {"a2": "repeated id", "a3": "closed before it opened", "a4": "no request date"}, "Each bad row says why")
ok("reason" not in good.columns, "Good rows have no reason column")
ok(rows.requested.iloc[4] == "bad date", "The raw table wasn't touched")
--- answer
import pandas as pd
rows = pd.DataFrame({
    "id": ["a1", "a2", "a2", "a3", "a4", "a5"],
    "requested": ["2026-05-01", "2026-05-02", "2026-05-02", "2026-05-09", "bad date", "2026-05-11"],
    "closed": ["2026-05-04", None, None, "2026-05-03", "2026-05-20", None],
})

def check(rows):
    d = rows.copy()
    d["requested"] = pd.to_datetime(d.requested, errors="coerce")
    d["closed"] = pd.to_datetime(d.closed, errors="coerce")
    d["reason"] = ""
    rules = [("no request date", d.requested.isna()),
             ("repeated id", d.id.duplicated()),
             ("closed before it opened", d.closed < d.requested)]
    for name, broken in rules:
        d.loc[broken & (d.reason == ""), "reason"] = name
    good = d[d.reason == ""].drop(columns="reason")
    bad = d[d.reason != ""]
    return good, bad

good, bad = check(rows)
print(bad)
@lab 2-2-loader.ipynb | A loader that refuses bad rows | 120
Pull real requests from Calgary's open data, page by page, with retries. Save the raw answer, check it against rules you write, set bad rows aside with a reason, and finish with a one-screen data report. Project 1 starts the same way.
@quiz
? An API gives you exactly 1,000 rows. What's your first thought? !
- What a nice round number
+ I've hit a page limit and there's more
- The data was cleaned
- The API is broken
> Real data rarely stops at a round number. APIs send one page at a time, so keep asking until a page comes back short.
? A temperature sensor fails more often below −30 °C. You drop the missing rows and average the rest. The result is… !
- Fine, missing rows are gone
+ Too warm
- Too cold
- Unchanged
> The missing readings are the coldest ones. Averaging what's left leans towards the warm days.
? 3% of delivery times are exactly 0. What do you do?
- Leave them, zero is a number
- Replace them with the average
+ Find out what 0 means here before touching it
- Delete the column
> Zero could mean instant, unknown or failed, and each needs a different fix. Ask, or look at the rows, before you change anything.
? Where should the raw file you downloaded live?
- In the notebook
+ In its own folder, never edited, with the date in its name
- Overwritten by the clean version
- In git, whatever the size
> If your cleaning has a mistake, you can run it again from the untouched file. The date tells you which version you used.
? You noticed in the data that complaints rise on Tuesdays, then tested it on the same data and got $p = 0.02$. What's the trouble?
- Tuesday is a category
- The p-value is too large
+ You picked the question because of the answer, so the test proves little. Check it on fresh data
- Nothing
> Look at enough patterns and one will stand out by chance. The same rows can't both suggest an idea and confirm it.
@back
A colleague says "just drop the rows with missing values". When is that fine, and when isn't it?
> It's fine when few are missing and they went missing for no particular reason, like a random glitch. It isn't when the gap has something to do with what we're measuring, because then the rows that are left are a biased sample. I'd compare the rows with gaps to the rows without before deciding.
`);

mod(String.raw`
2.3 | Charts, dashboards and the story
@try
You have a bar chart comparing 78% and 82%, and the axis starts at 70%. What does the reader see?
- A small difference :: The numbers are close, but readers look at the bars first.
+ One bar half as tall again as the other :: Yes, for a gap of 5%. Bars are read by length, so they have to start at zero.
- Nothing until they read the axis :: Most never do.
@idea
### Start from the question
| The question | The chart |
| How has it changed? | Line |
| Which is biggest? | Sorted horizontal bars |
| What share of the whole? | One stacked bar, or just the number |
| Are these two related? | Scatter |
| How spread out is it? | Histogram, or a dot for each value |
| Where? | A map, only if place is the point |
| One number that matters | The number, large |

### What eyes are good at
People judge position on a shared line very well, then length, then angle, then area, and colour strength worst. So put the comparison you care about on a shared line. That rules out most pie charts, and nearly all bubbles.

### Make it say something
- Write the finding as the title. "Late buses doubled in January" beats "Late buses by month".
- Use grey for context and one colour for the point.
- Label lines directly, so nobody has to match colours to a legend.
- Sort by value, unless the order means something.
- Show uncertainty when it could change the conclusion.
- About 1 in 12 men can't tell some reds from greens. Don't let colour carry the message alone.

### Dashboards
Ask three things before building one. Who opens it, how often, and what do they do next? If there's no answer to the third, write a memo instead.

Put the headline numbers at the top with something to compare them to: last week, the target, the same month last year. Then the one or two charts that explain them. Then the filters. Everything else is a link. A dashboard with 14 charts is a way of not deciding.

### The one-page memo
Busy people read the first line and decide whether to read the second. So:

1. **The answer**, in one sentence with a number in it.
2. **Why you believe it**: three facts, one chart.
3. **What you'd do**, by when, and what it costs.
4. **What could make this wrong.** Say it before they ask.

Write the first line last, once you know what you found.
@play axis
Last year 78%, this year 82%. Someone made a bar chart of it and let the axis start at 70%.
# 1 | 6 | 0.1 | 1.5 | 0.2 | {} times | 1.5 times
? How many times taller does this year's bar look?
= Start the axis at 77% :: s1>=77
= Start it at zero :: s1<=0
> The real difference is 1.05 times. Starting at 77%, the bar looks five times taller. We read bars by their length, so they have to start at zero. Lines and dots don't.
@watch
- 8EMW7io4rSI | Storytelling with Data – Cole Nussbaumer Knaflic – Talks at Google | Talks at Google | 57
@read
- Open Visualization Academy | https://openvisualizationacademy.org/
- Fundamentals of Data Visualization, Claus Wilke | https://clauswilke.com/dataviz/
- What to consider when choosing colours, Datawrapper | https://www.datawrapper.de/blog/colorguide
- From Data to Viz, a chart chooser | https://www.data-to-viz.com/
@lab 2-3-three-charts.ipynb | One dataset, three charts, one winner | 120
You start with a chart that's technically correct and says nothing. Redraw it three ways, pick a winner and defend it, then write the headline and the memo that goes with it.
@quiz
? Which chart shows how 14 departments compare on one number? !
- A pie with 14 slices
- 14 lines
+ Horizontal bars, sorted
- A radar chart
> Length from a shared line is what eyes compare best, and sorting does the ranking for them. Slices and radar shapes are hard to compare.
? Best title for a chart where response time fell from 9 to 6 days after a new process? !
- Average response time by month, 2025–2026
- Response time analysis
+ Response time fell from 9 days to 6 after the new process
- Figure 3
> A title that states the finding tells readers what to look for. The others only label the chart.
? A line chart of temperature has an axis from 15 to 25 °C. Is that dishonest?
- Yes, every axis must start at zero
+ No, lines are read by slope and position, and zero means nothing special here
- Yes, unless it's labelled
- Only in a report
> Bars need zero because you read their length. A line shows change, so pick a range where the change can be seen, and label it.
? Five lines, five colours, a legend on the right. What's the first improvement?
- Thicker lines
- A 3D effect
+ Name each line at its end, and grey out the ones that aren't the point
- A darker background
> Names at the lines save the reader a trip to the legend and back. Grey for the rest makes the point stand out.
? A director asks for a dashboard. Your best first question?
- Which colours do you like?
- Which tool should I use?
+ What will you do differently when a number on it changes?
- How many charts would you like?
> If no number would change a decision, the dashboard won't be used. The answer also tells you which few numbers belong on it.
? Where does the recommendation go in a memo?
- At the end, after the method
+ Near the top, right after the answer
- In an appendix
- In the email, not the memo
> Busy readers may stop after the first lines. Give the answer, then the recommendation, then the evidence for those who want it.
@back
Take any chart you made last term. What was it supposed to make the reader do, and did it?
> Mine showed sales by region as five coloured lines over three years. I wanted people to notice that the west had stalled, but nothing on the chart said so. I'd grey out four lines, colour the west, and title it "The west hasn't grown since 2024".
`);
