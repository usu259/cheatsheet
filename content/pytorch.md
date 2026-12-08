# PyTorch

## Tensors

### Create a tensor
verb: create
search: tensor, zeros, randn, arange
```
import torch
torch.tensor([[1., 2.], [3., 4.]])
torch.zeros({{3}}, {{4}})
torch.randn({{2}}, {{3}})
torch.arange({{10}})
torch.zeros_like({{t}})
```

### Go between NumPy and PyTorch
verb: transform
search: from_numpy, numpy, item, detach, cpu
```
{{t}} = torch.from_numpy({{a}})            # shares memory with a
{{a}} = {{t}}.detach().cpu().numpy()
{{t}}.item()                           # one-element tensor to a number
```

### Change the shape
verb: transform
search: view, reshape, permute, unsqueeze, squeeze, flatten
```
{{t}}.reshape({{b}}, -1)
{{t}}.permute(0, 3, 1, 2)      # from (N, H, W, C) to (N, C, H, W)
{{t}}.unsqueeze(0)             # adds a dimension in front
{{t}}.squeeze(1)
{{t}}.flatten(1)               # keeps the batch, flattens the rest
```

### Change the type of the values
verb: transform
search: float, long, dtype
```
{{t}}.float()        # float32
{{t}}.long()         # int64, for labels
{{t}}.to(torch.float16)
```

### Join tensors
verb: combine
search: cat, stack, concatenate
```
torch.cat([{{a}}, {{b}}], dim=0)      # along a dimension that already exists
torch.stack([{{a}}, {{b}}], dim=0)    # creates a new dimension
```

### Filter and replace with a condition
verb: filter
search: mask, where, clamp
```
{{t}}[{{t}} > {{0}}]
torch.where({{t}} > {{0}}, {{t}}, {{0.0}})
{{t}}.clamp(min={{0}}, max={{1}})
```

### Summarise along a dimension
verb: aggregate
search: sum, mean, max, argmax, dim, keepdim
```
{{t}}.sum(dim=1)
{{t}}.mean(dim=0, keepdim=True)
values, indices = {{t}}.max(dim=1)
{{t}}.argmax(dim=1)
```

### Sort and take the highest values
verb: sort
search: sort, topk, argsort
```
values, indices = torch.sort({{t}}, dim=-1, descending=True)
values, indices = torch.topk({{t}}, k={{5}}, dim=-1)
```

## Device

### Choose between GPU and CPU
verb: configure
search: device, cuda, to
```
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
{{model}}.to(device)
{{x}} = {{x}}.to(device)
```
`model.to()` changes the model in place; a tensor has to be reassigned.

### Check which GPUs are there
verb: inspect
search: cuda, is_available, device_count
```
torch.cuda.is_available()
torch.cuda.device_count()
torch.cuda.get_device_name(0)
```

### Make an experiment reproducible
verb: configure
search: seed, manual_seed, deterministic
```
import random, numpy as np
random.seed({{0}})
np.random.seed({{0}})
torch.manual_seed({{0}})
```

### Train in mixed precision
verb: train
search: amp, autocast, GradScaler, float16
```
scaler = torch.amp.GradScaler("cuda")
with torch.autocast("cuda", dtype=torch.float16):
    loss = criterion(model(x), y)
scaler.scale(loss).backward()
scaler.step(optimizer)
scaler.update()
```

## Data

### Define a dataset
verb: define
search: Dataset, __getitem__, __len__
```
from torch.utils.data import Dataset, DataLoader

class {{MyDataset}}(Dataset):
    def __init__(self, X, y):
        self.X, self.y = X, y

    def __len__(self):
        return len(self.X)

    def __getitem__(self, i):
        return self.X[i], self.y[i]
```

### Create a dataset from tensors already in memory
verb: create
search: TensorDataset
```
from torch.utils.data import TensorDataset
ds = TensorDataset({{X}}, {{y}})
```

### Load data in batches
verb: load
search: DataLoader, batch_size, shuffle, num_workers
```
loader = DataLoader({{ds}}, batch_size={{32}}, shuffle=True,
                    num_workers={{4}}, pin_memory=True)
```
`shuffle=True` for training only. On Windows, with `num_workers > 0`, the code must sit under `if __name__ == "__main__":`.

### Split into training and validation
verb: select
search: random_split, train, val
```
from torch.utils.data import random_split
train, val = random_split({{ds}}, [{{0.8}}, {{0.2}}],
                          generator=torch.Generator().manual_seed(0))
```

### Prepare images
verb: transform
search: torchvision, transforms, Normalize, augmentation
```
from torchvision import transforms
tf = transforms.Compose([
    transforms.Resize({{256}}),
    transforms.CenterCrop({{224}}),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406],
                         std=[0.229, 0.224, 0.225]),
])
```

### Look at one batch
verb: inspect
search: next, iter, shape
```
x, y = next(iter({{loader}}))
x.shape, x.dtype, y[:8]
```

## Define a model

### Define a network
verb: define
search: nn.Module, forward, Sequential, Linear
```
import torch.nn as nn

class {{Net}}(nn.Module):
    def __init__(self, d_in, d_hid, d_out):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(d_in, d_hid), nn.ReLU(),
            nn.Linear(d_hid, d_out),
        )

    def forward(self, x):
        return self.net(x)
```

### Define a convolutional block
verb: define
search: Conv2d, BatchNorm2d, MaxPool2d, CNN
```
nn.Sequential(
    nn.Conv2d({{c_in}}, {{c_out}}, kernel_size=3, padding=1),
    nn.BatchNorm2d({{c_out}}),
    nn.ReLU(),
    nn.MaxPool2d(2),
)
```

### Choose the loss function
verb: define
search: loss, CrossEntropyLoss, BCEWithLogitsLoss, MSELoss
```
nn.CrossEntropyLoss()        # classes: logits (N, C), long labels (N,)
nn.BCEWithLogitsLoss()       # binary or multi-label: float labels
nn.MSELoss()                 # regression
```
`CrossEntropyLoss` wants logits: no softmax in the last layer.

### Start from a pretrained model
verb: load
search: torchvision, resnet, pretrained, fine-tuning
```
from torchvision import models
m = models.resnet18(weights="DEFAULT")
m.fc = nn.Linear(m.fc.in_features, {{n_classes}})
```

### Freeze part of the model
verb: configure
search: requires_grad, freeze
```
for p in {{model.backbone}}.parameters():
    p.requires_grad = False
```

### Count the parameters
verb: count
search: numel, parameters
```
sum(p.numel() for p in {{model}}.parameters() if p.requires_grad)
```

## Train

### Write the training loop for one epoch
verb: train
search: train, backward, zero_grad, step
```
model.train()
for x, y in {{loader}}:
    x, y = x.to(device), y.to(device)
    optimizer.zero_grad()
    loss = criterion(model(x), y)
    loss.backward()
    optimizer.step()
```

### Create the optimizer and scheduler
verb: configure
search: AdamW, SGD, lr, scheduler, CosineAnnealingLR
```
optimizer = torch.optim.AdamW(model.parameters(), lr={{1e-3}}, weight_decay={{1e-2}})
scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max={{epochs}})
...
scheduler.step()       # once per epoch, after optimizer.step()
```

### Clip the gradient norm
verb: train
search: clip_grad_norm_, exploding gradients
```
loss.backward()
torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm={{1.0}})
optimizer.step()
```

### Stop when validation stops improving
verb: train
search: early stopping, best model, patience
```
best, wait = float("inf"), 0
for epoch in range({{epochs}}):
    ...
    if val_loss < best:
        best, wait = val_loss, 0
        torch.save(model.state_dict(), {{"best.pt"}})
    else:
        wait += 1
        if wait >= {{patience}}:
            break
```

### Log metrics during training
verb: evaluate
search: tensorboard, SummaryWriter, add_scalar, log
```
from torch.utils.tensorboard import SummaryWriter
writer = SummaryWriter({{"runs/exp1"}})
writer.add_scalar({{"loss/train"}}, loss.item(), {{step}})
```
To view them: `tensorboard --logdir runs`.

## Evaluate

### Write the evaluation loop
verb: evaluate
search: eval, no_grad, accuracy
```
model.eval()
correct = total = 0
with torch.no_grad():
    for x, y in {{loader}}:
        x, y = x.to(device), y.to(device)
        pred = model(x).argmax(dim=1)
        correct += (pred == y).sum().item()
        total += len(y)
print(correct / total)
```
`model.eval()` turns off dropout and freezes batch norm; `no_grad` skips computing gradients.

### Turn logits into probabilities
verb: compute
search: softmax, sigmoid
```
torch.softmax({{logits}}, dim=1)
torch.sigmoid({{logits}})
```

### Collect every prediction for the metrics
verb: evaluate
search: sklearn, predictions, cat
```
preds, targets = [], []
with torch.no_grad():
    for x, y in {{loader}}:
        preds.append(model(x.to(device)).argmax(dim=1).cpu())
        targets.append(y)
y_pred, y_true = torch.cat(preds).numpy(), torch.cat(targets).numpy()
```

## Save and load

### Save and reload the weights
verb: save
search: state_dict, save, load, load_state_dict
```
torch.save(model.state_dict(), {{"weights.pt"}})

model.load_state_dict(torch.load({{"weights.pt"}}, map_location=device))
model.eval()
```

### Save a checkpoint to resume from
verb: save
search: checkpoint, resume, optimizer
```
torch.save({"epoch": epoch,
            "model": model.state_dict(),
            "optimizer": optimizer.state_dict()}, {{"ckpt.pt"}})

ckpt = torch.load({{"ckpt.pt"}}, map_location=device)
model.load_state_dict(ckpt["model"])
optimizer.load_state_dict(ckpt["optimizer"])
```

## Diagnose

### Check that the model can learn a single batch
verb: check
search: overfit, debug, sanity check
```
x, y = next(iter({{loader}}))
x, y = x.to(device), y.to(device)
for _ in range({{200}}):
    optimizer.zero_grad()
    loss = criterion(model(x), y)
    loss.backward()
    optimizer.step()
print(loss.item())
```
If the loss does not go towards zero, the problem is in the model or the data, not the hyperparameters.

### Check the gradient norms
verb: inspect
search: grad, named_parameters, vanishing
```
for name, p in model.named_parameters():
    if p.grad is not None:
        print(name, p.grad.norm().item())
```

### Check GPU memory
verb: inspect
search: memory_allocated, out of memory, OOM, empty_cache
```
torch.cuda.memory_allocated() / 1e9         # GB in use now
torch.cuda.max_memory_allocated() / 1e9     # peak
torch.cuda.empty_cache()
```

### Find where the NaNs come from
verb: find
search: isnan, detect_anomaly, inf
```
torch.isnan({{t}}).any()
torch.autograd.set_detect_anomaly(True)     # slow: for debugging only
```
