# PDAL

## Inspect

### Install PDAL and look at a point cloud
verb: inspect
search: install, pdal info, summary, las, laz, lidar
```
conda install -c conda-forge pdal python-pdal
pdal info {{cloud.laz}} --summary          # points, bounds, reference system, dimensions
pdal info {{cloud.laz}} --stats            # min, max and mean of each dimension
```

## Command line

### Convert or reproject a point cloud
verb: transform
search: pdal translate, laz, reprojection
```
pdal translate {{in.las}} {{out.laz}}
pdal translate {{in.laz}} {{out.laz}} reprojection --filters.reprojection.out_srs="EPSG:{{2056}}"
```

### Merge files, or cut one into tiles
verb: combine
search: pdal merge, pdal tile
```
pdal merge {{a.laz}} {{b.laz}} {{merged.laz}}
pdal tile {{big.laz}} "{{tiles}}/tile_#.laz" --length {{100}}
```
`#` is replaced by the position of each tile.

## Pipelines

### Describe the steps in a file and run them
verb: run
search: pipeline, json, readers, filters, writers
```
{
  "pipeline": [
    "{{in.laz}}",
    {"type": "filters.range", "limits": "Classification[2:2]"},
    "{{ground.laz}}"
  ]
}
```
Save it as `ground.json`, then `pdal pipeline ground.json`. This one keeps the ground points (class 2). The steps below go between the first and the last line of the list.

### Remove noise and thin the cloud
verb: clean
search: outlier, statistical, voxel, downsample
```
{"type": "filters.outlier", "method": "statistical", "mean_k": {{8}}, "multiplier": {{2.5}}},
{"type": "filters.range", "limits": "Classification![7:7]"},
{"type": "filters.voxelcenternearestneighbor", "cell": {{0.5}}}
```
The outliers are marked as class 7, then dropped.

### Find the ground points
verb: compute
search: smrf, ground classification
```
{"type": "filters.assign", "value": "Classification = 0"},
{"type": "filters.smrf", "slope": {{0.15}}, "window": {{18}}, "threshold": {{0.5}}},
{"type": "filters.range", "limits": "Classification[2:2]"}
```

### Make an elevation model from the points
verb: create
search: writers.gdal, dtm, dsm, rasterize
```
{"type": "writers.gdal", "filename": "{{dtm.tif}}", "resolution": {{1.0}}, "output_type": "{{idw}}", "nodata": -9999}
```
As the last step: on ground points it gives a terrain model (DTM); on all points with `"output_type": "max"` a surface model (DSM).

### Compute the height above ground
verb: compute
search: hag, HeightAboveGround, canopy height
```
{"type": "filters.hag_nn"},
{"type": "writers.las", "filename": "{{hag.laz}}", "minor_version": 4, "extra_dims": "HeightAboveGround=float32"}
```
The ground must already be classified as class 2.

## In Python

### Run a pipeline and get the points as arrays
verb: run
search: pdal.Pipeline, arrays, execute
```
import json
import pdal

steps = [{{"cloud.laz"}}, {"type": "filters.range", "limits": "Classification[2:2]"}]
p = pdal.Pipeline(json.dumps(steps))
n = p.execute()                  # number of points
pts = p.arrays[0]                # a structured NumPy array
pts["X"], pts["Y"], pts["Z"]
```
