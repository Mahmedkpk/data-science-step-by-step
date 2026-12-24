mod(String.raw`
4.1 | How models learn
@intro
Machine learning means that a computer finds patterns in examples and uses them to make predictions. In this lesson you learn how training works, why you always test a model on data it has not seen, and what data leakage is.

All other lessons in this module build on these ideas.
@idea
### How training works
A model contains numbers called {{weights::The numbers in a model that training changes. A straight line has two: its slope and its height.}}, and at the beginning they are arbitrary. Training repeats the same steps many times:

1. The model makes predictions.
2. A {{loss function::One number that measures how wrong the predictions are. Smaller is better.}} measures how wrong they are.
3. Each weight is changed a little, in the direction that makes the loss smaller.

The direction comes from the {{gradient::The slope of the loss for each weight. It shows in which direction and how strongly the loss changes.}}. The size of each change is set by the {{learning rate::How far the weights move in each step. It is usually written as the Greek letter eta.}}, $\eta$:

$$w \leftarrow w - \eta\,\frac{\partial L}{\partial w}$$

This method is called gradient descent. For a straight line $\hat y = wx + b$ with the mean squared error, the two slopes are

$$\frac{\partial L}{\partial w} = \frac{2}{n}\sum_i(\hat y_i - y_i)\,x_i \qquad \frac{\partial L}{\partial b} = \frac{2}{n}\sum_i(\hat y_i - y_i)$$

The second one is twice the average error. The first one is similar, but each error is multiplied by its $x$. A neural network is trained in the same way, with many more weights.

### Training, validation and test data
You divide your data into three parts:

| Part | Purpose | How often you use it |
| Training, 60–70% | Find the weights | All the time |
| Validation, 15–20% | Choose between models and settings | Often |
| Test, 15–20% | Measure the final result | Once, at the end |

When you choose the model with the best validation score, part of that score is luck. For an unbiased result you need data that did not influence any decision. This is the purpose of the test data.

### Underfitting and overfitting
A model that is too simple does not find the pattern. Its results are poor on both the training and the validation data. This is called {{underfitting::The model is too simple, and the scores are poor on both training and validation data.}}.

A model that is too flexible also learns the random noise in the training data. It does well there and much worse on new data. This is called {{overfitting::The score on the training data is much better than on the validation data.}}. To detect it, compare the two scores.

The same problem is often described as bias and variance. A simple model makes the same errors with every sample (bias). A flexible model gives very different results for different samples (variance). More data reduces the variance but not the bias.

### Data leakage
Leakage means that the model uses information during training that will not be available when it is used. Its test score is then much better than its real performance. Common causes are:

- You scale the data, fill gaps or select columns with all rows, before splitting.
- The same person appears in both the training and the test data.
- A column was filled in after the outcome, such as \`closed_date\` when you predict whether a request will be late.
- You split records with dates at random, so the model learns from the future.

If a result looks too good to be true, check for leakage first.
@try
A model predicts 99% of its training examples correctly. What do you know about its quality?
- It is an excellent model :: It may simply have memorized the examples.
+ Very little, because you don't know how it performs on new data :: A score on the training data is like an exam for which you have already seen the answers.
- It needs more training :: You can only find this out by testing it on data it has not seen.
@play descent
The curve shows the loss for each value of a single weight. The large dot is the current value. Each step moves the dot in the direction in which the loss decreases. With the slider you set the learning rate, which is the size of the steps.
? What happens if you make each step 50 times larger?
- The dot reaches the lowest point 50 times faster :: Larger steps are faster up to a point, but then they jump over the lowest point.
- The dot stops in the first valley :: This happens with small steps, because they cannot get out of a valley again.
+ The dot jumps back and forth and never stops :: Each step is so large that the dot lands higher up on the other side.
= Set the learning rate to 0.02 and press “20 steps”. :: s1<=0.03 & n1>=20
= Press “Reset”, set it to 0.20 and press “20 steps”. :: s1>=0.17 & s1<=0.23 & n1>=20
= Press “Reset”, set it to 0.50 and press “20 steps”. :: s1>=0.47 & s1<=0.53 & n1>=20
= Press “Reset”, set it to 1.10 and press “20 steps”. :: s1>=1.07 & n1>=20
> With 0.02, the dot moves very slowly. With 0.20, it stops in the first valley, which is not the lowest one. With 0.50, it gets over the hill and finds the lowest point. With 1.10, it never settles. If the training of a model does not work, the learning rate is the first setting to change.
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
### Write gradient descent
The data contains the amount of snow in centimetres and the delay of the buses. Write the two slopes with the formulas from this lesson, and let the program do 2,000 steps.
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
    slope_w = 0      # write your code here
    slope_b = 0      # write your code here
    w = w - rate * slope_w
    b = b - rate * slope_b

print(f"late = {w:.2f} * snow + {b:.2f}, loss {losses[-1]:.3f}")
--- check
import numpy as np
bw, bb = np.polyfit(snow, late, 1)
ok(losses[-1] < losses[0] / 10, "The loss is less than a tenth of the first value")
ok(abs(w - bw) < 0.02 and abs(b - bb) < 0.1, "Your line matches the exact solution")
ok(all(q <= p + 1e-9 for p, q in zip(losses, losses[1:])), "The loss never increased")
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
    slope_w = 2 * np.mean(miss * snow)   # each error, multiplied by its x
    slope_b = 2 * np.mean(miss)          # the average error
    w = w - rate * slope_w
    b = b - rate * slope_b

print(f"late = {w:.2f} * snow + {b:.2f}, loss {losses[-1]:.3f}")
@code numpy
### Find a data leak
This data is completely random: 60 people, 3,000 columns and a result decided by a coin flip. No model can be better than 50%. The first function selects the 20 "best" columns with the data of all people and then uses cross-validation. Run it and look at the score. Then complete \`honest\`, which selects the columns within each fold from the training rows only.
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
    cols = best_columns(X, y)                    # this uses all rows, including the test rows
    return np.mean([score(X[folds != f][:, cols], y[folds != f],
                          X[folds == f][:, cols], y[folds == f]) for f in range(5)])

def honest():
    out = []
    for f in range(5):
        tr, te = folds != f, folds == f
        cols = best_columns(X, y)                # your code here: training rows only
        out.append(score(X[tr][:, cols], y[tr], X[te][:, cols], y[te]))
    return np.mean(out)

print("columns selected before the split:", leaky())
print("columns selected in each fold:", honest())
--- check
ok(leaky() > 0.8, "The version with the data leak seems to predict random numbers")
ok(abs(honest() - 0.5) < 0.16, "The corrected version is close to 50%")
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
    cols = best_columns(X, y)                    # this uses all rows, including the test rows
    return np.mean([score(X[folds != f][:, cols], y[folds != f],
                          X[folds == f][:, cols], y[folds == f]) for f in range(5)])

def honest():
    out = []
    for f in range(5):
        tr, te = folds != f, folds == f
        cols = best_columns(X[tr], y[tr])        # the test fold is not used
        out.append(score(X[tr][:, cols], y[tr], X[te][:, cols], y[te]))
    return np.mean(out)

print("columns selected before the split:", leaky())
print("columns selected in each fold:", honest())
@quiz
? Training accuracy is 98% and validation accuracy is 71%. What's going on? !
- Underfitting
+ Overfitting
- The learning rate is too small
- Nothing, that's normal
> The model is much better on the training data. It has learned details that do not apply to new data.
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
> Each step jumps over the lowest point and lands further away than before. Smaller steps prevent this.
? Both training and validation error are high and about equal. What helps?
+ A more flexible model or better features
- More rows of the same data
- Stronger regularization
- Stopping training earlier
> The model is too simple, which is called bias. More data of the same kind does not help. A more flexible model does.
? You tried 40 models and kept the one with the best validation score, 0.84. What will the test score probably be?
- About 0.84
- Higher, because it's the best one
+ A bit lower
- Impossible to say anything
> The best of 40 models was probably also a little lucky on the validation data. On new data, its score is usually slightly lower.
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
> The gradient is the slope of the loss for each weight at the current position. It does not tell you how far away the lowest point is.
? Which of these columns would leak if you're predicting whether a 311 request will be late?
- Hour it was reported
- Community
+ Number of status updates it received
- Type of service
> A request gets more updates the longer it takes. The number is therefore only known afterwards.
@back
A friend asks why you need test data if you already have validation data. What do you answer?
> I use the validation data to choose the best model. The winner is partly just lucky on that data, so its score is a little too good. I never use the test data for a decision, so it gives an unbiased score. If I look at the test score and then change the model, the test data has become a second validation set.
`);

mod(String.raw`
4.2 | Linear models, neighbours and margins
@intro
This lesson introduces five models that are simple, fast and still widely used: ridge, lasso, k-nearest neighbours, naive Bayes and support vector machines. You learn how each one works, when to use it and what its weaknesses are.
@idea
### Linear models with regularization
When a linear model has many columns, it also learns the noise, and its weights become very large. Regularization prevents this by adding a penalty for large weights to the loss:

$$\text{ridge: } \sum_i (y_i-\hat y_i)^2 + \lambda\sum_j w_j^2 \qquad \text{lasso: } \sum_i (y_i-\hat y_i)^2 + \lambda\sum_j |w_j|$$

{{Ridge::A linear model with a penalty on the squared weights. All weights become smaller, but none becomes exactly zero.}} makes all weights smaller. It is useful when many columns each contribute a little. {{Lasso::A linear model with a penalty on the absolute size of the weights. Many weights become exactly zero.}} sets many weights to exactly zero, so it also selects columns. It is useful when only a few columns matter. Elastic net combines the two.

You choose the strength of the penalty, $\lambda$, with cross-validation. The columns must be on the same scale first. Otherwise the penalty depends on the units in which they were measured.

### k-nearest neighbours
This method has no real training. To make a prediction for a new row, it finds the $k$ most similar rows in the training data and uses their majority. With a small $k$, single unusual rows have a large influence. With a large $k$, the differences disappear.

The columns need to be on the same scale. The method is slow for large tables. It also works badly with many columns, because then all rows are about equally far from each other.

### Naive Bayes
{{Naive Bayes::A classifier based on Bayes' rule that treats all columns as independent of each other within a class.}} calculates which class makes the observed values most probable. It assumes that the columns are independent of each other, which is almost never true. The ranking of the classes is often still good, but the probabilities are too close to 0 and 1.

It is very fast and a good first model for text.

### Support vector machines
A support vector machine separates two classes with a boundary that has the widest possible distance to the nearest points on both sides. Only these nearest points, the support vectors, determine the boundary. With a {{kernel::A function that measures similarity. It allows a method for straight lines to draw curved boundaries.}}, the boundary can also be curved. The setting $C$ controls how strongly points on the wrong side are penalized.

| Model | Good for | Weakness |
| Logistic regression with ridge | A strong baseline that is easy to interpret | Does not find curves by itself |
| Lasso | Finding the few important columns | Chooses one of two similar columns at random |
| kNN | Irregular boundaries, few columns | Scaling, speed, many columns |
| Naive Bayes | Text, small datasets | Probabilities are too extreme |
| SVM with a kernel | Medium-sized datasets | Slow above about 50,000 rows |

Always compare your model with a simple baseline, such as predicting the most common class. If a complicated model is only slightly better, use the simple one.
@try
Your data has 200 rows and 1,000 columns, and you think that only a few columns are important. Which model would you try first?
- k-nearest neighbours :: With 1,000 columns, all rows are about equally far from each other, so "nearest" means very little.
+ Lasso :: Lasso sets most weights to zero and keeps only the columns that help.
- Ordinary linear regression :: With more columns than rows, it can fit the training data perfectly in countless ways, and none of them works on new data.
@play knn
There are two classes of points, filled and open. For each new point, the model looks at its nearest neighbours and chooses the class that is more common among them. With one neighbour, 78% of new points are classified correctly.
~ draw
? How does this percentage change when more neighbours are used? Draw the line you expect.
= Use the slider to find a number of neighbours with at least 84% correct on new points. :: n2>=84
= Move the slider to 99 neighbours. :: s1>=99
> With one neighbour, the model follows every single point, including the unusual ones. With 99 neighbours, it sees only the general picture. The best number is between the two, and you find it by testing on new points. The percentage on the training points does not help you, because with one neighbour it is always 100%.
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
### Write ridge regression
The weights of ridge regression can be calculated directly: $w = (X^TX + \lambda I)^{-1}X^Ty$. The data has 30 rows and 25 columns, and only the first three columns matter. Write \`ridge\` and compare the error on new rows with ordinary least squares.
--- start
import numpy as np
rng = np.random.default_rng(3)
true = np.zeros(25); true[:3] = [3, -2, 1.5]
Xtr, Xte = rng.normal(size=(30, 25)), rng.normal(size=(1000, 25))
ytr = Xtr @ true + rng.normal(size=30) * 2
yte = Xte @ true + rng.normal(size=1000) * 2

def ridge(X, y, lam):
    # your code here: solve (X'X + lam * I) w = X'y  with np.linalg.solve
    return np.zeros(X.shape[1])

for lam in [0, 1, 5, 20, 100, 1000]:
    w = ridge(Xtr, ytr, lam)
    print(f"lambda {lam:>4}: error on new rows {np.mean((yte - Xte @ w) ** 2):6.2f}, size of weights {np.abs(w).sum():5.2f}")
--- check
import numpy as np
e = {l: np.mean((yte - Xte @ ridge(Xtr, ytr, l)) ** 2) for l in [0, 5, 1000]}
ok(np.allclose(ridge(Xtr, ytr, 0), np.linalg.lstsq(Xtr, ytr, rcond=None)[0]), "With lambda 0 it is plain least squares")
ok(np.abs(ridge(Xtr, ytr, 1000)).sum() < np.abs(ridge(Xtr, ytr, 1)).sum() / 5, "A large lambda makes the weights much smaller")
ok(e[5] < e[0] and e[5] < e[1000], "A value in the middle gives the smallest error")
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
    print(f"lambda {lam:>4}: error on new rows {np.mean((yte - Xte @ w) ** 2):6.2f}, size of weights {np.abs(w).sum():5.2f}")
@code numpy
### Write kNN and scale the columns
Predict whether a home is sold above the asking price, based on its floor area in square feet and its number of bedrooms. Write \`knn\`. Then write \`scale\`, which brings both columns to the same scale with the training rows only, and compare the results.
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
        nearest = []             # your code here: positions of the k smallest distances
        votes = ytr[nearest]
        out.append(0)            # your code here: 1 if more than half the votes are 1
    return np.array(out)

def scale(Xtr, Xte):
    return Xtr, Xte              # your code here: subtract the mean and divide by the standard deviation

raw = np.mean(knn(Xtr, ytr, Xte) == yte)
A, B = scale(Xtr, Xte)
scaled = np.mean(knn(A, ytr, B) == yte)
print(f"raw columns {raw:.0%}, scaled columns {scaled:.0%}")
--- check
import numpy as np
A, B = scale(Xtr, Xte)
ok(np.allclose(A.mean(0), 0, atol=1e-8) and np.allclose(A.std(0), 1, atol=0.01), "The training columns have a mean of 0 and a standard deviation of 1")
ok(np.allclose(B * Xtr.std(0) + Xtr.mean(0), Xte, rtol=0.01), "The test rows are scaled with the mean and standard deviation of the training data")
ok(scaled > 0.75 and scaled > raw + 0.1, "Scaling improves the accuracy by more than 10 percentage points")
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
@lab 4-2-five-models.ipynb | Compare five models on one dataset | 90
You predict which service requests in Calgary will take more than a week. You load the real records, create a simple baseline and compare it with logistic regression, lasso, kNN, naive Bayes and an SVM on requests from a later month. You will use the same data in the next lessons.
@quiz
? Two of your columns are near copies of each other. What does lasso tend to do? !
- Split the weight between them
+ Keep one and drop the other, somewhat at random
- Drop both
- Refuse to fit
> Ridge divides the weight between the two columns. A weight of zero in lasso therefore does not mean that a column is unimportant.
? Which model must have its columns put on the same scale? !
- A decision tree
+ k-nearest neighbours
- A random forest
- None of them
> kNN adds up the differences of all columns, so the column with the largest numbers dominates. Trees look at one column at a time and only compare whether a value is above or below a limit.
? You raise lambda in ridge from 1 to 1,000,000. What do the predictions become?
+ Close to the average, for everyone
- Exactly the training answers
- Random
- The same as least squares
> The penalty is so large that all weights become almost zero. Only the constant remains, which is about the average.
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
> The order of the classes is often right, but the probabilities are too extreme. If you need correct probabilities, calibrate the model or use a different one.
? In an SVM, what happens if you delete a point far from the boundary?
- The boundary shifts towards it
+ Nothing
- The margin gets wider
- You must refit with a new kernel
> Only the support vectors, the points on or inside the margin, hold the boundary in place.
? Your baseline, a logistic regression, has a score of 0.81. A kernel SVM has 0.815 and takes 40 times longer. Which one do you use?
+ The baseline, unless this small difference is worth a lot in this case
- The SVM, because it's higher
- Both, averaged
- Neither until something reaches 0.9
> Such a small difference is often due to chance, and the slower model causes more work every day. Find out what the improvement is worth before you choose it.
? Your columns include postal code with 900 values. You one-hot encode it for a linear model. What do you add?
- Nothing
- A bigger learning rate
+ Regularization, since most codes have only a few rows
- A log transform
> The weights of rare categories are very unreliable. Regularization keeps them close to zero as long as there is little data.
@back
Explain to a classmate why ridge can be better than ordinary least squares, although least squares fits the training data best.
> Least squares fits the training data as closely as possible, including the noise. With many columns, this leads to very large weights. Ridge accepts a slightly worse fit to keep the weights small, so the predictions change less when the data changes. On new data, this usually gives better results.
`);

mod(String.raw`
4.3 | Trees, forests and boosting
@intro
Models based on decision trees are among the best choices for data in tables. In this lesson you learn how a single tree works and how many trees are combined into a random forest or a boosted model.

You also learn how to prevent these models from memorizing the training data.
@idea
### Decision trees
A decision tree asks a series of yes-or-no questions, such as "is it after 3 pm?". Each question divides the data into two groups. The tree chooses the question that makes the two groups as pure as possible, which means that each contains mostly one class.

For classification, this is usually measured with the {{Gini impurity::The probability that two rows chosen at random from a group belong to different classes. It is 0 for a pure group and 0.5 for an even mix of two classes.}}:

$$G = 2p(1-p)$$

Here $p$ is the share of one class in the group. The tree tries every column and every possible threshold, chooses the best one and then repeats this within each group. If it asks enough questions, every training row ends up in its own group. The tree is then perfect on the training data and unreliable on new data.

### Random forests
A {{random forest::Several hundred deep trees. Each one is trained on a random sample of the rows and may use only some of the columns at each question. Their predictions are averaged.}} trains several hundred trees on random samples of the data and averages their predictions. Each tree makes different errors, and most of them cancel out in the average.

At each question, a tree may only choose from a random selection of columns. Without this rule, all trees would begin with the same question and make the same errors.

### Boosting
{{Boosting::A method that trains small trees one after another. Each new tree learns to correct the errors that remain.}} trains small trees one after another. The first tree makes a rough prediction. The second tree predicts the errors of the first, the third predicts the errors that are still left, and so on. Only a part of each tree's prediction is added, which is controlled by the learning rate.

| | Random forest | Boosting |
| Trees | Deep and independent | Small and one after another |
| Reduces | Variance | Bias |
| Effect of more trees | Slower, but not worse | Overfitting from a certain point |
| Settings | Works well without changes | Needs careful settings |

For tables with numbers and categories, boosted trees are usually the best choice. In scikit-learn, use \`HistGradientBoostingClassifier\`. It is fast and can handle missing values and categories. LightGBM, XGBoost and CatBoost are similar libraries.

### Important settings for boosting
- The learning rate, usually 0.05 to 0.1.
- The number of trees. Use {{early stopping::Stopping the training when the validation score no longer improves.}} to find it automatically.
- The number of leaves per tree, usually 15 to 63.
- The smallest group size allowed. Increase it if the model overfits.

Change one setting at a time and write down the result.

### A limitation
The prediction of a tree is always an average of rows it has seen. If the most expensive house in your training data cost \$900,000, the model will never predict \$1 million. If your data has a growing trend, model the trend separately.
@try
A decision tree asks questions until every row of the training data is predicted correctly. How will it perform on new data?
- Just as well :: A perfect result on the training data says very little about new data.
+ Worse than a smaller tree :: The last questions describe details of single rows. New rows have different details.
- It depends on the speed of the computer :: The speed changes how long the training takes, not what the tree learns.
@play tree
Each dot is a bus trip, placed by time of day and temperature. Dark dots were late. A decision tree tries to predict which trips are late, and the shaded areas show where it predicts "late". With one question, 70% of new trips are predicted correctly.
~ draw
? How does this percentage change when the tree may ask more questions? Draw the line you expect.
= Move the slider to 12 questions and look at the shaded areas. :: s1>=12
= Find the number of questions that gives the best result on new trips. :: n2>=83
> On the training trips, the result improves with every question until it reaches 100%. On new trips, it is best with five questions and then becomes worse, because the tree begins to memorize single trips. When the two numbers move apart, the model is overfitting.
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
### Find the best question for a tree
This is the central step of a decision tree. For one column, try every value halfway between two neighbouring values. Return the one with the lowest weighted Gini impurity.
--- start
import numpy as np

def gini(y):
    if len(y) == 0:
        return 0.0
    p = np.mean(y)
    return 2 * p * (1 - p)

def best_split(x, y):
    """Returns (cut, score). Rows with x <= cut go to the left. A lower score is better."""
    best = (None, 1.0)
    values = np.unique(x)
    for cut in (values[:-1] + values[1:]) / 2:
        left, right = y[x <= cut], y[x > cut]
        score = 1.0      # your code here: average of the two gini values, weighted by the size of the groups
        if score < best[1]:
            best = (float(cut), float(score))
    return best

hour = np.array([5, 6, 7, 8, 8.5, 9, 11, 12, 13, 14])
late = np.array([0, 0, 1, 1, 1, 1, 0, 0, 1, 0])
print(best_split(hour, late))
--- check
import numpy as np
c, s = best_split(np.array([1, 2, 3, 4]), np.array([0, 0, 1, 1]))
ok(c == 2.5 and s == 0, "It finds a perfect cut if there is one")
ok(best_split(hour, late)[0] == 6.5, "For the buses, the best first cut is at 6:30")
ok(abs(best_split(hour, late)[1] - 0.375) < 1e-9, "The score is a weighted average, not a plain one")
c, s = best_split(np.arange(6), np.array([1, 0, 0, 0, 0, 0]))
ok(c == 0.5 and s == 0, "It also works if the groups have very different sizes")
--- answer
import numpy as np

def gini(y):
    if len(y) == 0:
        return 0.0
    p = np.mean(y)
    return 2 * p * (1 - p)

def best_split(x, y):
    """Returns (cut, score). Rows with x <= cut go to the left. A lower score is better."""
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
### Write a boosting algorithm
\`stump\` is a tree with a single question. Complete the loop: calculate the remaining errors, fit a stump to them and add a part of its prediction. Together, 200 stumps should be able to follow a sine curve.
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
        left_over = y * 0                        # write your code here
        s = stump(x, left_over)
        guess = guess + 0                        # write your code here
        guess_new = guess_new + 0                # write your code here
    return guess, guess_new

for trees in [1, 10, 50, 200, 1000]:
    g, gn = boost(x, y, xn, trees)
    print(f"{trees:>4} trees: training error {np.mean((y - g) ** 2):.3f}, error on new data {np.mean((yn - gn) ** 2):.3f}")
--- check
import numpy as np
g, gn = boost(x, y, xn, 200)
g1, gn1 = boost(x, y, xn, 1)
ok(np.mean((yn - gn) ** 2) < 0.12, "200 small trees predict the new points well")
ok(np.mean((yn - gn1) ** 2) > 0.3, "One small tree cannot do this")
ok(np.mean((y - boost(x, y, xn, 1000)[0]) ** 2) < np.mean((y - g) ** 2), "More trees always reduce the training error")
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
        left_over = y - guess                    # the remaining error
        s = stump(x, left_over)
        guess = guess + rate * s(x)
        guess_new = guess_new + rate * s(xn)
    return guess, guess_new

for trees in [1, 10, 50, 200, 1000]:
    g, gn = boost(x, y, xn, trees)
    print(f"{trees:>4} trees: training error {np.mean((y - g) ** 2):.3f}, error on new data {np.mean((yn - gn) ** 2):.3f}")
@lab 4-3-late-requests.ipynb | Predict which requests will be late | 90
You use the same service requests as in lesson 4.2. You train a single tree and watch it overfit, then a random forest and a boosted model with early stopping. Finally you test on a later month whether they are really better than the baseline.
@quiz
? You add 1,000 more trees to a random forest. What's the risk? !
- It overfits
+ It gets slower and hardly changes
- Its bias goes up
- The trees stop agreeing
> The predictions of the trees are averaged. With more trees, the average only becomes more stable.
? You add 1,000 more trees to a boosted model with no early stopping. What's the risk? !
+ It starts fitting noise
- Nothing, boosting can't overfit
- It turns into a random forest
- The learning rate goes negative
> Each new tree learns the errors that remain. At some point, only random noise is left.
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
> $G = 2p(1-p) = 2 \times 0.3 \times 0.7 = 0.42$.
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
> The nurse has to be able to understand and follow the rule. In this case, this is more important than a slightly better score.
? Feature importance says "postal code" is the top column in your forest. What might be fooling you?
- Nothing, importance is exact
- Postal codes are never useful
+ Columns with many values get more chances to look useful, so built-in importance favours them
- Forests ignore text columns
> Use permutation importance on the validation data instead. Lesson 4.6 explains how.
@back
Explain in three sentences, to someone who has never written code, why a random forest is better than a single tree.
> A single tree is like asking one person who is easily influenced by unusual examples. A forest asks hundreds of people who have each seen slightly different examples and takes a vote. Their individual mistakes are different, so most of them cancel out.
`);

mod(String.raw`
4.4 | Judging and tuning a model
@intro
How do you know whether a model is good? The answer depends on what its errors cost. In this lesson you learn which measures to use for yes-or-no predictions, how to choose a cut-off and how to compare models correctly.
@idea
### Four possible results
Suppose a model predicts whether a request will be late. There are two ways to be right and two ways to be wrong:

| | Model says late | Model says on time |
| Really late | Found (true positive) | Missed (false negative) |
| Really on time | False alarm (false positive) | Correct (true negative) |

- {{Precision::Of all cases that the model flagged, the share that is really positive.}} answers the question: when the model says "late", how often is it right?
- {{Recall::Of all cases that are really positive, the share that the model found. It is also called sensitivity.}} answers the question: how many of the late requests did the model find?

There is always a trade-off between the two. If the model flags every request, the recall is 100% but the precision is low.

Accuracy, the share of correct predictions, can be misleading. If only 2% of the requests are emergencies, a model that never predicts an emergency has an accuracy of 98% and is useless.

### Choosing the cut-off
Most models give a score between 0 and 1. To get a yes or a no, you need a cut-off. Many people use 0.5, but this is rarely the best value.

If a missed case costs $c_m$ and a false alarm costs $c_f$, and the scores are correct probabilities, the best cut-off is

$$t = \frac{c_f}{c_f + c_m}$$

For example, if a missed case is nine times as expensive as a false alarm, the cut-off should be 0.1. You should therefore find out what each kind of error costs before you compare models.

### Measures without a cut-off
{{ROC AUC::The probability that a randomly chosen positive case gets a higher score than a randomly chosen negative case. 0.5 is guessing and 1 is perfect.}} measures how well the model ranks the cases, for all cut-offs together. If positive cases are rare, use the precision–recall curve instead, because ROC AUC then looks too good.

{{Calibration::Whether the scores are correct probabilities. Of all cases with a score of 0.3, about 30% should be positive.}} is a separate question. A model can rank all cases correctly and still give scores that are too high. To check this, compare the predicted and the actual share in a table. The Brier score, the average squared error of the probabilities, summarizes this in one number.

If you predict a number instead of a class, the mean absolute error gives the typical error in real units. The root mean squared error gives more weight to large errors.

### Tuning a model
In {{cross-validation::Dividing the training data into parts, for example five. The model is trained on four and tested on the fifth, until each part has been used for testing once.}}, each part of the training data is used for validation once. This also shows how much the score varies. Divide the data in a way that fits its later use: by date for forecasts, and by person if people appear more than once.

To find good settings, a random search is usually better than trying every combination on a grid. Put all preparation steps, such as scaling, into a pipeline, so that they are calculated from the training part only. Use the test data once, at the end.

If an improvement is smaller than the differences between the parts, it may just be chance.
@try
One request in fifty is an emergency. A model predicts "no emergency" for every request. What is its accuracy?
- About 50% :: The model is only wrong for emergencies, and they are 1 in 50.
+ 98% :: The number looks good, but the model never finds an emergency. This is why you need other measures.
- 2% :: This is the share of wrong predictions.
@play threshold
Each dot is a request with its score from the model. Requests above the cut-off are flagged as "will be late". The first slider moves the cut-off, and the second one sets how expensive it is to miss a late request compared with a false alarm.
? Missing a late request now costs ten times as much as a false alarm. Where should the cut-off be?
- At 0.50, in the middle :: This is only right if both errors cost about the same.
+ Lower, so that more requests are flagged :: False alarms are now relatively cheap, so it is worth accepting more of them.
- Higher, to be more certain :: Then you would miss more late requests, which are the expensive errors.
= Set the cost of a missed request to 1. Move the cut-off to find the lowest total cost. :: s2<=1 & n3<=111
= Set the cost to 10 and find the lowest total cost again. :: s2=10 & n3<=482
> The model is the same in both cases, but the best cut-off changes from 0.65 to 0.37. Before you choose a cut-off, ask the people who work with the predictions what each kind of error costs them. The data alone cannot tell you this.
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
### Precision, recall and the best cut-off
Calculate both measures from the counts. Then find the cut-off with the lowest total cost if a missed case costs 8 and a false alarm costs 1.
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
    return 0.0          # write your code here

def recall(truth, score, cut):
    return 0.0          # write your code here

def cheapest(truth, score, miss_cost=8, alarm_cost=1):
    cuts = np.round(np.arange(0.01, 1, 0.01), 2)
    cost = [0 for c in cuts]          # your code here: total cost at each cut-off
    return float(cuts[int(np.argmin(cost))])

best = cheapest(truth, score)
for c in [0.5, best]:
    print(f"cut {c:.2f}: precision {precision(truth, score, c):.2f}, recall {recall(truth, score, c):.2f}")
--- check
import numpy as np
t, s = np.array([1, 1, 1, 0, 0, 0]), np.array([.9, .6, .2, .7, .1, .1])
ok(abs(precision(t, s, .5) - 2/3) < 1e-9, "Precision is the share of flagged cases that are really positive")
ok(abs(recall(t, s, .5) - 2/3) < 1e-9, "Recall is the share of positive cases that were flagged")
ok(cheapest(truth, score) < 0.5, "If missed cases are expensive, the best cut-off is below 0.5")
ok(cheapest(truth, score, 1, 8) > cheapest(truth, score, 8, 1), "If false alarms are more expensive, the best cut-off is higher")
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
### Check the calibration
Two models rank the requests in exactly the same order, so their AUC is identical. Create a calibration table: divide the sorted scores into ten equal groups, and compare the average score of each group with the share that was really late. Which model has more reliable probabilities?
--- start
import numpy as np
rng = np.random.default_rng(2)
p = rng.beta(2, 5, 20000)
truth = (rng.random(20000) < p).astype(int)
model_a = p
model_b = p ** 0.4            # same order, different numbers

def calibration(truth, score, bins=10):
    """Returns a list of (average prediction, share of positive cases) for each bin that is not empty."""
    rows = []
    edges = np.linspace(0, 1, bins + 1)
    for lo, hi in zip(edges[:-1], edges[1:]):
        inside = (score >= lo) & (score < hi)
        if inside.sum() > 0:
            rows.append((0.0, 0.0))        # write your code here
    return rows

def brier(truth, score):
    return 1.0                             # your code here: average squared error

for name, m in [("A", model_a), ("B", model_b)]:
    print(name, "Brier", round(brier(truth, m), 3), [(round(a, 2), round(b, 2)) for a, b in calibration(truth, m)])
--- check
import numpy as np
gap = lambda m: max(abs(a - b) for a, b in calibration(truth, m)[:6])
ok(gap(model_a) < 0.05, "The predictions of model A match the real shares in every bin")
ok(gap(model_b) > 0.15, "The predictions of model B do not")
ok(abs(brier(np.array([1, 0]), np.array([.8, .4])) - 0.1) < 1e-9, "The Brier score is the mean squared error")
ok(brier(truth, model_a) < brier(truth, model_b), "Model A has the better Brier score")
--- answer
import numpy as np
rng = np.random.default_rng(2)
p = rng.beta(2, 5, 20000)
truth = (rng.random(20000) < p).astype(int)
model_a = p
model_b = p ** 0.4            # same order, different numbers

def calibration(truth, score, bins=10):
    """Returns a list of (average prediction, share of positive cases) for each bin that is not empty."""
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
@lab 4-4-cutoff.ipynb | Choose a cut-off based on costs | 80
You continue with the model for late requests. You check its calibration, tune it with cross-validation by date and choose a cut-off for a team that can only follow up a limited number of requests per day. At the end you write a short recommendation for a manager.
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
> With so few positive cases, even a small rate of false alarms produces far more false alarms than real cases. You see this in the precision–recall curve but not in the ROC curve.
? A missed late request costs 4 times as much as a false alarm. With honest probabilities, where's the cut-off?
- 0.80
- 0.50
- 0.25
+ 0.20
> With the formula from this lesson, the cut-off is 1 ÷ (1 + 4) = 0.2.
? Of all requests your model scores near 0.7, 40% turn out late. What's the problem?
- Ranking
+ Calibration
- Recall
- Leakage
> The order of the requests may be right, but the scores are not correct probabilities. A score of 0.7 should mean that 70% are late.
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
? You predict repair times in days, and a single job of 200 days makes your score much worse. Your users are interested in typical jobs. Which measure do you use?
+ Mean absolute error
- Root mean squared error
- R squared
- AUC
> When errors are squared, one very large error counts as much as hundreds of ordinary ones.
? Where does scaling belong when you cross-validate?
- Before splitting, once
- After scoring
+ Inside the pipeline, fitted again on each training part
- Only on the test set
> Scaling learns an average and a spread. Learn them on all rows and the validation part has leaked into training.
@back
A manager says "just tell me how accurate the model is". What do you answer?
> About seven in ten requests are finished on time, so a model that always says "on time" is right 70% of the time but does not help us. A better question is how many late requests your team can find with it. If the team checks the 40 requests with the highest scores each day, about 36 of them really are late. If they chose 40 at random, it would be about 12.
`);

mod(String.raw`
4.5 | Finding structure without labels
@intro
So far, every example in the training data had a known answer. In this lesson there are no answers. You learn how to find groups of similar rows, which is called clustering, and how to reduce many columns to a few with principal component analysis (PCA).
@idea
### k-means clustering
{{k-means::An algorithm that divides rows into k groups by moving k centres until each row is close to the centre of its group.}} works in two steps that are repeated:

1. Each row is assigned to its nearest centre.
2. Each centre moves to the middle of its rows.

The algorithm stops when nothing changes any more. The result depends on where the centres were at the beginning, so libraries run it several times and keep the best result.

k-means works best when the groups are round and similar in size. Outliers and columns with different scales cause problems. There are two common alternatives:

- **Hierarchical clustering** joins the most similar rows and groups step by step and shows the result as a tree. You don't have to choose the number of groups in advance.
- **DBSCAN** finds dense areas of any shape and marks the remaining rows as noise.

### How many groups?
No formula gives the right answer. The {{silhouette score::Compares, for each row, the distance to its own group with the distance to the nearest other group. It ranges from −1 to 1, and higher is better.}} can help you compare different numbers of groups. These questions are more important:

- Do you find the same groups in another part of the data?
- Can you describe each group in plain words?
- Would anyone treat the groups differently?

k-means always finds as many groups as you ask for, even in data without any groups. It is your task to check whether they are meaningful.

### Principal component analysis
{{Principal component analysis::A method that finds new axes for the data, ordered by how much of the variation each one describes.}} (PCA) replaces the original columns with new ones. The first new column follows the direction in which the data varies most, the second follows the next direction, and so on. Often a few of them contain most of the information of 200 original columns.

It is calculated with the singular value decomposition of the centred table:

$$X = U S V^T$$

The rows of $V^T$ are the new axes, and $s_j^2 / \sum s^2$ is the share of the variation that axis $j$ describes. Scale the columns first, unless they all have the same unit.

PCA is useful for drawing data with many columns, for combining columns that are strongly related and for speeding up other methods. To interpret an axis, look at the original columns with the largest weights.

### t-SNE and UMAP
These methods draw a map in which similar rows are close together. The maps are useful for exploring, but the size of a group and the distance between groups have hardly any meaning. Different settings also give different maps.

### Finding unusual rows
An {{isolation forest::Divides the data at random and flags rows that are separated from the others after only a few divisions.}} finds rows that are different from the rest. Look at these rows one by one before you decide whether they are errors.
@try
Your data has no groups at all, and the points are spread evenly. You run k-means and ask for 5 groups. What is the result?
- An error message :: The algorithm cannot know that there are no groups.
- One large group :: It returns exactly as many groups as you ask for.
+ Five groups :: k-means always returns the number of groups you asked for. You have to check whether they mean anything.
@play kmeans
The computer divides points into groups with k-means. The centres begin at random positions. With “Next step” you see each step separately, and “Run to the end” does all of them at once.
? You run k-means again on the same points, but with other starting positions. Do you always get the same groups?
- Yes, because the data is the same :: The result also depends on the starting positions.
- Yes, because it continues until it has found the best groups :: It continues until nothing changes, and this can happen before it has found the best groups.
+ No, it can end with worse groups :: Each step only improves the current result, so the start makes a difference.
= Press “Next step” until the groups have settled. :: b1>=4 & note~settled
= Set the number of groups to 4. Then press “New start” and “Run to the end” five times. :: s1=4 & b3>=4 & b2>=4
> Compare the spread within the groups for each start. It is not always the same. For this reason you should run k-means several times and keep the result with the smallest spread.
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
### Write k-means
Write the two steps of the algorithm. The rest of the code runs it from several starting positions and keeps the best result.
--- start
import numpy as np
rng = np.random.default_rng(4)
middles = np.array([[0, 0], [5, 5], [0, 6]])
X = np.vstack([m + rng.normal(size=(80, 2)) for m in middles])

def assign(X, centres):
    """Returns the position of the nearest centre for each row."""
    return np.zeros(len(X), dtype=int)          # write your code here

def move(X, group, centres):
    """Moves each centre to the average of its rows."""
    return centres.copy()                       # write your code here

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
ok(list(assign(np.array([[1., 1.], [9., 9.], [0., 2.]]), c)) == [0, 1, 0], "Every row belongs to the nearest centre")
ok(np.allclose(move(np.array([[0., 0.], [2., 2.], [8., 8.]]), np.array([0, 0, 1]), c), [[1, 1], [8, 8]]), "Every centre is the average of its rows")
s, cen, g = kmeans(X, 3)
ok(all(np.min(((cen - m) ** 2).sum(1)) < 0.3 for m in middles), "It finds the three centres")
ok(kmeans(X, 2)[0] > 1.8 * s and kmeans(X, 4)[0] > 0.7 * s, "The spread decreases strongly up to 3 clusters, and only a little after that")
--- answer
import numpy as np
rng = np.random.default_rng(4)
middles = np.array([[0, 0], [5, 5], [0, 6]])
X = np.vstack([m + rng.normal(size=(80, 2)) for m in middles])

def assign(X, centres):
    """Returns the position of the nearest centre for each row."""
    dist = ((X[:, None, :] - centres[None, :, :]) ** 2).sum(axis=2)
    return dist.argmin(axis=1)

def move(X, group, centres):
    """Moves each centre to the average of its rows."""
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
### Write PCA
The ten columns in this data are based on only two hidden factors and some noise. Centre the table, calculate its singular value decomposition and return the first two new columns and the share of the variation for each axis.
--- start
import numpy as np
rng = np.random.default_rng(8)
hidden = rng.normal(size=(300, 2)) * [3, 1.5]
X = hidden @ rng.normal(size=(2, 10)) + rng.normal(size=(300, 10)) * 0.4

def pca(X, keep=2):
    # your code here: centre each column, then U, S, Vt = np.linalg.svd(centred, full_matrices=False)
    scores = X[:, :keep]          # the data on the new axes: centred @ Vt[:keep].T
    share = np.ones(X.shape[1]) / X.shape[1]
    return scores, share

scores, share = pca(X)
print("share explained:", np.round(share[:4], 3))
--- check
import numpy as np
s, sh = pca(X)
ok(abs(sh.sum() - 1) < 1e-9 and all(np.diff(sh) <= 1e-12), "The shares add up to 1 and are in descending order")
ok(sh[:2].sum() > 0.93, "The first two axes explain almost all of the variation")
ok(np.allclose(s.mean(0), 0, atol=1e-8), "The new columns have an average of 0")
ok(abs(np.corrcoef(s.T)[0, 1]) < 1e-8, "The new columns are not correlated")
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
@lab 4-5-communities.ipynb | Group Calgary's communities by their requests | 90
Each row is a community, and each column is a type of service request. You scale the data, reduce it with PCA, cluster it and check whether you find the same groups in a different year. Then you give each group a name and discuss whether the groups are meaningful.
@quiz
? Income runs to 200,000 and age to 90. You run k-means on both, unscaled. What drives the groups? !
+ Income, almost entirely
- Age
- Both equally
- Neither
> k-means adds up squared differences. A difference of 10,000 in income is much larger than a difference of 40 in age, so age hardly matters. Scale the columns first.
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
? You divide customers into 4 groups, but the marketing team treats all of them in the same way. What was the benefit of the clustering?
- A better customer view
- A baseline for later
+ There was none, even if the silhouette score is high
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
How would you convince a manager that the customer groups you found are real and useful?
> I would show that we find the same groups in last year's data or in a random half of this year's data. Then I would describe each group in one sentence and name one decision that would be different for each. If I cannot do both, the groups are only one possible way to divide our customers.
`);

mod(String.raw`
4.6 | Explaining models, and recommenders
@intro
People often want to know why a model made a certain prediction, especially if it affects them. In this lesson you learn three methods to explain a model and what these explanations cannot tell you.

In the second part you learn how recommendations such as "people who liked this also liked" are made.
@idea
### Three methods to explain a model
There are two different questions. A global explanation tells you which columns are important overall. A local explanation tells you why the model made one particular prediction.

**Permutation importance** (global). You shuffle the values of one column in the validation data and measure how much worse the score becomes. If it does not change, the model does not need this column. The method works for every model.

**Partial dependence** (global). You change one column step by step for all rows and calculate the average prediction. The result is a curve that shows the effect of this column.

**SHAP values** (local). You begin with the average prediction and divide the difference to this prediction among the columns. For each row, the parts add up exactly:

$$\hat y = \text{average} + \phi_1 + \phi_2 + \dots + \phi_k$$

### What to be careful about
- **Similar columns.** If two columns contain the same information, the model can use either one. Both then look unimportant when you shuffle them one at a time.
- **Impossible combinations.** Partial dependence can create rows that never occur, such as snow in July.
- **Causes.** These methods explain the model and not the real world. If a column helps the prediction, this does not mean that changing it will change the outcome. For questions about causes, see lesson 3.3.

Before you explain a complicated model, check whether a simple one is almost as good. It is easier to explain.

### Recommenders
A recommender predicts which item a person will like. The data is a large table of people and items that is mostly empty.

1. **Popular items.** Begin by recommending the most popular items. This is a simple baseline that is hard to beat.
2. **{{Collaborative filtering::Recommending items based on what other people with similar tastes liked, without knowing anything about the items themselves.}}.** Find items that the same people liked. The similarity between two items is often measured with the {{cosine similarity::The cosine of the angle between two lists of numbers. 1 means the same direction and 0 means no relation.}}.
3. **{{Matrix factorization::Describing each person and each item with a short list of numbers, so that their product reproduces the known ratings.}}.** The model learns a few hidden characteristics of each person and each item. This works better when the table is very sparse.

For new people and new items there is no data yet, which is called the cold start problem. In this case, use popular items or what you know about the item.

Test a recommender on what people chose later. A useful measure is recall at 10, which is the share of the later choices that were among the top ten recommendations.
@try
In your model, the "number of previous complaints" is an important column for predicting late requests. A manager suggests preventing complaints to reduce the number of late requests. What is wrong with this idea?
- The model is wrong :: The model may predict very well.
+ A column that helps the prediction is not necessarily a cause :: The complaints may simply be a sign of other problems. Preventing them would not make the work faster.
- The column should be removed :: This would only make the predictions worse.
@play shap
A model predicts how many days it takes the city to complete a request. The average is 8 days. The bars show how each fact about this request raises or lowers the prediction. With the buttons you can change the facts.
? The request is a pothole, reported in January, by app, in the centre. Which of these facts changes the prediction most?
+ It is a pothole :: This adds 3.5 days, more than any other fact.
- It was reported in January :: This is the second largest effect, with 2.4 days.
- It was reported by app :: This has only a small effect of half a day less.
= Change the request from a pothole to a cart swap. :: p1=1
= Choose the four facts that give the shortest time. :: p1=1 & p2=1 & p3=0 & p4=1
> If you begin with the average and add all the parts, you get the prediction. You can show this to someone who asks about their request. Remember that it explains the model. It does not mean that your pothole would be repaired faster if you waited until July.
@watch
- tiSN18OmZOo | 12.2 Feature Importances Non-Linear Models | Varada Kolhatkar, UBC | 8
- 1JRrCEgiyHM | Overview of Recommender Systems | Mining Massive Datasets, Stanford | 16
- h9gpufJFF-0 | Collaborative Filtering | Mining Massive Datasets, Stanford | 20
@read
- Interpretable Machine Learning, Christoph Molnar | https://christophm.github.io/interpretable-ml-book/
- SHAP documentation | https://shap.readthedocs.io/en/latest/
- Mining of Massive Datasets, chapter 9 on recommenders | http://www.mmds.org/
@code numpy
### Write permutation importance
The model is already there. Shuffle one column, calculate the score again and return the average decrease over several repetitions. Column 2 is almost a copy of column 0. Notice how this affects the result.
--- start
import numpy as np
rng = np.random.default_rng(0)
n = 4000
X = rng.normal(size=(n, 4))
X[:, 2] = X[:, 0] + rng.normal(0, 0.05, n)       # almost the same as column 0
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
        # your code here: shuffle one column of Z, then add (new error - base) to rise
        rise.append(0.0)
    return np.mean(rise)

print("weights", np.round(w, 2))
for c in range(4):
    print("column", c, "error rises by", round(importance(X[te], y[te], c), 2))
--- check
import numpy as np
imp = [importance(X[te], y[te], c) for c in range(4)]
ok(abs(imp[3]) < 0.02, "The column with noise has no importance")
ok(1.5 < imp[1] < 2.6, "The importance of column 1 is about twice its squared weight")
ok(imp[0] + imp[2] < 0.7 * 2 * 9, "The two similar columns share the importance, so each value is lower than the real effect")
ok(abs(error(X[te], y[te]) - 0.25) < 0.1, "The original data has not changed")
--- answer
import numpy as np
rng = np.random.default_rng(0)
n = 4000
X = rng.normal(size=(n, 4))
X[:, 2] = X[:, 0] + rng.normal(0, 0.05, n)       # almost the same as column 0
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
### Write a small recommender
The table shows which of six people like which of six films, where 1 means that they like it. Calculate how similar the films are. Then give each film that a person has not seen a score, based on its similarity to the films this person likes.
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
    """Returns the cosine similarity between every pair of columns."""
    return np.eye(likes.shape[1])          # write your code here

def recommend(person, likes, top=2):
    sim = film_similarity(likes)
    score = sim @ likes[person]            # add up the similarity to the films that the person liked
    # your code here: do not recommend a film that the person already liked
    order = np.argsort(-score, kind="stable")
    return [films[i] for i in order[:top]]

for p in range(3):
    print("person", p, "liked", [films[i] for i in np.flatnonzero(likes[p])], "try", recommend(p, likes))
--- check
import numpy as np
s = film_similarity(likes)
ok(np.allclose(np.diag(s), 1) and np.allclose(s, s.T), "Every film has a similarity of 1 with itself, and the matrix is symmetric")
ok(abs(s[0, 1] - 2 / 3) < 1e-9, "Two of the three fans of Heist and Chase like both films, so the similarity is 0.67")
ok(recommend(0, likes)[0] == "Spy", "A person who liked Heist and Chase gets the recommendation Spy")
ok(all(f not in recommend(1, likes) for f in ["Heist", "Chase", "Spy"]), "No recommendation is a film that the person already liked")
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
    """Returns the cosine similarity between every pair of columns."""
    length = np.sqrt((likes ** 2).sum(axis=0))
    return (likes.T @ likes) / np.outer(length, length)

def recommend(person, likes, top=2):
    sim = film_similarity(likes)
    score = sim @ likes[person]            # add up the similarity to the films that the person liked
    score[likes[person] > 0] = -1          # already seen
    order = np.argsort(-score, kind="stable")
    return [films[i] for i in order[:top]]

for p in range(3):
    print("person", p, "liked", [films[i] for i in np.flatnonzero(likes[p])], "try", recommend(p, likes))
@lab 4-6-explain.ipynb | Explain a prediction | 60
You use the model for late requests again. You compare two measures of importance, draw a partial dependence curve and explain one prediction with SHAP values. Then you write three sentences that a supervisor would understand.
@quiz
? Two columns are almost identical. You shuffle one of them, and the score hardly changes. What do you conclude? !
- That column doesn't matter
- Neither column matters
+ Very little, because the model can use the other column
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
> The pattern is real, but it does not show a cause. You cannot use it to decide how many nurses are needed.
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
Your model rejected someone's application. What can SHAP values tell this person, and what can they not tell?
> They can show which facts lowered the score and by how much, compared with an average applicant. They cannot show whether it is fair to use these facts. They also don't guarantee that changing one of them would lead to a different decision, because they only describe how the model calculates.
`);
