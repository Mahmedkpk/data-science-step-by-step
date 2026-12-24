# Architecture

**Status: the course is online. All slices below are done.**

## Decision

A static site: plain HTML, CSS and JavaScript, with the lessons as text files and no build step.
One person uses it, on a laptop and a phone, and nothing in it is private, so it needs no server, login or database.
It costs nothing to run on GitHub Pages, and it still works in five years if nobody touches it.
Python runs in the reader's browser. Heavier work runs in Colab, which has a free GPU.
Changing a lesson means editing text and running one check.

## Rejected

| Option | Why not |
|---|---|
| React or Next.js with a build | More to install and keep up to date, and nothing here needs it |
| A course platform (Moodle, Notion, Teachable) | No code that runs in the lesson, no figures of your own, not a separate site |
| A backend with accounts, to sync progress | A server to run and secure, for one person. A backup file does the job |
| Jupyter Book or Quarto | Good for reading, poor for quizzes, reviews and progress |

## Parts

| Part | What it's responsible for |
|---|---|
| `js/outline.js` | The order of the course. One place for stages, lessons, projects, hours, branches |
| `content/*.js` | Everything people read. `projects.js` and `streams.js` hold the projects |
| `js/parse.js` | Turns lesson text into data |
| `js/app.js` | Draws the pages, keeps progress, picks what's next, brings back missed questions, looks after addresses, focus and going back |
| `js/ui.js` | Parts every page shares: icons, messages with undo, word definitions, labels on the map, option groups, boxes that scroll |
| `css/site.css` | The look: colours, text sizes and spaces as named values, then one section per part |
| `js/figures.js` | 38 interactive figures |
| `js/guess.js` | The guess before each figure, the things to find out, and lines to draw |
| `js/run.js` | Runs Python (Pyodide, in a worker) and SQL (sql.js) |
| `labs/` | 39 notebooks for Colab: 21 labs, 16 project starters, one for the Health direction, one for the capstone |
| `tools/check_lessons.py` | Proves that every exercise works |

## Data

- **Module**: id, title, branch, tag, and seven parts (guess, idea, watch, play, build, quiz, explain back).
- **Project**: brief, data links, six steps with tasks, an assessment table. The first character of its id is its place on the route: `1`, `1e` and `1h` are three versions of project 1.
- **Stream**: a name and one project for each of the places 1 to 5. Project 6 and the capstone are the same for everybody.
- **Direction**: three lessons and a project.
- **Progress**, in the browser under `dss-progress`: which parts are done, quiz answers with the date each one comes back (after 1, 7 and 30 days), code people wrote and the versions put aside when they looked at the answer, placement answers, project ticks, marks and links, and the stream that was picked. `dss-kept` holds the old progress after erasing or loading a backup, until it's brought back or deleted. `dss-theme` holds light or dark, if one was chosen.

## Rules for the look

One typeface, Figtree, and JetBrains Mono for code. The page is black on white, so that every colour can have a job. Everything else follows the master-ui skill. Keep to these when you change something:

- Blue is something you can press, or what's selected. Green, purple, red and yellow each mean the same branches on every page. A green tick and a red cross mean right and wrong. No colour is there for decoration.
- The streams have no colour of their own. There are enough colours with a meaning already.
- Spaces only from 2 4 8 12 16 24 32 40 48 64 80 96. Text sizes only from the `--t-…` values, in rem.
- One filled button per page (`.btn.main`), for the thing the page is about. The action of one step is `.btn.soft`, the rest `.btn` or `.btn.quiet`.
- Nothing typed is ever lost, and what replaces or erases something can be undone.
- After a change on the page, focus stays where it was. On a new page it goes to the heading. Going back returns to the same place.
- Colour never says something alone: an icon or a word goes with it.
- A page never scrolls sideways. Tables and the map scroll in their own box, which fades on the side where there is more. Tables with sentences in them (`.words`) stack up to 720 px, other wide ones (`.stk`) up to 600 px.
- 44 px for fingers, 24 px for a mouse. No text under 12 px, also inside figures on a phone.
- Addresses use only letters, digits and hyphens (`#m4-3-quiz`, `#stage-5`, `#library-video-ml`), so they also work inside Claude.

## Built in this order

1. Route map, lesson page, progress, reviews. *Done*
2. Stages 0 to 3, projects 1 and 2. *Done*
3. Stages 4 and 5, projects 3 and 4. Machine learning goes deepest. *Done*
4. Stages 6 and 7, projects 5 and 6. *Done*
5. Directions, capstone, interview practice, library. *Done*
6. Every exercise, lab and link checked, on phone and laptop. *Done*
7. A new look: one typeface, white page, colours that each have a job. *Done*
8. Three project streams, with eleven more projects and their starters. *Done*
9. Guess first, one step at a time, search. *Done*
10. Online as its own site: https://mahmedkpk.github.io/data-science-step-by-step/. *Done*
11. The frame of an online course, and all texts rewritten in plain sentences. *Done*

## Risks

- **Videos disappear or stop playing elsewhere.** Each is also a plain link. Check the library once a term.
- **City data changes shape.** Labs fetch live data. If one breaks, the column names are the first thing to look at.
- **Live feeds are unreliable.** The collectors of project 4 expect that. Buses and power come with an hour or two of saved data, emergency waits with made-up weeks.
- **Not all public data is open data.** Only put a copy in the repo if its licence allows it. Alberta Health Services' doesn't, for one.
- **Progress lives in one browser.** Clearing it loses everything since the last backup.
- **Colab changes its installed libraries.** Every notebook was run on Python 3.13 with pandas 3, and all but the four AI labs of stage 6 again on Python 3.12 with pandas 2.2. None was run in Colab itself.

## Decisions on how it feels to use

Made after a test in December 2026. The figure was reached after 1 hour 40 of reading and video (median), a lesson was 12 phone screens long, and of 50 everyday topics 29 were taught but couldn't be found from the list of lessons.

- **Guess, then see.** Every figure asks first and stays shut until there's an answer (or "Skip the guess"). It's done when the learner has found out what it's for, not at the first touch. Based on Crouch and others, 2004: people who predict a demonstration understand it better, people who only watch it learn hardly anything.
- **Teach first, then ask.** Until December 2026 a lesson began with a question and the figure. Ahmed tried it and didn't know what was happening. Now a lesson begins with an overview, the explanation comes next, and the figure tests it.
- **One step on the screen, one main button.** Steps that check themselves (question, play, check yourself) offer to go on once they're done. The others are done when the learner says so. Every step has its own address, so Back goes one step back. "Show all steps on one page" is kept as a choice.
- **It works like an online course.** A course page with Start or Continue, a welcome page, modules that open, an outline next to every lesson, and a bar at the bottom with back on the left and forward on the right, always in the same place. Every step says what to do.
- **No time estimates.** They were guesses, and nobody could tell what they meant. Only videos show their length.
- **Five places and a search.** Home, Course content, Projects, Review, Progress. Videos and reading, glossary, interview practice and the template are one step further in.
- **One word for one thing.** Module (in the code: stage), lesson, step, project theme (stream), specialization (direction), subject (branch).
- **Plain text.** Complete sentences and ordinary words. The first version was full of short slogans, which made it sound like a machine and hard to follow.

## Decisions on the project themes (streams)

- **Three, not more.** A choice between three is made once and forgotten. The site hides the other two.
- **Same hours, branches and goals in every version of a project.** So the map, the totals and the lessons stay the same for everyone.
- **Football stays, outside the streams.** It's the project of the Sport direction.
- **No version repeats a lesson.** The 311 forecast is lab 3.4 and going back to hospital is the Health direction, so neither is a stream project.

## Open questions

- Sync between phone and laptop, if moving a backup file gets annoying.
- A yearly pass over the language-model lessons. That field moves fastest.
