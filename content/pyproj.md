# pyproj

## Reference systems

### Look at a coordinate reference system
verb: inspect
search: CRS, epsg, geographic, units
```
from pyproj import CRS

crs = CRS.from_epsg({{2056}})
crs.name, crs.is_geographic, crs.axis_info[0].unit_name
crs.area_of_use
```

### Find the EPSG code of a definition
verb: find
search: to_epsg, wkt, proj string
```
CRS.from_user_input({{"+proj=utm +zone=32 +datum=WGS84"}}).to_epsg()
crs.to_wkt()
```

### Find the UTM zone for a place
verb: find
search: utm, query_utm_crs_info
```
from pyproj.aoi import AreaOfInterest
from pyproj.database import query_utm_crs_info

aoi = AreaOfInterest({{8.54}}, {{47.37}}, {{8.54}}, {{47.37}})      # west, south, east, north
info = query_utm_crs_info(datum_name="WGS 84", area_of_interest=aoi)
info[0].code
```

## Transform

### Convert coordinates from one system to another
verb: transform
search: Transformer, from_crs, always_xy, reproject
```
from pyproj import Transformer

t = Transformer.from_crs("EPSG:4326", "EPSG:{{2056}}", always_xy=True)
x, y = t.transform({{lon}}, {{lat}})                  # single numbers or arrays
lon, lat = t.transform(x, y, direction="INVERSE")
```
`always_xy=True` keeps the order longitude, latitude; without it EPSG:4326 expects latitude first.

### Convert a bounding box
verb: transform
search: transform_bounds, extent
```
t.transform_bounds({{xmin}}, {{ymin}}, {{xmax}}, {{ymax}})
```

## On the globe

### Measure the distance between two places
verb: compute
search: Geod, inverse, geodesic, azimuth
```
from pyproj import Geod

g = Geod(ellps="WGS84")
az, back_az, dist = g.inv({{lon1}}, {{lat1}}, {{lon2}}, {{lat2}})      # dist in metres
```

### Measure the area of a polygon given in degrees
verb: compute
search: geometry_area_perimeter, geodesic area
```
area, perimeter = g.geometry_area_perimeter({{polygon}})
abs(area) / 1e6      # km²
```
The polygon is a Shapely geometry in longitude and latitude; the sign of the area depends on the direction of the ring.
