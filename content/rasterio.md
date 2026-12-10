# rasterio

## Open and inspect

### Open a raster and read its metadata
verb: inspect
search: open, crs, transform, bounds, nodata, profile
```
import rasterio
with rasterio.open({{"dem.tif"}}) as src:
    src.count, src.height, src.width
    src.crs, src.res, src.bounds
    src.nodata, src.dtypes
    src.profile        # everything at once, as a dictionary
```

### Read the bands as arrays
verb: load
search: read, band, masked
```
a = src.read(1)                  # one band: (H, W)
a = src.read()                   # all of them: (bands, H, W)
a = src.read(1, masked=True)     # nodata values become masked
```
Bands are counted from 1.

### Look at a raster from the command line
verb: inspect
search: gdalinfo, rio info, statistics
```
gdalinfo -stats {{dem.tif}}
rio info {{dem.tif}}
```

## Read a part

### Read a window of pixels
verb: select
search: Window, tile, patch
```
from rasterio.windows import Window
win = Window({{col_off}}, {{row_off}}, {{width}}, {{height}})
a = src.read(1, window=win)
t = src.window_transform(win)      # georeferencing of the window
```

### Read the area inside a coordinate rectangle
verb: select
search: from_bounds, bbox, extension
```
from rasterio.windows import from_bounds
win = from_bounds({{xmin}}, {{ymin}}, {{xmax}}, {{ymax}}, src.transform)
a = src.read(1, window=win)
```

### Go through a large file block by block
verb: loop
search: block_windows, memory, chunk
```
for _, win in src.block_windows(1):
    a = src.read(1, window=win)
    ...
```

### Read at reduced resolution
verb: load
search: out_shape, resampling, preview, downsample
```
from rasterio.enums import Resampling
a = src.read(1, out_shape=(src.height // {{4}}, src.width // {{4}}),
             resampling=Resampling.average)
```

## Coordinates

### Go from coordinates to pixels and back
verb: transform
search: index, xy, row, column
```
row, col = src.index({{x}}, {{y}})
x, y = src.xy({{row}}, {{col}})       # centre of the pixel
```

### Read the raster value at some points
verb: select
search: sample, points, extract values
```
points = [({{x1}}, {{y1}}), ({{x2}}, {{y2}})]
values = [v[0] for v in src.sample(points)]
```
The points must be in the raster's coordinate reference system.

### Build the georeferencing for an array
verb: create
search: transform, from_origin, from_bounds, Affine
```
from rasterio.transform import from_origin
transform = from_origin({{xmin}}, {{ymax}}, {{res}}, {{res}})
```
The origin is the top-left corner.

## Transform

### Clip with a polygon
verb: filter
search: mask, clip, crop, shapefile
```
from rasterio.mask import mask
out, out_transform = mask(src, [{{geom}}], crop=True)
```
The polygon must be in the same coordinate reference system as the raster.

### Reproject to another coordinate reference system
verb: transform
search: reproject, warp, calculate_default_transform, EPSG
```
from rasterio.warp import calculate_default_transform, reproject, Resampling

dst_crs = {{"EPSG:2056"}}
transform, w, h = calculate_default_transform(
    src.crs, dst_crs, src.width, src.height, *src.bounds)
profile = src.profile.copy()
profile.update(crs=dst_crs, transform=transform, width=w, height=h)

with rasterio.open({{"out.tif"}}, "w", **profile) as dst:
    for i in range(1, src.count + 1):
        reproject(rasterio.band(src, i), rasterio.band(dst, i),
                  resampling=Resampling.bilinear)
```
For class data use `Resampling.nearest`.

### Merge several rasters into a mosaic
verb: combine
search: merge, mosaic, tiles
```
from rasterio.merge import merge
sources = [rasterio.open(f) for f in {{files}}]
mosaic, transform = merge(sources)
```

### Turn polygons into a raster mask
verb: transform
search: rasterize, features, labels
```
from rasterio.features import rasterize
mask = rasterize(
    [(g, 1) for g in {{gdf}}.geometry],
    out_shape=(src.height, src.width),
    transform=src.transform, fill=0, dtype="uint8")
```

### Compute an index between bands while ignoring nodata
verb: compute
search: NDVI, bands, masked array
```
b = src.read(masked=True).astype("float32")
red, nir = b[{{2}}], b[{{3}}]
ndvi = (nir - red) / (nir + red)
```

### Compute statistics of a raster inside each polygon
verb: aggregate
search: zonal statistics, mask, per polygon
```
import numpy as np
import rasterio
from rasterio.mask import mask

with rasterio.open({{"image.tif"}}) as src:
    for geom in {{gdf}}.to_crs(src.crs).geometry:
        a, _ = mask(src, [geom], crop=True, filled=False)
        print(np.ma.mean(a), np.ma.max(a))
```
`filled=False` gives a masked array, so pixels outside the polygon and nodata are ignored.

### Reproject or compress from the command line
verb: run
search: gdalwarp, gdal_translate, compress
```
gdalwarp -t_srs {{EPSG:2056}} -r bilinear {{in.tif}} {{out.tif}}
gdal_translate -co COMPRESS=DEFLATE {{in.tif}} {{out.tif}}
```

## Write

### Save an array with the georeferencing of another raster
verb: save
search: write, profile, GeoTIFF, compress
```
profile = src.profile.copy()
profile.update(dtype="float32", count=1, nodata={{-9999}}, compress="deflate")

with rasterio.open({{"out.tif"}}, "w", **profile) as dst:
    dst.write({{a}}.astype("float32"), 1)
```

### Save an array as a GeoTIFF from scratch
verb: save
search: write, driver, GTiff
```
with rasterio.open({{"out.tif"}}, "w", driver="GTiff",
                   height={{a}}.shape[0], width={{a}}.shape[1], count=1,
                   dtype={{a}}.dtype, crs={{"EPSG:2056"}},
                   transform={{transform}}) as dst:
    dst.write({{a}}, 1)
```

## Show

### Draw a raster with real coordinates
verb: plot
search: show, plotting_extent, imshow
```
from rasterio.plot import show, plotting_extent
show(src, cmap={{"terrain"}})

fig, ax = plt.subplots()
ax.imshow({{a}}, extent=plotting_extent(src), cmap={{"terrain"}})
```
