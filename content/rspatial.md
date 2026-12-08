# Spatial and movement data in R

## Load and project

### Install and read vector data
verb: load
search: sf, read_sf, st_read, gpkg, shapefile, layers
```
# install.packages(c("sf", "terra", "tmap"))
library(sf)
areas <- read_sf({{"areas.gpkg"}})
st_layers({{"areas.gpkg"}})
```

### Turn a table with coordinates into points
verb: create
search: st_as_sf, coords, crs, EPSG
```
pts <- st_as_sf({{df}}, coords = c({{"lon"}}, {{"lat"}}), crs = 4326, remove = FALSE)
# 4326 = lon/lat (WGS84), 2056 = Swiss LV95 (metres)
```

### Change or declare the reference system
verb: transform
search: st_transform, st_set_crs, reproject
```
st_crs({{x}})
x <- st_transform(x, 2056)          # converts the coordinates
x <- st_set_crs(x, 4326)            # only labels data that has no CRS
st_coordinates(x)
```

## Measure and select

### Measure distances, areas and lengths
verb: compute
search: st_distance, st_area, st_length, by_element
```
st_distance({{a}}, {{b}})                           # all pairs
st_distance(a, b, by_element = TRUE)
st_area({{polygons}}); st_length({{lines}})
st_bbox(x)
```

### Join and filter by location
verb: combine
search: st_join, st_filter, st_intersects, st_intersection
```
st_join({{points}}, {{polygons}})                   # adds the polygon's columns
st_filter(points, polygons)                         # keep points inside
st_intersection(points, polygons)
lengths(st_intersects(polygons, points))            # points per polygon
```

### Buffer, merge and build lines
verb: transform
search: st_buffer, st_union, st_centroid, st_cast, convex hull
```
st_buffer({{x}}, dist = {{50}})
st_centroid({{polygons}})
x |> group_by({{id}}) |> summarise(do_union = FALSE) |> st_cast("LINESTRING")
x |> summarise() |> st_convex_hull()      # area used
st_drop_geometry(x)                       # back to a plain table
```

### Save vector data
verb: save
search: st_write, write_sf, gpkg
```
write_sf({{x}}, {{"out.gpkg"}}, layer = "points")
st_write(x, "out.gpkg", delete_layer = TRUE)
```

## Rasters

### Read a raster and sample it at points
verb: load
search: terra, rast, extract, vect
```
library(terra)
r <- rast({{"height.tif"}})
res(r); ext(r); crs(r, describe = TRUE)
v <- extract(r, vect({{pts}}), ID = FALSE)
pts <- cbind(pts, v)
plot(crop(r, vect({{areas}})))
```

## Maps

### Draw a map with ggplot2
verb: plot
search: geom_sf, coord_sf
```
ggplot() +
  geom_sf(data = {{areas}}, aes(fill = {{type}})) +
  geom_sf(data = {{pts}}, size = 0.5)
```

### Draw a thematic or interactive map
verb: plot
search: tmap, tm_shape, tm_polygons, tm_dots, view mode
```
library(tmap)
tmap_mode("plot")                  # "view" = interactive
tm_shape({{areas}}) + tm_polygons(fill = {{"type"}}, fill_alpha = 0.5) +
tm_shape({{pts}}) + tm_dots(fill = "red", size = 0.3) +
tm_title({{"Title"}})
tm_shape({{r}}) + tm_raster(col.scale = tm_scale_continuous(values = "yl_gn"))
```
tmap 4 renamed `col`/`palette`/`alpha` to `fill`, `tm_scale()` and `fill_alpha`.

### Make a web map
verb: plot
search: leaflet, addCircleMarkers, popup, legend
```
library(leaflet)
pal <- colorFactor("Set1", {{df}}${{mode}})
leaflet(df) |>
  addProviderTiles("CartoDB.Positron") |>
  addCircleMarkers(lng = ~{{lon}}, lat = ~{{lat}}, color = ~pal(mode), radius = 3,
                   popup = ~mode) |>
  addLegend(pal = pal, values = ~mode)
```

## Movement

### Compute time lag, step length and speed
verb: compute
search: trajectory, lead, euclidean, haversine, geosphere
```
traj <- {{df}} |> group_by({{id}}) |> arrange({{time}}, .by_group = TRUE) |>
  mutate(dt = as.numeric(difftime(lead(time), time, units = "secs")),
         step = sqrt((lead({{E}}) - E)^2 + (lead({{N}}) - N)^2),   # projected, metres
         speed = step / dt) |> ungroup()
# lon/lat instead:
geosphere::distHaversine(cbind(lon, lat), cbind(lead(lon), lead(lat)))
```

### Compute heading and turning angle
verb: compute
search: bearing, azimuth, direction change
```
df <- {{df}} |> mutate(
  heading = (atan2(lead(E) - E, lead(N) - N) * 180 / pi) %% 360,
  turn = (heading - lag(heading) + 180) %% 360 - 180)
geosphere::bearing(cbind(lon, lat), cbind(lead(lon), lead(lat)))   # lon/lat
```

### Detect stops and split into segments
verb: filter
search: segmentation, static, moving window, rle, segment id
```
d <- function(x1, y1, x2, y2) sqrt((x1 - x2)^2 + (y1 - y2)^2)
{{traj}} <- {{traj}} |>
  mutate(stepMean = rowMeans(cbind(d(E, N, lag(E, 2), lag(N, 2)), d(E, N, lag(E), lag(N)),
                                   d(E, N, lead(E), lead(N)), d(E, N, lead(E, 2), lead(N, 2)))),
         static = coalesce(stepMean < {{5}}, FALSE),
         segment = with(rle(static), rep(seq_along(lengths), lengths)))
{{traj}} |> filter(!static) |> group_by(segment) |>
  filter(difftime(max(time), min(time), units = "mins") >= {{5}})
```
`E`, `N` in metres, one animal or person at a time (`group_by(id)` first for several).

### Compare the shape of two trajectories
verb: evaluate
search: SimilarityMeasures, DTW, Frechet, LCSS, edit distance
```
library(SimilarityMeasures)
a <- as.matrix({{traj1}}[, c("E", "N")])
b <- as.matrix({{traj2}}[, c("E", "N")])
DTW(a, b)
EditDist(a, b)
Frechet(a, b)
LCSS(a, b, pointSpacing = -1, pointDistance = {{20}}, errorMarg = 2)
```

### Find where the behaviour changes
verb: find
search: changepoint, changepoint.np, hidden Markov model, depmixS4
```
cp <- changepoint.np::cpt.np({{speed}}, penalty = "MBIC")
changepoint::cpts(cp)

library(depmixS4)
mod <- depmix({{speed}} ~ 1, data = {{traj}}, nstates = {{2}}, family = gaussian())
fm <- fit(mod)
states <- posterior(fm, type = "viterbi")$state
```

### Read activity files from a watch
verb: load
search: FIT file, FITfileR, readFitFile, records, GPS, running
```
# remotes::install_github("grimbough/FITfileR")
library(FITfileR)
fit <- readFitFile({{"run.fit"}})
rec <- records(fit)
if (is.list(rec) && !is.data.frame(rec)) rec <- dplyr::bind_rows(rec)
rec <- dplyr::arrange(rec, timestamp)
```
