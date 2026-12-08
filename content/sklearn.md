# scikit-learn

## Split the data

### Split into training and test
verb: select
search: train_test_split, stratify
```
from sklearn.model_selection import train_test_split
X_train, X_test, y_train, y_test = train_test_split(
    {{X}}, {{y}}, test_size={{0.2}}, stratify={{y}}, random_state=0)
```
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
search: OneHotEncoder, LabelEncoder, encoding
```
from sklearn.preprocessing import OneHotEncoder, LabelEncoder
enc = OneHotEncoder(handle_unknown="ignore", sparse_output=False)
X_cat = enc.fit_transform({{X}}[[{{"color"}}]])

le = LabelEncoder()
y_num = le.fit_transform({{y}})
le.inverse_transform(y_num)
```

### Fill missing values
verb: clean
search: SimpleImputer, nan, median
```
from sklearn.impute import SimpleImputer
imp = SimpleImputer(strategy={{"median"}})
X_train_i = imp.fit_transform({{X_train}})
```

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

### Group data without labels
verb: train
search: KMeans, DBSCAN, clustering
```
from sklearn.cluster import KMeans, DBSCAN
km = KMeans(n_clusters={{5}}, n_init=10, random_state=0)
labels = km.fit_predict({{X}})
km.cluster_centers_

DBSCAN(eps={{0.5}}, min_samples={{5}}).fit_predict({{X}})
```

### See which variables matter most
verb: inspect
search: feature_importances_, permutation_importance
```
model.feature_importances_

from sklearn.inspection import permutation_importance
r = permutation_importance(model, {{X_test}}, {{y_test}}, n_repeats=10, random_state=0)
r.importances_mean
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

### Loop over the folds by hand
verb: loop
search: StratifiedKFold, KFold, split
```
from sklearn.model_selection import StratifiedKFold
cv = StratifiedKFold(n_splits={{5}}, shuffle=True, random_state=0)
for train_idx, val_idx in cv.split({{X}}, {{y}}):
    ...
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

### Try random combinations
verb: train
search: RandomizedSearchCV, loguniform
```
from sklearn.model_selection import RandomizedSearchCV
from scipy.stats import loguniform
search = RandomizedSearchCV({{pipe}}, {{{"model__C"}}: loguniform(1e-3, 1e2)},
                            n_iter={{30}}, cv={{5}}, random_state=0, n_jobs=-1)
```

### Compare the search results
verb: inspect
search: cv_results_, rank_test_score
```
import pandas as pd
pd.DataFrame(grid.cv_results_).sort_values("rank_test_score")[
    ["params", "mean_test_score", "std_test_score"]]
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
