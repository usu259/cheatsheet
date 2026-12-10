# pydicom

## Read

### Read a DICOM file
verb: load
search: install, dcmread, pixel_array, CT, MRI, metadata
```
# pip install pydicom
import pydicom
ds = pydicom.dcmread({{"slice.dcm"}})
img = ds.pixel_array
ds.PatientID, ds.Modality, ds.get("SliceThickness")
```
Metadata can identify patients: anonymise before sharing.

### Stack the slices of a scan into a volume
verb: combine
search: 3D, series, ImagePositionPatient
```
import numpy as np
from pathlib import Path
slices = [pydicom.dcmread(p) for p in Path({{"series"}}).glob("*.dcm")]
slices.sort(key=lambda s: float(s.ImagePositionPatient[2]))
volume = np.stack([s.pixel_array for s in slices])      # (z, y, x)
```
Sort by position, not by file name: the names are often in another order.

## Transform

### Convert CT values to Hounsfield units and window them
verb: transform
search: HU, RescaleSlope, RescaleIntercept, window center, width
```
hu = {{ds}}.pixel_array * float({{ds}}.RescaleSlope) + float({{ds}}.RescaleIntercept)

def window(img, center, width):
    lo, hi = center - width / 2, center + width / 2
    return (np.clip(img, lo, hi) - lo) / width        # 0 to 1

window(hu, {{40}}, {{400}})       # soft tissue; lung -600/1500, bone 400/1800
```

## Reconstruct

### Reconstruct an image from projections
verb: compute
search: sinogram, backprojection, radon, iradon, filtered, scikit-image
```
# pip install scikit-image
from skimage.transform import radon, iradon
theta = np.linspace(0, 180, {{180}}, endpoint=False)
sino = radon({{image}}, theta=theta, circle=False)
unfiltered = iradon(sino, theta=theta, filter_name=None, circle=False)
fbp = iradon(sino, theta=theta, filter_name="ramp", circle=False)
```
Without the ramp filter the image comes out blurred: that is the filtered back projection.
