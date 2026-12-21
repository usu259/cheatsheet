# CNN

## 1. Set up

### Import and set the constants
verb: configure
search: cnn, convolutional network, image classification, pytorch, workflow
```
import matplotlib.pyplot as plt
import torch
import torch.nn as nn
from PIL import Image
from sklearn.metrics import ConfusionMatrixDisplay, classification_report
from torch.utils.data import DataLoader
from torchvision import datasets, transforms

DATA = {{"data"}}        # data/train/cat/001.jpg, data/val/..., data/test/...
SIZE = {{64}}
BATCH = {{32}}
EPOCHS = {{30}}
LR = {{1e-3}}

torch.manual_seed(0)
device = "cuda" if torch.cuda.is_available() else "cpu"
```
Images still in one folder per class? `splitfolders.ratio("images", output="data", seed=0, ratio=(.7, .15, .15))` makes the three (`pip install split-folders`).

## 2. Data

### Load the images
verb: load
search: ImageFolder, DataLoader, transforms, augmentation
```
tf = transforms.Compose([
    transforms.Resize((SIZE, SIZE)),
    transforms.ToTensor(),
    transforms.Normalize([0.5] * 3, [0.5] * 3),
])
train_tf = transforms.Compose([transforms.RandomHorizontalFlip(), tf])

train_ds = datasets.ImageFolder(f"{DATA}/train", train_tf)
val_ds = datasets.ImageFolder(f"{DATA}/val", tf)
test_ds = datasets.ImageFolder(f"{DATA}/test", tf)
train_dl = DataLoader(train_ds, BATCH, shuffle=True)
val_dl = DataLoader(val_ds, BATCH)
test_dl = DataLoader(test_ds, BATCH)
classes = train_ds.classes
```
Augment the training set only, with changes that keep the class true (no flips for digits).

### Look at a batch
verb: check
search: imshow, shape, sanity check
```
x, y = next(iter(train_dl))
print(x.shape, len(train_ds), len(val_ds), len(test_ds))
plt.imshow(x[0].permute(1, 2, 0) * 0.5 + 0.5)
plt.title(classes[y[0]])
plt.show()
```

## 3. Model

### Define the network
verb: define
search: Conv2d, BatchNorm2d, MaxPool2d, Dropout
```
def block(c_in, c_out):
    return nn.Sequential(nn.Conv2d(c_in, c_out, 3, padding=1),
                         nn.BatchNorm2d(c_out), nn.ReLU(), nn.MaxPool2d(2))

model = nn.Sequential(
    block(3, 32), block(32, 64), block(64, 128),
    nn.AdaptiveAvgPool2d(1), nn.Flatten(),        # (B, 128) for any image size
    nn.Dropout({{0.3}}),
    nn.Linear(128, len(classes)),
).to(device)
```
Each block halves the image and widens the channels.

### Choose loss, optimizer and schedule
verb: configure
search: CrossEntropyLoss, AdamW, CosineAnnealingLR
```
criterion = nn.CrossEntropyLoss()
optimizer = torch.optim.AdamW(model.parameters(), lr=LR, weight_decay=1e-2)
scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=EPOCHS)
```

## 4. Train

### Measure loss and accuracy on a loader
verb: evaluate
search: eval, no_grad, validation
```
def evaluate(loader):
    model.eval()
    loss = correct = 0
    with torch.no_grad():
        for x, y in loader:
            x, y = x.to(device), y.to(device)
            out = model(x)
            loss += criterion(out, y).item() * len(y)
            correct += (out.argmax(1) == y).sum().item()
    return loss / len(loader.dataset), correct / len(loader.dataset)
```

### Train and keep the best epoch
verb: train
search: training loop, checkpoint, best model
```
history, best = [], float("inf")
for epoch in range(EPOCHS):
    model.train()
    train_loss = 0
    for x, y in train_dl:
        x, y = x.to(device), y.to(device)
        optimizer.zero_grad()
        loss = criterion(model(x), y)
        loss.backward()
        optimizer.step()
        train_loss += loss.item() * len(y) / len(train_ds)
    scheduler.step()

    val_loss, val_acc = evaluate(val_dl)
    history.append((train_loss, val_loss))
    print(f"{epoch + 1:3d}  train {train_loss:.3f}  val {val_loss:.3f}  acc {val_acc:.3f}")
    if val_loss < best:
        best = val_loss
        torch.save(model.state_dict(), {{"best.pt"}})
```

### Plot the curves
verb: plot
search: history, overfitting, loss curve
```
plt.plot(history, label=["train", "validation"])
plt.xlabel("epoch")
plt.ylabel("loss")
plt.legend()
plt.show()
```
Validation rises while training falls: more augmentation, dropout or data. Both stay high: a larger network, or another learning rate.

## 5. Evaluate

### Measure the best epoch on the test set
verb: evaluate
search: classification_report, confusion matrix, accuracy
```
model.load_state_dict(torch.load({{"best.pt"}}))
model.eval()
with torch.no_grad():
    y_pred = torch.cat([model(x.to(device)).argmax(1).cpu() for x, _ in test_dl])
print(classification_report(test_ds.targets, y_pred, target_names=classes))
ConfusionMatrixDisplay.from_predictions(test_ds.targets, y_pred, display_labels=classes)
plt.show()
```

## 6. Use

### Classify a new image
verb: run
search: inference, predict, softmax, PIL
```
img = tf(Image.open({{"new.jpg"}}).convert("RGB")).unsqueeze(0).to(device)
with torch.no_grad():
    probs = model(img).softmax(1)[0]
print(classes[probs.argmax()], round(probs.max().item(), 3))
```
