# GDAL

## Inspect

### Install GDAL and check the version
verb: configure
search: install, conda, version
```
conda install -c conda-forge gdal
gdalinfo --version
```
conda is the easy way: the command line tools and the Python package `osgeo` come together.

### See the size, reference system and bands of a raster
verb: inspect
search: gdalinfo, metadata, nodata, statistics
```
gdalinfo {{image.tif}}
gdalinfo -stats {{image.tif}}        # also min, max and mean of each band
```
`-json` gives the same information as JSON.

### See the layers and fields of a vector file
verb: inspect
search: ogrinfo, layers, fields, extent
```
ogrinfo {{data.gpkg}}                          # the layers
ogrinfo -so {{data.gpkg}} {{layer}}            # extent, reference system and fields of one layer
```

## Convert and cut

### Convert a raster to another format
verb: transform
search: gdal_translate, geotiff, cog, compress
```
gdal_translate -of GTiff -co COMPRESS=DEFLATE -co TILED=YES {{in.tif}} {{out.tif}}
gdal_translate -of COG {{in.tif}} {{out_cog.tif}}       # cloud-optimised GeoTIFF
```

### Cut a raster to a rectangle
verb: select
search: projwin, crop, subset
```
gdal_translate -projwin {{xmin}} {{ymax}} {{xmax}} {{ymin}} {{in.tif}} {{out.tif}}
```
The order is upper left corner, then lower right, in the raster's own coordinates.

### Keep only some bands
verb: select
search: bands, rgb
```
gdal_translate -b {{4}} -b {{3}} -b {{2}} {{in.tif}} {{rgb.tif}}
```

### Cut a raster along a polygon
verb: filter
search: gdalwarp, cutline, clip, mask
```
gdalwarp -cutline {{area.gpkg}} -crop_to_cutline -dstnodata {{0}} {{in.tif}} {{clipped.tif}}
```

## Reproject and combine

### Reproject a raster and change the pixel size
verb: transform
search: gdalwarp, t_srs, resample, resolution
```
gdalwarp -t_srs EPSG:{{2056}} -tr {{10}} {{10}} -r {{bilinear}} {{in.tif}} {{out.tif}}
```
Use `-r near` for classes and masks, `bilinear` or `cubic` for measurements.

### Put many tiles together
verb: combine
search: gdalbuildvrt, mosaic, merge, vrt
```
gdalbuildvrt {{mosaic.vrt}} {{tiles}}/*.tif
gdal_translate -co COMPRESS=DEFLATE {{mosaic.vrt}} {{mosaic.tif}}
```
The `.vrt` is a small text file that already works as one raster; the second line writes the pixels.

### Compute a new raster from bands
verb: compute
search: gdal_calc, ndvi, raster calculator
```
gdal_calc.py -A {{nir.tif}} -B {{red.tif}} --outfile={{ndvi.tif}} --type=Float32 --calc="(A.astype(float)-B)/(A+B)"
```
On some installations the command is `gdal_calc`, without `.py`.

## Terrain

### Make hillshade, slope and aspect from an elevation model
verb: compute
search: gdaldem, dem, hillshade, slope
```
gdaldem hillshade {{dem.tif}} {{hillshade.tif}}
gdaldem slope {{dem.tif}} {{slope.tif}}
gdaldem aspect {{dem.tif}} {{aspect.tif}}
```
If the DEM is in degrees add `-s 111120`, so that heights and distances use the same unit.

### Draw contour lines
verb: create
search: gdal_contour, isolines
```
gdal_contour -a {{elev}} -i {{10}} {{dem.tif}} {{contours.gpkg}}
```

## Raster and vector

### Turn polygons into a raster of labels
verb: create
search: gdal_rasterize, burn, mask, labels
```
gdal_rasterize -a {{class_id}} -tr {{10}} {{10}} -te {{xmin}} {{ymin}} {{xmax}} {{ymax}} -ot Byte {{labels.gpkg}} {{labels.tif}}
```
Use the same `-te` and `-tr` as the image, or the pixels will not line up.

### Turn a raster mask into polygons
verb: transform
search: gdal_polygonize, vectorize
```
gdal_polygonize.py {{mask.tif}} -f GPKG {{mask.gpkg}} {{layer}} {{class}}
```

## Vector

### Convert or reproject a vector file
verb: transform
search: ogr2ogr, shapefile, geojson, geopackage
```
ogr2ogr {{out.gpkg}} {{in.shp}}
ogr2ogr -t_srs EPSG:4326 {{out.geojson}} {{in.gpkg}}
```
The output comes first, then the input.

### Keep only some features while converting
verb: filter
search: where, spatial filter, clip, ogr2ogr
```
ogr2ogr -where "{{area}} > {{1000}}" {{out.gpkg}} {{in.gpkg}}
ogr2ogr -spat {{xmin}} {{ymin}} {{xmax}} {{ymax}} {{out.gpkg}} {{in.gpkg}}
ogr2ogr -clipsrc {{area.gpkg}} {{out.gpkg}} {{in.gpkg}}
```
`-spat` keeps whole features that touch the rectangle; `-clipsrc` cuts their geometry.

## In Python

### Open a raster and read it as an array
verb: load
search: osgeo, gdal.Open, ReadAsArray, geotransform
```
from osgeo import gdal
gdal.UseExceptions()

ds = gdal.Open({{"image.tif"}})
ds.RasterXSize, ds.RasterYSize, ds.RasterCount
gt = ds.GetGeoTransform()        # (x0, pixel width, 0, y0, 0, -pixel height)
a = ds.GetRasterBand(1).ReadAsArray()
```
Bands are numbered from 1. `UseExceptions` makes errors raise instead of returning `None`.

### Write an array with the georeferencing of another raster
verb: save
search: Create, WriteArray, SetGeoTransform
```
out = gdal.GetDriverByName("GTiff").Create({{"out.tif"}}, ds.RasterXSize, ds.RasterYSize, 1, gdal.GDT_Float32)
out.SetGeoTransform(ds.GetGeoTransform())
out.SetProjection(ds.GetProjection())
out.GetRasterBand(1).WriteArray({{a}})
out.GetRasterBand(1).SetNoDataValue({{-9999}})
out = None        # closes the file and writes it to disk
```

### Run the command line tools from Python
verb: run
search: gdal.Warp, gdal.Translate, gdal.BuildVRT
```
gdal.Translate({{"out_cog.tif"}}, {{"in.tif"}}, format="COG")
gdal.Warp({{"out.tif"}}, {{"in.tif"}}, dstSRS="EPSG:{{2056}}", resampleAlg="bilinear")
gdal.BuildVRT({{"mosaic.vrt"}}, [{{"a.tif"}}, {{"b.tif"}}])
```
