mod(String.raw`
0.2 | Your workbench
@try
You come back to a project after four months and the notebook no longer runs. What's the most likely reason?
- The data was deleted :: Possible, but rarer than you'd think.
+ A library was updated since then :: Yes. If you didn't write down the versions, you're running a different project now.
- Python forgot your variables :: It always does. That's fine when the notebook runs from top to bottom.
@idea
A project someone else can run has five things. Set them up once and copy the folder for the next one.

### 1. Its own environment
Each project gets its own Python and its own libraries, with versions written down. The tool to learn is \`uv\`: one program that installs Python, makes the environment and records exact versions in a lock file.

\`\`\`
uv init bus-delays          # new project folder
cd bus-delays
uv add pandas matplotlib    # install and record
uv run python main.py       # run inside this project's environment
\`\`\`

Anyone who clones it types \`uv sync\` and gets the same versions you had.

### 2. A folder that explains itself
\`\`\`
bus-delays/
  README.md        what it is, how to run it, what you found
  pyproject.toml   the libraries it needs
  data/raw/        never edited, not in git
  notebooks/       exploring
  src/             code you use twice
  reports/         charts and the write-up
\`\`\`

### 3. History
{{Git::A program that saves named snapshots of a folder, so you can see what changed and go back.}} saves snapshots. The daily loop is short:

\`\`\`
git add src/clean.py
git commit -m "Drop trips with no stop id"
git push
\`\`\`

Write the message as what the change does. Try risky ideas on a {{branch::A parallel line of snapshots. Merge it if the idea works, delete it if it doesn't.}}, so the main line always runs.

### 4. A \`.gitignore\`
Big data, passwords and API keys never go into git. Put keys in a \`.env\` file, list \`.env\` and \`data/\` in \`.gitignore\`, and do it before the first commit. A key that was pushed once is public for good, even after you delete it. Cancel it and make a new one.

### 5. Notebook or script?
Explore in a notebook. The moment you copy a cell into a second notebook, move it into \`src/\` as a function and import it. And before you share a notebook, restart it and run every cell in order. Half of all broken notebooks fail that test.
@play git
You change a file in a project. Git moves that change along in steps: you pick it, you save it, and you send it to GitHub.
? You edit a file and run \`git commit\`. Tonight your laptop dies. Is the change safe?
- Yes, that's what commit is for :: Commit saves a version, but on your laptop. It died too.
+ No, it was only saved on the laptop :: Commit writes to your own disk. The change is safe once it's pushed.
- Yes, if I'd added it first :: Adding only picks what goes into the next commit. All of it is still on the laptop.
= Edit a file and commit it :: saved>=1
= Get it to GitHub :: pushed>=1
> Three words, three different things. Add picks the change, commit saves it on your laptop, push puts a copy somewhere else. At the end of the day, push.
@watch
- HVsySz-h9r4 | Git Tutorial for Beginners: Command-Line Fundamentals | Corey Schafer | 30
- AD-3nVI3-_U | How to Deploy a Static Website to GitHub Pages - Free Hosting Tutorial | Corey Schafer | 23
@read
- The Missing Semester, MIT | https://missing.csail.mit.edu/
- uv, getting started | https://docs.astral.sh/uv/getting-started/
- Pro Git, a free book | https://git-scm.com/book/en/v2
- GitHub Pages, quick start | https://docs.github.com/en/pages/quickstart
@todo A public repo with its first commit
You'll fill this repo as you go, and the capstone goes in it too.

1. Install uv, then run \`uv init my-data-science\` and open the folder.
2. Add \`data/\` and \`.env\` to \`.gitignore\`.
3. Write a README with three lines: what this is, how to run it, what's inside.
4. Make a notebook that loads any small CSV and draws one chart.
5. Commit in three steps, not one: the setup, the notebook, the README.
6. Create an empty public repo on GitHub, push, then turn on Pages under Settings, Pages.
7. Clone it into a new folder and run it from there. If that works, it works for everyone.
@quiz
? You pushed an API key by accident and deleted it in the next commit. Are you safe?
- Yes, it's gone from the file
+ No, it's still in the history, so cancel the key
- Yes, if the repo has few stars
- Only if you rename the repo
> Git keeps every earlier version, and anyone who can see the repo can open them. Cancelling the key is the only fix that surely works.
? What belongs in git?
- The 2 GB raw file
- Your \`.env\` file
+ The code, the README and the list of library versions
- The environment folder
> Git is for what you write. Big data, secrets and installed libraries stay out, and the version list lets anyone rebuild the rest.
? What does \`git commit\` do that \`git push\` doesn't?
+ Saves a snapshot on your own computer
- Sends your work to GitHub
- Deletes old versions
- Runs your tests
> A commit is local, so it works without internet. \`git push\` is what sends your commits to GitHub.
? A notebook works for you and fails for a classmate. What do you check first?
- Their screen size
+ Whether it runs top to bottom after a restart, with the same library versions
- Whether they have a faster computer
- The chart colours
> Cells run out of order and different library versions cause most of these failures. Restart and run all shows the first, a version list settles the second.
? When should a cell become a function in \`src/\`?
- Never
- At the end of the project
+ The second time you need it
- When it's longer than ten lines
> Copying a cell a second time means two places to fix the next bug. One function keeps a single version, and you can test it.
@back
A classmate emails you files called \`final_v2_REAL.ipynb\`. Persuade them to use git, in three sentences.
> Git keeps every version under one file name, with a note saying what changed and why. You can go back to any of them, try something risky without fear, and see exactly what I changed when we work together. And if your laptop dies, everything's on GitHub.
`);
