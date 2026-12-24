mod(String.raw`
4.1 | How models learn
@try
A model gets 99% of its training examples right. What do you know about it?
- It's an excellent model :: Not yet. It may have memorized the answers.
+ Almost nothing about how it does on new data :: Right. A score on the training data is an exam where the answer key was handed out first.
- It needs more training :: It may need less. The only way to find out is to test it on data it hasn't seen.
@idea
### A guess, a score, a nudge
Training is a loop. The model starts with arbitrary {{weights::The numbers inside a model that training changes. A straight line has two: its slope and its height.}}. It predicts, a {{loss function::One number for how wrong the predictions are. Smaller is better.}} scores how wrong it was, and every weight is nudged in the direction that lowers the loss. Repeat a few thousand times.

The direction comes from the {{gradient::The slope of the loss for each weight: which way, and how steeply, the loss changes if you raise that weight.}}. The size of the nudge is the {{learning rate::How far to move on each step. Usually written as the Greek letter eta.}}, $\eta$:

$$w \leftarrow w - \eta\,\frac{\partial L}{\partial w}$$

For a straight line $\hat y = wx + b$ scored by mean squared error, the two slopes are

$$\frac{\partial L}{\partial w} = \frac{2}{n}\sum_i(\hat y_i - y_i)\,x_i \qquad \frac{\partial L}{\partial b} = \frac{2}{n}\sum_i(\hat y_i - y_i)$$

Read them in words: average the misses, and for the slope, weight each miss by its $x$. A neural network runs this same loop with more weights.

### Three piles of data
| Pile | What it's for | How often you look |
| Training, 60–70% | Fitting the weights | Constantly |
| Validation, 15–20% | Choosing between models and settings | Often |
| Test, 15–20% | One honest score at the end | Once |

Each time you choose something because it scored well on a pile, that pile gets a little less honest. So the test set stays shut until you've finished choosing.

### Too simple, too wiggly
A model that's too simple misses the pattern everywhere: {{underfitting::Training and validation scores are both poor.}}. A model that's too flexible learns the noise as if it were pattern: {{overfitting::The training score is much better than the validation score.}}. The gap between the two scores is the thing to watch.

People also describe this as bias and variance. A rigid model is wrong in the same way every time (bias). A flexible one gives a different answer for every sample you hand it (variance). More data lowers variance. It does nothing for bias.

### Leaks
A leak is information the model has in training that it won't have in use. The usual ones:

- Scaling, filling blanks or picking columns using all the rows, before the split
- The same person or address in both piles
- A column written after the outcome, such as \`closed_date\` when you predict whether a request closes late
- A random split on dated records, so the model studies the future to predict the past

If a score looks too good, look for a leak before you celebrate.
@play descent
The curve shows how wrong a model is for each setting of one number. Training walks downhill in steps. You choose how big they are, and that's the learning rate.
? You make each step 50 times bigger. What happens?
- It gets to the bottom 50 times sooner :: Up to a point. Then it steps right over the bottom.
- It stops in the first dip :: That's what small steps do. They can't climb out again.
+ It jumps back and forth and never settles :: Each step is so big that it lands on the other side, higher up.
= 20 steps with a rate of 0.02 :: s1<=0.03 & n1>=20
= 20 steps with 0.20 :: s1>=0.17 & s1<=0.23 & n1>=20
= 20 steps with 0.50 :: s1>=0.47 & s1<=0.53 & n1>=20
= 20 steps with 1.10 :: s1>=1.07 & n1>=20
> At 0.02 it crawls. At 0.20 it stops in the first dip and looks finished. At 0.50 it gets over the hill and finds the lowest point. At 1.10 it never settles. If training goes wrong, change this number first.
@watch
- pvcEQfcO3pk | Statistical Learning: 2.3 Model Selection and Bias Variance Tradeoff | Stanford Online | 10
- sDv4f4s2SB8 | Gradient Descent, Step-by-Step | StatQuest | 23
- EuBBz3bI-aA | Machine Learning Fundamentals: Bias and Variance | StatQuest | 6
- fSytzGwwBVw | Machine Learning Fundamentals: Cross Validation | StatQuest | 6
- jgoa28FR__Y | Statistical Learning: 5.3 Cross Validation the wrong and right way | Stanford Online | 10
@read
- Machine Learning Crash Course, Google | https://developers.google.com/machine-learning/crash-course
- Train, test and validation sets, MLU-Explain | https://mlu-explain.github.io/train-test-validation/
- ISLP, chapter 2 | https://www.statlearning.com/
@code numpy
### Gradient descent by hand
Snowfall in centimetres and how late the buses ran. Fill in the two slopes from the formulas above, then let it take 2,000 steps.
--- start
import numpy as np

snow = np.array([0, 1, 2, 3, 5, 8, 10, 12, 15, 20], dtype=float)
late = np.array([2.1, 2.4, 3.9, 4.0, 5.2, 8.8, 9.1, 11.9, 13.2, 18.5])

w, b, rate = 0.0, 0.0, 0.005
losses = []
for step in range(2000):
    guess = w * snow + b
    miss = guess - late
    losses.append(np.mean(miss ** 2))
    slope_w = 0      # your turn
    slope_b = 0      # your turn
    w = w - rate * slope_w
    b = b - rate * slope_b

print(f"late = {w:.2f} * snow + {b:.2f}, loss {losses[-1]:.3f}")
--- check
import numpy as np
bw, bb = np.polyfit(snow, late, 1)
ok(losses[-1] < losses[0] / 10, "The loss fell by more than ten times")
ok(abs(w - bw) < 0.02 and abs(b - bb) < 0.1, "Your line matches the exact least-squares answer")
ok(all(q <= p + 1e-9 for p, q in zip(losses, losses[1:])), "The loss never went up")
--- answer
import numpy as np

snow = np.array([0, 1, 2, 3, 5, 8, 10, 12, 15, 20], dtype=float)
late = np.array([2.1, 2.4, 3.9, 4.0, 5.2, 8.8, 9.1, 11.9, 13.2, 18.5])

w, b, rate = 0.0, 0.0, 0.005
losses = []
for step in range(2000):
    guess = w * snow + b
    miss = guess - late
    losses.append(np.mean(miss ** 2))
    slope_w = 2 * np.mean(miss * snow)   # each miss, weighted by its x
    slope_b = 2 * np.mean(miss)          # the average miss
    w = w - rate * slope_w
    b = b - rate * slope_b

print(f"late = {w:.2f} * snow + {b:.2f}, loss {losses[-1]:.3f}")
@code numpy
### Catch a leak
Everything here is random noise: 60 people, 3,000 columns, and a coin flip to predict. No honest score can beat 50%. The first function picks the 20 "best" columns using everyone, then cross-validates. Run it and look at the score. Then finish \`honest\` so the columns are picked inside each fold, from the training rows only.
--- start
import numpy as np
rng = np.random.default_rng(0)
X = rng.normal(size=(60, 3000))
y = np.tile([0, 1], 30)
folds = np.arange(60) % 5

def best_columns(X, y, k=20):
    gap = np.abs(X[y == 1].mean(0) - X[y == 0].mean(0))
    return np.argsort(gap)[-k:]

def score(Xtr, ytr, Xte, yte):
    a, b = Xtr[ytr == 0].mean(0), Xtr[ytr == 1].mean(0)
    guess = ((Xte - b) ** 2).sum(1) < ((Xte - a) ** 2).sum(1)
    return np.mean(guess == yte)

def leaky():
    cols = best_columns(X, y)                    # looked at every row
    return np.mean([score(X[folds != f][:, cols], y[folds != f],
                          X[folds == f][:, cols], y[folds == f]) for f in range(5)])

def honest():
    out = []
    for f in range(5):
        tr, te = folds != f, folds == f
        cols = best_columns(X, y)                # your turn: training rows only
        out.append(score(X[tr][:, cols], y[tr], X[te][:, cols], y[te]))
    return np.mean(out)

print("picked before the split:", leaky())
print("picked inside each fold:", honest())
--- check
ok(leaky() > 0.8, "The leaky version claims to predict coin flips")
ok(abs(honest() - 0.5) < 0.16, "The honest version is back near 50%")
--- answer
import numpy as np
rng = np.random.default_rng(0)
X = rng.normal(size=(60, 3000))
y = np.tile([0, 1], 30)
folds = np.arange(60) % 5

def best_columns(X, y, k=20):
    gap = np.abs(X[y == 1].mean(0) - X[y == 0].mean(0))
    return np.argsort(gap)[-k:]

def score(Xtr, ytr, Xte, yte):
    a, b = Xtr[ytr == 0].mean(0), Xtr[ytr == 1].mean(0)
    guess = ((Xte - b) ** 2).sum(1) < ((Xte - a) ** 2).sum(1)
    return np.mean(guess == yte)

def leaky():
    cols = best_columns(X, y)                    # looked at every row
    return np.mean([score(X[folds != f][:, cols], y[folds != f],
                          X[folds == f][:, cols], y[folds == f]) for f in range(5)])

def honest():
    out = []
    for f in range(5):
        tr, te = folds != f, folds == f
        cols = best_columns(X[tr], y[tr])        # the test fold stays unseen
        out.append(score(X[tr][:, cols], y[tr], X[te][:, cols], y[te]))
    return np.mean(out)

print("picked before the split:", leaky())
print("picked inside each fold:", honest())
@quiz
? Training accuracy is 98% and validation accuracy is 71%. What's going on? !
- Underfitting
+ Overfitting
- The learning rate is too small
- Nothing, that's normal
> A big gap in favour of training means the model learned details that don't carry over.
? You fill missing incomes with the average income of the whole table, then split into training and test. What's wrong? !
- Nothing, the average is a harmless number
+ The average includes the test rows, so a little of the test leaked in
- You should have used the median
- You should have split into three
> Fit every preparation step on the training rows only, then apply it to the rest. A scikit-learn Pipeline does this for you.
? The loss jumps up and down and then becomes infinite. What do you try first?
- More data
- More steps
+ A smaller learning rate
- A bigger model
> Each step is overshooting the bottom of the valley by more than the last one.
? Both training and validation error are high and about equal. What helps?
+ A more flexible model or better features
- More rows of the same data
- Stronger regularization
- Stopping training earlier
> That's bias. More of the same data won't fix a model that's too simple to bend.
? You tried 40 models and kept the one with the best validation score, 0.84. What will the test score probably be?
- About 0.84
- Higher, because it's the best one
+ A bit lower
- Impossible to say anything
> The best of 40 is partly the luckiest of 40. The validation score of a winner is an optimistic one.
? You predict tomorrow's power demand. How do you split five years of data?
- At random, 70/15/15
+ By date, training on the earliest part and testing on the latest
- One random month from each year for testing
- No split, it's a time series
> In use, the model never sees the future. The split has to look the same way.
? What does the gradient of the loss tell you?
- The smallest possible loss
- How many steps are left
+ Which way each weight should move, and how strongly it matters right now
- Whether the model will overfit
> It's the slope of the loss for each weight, at the spot where you're standing. It knows nothing about how far away the bottom is.
? Which of these columns would leak if you're predicting whether a 311 request will be late?
- Hour it was reported
- Community
+ Number of status updates it received
- Type of service
> Updates pile up while a request drags on, so the count is written after the fact.
@back
Your friend asks why you need a test set when you already have a validation set. What do you say?
> I use the validation set to choose, so I pick whatever happens to look best on it, and some of that is luck. The test set is data I never used for any choice, so its score is the one I'd bet on. If I look at it and then go back and change things, it turns into a second validation set.
`);

mod(String.raw`
4.2 | Linear models, neighbours and margins
@try
You have 200 rows and 1,000 columns, and you suspect only a handful matter. Which would you try first?
- k-nearest neighbours :: With 1,000 columns every point is far from every other, so "nearest" stops meaning much.
+ Lasso :: Yes. It fits a line and pushes most of the weights to exactly zero, so it picks columns as it goes.
- Plain least squares :: With more columns than rows there are endless perfect fits, and all of them are nonsense on new data.
@idea
### Lines on a leash
With many columns, least squares chases noise and the weights blow up. Regularization charges a fee for big weights:

$$\text{ridge: } \sum_i (y_i-\hat y_i)^2 + \lambda\sum_j w_j^2 \qquad \text{lasso: } \sum_i (y_i-\hat y_i)^2 + \lambda\sum_j |w_j|$$

{{Ridge::Penalizes squared weights. Every weight shrinks, none reaches zero. Good when many columns each help a little.}} shrinks everything. {{Lasso::Penalizes the size of weights. Many become exactly zero. Good when few columns matter.}} switches columns off. Elastic net does some of each. The strength $\lambda$ is chosen by cross-validation, and columns must be on the same scale first, or the fee punishes whichever one happens to be measured in small units.

### Ask the neighbours
k-nearest neighbours doesn't train at all. To predict for a new row, it finds the $k$ most similar rows and lets them vote. Small $k$ is jumpy, large $k$ is bland. It needs scaled columns, it's slow on big tables, and it struggles with many columns, because in high dimensions everything is roughly equally far away.

### Naive, and still useful
{{Naive Bayes::Applies Bayes' rule while pretending every column is independent of the others, given the class.}} asks which class makes this row most likely, treating each clue as separate evidence. The assumption is wrong and the ranking is often fine anyway. It trains in one pass, which makes it a good first model for text. Don't trust its probabilities: they come out far too close to 0 and 1.

### The widest street
A support vector machine looks for the line that separates two classes with the widest empty street between them. Only the points on the kerb matter; they're the support vectors. A {{kernel::A similarity function that lets a straight-line method draw curved boundaries, as if the data had been lifted into more dimensions.}} lets the street bend. Its setting $C$ says how much you mind points standing in the road.

| | Good at | Watch out for |
| Logistic with ridge | A strong, readable baseline | Misses curves unless you add them |
| Lasso | Finding the few columns that matter | Picks one of two twins at random |
| kNN | Odd-shaped boundaries, few columns | Scale, speed, many columns |
| Naive Bayes | Text, tiny data, a first look | Overconfident probabilities |
| SVM with a kernel | Medium data, clear margins | Slow past about 50,000 rows |

Whatever you try, fit a dull baseline first: always guess the most common class, or a plain logistic model. If the clever model can't beat it by enough to matter, ship the dull one.
@play knn
Two kinds of dots. To guess what a new dot is, the model lets its nearest neighbours vote. With one neighbour it's right on 78% of new dots.
~ draw
? What happens to that score as more neighbours vote? Draw it.
= Find a number of neighbours that gets 84% on new dots :: n2>=84
= Let 99 vote :: s1>=99
> One neighbour believes every single dot, even the odd ones. Ninety-nine see only the big picture. The best is in between, and you find it by testing on new dots. The score on its own dots is no help: with one neighbour that's always 100%.
@watch
- Q81RR3yKn30 | Regularization Part 1: Ridge (L2) Regression | StatQuest | 20
- NGf0voTMlcs | Regularization Part 2: Lasso (L1) Regression | StatQuest | 8
- HVXime0nQeI | K-nearest neighbors, Clearly Explained | StatQuest | 5
- O2L2Uv9pdDA | Naive Bayes, Clearly Explained!!! | StatQuest | 15
- efR1C6CvhmE | Support Vector Machines Part 1 (of 3): Main Ideas!!! | StatQuest | 20
@read
- ISLP, chapters 4, 6 and 9 | https://www.statlearning.com/
- Statistical Learning with Python, Stanford lectures | https://www.youtube.com/playlist?list=PLoROMvodv4rPP6braWoRt5UCXYZ71GZIQ
- scikit-learn course, linear models | https://inria.github.io/scikit-learn-mooc/linear_models/linear_models_module_intro.html
@code numpy
### Ridge from its formula
Ridge has an exact answer: $w = (X^TX + \lambda I)^{-1}X^Ty$. The data has 30 rows and 25 columns, and only the first three matter. Write \`ridge\`, then see what the leash does to error on new rows.
--- start
import numpy as np
rng = np.random.default_rng(3)
true = np.zeros(25); true[:3] = [3, -2, 1.5]
Xtr, Xte = rng.normal(size=(30, 25)), rng.normal(size=(1000, 25))
ytr = Xtr @ true + rng.normal(size=30) * 2
yte = Xte @ true + rng.normal(size=1000) * 2

def ridge(X, y, lam):
    # your turn: solve (X'X + lam * I) w = X'y  with np.linalg.solve
    return np.zeros(X.shape[1])

for lam in [0, 1, 5, 20, 100, 1000]:
    w = ridge(Xtr, ytr, lam)
    print(f"lambda {lam:>4}: new-row error {np.mean((yte - Xte @ w) ** 2):6.2f}, size of weights {np.abs(w).sum():5.2f}")
--- check
import numpy as np
e = {l: np.mean((yte - Xte @ ridge(Xtr, ytr, l)) ** 2) for l in [0, 5, 1000]}
ok(np.allclose(ridge(Xtr, ytr, 0), np.linalg.lstsq(Xtr, ytr, rcond=None)[0]), "With lambda 0 it is plain least squares")
ok(np.abs(ridge(Xtr, ytr, 1000)).sum() < np.abs(ridge(Xtr, ytr, 1)).sum() / 5, "A big lambda shrinks the weights hard")
ok(e[5] < e[0] and e[5] < e[1000], "Something in the middle beats both ends")
--- answer
import numpy as np
rng = np.random.default_rng(3)
true = np.zeros(25); true[:3] = [3, -2, 1.5]
Xtr, Xte = rng.normal(size=(30, 25)), rng.normal(size=(1000, 25))
ytr = Xtr @ true + rng.normal(size=30) * 2
yte = Xte @ true + rng.normal(size=1000) * 2

def ridge(X, y, lam):
    return np.linalg.solve(X.T @ X + lam * np.eye(X.shape[1]), X.T @ y)

for lam in [0, 1, 5, 20, 100, 1000]:
    w = ridge(Xtr, ytr, lam)
    print(f"lambda {lam:>4}: new-row error {np.mean((yte - Xte @ w) ** 2):6.2f}, size of weights {np.abs(w).sum():5.2f}")
@code numpy
### Neighbours, and why scale matters
Predict whether a home sells above asking from its floor area in square feet and its number of bedrooms. Write \`knn\`. Then write \`scale\`, which puts both columns on the same footing using the training rows only, and watch what it does to the score.
--- start
import numpy as np
rng = np.random.default_rng(1)
n = 600
beds = rng.integers(1, 6, n).astype(float)
area = rng.normal(1500, 400, n)
above = (beds + rng.normal(0, 0.7, n) > 3).astype(int)      # only bedrooms matter
X = np.column_stack([area, beds])
Xtr, Xte, ytr, yte = X[:400], X[400:], above[:400], above[400:]

def knn(Xtr, ytr, Xte, k=15):
    out = []
    for row in Xte:
        dist = ((Xtr - row) ** 2).sum(axis=1)
        nearest = []             # your turn: positions of the k smallest distances
        votes = ytr[nearest]
        out.append(0)            # your turn: 1 if more than half the votes are 1
    return np.array(out)

def scale(Xtr, Xte):
    return Xtr, Xte              # your turn: subtract the mean, divide by the spread

raw = np.mean(knn(Xtr, ytr, Xte) == yte)
A, B = scale(Xtr, Xte)
scaled = np.mean(knn(A, ytr, B) == yte)
print(f"raw columns {raw:.0%}, scaled columns {scaled:.0%}")
--- check
import numpy as np
A, B = scale(Xtr, Xte)
ok(np.allclose(A.mean(0), 0, atol=1e-8) and np.allclose(A.std(0), 1, atol=0.01), "Training columns have mean 0 and spread 1")
ok(np.allclose(B * Xtr.std(0) + Xtr.mean(0), Xte, rtol=0.01), "The test rows were scaled with the training numbers")
ok(scaled > 0.75 and scaled > raw + 0.1, "Scaling lifted the score by more than 10 points")
--- answer
import numpy as np
rng = np.random.default_rng(1)
n = 600
beds = rng.integers(1, 6, n).astype(float)
area = rng.normal(1500, 400, n)
above = (beds + rng.normal(0, 0.7, n) > 3).astype(int)      # only bedrooms matter
X = np.column_stack([area, beds])
Xtr, Xte, ytr, yte = X[:400], X[400:], above[:400], above[400:]

def knn(Xtr, ytr, Xte, k=15):
    out = []
    for row in Xte:
        dist = ((Xtr - row) ** 2).sum(axis=1)
        nearest = np.argsort(dist)[:k]
        votes = ytr[nearest]
        out.append(int(votes.mean() > 0.5))
    return np.array(out)

def scale(Xtr, Xte):
    m, s = Xtr.mean(axis=0), Xtr.std(axis=0)
    return (Xtr - m) / s, (Xte - m) / s

raw = np.mean(knn(Xtr, ytr, Xte) == yte)
A, B = scale(Xtr, Xte)
scaled = np.mean(knn(A, ytr, B) == yte)
print(f"raw columns {raw:.0%}, scaled columns {scaled:.0%}")
@lab 4-2-five-models.ipynb | One dataset, five models | 90
Which of Calgary's 311 requests will take more than a week? You pull the real records, build a dull baseline, then line up logistic regression, lasso, kNN, naive Bayes and an SVM against it on requests from a later month. The same data carries through the next four modules.
@quiz
? Two of your columns are near copies of each other. What does lasso tend to do? !
- Split the weight between them
+ Keep one and drop the other, somewhat at random
- Drop both
- Refuse to fit
> Ridge splits the weight. So don't read a lasso zero as "this column doesn't matter".
? Which model must have its columns put on the same scale? !
- A decision tree
+ k-nearest neighbours
- A random forest
- None of them
> kNN adds up differences across columns, so the one with the biggest numbers drowns out the rest. Trees only ask "above or below?" one column at a time.
? You raise lambda in ridge from 1 to 1,000,000. What do the predictions become?
+ Close to the average, for everyone
- Exactly the training answers
- Random
- The same as least squares
> The fee is so high that every weight goes to nearly zero, and only the intercept is left.
? Why does kNN get worse as you add columns of noise?
- It runs out of memory
- It starts to overfit the intercept
+ Distances fill up with noise, so the nearest rows are no longer similar in ways that matter
- It needs a bigger learning rate
> Each useless column adds to every distance. With enough of them, all rows are about equally far apart and "nearest" stops meaning anything.
? Naive Bayes says 0.9999. How should you read it?
- As a 99.99% chance
+ As "this class, probably", because it counts related clues as separate evidence
- As a bug
- As proof the classes are independent
> Use its ranking. If you need real probabilities, calibrate it or use another model.
? In an SVM, what happens if you delete a point far from the boundary?
- The boundary shifts towards it
+ Nothing
- The margin gets wider
- You must refit with a new kernel
> Only the support vectors, the points on or inside the margin, hold the boundary in place.
? Your logistic baseline gets 0.81. A tuned kernel SVM gets 0.815 and takes 40 times longer. What do you ship?
+ The baseline, unless half a point is worth real money here
- The SVM, because it's higher
- Both, averaged
- Neither until something reaches 0.9
> A gain that small is often noise, and you'd pay for it in time and upkeep every day. Say what it's worth before you pick the harder one.
? Your columns include postal code with 900 values. You one-hot encode it for a linear model. What do you add?
- Nothing
- A bigger learning rate
+ Regularization, since most codes have only a few rows
- A log transform
> Rare categories produce wild weights. A penalty pulls them towards zero until they have enough evidence.
@back
Explain to a classmate why ridge can do better than least squares, even though least squares fits the training data best.
> Least squares fits the training rows as tightly as it can, noise included, and with many columns that means big weights that happen to cancel out. Ridge gives up a little fit to keep the weights small, so the predictions don't swing when the data changes. On new rows, the steadier model usually wins.
`);

mod(String.raw`
4.3 | Trees, forests and boosting
@try
A tree keeps asking questions until it gets every training row right. How will it do on new rows?
- Just as well :: That's the trap. Perfect on old data says little about new data.
+ Worse than a shorter tree would :: Yes. The last few questions are about quirks of single rows, and new rows have different quirks.
- It depends how fast the computer is :: Speed changes how long you wait, not what the tree learned.
@idea
### Twenty questions
A decision tree plays twenty questions. Each question splits the data in two, and the tree picks whichever question leaves the two piles least mixed. For yes/no outcomes, "mixed" is usually measured with {{Gini impurity::The chance that two rows drawn from a pile have different answers. 0 means the pile is pure, 0.5 means an even mix.}}:

$$G = 2p(1-p)$$

where $p$ is the share of yes in the pile. The tree tries every column and every cut, and keeps the one with the lowest weighted average of the two piles. Then it does the same inside each pile. Ask enough questions and every row sits alone in its own pile: perfect on what it's seen, jumpy on anything new.

### Many trees, one vote
A {{random forest::Hundreds of deep trees, each grown on a random sample of rows and allowed to look at a random few columns at each question. The forest averages their answers.}} grows hundreds of trees on shuffled copies of the data and takes a vote. Each tree is jumpy in its own way, so the jumpiness cancels. The random choice of columns matters: without it, every tree would open with the same question and they'd all make the same mistakes.

### Small trees, in a queue
{{Boosting::Growing small trees one after another, each trained on what the ones before it still get wrong.}} grows small trees one after another. The first makes a rough guess. The second predicts what's left over. The third predicts what's still left over, and so on. Each one adds only a fraction of its answer, set by the learning rate, so no single tree can run off with the result.

| | Random forest | Boosting |
| Trees | Deep, grown side by side | Shallow, grown in order |
| Cures | Variance | Bias |
| More trees | Never hurts, just slower | Overfits after a point, so stop early |
| Tuning | Works out of the box | Rewards care |

On tables with a mix of numbers and categories, boosted trees are still the model to beat. In scikit-learn, use \`HistGradientBoostingClassifier\`: it's fast, handles missing values and takes categories directly. LightGBM, XGBoost and CatBoost are its cousins.

### The settings that matter
For boosting: learning rate (0.05 to 0.1), number of trees (let {{early stopping::Watching the validation score as trees are added and stopping when it no longer improves.}} decide), leaves per tree (15 to 63) and the smallest pile allowed (raise it when the model memorizes). Change one at a time and write down what happened.

### What trees can't do
They can't extrapolate. A tree's answer is always an average of rows it has seen, so a tree trained on house prices up to \$900,000 will never predict \$1 million. For a trend that keeps climbing, model the trend separately and let the trees handle the rest.
@play tree
Bus trips by hour and temperature. The dark ones ran late. A tree asks yes-or-no questions, such as “is it after 3 pm?”, to guess which new trips will be late. With one question it's right on 70% of new trips.
~ draw
? What happens to that score as the tree may ask more questions? Draw it.
= Let it ask 12 questions in a row :: s1>=12
= Find the best tree for new trips :: n2>=83
> On trips it has seen, the tree gets better and better, up to 100%. On new trips it's best after five questions and then gets worse: it has started to learn single trips by heart. The best tree sits where the two lines part.
@watch
- _L39rN6gz7Y | Decision and Classification Trees, Clearly Explained!!! | StatQuest | 18
- J4Wdy0Wc_xQ | Random Forests Part 1 - Building, Using and Evaluating | StatQuest | 9
- 3CC4N4z3GJc | Gradient Boost Part 1 (of 4): Regression Main Ideas | StatQuest | 15
- jxuNLH5dXCs | Gradient Boost Part 3 (of 4): Classification | StatQuest | 17
- OtD8wVaFm6E | XGBoost Part 1 (of 4): Regression | StatQuest | 25
@read
- ISLP, chapter 8 | https://www.statlearning.com/
- Decision trees and random forests, MLU-Explain | https://mlu-explain.github.io/decision-tree/
- Histogram gradient boosting, scikit-learn guide | https://scikit-learn.org/stable/modules/ensemble.html#histogram-based-gradient-boosting
@code numpy
### Find the best question
Write the heart of a decision tree. For one column, try the midpoint between every pair of neighbouring values, and return the cut with the lowest weighted Gini.
--- start
import numpy as np

def gini(y):
    if len(y) == 0:
        return 0.0
    p = np.mean(y)
    return 2 * p * (1 - p)

def best_split(x, y):
    """Return (cut, score): rows with x <= cut go left. Lower score is better."""
    best = (None, 1.0)
    values = np.unique(x)
    for cut in (values[:-1] + values[1:]) / 2:
        left, right = y[x <= cut], y[x > cut]
        score = 1.0      # your turn: average of the two ginis, weighted by pile size
        if score < best[1]:
            best = (float(cut), float(score))
    return best

hour = np.array([5, 6, 7, 8, 8.5, 9, 11, 12, 13, 14])
late = np.array([0, 0, 1, 1, 1, 1, 0, 0, 1, 0])
print(best_split(hour, late))
--- check
import numpy as np
c, s = best_split(np.array([1, 2, 3, 4]), np.array([0, 0, 1, 1]))
ok(c == 2.5 and s == 0, "Finds a perfect cut when there is one")
ok(best_split(hour, late)[0] == 6.5, "For the buses, the best first question is: after 6:30?")
ok(abs(best_split(hour, late)[1] - 0.375) < 1e-9, "The score is a weighted average, not a plain one")
c, s = best_split(np.arange(6), np.array([1, 0, 0, 0, 0, 0]))
ok(c == 0.5 and s == 0, "Works when the piles are very different sizes")
--- answer
import numpy as np

def gini(y):
    if len(y) == 0:
        return 0.0
    p = np.mean(y)
    return 2 * p * (1 - p)

def best_split(x, y):
    """Return (cut, score): rows with x <= cut go left. Lower score is better."""
    best = (None, 1.0)
    values = np.unique(x)
    for cut in (values[:-1] + values[1:]) / 2:
        left, right = y[x <= cut], y[x > cut]
        score = (len(left) * gini(left) + len(right) * gini(right)) / len(y)
        if score < best[1]:
            best = (float(cut), float(score))
    return best

hour = np.array([5, 6, 7, 8, 8.5, 9, 11, 12, 13, 14])
late = np.array([0, 0, 1, 1, 1, 1, 0, 0, 1, 0])
print(best_split(hour, late))
@code numpy
### Boosting in a dozen lines
\`stump\` is a tree with one question. Finish the loop: work out what's left over, fit a stump to it, and add a fraction of its answer. 200 stumps should bend around a sine wave that no single stump could touch.
--- start
import numpy as np
rng = np.random.default_rng(0)
x = np.sort(rng.uniform(0, 10, 200)); y = np.sin(x) + rng.normal(0, 0.2, 200)
xn = np.sort(rng.uniform(0, 10, 500)); yn = np.sin(xn) + rng.normal(0, 0.2, 500)

def stump(x, r):
    best = (np.inf, 0, 0, 0)
    for cut in np.quantile(x, np.linspace(0.02, 0.98, 49)):
        a, b = r[x <= cut].mean(), r[x > cut].mean()
        err = ((r - np.where(x <= cut, a, b)) ** 2).sum()
        if err < best[0]:
            best = (err, cut, a, b)
    _, cut, a, b = best
    return lambda z: np.where(z <= cut, a, b)

def boost(x, y, xn, trees=200, rate=0.1):
    guess, guess_new = np.full(len(x), y.mean()), np.full(len(xn), y.mean())
    for _ in range(trees):
        left_over = y * 0                        # your turn
        s = stump(x, left_over)
        guess = guess + 0                        # your turn
        guess_new = guess_new + 0                # your turn
    return guess, guess_new

for trees in [1, 10, 50, 200, 1000]:
    g, gn = boost(x, y, xn, trees)
    print(f"{trees:>4} trees: seen {np.mean((y - g) ** 2):.3f}, new {np.mean((yn - gn) ** 2):.3f}")
--- check
import numpy as np
g, gn = boost(x, y, xn, 200)
g1, gn1 = boost(x, y, xn, 1)
ok(np.mean((yn - gn) ** 2) < 0.12, "200 stumps follow the wave on new points")
ok(np.mean((yn - gn1) ** 2) > 0.3, "One stump cannot")
ok(np.mean((y - boost(x, y, xn, 1000)[0]) ** 2) < np.mean((y - g) ** 2), "More trees always fit the seen points better")
--- answer
import numpy as np
rng = np.random.default_rng(0)
x = np.sort(rng.uniform(0, 10, 200)); y = np.sin(x) + rng.normal(0, 0.2, 200)
xn = np.sort(rng.uniform(0, 10, 500)); yn = np.sin(xn) + rng.normal(0, 0.2, 500)

def stump(x, r):
    best = (np.inf, 0, 0, 0)
    for cut in np.quantile(x, np.linspace(0.02, 0.98, 49)):
        a, b = r[x <= cut].mean(), r[x > cut].mean()
        err = ((r - np.where(x <= cut, a, b)) ** 2).sum()
        if err < best[0]:
            best = (err, cut, a, b)
    _, cut, a, b = best
    return lambda z: np.where(z <= cut, a, b)

def boost(x, y, xn, trees=200, rate=0.1):
    guess, guess_new = np.full(len(x), y.mean()), np.full(len(xn), y.mean())
    for _ in range(trees):
        left_over = y - guess                    # what we still get wrong
        s = stump(x, left_over)
        guess = guess + rate * s(x)
        guess_new = guess_new + rate * s(xn)
    return guess, guess_new

for trees in [1, 10, 50, 200, 1000]:
    g, gn = boost(x, y, xn, trees)
    print(f"{trees:>4} trees: seen {np.mean((y - g) ** 2):.3f}, new {np.mean((yn - gn) ** 2):.3f}")
@lab 4-3-late-requests.ipynb | Which 311 requests will run late? | 90
The same 311 records as last time. Grow one tree and watch it memorize, then a forest, then a boosted model with early stopping. Beat the baseline from 4.2 on a month the models never saw, and check whether you really did or just got lucky.
@quiz
? You add 1,000 more trees to a random forest. What's the risk? !
- It overfits
+ It gets slower and hardly changes
- Its bias goes up
- The trees stop agreeing
> Forest trees are averaged, not stacked. More of them only steadies the average.
? You add 1,000 more trees to a boosted model with no early stopping. What's the risk? !
+ It starts fitting noise
- Nothing, boosting can't overfit
- It turns into a random forest
- The learning rate goes negative
> Each new tree chases what's left over, and eventually only noise is left over.
? Why does a forest let each question see only a random few columns?
- To save memory
- To handle missing values
+ So the trees make different mistakes, which then cancel out
- To make each tree easier to read
> If one strong column is always on offer, every tree starts the same way and makes the same mistakes. Averaging only helps when the mistakes differ.
? A pile has 30 late requests and 70 on time. What's its Gini?
- 0.30
- 0.21
+ 0.42
- 0.50
> 2 × 0.3 × 0.7 = 0.42.
? Your boosted model scores 0.99 in training and 0.83 on validation. Which change is most likely to help?
- More trees
- More leaves per tree
+ A larger minimum pile size and early stopping
- A higher learning rate
> 0.99 against 0.83 is overfitting. Bigger piles and stopping early hold the model back. The other three let it memorize more.
? A tree model trained on 2015–2023 power demand keeps coming in low for 2026. Why?
- It wasn't scaled
+ It can only return averages of what it's seen, and demand has grown past that
- Trees can't use dates
- It needs one-hot encoding
> Each leaf answers with an average of its training rows, so nothing above the highest of those can come out. Model the trend separately, or predict the change.
? One tree or a boosted model: which do you use when a nurse has to follow the rule by hand?
+ One short tree, and accept the lower score
- The boosted model, printed out
- A forest of three
- Neither can be used in health care
> A rule people can check and follow is sometimes worth a few points of accuracy.
? Feature importance says "postal code" is the top column in your forest. What might be fooling you?
- Nothing, importance is exact
- Postal codes are never useful
+ Columns with many values get more chances to look useful, so built-in importance favours them
- Forests ignore text columns
> Check with permutation importance on held-out rows. That's module 4.6.
@back
In three sentences, tell a friend who has never coded why a forest beats a single tree.
> One tree is like one opinionated person: quick, sure of itself, and thrown off by a strange example. A forest asks hundreds of them, each of whom saw slightly different examples, and takes a vote. Their odd mistakes point in different directions, so they cancel out, and what they agree on is usually right.
`);

mod(String.raw`
4.4 | Judging and tuning a model
@try
One request in fifty is an emergency. A model calls every request routine. What's its accuracy?
- About 50% :: Work it out: it's wrong only on the emergencies, and they're 1 in 50.
+ 98% :: And it's useless. It never finds the one thing you built it for. Accuracy hides that, so you need other measures.
- 2% :: That's its error rate.
@idea
### Two ways to be wrong
A yes/no model makes four kinds of calls. Two are right. The other two are different mistakes with different prices.

| | Model says late | Model says fine |
| Really late | Caught (true positive) | Missed (false negative) |
| Really fine | False alarm (false positive) | Left alone (true negative) |

- {{Precision::Of the ones the model flagged, the share that were truly positive.}}: when it raises a flag, how often is it right? Caught ÷ all flags.
- {{Recall::Of the truly positive ones, the share the model flagged. Also called sensitivity.}}: of the ones that matter, how many did it find? Caught ÷ all really late.

You can always buy one with the other. Flag everything and recall is 100%. Flag only the surest case and precision is close to 100%.

### The cut-off is a business decision
Most models give a score between 0 and 1. Turning it into a yes or no takes a cut-off, and 0.5 is only a habit. If a miss costs you $c_m$ and a false alarm costs $c_f$, and the scores are honest probabilities, flag anything above

$$t = \frac{c_f}{c_f + c_m}$$

If a miss is nine times as costly as a false alarm, that's 0.1. So ask what each mistake costs before you ask which model is best.

### Comparing without a cut-off
{{ROC AUC::The chance that a randomly chosen positive gets a higher score than a randomly chosen negative. 0.5 is guessing, 1 is perfect.}} measures ranking across every cut-off. When positives are rare, look at the precision–recall curve instead, because ROC looks flattering when there are thousands of easy negatives.

{{Calibration::Whether the scores mean what they say: of everything scored 0.3, about 30% should turn out positive.}} is separate. A model can rank perfectly and still say 0.9 when it means 0.6. Check it with a table of predicted against actual, and score it with the Brier score, the average squared miss.

For numbers rather than classes: mean absolute error is the typical miss in real units, and root mean squared error punishes big misses harder. Choose the one that hurts the way your user hurts.

### Tuning without fooling yourself
{{Cross-validation::Splitting the training data into, say, five parts, training on four and scoring on the fifth, five times over, then averaging.}} gives every row a turn as validation and shows how much the score wobbles. Match the folds to real use: by date for forecasts, by person when people repeat.

To search settings, random search beats a grid when only a few settings matter, because it tries more distinct values of each. Keep every step, scaling included, inside a pipeline, so each fold is prepared from its own training part. Then open the test set, once.

A gain smaller than the wobble between folds isn't a gain.
@play threshold
A model gives every request a score. Above the cut-off you flag it as “will be late”. Some flags are false alarms, and some late requests slip through.
? Missing a late request now costs as much as ten false alarms. Where should the cut-off go?
- Leave it at 0.50, the middle :: The middle is only right if both mistakes cost about the same and are equally likely.
+ Down, so more requests get flagged :: False alarms are cheap now, so you take more of them to miss fewer.
- Up, to be more certain :: Then you'd miss more late ones, and those are the expensive mistakes.
= Make both mistakes cost the same and find the cheapest cut-off :: s2<=1 & n3<=111
= Make a missed one cost ten, and find it again :: s2=10 & n3<=482
> The model didn't change, and the best cut-off went from 0.65 to 0.37. So ask first what each mistake costs. The answer comes from the people who live with the mistakes, not from the data.
@watch
- Kdsp6soqA7o | Machine Learning Fundamentals: The Confusion Matrix | StatQuest | 7
- vP06aMoz4v8 | Machine Learning Fundamentals: Sensitivity and Specificity | StatQuest | 11
- 4jRBRDbJemM | ROC and AUC, Clearly Explained! | StatQuest | 16
- jHaKRCFb6Qw | 9.4 Addressing Class Imbalance | Varada Kolhatkar, UBC | 14
@read
- scikit-learn course, selecting the best model | https://inria.github.io/scikit-learn-mooc/predictive_modeling_pipeline/predictive_modeling_module_intro.html
- Precision and recall, MLU-Explain | https://mlu-explain.github.io/precision-recall/
- Tuning the decision threshold, scikit-learn guide | https://scikit-learn.org/stable/modules/classification_threshold.html
@code numpy
### Precision, recall and the cheapest cut-off
Write both measures from the counts. Then find the cut-off with the lowest total cost when a miss costs 8 and a false alarm costs 1.
--- start
import numpy as np
rng = np.random.default_rng(5)
truth = (rng.random(4000) < 0.15).astype(int)
score = np.clip(np.where(truth == 1, rng.normal(0.58, 0.18, 4000), rng.normal(0.33, 0.15, 4000)), 0, 1)

def counts(truth, score, cut):
    flag = score >= cut
    caught = np.sum(flag & (truth == 1))
    missed = np.sum(~flag & (truth == 1))
    alarm = np.sum(flag & (truth == 0))
    return caught, missed, alarm

def precision(truth, score, cut):
    return 0.0          # your turn

def recall(truth, score, cut):
    return 0.0          # your turn

def cheapest(truth, score, miss_cost=8, alarm_cost=1):
    cuts = np.round(np.arange(0.01, 1, 0.01), 2)
    cost = [0 for c in cuts]          # your turn: total cost at each cut-off
    return float(cuts[int(np.argmin(cost))])

best = cheapest(truth, score)
for c in [0.5, best]:
    print(f"cut {c:.2f}: precision {precision(truth, score, c):.2f}, recall {recall(truth, score, c):.2f}")
--- check
import numpy as np
t, s = np.array([1, 1, 1, 0, 0, 0]), np.array([.9, .6, .2, .7, .1, .1])
ok(abs(precision(t, s, .5) - 2/3) < 1e-9, "Precision is caught over everything flagged")
ok(abs(recall(t, s, .5) - 2/3) < 1e-9, "Recall is caught over everything truly positive")
ok(cheapest(truth, score) < 0.5, "When misses are expensive, the cheapest cut-off is below 0.5")
ok(cheapest(truth, score, 1, 8) > cheapest(truth, score, 8, 1), "Swap the costs and it moves the other way")
--- answer
import numpy as np
rng = np.random.default_rng(5)
truth = (rng.random(4000) < 0.15).astype(int)
score = np.clip(np.where(truth == 1, rng.normal(0.58, 0.18, 4000), rng.normal(0.33, 0.15, 4000)), 0, 1)

def counts(truth, score, cut):
    flag = score >= cut
    caught = np.sum(flag & (truth == 1))
    missed = np.sum(~flag & (truth == 1))
    alarm = np.sum(flag & (truth == 0))
    return caught, missed, alarm

def precision(truth, score, cut):
    caught, _, alarm = counts(truth, score, cut)
    return caught / (caught + alarm) if caught + alarm else 0.0

def recall(truth, score, cut):
    caught, missed, _ = counts(truth, score, cut)
    return caught / (caught + missed) if caught + missed else 0.0

def cheapest(truth, score, miss_cost=8, alarm_cost=1):
    cuts = np.round(np.arange(0.01, 1, 0.01), 2)
    cost = []
    for c in cuts:
        _, missed, alarm = counts(truth, score, c)
        cost.append(miss_cost * missed + alarm_cost * alarm)
    return float(cuts[int(np.argmin(cost))])

best = cheapest(truth, score)
for c in [0.5, best]:
    print(f"cut {c:.2f}: precision {precision(truth, score, c):.2f}, recall {recall(truth, score, c):.2f}")
@code numpy
### Do the scores mean what they say?
Two models rank requests in exactly the same order, so their AUC is identical. Build a calibration table: sort the scores into ten equal bins, then compare the average score in each bin with the share that were really late. Which model would you quote to a manager?
--- start
import numpy as np
rng = np.random.default_rng(2)
p = rng.beta(2, 5, 20000)
truth = (rng.random(20000) < p).astype(int)
model_a = p
model_b = p ** 0.4            # same order, different numbers

def calibration(truth, score, bins=10):
    """Return a list of (average score, share truly positive) for each non-empty bin."""
    rows = []
    edges = np.linspace(0, 1, bins + 1)
    for lo, hi in zip(edges[:-1], edges[1:]):
        inside = (score >= lo) & (score < hi)
        if inside.sum() > 0:
            rows.append((0.0, 0.0))        # your turn
    return rows

def brier(truth, score):
    return 1.0                             # your turn: average squared miss

for name, m in [("A", model_a), ("B", model_b)]:
    print(name, "Brier", round(brier(truth, m), 3), [(round(a, 2), round(b, 2)) for a, b in calibration(truth, m)])
--- check
import numpy as np
gap = lambda m: max(abs(a - b) for a, b in calibration(truth, m)[:6])
ok(gap(model_a) < 0.05, "Model A's scores match reality in every bin")
ok(gap(model_b) > 0.15, "Model B's do not")
ok(abs(brier(np.array([1, 0]), np.array([.8, .4])) - 0.1) < 1e-9, "The Brier score is the mean squared miss")
ok(brier(truth, model_a) < brier(truth, model_b), "And it prefers model A")
--- answer
import numpy as np
rng = np.random.default_rng(2)
p = rng.beta(2, 5, 20000)
truth = (rng.random(20000) < p).astype(int)
model_a = p
model_b = p ** 0.4            # same order, different numbers

def calibration(truth, score, bins=10):
    """Return a list of (average score, share truly positive) for each non-empty bin."""
    rows = []
    edges = np.linspace(0, 1, bins + 1)
    for lo, hi in zip(edges[:-1], edges[1:]):
        inside = (score >= lo) & (score < hi)
        if inside.sum() > 0:
            rows.append((float(score[inside].mean()), float(truth[inside].mean())))
    return rows

def brier(truth, score):
    return float(np.mean((score - truth) ** 2))

for name, m in [("A", model_a), ("B", model_b)]:
    print(name, "Brier", round(brier(truth, m), 3), [(round(a, 2), round(b, 2)) for a, b in calibration(truth, m)])
@lab 4-4-cutoff.ipynb | A cut-off chosen with real costs | 80
Take the late-request model and make it useful. You check its calibration, tune it with folds that respect time, and choose a cut-off for a crew that can chase only so many requests a day. You finish with a one-paragraph recommendation a manager could act on.
@quiz
? A cancer screen misses very few cases but flags many healthy people. What does it have? !
- High precision, low recall
+ High recall, low precision
- High everything
- Poor calibration
> Recall is the share of real cases it finds. Precision is the share of its alarms that are right, and here many aren't.
? Fraud is 1 in 1,000. Two models both have ROC AUC 0.95. What else do you check first? !
- Accuracy
- Training time
+ The precision–recall curve
- R squared
> With so few positives, even a small false-alarm rate buries the real cases. The precision–recall curve shows it. ROC hides it.
? A missed late request costs 4 times as much as a false alarm. With honest probabilities, where's the cut-off?
- 0.80
- 0.50
- 0.25
+ 0.20
> 1 ÷ (1 + 4) = 0.2.
? Of all requests your model scores near 0.7, 40% turn out late. What's the problem?
- Ranking
+ Calibration
- Recall
- Leakage
> The order may be fine. The numbers don't mean what they say.
? You have repeat visits from 500 patients. How should the folds be cut?
- At random by visit
+ By patient, so nobody appears in both training and validation
- By visit length
- Folds don't matter here
> Visits from one patient look alike. If some are in training, the model can recognize the person instead of learning the illness, and the score comes out too good.
? Five folds score 0.80, 0.86, 0.79, 0.85, 0.80. A new setting averages 0.83 instead of 0.82. What do you conclude?
- The new setting is better
+ Nothing yet, since the folds wobble by more than the gain
- The data is broken
- Use ten folds and it will be better
> The folds differ from one another by up to 0.07, so a gain of 0.01 disappears in that. Compare the two settings fold by fold before you decide.
? You're predicting repair time in days and one 200-day job is wrecking your score. Your users care about the typical job. Which measure?
+ Mean absolute error
- Root mean squared error
- R squared
- AUC
> Squaring makes one terrible miss count like hundreds of ordinary ones.
? Where does scaling belong when you cross-validate?
- Before splitting, once
- After scoring
+ Inside the pipeline, fitted again on each training part
- Only on the test set
> Scaling learns an average and a spread. Learn them on all rows and the validation part has leaked into training.
@back
A manager says "just tell me how accurate it is". What do you say instead?
> About seven in ten requests finish on time, so a model that always says "on time" is right 70% of the time and helps nobody. What matters is your crew. If they chase the 40 it ranks highest each day, about 36 of them really would've been late, against 12 if you picked 40 at random. That's still a small part of all the late ones, because there are hundreds a day. If you can chase more, I can show you what each extra ten would catch.
`);

mod(String.raw`
4.5 | Finding structure without labels
@try
You run k-means asking for 5 groups on data that has no groups at all, just an even cloud. What do you get?
- An error :: It has no way to know there's nothing to find.
- One big group :: It returns exactly as many as you ask for.
+ 5 tidy-looking groups :: Yes. It always finds what you ask for. Deciding whether the groups are real is your job.
@idea
### Groups
{{k-means::An algorithm that splits rows into k groups by moving k centres until each row is close to its own centre.}} repeats two steps: give every row to its nearest centre, then move each centre to the middle of its rows. It stops when nothing changes. The answer depends on where the centres started, so libraries run it several times and keep the best.

It likes round, similar-sized groups, and it's thrown by outliers and unscaled columns. Two alternatives worth knowing:

- Hierarchical clustering merges the closest pairs step by step and draws a tree. You choose where to cut it, so you don't need $k$ up front.
- DBSCAN finds dense patches of any shape and labels the rest as noise.

### How many?
No formula settles it. Look at the {{silhouette score::For each row, how much closer it is to its own group than to the next one. Runs from −1 to 1; higher is clearer.}} for several values of $k$, then ask the harder questions. Do you get the same groups on a different half of the data? Can you name each one in plain words? Would anyone do something different because of them? If not, you have a pretty picture and no result.

### Fewer columns
{{Principal component analysis::Finds new axes, ordered by how much of the spread in the data each one captures.}} (PCA) turns the data so the first axis runs along its longest direction, the second along the next longest, and so on. Keep the first few and you've squeezed 200 columns into 5 with little lost. Under the hood it's the singular value decomposition of the centred table:

$$X = U S V^T$$

The rows of $V^T$ are the new axes, and $s_j^2 / \sum s^2$ is the share of the spread that axis $j$ explains. Scale first, unless the units already match.

Use it to draw high-dimensional data, to calm down correlated columns, or to speed up kNN. Each axis is a blend of the original columns, so read the biggest weights and give the axis a name.

### Maps that mislead
t-SNE and UMAP draw lovely maps in which neighbours stay neighbours. But the size of a blob and the distance between blobs mean almost nothing, and different settings give different maps. Use them to look, never to prove.

### Odd ones out
For anomalies, an {{isolation forest::Splits the data at random and flags rows that end up alone after only a few splits.}} is a good first try. Treat what it flags as a list to read, not a verdict.
@play kmeans
The computer puts dots into groups. It starts with centres at random places, gives every dot to the nearest centre, moves the centres, and does it again until nothing changes.
? Same dots, four groups, but other starting places. Do you always get the same groups?
- Yes, it's the same data :: The data is the same, but it can get stuck in different places.
- Yes, it goes on until it finds the best groups :: It goes on until nothing changes. That's not the same.
+ No, it can settle on something worse :: It only ever takes the next small step, so the start matters.
= Go through it step by step until it settles :: b1>=4 & note~settled
= With 4 groups, try five new starts and run each to the end :: s1=4 & b3>=4 & b2>=4
> Look at the spread for each start: it isn't always the same. So run it several times and keep the best. And remember that it always finds groups, even where there are none.
@watch
- 4b5d3muPQmA | K-means clustering | StatQuest | 8
- M5ilrhcL0oY | 14.3 K-Means: Choosing K | Varada Kolhatkar, UBC | 14
- FgakZw6K1QQ | Principal Component Analysis (PCA), Step-by-Step | StatQuest | 21
- 7xHsRkOdVwo | Hierarchical Clustering | StatQuest | 11
- T4NLsrUaRtg | 15.2 DBSCAN | Varada Kolhatkar, UBC | 22
@read
- ISLP, chapter 12 | https://www.statlearning.com/
- How to use t-SNE effectively, Distill | https://distill.pub/2016/misread-tsne/
- Clustering methods compared, scikit-learn guide | https://scikit-learn.org/stable/modules/clustering.html
@code numpy
### k-means from scratch
Write the two steps. The rest runs it from several starts and keeps the best.
--- start
import numpy as np
rng = np.random.default_rng(4)
middles = np.array([[0, 0], [5, 5], [0, 6]])
X = np.vstack([m + rng.normal(size=(80, 2)) for m in middles])

def assign(X, centres):
    """For each row, the position of its nearest centre."""
    return np.zeros(len(X), dtype=int)          # your turn

def move(X, group, centres):
    """Each centre moves to the average of its rows."""
    return centres.copy()                       # your turn

def kmeans(X, k, starts=10):
    best = (np.inf, None, None)
    for _ in range(starts):
        centres = X[rng.choice(len(X), k, replace=False)]
        for _ in range(100):
            group = assign(X, centres)
            new = move(X, group, centres)
            if np.allclose(new, centres):
                break
            centres = new
        spread = ((X - centres[group]) ** 2).sum()
        if spread < best[0]:
            best = (spread, centres, group)
    return best

for k in range(1, 7):
    print(k, "groups, spread", round(kmeans(X, k)[0], 1))
--- check
import numpy as np
c = np.array([[0., 0.], [10., 10.]])
ok(list(assign(np.array([[1., 1.], [9., 9.], [0., 2.]]), c)) == [0, 1, 0], "Rows go to the nearest centre")
ok(np.allclose(move(np.array([[0., 0.], [2., 2.], [8., 8.]]), np.array([0, 0, 1]), c), [[1, 1], [8, 8]]), "Centres move to the middle of their rows")
s, cen, g = kmeans(X, 3)
ok(all(np.min(((cen - m) ** 2).sum(1)) < 0.3 for m in middles), "It finds the three middles")
ok(kmeans(X, 2)[0] > 1.8 * s and kmeans(X, 4)[0] > 0.7 * s, "The spread drops sharply up to 3, then flattens")
--- answer
import numpy as np
rng = np.random.default_rng(4)
middles = np.array([[0, 0], [5, 5], [0, 6]])
X = np.vstack([m + rng.normal(size=(80, 2)) for m in middles])

def assign(X, centres):
    """For each row, the position of its nearest centre."""
    dist = ((X[:, None, :] - centres[None, :, :]) ** 2).sum(axis=2)
    return dist.argmin(axis=1)

def move(X, group, centres):
    """Each centre moves to the average of its rows."""
    return np.array([X[group == j].mean(axis=0) if np.any(group == j) else centres[j]
                     for j in range(len(centres))])

def kmeans(X, k, starts=10):
    best = (np.inf, None, None)
    for _ in range(starts):
        centres = X[rng.choice(len(X), k, replace=False)]
        for _ in range(100):
            group = assign(X, centres)
            new = move(X, group, centres)
            if np.allclose(new, centres):
                break
            centres = new
        spread = ((X - centres[group]) ** 2).sum()
        if spread < best[0]:
            best = (spread, centres, group)
    return best

for k in range(1, 7):
    print(k, "groups, spread", round(kmeans(X, k)[0], 1))
@code numpy
### PCA in three lines
Ten columns that are really two hidden factors plus noise. Centre the table, take its SVD, and return the first two new columns with the share of spread each axis explains.
--- start
import numpy as np
rng = np.random.default_rng(8)
hidden = rng.normal(size=(300, 2)) * [3, 1.5]
X = hidden @ rng.normal(size=(2, 10)) + rng.normal(size=(300, 10)) * 0.4

def pca(X, keep=2):
    # your turn: centre each column, then U, S, Vt = np.linalg.svd(centred, full_matrices=False)
    scores = X[:, :keep]          # the data on the new axes: centred @ Vt[:keep].T
    share = np.ones(X.shape[1]) / X.shape[1]
    return scores, share

scores, share = pca(X)
print("share explained:", np.round(share[:4], 3))
--- check
import numpy as np
s, sh = pca(X)
ok(abs(sh.sum() - 1) < 1e-9 and all(np.diff(sh) <= 1e-12), "Shares add to 1 and go from large to small")
ok(sh[:2].sum() > 0.93, "Two axes hold nearly all of it, as they should")
ok(np.allclose(s.mean(0), 0, atol=1e-8), "The new columns are centred")
ok(abs(np.corrcoef(s.T)[0, 1]) < 1e-8, "And uncorrelated with each other")
--- answer
import numpy as np
rng = np.random.default_rng(8)
hidden = rng.normal(size=(300, 2)) * [3, 1.5]
X = hidden @ rng.normal(size=(2, 10)) + rng.normal(size=(300, 10)) * 0.4

def pca(X, keep=2):
    centred = X - X.mean(axis=0)
    U, S, Vt = np.linalg.svd(centred, full_matrices=False)
    scores = centred @ Vt[:keep].T
    share = S ** 2 / np.sum(S ** 2)
    return scores, share

scores, share = pca(X)
print("share explained:", np.round(share[:4], 3))
@lab 4-5-communities.ipynb | Calgary's communities, grouped by what they ask for | 90
Each community becomes a row, each kind of 311 request a column. You scale, squeeze with PCA, cluster, test whether the groups survive on a different year, and give each one a name. Then you argue with yourself about whether they're real.
@quiz
? Income runs to 200,000 and age to 90. You run k-means on both, unscaled. What drives the groups? !
+ Income, almost entirely
- Age
- Both equally
- Neither
> k-means adds up squared differences, and a gap of 10,000 in income drowns a gap of 40 in age. Scale first.
? The first two principal components explain 34% of the spread. You plot them and see one blob. What can you say? !
- There are no groups in the data
+ Nothing about the other 66%, which the plot doesn't show
- PCA failed
- There's exactly one group
> The plot shows about a third of what's there. Groups can be clear in the directions it leaves out.
? Two blobs are far apart on a UMAP plot. What does the distance tell you?
- The groups are very different
- The groups have different sizes
+ Very little, since these maps don't keep long distances
- The model overfit
> UMAP keeps neighbours together and places the islands more or less freely. Compare the groups in the original columns instead.
? k-means gives different groups each run. What's the likely cause and fix?
+ It got stuck in different spots, so use more starts and keep the lowest spread
- The data is random, so give up
- k is too small, so double it
- The columns need logs
> Each run starts from random centres and settles in whatever dip is nearest. Try many starts and keep the tightest result.
? Which is the best sign that your clusters are real?
- A high silhouette score
- They look good on a map
+ They come back when you cluster a different half of the data
- There are five of them
> Clustering always returns groups, even from noise. Groups that come back in rows it hasn't seen are more than an accident.
? You group customers into 4 segments and marketing treats all 4 the same. What did the clustering achieve?
- A better customer view
- A baseline for later
+ Nothing, whatever the score says
- Lower variance
> Segments are worth something when they change what someone does. Ask what each group would get before you build them.
? Why centre the data before PCA?
- To make it faster
+ Otherwise the first axis may just point from zero to the average
- PCA only works on positive numbers
- To remove outliers
> PCA looks for the longest direction. Without centring, that's often just the way from zero to the middle of the data, which says nothing about how rows differ.
? An isolation forest flags 1% of transactions. What do you do next?
- Block them all
- Delete them as errors
+ Read a sample and learn what "odd" means here
- Retrain until it flags none
> Isolated only means unlike the rest. Some will be fraud, some errors, and some just your biggest customer.
@back
How would you persuade a sceptical manager that your customer groups are real and useful?
> I'd show that the same groups turn up when I use last year's customers, or a random half of this year's. Then I'd describe each group in one plain sentence and show one decision that would differ between them. If I can't do both, I'd say the groups are a way of describing a cloud, not something we discovered.
`);

mod(String.raw`
4.6 | Explaining models, and recommenders
@try
Your model relies heavily on "number of previous complaints". A manager wants to cut late jobs by discouraging complaints. What went wrong?
- The model is broken :: It may predict very well.
+ Explaining a prediction isn't the same as explaining the world :: Yes. The column helps the model guess. That doesn't mean changing it changes the outcome.
- The column should've been removed :: Removing it would only hurt the predictions.
@idea
### Two different questions
"What does the model rely on overall?" is a global question. "Why did it say yes to this one?" is a local one. Different tools answer each.

**Permutation importance** (global). Shuffle one column in held-out data and see how much worse the score gets. If nothing changes, the model wasn't using it. It's simple, works on any model, and measures what matters: the score.

**Partial dependence** (global). Slide one column through its range for every row and average the predictions. You get a curve showing the direction and shape of its effect.

**SHAP values** (local). Start from the average prediction and share out the difference among the columns, fairly, using an idea from game theory. For each row, the pieces add up exactly to the prediction:

$$\hat y = \text{average} + \phi_1 + \phi_2 + \dots + \phi_k$$

For trees this is fast, and averaging the sizes of the pieces gives a global picture too.

### Three ways to be fooled
- Twins. If two columns carry the same information, shuffling one does little because the model leans on the other. Both look unimportant. Group them, or drop one and compare.
- Impossible rows. Sliding one column while the others stand still can invent rows that never happen, such as a snowstorm in July.
- Cause. All of these explain the model, not the world. For "what happens if we change it?", go back to module 3.3.

And before explaining a black box, check that a model you can read doesn't score almost as well. Often it does.

### Recommenders
Recommending is predicting which item a person will want next, from a table that's mostly empty.

1. Start with the most popular items. It's a rude baseline and hard to beat.
2. {{Collaborative filtering::Recommending from patterns in who liked what, with no knowledge of what the items are.}}: find items liked by the same people, using {{cosine similarity::The angle between two columns of numbers. 1 means they point the same way, 0 means unrelated.}}. "People who borrowed this also borrowed that."
3. {{Matrix factorization::Describing each person and each item with a short list of numbers, learned so that multiplying them reproduces the ratings.}} learns a few hidden traits per person and per item, and handles sparse tables better.
4. New people and new items have no history. That's the cold start, and you fall back to popularity or to what you know about the item.

Score a recommender on what people did later, not on random held-out ratings, and use a measure of the top of the list, such as recall at 10. Watch what it does to variety: a system trained on its own recommendations tends to narrow what everyone sees.
@play shap
A model says how many days a request to the city will take. On average it's 8. This one is a pothole, reported in January, by app, in the centre.
? Which of the four facts moves the prediction most?
+ That it's a pothole :: It adds 3.5 days, more than any other.
- That it's January :: Second place, with 2.4 days.
- That it came by app :: Hardly anything: half a day less.
= Make it a cart swap :: p1=1
= Find the request that's done soonest :: p1=1 & p2=1 & p3=0 & p4=1
> Start at the average, add each piece, and you're at the prediction. That's an answer you can give to the person asking. But it explains the model, not the world: it doesn't mean that waiting for July would fix your pothole sooner.
@watch
- tiSN18OmZOo | 12.2 Feature Importances Non-Linear Models | Varada Kolhatkar, UBC | 8
- 1JRrCEgiyHM | Overview of Recommender Systems | Mining Massive Datasets, Stanford | 16
- h9gpufJFF-0 | Collaborative Filtering | Mining Massive Datasets, Stanford | 20
@read
- Interpretable Machine Learning, Christoph Molnar | https://christophm.github.io/interpretable-ml-book/
- SHAP documentation | https://shap.readthedocs.io/en/latest/
- Mining of Massive Datasets, chapter 9 on recommenders | http://www.mmds.org/
@code numpy
### Permutation importance
The model is given. Write the measure: shuffle one column, score again, and report the average drop over several shuffles. Column 2 is a near copy of column 0. Look at what that does.
--- start
import numpy as np
rng = np.random.default_rng(0)
n = 4000
X = rng.normal(size=(n, 4))
X[:, 2] = X[:, 0] + rng.normal(0, 0.05, n)       # a twin of column 0
y = 3 * X[:, 0] + 1 * X[:, 1] + rng.normal(0, 0.5, n)      # column 3 is noise
tr, te = slice(0, 2000), slice(2000, None)
w = np.linalg.solve(X[tr].T @ X[tr] + 5 * np.eye(4), X[tr].T @ y[tr])
model = lambda X: X @ w

def error(X, y):
    return np.mean((y - model(X)) ** 2)

def importance(X, y, column, repeats=10):
    base = error(X, y)
    rise = []
    for _ in range(repeats):
        Z = X.copy()
        # your turn: shuffle one column of Z, then add (new error - base) to rise
        rise.append(0.0)
    return np.mean(rise)

print("weights", np.round(w, 2))
for c in range(4):
    print("column", c, "error rises by", round(importance(X[te], y[te], c), 2))
--- check
import numpy as np
imp = [importance(X[te], y[te], c) for c in range(4)]
ok(abs(imp[3]) < 0.02, "The noise column does nothing")
ok(1.5 < imp[1] < 2.6, "Column 1 matters by about twice its squared weight")
ok(imp[0] + imp[2] < 0.7 * 2 * 9, "The twins share the credit, so each looks weaker than the real effect")
ok(abs(error(X[te], y[te]) - 0.25) < 0.1, "You shuffled a copy, so the original data is intact")
--- answer
import numpy as np
rng = np.random.default_rng(0)
n = 4000
X = rng.normal(size=(n, 4))
X[:, 2] = X[:, 0] + rng.normal(0, 0.05, n)       # a twin of column 0
y = 3 * X[:, 0] + 1 * X[:, 1] + rng.normal(0, 0.5, n)      # column 3 is noise
tr, te = slice(0, 2000), slice(2000, None)
w = np.linalg.solve(X[tr].T @ X[tr] + 5 * np.eye(4), X[tr].T @ y[tr])
model = lambda X: X @ w

def error(X, y):
    return np.mean((y - model(X)) ** 2)

def importance(X, y, column, repeats=10):
    base = error(X, y)
    rise = []
    for _ in range(repeats):
        Z = X.copy()
        Z[:, column] = rng.permutation(Z[:, column])
        rise.append(error(Z, y) - base)
    return np.mean(rise)

print("weights", np.round(w, 2))
for c in range(4):
    print("column", c, "error rises by", round(importance(X[te], y[te], c), 2))
@code numpy
### A recommender in ten lines
Six people, six films, 1 means they liked it. Fill in the similarity between films, then score each unseen film by how similar it is to the ones a person already liked.
--- start
import numpy as np
films = ["Heist", "Chase", "Spy", "Romance", "Wedding", "Paris"]
likes = np.array([[1, 1, 0, 0, 0, 0],
                  [1, 1, 1, 0, 0, 0],
                  [0, 1, 1, 0, 0, 1],
                  [0, 0, 0, 1, 1, 0],
                  [0, 0, 0, 1, 1, 1],
                  [1, 0, 0, 0, 1, 1]], dtype=float)

def film_similarity(likes):
    """Cosine similarity between every pair of columns."""
    return np.eye(likes.shape[1])          # your turn

def recommend(person, likes, top=2):
    sim = film_similarity(likes)
    score = sim @ likes[person]            # add up similarity to what they liked
    # your turn: never recommend something they've already liked
    order = np.argsort(-score, kind="stable")
    return [films[i] for i in order[:top]]

for p in range(3):
    print("person", p, "liked", [films[i] for i in np.flatnonzero(likes[p])], "try", recommend(p, likes))
--- check
import numpy as np
s = film_similarity(likes)
ok(np.allclose(np.diag(s), 1) and np.allclose(s, s.T), "Every film is identical to itself, and similarity goes both ways")
ok(abs(s[0, 1] - 2 / 3) < 1e-9, "Heist and Chase share two of three fans: similarity 0.67")
ok(recommend(0, likes)[0] == "Spy", "Someone who liked Heist and Chase gets Spy")
ok(all(f not in recommend(1, likes) for f in ["Heist", "Chase", "Spy"]), "Nobody is recommended what they already liked")
--- answer
import numpy as np
films = ["Heist", "Chase", "Spy", "Romance", "Wedding", "Paris"]
likes = np.array([[1, 1, 0, 0, 0, 0],
                  [1, 1, 1, 0, 0, 0],
                  [0, 1, 1, 0, 0, 1],
                  [0, 0, 0, 1, 1, 0],
                  [0, 0, 0, 1, 1, 1],
                  [1, 0, 0, 0, 1, 1]], dtype=float)

def film_similarity(likes):
    """Cosine similarity between every pair of columns."""
    length = np.sqrt((likes ** 2).sum(axis=0))
    return (likes.T @ likes) / np.outer(length, length)

def recommend(person, likes, top=2):
    sim = film_similarity(likes)
    score = sim @ likes[person]            # add up similarity to what they liked
    score[likes[person] > 0] = -1          # already seen
    order = np.argsort(-score, kind="stable")
    return [films[i] for i in order[:top]]

for p in range(3):
    print("person", p, "liked", [films[i] for i in np.flatnonzero(likes[p])], "try", recommend(p, likes))
@lab 4-6-explain.ipynb | One prediction, explained to a sceptic | 60
Open up the late-request model. You compare built-in importance with permutation importance, draw a partial dependence curve, break one prediction into SHAP pieces, and write three sentences a supervisor would accept.
@quiz
? Two columns are near copies. You shuffle one and the score barely moves. What do you conclude? !
- That column doesn't matter
- Neither column matters
+ Not much, since the model can lean on the twin
- The model is broken
> With the twin still there, the model loses almost nothing. Shuffle the two together, or drop one and refit, to see what the pair is worth.
? What do a row's SHAP values add up to? !
- 1
- 0
+ The gap between its prediction and the average prediction
- The model's accuracy
> SHAP starts at the average prediction and splits the way to this row's prediction among the columns.
? A model says high "number of nurses on shift" goes with more deaths. What's the likely story?
+ Sicker wards get more nurses
- Nurses cause deaths
- The model has a sign error
- The column should be scaled
> The model learned a pattern that's true and useless for deciding staffing.
? Why measure permutation importance on held-out rows?
- It's faster
+ On training rows, a column the model memorized can look important without helping on new data
- Shuffling breaks the training set
- It makes no difference
> Importance should say what helps on new data. A memorized column helps only on the rows the model was trained on.
? A partial dependence plot shows predictions at 30 °C in January. Why be careful?
- Temperature should be in kelvin
- The plot is always wrong
+ Those rows never happen, so the model is guessing where it has no data
- January is a holiday
> The plot sets one column to a value and leaves the others as they are, which invents rows like this one. Trust it only where real rows exist.
? What's the right first baseline for a recommender?
- Matrix factorization
- Random items
+ The most popular items
- A neural network
> It needs no model and it's surprisingly hard to beat. If yours doesn't beat it, the extra work isn't paying off.
? A new user signs up with no history. What do you show?
- Nothing
+ Popular items, perhaps for their region or first choice of topic
- The items of a random user
- Items with no ratings
> There's nothing personal to go on yet. Popular items are a fair start, and every click teaches you more.
? Your recommender is trained on clicks that came from last month's recommender. What's the danger?
- Clicks are too rare
+ It learns to repeat itself, and items it never showed never get a chance
- The similarity will be negative
- It can't be scored
> People can only click what they're shown. Show a few random items now and then, so the others get a chance to prove themselves.
@back
Your model denied someone. In plain words, what can SHAP tell them, and what can't it?
> It can tell them which facts pushed the model's score down and by how much, compared with an average applicant. It can't tell them those facts are fair reasons, or that changing one would change their life or even the decision in the way they expect. It explains the model's arithmetic, not the world.
`);
