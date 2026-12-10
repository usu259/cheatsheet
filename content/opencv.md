# OpenCV

## Open and convert

### Read and write an image
verb: load
search: install, cv2.imread, imwrite, cvtColor, BGR, RGB, grayscale
```
# pip install opencv-python
import cv2
img = cv2.imread({{"photo.jpg"}})                     # None if the path is wrong
rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
cv2.imwrite({{"out.png"}}, gray)
```
OpenCV loads colours as BGR: convert to RGB before showing the image with Matplotlib.

### Open, resize and save with Pillow
verb: load
search: PIL, Image.open, convert, lighter
```
# pip install pillow
import numpy as np
from PIL import Image
img = Image.open({{"photo.jpg"}}).convert("RGB")      # "L" for grey
img.size                                              # (width, height)
small = img.resize(({{256}}, {{256}}))
arr = np.array(img)                                   # (H, W, 3), uint8
Image.fromarray(arr).save({{"out.png"}})
```
Pillow is lighter than OpenCV and loads colours as RGB: enough to open, resize and save.

### Resize, crop and rotate
verb: transform
search: resize, INTER_AREA, crop, rotate, flip
```
small = cv2.resize({{img}}, ({{256}}, {{256}}), interpolation=cv2.INTER_AREA)   # (width, height)
crop = {{img}}[{{y0}}:{{y1}}, {{x0}}:{{x1}}]                                       # rows first
turned = cv2.rotate({{img}}, cv2.ROTATE_90_CLOCKWISE)
mirrored = cv2.flip({{img}}, 1)                                                   # 1 left-right, 0 up-down
```
`INTER_AREA` to shrink, `INTER_LINEAR` or `INTER_CUBIC` to enlarge.

## Enhance

### Improve contrast and remove noise
verb: clean
search: CLAHE, equalizeHist, GaussianBlur, medianBlur, bilateralFilter
```
clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
out = clahe.apply({{gray}})                    # grey, 8 or 16 bit
cv2.GaussianBlur({{gray}}, (5, 5), 0)
cv2.medianBlur({{gray}}, 5)                    # salt-and-pepper noise
cv2.bilateralFilter({{gray}}, d=9, sigmaColor=75, sigmaSpace=75)    # keeps edges
```

## Segment

### Separate objects from the background
verb: filter
search: threshold, Otsu, adaptiveThreshold, Canny, edges
```
_, mask = cv2.threshold({{gray}}, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
cv2.adaptiveThreshold({{gray}}, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
                      cv2.THRESH_BINARY, 31, 5)
edges = cv2.Canny({{gray}}, 100, 200)
```

### Clean a mask and find its shapes
verb: find
search: morphology, opening, closing, findContours, area
```
import numpy as np
k = np.ones((3, 3), np.uint8)
mask = cv2.morphologyEx({{mask}}, cv2.MORPH_OPEN, k)      # removes specks
mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, k)         # fills holes
cnts, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
[cv2.contourArea(c) for c in cnts]
```
