# GeoPandas

## Load

### Read a vector file
verb: load
search: read_file, shapefile, geopackage, geojson
```
import geopandas as gpd
{{gdf}} = gpd.read_file({{"data.gpkg"}}, layer={{"roads"}})
{{gdf}} = gpd.read_file({{"data.shp"}})
```

### Read only what falls inside a rectangle
verb: load
search: bbox, mask, large file
```
gpd.read_file({{"data.gpkg"}}, bbox=({{xmin}}, {{ymin}}, {{xmax}}, {{ymax}}))
```

### Create points from coordinate columns
verb: create
search: points_from_xy, GeoDataFrame, lon, lat
```
{{gdf}} = gpd.GeoDataFrame(
    {{df}}, geometry=gpd.points_from_xy({{df}}[{{"lon"}}], {{df}}[{{"lat"}}]),
    crs={{"EPSG:4326"}})
```

### Create geometries by hand
verb: create
search: shapely, Point, Polygon, box
```
from shapely.geometry import Point, Polygon, box
Point({{x}}, {{y}})
box({{xmin}}, {{ymin}}, {{xmax}}, {{ymax}})
Polygon([(0, 0), (1, 0), (1, 1)])
```

## Inspect

### See the reference system, extent and geometry types
verb: inspect
search: crs, total_bounds, geom_type
```
{{gdf}}.crs
{{gdf}}.total_bounds                    # xmin, ymin, xmax, ymax
{{gdf}}.geom_type.value_counts()
```

### Find and repair invalid geometries
verb: clean
search: is_valid, make_valid, buffer(0)
```
(~{{gdf}}.is_valid).sum()
{{gdf}}.geometry = {{gdf}}.make_valid()
{{gdf}} = {{gdf}}[~{{gdf}}.is_empty]
```

## Reference system

### Reproject to another coordinate reference system
verb: transform
search: to_crs, EPSG, reprojection
```
{{gdf}}.to_crs({{"EPSG:2056"}})
{{gdf}}.to_crs({{other}}.crs)
```

### Declare the reference system when it is missing
verb: configure
search: set_crs
```
{{gdf}} = {{gdf}}.set_crs({{"EPSG:4326"}})
```
`set_crs` declares it without moving the coordinates; `to_crs` transforms them.

## Measure

### Compute area, length and centroids
verb: compute
search: area, length, centroid
```
{{gdf}}.area
{{gdf}}.length
{{gdf}}.centroid
```
They are in the units of the reference system: for metres you need a projected system, not lat/lon.

### Buffer, simplify, measure distances
verb: transform
search: buffer, simplify, distance
```
{{gdf}}.buffer({{100}})
{{gdf}}.simplify({{10}})
{{gdf}}.distance({{point}})
```

## Filter in space

### Keep what intersects or lies inside a geometry
verb: filter
search: intersects, within, contains
```
{{gdf}}[{{gdf}}.intersects({{polygon}})]
{{gdf}}[{{gdf}}.within({{polygon}})]
```

### Keep what falls inside a rectangle
verb: filter
search: cx, bbox
```
{{gdf}}.cx[{{xmin}}:{{xmax}}, {{ymin}}:{{ymax}}]
```

### Clip with another layer
verb: filter
search: clip, mask
```
gpd.clip({{gdf}}, {{mask}})
```

## Combine

### Join two layers by location
verb: combine
search: sjoin, spatial join, predicate
```
gpd.sjoin({{points}}, {{polygons}}, how="left", predicate="within")
gpd.sjoin_nearest({{a}}, {{b}}, distance_col="dist")
```
Both layers must have the same reference system.

### Compute the intersection or difference between layers
verb: combine
search: overlay, intersection, difference, union
```
gpd.overlay({{a}}, {{b}}, how="intersection")
```
`how`: intersection, union, difference, symmetric_difference.

### Merge geometries by group
verb: aggregate
search: dissolve, merge polygons
```
{{gdf}}.dissolve(by={{"region"}}, aggfunc="sum")
```

### Add columns from a plain table
verb: combine
search: merge, join, attributes
```
{{gdf}}.merge({{df}}, on={{"id"}}, how="left")
```
Start from the GeoDataFrame, so the result stays geographic.

## Plot

### Draw a map coloured by a column
verb: plot
search: plot, column, legend, choropleth
```
ax = {{gdf}}.plot(column={{"value"}}, cmap="viridis", legend=True, figsize=(8, 8))
{{borders}}.plot(ax=ax, color="none", edgecolor="k", linewidth=0.5)
ax.set_axis_off()
```

### Open an interactive map
verb: plot
search: explore, folium, leaflet
```
{{gdf}}.explore(column={{"value"}})
```

## Save

### Save to a file
verb: save
search: to_file, gpkg, shapefile, geojson, parquet
```
{{gdf}}.to_file({{"out.gpkg"}}, layer={{"name"}}, driver="GPKG")
{{gdf}}.to_file({{"out.geojson"}}, driver="GeoJSON")
{{gdf}}.to_parquet({{"out.parquet"}})
```
Shapefiles cut column names to 10 characters: prefer GeoPackage.
