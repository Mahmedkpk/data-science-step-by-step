mod(String.raw`
5.1 | How big-data systems work
@intro
"Big data" means data that is too large for the usual tools. In this lesson you learn how data is divided over many computers, why some file formats are much faster than others and how to decide whether you need such a system at all.
@idea
### What takes time
Reading data from memory is about 100 times faster than reading it from a fast disk. Sending data over a network is usually slower still. Systems for large data are therefore designed to read less, move less and do many things at the same time.

### Dividing the work
The data is cut into {{partitions::Parts of a table that are stored and processed separately, usually on different computers.}} and stored on many computers. Each partition is kept in two or three copies, because in a large system some computers are always out of order.

A calculation then has three steps. This pattern is called MapReduce, and most later systems still use it:

1. **Map**: each computer processes its own partitions. For example, it writes "(day, 1)" for each trip.
2. **Shuffle**: rows with the same key are sent to the same computer. This is usually the slowest step.
3. **Reduce**: each computer combines the rows for its keys. For example, it adds up the ones.

If one key is much more common than the others, one computer gets most of the work and the others have to wait. This is called {{skew::A few keys have many more rows than the others, so the computers that receive them take much longer.}}.

### File formats
A CSV file stores the data as text, row by row. {{Parquet::A file format that stores each column separately and compressed. It also notes the smallest and largest value of each block.}} stores it column by column and compresses it. This has two advantages. If your question needs 2 of 40 columns, only these 2 are read. And because each block contains its smallest and largest value, a filter can skip most of the file.

Parquet files are often 5 to 10 times smaller than CSV files, and queries are 10 to 100 times faster.

### Copies that do not agree
If the connection between two copies is interrupted, a system has two choices. It can refuse to answer until the copies agree again, or it can answer with data that may be out of date. For a bank balance, the first is better. For the number of likes on a post, the second is fine. This trade-off is known as the CAP theorem.

### Do you need a cluster?
| Your data | Use |
| Fits in memory | pandas or Polars |
| Up to a few hundred GB | DuckDB on one good computer |
| Terabytes, or many users | A cloud warehouse such as BigQuery or Snowflake |
| Terabytes with your own complex code | Spark |

Most datasets are smaller than people think. Try the simple solution first and measure how long it takes.
@try
You have a file with 60 GB of bus trips and a laptop with 16 GB of memory. You want to count the trips per day. What do you need?
- A cluster of computers :: This would work, but it is much more effort than necessary.
- More memory :: You only need this if you load the whole file at once.
+ Only the laptop, with a suitable file format and tool :: The question needs only one column. DuckDB can read this column from a Parquet file part by part.
@play skew
A large table is divided over several computers. The first slider sets the number of computers. The second slider sets how many rows have the same key. The bars show how much work each computer has.
# 1 | 32 | 0.5 | 2.8 | 1.5 | {} times | not even 3 times
? You use 32 computers, and 20% of all rows have the same key. How many times faster is this than one computer?
= Set 32 computers and 0% rows with the same key. :: s1>=32 & s2<=0
= Keep 32 computers and set 20% rows with the same key. :: s1>=32 & s2>=0.2 & s2<=0.21
> One computer gets a fifth of all the work, and the other 31 have to wait for it. Even when the work is divided evenly, 32 computers are not 32 times faster, because they also need time to exchange data.
@watch
- xoA5v9AO7S0 | Distributed File Systems | Mining Massive Datasets, Stanford | 15
- G3S1fhCBRkY | Lecture 2 — The MapReduce Computational Model | Mining Massive Datasets, Stanford | 22
- UEAMfLPZZhE | Distributed Systems 1.1: Introduction | Martin Kleppmann | 14
- mBUCF1WGI_I | Distributed Systems 5.1: Replication | Martin Kleppmann | 25
- 9uCP3qHNbWw | Distributed Systems 7.3: Eventual consistency | Martin Kleppmann | 14
@read
- Mining of Massive Datasets, chapter 2 | http://www.mmds.org/
- Why DuckDB | https://duckdb.org/why_duckdb
- Distributed Systems, Martin Kleppmann, the full lectures | https://www.youtube.com/playlist?list=PLeKd45zvjcDFUEv_ohr_HdUFe97RItdiB
@code
### MapReduce in Python
Four simulated machines each have some of the trips. Write the map step and the reduce step to calculate the average delay per line. You cannot simply average the averages, so think about which numbers each machine has to send.
--- start
from collections import defaultdict
machines = [
    [("Red", 4), ("Red", 6), ("Blue", 1)],
    [("Blue", 3), ("Blue", 2)],
    [("Red", 20)],
    [("MAX", 5), ("Blue", 10), ("MAX", 7)],
]

def map_step(rows):
    """Summarizes the rows of one machine. Returns a dict that contains, for each line, the values to send."""
    out = {}
    return out                       # write your code here

def shuffle(summaries):
    piles = defaultdict(list)
    for s in summaries:
        for line, value in s.items():
            piles[line].append(value)
    return piles

def reduce_step(values):
    """Combines the values from all machines for one line and returns the average delay."""
    return 0.0                       # write your code here

piles = shuffle([map_step(m) for m in machines])
print({line: reduce_step(v) for line, v in piles.items()})
--- check
piles = shuffle([map_step(m) for m in machines])
res = {line: reduce_step(v) for line, v in piles.items()}
ok(res == {"Red": 10.0, "Blue": 4.0, "MAX": 6.0}, "Red 10, Blue 4, MAX 6")
ok(sum(len(v) for v in piles.values()) <= 6, "Each machine sends one small summary per line and not all of its rows")
again = shuffle([map_step([r for m in machines for r in m])])
ok({l: reduce_step(v) for l, v in again.items()} == res, "The result does not depend on how the rows are divided between the machines")
--- answer
from collections import defaultdict
machines = [
    [("Red", 4), ("Red", 6), ("Blue", 1)],
    [("Blue", 3), ("Blue", 2)],
    [("Red", 20)],
    [("MAX", 5), ("Blue", 10), ("MAX", 7)],
]

def map_step(rows):
    """Summarizes the rows of one machine. Returns a dict that contains, for each line, the values to send."""
    out = {}
    for line, delay in rows:
        total, count = out.get(line, (0, 0))
        out[line] = (total + delay, count + 1)      # you can add up totals and counts later, but not averages
    return out

def shuffle(summaries):
    piles = defaultdict(list)
    for s in summaries:
        for line, value in s.items():
            piles[line].append(value)
    return piles

def reduce_step(values):
    """Combines the values from all machines for one line and returns the average delay."""
    return sum(t for t, _ in values) / sum(c for _, c in values)

piles = shuffle([map_step(m) for m in machines])
print({line: reduce_step(v) for line, v in piles.items()})
@lab 5-1-csv-vs-parquet.ipynb | Compare CSV and Parquet | 60
You create ten million rows of bus data and save them as CSV and as Parquet. You compare the file sizes, answer the same three questions with pandas and with DuckDB and measure the times. Then you sort the file and see how this makes a filter faster.
@quiz
? Your query uses 3 of 60 columns. Why is Parquet so much faster than CSV? !
- It's kept in memory
+ It stores columns separately, so only those three are read
- It has fewer rows
- It uses the graphics card
> Parquet lets you skip the 57 columns you don't need. Values of one kind side by side also compress better.
? Which step of a distributed job usually costs the most? !
- Map
+ Shuffle
- Reduce
- Starting the program
> The rows are sent over the network, and all machines have to wait for the last one.
? One store has half of all sales. You group by store on 50 machines. What happens?
- Work is spread evenly anyway
+ One machine gets half the rows, and the other 49 finish early and wait
- The job fails at once
- Sales are lost
> Grouping sends all of a store's rows to one machine, so the biggest store sets the finish time. Add up on each machine first, or split the big store.
? You have 4 GB of data and a slow pandas script. A colleague suggests a Spark cluster. First move?
- Agree
+ Try DuckDB or Polars on the same machine, reading only the columns you need
- Buy a bigger laptop
- Sample 1% for ever
> 4 GB fits on one good laptop once you read only what you need. A cluster adds setup, cost and waiting between machines.
? A shop shows "3 left in stock" from a copy that's two seconds old. What trade was made?
+ Answering fast over being exactly right
- Being right over answering at all
- Security over speed
- None
> The copy may be a few seconds old. This is fine for the shop page, as long as the exact number is checked when someone pays.
@back
Your manager has read that the company needs "big data infrastructure". You have 30 GB of sales records. What do you answer?
> 30 GB fits on an ordinary laptop. If we save the data as Parquet and use DuckDB, most questions take seconds, and there is nothing to pay or maintain. If many people need the data at the same time, or if it becomes a hundred times larger, we can move it to a cloud warehouse later.
`);

mod(String.raw`
5.2 | Warehouses and pipelines
@intro
Companies collect data from many systems and need it in one place for reports and analysis. In this lesson you learn how a data warehouse is structured and how to build a pipeline that loads new data every day, checks it and can be run again safely.
@idea
### Two kinds of databases
The database behind an app or a shop handles many small changes, such as one new order. A data warehouse handles a few large questions, such as the total of all orders in three years. If you ask large questions in the shop's database, you slow down the shop. For this reason, the data is copied to a warehouse.

### Three layers
| Layer | Content | Rule |
| Raw | The data exactly as it arrived | Never change it, so that you can always start again |
| Staging | Cleaned data with correct types and names | No calculations yet |
| Marts | The tables that people use | Clear names, and it is clear what one row means |

Marts often have the form of a {{star schema::One large table of events, such as sales, connected to small tables that describe the stores, products and dates.}}. In the centre is a **fact table** with one row per event, such as a sale. Around it are **dimension tables** that describe the stores, products and dates. Some information is stored more than once, but the queries become short and fast.

### What makes a pipeline reliable
1. **It can be repeated.** Running the same day twice gives the same result as running it once. This property is called {{idempotent::Doing something twice has the same effect as doing it once.}}. To achieve it, delete the rows of that day and insert them again in one transaction.
2. **It is incremental.** It processes only the new data and not the whole history.
3. **It can process past days.** The date is an input, so you can run March again after you have corrected an error.
4. **It reports errors.** It checks its own results and sends a message if something is wrong.

### Checks
After each step, test whether the keys are unique, the important columns are filled, every sale belongs to a store, the number of rows is normal and the newest row is recent. If a check fails, the pipeline should stop before the incorrect table replaces the good one.

### Running the pipeline
Begin with a simple scheduled job, for example with GitHub Actions. If you have many steps that depend on each other, use an orchestrator such as Airflow, Dagster or Kestra. For the SQL steps, many companies use {{dbt::A tool that runs SQL steps in the right order, tests the results and shows which tables depend on each other.}}.

### A course with other people
The Data Engineering Zoomcamp is a free course that covers this module in nine weeks, together with thousands of other participants. The next live course begins on Monday, 18 January 2027. You need to take part in the live course to get a certificate, and you can [register here](https://datatalks.club/courses/de-zoomcamp#register). It requires only Python and SQL.
@try
Your nightly job stops with an error after it has loaded half of Tuesday's data. You run it again. What should happen?
- It adds all of Tuesday's rows :: Half of the rows would then be in the table twice, and probably nobody would notice.
+ In the end, Tuesday's data is in the table exactly once :: Every job fails at some point, so it should be safe to run it again.
- It refuses to run :: This prevents errors, but someone would have to repair it by hand during the night.
@play rerun
Every night, a job adds the rows of the day to a table. With the buttons you load the next day or run the last day again, as you would after an error. You can also choose how the job writes the data. The figure compares the number of rows with the correct number.
? The job fails halfway, so you run it again. What happens to the totals if the job adds rows each time?
- Nothing, because the rows are the same :: The table does not check this and stores them again.
+ The day is counted twice, without an error message :: The totals are too high, and nobody is informed.
- The database refuses the rows :: This only happens if you have told it which rows must be unique.
= Select “Add rows” and press “Run the last day again” twice. :: p1=0 & b2>=1
= Select “Replace the day” and press “Run the last day again” once more. :: p1=1 & b2>=1
> A job that replaces the whole day can be run as often as you like. Build your pipelines in this way from the beginning, because sooner or later you will have to run a day again.
@watch
- -JLnp-iLins | What is workflow orchestration? | Kestra | 5
- jrHljAoD6nM | Data Warehouse and BigQuery | Data Engineering Zoomcamp | 23
- gsKuETFJr54 | What is dbt? | Data Engineering Zoomcamp | 7
- ueVy2N54lyc | Build the First dbt Models | Data Engineering Zoomcamp | 55
@read
- Data Engineering Zoomcamp, all modules | https://github.com/DataTalksClub/data-engineering-zoomcamp
- How we structure our dbt projects | https://docs.getdbt.com/best-practices/how-we-structure/1-guide-overview
- Star schemas, the Kimball techniques | https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/
@code sqlite3
### A load that can be repeated
\`load_day\` adds the rows of one day. Change it so that it can be run again safely. It should replace the existing rows of that day, and if an error occurs in the middle, the old rows should remain.
--- start
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE requests (day TEXT, id TEXT, service TEXT)")

def load_day(db, day, rows):
    """rows is a list of (id, service)."""
    for id_, service in rows:
        if service is None:
            raise ValueError("a row has no service")
        db.execute("INSERT INTO requests VALUES (?, ?, ?)", (day, id_, service))
    db.commit()
    # your code here: use "with db:" so that all changes are saved together or not at all,
    # and delete the day's old rows first

monday = [("a", "Pothole"), ("b", "Tree")]
load_day(db, "2026-06-01", monday)
load_day(db, "2026-06-01", monday)
print("rows after loading Monday twice:", db.execute("SELECT COUNT(*) FROM requests").fetchone()[0])
--- check
import sqlite3
t = sqlite3.connect(":memory:"); t.execute("CREATE TABLE requests (day TEXT, id TEXT, service TEXT)")
count = lambda day: t.execute("SELECT COUNT(*) FROM requests WHERE day = ?", (day,)).fetchone()[0]
load_day(t, "d1", [("a", "x"), ("b", "y")]); load_day(t, "d2", [("c", "x")]); load_day(t, "d1", [("a", "x"), ("b", "y")])
ok(count("d1") == 2 and count("d2") == 1, "If you load a day twice, its rows appear only once and other days do not change")
load_day(t, "d1", [("a", "x"), ("b", "y"), ("z", "late arrival")])
ok(count("d1") == 3, "Corrected data replaces the old data")
try:
    load_day(t, "d1", [("a", "x"), ("bad", None)])
except ValueError:
    pass
ok(count("d1") == 3, "If an error occurs, the old rows are still there")
--- answer
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE requests (day TEXT, id TEXT, service TEXT)")

def load_day(db, day, rows):
    """rows is a list of (id, service)."""
    with db:                                         # saves all changes or none of them
        db.execute("DELETE FROM requests WHERE day = ?", (day,))
        for id_, service in rows:
            if service is None:
                raise ValueError("a row has no service")
            db.execute("INSERT INTO requests VALUES (?, ?, ?)", (day, id_, service))

monday = [("a", "Pothole"), ("b", "Tree")]
load_day(db, "2026-06-01", monday)
load_day(db, "2026-06-01", monday)
print("rows after loading Monday twice:", db.execute("SELECT COUNT(*) FROM requests").fetchone()[0])
@lab 5-2-pipeline.ipynb | Build a daily pipeline | 180
You build a pipeline with the three layers raw, staging and mart, using DuckDB and Calgary's service requests. The date is an input, every step can be repeated and five checks protect the final table. Then you cause an error on purpose, correct a day in the past and schedule the pipeline with GitHub Actions.
@quiz
? What does idempotent mean for a daily load? !
- It runs every day
- It never fails
+ Running it twice gives the same result as running it once
- It loads all history each time
> Loads fail halfway and get run again. If a rerun replaces the day's rows instead of adding them twice, nobody has to clean up.
? In a sales mart, which is the fact table? !
- The list of stores
+ One row per item sold, with quantity and price
- The calendar
- The list of products
> Facts are events with numbers you add up. Stores, products and dates describe those events, so they're dimensions.
? You find a bug in how April was calculated. What makes it easy to fix?
- A careful manual update
+ The raw data is untouched and the date is an input, so you rerun April
- A backup of the dashboard
- Nothing, April is lost
> Fix the code, run April again, and the corrected numbers replace the old ones. No editing by hand.
? A source renames a column overnight. What should happen in the morning?
- The dashboard shows zeros
- The column is filled with blanks
+ A check fails, yesterday's good table stays up, and someone gets a message
- The job fixes the name by guessing
> Correct numbers from yesterday are better than wrong ones from today. The check makes sure that someone notices the problem.
? Why not run the analysts' queries on the shop's live database?
+ One heavy query can slow down checkout for everyone
- It has different numbers
- Analysts can't use it
- It isn't allowed to hold history
> The shop's database is built for many tiny reads and writes. One query over years of orders can hold them all up.
@back
Explain to a shop owner why you want to copy the sales data into a second database for reports.
> Your cash register system is built to record one sale at a time very quickly. If I ask it to add up three years of sales on a busy Saturday, your customers have to wait. So each night I copy the day's sales to a second database that is made for large questions. I check that nothing is missing and use this copy for all reports.
`);

mod(String.raw`
5.3 | Spark in practice
@intro
Spark is the most common tool for processing tables that are too large for one computer. If you know pandas and SQL, its commands will look familiar. What is new is that you have to think about how the data moves between computers.
@idea
### How Spark works
Your code runs on a **driver**, which creates a plan and divides it into **tasks**. The tasks run on many **executors**, and each task processes one partition of the data.

### Lazy evaluation
Commands such as \`filter\`, \`select\`, \`join\` and \`groupBy\` do not run immediately. Spark only adds them to a plan. The work begins when you ask for a result, for example with \`count\`, \`show\` or \`write\`.

This allows Spark to improve the plan before it runs. It also means that an error may appear much later than the line that caused it. If you ask for three results, Spark does the whole work three times, unless you save the data in between with \`cache\`.

### Narrow and wide steps
- **Narrow** steps, such as filtering or adding a column, work within one partition. They are fast.
- **Wide** steps, such as grouping, joining and sorting, need rows from different partitions. Spark has to move the data between computers, which is called a shuffle. They are slow.

If a job is slow, look for shuffles first. \`df.explain()\` prints the plan, and each \`Exchange\` in it is a shuffle.

### Two ways to join
| | Shuffle both tables | Copy the small table |
| Name in Spark | SortMergeJoin | BroadcastHashJoin |
| Data that is moved | Both tables | Only the small table |
| When to use | Both tables are large | One table fits in memory, up to a few hundred MB |

Spark automatically copies a table if it knows that the table is small, by default below 10 MB. Often you have to tell it:

\`\`\`
from pyspark.sql.functions import broadcast
trips.join(broadcast(stops), "stop_id")
\`\`\`

### Skew
Sometimes 199 tasks finish in 5 seconds and the last one takes 20 minutes. This means that one key has many more rows than the others. You can do three things:

- Use adaptive query execution, which divides large partitions automatically. It is switched on by default in current versions of Spark.
- Process the large key separately.
- Use {{salting::Adding a random number to a common key, so that its rows are spread over several partitions. The partial results are combined afterwards.}}.

Look at the key first. Often it is NULL or "unknown" and can be left out of the join.

### Good habits
- Filter early, and select only the columns you need.
- Use Spark's built-in functions. If you use your own Python function, every row has to be sent to Python and back.
- Write Parquet files that are partitioned by a column you often filter on, such as the date. Files of 100 MB to 1 GB work best.
@try
You join a table with 500 million trips to a list of 200 stops. It takes 40 minutes. What is most likely to help?
- More computers :: They would still have to move all 500 million rows.
+ Sending the complete list of stops to every computer :: The list is tiny, so it can be copied quickly. Then none of the trips have to be moved.
- Sorting the trips first :: Sorting also moves all of the data.
@play shuffle
Two tables are spread over several computers and have to be joined. The bars show how much data is sent over the network with each method. The sliders set the size of the two tables and the number of computers.
? One table has 500 GB and the other 180 MB, on ten computers. Which method sends less data?
- Moving both tables so that matching rows meet :: This moves most of the large table, about 450 GB.
+ Copying the small table to every computer :: Nine copies of 180 MB are less than 2 GB, and the large table does not move at all.
- Both send the same amount :: The difference is a factor of almost 300.
= Increase the size of the small table until copying it is no longer the better method. :: s2>=1
= Set the small table back to about 180 MB and use 50 computers. :: s2<=-0.75 & s3>=50
> Copying the small table is called a broadcast join. It is often the solution when a job is slow. The small table has to fit into the memory of each computer.
@watch
- FhaqbEOuQ8U | Introduction to Spark | Data Engineering Zoomcamp | 6
- r_Sf6fCB40c | First Look at Spark/PySpark | Data Engineering Zoomcamp | 18
- ti3aC1m3rE8 | Spark DataFrames | Data Engineering Zoomcamp | 14
- 9qrDsY_2COo | GroupBy in Spark | Data Engineering Zoomcamp | 15
- lu7TrqAWuH4 | Joins in Spark | Data Engineering Zoomcamp | 17
- 68CipcZt7ZA | Anatomy of a Spark Cluster | Data Engineering Zoomcamp | 7
@read
- Zoomcamp 2026, Spark module with code | https://github.com/DataTalksClub/data-engineering-zoomcamp/tree/main/cohorts/2026/06-batch
- Spark SQL tuning guide | https://spark.apache.org/docs/latest/sql-performance-tuning.html
- Mining of Massive Datasets, chapter 2 | http://www.mmds.org/
@code
### Divide a very common key
One key has 70% of all rows. \`partition\` decides which of the 8 machines a row is sent to. Change \`salted_count\` so that the rows of this key are spread over several machines, and then combine the partial results. The totals must be exactly right.
--- start
import zlib
from collections import Counter
rows = ["unknown"] * 7000 + [f"stop{i % 300}" for i in range(3000)]
MACHINES, SALTS = 8, 16

def partition(key):
    return zlib.crc32(str(key).encode()) % MACHINES

def plain_count(rows):
    load, totals = Counter(), Counter()
    for key in rows:
        load[partition(key)] += 1
        totals[key] += 1
    return totals, max(load.values())

def salted_count(rows):
    """First counts the pairs of key and salt, then adds them up. Returns the totals and the number of rows on the busiest machine."""
    load, partial = Counter(), Counter()
    for i, key in enumerate(rows):
        salted = (key, 0)                     # your code here: use i to pick one of SALTS numbers
        load[partition(salted)] += 1
        partial[salted] += 1
    totals = Counter()
    # your code here: add up the partial counts for each real key
    return totals, max(load.values())

print("plain:  busiest machine handles", plain_count(rows)[1], "of", len(rows), "rows")
print("salted: busiest machine handles", salted_count(rows)[1])
--- check
t0, m0 = plain_count(rows)
t1, m1 = salted_count(rows)
ok(t1 == t0, "All the totals are still correct")
ok(m1 < m0 / 2, "The busiest machine has less than half as many rows as before")
--- answer
import zlib
from collections import Counter
rows = ["unknown"] * 7000 + [f"stop{i % 300}" for i in range(3000)]
MACHINES, SALTS = 8, 16

def partition(key):
    return zlib.crc32(str(key).encode()) % MACHINES

def plain_count(rows):
    load, totals = Counter(), Counter()
    for key in rows:
        load[partition(key)] += 1
        totals[key] += 1
    return totals, max(load.values())

def salted_count(rows):
    """First counts the pairs of key and salt, then adds them up. Returns the totals and the number of rows on the busiest machine."""
    load, partial = Counter(), Counter()
    for i, key in enumerate(rows):
        salted = (key, i % SALTS)
        load[partition(salted)] += 1
        partial[salted] += 1
    totals = Counter()
    for (key, _), n in partial.items():       # a second step with very few rows
        totals[key] += n
    return totals, max(load.values())

print("plain:  busiest machine handles", plain_count(rows)[1], "of", len(rows), "rows")
print("salted: busiest machine handles", salted_count(rows)[1])
@lab 5-3-spark-join.ipynb | Make a slow join faster | 120
You use Spark in Colab, so you don't need a cluster. You create a table of 20 million trips in which one key is very common, join it in the slow way and read the plan. Then you use a broadcast join and compare. In the last part, both tables are large and you solve the problem with salting.
@quiz
? You write \`df2 = df.filter(...).join(other, "id")\` and it returns instantly on a huge table. Why? !
- Spark is that fast
+ Nothing has run yet, only a plan was made
- It used a sample
- The join was skipped
> Spark writes down what you ask for and only starts when you want a result, such as a count or a saved file. That's when the time is spent.
? In a Spark plan, what does \`Exchange\` mean? !
- A currency conversion
- A cached table
+ A shuffle: rows are being moved between machines
- A failed task
> Rows with the same key have to meet on one machine, so they cross the network. It's often the slowest part of a job.
? A Spark job has 200 tasks. 199 of them take 4 seconds, and one takes 15 minutes. What is the reason?
- A slow machine, probably
+ Skew: one key has most of the rows
- Too few partitions
- Lazy evaluation
> A stage is done when its last task is. Look at how many rows each key has, then split the big one, or broadcast the other table if it's small.
? You apply a Python function to a column and the job gets 10 times slower. What do you try?
+ A built-in Spark function that does the same
- More partitions
- A larger driver
- Caching the result
> Every value has to travel from Spark to Python and back, and Spark can't see inside your function. Built-in ones run where the data is.
? Your job writes 80,000 files of 40 KB. What's the trouble?
- Nothing, small files are quick
+ The next reader spends longer opening files than reading them
- Parquet can't be that small
- They can't be deleted
> Listing and opening a file costs about the same whatever its size. Aim for files of around 100 MB or more.
? Two tables of 400 GB, joined on customer. Which join?
- Broadcast
+ Shuffle both, since neither fits in one machine's memory
- Neither, it can't be done
- A window function
> Broadcasting copies a whole table to every machine, so it's for small ones. With two big tables, both are moved so that equal keys meet.
@back
A Spark job has become slow since last week. Describe step by step how you would find the reason.
> First I would open the Spark UI and find the stage that takes the longest. Then I would check whether all of its tasks are slow or only one or two. If it is only one, I would look for a very common key, which is often NULL. If all are slow, I would read the plan and count the shuffles. Maybe one table can be broadcast, or I can filter earlier or read fewer columns. I would change one thing at a time and measure again.
`);

mod(String.raw`
5.4 | Streams, NoSQL and spatial data
@intro
This lesson covers three topics that appear in many data engineering jobs: data that arrives continuously, such as the positions of buses; databases that do not use tables; and data about places.
@idea
### Data streams
A streaming platform such as Kafka works like a log to which new events are always added at the end. Programs that send events are called producers. They write to a {{topic::A named stream of events, such as bus-positions.}}, which is divided into partitions. Programs that read events are called consumers, and each one remembers its own position.

The events are stored for several days, so a consumer can go back and read them again after an error. The order is only guaranteed within one partition. For this reason, all events of one bus should go to the same partition.

Most systems guarantee that each event arrives at least once, so some may arrive twice. The receiver has to recognize repeated events and ignore them.

### Event time and processing time
{{Event time::The time at which something happened.}} is when something happened. {{Processing time::The time at which your system received the information.}} is when your system received it. The two can be different, for example when a bus drives through a tunnel. You should usually count events by event time.

But then you need to decide how long to wait for late events. This limit is called a {{watermark::A rule such as "I wait two minutes for late events". After that, the time window is closed.}}. If you wait longer, the result is more complete but arrives later.

Events are counted in windows of time:

- **Tumbling windows** follow each other without overlap, for example every five minutes.
- **Sliding windows** overlap, for example the last ten minutes, updated every minute.
- **Session windows** contain a period of activity and end after a pause.

Check first whether you need a stream at all. If people look at the number once an hour, a job that runs every 15 minutes is much simpler.

### Databases without tables
| Type | Good for | Example |
| Key–value | Very fast access by id | Redis |
| Document | Objects with different fields | MongoDB |
| Wide column | Very large numbers of writes | Cassandra |
| Graph | Connections over many steps, such as in fraud detection | Neo4j |
| Search or vector | Searching text, finding similar items | Elasticsearch, pgvector |

With tables, you store the facts and can ask any question later. With most of the other databases, you have to know the questions in advance and store the data to fit them. PostgreSQL can do many of these things too, so it is a good first choice.

### Data about places
Spatial data contains points, lines or areas. Two things often cause errors:

- Latitude and longitude are angles and not distances. To calculate a distance, use a suitable formula or convert the data to a {{coordinate system::A way to show the curved surface of the earth on a flat map, usually with coordinates in metres.}} in metres.
- To find the area that contains a point, the database would have to compare the point with every area. A spatial index makes this much faster by checking simple rectangles first.
@try
A bus has no signal in a tunnel. It was there at 8:04, but its position arrives at 8:09. To which five-minute window does this position belong?
+ 8:00 to 8:05, because it happened then :: You should count events by the time they happened. You also have to decide how long you wait for late ones.
- 8:05 to 8:10, because it arrived then :: A short loss of signal would then look like a change in traffic.
- To none, it should be ignored :: Sometimes this is necessary, but it should be a deliberate decision.
@play windows
Buses send their positions, and some arrive several minutes late. Each event is placed by the minute it happened and the minute it arrived. The blocks are five-minute windows. The slider sets how long a window stays open for late events.
# 0 | 46 | 1 | 14 | 3 | {} of 46 | 14 of 46
? Each window closes as soon as its five minutes are over. How many of the 46 events arrive too late to be counted?
= Set the waiting time to zero. :: s1<=0
= Find the shortest waiting time with which every event is counted. :: n2<=0 & n3<=10
> You have to choose between a fast result and a complete one. For a live map, a short waiting time is better. For a monthly report, you can wait longer. Ask the people who use the result what they need.
@watch
- YDUgFeHQzJU | PyFlink Stream Processing Tutorial: Build a Real-Time Pipeline with Kafka, Redpanda and Python | Data Engineering Zoomcamp | 92
@read
- Zoomcamp 2026, streaming module with code | https://github.com/DataTalksClub/data-engineering-zoomcamp/tree/main/cohorts/2026/07-streaming
- Confluent, Apache Kafka 101 | https://developer.confluent.io/courses/apache-kafka/events/
- Introduction to PostGIS, a free workshop | https://postgis.net/workshops/postgis-intro/
@code
### Count events with a watermark
Each event has two times: the minute it happened and the minute it arrived. The events are sorted by arrival. Count them in five-minute windows by the time they happened. A window closes when an event arrives later than the end of the window plus \`wait\`. Ignore events for closed windows, but count how many there are.
--- start
from collections import Counter
events = [(1, 1), (3, 3), (4, 6), (6, 7), (2, 8), (9, 9), (8, 12), (11, 13), (4, 14), (13, 16), (12, 21)]

def window_counts(events, size=5, wait=2):
    counts, dropped = Counter(), 0
    for happened, arrived in events:
        start = 0                        # your code here: the start of the window for this event
        closed = False                   # your code here: is this window already closed?
        if closed:
            dropped += 1
        else:
            counts[start] += 1
    return dict(counts), dropped

for wait in (0, 2, 10):
    print("wait", wait, window_counts(events, wait=wait))
--- check
c, d = window_counts(events, wait=2)
ok(c == {0: 3, 5: 3, 10: 2}, "With a waiting time of 2 minutes, the windows have 3, 3 and 2 events")
ok(d == 3, "Three events arrive after their window has closed")
ok(window_counts(events, wait=0)[1] == 6, "Without a waiting time, six events are lost")
ok(window_counts(events, wait=10)[1] == 0, "With a waiting time of 10 minutes, no event is lost")
--- answer
from collections import Counter
events = [(1, 1), (3, 3), (4, 6), (6, 7), (2, 8), (9, 9), (8, 12), (11, 13), (4, 14), (13, 16), (12, 21)]

def window_counts(events, size=5, wait=2):
    counts, dropped = Counter(), 0
    for happened, arrived in events:
        start = happened // size * size
        closed = arrived > start + size + wait
        if closed:
            dropped += 1
        else:
            counts[start] += 1
    return dict(counts), dropped

for wait in (0, 2, 10):
    print("wait", wait, window_counts(events, wait=wait))
@code numpy
### Find the nearest bus stop
In Calgary, one degree of longitude is about 70 km and one degree of latitude is about 111 km. A calculation that treats both as equal gives a wrong result here. Write the haversine distance and use it to find the nearest stop.
--- start
import numpy as np
stops = {"North stop": (51.0560, -114.0700), "East stop": (51.0500, -114.0620)}
rider = (51.0500, -114.0700)

def naive(a, b):
    return np.hypot(a[0] - b[0], a[1] - b[1])

def metres(a, b):
    """Returns the distance between two points on the earth. The points are (latitude, longitude) in degrees."""
    lat1, lon1, lat2, lon2 = np.radians([a[0], a[1], b[0], b[1]])
    h = 0.0        # your code here: sin²(Δlat/2) + cos(lat1)·cos(lat2)·sin²(Δlon/2)
    return 2 * 6371000 * np.arcsin(np.sqrt(h))

def nearest(point, stops, distance):
    return min(stops, key=lambda name: distance(point, stops[name]))

print("naive says", nearest(rider, stops, naive))
print("metres says", nearest(rider, stops, metres), {n: round(float(metres(rider, p))) for n, p in stops.items()})
--- check
ok(abs(metres((51, -114), (52, -114)) - 111195) < 50, "One degree of latitude is 111 km")
ok(abs(metres((51, -114), (51, -113)) - 69980) < 60, "In Calgary, one degree of longitude is 70 km")
ok(nearest(rider, stops, naive) == "North stop" and nearest(rider, stops, metres) == "East stop", "The nearest stop is the one in the east, at a distance of 560 metres")
--- answer
import numpy as np
stops = {"North stop": (51.0560, -114.0700), "East stop": (51.0500, -114.0620)}
rider = (51.0500, -114.0700)

def naive(a, b):
    return np.hypot(a[0] - b[0], a[1] - b[1])

def metres(a, b):
    """Returns the distance between two points on the earth. The points are (latitude, longitude) in degrees."""
    lat1, lon1, lat2, lon2 = np.radians([a[0], a[1], b[0], b[1]])
    h = np.sin((lat2 - lat1) / 2) ** 2 + np.cos(lat1) * np.cos(lat2) * np.sin((lon2 - lon1) / 2) ** 2
    return 2 * 6371000 * np.arcsin(np.sqrt(h))

def nearest(point, stops, distance):
    return min(stops, key=lambda name: distance(point, stops[name]))

print("naive says", nearest(rider, stops, naive))
print("metres says", nearest(rider, stops, metres), {n: round(float(metres(rider, p))) for n, p in stops.items()})
@lab 5-4-streams-and-maps.ipynb | Count live buses in five-minute windows | 100
You load the live positions of Calgary's buses and replay them as a stream in which some events are late. You count moving buses in windows with a watermark. Then you find out in which community each bus is and measure how much time a spatial index saves.
@quiz
? You count website visits per hour by the time your server received them. A phone was offline and sends its events at noon. What goes wrong? !
- Nothing
+ Noon looks busy because of visits that happened at 9
- The events are lost
- The hour is counted twice
> Count by the time a visit happened, not the time it arrived, and wait a while for late ones.
? Kafka may deliver the same event twice. What's the usual way to live with it? !
- Accept the double counts
- Use one partition
+ Give each event an id and make the receiver ignore ones it's already seen
- Restart every night
> Delivering at least once is easy, exactly once is hard. If the receiver remembers the ids, a repeat does no harm.
? A mobile game stores each player's profile, with different fields per player, always read whole by player id. Which fits best?
- A star schema
+ A document database
- A graph database
- A CSV per player
> Each profile is one document with whatever fields it has, and one read brings all of it. A star schema is for adding up, not for fetching one player.
? You want to find all accounts that are connected to one account through up to four transfers. Which type of database fits best?
- Key–value
- Document
+ Graph
- Wide column
> In tables, every extra step is another join on a growing result. A graph database walks from one neighbour to the next.
? A dashboard is checked at 9 am each day. Should it be fed by a stream?
- Yes, fresher is better
+ No, a job at 8 am does the same with far less to maintain
- Yes, streams are cheaper
- Only on weekdays
> The data only has to be up to date when someone looks at it. A stream runs all the time and causes more cost and work.
? Two points differ by 0.01 degrees of longitude. How far apart are they?
- About 1.1 km
+ It depends on how far north you are
- About 100 m
- About 10 km
> Lines of longitude meet at the poles. 0.01 degrees is 1.1 km at the equator and about 700 m in Calgary.
@back
Explain a watermark with the example of counting votes that arrive by mail.
> You cannot wait forever for the last letter, but you also cannot stop counting on election night, because many letters are still on their way. So you decide that a vote counts if it was mailed by election day and arrives within five days. After that, you announce the result. If you wait longer, the count is more complete but the result comes later.
`);

mod(String.raw`
5.5 | Cloud basics
@intro
Many companies rent computers and storage from a cloud provider instead of buying them. In this lesson you learn which services there are, how to run your program in a container and how to make sure that you don't get an unexpected bill.
@idea
### What you can rent
Cloud providers offer hundreds of products, but most belong to one of four groups:

| Service | What it is | Product names |
| Storage | Folders for files of any size | S3, Cloud Storage, Blob Storage |
| Virtual machines | Computers that you pay for by the second | EC2, Compute Engine, Virtual Machines |
| Functions and containers | Your code runs only when it is needed | Lambda, Cloud Run, Container Apps |
| Data warehouses | SQL on very large tables | Redshift, BigQuery, Synapse |

Storage is cheap. Computers that keep running become expensive. Moving data into the cloud is free, but moving it out usually costs money.

### Containers
{{A container::A package with your program, its libraries and its settings, so that it runs in the same way on every computer.}} contains your code and everything it needs. You describe it in a Dockerfile:

\`\`\`
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["python", "main.py"]
\`\`\`

Copy the list of libraries before the rest of the code. Docker saves the result of each line, so it does not have to install all libraries again when you change your code.

### Describe your setup in a file
If you create everything by clicking on the provider's website, nobody can rebuild it later. With a tool such as {{Terraform::A tool that creates, changes and deletes cloud services as described in a text file.}}, you describe the storage, databases and permissions in a file. You can check it, use it again and delete everything with one command.

### Permissions
Give each program its own identity and only the permissions it needs, for example to read one folder. Never write a key into your code, and never run a job with your administrator account.

### Controlling the cost
1. Create a budget alert on the first day. Note that it only sends you an email. It does not switch anything off.
2. Where the provider offers a fixed limit, use it, for example a maximum number of bytes per query.
3. Partition large tables by date, and always filter on the date.
4. Create a separate project for each experiment, and delete it when you are finished.
@try
A table has 5 TB, and your cloud warehouse charges by the amount of data it reads. You run \`SELECT * FROM events LIMIT 10\`. For how much data do you pay?
- 10 rows :: \`LIMIT\` reduces the number of rows you see, not the amount of data that is read.
+ Up to 5 TB :: In most of these systems, all columns are read before the limit is applied. Select only the columns you need, and filter by date.
- Nothing, because it is only a preview :: There is usually a free preview, but it is a separate button.
@play cloud
A query runs every hour on a table with one year of data, and you pay for the amount of data it reads. The sliders set the size of the table and which share of the columns and days the query needs. The bars show the cost per month.
? You select a tenth of the columns and one week of the year. How much of the original cost is left?
- About 10% :: This is the effect of the columns alone. The filter on the days reduces it further.
- About 2% :: This is the effect of the days alone. Selecting fewer columns reduces it further.
+ Less than 1% :: One tenth of about one fiftieth. The two savings are multiplied.
= Set the columns to 10%. :: s2<=0.1
= Keep this and set the days to 2%, which is about one week. :: s2<=0.1 & s3<=0.02
> The monthly cost goes down from \$8,640 to about \$17, for the same answer. Always name the columns you need instead of writing \`SELECT *\`, and store large tables so that a query can skip the days it does not need.
@watch
- k81mLJVX08w | BigQuery Best Practices | Data Engineering Zoomcamp | 3
- s2bOYDCKl_M | Terraform Primer | Data Engineering Zoomcamp | 10
- 3c-iBn73dDE | Docker Tutorial for Beginners [FULL COURSE in 3 Hours] | TechWorld with Nana | 180
@read
- BigQuery sandbox, no credit card needed | https://docs.cloud.google.com/bigquery/docs/sandbox
- Zoomcamp 2026, Docker and Terraform | https://github.com/DataTalksClub/data-engineering-zoomcamp/tree/main/cohorts/2026/01-docker-terraform
- Docker's own getting-started guide | https://docs.docker.com/get-started/
@code
### Estimate the cost of a dashboard
A data warehouse charges for each terabyte that is read. Calculate the monthly cost of a dashboard before it is built.
--- start
def monthly_cost(table_tb, columns_used, columns_total, days_asked, days_stored,
                 runs_per_day, price_per_tb=6.25, free_tb=1.0):
    """All columns have the same size, and the table is partitioned by day. The first free_tb per month cost nothing."""
    read = table_tb                         # your code here: how much data one run reads, in TB
    month = read * runs_per_day * 30
    return 0.0                              # your code here: the cost without the free part, but not below 0

lazy = monthly_cost(2, 40, 40, 730, 730, 24)
careful = monthly_cost(2, 4, 40, 7, 730, 24)
print(f"SELECT * every hour: {lazy:,.0f} dollars. Four columns, last week only: {careful:,.2f} dollars.")
--- check
ok(abs(monthly_cost(2, 40, 40, 730, 730, 24) - (1440 - 1) * 6.25) < 1e-6, "The first query costs about 9,000 dollars per month")
ok(abs(monthly_cost(2, 4, 40, 7, 730, 24) - max(0, 2 * 0.1 * 7 / 730 * 720 - 1) * 6.25) < 1e-9, "The improved query costs a few dollars per month")
ok(monthly_cost(0.001, 1, 10, 1, 30, 1) == 0, "If you read very little data, the cost is 0")
--- answer
def monthly_cost(table_tb, columns_used, columns_total, days_asked, days_stored,
                 runs_per_day, price_per_tb=6.25, free_tb=1.0):
    """All columns have the same size, and the table is partitioned by day. The first free_tb per month cost nothing."""
    read = table_tb * columns_used / columns_total * days_asked / days_stored
    month = read * runs_per_day * 30
    return max(0.0, month - free_tb) * price_per_tb

lazy = monthly_cost(2, 40, 40, 730, 730, 24)
careful = monthly_cost(2, 4, 40, 7, 730, 24)
print(f"SELECT * every hour: {lazy:,.0f} dollars. Four columns, last week only: {careful:,.2f} dollars.")
@todo Run a query in the cloud with a cost limit
BigQuery has a free version, the sandbox, which does not need a credit card. It includes 10 GB of storage and 1 TB of queries per month. Tables are deleted after 60 days.

1. Open BigQuery in the Google Cloud console, create a project and accept the sandbox.
2. Find the public dataset \`austin_311\` and its table \`311_service_requests\`. Before you run a query, look at the size estimate at the top right of the editor.
3. Write a query that counts the requests per month, and note the estimate. Then write \`SELECT *\` and compare the estimate.
4. In the query settings, set "maximum bytes billed" to 100 MB and run the \`SELECT *\` query. BigQuery should refuse to run it, which shows that the limit works.
5. Upload your own Parquet file from lesson 5.1 or 5.2 and partition it by day. Compare the estimate for one week with the estimate for the whole table.
6. Put the loader from lesson 5.2 into a container with the Dockerfile above and run it with \`docker run\`. If you have a credit card and want to continue, you can schedule it with Cloud Run.
7. Write three sentences in your repository: how much data your query read, what it would cost with 100 times as much data, and what you would change.
@quiz
? A budget alert fires at \$50. What happens to your running machines? !
- They stop
+ Nothing, you get an email
- They slow down
- They move to a cheaper region
> A budget only watches. To stop the spending, switch things off yourself or set up a rule that does it.
? Which one keeps costing money while nobody uses it? !
- A function that runs when called
+ A virtual machine left on
- A container that scales to zero
- A deleted project
> You rent a machine by the hour, busy or not. Functions and containers that scale to zero cost money only while they work.
? Why copy \`requirements.txt\` and install before copying the rest of the code?
- Docker needs it first
+ Finished layers are reused, so a code change doesn't reinstall every library
- It makes the image smaller
- For security
> Docker rebuilds from the first line that changed. Libraries change rarely and code changes often, so put the libraries first.
? A job needs to read one folder. What access does it get?
- Your own admin login
- Read and write on everything, to be safe
+ Its own identity, read-only, on that folder
- A key pasted in the script
> If the job is ever broken into, the thief can read one folder and nothing else. Keys pasted into code end up in git.
? What does describing your setup in Terraform give you that clicking doesn't?
+ You can review it, rebuild it and delete all of it with one command
- It's free
- It runs faster
- It avoids permissions
> The setup is a file, so changes can be reviewed and undone, and one command removes everything when you're finished.
@back
A friend wants to learn about the cloud but is afraid of a very high bill. What advice do you give?
> Begin with a service that does not need a credit card, such as the BigQuery sandbox. When you add a card later, first create a budget alert and set a limit for the amount of data per query. Use a separate project for each experiment and delete it afterwards. High bills usually come from computers that keep running and from queries that read complete tables, and you can avoid both.
`);
