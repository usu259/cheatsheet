# Tabular ML

## 1. Set up

### Import and set the constants
verb: configure
search: scikit-learn, classification, table, workflow
```
import joblib
import pandas as pd
from sklearn.compose import make_column_selector, make_column_transformer
from sklearn.dummy import DummyClassifier
from sklearn.ensemble import HistGradientBoostingClassifier, RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.inspection import permutation_importance
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import ConfusionMatrixDisplay, classification_report
from sklearn.model_selection import RandomizedSearchCV, cross_val_score, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

TARGET = {{"label"}}
SCORE = {{"f1_macro"}}
```
For a number to predict: the `...Regressor` models, `Ridge`, `SCORE = "neg_mean_absolute_error"`, and no `stratify`.

## 2. Data

### Load and set the test set aside
verb: load
search: train_test_split, stratify
```
df = pd.read_csv({{"clean.csv"}})
X, y = df.drop(columns=TARGET), df[TARGET]
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, stratify=y, random_state=0)
```
Do not touch the test set before the last step. Several rows per patient or site: use `GroupShuffleSplit`.

### Prepare numbers and categories
verb: transform
search: ColumnTransformer, impute, scale, one-hot
```
prep = make_column_transformer(
    (make_pipeline(SimpleImputer(strategy="median"), StandardScaler()),
     make_column_selector(dtype_include="number")),
    (OneHotEncoder(handle_unknown="ignore", sparse_output=False),
     make_column_selector(dtype_exclude="number")))
```

## 3. Compare

### Compare a few models, starting from a baseline
verb: evaluate
search: cross_val_score, DummyClassifier, model selection
```
models = {
    "baseline": DummyClassifier(),
    "logistic": LogisticRegression(max_iter=1000),
    "forest": RandomForestClassifier(n_estimators=300, random_state=0),
    "boosting": HistGradientBoostingClassifier(random_state=0),
}
for name, model in models.items():
    s = cross_val_score(make_pipeline(prep, model), X_train, y_train, cv=5, scoring=SCORE)
    print(f"{name:10s} {s.mean():.3f} ± {s.std():.3f}")
```

## 4. Tune

### Tune the best one
verb: train
search: RandomizedSearchCV, hyperparameters
```
search = RandomizedSearchCV(
    make_pipeline(prep, {{RandomForestClassifier(random_state=0)}}),
    {"randomforestclassifier__n_estimators": [200, 500],
     "randomforestclassifier__max_depth": [None, 5, 10, 20],
     "randomforestclassifier__min_samples_leaf": [1, 3, 10]},
    n_iter={{15}}, cv=5, scoring=SCORE, n_jobs=-1, random_state=0)
search.fit(X_train, y_train)
print(search.best_params_, search.best_score_)
best = search.best_estimator_
```

## 5. Evaluate

### Measure it once on the test set
verb: evaluate
search: classification_report, confusion matrix
```
y_pred = best.predict(X_test)
print(classification_report(y_test, y_pred))
ConfusionMatrixDisplay.from_predictions(y_test, y_pred)
```

### See which columns matter
verb: inspect
search: permutation_importance, feature importance
```
imp = permutation_importance(best, X_test, y_test, scoring=SCORE, n_repeats=10, random_state=0)
print(pd.Series(imp.importances_mean, X.columns).sort_values(ascending=False).head(10))
```

## 6. Use

### Save the model and predict new rows
verb: save
search: joblib, predict, new data
```
joblib.dump(best, {{"model.joblib"}})
best = joblib.load({{"model.joblib"}})
best.predict({{X_test.head()}})        # same columns as in training
```
