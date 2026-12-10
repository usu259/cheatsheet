# laspy

## Read

### Read a LAS or LAZ file and see what is in it
verb: load
search: laspy.read, header, dimensions, lidar
```
import laspy

las = laspy.read({{"cloud.laz"}})
las.header.point_count, las.header.mins, las.header.maxs
list(las.point_format.dimension_names)
las.header.parse_crs()
```
LAZ files need a backend: `pip install "laspy[lazrs]"`.

### Get the coordinates as an array
verb: select
search: x y z, xyz, numpy, intensity
```
import numpy as np

xyz = np.column_stack([las.x, las.y, las.z])      # real coordinates, already scaled
las.intensity, las.classification, las.return_number
```
Capital `las.X` is the raw integer, before scale and offset.

## Filter

### Keep the points of a class or inside a box
verb: filter
search: classification, mask, crop, ground
```
ground = las.points[las.classification == {{2}}]
inside = (las.x > {{xmin}}) & (las.x < {{xmax}}) & (las.y > {{ymin}}) & (las.y < {{ymax}})
subset = las.points[inside]
```

### Count the points per class
verb: count
search: unique, classes
```
np.unique(np.asarray(las.classification), return_counts=True)
```

## Write

### Save a selection to a new file
verb: save
search: write, LasData
```
out = laspy.LasData(las.header)
out.points = ground
out.write({{"ground.laz"}})
```

### Make a file from your own arrays
verb: create
search: LasHeader, offsets, scales
```
header = laspy.LasHeader(point_format=3, version="1.2")
header.offsets = {{xyz}}.min(axis=0)
header.scales = [0.001, 0.001, 0.001]          # millimetre precision

new = laspy.LasData(header)
new.x, new.y, new.z = {{xyz}}.T
new.write({{"new.las"}})
```

### Add your own value to every point
verb: create
search: extra dimension, add_extra_dim
```
las.add_extra_dim(laspy.ExtraBytesParams(name="{{height}}", type=np.float32))
las.{{height}} = {{values}}
las.write({{"with_height.las"}})
```

## Large files

### Go through a huge file in chunks
verb: loop
search: laspy.open, chunk_iterator, memory
```
with laspy.open({{"big.laz"}}) as src, laspy.open({{"ground.las"}}, mode="w", header=src.header) as dst:
    for points in src.chunk_iterator(1_000_000):
        dst.write_points(points[points.classification == 2])
```
Reads and writes a million points at a time, so the file does not have to fit in memory.
