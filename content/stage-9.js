mod(String.raw`
9.2 | Portfolio
@try
A hiring manager opens your GitHub. How long before they decide whether to keep reading?
- Ten minutes, they'll read the code :: Almost nobody opens the code first.
+ About a minute :: So the first screen has to say what you found and why it matters. The code is there for those who stay.
- They won't look :: Some won't. Those who do are the ones worth writing for.
@idea
You've built six projects and a capstone. Show three. Pick the ones closest to the job you want, and make each one easy to judge.

### What each case study needs
1. **A headline with the result.** "Alberta's power demand, forecast a day ahead with a typical miss of 1.8%" beats "Time series project".
2. **The one chart that proves it.** At the top.
3. **What you were trying to decide**, and for whom.
4. **What was hard**, and what you did about it. This is the part interviewers ask about.
5. **What you'd do next**, and what could be wrong.
6. **Links**: live version, code, data.

Keep it to one page. Use the [case-study template](#portfolio).

### Make the repo match
- README first: headline, chart, how to run it. No badges nobody reads.
- It runs from a fresh clone.
- Notebooks have been restarted and run in order.
- No keys, no private data, no 300 MB files.
- Commit messages that read like a story.

### What to leave out
Course exercises everyone has done, unless you took them somewhere new. Skill bars. "Passionate about data." A certificate wall. If a project isn't good, removing it raises the average.

### Say who did what
For group work, write one line about your part. For work where AI helped, say how, and be ready to explain every line. People who hire can tell, and they mind being fooled far more than they mind the help.
@todo Three case studies, one page each
1. List your finished projects. Next to each, write the sentence you'd want a stranger to remember. Cut to three.
2. Write each one with the [template](#portfolio). Start with the headline and the chart.
3. Give each repo a README that opens with the same headline and chart.
4. Add the links on your [progress page](#progress), then put the three on your own site, best first.
5. Ask two people, one technical and one not, to look for 60 seconds and tell you what you found. If they can't, rewrite the headline.
6. Add one line under your name on GitHub and LinkedIn: what you do, for whom, with a link to the best one.
@quiz
? Which headline works best?
- Customer Churn Prediction using XGBoost
- My ML project
+ Which gym members will quit next month? Calling the top 50 catches 30 of them
- Churn analysis v2
> It asks a question a stranger understands and answers it with a number. The others name a tool or a topic.
? You have seven projects. How many do you show?
- All seven
+ The best three, chosen for the job
- One
- As many as fit on the page
> People remember your weakest project as well as your best. Three that fit the job say more than seven that don't.
? What do interviewers most often want to talk about?
- The library versions
- The accuracy
+ What went wrong and what you did about it
- The colour scheme
> Anyone can list libraries. How you dealt with a problem shows how you'll work.
? A team of four built it. What do you write?
- Nothing, it's understood
+ One line saying which part was yours
- "We did everything together"
- Only your name
> It's honest, and it answers the question before it's asked. Be ready to explain the rest too.
@back
Tell the story of your best project out loud in 60 seconds. Then write down what you said.
> Calgary gets about 1,700 service requests a day in early summer, and some take months. I wanted to know which ones will drag on, on the day they come in. The obvious approach was accurate and useless, because it learned from a column that's only filled in later. Once I fixed that, a plain table of how late each kind of request usually runs did as well as the fancy models, until I added how each department had been doing lately. Chase the 40 most likely to stall each morning, and about 36 of them really would've been late.
`);

mod(String.raw`
9.3 | Interview practice
@try
"How would you measure whether our new homepage is better?" What's the best first sentence?
- "I'd run a t-test." :: On what? You'd be answering a question nobody's asked yet.
- "I'd use machine learning." :: Please don't.
+ "Better for whom, and what do we want people to do there?" :: Yes. Ask before you solve. They're watching how you think, not whether you know a test.
@idea
### What you'll meet
| Round | What they look for | How to practise |
| SQL | Joins, groups, windows, without panic | The [forty queries](#m2-1), against the clock |
| Statistics | Plain explanations of p-values, intervals, power | The "Explain it back" steps |
| Modelling | Choosing, validating, noticing leaks | Stage 4 quizzes, out loud |
| Case | Turning a vague question into a plan | The case set, 15 minutes each |
| Project | Depth, honesty, what you learned | Your 60-second story, then five "why?" questions |
| Behaviour | How you work with people | Four real stories, written down |

### A shape for case questions
1. **Clarify.** Who's asking, what will they decide, what does success look like?
2. **Measure.** One number that decides, and two that mustn't get worse.
3. **Data.** What you'd need, what you'd check first.
4. **Method.** The simple version. Then what you'd do if it isn't enough.
5. **Risks.** What could fool you.
6. **Answer.** What you'd recommend, and what would change your mind.

Say it as you go. Silence is the only thing they can't mark.

### When you don't know
"I haven't used that. Here's how I'd find out, and here's the closest thing I have done." It's a good answer, and it's rarer than you'd think.

### Four stories
Write these once and reuse them for every "tell me about a time" question: something that went wrong and your part in it, a disagreement and how it ended, something you did without being asked, something you had to learn fast. Situation in two sentences, what you did in four, how it ended in one.
@todo Eight timed mock interviews
Use the [practice sets](#interview): eight sets of five questions, with a clock and answers to compare with.

1. Do one set a day. Stand up and answer out loud. It feels silly, and it's the whole point.
2. Record two of them on your phone. Listen for the moment you started waffling.
3. Mark each answer: got it, half, no. Redo the "no" pile three days later.
4. Do two sets with another person playing the interviewer. Ask them to interrupt.
5. Before any real interview, read the job ad and guess five questions. You'll get three of them.
@read
- DataLemur, SQL and statistics questions, free set | https://datalemur.com/
- Introduction to Machine Learning Interviews, Chip Huyen | https://huyenchip.com/ml-interviews-book/
- Trustworthy Online Controlled Experiments, extra material | https://experimentguide.com/
@quiz
? An interviewer asks for something you've never used. What's best?
- Bluff
- "I don't know." Full stop
+ Say so, describe the nearest thing you've done, and how you'd learn it
- Change the subject
> Interviewers expect gaps. They want to see how you'd close one, and a bluff ends the trust.
? You've been given a case and 15 minutes. What do you do with the first two?
- Start writing code
+ Ask what will be decided and what success looks like
- List every model you know
- Estimate the salary
> A good answer to the wrong question scores nothing. Two minutes of questions set up the other thirteen.
? You notice halfway through that your SQL is wrong. What do you do?
- Hope they don't see it
+ Say it, explain what's wrong, and fix it
- Start again without a word
- Blame the schema
> Everyone makes mistakes in SQL. Finding your own and saying so is what they'd want from a colleague.
? "What's your weakness?" Which answer works?
- "I'm a perfectionist"
- "None"
+ A real one, what it's cost you, and what you do about it now
- A strength in disguise
> A real weakness with a real remedy shows you can judge yourself. They've heard the stock answers many times.
@back
Write the story of something that went wrong on a project, in seven sentences: two for the situation, four for what you did, one for how it ended.
> We were three days from handing in a forecast when I saw its error was suspiciously low. I'd used the day's average temperature, which nobody has in the morning. I told the team that evening, before I had a fix. I rebuilt the column from the forecast weather instead of the real weather. I reran every score and marked the old ones as wrong. I added a check that fails if any column is dated after the forecast. Our error went up by a third, and the client said it was the first number they'd trusted.
`);
COURSE.caseStudy = {
  how: `### The order that works
1. **The headline** is a finding with a number in it. If you can't write one, the project isn't finished.
2. **The chart** goes right under it. One, with a title that says what it shows.
3. **The question**: who needed to decide what?
4. **What you did**, in four or five sentences. Name the tools once.
5. **What was hard.** Pick one thing and be specific. This is where people see how you think.
6. **What it's worth**, and what could be wrong with it.
7. **Links.**

### Test it
Show it to someone for 60 seconds, take it away, and ask what you found. If they say "something about buses", rewrite the headline.

### Words to cut
"Leveraged", "robust", "cutting-edge", "passionate". Also "I used Python", unless the job ad asks for it. Say what you found instead.`,
  template: `# [What you found, with a number in it]

[The one chart. Its title says the finding.]

**The question.** [Who] needed to decide [what]. Until now they [guessed / used last year / did nothing].

**The data.** [Source, size, period]. [The one thing about it that readers should know.]

**What I did.** [Four or five sentences. The simple version first, then what you added and why.]

**What was hard.** [One specific problem, how you noticed it, what you did about it.]

**What it's worth.** [In minutes, dollars or decisions. Compare with doing nothing or with the simplest rule.]

**What could be wrong.** [The assumption you're least sure of, and how you'd check it.]

**My part.** [Only for group work.]

[Live version] · [Code] · [Data]`,
};
