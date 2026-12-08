# ggplot2

## Set up

### Build a plot from data, mappings and layers
verb: plot
search: install, ggplot, aes, grammar
```
library(ggplot2)
ggplot({{df}}, aes(x = {{x}}, y = {{y}}, colour = {{g}})) +
  geom_point() +
  theme_minimal()
```
Inside `aes()` a column drives the look; outside it is a fixed value.

## Geoms

### Draw points and lines
verb: plot
search: geom_point, geom_line, geom_path, size, shape, alpha
```
ggplot({{df}}, aes({{x}}, {{y}})) +
  geom_point(size = 2, alpha = 0.6, shape = 19) +
  geom_line(aes(group = {{id}}))
# geom_path() joins in the order of the data (trajectories)
```

### Draw bars
verb: plot
search: geom_bar, geom_col, position_dodge
```
ggplot({{df}}, aes({{g}})) + geom_bar()                    # counts rows
ggplot({{df}}, aes({{g}}, {{y}}, fill = {{k}})) +
  geom_col(position = position_dodge())                    # given values
```

### Show distributions
verb: plot
search: geom_histogram, geom_density, geom_boxplot, geom_violin, jitter
```
ggplot({{df}}, aes({{x}})) + geom_histogram(bins = 30)
ggplot({{df}}, aes({{x}}, fill = {{g}})) + geom_density(alpha = 0.4)
ggplot({{df}}, aes({{g}}, {{y}})) +
  geom_boxplot(outlier.shape = NA) +
  geom_jitter(width = 0.15)
# geom_violin() instead of geom_boxplot()
```

### Add a fitted line
verb: plot
search: geom_smooth, stat_smooth, lm, loess
```
ggplot({{df}}, aes({{x}}, {{y}}, colour = {{g}})) +
  geom_point() +
  geom_smooth(method = "lm", se = TRUE)
```

### Show means and intervals
verb: plot
search: stat_summary, errorbar, pointrange, ribbon, mean_se
```
ggplot({{df}}, aes({{g}}, {{y}})) +
  stat_summary(fun.data = mean_se, geom = "pointrange")
geom_errorbar(aes(ymin = {{lwr}}, ymax = {{upr}}), width = 0.2)
geom_ribbon(aes(ymin = {{lwr}}, ymax = {{upr}}), alpha = 0.2)
```

### Draw a heatmap
verb: plot
search: geom_tile, correlation, confusion matrix, geom_text
```
ggplot({{df}}, aes({{x}}, {{y}}, fill = {{value}})) +
  geom_tile() +
  geom_text(aes(label = round({{value}}, 2))) +
  scale_fill_gradient(low = "white", high = "steelblue")
```

### Add reference lines and mathematical curves
verb: plot
search: geom_hline, geom_vline, geom_abline, geom_function, annotate
```
last_plot() +
  geom_hline(yintercept = {{0}}, linetype = "dashed") +
  geom_vline(xintercept = {{1}}) +
  geom_abline(slope = 1, intercept = 0) +
  geom_function(fun = {{dnorm}}) +
  annotate("text", x = {{1}}, y = {{1}}, label = {{"note"}})
```

## Arrange

### Draw one panel per group
verb: plot
search: facet_wrap, facet_grid, scales free
```
last_plot() + facet_wrap(~ {{g}}, ncol = 3, scales = "free_y")
last_plot() + facet_grid({{rows}} ~ {{cols}})
```

### Order the categories
verb: sort
search: reorder, factor levels, flip
```
ggplot({{df}}, aes(reorder({{g}}, {{y}}, FUN = median), {{y}})) +
  geom_boxplot() +
  coord_flip()
```

### Put several plots together
verb: combine
search: patchwork, gridExtra, grid.arrange, cowplot, plot_grid
```
library(patchwork)
({{p1}} | {{p2}}) / {{p3}}
gridExtra::grid.arrange(p1, p2, ncol = 2)
cowplot::plot_grid(p1, p2, labels = c("A", "B"))
```

## Style

### Set titles and labels
verb: configure
search: labs, title, caption, legend title
```
last_plot() + labs(title = {{"Title"}}, x = {{"x"}}, y = {{"y"}},
                   colour = {{"Group"}}, caption = {{"Source"}})
```

### Control axes and colours
verb: configure
search: scale_x_log10, limits, scale_color_manual, viridis, dates
```
last_plot() +
  scale_x_log10() +
  scale_y_continuous(limits = c({{0}}, {{10}}), breaks = seq(0, 10, 2)) +
  scale_colour_manual(values = c(a = "#1B9E77", b = "#D95F02"))
# scale_colour_viridis_d(), scale_x_datetime(date_labels = "%H:%M")
# coord_cartesian(ylim = c(0, 5)) zooms without dropping data
```

### Change the theme
verb: configure
search: theme, legend position, rotate labels, element_text
```
last_plot() +
  theme_minimal(base_size = 12) +
  theme(legend.position = "bottom",
        axis.text.x = element_text(angle = 45, hjust = 1),
        panel.grid.minor = element_blank())
```

### Save the plot
verb: save
search: ggsave, dpi, pdf
```
ggsave({{"plot.png"}}, plot = last_plot(), width = 16, height = 10, units = "cm", dpi = 300)
```
