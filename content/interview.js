/* Interview practice: eight sets of five. Each card has a question and an answer to compare with. */
COURSE.decks = [
  { title: 'SQL', cards: [
    { q: 'A table has one row per order. How do you find each customer’s second order?', a: `Number the orders within each customer, then keep number two.

\`\`\`
SELECT * FROM (
  SELECT o.*, ROW_NUMBER() OVER (
    PARTITION BY customer_id ORDER BY ordered_at, order_id) AS n
  FROM orders o
) t WHERE n = 2
\`\`\`

Say why there’s a second column in the \`ORDER BY\`: two orders in the same second would otherwise swap places from run to run. Then ask whether cancelled orders count.` },
    { q: 'You join orders to customers and the total revenue goes up. What happened, and how do you find out?', a: `The join made copies of orders, because the customer table has more than one row for some customers. I’d count rows before and after, then look for repeated keys:

\`\`\`
SELECT customer_id, COUNT(*) FROM customers GROUP BY 1 HAVING COUNT(*) > 1
\`\`\`

The fix is to decide which customer row is right, not to put \`DISTINCT\` on the end. That hides the problem and can remove real orders.` },
    { q: 'What’s the difference between WHERE and HAVING? And where does a condition on the right-hand table of a LEFT JOIN go?', a: `\`WHERE\` filters rows before grouping. \`HAVING\` filters groups after it.

With a left join, a condition on the right-hand table belongs in the \`ON\` part. In \`WHERE\` it throws away the rows with no match, because comparing with a blank is never true, and the left join quietly becomes an inner one.` },
    { q: 'How would you get the share of new users who come back in the week after signing up, by signup week?', a: `One row per user with their first day. Join their later activity, limited to days 7 to 13 after it. Then per signup week: users with at least one such day, divided by all users who signed up.

Two traps to say out loud. Weeks that aren’t finished yet will look bad, so leave them out. And count users, not visits.` },
    { q: 'A query takes four minutes. What do you do?', a: `Read the plan first. I’m looking for a full scan of a large table, a join that explodes, or a sort that spills to disk.

Then in this order: read fewer columns and fewer days, filter before joining, stop wrapping the filtered column in a function (it blocks the index or the partition), then an index or a partition that matches the filter. Last, if it’s run all day, save the result as a table. I’d measure after each step, and check that the answer didn’t change.` },
  ] },
  { title: 'Statistics', cards: [
    { q: 'Explain a p-value to a product manager.', a: `Suppose the change did nothing at all. The p-value is how often we’d still see a difference this big, just by luck. If it’s 3%, luck is a poor explanation, though not an impossible one.

It isn’t the chance that the change works, and it says nothing about whether the effect is big enough to care about. For that, look at the range around the estimate.` },
    { q: 'Your 95% interval for the lift is −0.5% to +4.1%. What do you tell the team?', a: `We can’t rule out no effect, or a small loss. Most of the range is positive, and it includes gains that would matter. So it’s “promising and unproven”, not “no effect”.

What next depends on cost. If it’s cheap and easy to undo, ship it and keep measuring. If not, run it longer. I’d say how many more days it takes to halve the width: about four times the data.` },
    { q: 'When would you use a median instead of an average? And when not?', a: `Median when a few huge values would drag the average, and you want the typical case: waiting times, house prices, salaries.

Average when the total matters. If we plan crews or budgets, the average times the count is the bill, and the median isn’t. For waiting times I’d give the median *and* the slowest tenth, because the slow tail is where people get angry.` },
    { q: 'You tested 20 metrics and one has p = 0.04. Good news?', a: `No. With 20 metrics and nothing going on, you’d expect one like that. The chance of at least one false alarm is about 64%.

I’d want the main metric chosen before the test. For the rest, I’d correct for the number of looks, for example by controlling the false discovery rate, and treat what’s left as ideas for the next test.` },
    { q: 'What does it mean that two things are correlated, and how would you get closer to cause?', a: `They move together. It could be A causing B, B causing A, a third thing causing both, or the way the data was collected.

The clean way is to change A at random and watch B. If we can’t: draw what causes what, adjust for what comes before both, and look for something close to an experiment, like a rule that changed in one city and not in another. Then say which assumption the answer hangs on.` },
  ] },
  { title: 'Experiments', cards: [
    { q: 'How would you test a new checkout page?', a: `First, what will we decide, and what counts as success? Say it’s completed purchases per visitor who reaches checkout. Things that mustn’t get worse: refunds, support contacts, page speed.

Split by user, not by visit, so nobody sees both. Work out the size from today’s rate and the smallest gain worth having. Run whole weeks. Before reading any result, check that the split came out as planned. Decide by the rule we wrote down at the start.` },
    { q: 'The test is planned for four weeks. After one, it looks great. Your boss wants to stop. What do you say?', a: `If we stop whenever it looks good, we’ll be fooled far more often than 5% of the time. Early leads are often luck, and they shrink.

If stopping early is worth something, we should’ve used a method made for it, and we can next time. For now: is it losing us money to wait three weeks? If yes, that’s a business decision, and I’ll write down that the estimate is probably too high.` },
    { q: 'Group A has 50,900 people and group B has 49,100, though you asked for half and half. Does it matter?', a: `Yes. With 100,000 people, a gap that size should almost never happen by chance. Something is dropping people from one side: a slow page, a broken redirect, a filter applied after the split.

I wouldn’t read the result at all until I found it, because the missing people aren’t a random sample.` },
    { q: 'You can’t run an experiment. A new policy started in Calgary in March. How would you estimate what it did?', a: `Compare the change in Calgary with the change over the same months in places like it that had no such policy. That’s difference in differences.

The whole thing rests on the two having moved together beforehand, so I’d plot them for a couple of years before March. I’d also pretend the policy started a year earlier and check that I find nothing. And I’d ask what else changed in March.` },
    { q: 'A test shows +2% overall, but it’s negative for new users. What do you do?', a: `Ask whether we planned to look at new users. If we cut the data ten ways afterwards, one of them will look odd.

If it was planned, or there’s a good reason to believe it (new users don’t know the old layout, say), check the size of that group and the range around its number. Then I’d either show the change only to existing users or run a test just for new ones.` },
  ] },
  { title: 'Machine learning', cards: [
    { q: 'Explain overfitting to someone who doesn’t code.', a: `It’s a student who memorized last year’s exam. Perfect on those questions, lost on this year’s.

You notice it by testing on examples the model has never seen. You cure it with more data, a simpler model, or by making it pay a price for being complicated.` },
    { q: 'Why does a random forest work better than one tree? And how is boosting different?', a: `One deep tree learns every detail, including flukes. A forest grows hundreds on slightly different samples and lets them vote. Their mistakes differ, so they cancel. It mainly reduces the jumpiness.

Boosting grows small trees one after another, each correcting what’s left. It mainly reduces what a simple model gets systematically wrong. It usually scores a bit higher on tables, and it can overfit, so you stop it early.` },
    { q: 'Ridge or lasso?', a: `Both keep the weights small. Lasso pushes some to exactly zero, so it picks columns. Ridge shrinks them all and keeps them.

With many useless columns, lasso. With groups of columns that say similar things, ridge, because lasso picks one of them almost at random and may pick another tomorrow. Elastic net sits between. Scale the columns first in every case.` },
    { q: 'You have 200 columns and 5,000 rows. How do you start?', a: `By asking what each prediction is for and when it’s made, because that rules out columns that aren’t known yet.

Then a baseline with no model, then a regularized linear model on everything, then boosted trees with early stopping. Same split for all, split by time if time matters. Then I’d look at the mistakes. I wouldn’t choose columns using all the data first, because that leaks.` },
    { q: 'Your model says a loan should be refused. The customer asks why. What can you honestly say?', a: `I can say which facts pushed the score down most, compared with a typical applicant, and what the cut-off was. I can also check for the nearest change that would’ve flipped the decision.

I can’t say those facts *cause* default, or that changing one will help in real life. And if I can’t explain it at all, that’s an argument for a simpler model, because for loans we may owe people a reason.` },
  ] },
  { title: 'Judging a model', cards: [
    { q: 'A fraud model is 99.5% accurate. Impressed?', a: `Not yet. If 0.5% of payments are fraud, saying “never fraud” gets the same score.

I’d ask: of the ones it flags, how many are fraud? Of all fraud, how much does it catch? And what does each mistake cost? Then I’d set the cut-off where the total cost is lowest, or at the number of cases the team can check in a day.` },
    { q: 'Your model scored 0.93 in testing and 0.71 in the first month. What went wrong?', a: `My list, in order. A leak: a column that’s filled in after the event. A random split where it should’ve been by time or by customer. A column computed differently in live use. Then the world changing.

To find out, I’d score the model on last month’s live inputs against the same rows rebuilt from the warehouse. If the columns differ, it’s the pipeline. If they match, compare the columns one by one with the training period.` },
    { q: 'What does it mean for a model to be calibrated, and when do you care?', a: `When it says 20%, it happens about one time in five.

I care whenever the number itself is used: to price, to weigh a cost, to tell a person their risk. If we only take the top 50 from a list, the order is enough. Boosted trees and neural nets are often off. It’s cheap to fix on held-out data, and it doesn’t change the ranking.` },
    { q: 'How would you validate a model that predicts next week’s sales for each store?', a: `Copy real life. Stand at a date, train on what came before, predict the week after, move forward, repeat. Average over many weeks, including December.

Leave a gap if some data arrives late. Compare with last week’s sales and with the same week last year. And report it by store, because a good average can hide a model that’s useless for the small ones.` },
    { q: 'AUC went from 0.81 to 0.82. Ship it?', a: `Is it real? I’d resample the test rows and look at the range of the difference. On a few thousand rows, 0.01 can be nothing.

Is it useful? I’d turn it into decisions: at the cut-off we use, how many more do we catch, at what price? Then weigh that against a new thing to run and explain. Quite often the answer is no.` },
  ] },
  { title: 'Data engineering', cards: [
    { q: 'What makes a pipeline safe to run twice?', a: `Running it again gives the same result as running it once. So it replaces a day’s data as a whole, or it merges on a key. It never simply appends.

It matters because things fail halfway, and the honest fix is to press run again. I’d also give it the date as an input, not “today”, so I can redo last Tuesday.` },
    { q: 'When do you need Spark, and when don’t you?', a: `Most of the time you don’t. One machine reading Parquet with DuckDB or Polars handles tens of gigabytes, often faster than a cluster, because nothing has to cross a network.

I’d go for Spark when the data doesn’t fit on one large machine, when it’s already on a cluster, or when the work has to be spread for time. Then I’d worry about shuffles and lopsided keys.` },
    { q: 'A Spark job has 200 tasks. 199 finish in a minute and one runs for an hour. Why?', a: `One key has most of the rows, so one task gets most of the work. It’s common with blanks, test accounts or one giant customer.

I’d count rows per key to confirm. Then: drop or handle blanks separately, broadcast the small table so there’s no shuffle, turn on adaptive execution, or add a random suffix to the big key and combine afterwards.` },
    { q: 'How would you design the tables for a shop’s sales reports?', a: `One long table of facts, with one row per order line: when, which product, which customer, which store, how many, how much. Around it, small tables that describe products, customers, stores and days.

I’d say what one row is before anything else. Then I’d ask what happens when a customer moves city. If reports need the old city for old orders, keep a row per version, with from and to dates.` },
    { q: 'Batch or streaming?', a: `What does someone do with it, and how fast? A dashboard checked at nine each morning needs a nightly batch. A blocked card needs seconds.

Streaming costs more in every way: late events, restarts, state, being woken at night. So I’d start with batch, then every few minutes, and stream only if a decision really depends on seconds.` },
  ] },
  { title: 'Language models', cards: [
    { q: 'Explain attention in one minute.', a: `Each word asks: which other words do I need, to know what I mean here? It compares its question with a label on every other word, turns the matches into shares that add up to one, and takes that mix of the others’ content.

In “the trophy didn’t fit in the case because it was too big”, “it” pays most attention to “trophy”. Several of these run side by side, each free to look for something else. Nothing in it knows word order, so position has to be added.` },
    { q: 'Our support bot makes things up. How would you fix it?', a: `Find out which half fails. For 50 real questions, was the right document among the ones it was given?

If not, no prompt will help. Fix the search: smaller pieces, titles on them, words and meaning together. If it was there, fix the answering: use only the sources, quote them, and say “I don’t know”. Then check answers against their sources, and hand over to a person when the search comes back weak. Rerun the 50 after every change.` },
    { q: 'Prompt, retrieval or fine-tuning?', a: `Prompt first, always. It’s an afternoon.

Retrieval when the model lacks *facts*: our documents, today’s prices. Fine-tuning when it lacks a *habit*: a format, a tone, a narrow task done thousands of times, or when a small model has to do a large one’s job. Fine-tuning is a poor way to teach facts, and it’s out of date the day they change.` },
    { q: 'You give an agent access to email and to our customer database. What worries you?', a: `Anyone can send it an email. So a stranger’s words are read by something that can also see private data and send messages out. That’s the dangerous mix.

I’d split them, or remove one of the three. Read-only access to the database, only the customer in question, no sending without a person’s yes, limits on steps and spending, a log of everything. I wouldn’t rely on telling it to ignore instructions.` },
    { q: 'How do you test something that gives a different answer each time?', a: `With a fixed set of real questions and more than one kind of check. Hard checks that code can do: valid format, quotes exist, numbers match the source. A judge model with a short scale, which I’ve compared with my own marks on a hundred answers. And people reading a sample every week.

I’d run each question several times and report how often it’s right, not whether. And compare versions question by question.` },
  ] },
  { title: 'Cases', cards: [
    { q: 'Daily active users dropped 8% yesterday. What do you do?', a: `**Is it real?** Did the tracking change, did a job fail, is it a holiday? Compare with the same weekday.

**Where is it?** Split by platform, country, app version, new or returning. A drop in one place points to a cause. A drop everywhere points to tracking or something outside.

**When did it start?** By the hour. Lay releases, campaigns and outages next to it.

Then I’d tell people what I know, what I don’t, and when I’ll be back. If one Android version explains it, the recommendation is to roll that version back now and look for the reason after.` },
    { q: 'Should the city put sensors in every garbage bin to plan pickups?', a: `What would change? If trucks drive the same fixed route anyway, nothing. So the first question is whether routes *can* change.

Then size it: number of bins, cost of a sensor and its battery, share of pickups that are half empty, cost of a truck hour. I’d put sensors in 200 bins in two areas for two months, change routes in one and not in the other, and compare hours and overflow complaints.

I’d also ask whether last year’s pickup weights predict it without any sensors at all. My guess is that they get most of the way.` },
    { q: 'How would you predict which customers will cancel next month? And then what?', a: `Before the model: what will we do with the list, and how many people can we contact?

Define cancelling, take a picture of each customer as they were on the first of a month, and predict the month after. Test on later months. Useful columns are changes: less use than usual, a failed payment, a complaint.

Then the important part. The people most likely to leave aren’t the ones an offer will keep. So send the offer to a random half, measure the difference, and model *that*.` },
    { q: 'How many electric cars will need charging in Calgary on a cold weekday evening five years from now?', a: `I’d build it from parts and say each guess out loud. People, about 1.5 million or more. Cars, maybe 0.6 each, so around 900,000. Share that’s electric: today I’d guess about one in a hundred, so perhaps 3 to 8% by then. That’s 27,000 to 72,000.

Daily driving of 40 km at 25 kWh per 100 km in the cold is 10 kWh each. If most plug in between 5 and 10 pm, spread over five hours, that’s roughly 55 to 145 MW.

The share that’s electric matters most, so that’s what I’d look up first. And I’d check the answer against the city’s evening peak.` },
    { q: 'You’re the first data scientist at a clinic network. What do you do in the first 90 days?', a: `**First month: listen.** Sit with the front desk, the nurses and whoever writes the reports. Find the three decisions made most often on a hunch. Check what the data really holds.

**Second: one useful thing.** Probably no-shows: simple rules or a simple model, tried at one clinic, compared with a similar one.

**Third: foundations.** One trusted table of appointments with checks on it, a short list of definitions everyone agrees on, and rules for who sees what, because this is health data.

I’d say no to anything called an AI strategy until the first thing works.` },
  ] },
];
