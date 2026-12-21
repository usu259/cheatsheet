# U-Net

## 1. Set up

### Import and set the constants
verb: configure
search: semantic segmentation, mask, pixel, unet, pytorch, workflow
```
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
import segmentation_models_pytorch as smp      # pip install segmentation-models-pytorch
import torch
import torch.nn as nn
from PIL import Image
from torch.utils.data import DataLoader, Dataset

DATA = Path({{"data"}})        # data/train/images/a.png and data/train/masks/a.png, same for val, test
CLASSES = {{["background", "building", "road"]}}      # mask pixel = position in this list
BATCH = {{8}}
EPOCHS = {{40}}
LR = {{1e-4}}

torch.manual_seed(0)
device = "cuda" if torch.cuda.is_available() else "cpu"
```
Cut large images into tiles whose side is a multiple of 32, such as 256.

## 2. Data

### Read images and masks in pairs
verb: load
search: Dataset, mask, tiles, flip
```
MEAN, STD = np.array([0.485, 0.456, 0.406]), np.array([0.229, 0.224, 0.225])

class Tiles(Dataset):
    def __init__(self, split):
        self.images = sorted((DATA / split / "images").glob("*.png"))
        self.flip = split == "train"

    def __len__(self):
        return len(self.images)

    def __getitem__(self, i):
        path = self.images[i]
        x = (np.array(Image.open(path).convert("RGB")) / 255 - MEAN) / STD
        y = np.array(Image.open(DATA / path.parts[-3] / "masks" / path.name))
        x = torch.tensor(x, dtype=torch.float32).permute(2, 0, 1)
        y = torch.tensor(y, dtype=torch.long)
        if self.flip and torch.rand(1) < 0.5:        # the same flip for both
            x, y = x.flip(-1), y.flip(-1)
        return x, y

train_dl = DataLoader(Tiles("train"), BATCH, shuffle=True)
val_dl = DataLoader(Tiles("val"), BATCH)
test_dl = DataLoader(Tiles("test"), BATCH)
```
Tiles of the same image or area must all be in the same split, or the score is too good to be true.

## 3. Model

### Build the U-Net with a pretrained encoder
verb: define
search: smp.Unet, resnet34, encoder, DiceLoss
```
model = smp.Unet("resnet34", encoder_weights="imagenet", in_channels=3,
                 classes=len(CLASSES)).to(device)
dice, ce = smp.losses.DiceLoss("multiclass"), nn.CrossEntropyLoss()
optimizer = torch.optim.AdamW(model.parameters(), lr=LR)
```
`in_channels=4` works too, for example with near infrared.

## 4. Train

### Measure the IoU of each class
verb: evaluate
search: IoU, Jaccard, intersection over union, mIoU
```
def iou(loader):
    model.eval()
    inter = union = 0
    ids = torch.arange(len(CLASSES), device=device).view(-1, 1, 1, 1)
    with torch.no_grad():
        for x, y in loader:
            pred, true = model(x.to(device)).argmax(1) == ids, y.to(device) == ids
            inter += (pred & true).sum((1, 2, 3))
            union += (pred | true).sum((1, 2, 3))
    return (inter / union).cpu()
```

### Train and keep the best epoch
verb: train
search: training loop, dice, cross-entropy, best model
```
best = 0
for epoch in range(EPOCHS):
    model.train()
    for x, y in train_dl:
        x, y = x.to(device), y.to(device)
        optimizer.zero_grad()
        out = model(x)
        loss = dice(out, y) + ce(out, y)
        loss.backward()
        optimizer.step()

    miou = iou(val_dl).nanmean().item()
    print(f"{epoch + 1:3d}  loss {loss.item():.3f}  val mIoU {miou:.3f}")
    if miou > best:
        best = miou
        torch.save(model.state_dict(), {{"unet.pt"}})
```

## 5. Evaluate

### Score each class on the test set
verb: evaluate
search: test, per class
```
model.load_state_dict(torch.load({{"unet.pt"}}))
for name, value in zip(CLASSES, iou(test_dl)):
    print(f"{name:12s} {value:.3f}")
```
Look at the classes one by one: a good mean can hide a class never found.

### Compare a prediction with the truth
verb: plot
search: imshow, mask, overlay
```
x, y = next(iter(test_dl))
with torch.no_grad():
    pred = model(x.to(device)).argmax(1).cpu()
fig, axes = plt.subplots(1, 3, figsize=(12, 4))
axes[0].imshow(x[0].permute(1, 2, 0).numpy() * STD + MEAN)
for ax, m in zip(axes[1:], (y[0], pred[0])):
    ax.imshow(m, vmin=0, vmax=len(CLASSES) - 1)
plt.show()
```

## 6. Use

### Save the mask of a new image
verb: run
search: inference, predict, new tile
```
img = np.array(Image.open({{"new.png"}}).convert("RGB"))
x = torch.tensor((img / 255 - MEAN) / STD, dtype=torch.float32).permute(2, 0, 1)
with torch.no_grad():
    mask = model(x.unsqueeze(0).to(device)).argmax(1)[0].cpu().numpy()
Image.fromarray(mask.astype("uint8")).save({{"new_mask.png"}})
```
