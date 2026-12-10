# xarray

## Open and inspect

### Open a NetCDF file and see what it holds
verb: load
search: open_dataset, netcdf, variables, dims
```
import xarray as xr

ds = xr.open_dataset({{"data.nc"}})
ds                          # dimensions, coordinates and variables
ds[{{"temperature"}}]         # one variable: a DataArray
```
Data is read only when you use it. For many files: `xr.open_mfdataset("data/*.nc")` (needs dask).

### Build a labelled array from NumPy
verb: create
search: DataArray, dims, coords
```
da = xr.DataArray({{values}}, dims=("time", "y", "x"),
                  coords={"time": {{times}}, "y": {{ys}}, "x": {{xs}}}, name={{"temp"}})
```

## Select

### Select by coordinate value
verb: select
search: sel, nearest, slice
```
da.sel(time={{"2024-06-15"}})
da.sel(x={{2683000}}, y={{1248000}}, method="nearest")
da.sel(time=slice({{"2024-01"}}, {{"2024-03"}}))
```
A slice includes both ends. If `y` decreases, as in most rasters, give the slice from high to low.

### Select by position
verb: select
search: isel, index
```
da.isel(time=0)
da.isel(x=slice(0, 256), y=slice(0, 256))
```

### Keep the values that meet a condition
verb: filter
search: where, mask, nan
```
da.where(da > {{0}})                             # the others become NaN
da.where(da.time.dt.month == {{7}}, drop=True)
```

## Compute

### Average over a dimension
verb: aggregate
search: mean, dim, reduce
```
da.mean(dim="time")              # one map
da.mean(dim=("x", "y"))          # one time series
```
These skip NaN by default.

### Aggregate by month or season
verb: aggregate
search: resample, groupby, climatology
```
da.resample(time="1MS").mean()            # one value for every month of every year
da.groupby("time.month").mean()           # the 12 average months
da.groupby("time.season").mean()
```

### Compute anomalies and apply NumPy functions
verb: compute
search: anomaly, climatology, apply_ufunc
```
import numpy as np

anomaly = da.groupby("time.month") - da.groupby("time.month").mean()
np.log1p(da)                      # the labels are kept
```

## Combine and save

### Put arrays or datasets together
verb: combine
search: concat, merge
```
xr.concat([{{a}}, {{b}}], dim="time")
xr.merge([{{ds1}}, {{ds2}}])           # different variables on the same coordinates
```

### Convert to pandas or NumPy
verb: transform
search: to_dataframe, values
```
df = da.to_dataframe().reset_index()
a = da.values
```
`to_dataframe` needs the array to have a name.

### Save to NetCDF
verb: save
search: to_netcdf, compression
```
ds.to_netcdf({{"out.nc"}})
ds.to_netcdf({{"small.nc"}}, encoding={ {{"temperature"}}: {"zlib": True, "complevel": 4} })
```
Compression needs the `netcdf4` package.

## Rasters (rioxarray)

### Open a GeoTIFF as a labelled array
verb: load
search: rioxarray, open_rasterio, geotiff, crs
```
import rioxarray

da = rioxarray.open_rasterio({{"image.tif"}}, masked=True)     # dims: band, y, x
da.rio.crs, da.rio.resolution(), da.rio.bounds()
```
`masked=True` turns nodata into NaN.

### Reproject, or align one raster to another
verb: transform
search: rio.reproject, reproject_match, resample
```
from rasterio.enums import Resampling

out = da.rio.reproject("EPSG:{{2056}}", resolution={{10}}, resampling=Resampling.bilinear)
aligned = {{other}}.rio.reproject_match(da)        # same grid, pixel for pixel
```
Without `resampling=` it uses the nearest pixel, which is right for classes and masks.

### Clip to a polygon or a rectangle
verb: filter
search: rio.clip, clip_box, geometry
```
clipped = da.rio.clip({{gdf}}.geometry, {{gdf}}.crs)
box = da.rio.clip_box(minx={{xmin}}, miny={{ymin}}, maxx={{xmax}}, maxy={{ymax}})
```

### Save as a GeoTIFF
verb: save
search: rio.to_raster, write_crs
```
da = da.rio.write_crs("EPSG:{{2056}}")       # only if da.rio.crs is empty
da.rio.to_raster({{"out.tif"}}, compress="deflate")
```
