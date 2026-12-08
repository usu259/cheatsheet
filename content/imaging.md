# Images and audio

## Open and convert

### Install the libraries
verb: configure
search: pip, opencv, pillow, pydicom, albumentations
```
pip install pillow opencv-python pydicom albumentations
pip install segmentation-models-pytorch librosa
```

### Open, resize and save with Pillow
verb: load
search: PIL, Image.open, convert, grayscale
```
from PIL import Image
img = Image.open({{"photo.jpg"}}).convert("RGB")      # "L" for grey
img.size                                              # (width, height)
small = img.resize(({{256}}, {{256}}))
arr = np.array(img)                                   # (H, W, 3), uint8
Image.fromarray(arr).save({{"out.png"}})
```

### Read and write with OpenCV
verb: load
search: cv2.imread, cvtColor, BGR, RGB
```
import cv2
img = cv2.imread({{"photo.jpg"}})                     # None if the path is wrong
rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
cv2.imwrite({{"out.png"}}, gray)
```
OpenCV loads colours as BGR.

## Enhance and segment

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
k = np.ones((3, 3), np.uint8)
mask = cv2.morphologyEx({{mask}}, cv2.MORPH_OPEN, k)      # removes specks
mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, k)         # fills holes
cnts, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
[cv2.contourArea(c) for c in cnts]
```

## Medical images

### Read a DICOM file
verb: load
search: pydicom, dcmread, pixel_array, CT, metadata
```
import pydicom
ds = pydicom.dcmread({{"slice.dcm"}})
img = ds.pixel_array
ds.PatientID, ds.Modality, ds.get("SliceThickness")
```
Metadata can identify patients: anonymise before sharing.

### Convert CT values to Hounsfield units and window them
verb: transform
search: HU, RescaleSlope, window center, width
```
hu = ds.pixel_array * float(ds.RescaleSlope) + float(ds.RescaleIntercept)

def window(img, center, width):
    lo, hi = center - width / 2, center + width / 2
    return (np.clip(img, lo, hi) - lo) / width        # 0 to 1

window(hu, {{40}}, {{400}})       # soft tissue; lung -600/1500, bone 400/1800
```

### Stack the slices of a scan into a volume
verb: combine
search: 3D, series, ImagePositionPatient
```
from pathlib import Path
slices = [pydicom.dcmread(p) for p in Path({{"series"}}).glob("*.dcm")]
slices.sort(key=lambda s: float(s.ImagePositionPatient[2]))
volume = np.stack([s.pixel_array for s in slices])      # (z, y, x)
```

### Reconstruct an image from projections
verb: compute
search: sinogram, backprojection, radon, iradon, filtered
```
from skimage.transform import radon, iradon          # pip install scikit-image
theta = np.linspace(0, 180, {{180}}, endpoint=False)
sino = radon({{image}}, theta=theta, circle=False)
unfiltered = iradon(sino, theta=theta, filter_name=None, circle=False)
fbp = iradon(sino, theta=theta, filter_name="ramp", circle=False)
```

## Segmentation

### Augment an image together with its mask
verb: transform
search: albumentations, Compose, ToTensorV2
```
import albumentations as A
from albumentations.pytorch import ToTensorV2
tf = A.Compose([
    A.Resize({{256}}, {{256}}),
    A.HorizontalFlip(p=0.5),
    A.RandomRotate90(p=0.5),
    A.RandomBrightnessContrast(p=0.3),
    A.Normalize(mean=(0.485, 0.456, 0.406), std=(0.229, 0.224, 0.225)),
    ToTensorV2(),
])
out = tf(image={{image}}, mask={{mask}})
out["image"], out["mask"]
```

### Build a U-Net with a pretrained encoder
verb: define
search: segmentation_models_pytorch, Unet, DiceLoss
```
import segmentation_models_pytorch as smp
model = smp.Unet(encoder_name={{"resnet34"}}, encoder_weights="imagenet",
                 in_channels=3, classes={{1}})
dice = smp.losses.DiceLoss(mode="binary")
bce = torch.nn.BCEWithLogitsLoss()
logits = model(x)
loss = dice(logits, y) + bce(logits, y)        # y: (B, 1, H, W), float
```

### Score a segmentation mask
verb: evaluate
search: Dice, IoU, Jaccard, Hausdorff
```
pred = torch.sigmoid(logits) > 0.5
true = y > 0.5
inter = (pred & true).sum().item()
dice = 2 * inter / (pred.sum().item() + true.sum().item() + 1e-8)
iou = inter / ((pred | true).sum().item() + 1e-8)
```

## Audio

### Load audio and draw its spectrogram
verb: plot
search: librosa, stft, mel, specshow, Audio
```
import librosa, librosa.display
y, sr = librosa.load({{"sound.wav"}}, sr=None)
S = librosa.feature.melspectrogram(y=y, sr=sr)
librosa.display.specshow(librosa.power_to_db(S, ref=np.max), sr=sr,
                         x_axis="time", y_axis="mel")
from IPython.display import Audio
Audio(y, rate=sr)
```

### Augment audio
verb: transform
search: noise, pitch, time stretch
```
noisy = y + 0.005 * np.random.randn(len(y))
faster = librosa.effects.time_stretch(y, rate={{1.2}})
higher = librosa.effects.pitch_shift(y, sr=sr, n_steps={{2}})
shifted = np.roll(y, int(0.1 * sr))
```
