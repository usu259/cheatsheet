# Raster classification

## 1. Set up

### Import and set the constants
verb: configure
search: land cover, satellite image, sentinel-2, remote sensing, random forest, workflow
```
import geopandas as gpd
import matplotlib.pyplot as plt
import numpy as np
import rasterio
from rasterio.features import rasterize
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report
from sklearn.model_selection import GroupShuffleSplit

IMAGE = {{"image.tif"}}
LABELS = {{"labels.gpkg"}}      # polygons drawn by hand
CLASS = {{"class_id"}}          # column with 1, 2, 3...
```

## 2. Data

### Read the image and add an index
verb: load
search: rasterio, ndvi, bands, nodata
```
with rasterio.open(IMAGE) as src:
    img = src.read().astype("float32")        # (bands, rows, columns)
    valid = src.dataset_mask() > 0
    profile = src.profile

red, nir = img[{{2}}], img[{{3}}]                 # positions from 0
ndvi = (nir - red) / (nir + red + 1e-6)
img = np.concatenate([img, ndvi[None]])
```

### Put the polygons on the pixel grid
verb: transform
search: rasterize, labels, training samples
```
gdf = gpd.read_file(LABELS).to_crs(profile["crs"])
grid = dict(out_shape=img.shape[1:], transform=profile["transform"])
labels = rasterize(zip(gdf.geometry, gdf[CLASS]), **grid)              # 0 = no label
polygon = rasterize(zip(gdf.geometry, range(1, len(gdf) + 1)), **grid)

known = (labels > 0) & valid
X, y, groups = img[:, known].T, labels[known], polygon[known]
print(X.shape, np.unique(y, return_counts=True))
```

### Split by polygon, not by pixel
verb: select
search: GroupShuffleSplit, spatial autocorrelation, leakage
```
split = GroupShuffleSplit(n_splits=1, test_size={{0.3}}, random_state=0)
train, test = next(split.split(X, y, groups))
```
Neighbouring pixels are almost equal: with a random split the score is far too optimistic.

## 3. Train

### Train a random forest
verb: train
search: RandomForestClassifier, feature importance
```
model = RandomForestClassifier(n_estimators={{300}}, class_weight="balanced", n_jobs=-1, random_state=0)
model.fit(X[train], y[train])
print(model.feature_importances_.round(2))      # one per band, NDVI last
```

## 4. Evaluate

### Measure it on the polygons it has not seen
verb: evaluate
search: classification_report, accuracy
```
print(classification_report(y[test], model.predict(X[test])))
```

## 5. Map

### Classify the whole image and save it
verb: save
search: predict, geotiff, land cover map
```
result = np.zeros(valid.shape, "uint8")
result[valid] = model.predict(img[:, valid].T)

profile.update(count=1, dtype="uint8", nodata=0)
with rasterio.open({{"classes.tif"}}, "w", **profile) as dst:
    dst.write(result, 1)
```

### Look at the map
verb: plot
search: imshow, legend, colours
```
plt.imshow(np.ma.masked_equal(result, 0), cmap="tab10", interpolation="nearest")
plt.colorbar()
plt.show()
```
Isolated pixels: remove them with `rasterio.features.sieve(result, size=10)`.
