# Plotly

## Set up

### Install, import and show
verb: configure
search: pip, express, renderer
```
# pip install plotly
import plotly.express as px
fig = px.scatter(x=[1, 2, 3], y=[2, 1, 3])
fig.show()
```

## Plot

### Draw points with hover information
verb: plot
search: scatter, hover_data, color, size, facet
```
px.scatter({{df}}, x={{"x"}}, y={{"y"}}, color={{"group"}}, size={{"size"}},
           hover_data=[{{"name"}}], facet_col={{None}})
```

### Draw lines and bars
verb: plot
search: line, bar, histogram
```
px.line({{df}}, x={{"time"}}, y={{"value"}}, color={{"series"}})
px.bar({{df}}, x={{"cat"}}, y={{"value"}}, color={{"group"}}, barmode="group")
px.histogram({{df}}, x={{"x"}}, nbins=30, color={{"group"}})
```

### Compare distributions
verb: plot
search: box, violin
```
px.box({{df}}, x={{"group"}}, y={{"value"}}, points="all")
px.violin({{df}}, x={{"group"}}, y={{"value"}}, box=True)
```

### Look at many variables at once
verb: plot
search: scatter_matrix, parallel_coordinates, 3d
```
px.scatter_matrix({{df}}, dimensions=[{{"a"}}, {{"b"}}, {{"c"}}], color={{"group"}})
px.parallel_coordinates({{df}}, color={{"class_id"}})      # numeric colour column
px.scatter_3d({{df}}, x={{"a"}}, y={{"b"}}, z={{"c"}}, color={{"group"}})
```

## Finish

### Set titles and size
verb: configure
search: update_layout, update_traces, axis
```
{{fig}}.update_layout(title={{"Title"}}, xaxis_title="x", yaxis_title="y",
                  width={{800}}, height={{500}}, template="plotly_white")
{{fig}}.update_traces(marker=dict(size=8, opacity=0.7))
```

### Save an interactive page or an image
verb: save
search: write_html, write_image, kaleido
```
{{fig}}.write_html({{"plot.html"}})
{{fig}}.write_image({{"plot.png"}}, scale=2)      # pip install kaleido
```
