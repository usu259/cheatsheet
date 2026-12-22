# scikit-learn

## Load example data

### Load a built-in or online dataset
verb: load
search: load_iris, load_diabetes, load_digits, fetch_california_housing, fetch_openml
```
from sklearn import datasets
X, y = datasets.load_iris(return_X_y=True, as_frame=True)
datasets.load_diabetes(), datasets.load_digits()
datasets.fetch_california_housing(as_frame=True).frame
datasets.fetch_openml({{"titanic"}}, version=1, as_frame=True).frame
datasets.fetch_20newsgroups(subset="train", categories={{None}})
```

### Make artificial data
verb: create
search: make_classification, make_regression, make_blobs, make_moons
```
from sklearn.datasets import make_classification, make_regression, make_blobs, make_moons
X, y = make_classification(n_samples={{500}}, n_features=10, weights=[0.9, 0.1], random_state=0)
X, y = make_regression(n_samples=500, n_features=5, noise={{10}}, random_state=0)
X, y = make_blobs(n_samples=500, centers={{3}}, random_state=0)
X, y = make_moons(n_samples=500, noise=0.2, random_state=0)
```

## Split the data

### Split into training and test
verb: select
search: train_test_split, stratify
```
from sklearn.model_selection import train_test_split
X_train, X_test, y_train, y_test = train_test_split(
    {{X}}, {{y}}, test_size={{0.2}}, stratify={{y}}, random_state=0)
```
arg: test_size = the share kept for the test: `0.2` is 20%; a whole number means rows
arg: stratify = keeps the same class proportions in both parts
arg: random_state = any fixed number, to get the same split every time
`stratify=y` keeps the class proportions; drop it for regression.

### Get a validation set as well
verb: select
search: train val test, three sets
```
X_tmp, X_test, y_tmp, y_test = train_test_split({{X}}, {{y}}, test_size=0.2, random_state=0)
X_train, X_val, y_train, y_val = train_test_split(X_tmp, y_tmp, test_size=0.25, random_state=0)
```
0.25 of 0.8 = 0.2: the result is 60 / 20 / 20.

### Split while keeping groups together
verb: select
search: GroupShuffleSplit, GroupKFold, leakage, subjects
```
from sklearn.model_selection import GroupShuffleSplit
gss = GroupShuffleSplit(n_splits=1, test_size={{0.2}}, random_state=0)
train_idx, test_idx = next(gss.split({{X}}, {{y}}, groups={{groups}}))
```
Needed when several rows come from the same source (patient, site, scene).

## Prepare

### Put the variables on the same scale
verb: transform
search: StandardScaler, MinMaxScaler, normalize
```
from sklearn.preprocessing import StandardScaler
scaler = StandardScaler().fit({{X_train}})
X_train_s = scaler.transform({{X_train}})
X_test_s = scaler.transform({{X_test}})
```
`fit` on the training set only: fitting on everything leaks information from the test set.

### Turn categories into numbers
verb: transform
search: OneHotEncoder, OrdinalEncoder, encoding, dummy
```
from sklearn.preprocessing import OneHotEncoder
enc = OneHotEncoder(handle_unknown="ignore", sparse_output=False)
X_train_c = enc.fit_transform({{X_train}}[[{{"color"}}]])
X_test_c = enc.transform({{X_test}}[[{{"color"}}]])
```
arg: handle_unknown = what to do with a category not seen in `fit`: `"ignore"` gives all zeros, `"error"` stops
arg: sparse_output = `False` gives a normal array; `True` stores only the ones, to save memory

### Fill missing values
verb: clean
search: SimpleImputer, nan, median
```
from sklearn.impute import SimpleImputer
imp = SimpleImputer(strategy={{"median"}})
X_train_i = imp.fit_transform({{X_train}})
X_test_i = imp.transform({{X_test}})
```
arg: strategy = what to put in the gaps: `"mean"`, `"median"`, `"most_frequent"` or `"constant"`

### Treat numeric and categorical columns differently
verb: transform
search: ColumnTransformer
```
from sklearn.compose import ColumnTransformer
pre = ColumnTransformer([
    ("num", StandardScaler(), {{num_cols}}),
    ("cat", OneHotEncoder(handle_unknown="ignore"), {{cat_cols}}),
])
```

### Reduce the number of dimensions
verb: transform
search: PCA, explained_variance_ratio_, components
```
from sklearn.decomposition import PCA
pca = PCA(n_components={{0.95}})         # keeps 95% of the variance
Z = pca.fit_transform({{X_train_s}})
pca.explained_variance_ratio_
```
arg: n_components = a whole number is how many to keep; `0.95` keeps 95% of the variance

### Scale to a range or resist outliers
verb: transform
search: MinMaxScaler, RobustScaler, Normalizer
```
from sklearn.preprocessing import MinMaxScaler, RobustScaler, Normalizer
MinMaxScaler(feature_range=(0, 1))      # fixed range
RobustScaler()                          # median and IQR
Normalizer()                            # each ROW to length 1
```

### Make skewed variables more normal
verb: transform
search: PowerTransformer, QuantileTransformer, log, Box-Cox
```
from sklearn.preprocessing import PowerTransformer, QuantileTransformer, FunctionTransformer
PowerTransformer(method="yeo-johnson")                 # "box-cox": positive data only
QuantileTransformer(output_distribution="normal", n_quantiles={{100}})
FunctionTransformer(np.log1p, inverse_func=np.expm1)
```

### Encode the target labels
verb: transform
search: LabelEncoder, LabelBinarizer, MultiLabelBinarizer
```
from sklearn.preprocessing import LabelEncoder
le = LabelEncoder()
y_num = le.fit_transform({{y}})
le.classes_
le.inverse_transform({{pred}})
```
For input columns use `OrdinalEncoder` or `OneHotEncoder`, not `LabelEncoder`.

### Add powers and interactions
verb: create
search: PolynomialFeatures, nonlinear regression
```
from sklearn.preprocessing import PolynomialFeatures
model = make_pipeline(PolynomialFeatures(degree={{3}}, include_bias=False),
                      StandardScaler(), LinearRegression())
```

### Pick columns by type automatically
verb: select
search: make_column_transformer, make_column_selector, get_feature_names_out
```
from sklearn.compose import make_column_transformer, make_column_selector as sel
pre = make_column_transformer(
    (StandardScaler(), sel(dtype_include="number")),
    (OneHotEncoder(handle_unknown="ignore"), sel(dtype_exclude="number")))
pre.fit_transform({{X}})
pre.get_feature_names_out()
```

## Select and extract features

### Drop weak features
verb: filter
search: VarianceThreshold, SelectKBest, f_classif, mutual information
```
from sklearn.feature_selection import VarianceThreshold, SelectKBest, f_classif
VarianceThreshold({{0.01}}).fit_transform({{X}})        # nearly constant columns
kbest = SelectKBest(f_classif, k={{10}}).fit({{X_train}}, {{y_train}})
kbest.get_support()
```
Fit selectors on the training data only, ideally inside a `Pipeline`.

### Remove features one at a time
verb: select
search: RFE, recursive feature elimination, SelectFromModel
```
from sklearn.feature_selection import RFE, SelectFromModel
rfe = RFE(LogisticRegression(max_iter=1000), n_features_to_select={{5}}).fit({{X}}, {{y}})
rfe.support_, rfe.ranking_
SelectFromModel(ExtraTreesClassifier(random_state=0), threshold="median")
```

### Turn text into numbers
verb: transform
search: CountVectorizer, TfidfVectorizer, bag of words, FeatureHasher
```
from sklearn.feature_extraction.text import CountVectorizer, TfidfVectorizer
vec = TfidfVectorizer(stop_words="english", ngram_range=(1, 2), min_df={{2}})
X_train = vec.fit_transform({{train_texts}})      # sparse matrix
X_test = vec.transform({{test_texts}})
vec.get_feature_names_out()
```
arg: stop_words = `"english"` drops very common words such as "the" and "and"
arg: ngram_range = `(1, 2)` counts single words and pairs of neighbouring words
arg: min_df = ignore words that appear in fewer documents than this

### Reduce dimensions with LDA or NMF
verb: transform
search: LinearDiscriminantAnalysis, NMF, supervised projection
```
from sklearn.discriminant_analysis import LinearDiscriminantAnalysis
from sklearn.decomposition import NMF
Z = LinearDiscriminantAnalysis(n_components=2).fit_transform({{X}}, {{y}})  # uses labels

nmf = NMF(n_components={{3}}, init="nndsvda", max_iter=1000)
W = nmf.fit_transform({{X_nonneg}})
H = nmf.components_                # X is about W @ H
```
LDA gives at most (number of classes - 1) components; NMF needs non-negative data.

### Draw many dimensions in 2-D
verb: plot
search: t-SNE, UMAP, embedding, visualisation
```
import matplotlib.pyplot as plt
from sklearn.manifold import TSNE
Z = TSNE(n_components=2, perplexity={{30}}, init="pca", random_state=0).fit_transform({{X}})

import umap                                      # pip install umap-learn
Z = umap.UMAP(n_neighbors=15, min_dist=0.1, random_state=0).fit_transform({{X}})
plt.scatter(Z[:, 0], Z[:, 1], c={{y_num}}, s=8)
```
UMAP can use labels: `fit_transform(X, y=y_num)`.

## Pipeline

### Chain preparation and model
verb: define
search: make_pipeline, Pipeline
```
from sklearn.pipeline import make_pipeline
from sklearn.linear_model import LogisticRegression

pipe = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))
pipe.fit({{X_train}}, {{y_train}})
pipe.score({{X_test}}, {{y_test}})
```
With a pipeline the preparation is redone correctly inside every fold.

### Name the steps
verb: define
search: Pipeline, named_steps, set_params
```
from sklearn.pipeline import Pipeline
pipe = Pipeline([("pre", {{pre}}), ("model", {{model}})])
pipe.named_steps["model"]
pipe.set_params(model__{{n_estimators}}={{500}})
```
A step's parameters are called `stepname__parameter`.

## Imbalanced data

### Give rare classes more weight
verb: configure
search: class_weight, balanced, unbalanced
```
LogisticRegression(class_weight="balanced", max_iter=1000)
RandomForestClassifier(class_weight="balanced")
from sklearn.utils.class_weight import compute_class_weight
compute_class_weight("balanced", classes=np.unique({{y}}), y={{y}})
```
arg: class_weight = `"balanced"` makes mistakes on rare classes cost more
arg: max_iter = the most steps allowed; raise it if you see a `ConvergenceWarning`

### Resample the training data
verb: transform
search: SMOTE, undersampling, oversampling, RandomUnderSampler, imblearn
```
from imblearn.over_sampling import SMOTE          # pip install imbalanced-learn
from imblearn.pipeline import make_pipeline
pipe = make_pipeline(StandardScaler(), SMOTE(random_state=0),
                     {{LogisticRegression(max_iter=1000)}})
pipe.fit({{X_train}}, {{y_train}})       # resampling happens only during fit
```
With plenty of data drop rows instead: `imblearn.under_sampling.RandomUnderSampler`.

### Use a forest that balances by itself
verb: train
search: BalancedRandomForestClassifier
```
from imblearn.ensemble import BalancedRandomForestClassifier
BalancedRandomForestClassifier(n_estimators={{200}}, random_state=0).fit({{X}}, {{y}})
```
Judge with `balanced_accuracy_score`, F1 or the precision-recall curve, not accuracy.

## Models

### Train a model and make predictions
verb: train
search: fit, predict, predict_proba, RandomForest
```
from sklearn.ensemble import RandomForestClassifier
model = RandomForestClassifier(n_estimators={{300}}, n_jobs=-1, random_state=0)
model.fit({{X_train}}, {{y_train}})
y_pred = model.predict({{X_test}})
proba = model.predict_proba({{X_test}})[:, 1]
```
arg: n_estimators = how many trees; more are steadier but slower
arg: n_jobs = how many processor cores to use; `-1` is all of them
arg: random_state = any fixed number, to get the same model every time

### Choose a classifier
verb: define
search: LogisticRegression, SVC, KNN, gradient boosting
```
from sklearn.linear_model import LogisticRegression
from sklearn.svm import SVC
from sklearn.neighbors import KNeighborsClassifier
from sklearn.ensemble import HistGradientBoostingClassifier

LogisticRegression(max_iter=1000)
SVC(kernel="rbf", C={{1.0}})
KNeighborsClassifier(n_neighbors={{5}})
HistGradientBoostingClassifier()
```
arg: max_iter = the most steps allowed; raise it if you see a `ConvergenceWarning`
arg: kernel = the shape of the boundary: `"linear"` is straight, `"rbf"` can curve
arg: C = how closely to follow the training data; a smaller value gives a simpler model
arg: n_neighbors = how many nearby points vote; more give a smoother boundary

### Choose a regression model
verb: define
search: LinearRegression, Ridge, Lasso, RandomForestRegressor
```
from sklearn.linear_model import LinearRegression, Ridge
from sklearn.ensemble import RandomForestRegressor, HistGradientBoostingRegressor

LinearRegression()
Ridge(alpha={{1.0}})
RandomForestRegressor(n_estimators={{300}}, n_jobs=-1)
HistGradientBoostingRegressor()
```
arg: alpha = how much to shrink the coefficients; `0` is a plain linear regression

### Train XGBoost and stop at the right number of trees
verb: train
search: xgboost, gradient boosting, early stopping, LightGBM
```
from xgboost import XGBClassifier          # pip install xgboost
model = XGBClassifier(n_estimators=2000, learning_rate={{0.05}}, max_depth={{6}},
                      early_stopping_rounds={{50}})
model.fit({{X_train}}, {{y_train}}, eval_set=[({{X_val}}, {{y_val}})], verbose=100)
model.best_iteration
```
For numbers instead of classes: `XGBRegressor`.

### See which variables matter most
verb: inspect
search: feature_importances_, permutation_importance
```
model.feature_importances_

from sklearn.inspection import permutation_importance
r = permutation_importance(model, {{X_test}}, {{y_test}}, n_repeats=10, random_state=0)
r.importances_mean
```

### Classify with nearest neighbours
verb: train
search: KNeighborsClassifier, kNN, regressor, Gower distance
```
from sklearn.neighbors import KNeighborsClassifier, KNeighborsRegressor
knn = make_pipeline(StandardScaler(),
                    KNeighborsClassifier(n_neighbors={{5}}, weights="distance"))
knn.fit(X_train, y_train)
KNeighborsRegressor(n_neighbors=5)
```
Always scale first; for mixed numeric and categorical data use a Gower distance with `metric="precomputed"`.

### Classify with Naive Bayes
verb: train
search: GaussianNB, MultinomialNB, CategoricalNB
```
from sklearn.naive_bayes import GaussianNB, MultinomialNB, CategoricalNB
GaussianNB()         # continuous features
MultinomialNB()      # word counts
CategoricalNB()      # categories coded 0, 1, 2...
```

### Fit a linear model and read the coefficients
verb: train
search: LinearRegression, Ridge, Lasso, coef_, intercept_
```
from sklearn.linear_model import LinearRegression, Ridge, Lasso
m = Ridge(alpha={{1.0}}).fit({{X}}, {{y}})       # LinearRegression(), Lasso(alpha=0.1)
m.intercept_, m.coef_
```

### Draw a decision tree
verb: plot
search: DecisionTreeClassifier, plot_tree, rules
```
from sklearn.tree import DecisionTreeClassifier, plot_tree, export_text
tree = DecisionTreeClassifier(max_depth={{3}}, random_state=0).fit({{X}}, {{y}})
plot_tree(tree, filled=True, feature_names={{names}})
print(export_text(tree, feature_names={{names}}))
```

### Predict with an uncertainty band
verb: train
search: GaussianProcessRegressor, kernel, RBF, WhiteKernel
```
from sklearn.gaussian_process import GaussianProcessRegressor
from sklearn.gaussian_process.kernels import RBF, WhiteKernel
gp = GaussianProcessRegressor(kernel=RBF(1.0) + WhiteKernel(0.1), normalize_y=True)
gp.fit({{X}}, {{y}})
mean, std = gp.predict({{X_new}}, return_std=True)
```

### Predict several labels at once
verb: train
search: multi-label, multi-output, MultiOutputClassifier, LabelPowerset
```
from sklearn.multioutput import MultiOutputClassifier, ClassifierChain
clf = MultiOutputClassifier(LogisticRegression(max_iter=1000))
clf.fit({{X}}, {{Y}})                    # Y: (samples, labels) of 0/1
```
`ClassifierChain` also learns dependencies between labels.

## Clusters and distances

### Group data without labels
verb: train
search: KMeans, clustering, centres
```
from sklearn.cluster import KMeans
km = KMeans(n_clusters={{5}}, n_init=10, random_state=0)
labels = km.fit_predict({{X}})
km.cluster_centers_
```
arg: n_clusters = how many groups to make
arg: n_init = how many random starts to try; the best one is kept
Put the variables on the same scale first.

### Choose the number of clusters
verb: evaluate
search: KMeans, elbow, silhouette, inertia
```
from sklearn.metrics import silhouette_score
for k in range(2, {{10}}):
    km = KMeans(n_clusters=k, n_init=10, random_state=0).fit({{X}})
    print(k, km.inertia_, silhouette_score({{X}}, km.labels_))
```
The higher the silhouette, the better separated the clusters.

### Find clusters of any shape
verb: train
search: DBSCAN, AgglomerativeClustering, hierarchical, noise
```
from sklearn.cluster import DBSCAN, AgglomerativeClustering
labels = DBSCAN(eps={{0.5}}, min_samples=5).fit_predict({{X}})      # -1 = noise
labels = AgglomerativeClustering(n_clusters={{3}}, linkage="ward").fit_predict({{X}})
```
arg: eps = how close two points must be to count as neighbours
arg: min_samples = how many neighbours, itself included, a point needs to start a group

### Compute distances and similarities
verb: compute
search: pairwise_distances, cosine_similarity
```
from sklearn.metrics import pairwise_distances
from sklearn.metrics.pairwise import cosine_similarity
D = pairwise_distances({{X}}, metric={{"euclidean"}})
S = cosine_similarity({{X}})
```

## Evaluate

### Measure a classifier
verb: evaluate
search: accuracy, f1, precision, recall, classification_report
```
from sklearn.metrics import accuracy_score, f1_score, classification_report
accuracy_score({{y_test}}, {{y_pred}})
f1_score({{y_test}}, {{y_pred}}, average="macro")
print(classification_report({{y_test}}, {{y_pred}}))
```

### Compute and plot the confusion matrix
verb: evaluate
search: confusion_matrix, ConfusionMatrixDisplay
```
from sklearn.metrics import confusion_matrix, ConfusionMatrixDisplay
cm = confusion_matrix({{y_test}}, {{y_pred}})
ConfusionMatrixDisplay.from_predictions({{y_test}}, {{y_pred}}, normalize="true")
```
Rows: true classes. Columns: predicted classes.

### Compute the ROC curve and the AUC
verb: evaluate
search: roc_auc_score, roc_curve, RocCurveDisplay
```
from sklearn.metrics import roc_auc_score, RocCurveDisplay
roc_auc_score({{y_test}}, {{proba}})
RocCurveDisplay.from_predictions({{y_test}}, {{proba}})
```
It wants probabilities (or scores), not predicted classes.

### Measure a regression model
verb: evaluate
search: MAE, RMSE, R2, mean_squared_error
```
from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score
mean_absolute_error({{y_test}}, {{y_pred}})
root_mean_squared_error({{y_test}}, {{y_pred}})
r2_score({{y_test}}, {{y_pred}})
```

### Evaluate with cross-validation
verb: evaluate
search: cross_val_score, cv, scoring, fold
```
from sklearn.model_selection import cross_val_score
scores = cross_val_score({{pipe}}, {{X}}, {{y}}, cv={{5}}, scoring={{"f1_macro"}}, n_jobs=-1)
scores.mean(), scores.std()
```
arg: cv = how many parts to split the data into; each one is the test once
arg: scoring = the metric: `"accuracy"`, `"f1_macro"`, `"r2"`, `"neg_mean_squared_error"`
arg: n_jobs = how many processor cores to use; `-1` is all of them

### Loop over the folds by hand
verb: loop
search: StratifiedKFold, KFold, split
```
from sklearn.model_selection import StratifiedKFold
cv = StratifiedKFold(n_splits={{5}}, shuffle=True, random_state=0)
for train_idx, val_idx in cv.split({{X}}, {{y}}):
    ...
```
arg: n_splits = how many parts, and so how many rounds
arg: shuffle = `True` mixes the rows first; needed if they are sorted
arg: random_state = fixes the mixing; it works only with `shuffle=True`

### Compare with a baseline that ignores the data
verb: evaluate
search: DummyClassifier, DummyRegressor
```
from sklearn.dummy import DummyClassifier
base = DummyClassifier(strategy="most_frequent").fit(X_train, y_train)
base.score(X_test, y_test)
```

### See whether the model over- or underfits
verb: plot
search: bias variance, validation curve, learning curve
```
from sklearn.model_selection import LearningCurveDisplay, ValidationCurveDisplay
ValidationCurveDisplay.from_estimator({{model}}, {{X}}, {{y}}, cv=5,
                                      param_name={{"max_depth"}}, param_range={{[1, 3, 5, 10, 20]}})
LearningCurveDisplay.from_estimator({{model}}, {{X}}, {{y}}, cv=5)
```
Training score far above validation: it overfits. Both low: it underfits.

### Cross-validate with several metrics or ordered data
verb: evaluate
search: cross_validate, TimeSeriesSplit, StratifiedKFold, KFold
```
from sklearn.model_selection import cross_validate, StratifiedKFold, TimeSeriesSplit
res = cross_validate({{model}}, {{X}}, {{y}}, scoring=["accuracy", "f1_macro"],
                     cv=StratifiedKFold(5, shuffle=True, random_state=0),
                     return_train_score=True)
res["test_f1_macro"].mean()
cv = TimeSeriesSplit(n_splits=5)      # never trains on the future
```

### Get p-values and confidence intervals for a regression
verb: evaluate
search: statsmodels, OLS, summary, logit
```
import statsmodels.api as sm
m = sm.OLS({{y}}, sm.add_constant({{X}})).fit()
print(m.summary())
m.params, m.pvalues, m.conf_int()
sm.Logit({{y01}}, sm.add_constant({{X}})).fit()
```

## Tune

### Try every combination of hyperparameters
verb: train
search: GridSearchCV, best_params_, hyperparameters
```
from sklearn.model_selection import GridSearchCV
grid = GridSearchCV({{pipe}}, {{{"model__C"}}: {{[0.1, 1, 10]}}},
                    cv={{5}}, scoring={{"f1_macro"}}, n_jobs=-1)
grid.fit({{X_train}}, {{y_train}})
grid.best_params_, grid.best_score_
best = grid.best_estimator_
```
arg: param_grid = the dictionary of values to try; `model__C` is `C` of the pipeline step called `model`
arg: cv = how many parts for the cross-validation of each combination
arg: scoring = the metric that decides the winner

### Try random combinations
verb: train
search: RandomizedSearchCV, loguniform
```
from sklearn.model_selection import RandomizedSearchCV
from scipy.stats import loguniform
search = RandomizedSearchCV({{pipe}}, {{{"model__C"}}: loguniform(1e-3, 1e2)},
                            n_iter={{30}}, cv={{5}}, random_state=0, n_jobs=-1)
search.fit({{X_train}}, {{y_train}})
search.best_params_, search.best_score_
```
arg: param_distributions = the dictionary with the lists or distributions to draw values from
arg: n_iter = how many combinations to try; more is better but slower

### Let Optuna look for the best values
verb: find
search: optuna, bayesian optimisation, study, trial, suggest_float
```
import optuna                              # pip install optuna
def objective(trial):
    model = {{RandomForestClassifier}}(
        max_depth=trial.suggest_int("max_depth", 2, 30),
        max_features=trial.suggest_float("max_features", 0.1, 1.0), random_state=0)
    return cross_val_score(model, {{X_train}}, {{y_train}}, cv=5, scoring={{"f1_macro"}}).mean()

study = optuna.create_study(direction="maximize")
study.optimize(objective, n_trials={{50}})
study.best_params, study.best_value
```
Each trial learns from the ones before. For learning rates: `suggest_float("lr", 1e-5, 1e-2, log=True)`.

### Compare the search results
verb: inspect
search: cv_results_, rank_test_score
```
import pandas as pd
pd.DataFrame(grid.cv_results_).sort_values("rank_test_score")[
    ["params", "mean_test_score", "std_test_score"]]
```

### Search with an evolutionary algorithm
verb: train
search: GASearchCV, genetic, sklearn-genetic-opt
```
from sklearn_genetic import GASearchCV                     # pip install sklearn-genetic-opt
from sklearn_genetic.space import Integer, Continuous, Categorical
space = {"max_depth": Integer(2, 20), "max_features": Continuous(0.1, 1.0),
         "criterion": Categorical(["gini", "entropy"])}
search = GASearchCV(RandomForestClassifier(), param_grid=space, cv=3,
                    scoring="accuracy", population_size=20, generations=15, n_jobs=-1)
search.fit(X_train, y_train)
search.best_params_
```

### Pick the next samples to label
verb: select
search: active learning, uncertainty sampling, entropy
```
proba = {{model}}.predict_proba({{X_pool}})
uncertainty = 1 - proba.max(axis=1)
ask = np.argsort(uncertainty)[::-1][:{{10}}]     # label these, add them, refit
```

## Save

### Save and reload a trained model
verb: save
search: joblib, dump, load
```
import joblib
joblib.dump({{pipe}}, {{"model.joblib"}})
{{pipe}} = joblib.load({{"model.joblib"}})
```
Save the whole pipeline, so the preparation travels with the model.
