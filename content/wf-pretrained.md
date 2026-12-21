# Pretrained CNN

## 1. Set up

### Import and set the constants
verb: configure
search: transfer learning, fine-tuning, resnet, few images, pytorch, workflow
```
import matplotlib.pyplot as plt
import torch
import torch.nn as nn
from PIL import Image
from sklearn.metrics import classification_report
from torch.utils.data import DataLoader
from torchvision import datasets, models, transforms

DATA = {{"data"}}        # data/train/cat/001.jpg, data/val/..., data/test/...
BATCH = {{32}}

torch.manual_seed(0)
device = "cuda" if torch.cuda.is_available() else "cpu"
```
The first choice for photos: a few hundred images per class are often enough.

## 2. Data

### Load the images the way the network expects
verb: load
search: weights.transforms, ImageFolder, ImageNet
```
weights = models.ResNet18_Weights.DEFAULT
tf = weights.transforms()        # resize, crop and normalisation used in its training
train_tf = transforms.Compose([transforms.RandomHorizontalFlip(), tf])

train_ds = datasets.ImageFolder(f"{DATA}/train", train_tf)
val_ds = datasets.ImageFolder(f"{DATA}/val", tf)
test_ds = datasets.ImageFolder(f"{DATA}/test", tf)
train_dl = DataLoader(train_ds, BATCH, shuffle=True)
val_dl = DataLoader(val_ds, BATCH)
test_dl = DataLoader(test_ds, BATCH)
classes = train_ds.classes
```

## 3. Model

### Take the network and replace its last layer
verb: load
search: resnet18, fc, head
```
model = models.resnet18(weights=weights)
model.fc = nn.Linear(model.fc.in_features, len(classes))
model.to(device)
criterion = nn.CrossEntropyLoss()
```
Other networks call the last layer `classifier` or `heads`: check with `print(model)`.

## 4. Train

### Write the training as a function: it runs twice
verb: define
search: training loop, validation accuracy, best model
```
history = []        # validation accuracy of every epoch

def train(params, lr, epochs):
    optimizer = torch.optim.AdamW(params, lr=lr)
    for epoch in range(epochs):
        model.train()
        for x, y in train_dl:
            optimizer.zero_grad()
            loss = criterion(model(x.to(device)), y.to(device))
            loss.backward()
            optimizer.step()

        model.eval()
        with torch.no_grad():
            correct = sum((model(x.to(device)).argmax(1).cpu() == y).sum().item() for x, y in val_dl)
        history.append(correct / len(val_ds))
        print(f"{len(history):3d}  val acc {history[-1]:.3f}")
        if history[-1] == max(history):
            torch.save(model.state_dict(), {{"best.pt"}})
```

### Train the new layer, then everything slowly
verb: train
search: freeze, unfreeze, learning rate, fine-tune
```
model.requires_grad_(False)
model.fc.requires_grad_(True)
train(model.fc.parameters(), lr={{1e-3}}, epochs={{3}})

model.requires_grad_(True)
train(model.parameters(), lr={{1e-4}}, epochs={{10}})
```
A high learning rate in the second phase destroys what the network already knows.

## 5. Evaluate

### Measure the best epoch on the test set
verb: evaluate
search: classification_report, test
```
model.load_state_dict(torch.load({{"best.pt"}}))
model.eval()
with torch.no_grad():
    y_pred = torch.cat([model(x.to(device)).argmax(1).cpu() for x, _ in test_dl])
print(classification_report(test_ds.targets, y_pred, target_names=classes))
```

### Look at the mistakes
verb: inspect
search: errors, misclassified, wrong predictions
```
wrong = [i for i, t in enumerate(test_ds.targets) if y_pred[i] != t][:8]
fig, axes = plt.subplots(2, 4, figsize=(12, 6))
for ax, i in zip(axes.flat, wrong):
    path, true = test_ds.samples[i]
    ax.imshow(Image.open(path))
    ax.set_title(f"{classes[true]}, predicted {classes[y_pred[i]]}")
plt.show()
```
Often they are wrong labels, not wrong predictions.

## 6. Use

### Classify a new image
verb: run
search: inference, predict, softmax
```
img = tf(Image.open({{"new.jpg"}}).convert("RGB")).unsqueeze(0).to(device)
with torch.no_grad():
    probs = model(img).softmax(1)[0]
print(classes[probs.argmax()], round(probs.max().item(), 3))
```
