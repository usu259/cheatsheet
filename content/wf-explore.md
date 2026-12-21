# Explore a dataset

## 1. Load

### Read the table and look at it
verb: load
search: eda, exploratory data analysis, new dataset, first look
```
import matplotlib.pyplot as plt
import pandas as pd
import seaborn as sns

TARGET = {{"price"}}
df = pd.read_csv({{"data.csv"}})
print(df.shape)
df.info()
df.head()
```

## 2. Check

### Count gaps and duplicates
verb: check
search: missing values, duplicated, quality
```
print(df.isna().mean().sort_values(ascending=False).head(10))    # share of gaps
print("duplicated rows:", df.duplicated().sum())
print(df.nunique().sort_values())      # 1 = useless column, all different = an id
```

### Look for impossible values
verb: check
search: describe, minimum, maximum, unit errors, outlier
```
print(df.describe().T[["min", "50%", "max"]])
for col in df.select_dtypes(exclude="number"):
    print(df[col].value_counts().head(5), "\n")
```
Negative ages, a maximum of 9999, the same city written in two ways: they show up here.

## 3. Clean

### Fix what you found
verb: clean
search: drop_duplicates, dropna, to_datetime
```
df = df.drop_duplicates()
df = df.drop(columns=[{{"id"}}])
df = df.dropna(subset=[TARGET])
```
Leave the other gaps: the model pipeline fills them after the split.

## 4. Look at one variable

### Draw the distribution of every number
verb: plot
search: hist, histogram, skewed
```
df.hist(bins=30, figsize=(12, 8))
plt.tight_layout()
plt.show()
```
A long tail on the right: try the logarithm (`np.log1p`).

## 5. Look at relations

### See what goes together with the target
verb: plot
search: correlation, heatmap, spearman
```
corr = df.corr(numeric_only=True, method="spearman")
print(corr[TARGET].sort_values())
sns.heatmap(corr, cmap="coolwarm", center=0)
plt.show()
```

### Draw the target against a number and a category
verb: plot
search: scatter, boxplot, relation
```
fig, (a, b) = plt.subplots(1, 2, figsize=(11, 4))
sns.scatterplot(df, x={{"area"}}, y=TARGET, alpha=0.4, ax=a)
sns.boxplot(df, x={{"city"}}, y=TARGET, ax=b)
plt.show()
```

## 6. Save

### Save the clean table
verb: save
search: parquet, csv
```
df.to_csv({{"clean.csv"}}, index=False)
```
Then go on with the Tabular ML workflow.
