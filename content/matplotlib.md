# Matplotlib

## Set up the figure

### Create a figure with one panel
verb: create
search: subplots, figsize, fig, ax
```
import matplotlib.pyplot as plt
fig, ax = plt.subplots(figsize=({{6}}, {{4}}))
ax.plot({{x}}, {{y}})
plt.show()
```

### Make a figure the right width for a document
verb: configure
search: centimetres, thesis, width
```
cm = 1 / 2.54
fig, ax = plt.subplots(figsize=({{16}} * cm, {{10}} * cm))
```
`figsize` is in inches.

### Plot on a server with no display
verb: configure
search: backend, Agg, headless, cluster
```
import matplotlib
matplotlib.use("Agg")      # before importing pyplot
```

### Close figures to free memory
verb: manage
search: close, memory, cycle
```
plt.close({{fig}})
plt.close("all")
```
In a loop that saves many figures, close them one by one.

## Plot

### Draw a line
verb: plot
search: plot, line, marker
```
ax.plot({{x}}, {{y}}, "-o", lw=1.5, ms=3, label={{"series"}})
```
`"-"` line, `"--"` dashed, `"o"` points only, `"-o"` both.

### Draw points coloured by a value
verb: plot
search: scatter, colorbar, cmap
```
sc = ax.scatter({{x}}, {{y}}, c={{z}}, s=10, cmap="viridis", alpha=0.7)
fig.colorbar(sc, ax=ax, label={{"z"}})
```

### Draw bars
verb: plot
search: bar, barh, errors
```
ax.bar({{names}}, {{values}})
ax.barh({{names}}, {{values}})                       # horizontal
ax.bar({{names}}, {{values}}, yerr={{errors}}, capsize=3)
```

### Draw a histogram
verb: plot
search: hist, bins, distribution
```
ax.hist({{a}}, bins={{30}}, density=True, alpha=0.6)
ax.hist([{{a}}, {{b}}], bins={{30}}, label=[{{"a"}}, {{"b"}}])
```

### Show an image or a matrix
verb: plot
search: imshow, heatmap, raster
```
im = ax.imshow({{img}}, cmap="gray", vmin={{0}}, vmax={{1}})
fig.colorbar(im, ax=ax, fraction=0.046)
ax.axis("off")
```
`origin="lower"` puts row 0 at the bottom; `extent=[x0, x1, y0, y1]` gives the axes real coordinates.

### Draw an uncertainty band
verb: plot
search: fill_between, standard deviation, interval
```
ax.plot({{x}}, {{mean}})
ax.fill_between({{x}}, {{mean}} - {{std}}, {{mean}} + {{std}}, alpha=0.3)
```

### Add reference lines and bands
verb: plot
search: axhline, axvline, axvspan, threshold
```
ax.axhline({{0}}, color="k", lw=0.8, ls="--")
ax.axvline({{x0}}, color="C3")
ax.axvspan({{a}}, {{b}}, alpha=0.2)
```

### Compare distributions with box plots or violins
verb: plot
search: boxplot, violinplot
```
ax.boxplot([{{a}}, {{b}}, {{c}}])
ax.set_xticklabels([{{"a"}}, {{"b"}}, {{"c"}}])

ax.violinplot([{{a}}, {{b}}, {{c}}], showmedians=True)
```

### Draw a surface with colours or contour lines
verb: plot
search: pcolormesh, contour, contourf
```
pc = ax.pcolormesh({{xx}}, {{yy}}, {{zz}}, shading="auto")
cs = ax.contour({{xx}}, {{yy}}, {{zz}}, levels={{10}}, colors="k")
ax.clabel(cs)
```

## Several plots together

### Create a grid of panels
verb: create
search: subplots, axes, sharex, sharey
```
fig, axes = plt.subplots({{2}}, {{3}}, figsize=({{12}}, {{6}}),
                         sharex=True, sharey=True, layout="constrained")
for ax, data in zip(axes.flat, {{series}}):
    ax.plot(data)
```
`layout="constrained"` keeps titles and labels from overlapping.

### Create panels of different sizes
verb: create
search: subplot_mosaic, gridspec
```
fig, axd = plt.subplot_mosaic([["a", "a"],
                               ["b", "c"]], figsize=({{8}}, {{6}}))
axd["a"].plot({{x}}, {{y}})
```

### Use two y axes in the same panel
verb: create
search: twinx, second axis
```
ax2 = ax.twinx()
ax2.plot({{x}}, {{y2}}, color="C1")
ax2.set_ylabel({{"second unit"}})
```

### Give the whole figure a title and labels
verb: configure
search: suptitle, supxlabel
```
fig.suptitle({{"Title"}})
fig.supxlabel({{"x"}})
fig.supylabel({{"y"}})
```

### Hide the panels left empty
verb: clean
search: set_visible, axis off
```
for ax in axes.flat[{{n}}:]:
    ax.set_visible(False)
```

## Axes and scales

### Set the title and axis labels
verb: configure
search: title, xlabel, ylabel, set
```
ax.set(title={{"Title"}}, xlabel={{"x [m]"}}, ylabel={{"y [s]"}})
```

### Fix the limits or use a log scale
verb: configure
search: xlim, ylim, log, scale
```
ax.set_xlim({{0}}, {{10}})
ax.set_ylim(bottom={{0}})
ax.set_yscale("log")
```

### Choose and rotate the ticks
verb: configure
search: ticks, xticks, rotation, tick_params
```
ax.set_xticks({{[0, 5, 10]}})
ax.set_xticks({{positions}}, {{labels}}, rotation=45, ha="right")
ax.tick_params(labelsize=8)
```

### Format dates on the x axis
verb: configure
search: mdates, DateFormatter, time series
```
import matplotlib.dates as mdates
ax.xaxis.set_major_locator(mdates.MonthLocator())
ax.xaxis.set_major_formatter(mdates.DateFormatter({{"%b %Y"}}))
fig.autofmt_xdate()
```

### Format the numbers on the axes
verb: configure
search: formatter, percentage, decimals
```
from matplotlib.ticker import PercentFormatter
ax.yaxis.set_major_formatter("{x:.1f}")
ax.yaxis.set_major_formatter(PercentFormatter(1.0))    # 0.25 -> 25%
```

### Add a grid and remove the borders
verb: configure
search: grid, spines, despine
```
ax.grid(True, alpha=0.3)
ax.spines[["top", "right"]].set_visible(False)
```

### Give x and y the same scale
verb: configure
search: aspect, equal, square
```
ax.set_aspect("equal")
```

## Text and legends

### Add and place the legend
verb: configure
search: legend, loc, bbox_to_anchor
```
ax.legend(loc="upper right", frameon=False, ncols={{2}})
ax.legend(bbox_to_anchor=(1.02, 1), loc="upper left")    # outside the panel
```

### Write text or an arrow on the plot
verb: plot
search: text, annotate, arrow
```
ax.text({{x}}, {{y}}, {{"note"}}, ha="center", va="bottom")
ax.annotate({{"peak"}}, xy=({{x0}}, {{y0}}), xytext=({{x1}}, {{y1}}),
            arrowprops=dict(arrowstyle="->"))
```

### Label a panel in a corner
verb: plot
search: transAxes, letter, (a)
```
ax.text(0.02, 0.95, {{"(a)"}}, transform=ax.transAxes, va="top")
```
With `transform=ax.transAxes` coordinates run from 0 to 1 inside the panel.

### Write formulas in labels
verb: configure
search: latex, mathtext, quotes
```
ax.set_xlabel(r{{"$\alpha$ [m s$^{-1}$]"}})
```

## Style and colours

### Set fonts and style for every figure
verb: configure
search: rcParams, style, font size, dpi
```
plt.rcParams.update({"font.size": {{11}}, "axes.titlesize": {{12}},
                     "figure.dpi": {{120}}})
plt.style.use({{"seaborn-v0_8-whitegrid"}})
```

### Choose the colours of the series
verb: configure
search: color, cmap, colormap, cycle
```
ax.plot({{x}}, {{y}}, color="C0")        # C0…C9: default cycle
cmap = plt.get_cmap("viridis")
colors = cmap(np.linspace(0, 1, {{n}}))
```

### Centre a colour scale or make it logarithmic
verb: configure
search: norm, TwoSlopeNorm, LogNorm, diverging
```
from matplotlib.colors import TwoSlopeNorm, LogNorm
ax.imshow({{a}}, cmap="RdBu_r", norm=TwoSlopeNorm(vcenter=0))
ax.imshow({{a}}, norm=LogNorm(vmin={{1e-3}}, vmax={{1}}))
```

## Save

### Save the figure to a file
verb: save
search: savefig, dpi, png, pdf
```
fig.savefig({{"fig.png"}}, dpi=300, bbox_inches="tight")
fig.savefig({{"fig.pdf"}})          # vector
```
`bbox_inches="tight"` crops the empty margins; `transparent=True` removes the background.
