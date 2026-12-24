mod(String.raw`
2.1 | SQL and databases
@intro
Most company data is stored in databases, and SQL is the language for asking questions about it. Almost every data job requires it.

This lesson explains how a query works, how to join tables and how to use window functions. Then you practise with forty questions on real service requests from the City of Calgary.
@idea
### The order in which a query runs
You write \`SELECT\` first, but the database works in a different order:

1. \`FROM\` and \`JOIN\` collect the rows.
2. \`WHERE\` removes rows.
3. \`GROUP BY\` puts the rows into groups.
4. \`HAVING\` removes groups.
5. \`SELECT\` calculates the columns, including window functions.
6. \`ORDER BY\` sorts the result, and \`LIMIT\` cuts it off.

This order explains many errors. For example, you cannot use a count in \`WHERE\`, because the groups do not exist yet at that point. You use \`HAVING\` instead.

### Missing values
An empty cell in a database has the value \`NULL\`, which means "unknown". A comparison with \`NULL\` is never true, not even \`NULL = NULL\`. To find empty cells, write \`IS NULL\`:

\`\`\`
SELECT COUNT(*) FROM requests WHERE closed IS NULL
\`\`\`

### Joins
A join combines two tables with the help of a shared column, the key.

- An **inner join** keeps only the rows that match in both tables.
- A **left join** keeps every row of the first table. Where there is no match, the columns of the second table are \`NULL\`.

If a key appears more than once in both tables, the join multiplies the rows. Always check the number of rows before and after a join.

### Window functions
\`GROUP BY\` turns each group into a single row. A {{window function::A calculation over a set of related rows that keeps every row in the result.}} also calculates something for a group, but it keeps all rows and writes the result next to each one:

\`\`\`
SELECT day, n,
       n - LAG(n) OVER (ORDER BY day)                        AS change,
       SUM(n) OVER (ORDER BY day)                            AS running_total,
       ROW_NUMBER() OVER (PARTITION BY dept ORDER BY n DESC) AS place
FROM daily
\`\`\`

You need window functions for questions such as "the largest one in each group", "the change since last week" and "the share of the total".

### Common table expressions
A {{CTE::Common table expression. A named step, written as WITH name AS (SELECT …), that the query below can use.}} gives a name to one step of a query. Several short steps with clear names are easier to read and correct than one long, nested query.

### Making queries faster
An {{index::A sorted copy of a column that points to the rows, so the database can find a value without reading the whole table.}} works like the index at the back of a book. Create indexes for columns that you often filter or join on.

With \`EXPLAIN\` you can see how the database plans to run a query. "Scan" means that it reads the whole table, and "search" means that it uses an index. If you apply a function to a column, as in \`WHERE YEAR(day) = 2026\`, the database usually cannot use the index. Write \`WHERE day >= '2026-01-01'\` instead.

### Designing tables
Store each fact in one place only. If the population of a community is written on every request, two rows may contradict each other one day. It is better to have two tables, one for requests and one for communities, linked by a key. This is called normalization. Data warehouses are designed differently, as you will see in lesson 5.2.
@try
You run \`SELECT COUNT(*) FROM requests WHERE closed = NULL\`. In the table, 200 requests are still open, so their \`closed\` column is empty. What is the result?
- 200 :: The query looks as if it should count them, but a comparison with NULL is never true.
+ 0 :: Nothing is equal to NULL, so no row passes the filter. The correct condition is \`closed IS NULL\`.
- An error message :: The query runs without an error, which makes this mistake easy to miss.
@play joins
You see two small tables: requests to the city, and the names of the communities. Request 3 has no community. The buttons show the result of the four kinds of join.
? You join the two tables with an inner join, which is what \`JOIN\` does if you write nothing else. What happens to request 3?
- It stays in the result with an empty community name :: That is what a left join does.
+ It is missing from the result, and there is no message :: An inner join keeps only rows that match in both tables.
- You get an error :: There is no error message, so you may not notice that a row is missing.
= Select the join that keeps every request but adds no other rows. :: p1=1
= Select the join that also shows Mission, a community without requests. :: p1=2
> Count the rows before and after each join. If the number has changed and you don't know why, find out before you continue. When you want to count requests, a left join is usually the right choice.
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
> The number of requests is only known after grouping, and WHERE runs before that.
? You left join communities to requests and use \`COUNT(*)\`. A community with no requests shows 1. Why? !
- A bug in the database
- The join should be inner
+ The left join keeps one row for it, full of NULLs, and COUNT(*) counts rows. Count r.id
- The community has one hidden request
> A left join fills the missing side with NULLs, and \`COUNT(*)\` counts that row too. \`COUNT(r.id)\` skips NULLs, so it gives 0.
? You need the most recent order of each customer, with all its columns. What do you use?
- \`GROUP BY customer\` and \`MAX(date)\`
+ \`ROW_NUMBER()\` partitioned by customer, newest first, then keep row 1
- \`DISTINCT customer\`
- \`LIMIT 1\`
> MAX gives you the date of the latest order but not the other columns of that row.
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
> Use GROUP BY when you want one row per group and don't need the original rows, for example the total sales per store. Use a window function when you want to keep every row and add a value from its group, for example each sale with its share of the store's total.
`);

mod(String.raw`
2.2 | Getting, cleaning and exploring data
@intro
Real data is never ready to use. It has to be downloaded, checked and cleaned first, and this often takes more time than the analysis itself.

In this lesson you learn how to load data from an API, how to check it automatically, what to do about missing values and how to explore a new dataset.
@idea
### Loading data from an API
Many organizations offer their data through an {{API::A web address from which a program can request data. The request is written into the address.}}. These habits prevent most problems:

- Read the documentation first, and request only the rows and columns you need.
- Check whether the data comes in pages. Many APIs return at most 1,000 rows at a time without telling you. Keep requesting the next page until one is not full.
- Expect errors. Check the status code, wait a moment and try again a few times.
- Save the original response without changes, with the date in the file name. If a number looks wrong later, you can check what you received.

### Checking the data
Write down what a correct table looks like, and test this every time you load new data. Useful checks are:

| Check | Example |
| The columns exist and have the right type | \`requested\` is a date |
| Keys are unique | There is one row per request id |
| Values make sense | No request is closed before it was opened |
| There are not too many gaps | Less than 10% have no community |
| The data is recent | The newest row is from yesterday |
| The size is normal | Between half and twice as many rows as last week |

Put rows that fail a check into a separate table with the reason. Don't correct them silently.

### Missing values
Before you fill a gap, find out why the value is missing. There are three cases:

1. **The value is missing by chance**, for example because a sensor failed at random. You can leave these rows out.
2. **It is missing for a reason you can see in other columns.** For example, one type of sensor fails more often. You can estimate the missing values from those other columns.
3. **It is {{missing because of the value itself::The reason a value is missing is the value. For example, people with a high income are less likely to state it.}}.** For example, a thermometer fails when it is very cold. No method can repair this. Say so in your report, and estimate how large the error could be.

When you fill gaps, add a column that marks the filled values. The fact that a value was missing is often useful information.

### Exploring a new dataset
1. Find out what one row stands for.
2. Count the rows, the gaps and the different values in each column.
3. Draw a histogram of each numeric column. Look for peaks at values such as 0 or 999, which often stand for "unknown".
4. Plot the number of rows over time. Gaps and jumps often come from the way the data was collected.
5. Compare two groups that you know are different. If they look the same in the data, something may be wrong.
6. Write down five questions, and choose the one whose answer would help someone make a decision.

Patterns that you find while exploring are only ideas. Test them on data you have not looked at yet.
@try
In a survey, half of the people with high incomes skip the question about income. You fill the gaps with the average of the other answers. What happens to your estimate of the average income?
- It becomes correct :: The average you used is itself too low, because many high incomes are missing from it.
+ It stays too low, but the data now looks complete :: Filling the gaps does not bring back the missing high incomes. It only makes the problem harder to see.
- It becomes too high :: The missing people have high incomes, so the estimate is too low.
@play missing
In this figure, 600 simulated people are asked about their income. People with a high income skip the question more often. The bars show the average income you get with three ways of handling the gaps, and a line marks the true value.
? You fill each gap with the average of the available answers. Is the result closer to the true value than if you leave the gaps out?
- Yes, it is closer :: The average you fill in comes from the same incomplete answers.
- No, it is further away :: It is not further away either.
+ It is exactly the same :: If you add the average to a set of numbers, their average does not change.
= Move the slider to 0%, so that nobody skips the question on purpose. Compare the three bars. :: s1<=0
= Move the slider to 80% and compare them again. :: s1>=0.8
> Filling with the overall average does not improve the estimate. Filling with the median of each person's own group works much better here, because within a group it hardly matters who skipped the question. This is why you should find out the reason for the gaps before you fill them.
@watch
- xi0vhXFPegw | Exploratory Data Analysis with Pandas Python | Rob Mulla | 40
@read
- Data Cleaning, Kaggle Learn | https://www.kaggle.com/learn/data-cleaning
- Python for Data Analysis, chapters 6 and 7 | https://wesmckinney.com/book/
- Quartz guide to bad data | https://github.com/Quartz/bad-data-guide
- How Calgary's data API works | https://dev.socrata.com/docs/queries/
@code pandas
### Separate correct and incorrect rows
Write \`check\`, which returns two tables: the correct rows, and the incorrect rows with an additional column \`reason\`. If a row breaks several rules, use the first one in the list.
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
    # write your rules here, in this order:
    # "no request date", "repeated id" (keep the first one), "closed before it opened"
    good = d[d.reason == ""].drop(columns="reason")
    bad = d[d.reason != ""]
    return good, bad

good, bad = check(rows)
print(bad)
--- check
good, bad = check(rows)
ok(sorted(good.id) == ["a1", "a2", "a5"], "The three correct rows are accepted")
ok(dict(zip(bad.id, bad.reason)) == {"a2": "repeated id", "a3": "closed before it opened", "a4": "no request date"}, "Every incorrect row has a reason")
ok("reason" not in good.columns, "The correct rows have no reason column")
ok(rows.requested.iloc[4] == "bad date", "The original table has not changed")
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
@lab 2-2-loader.ipynb | Load and check data from an API | 120
In this notebook you download service requests from the City of Calgary, page by page. You save the original data, check it against rules that you write, and move incorrect rows to a separate table. At the end you create a one-page report about the quality of the data. Project 1 begins in the same way.
@quiz
? An API returns exactly 1,000 rows. What does this probably mean? !
- The dataset has exactly 1,000 rows
+ This is the maximum per page, and there are more rows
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
? You notice in the data that there are more complaints on Tuesdays. Then you test this with the same data and get $p = 0.02$. What is the problem?
- Tuesday is a category
- The p-value is too large
+ The idea came from the same data, so the test proves very little. Use new data
- Nothing
> If you look at many patterns, some will stand out by chance. You cannot use the same data to find an idea and to confirm it.
@back
A colleague says "just delete the rows with missing values". When is this a good idea, and when is it not?
> It is fine when only a few values are missing and there is no particular reason for it. It is not fine when the gaps have to do with what we are measuring, because the remaining rows are then no longer representative. I would compare the rows with gaps to the complete rows before I decide.
`);

mod(String.raw`
2.3 | Charts, dashboards and the story
@intro
An analysis is only useful if other people understand the result. In this lesson you learn how to choose a chart, how to design it so that the main point is clear, and how to summarize your findings on one page.
@idea
### Choosing a chart
Start with the question you want to answer:

| Question | Chart |
| How did it change over time? | Line chart |
| Which one is largest? | Horizontal bars, sorted by value |
| What share of the total is it? | One stacked bar, or only the number |
| Are two things related? | Scatter plot |
| How are the values spread? | Histogram |
| Where is it? | Map, but only if the place matters |
| What is the one important number? | The number itself, in large type |

People compare positions along a common line very accurately, lengths a little less, and angles, areas and shades of colour much less. For this reason, bars are usually better than pie charts or bubbles.

### Making the main point clear
- Write the finding in the title. "Late buses doubled in January" is better than "Late buses by month".
- Use one colour for the most important part and grey for the rest.
- Write names next to the lines instead of in a legend.
- Sort by value, unless the order has a meaning.
- Show the uncertainty if it could change the conclusion.
- Do not use colour as the only way to show a difference. About 1 in 12 men cannot tell certain reds and greens apart.

### Dashboards
Before you build a dashboard, ask who will open it, how often, and what they will do with the information. If nobody will do anything differently, a short report is the better choice.

Place the most important numbers at the top, each with a comparison such as last week or the target. Below them, show one or two charts that explain the numbers, and then the filters. Leave out charts that nobody needs for a decision.

### A one-page report
Many readers read only the first lines, so begin with the result:

1. **The answer**, in one sentence with a number.
2. **The reasons**: three facts and one chart.
3. **Your recommendation**, with a date and the cost.
4. **The limits**: what could make the result wrong.
@try
A bar chart compares 78% and 82%, and its axis starts at 70%. What impression does the reader get?
- A small difference :: The numbers are close, but readers look at the length of the bars first.
+ One bar looks about one and a half times as tall as the other :: The real difference is only 5%. Because bars are compared by length, their axis has to start at zero.
- None, until they read the axis :: Many readers never look at the axis.
@play axis
This bar chart compares last year (78%) with this year (82%). With the slider you change the value at which the axis starts.
# 1 | 6 | 0.1 | 1.5 | 0.2 | {} times | 1.5 times
? The axis starts at 70%. How many times taller than last year's bar does this year's bar look?
= Move the slider to 77% and compare the bars. :: s1>=77
= Move the slider to 0% and compare them again. :: s1<=0
> In reality, 82% is 1.05 times as much as 78%. When the axis starts at 77%, the bar looks five times taller. Bars need an axis that starts at zero, because we compare their lengths. Line charts and scatter plots do not need this.
@watch
- 8EMW7io4rSI | Storytelling with Data – Cole Nussbaumer Knaflic – Talks at Google | Talks at Google | 57
@read
- Open Visualization Academy | https://openvisualizationacademy.org/
- Fundamentals of Data Visualization, Claus Wilke | https://clauswilke.com/dataviz/
- What to consider when choosing colours, Datawrapper | https://www.datawrapper.de/blog/colorguide
- From Data to Viz, a chart chooser | https://www.data-to-viz.com/
@lab 2-3-three-charts.ipynb | Three charts of the same data | 120
You start with a chart that is correct but hard to understand. You draw the same data in three other ways, choose the best version and explain why. Then you write a title and a one-page report to go with it.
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
? A line chart of temperatures has an axis from 15 to 25 °C. Is this misleading?
- Yes, every axis must start at zero
+ No, lines are read by slope and position, and zero means nothing special here
- Yes, unless it's labelled
- Only in a report
> Bars need zero because you read their length. A line shows change, so pick a range where the change can be seen, and label it.
? Five lines, five colours, a legend on the right. What's the first improvement?
- Thicker lines
- A 3D effect
+ Write the name at the end of each line, and show the less important ones in grey
- A darker background
> If the names are next to the lines, the reader does not have to look at a legend. Grey for the other lines makes the main point easier to see.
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
Think of a chart you made recently. What should the reader have learned from it, and did the chart show this clearly?
> My chart showed the sales of five regions as five coloured lines. I wanted people to notice that sales in the west had stopped growing, but nothing in the chart pointed to it. I would now draw four lines in grey and only the west in colour, with the title "Sales in the west have not grown since 2024".
`);
