# seaborn

## Set up

### Set the style for every figure
verb: configure
search: set_theme, style, context
```
import seaborn as sns
sns.set_theme(style="whitegrid", context={{"paper"}}, font_scale={{1.1}})
```
`context`: paper, notebook, talk, poster (smallest to largest).

### Draw on an existing Matplotlib panel
verb: plot
search: ax, subplots, combine
```
fig, ax = plt.subplots(figsize=({{6}}, {{4}}))
sns.histplot(data={{df}}, x={{"col"}}, ax=ax)
ax.set(title={{"Title"}})
```
Functions with `ax=` draw on a panel; `relplot`, `displot`, `catplot` create their own figure.

### Load an example dataset
verb: load
search: load_dataset, penguins, iris, tips, titanic
```
import seaborn as sns
df = sns.load_dataset({{"penguins"}})      # downloads once
sns.get_dataset_names()
```

## Distributions

### Draw a histogram or a density per group
verb: plot
search: histplot, kdeplot, hue
```
sns.histplot(data={{df}}, x={{"col"}}, hue={{"group"}}, bins={{30}}, kde=True)
sns.kdeplot(data={{df}}, x={{"col"}}, hue={{"group"}}, fill=True)
```
arg: hue = the column that gives each group its own colour
arg: bins = how many bars
arg: kde = `True` adds a smooth curve over the bars
arg: fill = `True` colours the area under the curve

### Draw the cumulative distribution
verb: plot
search: ecdfplot, cumulative
```
sns.ecdfplot(data={{df}}, x={{"col"}}, hue={{"group"}})
```

## Relationships

### Draw points with colour and size from columns
verb: plot
search: scatterplot, hue, size
```
sns.scatterplot(data={{df}}, x={{"x"}}, y={{"y"}}, hue={{"group"}},
                size={{"weight"}}, alpha=0.7)
```
arg: hue = the column that sets the colour
arg: size = the column that sets how large each point is
arg: alpha = from 0 (invisible) to 1 (solid); lower it when points overlap

### Draw a line with its variability band
verb: plot
search: lineplot, errorbar, average, training curves
```
sns.lineplot(data={{df}}, x={{"epoch"}}, y={{"loss"}}, hue={{"model"}}, errorbar="sd")
```
arg: hue = the column that makes one line per value
arg: errorbar = the band: `"sd"` is the standard deviation; the default is a 95% confidence interval
If there are several rows for the same x, it draws the mean and the band. `errorbar=None` removes it.

### Add a regression line
verb: plot
search: regplot, lmplot, trend
```
sns.regplot(data={{df}}, x={{"x"}}, y={{"y"}}, scatter_kws={"s": 8})
```

### See every pair of variables
verb: inspect
search: pairplot, explore
```
sns.pairplot({{df}}, hue={{"group"}}, corner=True)
```

### Show two variables with their distributions
verb: plot
search: jointplot, marginal
```
sns.jointplot(data={{df}}, x={{"x"}}, y={{"y"}}, hue={{"group"}})
```

### Draw several columns as lines
verb: plot
search: lineplot, melt, wide, loss curves
```
long = {{df}}.melt(id_vars={{"epoch"}}, var_name="series", value_name="value")
sns.lineplot(data=long, x={{"epoch"}}, y="value", hue="series")
```

## Categories

### Compare distributions across groups
verb: plot
search: boxplot, violinplot
```
sns.boxplot(data={{df}}, x={{"group"}}, y={{"value"}}, hue={{"kind"}})
sns.violinplot(data={{df}}, x={{"group"}}, y={{"value"}}, inner="quartile")
```
arg: hue = a second column that splits each group by colour
arg: inner = what to draw inside the violin: `"quartile"`, `"box"`, `"point"` or `None`

### Draw the mean per group with its error
verb: plot
search: barplot, pointplot, errorbar
```
sns.barplot(data={{df}}, x={{"group"}}, y={{"value"}}, errorbar="sd")
```

### Show the individual points of each group
verb: plot
search: stripplot, swarmplot, jitter
```
sns.stripplot(data={{df}}, x={{"group"}}, y={{"value"}}, alpha=0.5, jitter=True)
```

### Count the rows per category
verb: count
search: countplot, frequencies
```
sns.countplot(data={{df}}, x={{"group"}},
              order={{df}}[{{"group"}}].value_counts().index)
```

## Matrices

### Draw a correlation matrix
verb: plot
search: heatmap, corr, annot
```
sns.heatmap({{df}}.corr(numeric_only=True), annot=True, fmt=".2f",
            cmap="RdBu_r", center=0, square=True)
```
arg: annot = `True` writes the number in each cell
arg: fmt = how to write it: `".2f"` is 2 decimals
arg: center = the value that gets the middle colour; `0` for correlations
arg: square = `True` makes the cells square

### Draw a confusion matrix
verb: evaluate
search: heatmap, confusion matrix
```
sns.heatmap({{cm}}, annot=True, fmt="d", cmap="Blues",
            xticklabels={{classes}}, yticklabels={{classes}})
```

### Draw a heatmap of a table of two factors
verb: plot
search: heatmap, pivot, grid search
```
table = {{df}}.pivot_table(index={{"a"}}, columns={{"b"}}, values={{"score"}})
sns.heatmap(table, annot=True, fmt=".2f", cmap="viridis")
```

## Grids

### Draw one panel per group
verb: plot
search: relplot, facet, col, col_wrap
```
g = sns.relplot(data={{df}}, x={{"x"}}, y={{"y"}}, col={{"group"}},
                col_wrap={{3}}, kind="line", height={{3}})
g.set_titles("{col_name}")
g.set_axis_labels({{"x"}}, {{"y"}})
```

### Grids for distributions and categories
verb: plot
search: displot, catplot, facet
```
sns.displot(data={{df}}, x={{"col"}}, col={{"group"}}, kind="hist")
sns.catplot(data={{df}}, x={{"a"}}, y={{"b"}}, col={{"c"}}, kind="box")
```

## Finish

### Move the legend outside the plot
verb: configure
search: move_legend, legend
```
sns.move_legend(ax, "upper left", bbox_to_anchor=(1, 1), frameon=False)
```

### Choose the colour palette
verb: configure
search: palette, color_palette, colorblind
```
sns.set_palette({{"colorblind"}})
sns.scatterplot(data={{df}}, x={{"x"}}, y={{"y"}}, hue={{"z"}}, palette={{"viridis"}})
```

### Remove the borders and save
verb: save
search: despine, savefig
```
sns.despine()
plt.savefig({{"fig.png"}}, dpi=300, bbox_inches="tight")
g.savefig({{"grid.png"}}, dpi=300)       # for relplot, displot, catplot
```
