# STAC

## Search

### Connect to a catalogue and list its collections
verb: load
search: pystac_client, satellite data, earth search, sentinel, landsat
```
from pystac_client import Client

cat = Client.open("https://earth-search.aws.element84.com/v1")
[c.id for c in cat.get_collections()]
```
Install with `pip install pystac-client`. STAC is the common way catalogues describe satellite images.

### Search images by place, date and cloud cover
verb: find
search: search, bbox, datetime, sentinel-2, cloud cover
```
search = cat.search(
    collections=["{{sentinel-2-l2a}}"],
    bbox=[{{8.4}}, {{47.3}}, {{8.7}}, {{47.5}}],          # lon min, lat min, lon max, lat max
    datetime="{{2024-06-01}}/{{2024-08-31}}",
    query={"eo:cloud_cover": {"lt": {{20}}}},
)
items = search.item_collection()
len(items)
```

## Results

### Pick the least cloudy image and see its files
verb: inspect
search: item, assets, properties
```
item = min(items, key=lambda i: i.properties["eo:cloud_cover"])
item.id, item.datetime
list(item.assets)                 # red, green, blue, nir, scl, visual ...
```

### Turn the results into a table of footprints
verb: transform
search: geodataframe, footprint
```
import geopandas as gpd

gdf = gpd.GeoDataFrame.from_features(items.to_dict(), crs="EPSG:4326")
```

## Read the data

### Read only the area you need from a remote image
verb: load
search: rioxarray, cloud optimised geotiff, window, href
```
import rioxarray

red = rioxarray.open_rasterio(item.assets["{{red}}"].href, masked=True)
red = red.rio.clip_box({{8.4}}, {{47.3}}, {{8.7}}, {{47.5}}, crs="EPSG:4326")
```
With `crs=` the rectangle is converted to the image's own system; only that part is downloaded.

### Download one file of an image
verb: save
search: download, asset, href
```
import urllib.request

urllib.request.urlretrieve(item.assets["{{red}}"].href, {{"red.tif"}})
```
Links from the Planetary Computer must be signed first with `planetary_computer.sign(item)`.
