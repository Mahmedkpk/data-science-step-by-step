mod(String.raw`
5.1 | How big-data systems work
@try
You have a 60 GB file of trips and a laptop with 16 GB of memory. What do you need to count trips per day?
- A cluster :: You could. It'd be a lot of moving parts for one count.
- More memory :: Only if you insist on loading everything at once.
+ The laptop, with the right file format and tool :: Yes. The question touches one column. A columnar file and DuckDB read only that, in chunks, and finish in seconds.
@idea
### Where the time goes
Reading from memory is about 100 times faster than from a fast disk, and a fast disk is faster than most networks. So big-data design comes down to three moves: read less, move less, and do things side by side.

### Split it up
Cut the data into {{partitions::Chunks of a table that can be stored and processed separately, usually on different machines.}}, put them on many machines, and send the code to the data. Each piece is kept in two or three copies, because with a thousand machines, some are always broken.

The pattern that started it all is MapReduce, and everything since is a faster version of it:

1. **Map**: each machine works on its own piece. "For each trip, write (day, 1)."
2. **Shuffle**: rows with the same key travel to the same machine. This is the expensive part.
3. **Reduce**: each machine finishes its keys. "Add up the ones."

Map scales beautifully. The shuffle is where jobs go to die, and one very common key can leave a single machine working while the rest wait. That's {{skew::A few keys have far more rows than the others, so the machine that gets them becomes the bottleneck.}}.

### Columns, not rows
A CSV stores a row at a time, as text. {{Parquet::A file format that stores each column together, compressed, with the smallest and largest value noted for each block.}} stores a column at a time, compressed. If your question needs 2 of 40 columns, it reads 2 of 40. It also notes the smallest and largest value in every block, so a filter on date can skip most of the file without opening it. Files are often 5 to 10 times smaller and queries 10 to 100 times faster. For a one-line change, that's the best deal in this course.

### Which copy is right?
With copies on many machines, a network break forces a choice: refuse to answer until they agree, or answer now and risk being out of date. A bank balance needs the first. A like counter is fine with the second. You'll see it called the CAP theorem.

### So when do you need a cluster?
| Your data | Reach for |
| Fits in memory | pandas or Polars |
| Up to a few hundred GB | DuckDB on one good machine |
| Terabytes, or many people querying | A cloud warehouse, such as BigQuery or Snowflake |
| Terabytes with heavy custom code | Spark |

Most "big data" isn't. Try the small tool first, and measure.
@play skew
You split a big table over 32 machines. Rows with the same key go to the same machine, and one key has 20% of all rows.
# 1 | 32 | 0.5 | 2.8 | 1.5 | {} times | not even 3 times
? How many times faster than one machine is it?
= 32 machines, no shared key :: s1>=32 & s2<=0
= 32 machines, one key with 20% :: s1>=32 & s2>=0.2 & s2<=0.21
> One machine gets a fifth of the work, and the other 31 wait for it. Even with the work spread evenly, 32 machines aren't 32 times faster, because they spend time on talking to each other. More machines help less than you'd think.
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
### MapReduce in plain Python
Four "machines" each hold some trips. Write the map step and the reduce step to find the average delay per line. There's a catch: you can't average averages, so think about what each machine must send.
--- start
from collections import defaultdict
machines = [
    [("Red", 4), ("Red", 6), ("Blue", 1)],
    [("Blue", 3), ("Blue", 2)],
    [("Red", 20)],
    [("MAX", 5), ("Blue", 10), ("MAX", 7)],
]

def map_step(rows):
    """Summarize one machine's rows: a dict from line to whatever must be sent."""
    out = {}
    return out                       # your turn

def shuffle(summaries):
    piles = defaultdict(list)
    for s in summaries:
        for line, value in s.items():
            piles[line].append(value)
    return piles

def reduce_step(values):
    """Turn everything sent about one line into its average delay."""
    return 0.0                       # your turn

piles = shuffle([map_step(m) for m in machines])
print({line: reduce_step(v) for line, v in piles.items()})
--- check
piles = shuffle([map_step(m) for m in machines])
res = {line: reduce_step(v) for line, v in piles.items()}
ok(res == {"Red": 10.0, "Blue": 4.0, "MAX": 6.0}, "Red 10, Blue 4, MAX 6")
ok(sum(len(v) for v in piles.values()) <= 6, "Each machine sends one small summary per line, not every row")
again = shuffle([map_step([r for m in machines for r in m])])
ok({l: reduce_step(v) for l, v in again.items()} == res, "The answer doesn't depend on how rows were spread out")
--- answer
from collections import defaultdict
machines = [
    [("Red", 4), ("Red", 6), ("Blue", 1)],
    [("Blue", 3), ("Blue", 2)],
    [("Red", 20)],
    [("MAX", 5), ("Blue", 10), ("MAX", 7)],
]

def map_step(rows):
    """Summarize one machine's rows: a dict from line to whatever must be sent."""
    out = {}
    for line, delay in rows:
        total, count = out.get(line, (0, 0))
        out[line] = (total + delay, count + 1)      # a total and a count can be added up later
    return out

def shuffle(summaries):
    piles = defaultdict(list)
    for s in summaries:
        for line, value in s.items():
            piles[line].append(value)
    return piles

def reduce_step(values):
    """Turn everything sent about one line into its average delay."""
    return sum(t for t, _ in values) / sum(c for _, c in values)

piles = shuffle([map_step(m) for m in machines])
print({line: reduce_step(v) for line, v in piles.items()})
@lab 5-1-csv-vs-parquet.ipynb | CSV against Parquet, timed | 60
Ten million bus pings on your own machine. Save them as CSV and as Parquet, compare the sizes, then ask the same three questions with pandas and DuckDB and time each. Finish by sorting the file and watching a filter get faster for free.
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
> Rows have to cross the network, and everyone waits for the last one.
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
> Copies can be a moment behind. That's fine for a shop window, as long as the exact count is checked when someone pays.
@back
Your manager read that you need "big data infrastructure". You have 30 GB of sales records. What do you say?
> 30 GB fits on a laptop's disk with room to spare. If we store it as Parquet and query it with DuckDB, most questions will take seconds, for free, with nothing to maintain. If many people need it at once or it grows a hundred times, a cloud warehouse is the next step, and moving there is easy.
`);

mod(String.raw`
5.2 | Warehouses and pipelines
@try
Your nightly job crashes halfway through loading Tuesday. You run it again. What do you want to happen?
- It adds Tuesday's rows again :: Then half of Tuesday is counted twice, and nobody notices for a month.
+ Tuesday ends up loaded exactly once :: Yes. A job you can safely repeat is worth more than one that never fails, because the second kind doesn't exist.
- It refuses to run :: Safe, but now a person has to get up at 3 am.
@idea
### Two kinds of database
The database behind an app handles many tiny changes: one order, one user. A warehouse handles few huge questions: all orders for three years. Running the second kind on the first will slow down the shop. So you copy data out, and shape it for asking.

### Layers
| Layer | What's in it | Rule |
| Raw | Exactly what arrived | Never edit. You can always rebuild from here |
| Staging | Cleaned, typed, renamed, one table per source | No business logic |
| Marts | Tables people use | One row means one thing, in words anyone knows |

Marts usually take a {{star schema::One wide table of events, such as sales, surrounded by small tables that describe who, what, where and when.}} shape. In the middle sits a **fact** table: things that happened, one row each, mostly numbers. Around it sit **dimensions**: store, product, date. It repeats some information on purpose, because it makes questions short and quick.

### The four properties of a good pipeline
1. **Repeatable.** Running a day twice gives the same result as once. The trick is to replace that day instead of adding to it: delete and insert in one transaction, or overwrite its partition. The word is {{idempotent::Doing it twice has the same effect as doing it once.}}.
2. **Incremental.** It processes what's new, not everything since 2019.
3. **Able to go back.** The date is an input, so you can rerun last March after fixing a bug.
4. **Loud.** It checks its own output and tells someone when it's wrong.

### Check what you built
After each step: are keys unique, are required columns filled, does every sale have a store, is today's row count about normal, is the newest row recent? When a check fails, stop before the bad table replaces the good one.

### Who runs it?
Start with a scheduled job; GitHub Actions runs one for free. When steps depend on each other and you need retries, history and alerts, use an orchestrator such as Airflow, Dagster or Kestra. For the SQL in the middle, {{dbt::A tool that runs your SQL models in the right order, tests the results, and draws a map of what depends on what.}} is close to a standard and shows up in job ads all the time.

### If you'd like company
The Data Engineering Zoomcamp is free and covers this stage in nine weeks with thousands of others: Docker, warehouses, dbt, Spark, streaming, a project. The next live run starts Monday 18 January 2027. Only the live run gives a certificate, and [you register here](https://datatalks.club/courses/de-zoomcamp#register). Joining it means doing this stage early, which is fine: it needs only Python and SQL.
@play rerun
Every night a job adds the day's rows to a table. Tonight it fails halfway, so you run it again.
? What happens to your totals?
- Nothing, the rows are the same :: The table doesn't know that. It just gets them twice.
+ That day counts twice, and nobody tells you :: No error, only totals that are too high.
- The database refuses them :: Only if you've told it which rows must be unique.
= Run the last day twice :: p1=0 & b2>=1
= Now switch to “Replace the day” :: p1=1 & b2>=1
> A job that replaces the day can run as often as you like. The word for it is idempotent. Build it that way from the start, because every job fails some night.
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
### A load you can run twice
\`load_day\` adds a day's rows. Make it safe to repeat: whatever was there for that day is replaced, and if anything goes wrong halfway, the old rows survive.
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
    # your turn: use "with db:" so everything inside happens completely or not at all,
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
ok(count("d1") == 2 and count("d2") == 1, "Loading a day twice leaves it loaded once, and other days alone")
load_day(t, "d1", [("a", "x"), ("b", "y"), ("z", "late arrival")])
ok(count("d1") == 3, "A corrected day replaces the old one")
try:
    load_day(t, "d1", [("a", "x"), ("bad", None)])
except ValueError:
    pass
ok(count("d1") == 3, "A crash halfway leaves the old rows in place")
--- answer
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE requests (day TEXT, id TEXT, service TEXT)")

def load_day(db, day, rows):
    """rows is a list of (id, service)."""
    with db:                                         # all of it, or none of it
        db.execute("DELETE FROM requests WHERE day = ?", (day,))
        for id_, service in rows:
            if service is None:
                raise ValueError("a row has no service")
            db.execute("INSERT INTO requests VALUES (?, ?, ?)", (day, id_, service))

monday = [("a", "Pothole"), ("b", "Tree")]
load_day(db, "2026-06-01", monday)
load_day(db, "2026-06-01", monday)
print("rows after loading Monday twice:", db.execute("SELECT COUNT(*) FROM requests").fetchone()[0])
@lab 5-2-pipeline.ipynb | A daily pipeline with checks | 180
Raw, staging and mart, built with DuckDB on live 311 data. Each day is an input, every step can be repeated, and five checks stand between bad data and the table people use. Then you break it on purpose, fix a day in the past, and put it on a schedule with GitHub Actions.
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
> Yesterday's right numbers beat today's wrong ones. A check at the door turns a silent error into a message.
? Why not run the analysts' queries on the shop's live database?
+ One heavy query can slow down checkout for everyone
- It has different numbers
- Analysts can't use it
- It isn't allowed to hold history
> The shop's database is built for many tiny reads and writes. One query over years of orders can hold them all up.
@back
Explain to a shop owner why you want to copy data into a second database just for reports.
> Your till is built to ring up one sale at a time, quickly. If I ask it to add up three years of sales at noon on a Saturday, your customers wait. So each night I copy the day's sales somewhere built for big questions, check that nothing's missing, and ask all my questions there.
`);

mod(String.raw`
5.3 | Spark in practice
@try
You join a table of 500 million trips to a list of 200 stops. It takes 40 minutes. What's the most likely fix?
- More machines :: You'd pay more to shuffle the same 500 million rows.
+ Send the whole list of stops to every machine :: Yes. 200 rows cost nothing to copy, and then no trip has to move at all.
- Sort the trips first :: Sorting is itself a full shuffle.
@idea
### What Spark is
Spark runs your DataFrame or SQL code across many machines. You write to a **driver**, which makes a plan and hands out **tasks** to **executors**. Each task works on one partition. If you know pandas and SQL, the code looks familiar. The thinking is new.

### It's lazy
\`filter\`, \`select\`, \`join\` and \`groupBy\` don't run. They add to a plan. Only an action, such as \`count\`, \`show\` or \`write\`, makes it go. That lets Spark reorder your steps and read less. It also means an error appears far from its cause, and that calling \`count\` three times runs everything three times, unless you \`cache\` what you reuse.

### Narrow and wide
- **Narrow** steps (filter, select, add a column) work inside a partition. Cheap.
- **Wide** steps (group, join, sort, distinct) need rows with the same key together, so they shuffle. Expensive.

When a job is slow, count its shuffles. \`df.explain()\` prints the plan, and every \`Exchange\` in it is one.

### The two joins
| | Shuffle both sides | Copy the small one |
| Spark calls it | SortMergeJoin | BroadcastHashJoin |
| Moves | Both tables | Only the small table |
| Use when | Both are big | One fits in memory, say under a few hundred MB |

Spark broadcasts on its own when it knows a table is small, under 10 MB by default. Often it doesn't know. Tell it:

\`\`\`
from pyspark.sql.functions import broadcast
trips.join(broadcast(stops), "stop_id")
\`\`\`

### When one key is huge
In the Spark UI, 199 tasks finish in 5 seconds and one runs for 20 minutes. That's skew. Three cures: turn on adaptive execution, which splits big partitions for you (on by default in current Spark); handle the giant key on its own; or {{salting::Adding a random number to a skewed key so its rows spread over several partitions, then combining the partial results.}}. Look at the key first, though. Very often it's NULL or "unknown", and shouldn't be in the join at all.

### Three habits
- Filter early and select only what you need.
- Use built-in functions. A plain Python function has to ship every row out of Spark and back.
- Write Parquet, partitioned by something you filter on, such as date. Aim for files of 100 MB to 1 GB, not a million tiny ones.
@play shuffle
You join a table of 500 GB with one of 180 MB. They're spread over ten machines, so rows have to travel before they can meet.
? What sends less data around?
- Sort both tables so that matching rows meet :: That moves nearly all of the big one, about 450 GB.
+ Give every machine a copy of the small table :: Nine copies of 180 MB is less than 2 GB, and the big table stays where it is.
- It makes no difference :: It's a difference of almost 300 times.
= Grow the small table until copying it stops being a good idea :: s2>=1
= Now 180 MB again, on 50 machines :: s2<=-0.75 & s3>=50
> Copying the small table is called a broadcast join, and it's often the fix for a slow job. It works as long as the small table fits into each machine's memory.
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
### Salt a skewed key
One key holds 70% of the rows. \`partition\` decides which of 8 machines a row goes to. Change \`salted_count\` so the big key is spread out, then combine the pieces. The totals must stay exactly right.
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
    """First count (key, salt) pairs, then add up the salts. Return totals and the busiest machine's load."""
    load, partial = Counter(), Counter()
    for i, key in enumerate(rows):
        salted = (key, 0)                     # your turn: use i to pick one of SALTS numbers
        load[partition(salted)] += 1
        partial[salted] += 1
    totals = Counter()
    # your turn: add up the partial counts for each real key
    return totals, max(load.values())

print("plain:  busiest machine handles", plain_count(rows)[1], "of", len(rows), "rows")
print("salted: busiest machine handles", salted_count(rows)[1])
--- check
t0, m0 = plain_count(rows)
t1, m1 = salted_count(rows)
ok(t1 == t0, "Every total is still exactly right")
ok(m1 < m0 / 2, "The busiest machine has less than half the work")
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
    """First count (key, salt) pairs, then add up the salts. Return totals and the busiest machine's load."""
    load, partial = Counter(), Counter()
    for i, key in enumerate(rows):
        salted = (key, i % SALTS)
        load[partition(salted)] += 1
        partial[salted] += 1
    totals = Counter()
    for (key, _), n in partial.items():       # a second, tiny round
        totals[key] += n
    return totals, max(load.values())

print("plain:  busiest machine handles", plain_count(rows)[1], "of", len(rows), "rows")
print("salted: busiest machine handles", salted_count(rows)[1])
@lab 5-3-spark-join.ipynb | A slow join, fixed | 120
Spark inside Colab, no cluster needed. Build a table of 20 million trips with one badly skewed key, join it the slow way, read the plan, then fix it with a broadcast and compare. Then make both tables big and fix the skew instead.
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
? 200 tasks. 199 take 4 seconds, one takes 15 minutes. What is it?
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
A Spark job has been slow for a week. Walk through how you'd find out why.
> First I open the UI and see which stage takes the time, and whether all its tasks are slow or only one or two. If it's one, I look for a huge key, often NULL. If all are slow, I read the plan and count the exchanges: can one side be broadcast, can I filter earlier, am I reading columns I never use? I change one thing and time it again.
`);

mod(String.raw`
5.4 | Streams, NoSQL and spatial data
@try
A bus loses signal in a tunnel at 8:04 and its position arrives at 8:09. Which five-minute window does it belong to?
+ 8:00–8:05, when it happened :: Yes. Count by when things happened. The hard part is deciding how long to wait for late arrivals.
- 8:05–8:10, when it arrived :: Then a network hiccup would look like a traffic jam.
- Neither, throw it away :: Sometimes you must. Decide it on purpose.
@idea
### A log everyone can read
A streaming platform such as Kafka is an append-only log. Producers write events to a {{topic::A named stream of events, such as bus-positions.}}, split into partitions. Consumers read at their own speed and remember their place, the **offset**. Events stay for days, so a new consumer can start from the beginning, and a broken one can rewind. Order is only guaranteed inside a partition, so choose the key with care: all events of one bus should share one.

Delivery comes in three strengths: at most once (may lose), at least once (may repeat), exactly once (hard, and only within one system). Most teams take at least once and make the receiving end ignore repeats, which is the idempotence of 5.2 again.

### Two clocks
{{Event time::When the thing happened.}} is when it happened. {{Processing time::When your system saw it.}} is when you saw it. Group by the first. Then set a {{watermark::A rule such as "I've now seen everything up to 8:05, give or take two minutes". Windows older than the watermark are closed.}}: how long to wait before closing a window. Wait longer and you're more right, later.

Windows come in three shapes. **Tumbling**: every five minutes, no overlap. **Sliding**: the last ten minutes, updated every minute. **Session**: a burst of activity until a gap.

And ask whether you need a stream at all. If people look at the number once an hour, a job that runs every 15 minutes is far simpler.

### Databases that aren't tables
| Kind | Good for | Example |
| Key–value | Look up by id, very fast: sessions, caches | Redis |
| Document | Whole objects with varying fields | MongoDB |
| Wide column | Enormous write volumes, known queries | Cassandra |
| Graph | Many-step connections: fraud rings, routes | Neo4j |
| Search or vector | Text, similarity | Elasticsearch, pgvector |

With tables, you model the facts and ask anything later. With most of these, you start from the queries and shape the data to fit, often storing the same thing twice. Postgres does a decent job of half this list, so it's a sound default.

### Where things are
Spatial data adds a column for shape: a point, a line, an area. Two things trip everyone up. Latitude and longitude are angles, so distances need a proper formula or a projected {{coordinate system::A way of flattening the globe onto a map. Calgary's own data often uses a local one measured in metres.}} in metres. And "which of these 300 areas contains this point?" is slow without a spatial index, which first checks simple boxes and only then the exact shape.
@play windows
Buses send reports as they drive. Some arrive minutes late, because a bus was in a tunnel. You count reports in blocks of five minutes and close each block as soon as it ends.
# 0 | 46 | 1 | 14 | 3 | {} of 46 | 14 of 46
? How many of the 46 reports arrive too late to be counted?
= Don't wait at all :: s1<=0
= Wait just long enough to catch every one :: n2<=0 & n3<=10
> You can be fast or complete, not both. For a live map, close early. For a monthly report, wait. It's a decision for the people who use the number, so ask them.
@watch
- YDUgFeHQzJU | PyFlink Stream Processing Tutorial: Build a Real-Time Pipeline with Kafka, Redpanda and Python | Data Engineering Zoomcamp | 92
@read
- Zoomcamp 2026, streaming module with code | https://github.com/DataTalksClub/data-engineering-zoomcamp/tree/main/cohorts/2026/07-streaming
- Confluent, Apache Kafka 101 | https://developer.confluent.io/courses/apache-kafka/events/
- Introduction to PostGIS, a free workshop | https://postgis.net/workshops/postgis-intro/
@code
### Windows with a watermark
Events arrive as (minute it happened, minute it arrived), in order of arrival. Count them in five-minute windows by when they happened. A window closes once you've seen an arrival later than its end plus \`wait\`. Anything for a closed window is dropped and counted.
--- start
from collections import Counter
events = [(1, 1), (3, 3), (4, 6), (6, 7), (2, 8), (9, 9), (8, 12), (11, 13), (4, 14), (13, 16), (12, 21)]

def window_counts(events, size=5, wait=2):
    counts, dropped = Counter(), 0
    for happened, arrived in events:
        start = 0                        # your turn: start of the window this event belongs to
        closed = False                   # your turn: has that window already closed?
        if closed:
            dropped += 1
        else:
            counts[start] += 1
    return dict(counts), dropped

for wait in (0, 2, 10):
    print("wait", wait, window_counts(events, wait=wait))
--- check
c, d = window_counts(events, wait=2)
ok(c == {0: 3, 5: 3, 10: 2}, "With a 2 minute wait: 3, 3 and 2 events")
ok(d == 3, "Three stragglers came after their window closed")
ok(window_counts(events, wait=0)[1] == 6, "With no wait, six are lost")
ok(window_counts(events, wait=10)[1] == 0, "With a 10 minute wait, none")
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
### The nearest stop, properly
Degrees aren't metres. In Calgary a degree of longitude is about 70 km and a degree of latitude about 111 km. Write the haversine distance, then find the nearest stop. The naive version, which treats degrees as if they were square, gets this one wrong.
--- start
import numpy as np
stops = {"North stop": (51.0560, -114.0700), "East stop": (51.0500, -114.0620)}
rider = (51.0500, -114.0700)

def naive(a, b):
    return np.hypot(a[0] - b[0], a[1] - b[1])

def metres(a, b):
    """Great-circle distance between two (lat, lon) points in degrees."""
    lat1, lon1, lat2, lon2 = np.radians([a[0], a[1], b[0], b[1]])
    h = 0.0        # your turn: sin²(Δlat/2) + cos(lat1)·cos(lat2)·sin²(Δlon/2)
    return 2 * 6371000 * np.arcsin(np.sqrt(h))

def nearest(point, stops, distance):
    return min(stops, key=lambda name: distance(point, stops[name]))

print("naive says", nearest(rider, stops, naive))
print("metres says", nearest(rider, stops, metres), {n: round(float(metres(rider, p))) for n, p in stops.items()})
--- check
ok(abs(metres((51, -114), (52, -114)) - 111195) < 50, "One degree of latitude is 111 km")
ok(abs(metres((51, -114), (51, -113)) - 69980) < 60, "One degree of longitude here is 70 km")
ok(nearest(rider, stops, naive) == "North stop" and nearest(rider, stops, metres) == "East stop", "The nearest stop is the east one, 560 metres away")
--- answer
import numpy as np
stops = {"North stop": (51.0560, -114.0700), "East stop": (51.0500, -114.0620)}
rider = (51.0500, -114.0700)

def naive(a, b):
    return np.hypot(a[0] - b[0], a[1] - b[1])

def metres(a, b):
    """Great-circle distance between two (lat, lon) points in degrees."""
    lat1, lon1, lat2, lon2 = np.radians([a[0], a[1], b[0], b[1]])
    h = np.sin((lat2 - lat1) / 2) ** 2 + np.cos(lat1) * np.cos(lat2) * np.sin((lon2 - lon1) / 2) ** 2
    return 2 * 6371000 * np.arcsin(np.sqrt(h))

def nearest(point, stops, distance):
    return min(stops, key=lambda name: distance(point, stops[name]))

print("naive says", nearest(rider, stops, naive))
print("metres says", nearest(rider, stops, metres), {n: round(float(metres(rider, p))) for n, p in stops.items()})
@lab 5-4-streams-and-maps.ipynb | Live buses, counted in five-minute windows | 100
Read Calgary Transit's live positions, replay them as a stream with late arrivals, and count moving buses in windows with a watermark. Then put each bus in its community with a spatial join, and see what the index saves you.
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
? "Find accounts connected to this one through up to four transfers." Which fits best?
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
> How fresh data has to be depends on when someone looks. A stream runs, costs and breaks around the clock.
? Two points differ by 0.01 degrees of longitude. How far apart are they?
- About 1.1 km
+ It depends on how far north you are
- About 100 m
- About 10 km
> Lines of longitude meet at the poles. 0.01 degrees is 1.1 km at the equator and about 700 m in Calgary.
@back
Explain a watermark using the example of counting votes that arrive by post.
> You can't wait for ever for the last envelope, and you can't close the count at midnight, because plenty are still in the post. So you say: anything postmarked by election day counts if it reaches us within five days. After that we announce the result. The longer the grace period, the more complete the count and the later the answer.
`);

mod(String.raw`
5.5 | Cloud basics
@try
You run \`SELECT * FROM events LIMIT 10\` on a 5 TB table in a warehouse that charges by data read. What do you pay for?
- 10 rows :: LIMIT trims what you're shown, not what's read.
+ Up to 5 TB :: Yes. In most of these systems, all the columns get read before the limit applies. Pick columns and filter on the partition.
- Nothing, it's a preview :: There's usually a free preview button. That isn't it.
@idea
### Four things you rent
Under the hundreds of product names there are four basics:

| You rent | What it is | Names you'll meet |
| Storage | A bottomless folder with web addresses | S3, Cloud Storage, Blob Storage |
| Computers | By the second, any size | EC2, Compute Engine, Virtual Machines |
| Functions and containers | Your code, run when called, no computer to look after | Lambda, Cloud Run, Container Apps |
| Warehouses | SQL over anything in storage | Redshift, BigQuery, Synapse |

Storage is cheap. Computers left running aren't. Moving data out of the cloud costs money, and moving it in doesn't. Read that sentence again before choosing a provider.

### Containers
{{A container::Your program packed with its libraries and settings, so it runs the same on your laptop, a colleague's and a server.}} packs your code with everything it needs. A Dockerfile is the recipe:

\`\`\`
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["python", "main.py"]
\`\`\`

Copying the requirements before the code matters: Docker keeps finished layers, so changing your code doesn't reinstall every library.

### Write your setup down
If you clicked it together, nobody can rebuild it, you included. Tools such as {{Terraform::You describe the storage, databases and permissions you want in a text file, and it creates them, changes them or removes them.}} describe the setup in a file. You can review it, copy it for testing, and remove everything with one command. That last one is why students should learn it first.

### Permissions
Give every program its own identity with the least it needs: this one may read that folder, and nothing else. Never put a key in code. Never use your own admin account for a job.

### Don't get a surprise bill
1. Set a budget alert on day one, at an amount you'd be annoyed by. Know that an alert only sends an email. It doesn't switch anything off.
2. Where a hard cap exists, set it: a maximum number of bytes per query, a maximum number of machines.
3. Partition by date and always filter on it.
4. Tag everything with a project name, and delete the project when you're done.
@play cloud
In many cloud databases you pay for what a query reads. Yours runs every hour on a table with a year of data.
? You ask for a tenth of the columns and one week of the year. What's left of the bill?
- About 10% :: That's the columns alone. The days cut it again.
- About 2% :: That's the days alone. The columns cut it again.
+ Less than 1% :: A tenth of a fiftieth. The two savings multiply.
= Ask for 10% of the columns :: s2<=0.1
= And for only one week: 2% of the days :: s2<=0.1 & s3<=0.02
> From \$8,640 a month to about \$17, for the same answer. Name the columns you need, and store the table so that a query can skip the days it doesn't need. \`SELECT *\` is how people get surprise bills.
@watch
- k81mLJVX08w | BigQuery Best Practices | Data Engineering Zoomcamp | 3
- s2bOYDCKl_M | Terraform Primer | Data Engineering Zoomcamp | 10
- 3c-iBn73dDE | Docker Tutorial for Beginners [FULL COURSE in 3 Hours] | TechWorld with Nana | 180
@read
- BigQuery sandbox, no credit card needed | https://docs.cloud.google.com/bigquery/docs/sandbox
- Zoomcamp 2026, Docker and Terraform | https://github.com/DataTalksClub/data-engineering-zoomcamp/tree/main/cohorts/2026/01-docker-terraform
- Docker's own getting-started guide | https://docs.docker.com/get-started/
@code
### What will it cost?
A warehouse charges by terabyte read. Work out the monthly price of a dashboard before anyone builds it.
--- start
def monthly_cost(table_tb, columns_used, columns_total, days_asked, days_stored,
                 runs_per_day, price_per_tb=6.25, free_tb=1.0):
    """Columns are assumed equal in size and the table is partitioned by day. The first free_tb each month is free."""
    read = table_tb                         # your turn: what one run really reads, in TB
    month = read * runs_per_day * 30
    return 0.0                              # your turn: the cost after the free part, never below 0

lazy = monthly_cost(2, 40, 40, 730, 730, 24)
careful = monthly_cost(2, 4, 40, 7, 730, 24)
print(f"SELECT * every hour: {lazy:,.0f} dollars. Four columns, last week only: {careful:,.2f} dollars.")
--- check
ok(abs(monthly_cost(2, 40, 40, 730, 730, 24) - (1440 - 1) * 6.25) < 1e-6, "Reading everything hourly costs about 9,000 dollars a month")
ok(abs(monthly_cost(2, 4, 40, 7, 730, 24) - max(0, 2 * 0.1 * 7 / 730 * 720 - 1) * 6.25) < 1e-9, "The careful version costs a few dollars")
ok(monthly_cost(0.001, 1, 10, 1, 30, 1) == 0, "Small use stays inside the free part")
--- answer
def monthly_cost(table_tb, columns_used, columns_total, days_asked, days_stored,
                 runs_per_day, price_per_tb=6.25, free_tb=1.0):
    """Columns are assumed equal in size and the table is partitioned by day. The first free_tb each month is free."""
    read = table_tb * columns_used / columns_total * days_asked / days_stored
    month = read * runs_per_day * 30
    return max(0.0, month - free_tb) * price_per_tb

lazy = monthly_cost(2, 40, 40, 730, 730, 24)
careful = monthly_cost(2, 4, 40, 7, 730, 24)
print(f"SELECT * every hour: {lazy:,.0f} dollars. Four columns, last week only: {careful:,.2f} dollars.")
@todo The same job in the cloud, with a spending cap
BigQuery has a sandbox that needs no credit card. It gives you 10 GB of storage and 1 TB of queries a month, and tables expire after 60 days.

1. Open BigQuery in the Google Cloud console, create a project and accept the sandbox.
2. In the public dataset \`austin_311\`, find the table \`311_service_requests\`. Before running anything, look at the size estimate at the top right of the editor.
3. Write a query for requests per month. Note the estimate. Now try \`SELECT *\` and look again.
4. Under query settings, set "maximum bytes billed" to 100 MB, and run the \`SELECT *\`. It should refuse. That refusal is what you came for.
5. Load your own Parquet file from lab 5.1 or 5.2, partition it by day, and compare the estimate for one week with the estimate for all of it.
6. Pack the loader from 5.2 in a container with the Dockerfile above, and run it with \`docker run\`. If you have a card and want to go on, Cloud Run can run it on a schedule.
7. Write three sentences in your repo: what it read, what it would cost at 100 times the size, and what you'd change.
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
A friend wants to "learn cloud" and is scared of a huge bill. What do you tell them?
> Start with something that doesn't take a card at all, like the BigQuery sandbox. When you do add a card, set a budget alert first, cap what a single query can read, and make one project per experiment so you can delete the whole thing afterwards. Bills come from machines left running and queries that read everything, and both are easy to avoid.
`);
