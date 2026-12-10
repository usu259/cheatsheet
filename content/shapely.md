# Shapely

## Create

### Make points, lines and polygons
verb: create
search: Point, LineString, Polygon, box
```
from shapely import Point, LineString, Polygon, box

p = Point({{2}}, {{3}})
line = LineString([(0, 0), (1, 1), (2, 0)])
poly = Polygon([(0, 0), (4, 0), (4, 4), (0, 4)])
rect = box({{1}}, {{1}}, {{5}}, {{5}})          # xmin, ymin, xmax, ymax
```

### Read and write WKT and GeoJSON
verb: transform
search: wkt, shape, mapping, geojson
```
from shapely import from_wkt, to_wkt
from shapely.geometry import shape, mapping

g = from_wkt("{{POINT (1 2)}}")
to_wkt(g)
g = shape({{geojson_dict}})
mapping(g)
```

## Measure

### Get area, length, bounds and centre
verb: compute
search: area, length, bounds, centroid
```
poly.area, poly.length          # in the units of the coordinates
poly.bounds                     # (xmin, ymin, xmax, ymax)
poly.centroid
poly.representative_point()     # always inside the polygon
```
Shapely works on a flat plane: reproject to a system in metres before measuring.

### Find the distance and the closest points
verb: compute
search: distance, nearest_points, project
```
from shapely.ops import nearest_points

{{p}}.distance({{poly}})
nearest_points({{poly}}, {{p}})
{{line}}.interpolate({{line}}.project({{p}}))       # the point of the line closest to p
```

## Relations

### Test how two geometries relate
verb: check
search: intersects, contains, within, touches, covers
```
{{poly}}.intersects({{line}})
{{poly}}.contains({{p}})
{{p}}.within({{poly}})
{{poly}}.touches({{rect}})
```
A point on the boundary is not contained: use `covers` to count it.

## Combine and modify

### Intersect, join or subtract
verb: combine
search: intersection, union, difference, dissolve
```
from shapely.ops import unary_union

{{a}}.intersection({{b}})
{{a}}.union({{b}})
{{a}}.difference({{b}})
unary_union({{polygons}})        # many polygons into one
```

### Grow, shrink or simplify
verb: transform
search: buffer, simplify, convex hull
```
{{poly}}.buffer({{10}})            # a negative value shrinks
{{poly}}.simplify({{1.0}})
{{poly}}.convex_hull
{{poly}}.envelope                  # the bounding rectangle
```

### Repair an invalid geometry
verb: clean
search: is_valid, make_valid, self intersection
```
from shapely import make_valid
from shapely.validation import explain_validity

{{geom}}.is_valid
explain_validity({{geom}})
fixed = make_valid({{geom}})
```

## Many geometries

### Work on whole arrays at once
verb: compute
search: vectorized, points, contains_xy
```
import shapely

pts = shapely.points({{x}}, {{y}})                       # from arrays of coordinates
inside = shapely.contains_xy({{poly}}, {{x}}, {{y}})     # a boolean array
areas = shapely.area({{polygons}})
```

### Find quickly what is near what
verb: find
search: STRtree, spatial index, query, nearest
```
from shapely import STRtree

tree = STRtree({{geometries}})
idx = tree.query({{area}}, predicate="intersects")     # positions of the matches
i = tree.nearest({{point}})
```
