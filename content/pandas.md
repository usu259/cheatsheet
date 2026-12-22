# pandas

## Load

### Read a CSV
verb: load
search: read_csv, import, open
```
import pandas as pd
{{df}} = pd.read_csv({{"data.csv"}}, sep=",", parse_dates=[{{"date"}}])
```
arg: sep = the character between two values: `","`, `";"` or `"\t"` for tabs
arg: parse_dates = the columns to turn into real dates; otherwise they stay text
arg: decimal = the decimal mark in the file, `"."` unless you change it
For European files: `sep=";"` and `decimal=","`.

### Read only part of a large file
verb: load
search: usecols, nrows, chunksize, memory
```
pd.read_csv({{"data.csv"}}, usecols=[{{"a"}}, {{"b"}}], nrows={{1000}})

for chunk in pd.read_csv({{"data.csv"}}, chunksize={{100_000}}):
    ...
```
arg: usecols = the only columns to read; the others never reach memory
arg: nrows = stop after this many rows
arg: chunksize = read this many rows at a time, to loop over the file in pieces

### Read many files into a single table
verb: load
search: glob, concat, folder
```
from pathlib import Path
files = sorted(Path({{"data"}}).glob({{"*.csv"}}))
{{df}} = pd.concat(
    [pd.read_csv(f).assign(file=f.stem) for f in files],
    ignore_index=True,
)
```

### Read Excel, Parquet or JSON
verb: load
search: read_excel, read_parquet, read_json
```
pd.read_excel({{"data.xlsx"}}, sheet_name={{0}})
pd.read_parquet({{"data.parquet"}})
pd.read_json({{"data.json"}})
```

### Build a table by hand
verb: create
search: DataFrame, dictionary
```
{{df}} = pd.DataFrame({
    {{"name"}}: ["a", "b", "c"],
    {{"value"}}: [1.0, 2.5, 3.2],
})
```

## Inspect

### See shape, types and missing values
verb: inspect
search: shape, info, dtypes, nan
```
{{df}}.shape
{{df}}.info()
{{df}}.isna().sum()
```

### Look at the first rows or a sample
verb: inspect
search: head, tail, sample
```
{{df}}.head({{10}})
{{df}}.tail()
{{df}}.sample({{5}}, random_state=0)
```

### Summarise the columns
verb: inspect
search: describe, statistics
```
{{df}}.describe()                  # numeric columns
{{df}}.describe(include="all")     # text and dates too
```

### Count the values in a column
verb: count
search: value_counts, frequencies, unique, nunique
```
{{df}}[{{"col"}}].value_counts(dropna=False)
{{df}}[{{"col"}}].value_counts(normalize=True)   # fractions
{{df}}[{{"col"}}].nunique()
```
arg: dropna = `False` counts the missing values too; by default they are left out
arg: normalize = `True` gives fractions that add up to 1 instead of counts

### See the correlations between columns
verb: compute
search: corr
```
{{df}}.corr(numeric_only=True)
```

### Count combinations of two columns
verb: count
search: crosstab, contingency table
```
pd.crosstab({{df}}[{{"a"}}], {{df}}[{{"b"}}])
pd.crosstab({{df}}[{{"a"}}], {{df}}[{{"b"}}], normalize="index")   # row shares
```

### Show more rows and columns when printing
verb: configure
search: set_option, display, to_string
```
pd.set_option("display.max_columns", None)
pd.set_option("display.max_rows", {{100}})
print({{df}}.to_string())          # the whole table, once
```

## Select

### Take one or more columns
verb: select
```
{{df}}[{{"col"}}]              # one column (Series)
{{df}}[[{{"a"}}, {{"b"}}]]         # several columns (DataFrame)
{{df}}.select_dtypes("number")
```

### Take rows and columns by name
verb: select
search: loc, label, index
```
{{df}}.loc[{{row}}, {{"col"}}]
{{df}}.loc[{{df}}[{{"a"}}] > {{0}}, [{{"a"}}, {{"b"}}]]
```
With `loc` both ends of a slice are included.

### Take rows and columns by position
verb: select
search: iloc
```
{{df}}.iloc[{{0}}]          # first row
{{df}}.iloc[:{{5}}, :{{2}}]     # first 5 rows, first 2 columns
```

### Drop or rename columns
verb: transform
search: drop, rename
```
{{df}}.drop(columns=[{{"a"}}, {{"b"}}])
{{df}}.rename(columns={{{"old"}}: {{"new"}}})
{{df}}.columns = {{df}}.columns.str.lower().str.strip()
```
arg: columns = in `drop`, the list of names to remove; in `rename`, a dictionary `{old: new}`

### Use a column as the index, and go back
verb: transform
search: set_index, reset_index
```
{{df}}.set_index({{"id"}})
{{df}}.reset_index(drop=True)
```

### Take the columns of a given type
verb: select
search: select_dtypes, numeric, categorical
```
num = {{df}}.select_dtypes(include="number").columns
cat = {{df}}.select_dtypes(exclude="number").columns
```

## Filter

### Keep the rows that meet a condition
verb: filter
search: where, mask, boolean, query
```
{{df}}[{{df}}[{{"col"}}] > {{0}}]
{{df}}.query({{"col > 0"}})
```

### Combine several conditions
verb: filter
search: and, or, not
```
{{df}}[({{df}}[{{"a"}}] > {{0}}) & ({{df}}[{{"b"}}] == {{"x"}})]
{{df}}[~{{df}}[{{"a"}}].isna()]     # negation
```
Use `&`, `|`, `~` with parentheses, not `and` / `or`.

### Keep the rows with values in a list or a range
verb: filter
search: isin, between
```
{{df}}[{{df}}[{{"col"}}].isin([{{"x"}}, {{"y"}}])]
{{df}}[{{df}}[{{"col"}}].between({{0}}, {{10}})]
```

### Keep the rows whose text contains something
verb: filter
search: str.contains, startswith
```
{{df}}[{{df}}[{{"col"}}].str.contains({{"text"}}, case=False, na=False)]
```

### Take the rows with the highest or lowest values
verb: sort
search: nlargest, nsmallest, top
```
{{df}}.nlargest({{5}}, {{"col"}})
{{df}}.nsmallest({{5}}, {{"col"}})
```

### Filter with a text expression
verb: filter
search: query
```
{{df}}.query({{"age > 30 and city == 'Zurich'"}})
limit = {{10}}
{{df}}.query("{{col}} > @limit")      # @ reads a Python variable
```

## Clean

### Drop or fill missing values
verb: clean
search: dropna, fillna, nan
```
{{df}}.dropna(subset=[{{"col"}}])
{{df}}[{{"col"}}] = {{df}}[{{"col"}}].fillna({{0}})
{{df}}[{{"col"}}] = {{df}}[{{"col"}}].ffill()     # last valid value
```

### Drop duplicate rows
verb: clean
search: drop_duplicates, duplicated
```
{{df}}.duplicated(subset=[{{"id"}}]).sum()      # how many there are
{{df}}.drop_duplicates(subset=[{{"id"}}], keep="first")
```
arg: subset = the columns to compare; without it the whole row must be equal
arg: keep = which copy stays: `"first"`, `"last"`, or `False` to drop them all

### Change the type of a column
verb: transform
search: astype, to_numeric, category
```
{{df}}[{{"col"}}] = {{df}}[{{"col"}}].astype({{"int64"}})
{{df}}[{{"col"}}] = pd.to_numeric({{df}}[{{"col"}}], errors="coerce")
{{df}}[{{"col"}}] = {{df}}[{{"col"}}].astype("category")
```
`errors="coerce"` turns whatever is not a number into NaN.

### Replace values
verb: clean
search: replace, clip, missing code, -999
```
{{df}}[{{"col"}}] = {{df}}[{{"col"}}].replace({{-999}}, np.nan)
{{df}}[{{"col"}}] = {{df}}[{{"col"}}].replace({{{"Zurigo": "Zurich"}}})
{{df}}[{{"col"}}] = {{df}}[{{"col"}}].clip(lower={{0}}, upper={{100}})
```

### Change part of a table without warnings
verb: clean
search: SettingWithCopyWarning, copy, assign
```
{{df}}.loc[{{df}}[{{"a"}}] < {{0}}, {{"a"}}] = {{0}}
sub = {{df}}[{{df}}[{{"a"}}] > {{0}}].copy()
```
Always assign with `.loc[rows, column]`; use `.copy()` if you want an independent table.

### Find missing and impossible values
verb: check
search: isnull, isna, any, inf, validate
```
{{df}}.isnull().sum()                       # per column
{{df}}[{{df}}.isnull().any(axis=1)]         # rows with a gap
{{df}}[{{"col"}}] = {{df}}[{{"col"}}].replace([np.inf, -np.inf], np.nan)
```

### Remove outliers
verb: clean
search: outlier, IQR, quantile, z-score
```
q1, q3 = {{df}}[{{"col"}}].quantile([0.25, 0.75])
iqr = q3 - q1
{{df}} = {{df}}[{{df}}[{{"col"}}].between(q1 - 1.5 * iqr, q3 + 1.5 * iqr)]
```

## Transform

### Create a column from others
verb: transform
search: assign, new column
```
{{df}}[{{"new"}}] = {{df}}[{{"a"}}] / {{df}}[{{"b"}}]
{{df}} = {{df}}.assign({{new}}=lambda d: d[{{"a"}}] * 2)
```

### Create a column from a condition
verb: transform
search: np.where, np.select, if
```
import numpy as np
{{df}}[{{"label"}}] = np.where({{df}}[{{"a"}}] > {{0}}, {{"pos"}}, {{"neg"}})
{{df}}[{{"band"}}] = pd.cut({{df}}[{{"a"}}], bins=[0, 10, 50, 100],
                      labels=["low", "medium", "high"])
```

### Apply a function
verb: transform
search: apply, map, lambda
```
{{df}}[{{"col"}}].map({{func}})                  # element by element
{{df}}.apply(lambda r: r[{{"a"}}] + r[{{"b"}}], axis=1)  # row by row
```
`apply` with `axis=1` is slow: use column operations when you can.

### Sort the rows
verb: sort
search: sort_values, sort_index
```
{{df}}.sort_values({{"col"}}, ascending=False)
{{df}}.sort_values([{{"a"}}, {{"b"}}], ascending=[True, False])
```
arg: ascending = `True` from small to large, `False` the opposite; a list gives one choice per column
arg: na_position = where missing values go: `"last"` (default) or `"first"`

### Compute differences, cumulative sums and rolling means
verb: compute
search: diff, cumsum, rolling, shift, pct_change
```
{{df}}[{{"col"}}].diff()
{{df}}[{{"col"}}].cumsum()
{{df}}[{{"col"}}].rolling({{7}}).mean()
{{df}}[{{"col"}}].shift(1)        # value of the previous row
```

### Map values with a dictionary or cut them into classes
verb: transform
search: map, cut, qcut, bins, categorise
```
{{df}}[{{"code"}}] = {{df}}[{{"name"}}].map({{{"yes": 1, "no": 0}}})
pd.cut({{df}}[{{"age"}}], bins=[0, 18, 65, 120], labels=["child", "adult", "senior"])
pd.qcut({{df}}[{{"x"}}], q=4, labels=False)      # quartiles
```
arg: bins = the edges of the classes; each class includes its right edge, not its left one
arg: labels = one name per class, so one fewer than the edges; `False` gives numbers
arg: q = how many classes with about the same number of rows
`map` gives NaN for values missing from the dictionary; `replace` keeps them.

### Turn categories into 0/1 columns
verb: transform
search: get_dummies, one-hot
```
pd.get_dummies({{df}}, columns=[{{"col"}}], drop_first=False, dtype=int)
```
arg: columns = the columns to convert; the others stay as they are
arg: drop_first = `True` leaves out the first category, which the others already imply
arg: dtype = `int` gives 0 and 1; without it you get `False` and `True`

### Compare each row with the previous one
verb: transform
search: shift, lag, lead, diff
```
{{df}}[{{"prev"}}] = {{df}}[{{"x"}}].shift(1)
{{df}}[{{"step"}}] = {{df}}.groupby({{"id"}})[{{"x"}}].diff()
```

## Text and dates

### Clean and split a text column
verb: clean
search: str, strip, lower, split, extract
```
{{df}}[{{"col"}}].str.strip().str.lower()
{{df}}[{{"col"}}].str.split({{"_"}}, expand=True)     # several columns
{{df}}[{{"col"}}].str.extract(r{{"(\d+)"}})           # with a regular expression
```

### Turn a column into dates
verb: transform
search: to_datetime, format
```
{{df}}[{{"date"}}] = pd.to_datetime({{df}}[{{"date"}}], format={{"%d.%m.%Y"}})
```

### Extract year, month or day
verb: transform
search: dt, year, month, weekday
```
{{df}}[{{"date"}}].dt.year
{{df}}[{{"date"}}].dt.month
{{df}}[{{"date"}}].dt.day_name()
```

### Aggregate by period
verb: aggregate
search: resample, time series, monthly, daily
```
{{df}}.set_index({{"date"}})[{{"col"}}].resample({{"ME"}}).mean()
```
`"D"` day, `"W"` week, `"ME"` month end, `"YE"` year end, `"h"` hour.

### Filter by date range
verb: filter
search: period, between two dates
```
{{df}}[{{df}}[{{"date"}}].between({{"2025-01-01"}}, {{"2025-06-30"}})]
```

## Aggregate

### Compute a statistic per group
verb: aggregate
search: groupby, mean per group
```
{{df}}.groupby({{"group"}})[{{"col"}}].mean()
{{df}}.groupby([{{"a"}}, {{"b"}}], as_index=False)[{{"col"}}].sum()
```

### Several statistics per group, with names
verb: aggregate
search: agg, named aggregation
```
{{df}}.groupby({{"group"}}).agg(
    mean=({{"col"}}, "mean"),
    maximum=({{"col"}}, "max"),
    n=({{"col"}}, "size"),
)
```

### Add to each row the statistic of its group
verb: aggregate
search: transform, normalize per group
```
{{df}}[{{"group_mean"}}] = {{df}}.groupby({{"group"}})[{{"col"}}].transform("mean")
```

### Count the rows per group
verb: count
search: size, crosstab
```
{{df}}.groupby({{"group"}}).size()
pd.crosstab({{df}}[{{"a"}}], {{df}}[{{"b"}}])
```

### Build a pivot table
verb: aggregate
search: pivot_table, rows and columns
```
{{df}}.pivot_table(index={{"row"}}, columns={{"column"}},
               values={{"value"}}, aggfunc="mean")
```
arg: index = the column whose values become the rows
arg: columns = the column whose values become the columns
arg: values = the numbers that fill the cells
arg: aggfunc = how to combine several numbers in one cell: `"mean"`, `"sum"`, `"count"`

### Loop over the groups
verb: loop
search: groupby, iterate, itertuples, iterrows
```
for name, group in {{df}}.groupby({{"col"}}):
    ...
for row in {{df}}.itertuples(index=False):
    row.{{col}}
```

## Combine and reshape

### Join two tables on a key
verb: combine
search: merge, join, left join
```
{{a}}.merge({{b}}, on={{"id"}}, how="left")
{{a}}.merge({{b}}, left_on={{"id_a"}}, right_on={{"id_b"}})
```
arg: on = the column that both tables share
arg: how = which rows to keep: `"inner"` only the matches (default), `"left"` all those of `a`
arg: left_on, right_on = the two columns to match when their names differ
`how`: left, right, inner, outer. Add `validate="one_to_one"` to catch duplicates.

### Stack tables with the same columns
verb: combine
search: concat, append
```
pd.concat([{{a}}, {{b}}], ignore_index=True)
pd.concat([{{a}}, {{b}}], axis=1)      # side by side
```
arg: ignore_index = `True` numbers the rows again from 0; otherwise the old numbers repeat
arg: axis = `0` puts the tables one below the other, `1` side by side

### Go from columns to rows (long format)
verb: transform
search: melt, wide to long, tidy
```
{{df}}.melt(id_vars=[{{"id"}}], var_name={{"variable"}}, value_name={{"value"}})
```
arg: id_vars = the columns to leave as they are, repeated on every row
arg: var_name = the name of the new column that holds the old column names
arg: value_name = the name of the new column that holds the values

### Go from rows to columns (wide format)
verb: transform
search: pivot, unstack, long to wide
```
{{df}}.pivot(index={{"id"}}, columns={{"variable"}}, values={{"value"}})
```
arg: index = the column that identifies each new row
arg: columns = the column whose values become the new column names
arg: values = the column that fills the cells; two values for one cell give an error

## Export

### Save to CSV, Parquet or Excel
verb: save
search: to_csv, to_parquet, to_excel, write
```
{{df}}.to_csv({{"out.csv"}}, index=False)
{{df}}.to_parquet({{"out.parquet"}})
{{df}}.to_excel({{"out.xlsx"}}, index=False)
```
arg: index = `False` leaves out the row numbers
Without `index=False` the index is written too.

### Convert to NumPy, a dictionary or a list
verb: transform
search: to_numpy, to_dict, tolist, values
```
{{df}}[[{{"a"}}, {{"b"}}]].to_numpy()
{{df}}.to_dict("records")       # list of dictionaries
{{df}}[{{"col"}}].tolist()
```

### Plot a column quickly
verb: plot
search: plot, hist, quick plot
```
{{df}}[{{"col"}}].hist(bins={{30}})
{{df}}.plot(x={{"x"}}, y={{"y"}}, kind="scatter")
```

### Print a table for a report
verb: save
search: to_latex, to_markdown, round, style
```
{{df}}.round(2).to_markdown(index=False)     # needs tabulate
{{df}}.to_latex(index=False, float_format="%.2f")
```
