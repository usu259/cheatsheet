# Matplotlib

## Quick plots with plt

### Plot quickly without creating axes
verb: plot
search: pyplot, plt.figure, plt.plot, plt.show, xlabel
```
import matplotlib.pyplot as plt
plt.figure(figsize=({{8}}, {{5}}))
plt.plot({{x}}, {{y}}, "-o", label={{"data"}})
plt.xlabel({{"x"}})
plt.ylabel({{"y"}})
plt.title({{"Title"}})
plt.xlim({{0}}, {{10}})
plt.grid(True)
plt.legend()
plt.tight_layout()
plt.show()
```
Format strings: colour `r g b k`, line `- -- : -.`, marker `o . x ^ s`.

### Put panels side by side with plt.subplot
verb: plot
search: subplot, suptitle, panels
```
plt.subplot(1, 2, 1)          # rows, columns, position
plt.plot({{x}}, {{y1}})
plt.subplot(1, 2, 2)
plt.hist({{y2}}, bins={{30}})
plt.suptitle({{"Both"}})
plt.show()
```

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
arg: figsize = width and height in inches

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
arg: lw = line width, in points
arg: ms = marker size, in points
arg: label = the name in the legend; it shows only after `ax.legend()`
`"-"` line, `"--"` dashed, `"o"` points only, `"-o"` both.

### Draw points coloured by a value
verb: plot
search: scatter, colorbar, cmap
```
sc = ax.scatter({{x}}, {{y}}, c={{z}}, s=10, cmap="viridis", alpha=0.7)
fig.colorbar(sc, ax=ax, label={{"z"}})
```
arg: c = one number per point, turned into a colour
arg: s = the area of each point, so 4 times larger looks twice as wide
arg: cmap = the colour scale; `"viridis"` is safe for colour blindness
arg: alpha = from 0 (invisible) to 1 (solid); lower it when points overlap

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
arg: bins = how many bars, or the list of their edges
arg: density = `True` makes the total area 1, to compare groups of different size
arg: alpha = from 0 (invisible) to 1 (solid); lower it to see overlapping bars

### Show an image or a matrix
verb: plot
search: imshow, heatmap, raster
```
im = ax.imshow({{img}}, cmap="gray", vmin={{0}}, vmax={{1}})
fig.colorbar(im, ax=ax, fraction=0.046)
ax.axis("off")
```
arg: cmap = the colour scale; ignored if the image is already in colour
arg: vmin, vmax = the values shown with the first and the last colour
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

### Draw points or bars with error bars
verb: plot
search: errorbar, uncertainty, standard deviation
```
{{ax}}.errorbar({{x}}, {{mean}}, yerr={{std}}, fmt="o", capsize=4)
```

## Special plots

### Draw a classifier's decision regions
verb: plot
search: decision boundary, contourf, meshgrid
```
xx, yy = np.meshgrid(np.linspace({{X}}[:, 0].min() - 1, {{X}}[:, 0].max() + 1, 300),
                     np.linspace({{X}}[:, 1].min() - 1, {{X}}[:, 1].max() + 1, 300))
Z = {{model}}.predict(np.c_[xx.ravel(), yy.ravel()]).reshape(xx.shape)
plt.contourf(xx, yy, Z, alpha=0.3)
plt.scatter({{X}}[:, 0], {{X}}[:, 1], c={{y}}, edgecolors="k")
```
Class labels must be numbers.

### Label contour lines
verb: plot
search: contour, clabel, level curves, optimisation
```
cs = {{ax}}.contour({{xx}}, {{yy}}, {{zz}}, levels={{20}})
{{ax}}.clabel(cs, inline=True, fontsize=8)
```

### Draw a 3-D surface or trajectory
verb: plot
search: 3d, projection, plot_surface, scatter3d
```
ax = plt.figure().add_subplot(projection="3d")
ax.plot_surface({{xx}}, {{yy}}, {{zz}}, cmap="viridis")
ax.plot({{xs}}, {{ys}}, {{zs}}, "r.-")
ax.set_zlabel({{"z"}})
ax.view_init(elev=30, azim=45)
```

### Draw arrows for a vector field
verb: plot
search: quiver, streamplot, phase portrait, gradient field
```
x, y = np.meshgrid(np.linspace({{-2}}, {{2}}, 20), np.linspace({{-2}}, {{2}}, 20))
u, v = {{y}}, {{-x}}              # dx/dt, dy/dt
plt.quiver(x, y, u, v)
plt.streamplot(x, y, u, v)
```

### Draw circles, rectangles and arrows
verb: plot
search: patches, Circle, Rectangle, add_patch, arrow, annotate
```
from matplotlib.patches import Circle, Rectangle
{{ax}}.add_patch(Circle(({{0}}, {{0}}), radius={{1}}, fill=False))
{{ax}}.add_patch(Rectangle(({{0}}, {{0}}), {{2}}, {{1}}, alpha=0.3))
{{ax}}.arrow(0, 0, 1, 1, head_width=0.1)
{{ax}}.set_aspect("equal")
```

### Draw a pie chart
verb: plot
search: pie, share, proportion
```
{{ax}}.pie({{counts}}, labels={{names}}, autopct="%.1f%%")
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
arg: figsize = width and height of the whole figure, in inches
arg: sharex, sharey = `True` gives all panels the same axis limits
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

### Show a grid of images
verb: plot
search: imshow, subplots, gallery, cmap gray
```
fig, axes = plt.subplots({{2}}, {{5}}, figsize=(10, 4))
for ax, img, title in zip(axes.flat, {{images}}, {{titles}}):
    ax.imshow(img, cmap="gray")
    ax.set_title(title)
    ax.axis("off")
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
arg: loc = the corner to use, such as `"upper right"`; `"best"` lets Matplotlib choose
arg: bbox_to_anchor = a point to attach the legend to; `(1, 1)` is the top right of the panel
arg: ncols = how many columns the names are split into
arg: frameon = `False` removes the box around it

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

### Add a colour bar and use your own colours
verb: configure
search: colorbar, ListedColormap, BoundaryNorm, discrete
```
from matplotlib.colors import ListedColormap, BoundaryNorm
cmap = ListedColormap([{{"white"}}, {{"green"}}, {{"red"}}])
norm = BoundaryNorm([-0.5, 0.5, 1.5, 2.5], cmap.N)
im = plt.imshow({{grid}}, cmap=cmap, norm=norm)
plt.colorbar(im, ticks=[0, 1, 2])
```

## Animate

### Animate a line over time
verb: plot
search: FuncAnimation, animation, gif, video
```
from matplotlib.animation import FuncAnimation
fig, ax = plt.subplots()
line, = ax.plot({{x}}, {{frames}}[0])
def update(i):
    line.set_data({{x}}, {{frames}}[i])
    ax.set_title(f"step {i}")
    return line,
anim = FuncAnimation(fig, update, frames=len({{frames}}), interval=50)
anim.save({{"out.gif"}}, writer="pillow")
```
In a notebook: `from IPython.display import HTML; HTML(anim.to_jshtml())`.

### Update a plot while a loop runs
verb: plot
search: live, pause, clear_output
```
for i in range({{n}}):
    plt.clf()
    plt.plot({{history}}[:i + 1])
    plt.pause(0.05)
```
In a notebook: `from IPython import display; display.clear_output(wait=True)` then `plt.show()`.

## Save

### Save the figure to a file
verb: save
search: savefig, dpi, png, pdf
```
fig.savefig({{"fig.png"}}, dpi=300, bbox_inches="tight")
fig.savefig({{"fig.pdf"}})          # vector
```
arg: dpi = pixels per inch; 300 is the usual value for print
arg: bbox_inches = `"tight"` cuts the empty margins
`bbox_inches="tight"` crops the empty margins; `transparent=True` removes the background.
