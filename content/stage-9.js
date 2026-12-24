mod(String.raw`
9.2 | Portfolio
@intro
You have completed several projects. Now you present them so that employers understand quickly what you can do. In this lesson you choose your three best projects and write a one-page case study for each.
@idea
### Which projects to show
Choose the three projects that fit the job you want. A small number of good projects makes a better impression than a long list.

### What a case study contains
1. **A title with the result.** "Alberta's power demand, forecast one day ahead with a typical error of 1.8%" says more than "Time series project".
2. **The most important chart**, near the top.
3. **The question** you wanted to answer, and for whom.
4. **What was difficult**, and how you solved it. Interviewers often ask about this.
5. **What you would do next**, and what could be wrong with the result.
6. **Links** to the live version, the code and the data.

Keep it to one page. You can use the [case-study template](#portfolio).

### Preparing the repository
- The README begins with the title and the chart and explains how to run the project.
- The project runs after a fresh download.
- Notebooks have been restarted and run from top to bottom.
- There are no keys, private data or very large files in it.

### What to leave out
Leave out exercises that everyone in a course has done, bars that show your skill level, long lists of certificates and general statements such as "passionate about data". If a project is weak, it is better not to show it.

### Your own contribution
If you worked in a group, write one line about your part. If you used AI, say how, and make sure that you can explain every line of the code. Be honest about it, because interviewers will ask.
@try
A hiring manager opens your GitHub page. How long do they probably look at it before they decide whether to read on?
- Ten minutes, because they read the code :: Very few people look at the code first.
+ About a minute :: The top of the page should therefore show what you found and why it matters. Those who are interested can then look at the code.
- They don't look at it at all :: Some don't, but you prepare the page for those who do.
@todo Write three case studies
1. Make a list of your completed projects. Write next to each one the sentence that people should remember. Then choose three.
2. Write one page about each project with the [template](#portfolio). Begin with the title and the chart.
3. Give each repository a README that begins with the same title and chart.
4. Add the links on your [progress page](#progress). Then add the three projects to your own website, with the best one first.
5. Ask two people, one with and one without technical knowledge, to read each page for one minute and tell you what you found out. If they can't, improve the title.
6. Add one line below your name on GitHub and LinkedIn that says what you do, with a link to your best project.
@quiz
? Which headline works best?
- Customer Churn Prediction using XGBoost
- My ML project
+ Which gym members will quit next month? Calling the top 50 catches 30 of them
- Churn analysis v2
> Everyone understands the question, and the title gives a result with a number. The others only name a tool or a topic.
? You have seven projects. How many do you show?
- All seven
+ The best three, chosen for the job
- One
- As many as fit on the page
> Three good projects that fit the job make a better impression than seven of mixed quality.
? What do interviewers most often want to talk about?
- The library versions
- The accuracy
+ What went wrong and what you did about it
- The colour scheme
> How you solved a problem shows them how you will work in the job. A list of tools does not.
? A team of four built it. What do you write?
- Nothing, it's understood
+ One line saying which part was yours
- "We did everything together"
- Only your name
> This is honest and answers a question that interviewers often ask. You should also be able to explain the other parts.
@back
Describe your best project in about one minute. Say it out loud first, and then write down what you said.
> In early summer, Calgary gets about 1,700 service requests a day, and some take months. I wanted to find out on the first day which requests will take very long. My first model had excellent results, but only because it used a column that is filled in later. After I had corrected this, a simple table with the usual delay for each type of request was as good as the complicated models. The results only improved when I added how each department had been doing recently. If the team checks the 40 requests with the highest scores each morning, about 36 of them really will be late.
`);

mod(String.raw`
9.3 | Interview practice
@intro
Interviews for data jobs usually have several parts, such as SQL questions, statistics and a case study. In this lesson you learn what to expect in each part and how to prepare for it.
@idea
### The parts of an interview
| Part | What they want to see | How to practise |
| SQL | Joins, groups and window functions | The [forty SQL questions](#m2-1) |
| Statistics | Simple explanations of p-values, intervals and power | The "Explain it" steps of module 1 and 3 |
| Modelling | Choosing and testing models, recognizing leakage | The quizzes of module 4 |
| Case study | Turning an unclear question into a plan | The case questions in the interview practice |
| Your projects | What you did and what you learned | Your one-minute description and follow-up questions |
| Behaviour | How you work with others | Four stories from your experience |

### How to answer a case question
1. **Ask questions.** Who needs the answer, what will they decide, and what would be a success?
2. **Choose the metric.** Name one number that decides, and two that must not become worse.
3. **Describe the data.** Which data do you need, and what would you check first?
4. **Explain the method.** Begin with a simple one. Then say what you would do if it is not enough.
5. **Name the risks.** What could lead to a wrong result?
6. **Give a recommendation**, and say what would change your mind.

Say what you are thinking while you work on the question, because the interviewers want to follow your reasoning.

### When you don't know something
Say so, describe the most similar thing you have done and explain how you would find out. For example: "I have not used this tool yet, but I have worked with a similar one. I would begin with its documentation and a small test."

### Four stories to prepare
Many interviews include questions such as "tell me about a time when something went wrong". Write down four stories: something that went wrong and your part in it, a disagreement and how you solved it, something you did without being asked, and something you had to learn quickly. Use two sentences for the situation, four for what you did and one for the result.
@try
An interviewer asks: "How would you measure whether our new homepage is better?" What is the best way to begin?
- "I would use a t-test." :: It is too early for this. You don't know yet what should be measured.
- "I would use machine learning." :: This question does not need a model.
+ "Who is the homepage for, and what should people do there?" :: Interviewers want to see that you understand the question before you choose a method.
@read
- DataLemur, SQL and statistics questions, free set | https://datalemur.com/
- Introduction to Machine Learning Interviews, Chip Huyen | https://huyenchip.com/ml-interviews-book/
- Trustworthy Online Controlled Experiments, extra material | https://experimentguide.com/
@todo Take eight practice interviews
The [interview practice](#interview) has eight topics with five questions each. A timer shows how long you speak, and you can compare your answer with an example.

1. Do one topic per day. Stand up and answer out loud, as you would in a real interview.
2. Record two of them with your phone and listen to your answers.
3. Mark each answer as good, partly good or not good. Repeat the ones that were not good three days later.
4. Do two topics with another person who plays the interviewer and asks follow-up questions.
5. Before a real interview, read the job ad and write down five questions that you expect.
@quiz
? An interviewer asks for something you've never used. What's best?
- Pretend that you know it
- Say "I don't know" and nothing else
+ Say so, describe the nearest thing you've done, and how you'd learn it
- Change the subject
> Interviewers know that nobody knows everything. They want to see how you learn something new. If you pretend, they will probably notice.
? You've been given a case and 15 minutes. What do you do with the first two?
- Start writing code
+ Ask what will be decided and what success looks like
- List every model you know
- Estimate the salary
> If you misunderstand the question, a good solution does not help. Use the first two minutes to find out what is needed.
? You notice halfway through that your SQL is wrong. What do you do?
- Hope they don't see it
+ Say it, explain what's wrong, and fix it
- Start again without a word
- Blame the schema
> Everyone makes mistakes in SQL. Interviewers like it when you find your own and correct them openly.
? "What's your weakness?" Which answer works?
- "I'm a perfectionist"
- "None"
+ A real one, what it's cost you, and what you do about it now
- A strength in disguise
> A real weakness, together with what you do about it, shows that you can judge yourself. The usual answers do not tell them anything.
@back
Write about something that went wrong in a project, in seven sentences: two about the situation, four about what you did and one about the result.
> Three days before we had to deliver a forecast, I noticed that its error was unusually low. I had used the average temperature of the day, which nobody knows in the morning. I told the team on the same evening, although I had no solution yet. I replaced the column with the temperature from the weather forecast. I calculated all results again and marked the old ones as wrong. I also added a check that stops the program if a column contains information from after the time of the forecast. Our error became a third larger, and the client said that it was the first number they could rely on.
`);
COURSE.caseStudy = {
  how: `### Structure
1. **Title**: your main result, including a number.
2. **Chart**: the most important one, with a title that says what it shows.
3. **Question**: who had to decide something, and what?
4. **What you did**, in four or five sentences. Mention each tool only once.
5. **What was difficult**: describe one specific problem and how you solved it.
6. **What the result is worth**, and what could be wrong with it.
7. **Links** to the live version, the code and the data.

### Test your page
Show the page to someone for one minute. Then ask what you found out. If the person cannot tell you, improve the title.

### What to avoid
Avoid words such as "leveraged", "robust", "cutting-edge" and "passionate". Do not write a long list of tools. Say what you found out.`,
  template: `# [Your main result, with a number]

[The most important chart. Its title says the result.]

**The question.** [Who] needed to decide [what]. Until now they [guessed / used last year / did nothing].

**The data.** [Source, size, period]. [One important fact about the data.]

**What I did.** [Four or five sentences. Begin with the simple version, then say what you added and why.]

**What was difficult.** [One specific problem, how you noticed it and how you solved it.]

**What the result is worth.** [In minutes, dollars or better decisions, compared with the simplest method.]

**What could be wrong.** [The assumption you're least sure of, and how you'd check it.]

**My part.** [Only for group work.]

[Live version] · [Code] · [Data]`,
};
