# Folium

## Map

### Make an interactive map centred somewhere
verb: create
search: folium.Map, zoom, tiles, basemap, web map
```
import folium

m = folium.Map(location=[{{47.37}}, {{8.54}}], zoom_start={{12}}, tiles="OpenStreetMap")
m                    # shows it in a notebook
```
Folium wants latitude first, in WGS84.

### Fit the view to your data
verb: configure
search: fit_bounds, total_bounds
```
xmin, ymin, xmax, ymax = {{gdf}}.to_crs(4326).total_bounds
m.fit_bounds([[ymin, xmin], [ymax, xmax]])
```

## Add data

### Add markers with a label
verb: plot
search: Marker, popup, tooltip, CircleMarker
```
folium.Marker([{{lat}}, {{lon}}], popup="{{text}}", tooltip="{{name}}").add_to(m)
folium.CircleMarker([{{lat}}, {{lon}}], radius=5, color="{{red}}", fill=True).add_to(m)
```

### Add the shapes of a GeoDataFrame
verb: plot
search: GeoJson, tooltip, style
```
folium.GeoJson(
    {{gdf}}.to_crs(4326),
    style_function=lambda f: {"color": "{{blue}}", "weight": 2, "fillOpacity": 0.2},
    tooltip=folium.GeoJsonTooltip(fields=["{{name}}"]),
).add_to(m)
```

### Colour areas by a value
verb: plot
search: Choropleth, key_on, thematic map
```
folium.Choropleth(
    geo_data={{gdf}}.to_crs(4326),
    data={{df}},
    columns=["{{id}}", "{{value}}"],
    key_on="feature.properties.{{id}}",
    fill_color="YlGnBu",
).add_to(m)
```

### Show many points as clusters or a heat map
verb: plot
search: MarkerCluster, HeatMap, plugins
```
from folium.plugins import HeatMap, MarkerCluster

HeatMap({{points}}).add_to(m)                 # a list of [lat, lon]
cluster = MarkerCluster().add_to(m)
for lat, lon in {{points}}:
    folium.Marker([lat, lon]).add_to(cluster)
```

### Lay a raster image over the map
verb: plot
search: ImageOverlay, raster, png
```
folium.raster_layers.ImageOverlay(
    image={{array}},                           # 2D (grey) or RGB(A)
    bounds=[[{{ymin}}, {{xmin}}], [{{ymax}}, {{xmax}}]],
    opacity=0.6,
    mercator_project=True,                     # for an image in latitude and longitude
).add_to(m)
```

## Layers and save

### Let the viewer switch layers on and off
verb: configure
search: LayerControl, TileLayer, FeatureGroup
```
folium.TileLayer("CartoDB positron").add_to(m)
group = folium.FeatureGroup(name="{{stations}}").add_to(m)
folium.Marker([{{lat}}, {{lon}}]).add_to(group)
folium.LayerControl().add_to(m)
```
Add `LayerControl` last.

### Save the map as a web page
verb: save
search: save, html
```
m.save("{{map.html}}")
```
