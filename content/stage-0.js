mod(String.raw`
0.2 | Your workbench
@intro
Before you analyse data, you need a place to work. In this lesson you set up a project folder, install Python and its libraries, and learn how to save versions of your work with Git and share them on GitHub.

You will use this setup in every project of the course, so it is worth doing carefully once.
@idea
A project that other people can run needs five things. You set them up once and can copy the folder for your next project.

### 1. A separate environment for each project
Different projects often need different versions of the same library. To keep them apart, each project gets its own Python and its own libraries. The tool \`uv\` does this for you. It installs Python, creates the environment and writes down the exact versions in a file.

\`\`\`
uv init bus-delays          # create a new project folder
cd bus-delays
uv add pandas matplotlib    # install libraries and record their versions
uv run python main.py       # run a script in this project's environment
\`\`\`

If someone else downloads your project, they type \`uv sync\` and get the same versions as you.

### 2. A clear folder structure
\`\`\`
bus-delays/
  README.md        what the project is, how to run it, what you found
  pyproject.toml   the libraries it needs
  data/raw/        the original data, never edited and not stored in Git
  notebooks/       your exploration
  src/             functions that you use more than once
  reports/         charts and the final report
\`\`\`

### 3. Git and GitHub
{{Git::A program that saves versions of a folder, so you can see what changed and go back to an earlier version.}} saves versions of your files. {{GitHub::A website that stores a copy of your Git project online, so that others can see it and work on it.}} keeps a copy of them online. You will use three commands every day:

\`\`\`
git add src/clean.py                    # choose the changes you want to save
git commit -m "Drop trips with no stop id"   # save them as a version on your computer
git push                                # copy your versions to GitHub
\`\`\`

The text after \`-m\` is the commit message. It should say what the change does. If you want to try something that might not work, create a {{branch::A separate line of versions. You merge it into the main line if the idea works, or delete it if it doesn't.}} first, so that the main version of your project keeps working.

### 4. A \`.gitignore\` file
Some files should never go into Git: large datasets, passwords and API keys. List them in a file called \`.gitignore\` before your first commit. Keys usually go in a file named \`.env\`, so add \`.env\` and \`data/\` to the list.

If you push a key by accident, deleting it is not enough, because Git keeps the old versions. Cancel the key and create a new one.

### 5. Notebooks and scripts
Notebooks are good for exploring data. Once you need the same code in a second place, move it into a function in the \`src/\` folder and import it from there.

Before you share a notebook, restart it and run all cells from top to bottom. Many notebooks fail this test, because the cells were run in a different order while the author was working.
@try
You open a project after four months, and the notebook no longer runs. What is the most likely reason?
- The data was deleted :: This can happen, but it is less common.
+ A library was updated in the meantime :: A newer version of a library can behave differently. If you recorded the versions, you can install the old ones again.
- Python forgot your variables :: Python never keeps variables after you close a notebook. This is not a problem if the notebook runs from top to bottom.
@play git
This figure shows where a change to a file can be. It starts in your folder, and each Git command moves it one box to the right. The green dots are your changes.
? You edit a file and run \`git commit\`. Later that day your laptop breaks and cannot be repaired. Can you still get the change back?
- Yes, because commit saves it :: Commit does save the change, but only on your laptop.
+ No, because it was only saved on the laptop :: \`git commit\` saves a version on your own computer. The change is only on GitHub after you run \`git push\`.
- Yes, if I ran \`git add\` first :: \`git add\` only chooses what goes into the next commit. The change is still on your laptop.
= Press “Edit a file”, then “git add”, then “git commit”. Watch where the dot goes. :: saved>=1
= Press “git push” to copy the change to GitHub. :: pushed>=1
> \`git add\` chooses a change, \`git commit\` saves it on your computer, and \`git push\` copies it to GitHub. If you push at the end of each day, you will not lose work when something happens to your computer.
@watch
- HVsySz-h9r4 | Git Tutorial for Beginners: Command-Line Fundamentals | Corey Schafer | 30
- AD-3nVI3-_U | How to Deploy a Static Website to GitHub Pages - Free Hosting Tutorial | Corey Schafer | 23
@read
- The Missing Semester, MIT | https://missing.csail.mit.edu/
- uv, getting started | https://docs.astral.sh/uv/getting-started/
- Pro Git, a free book | https://git-scm.com/book/en/v2
- GitHub Pages, quick start | https://docs.github.com/en/pages/quickstart
@todo Create a public repository and make your first commit
You will add to this repository during the course, and your capstone project will go in it too.

1. Install uv, run \`uv init my-data-science\` and open the new folder.
2. Create a \`.gitignore\` file with \`data/\` and \`.env\` in it.
3. Write a README with three lines: what the project is, how to run it and what the folders contain.
4. Create a notebook that loads a small CSV file and draws one chart.
5. Make three separate commits: one for the setup, one for the notebook and one for the README.
6. Create an empty public repository on GitHub and push your work to it. Then turn on GitHub Pages under Settings, Pages.
7. Clone the repository into a new folder and run it there. If it works, other people can run it too.
@quiz
? You pushed an API key by accident and deleted it in the next commit. Is the key safe now?
- Yes, it's gone from the file
+ No, it's still in the history, so cancel the key
- Yes, if the repo has few stars
- Only if you rename the repo
> Git keeps every earlier version, and anyone who can see the repository can open them. You have to cancel the key and create a new one.
? What belongs in git?
- The 2 GB raw file
- Your \`.env\` file
+ The code, the README and the list of library versions
- The environment folder
> Git is made for the files you write yourself. Large data, passwords and installed libraries should stay out. With the list of versions, others can install the same libraries.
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
> Most of these problems come from cells that were run in a different order or from different library versions. Restart the notebook and run all cells, and compare the versions.
? When should a cell become a function in \`src/\`?
- Never
- At the end of the project
+ The second time you need it
- When it's longer than ten lines
> If you copy a cell, you have to correct every later error in two places. A function exists only once, and you can test it.
@back
A classmate sends you files with names like \`final_v2_REAL.ipynb\`. Explain in three sentences why they should use Git instead.
> With Git you keep one file name, and every version is saved with a note about what changed. You can go back to any earlier version, so it is safe to try things out. If you push to GitHub, there is also a copy online in case your laptop breaks.
`);
