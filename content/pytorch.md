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
search: from_numpy, numpy, item, tolist, detach, cpu, take values out
```
{{t}} = torch.from_numpy({{a}})        # shares memory with a
{{a}} = {{t}}.detach().cpu().numpy()   # for plotting or saving
{{loss}}.item()                        # one number
{{t}}.tolist()
```

### Change the shape
verb: transform
search: view, reshape, permute, transpose, unsqueeze, squeeze, flatten, dimensions
```
{{t}}.reshape({{b}}, -1)
{{t}}.permute(0, 3, 1, 2)      # (N, H, W, C) to (N, C, H, W)
{{t}}.transpose(1, 2)          # swaps two dimensions
{{t}}.unsqueeze(0)             # adds a dimension in front
{{t}}.squeeze(0)               # removes it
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
arg: dim = the dimension that disappears: `0` is the first, `-1` the last
arg: keepdim = `True` leaves it with length 1 instead, so the shapes still match

### Sort and take the highest values
verb: sort
search: sort, topk, argsort
```
values, indices = torch.sort({{t}}, dim=-1, descending=True)
values, indices = torch.topk({{t}}, k={{5}}, dim=-1)
```

### Multiply matrices and vectors
verb: compute
search: matmul, mm, mv, dot, einsum, bmm
```
{{A}} @ {{B}}                     # same as torch.matmul
torch.mv({{A}}, {{v}})
torch.dot({{v}}, {{w}})           # 1-D only
torch.bmm({{A3}}, {{B3}})         # batch of matrices
torch.einsum("bik,bjk->bij", {{q}}, {{k}})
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

## Autograd

### Compute gradients automatically
verb: compute
search: requires_grad, backward, grad, derivative
```
x = torch.tensor({{2.0}}, requires_grad=True)
y = {{x ** 3 + 2 * x}}
y.backward()
x.grad              # dy/dx
g, = torch.autograd.grad({{(x ** 2).sum()}}, x)
```
Gradients add up: reset them before the next `backward`.

### Switch off gradient tracking
verb: configure
search: no_grad, inference_mode, detach, requires_grad_
```
with torch.no_grad():             # or torch.inference_mode()
    out = {{model}}({{x}})
{{h}} = {{h}}.detach()            # cut the graph, e.g. RNN state
{{p}}.requires_grad_(False)
```

### Do gradient descent by hand
verb: train
search: manual gradient descent, perceptron, linear regression
```
w = torch.randn({{n}}, requires_grad=True)
for step in range({{1000}}):
    loss = (({{X}} @ w - {{y}}) ** 2).mean()
    loss.backward()
    with torch.no_grad():
        w -= {{0.01}} * w.grad
    w.grad.zero_()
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
arg: batch_size = how many examples per step; lower it if the GPU runs out of memory
arg: shuffle = `True` changes the order at every epoch
arg: num_workers = how many processes load data in parallel; `0` uses the main one
arg: pin_memory = `True` speeds up the copy from memory to the GPU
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

### Download a ready-made image dataset
verb: load
search: torchvision, datasets, MNIST, FashionMNIST, CIFAR10
```
from torchvision import datasets, transforms
tf = transforms.Compose([transforms.ToTensor(),
                         transforms.Normalize((0.5,), (0.5,))])
train_ds = datasets.{{MNIST}}({{"data"}}, train=True, download=True, transform=tf)
test_ds = datasets.{{MNIST}}({{"data"}}, train=False, download=True, transform=tf)
```
For RGB give three values: `Normalize((0.5,) * 3, (0.5,) * 3)`.

### Augment training images
verb: transform
search: augmentation, flip, crop, rotation, ColorJitter
```
train_tf = transforms.Compose([
    transforms.RandomResizedCrop({{224}}),
    transforms.RandomHorizontalFlip(),
    transforms.RandomRotation({{10}}),
    transforms.ColorJitter(0.2, 0.2),
    transforms.ToTensor(),
])
```
Augment only the training set.

### Augment an image together with its mask
verb: transform
search: albumentations, segmentation, Compose, ToTensorV2
```
# pip install albumentations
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
The image is a NumPy array (H, W, 3): the mask gets the same flips and rotations, but not the colour changes.

### Batch sequences of different length
verb: combine
search: pad_sequence, collate_fn, padding, variable length
```
from torch.nn.utils.rnn import pad_sequence
def collate(batch):
    seqs, labels = zip(*batch)
    lengths = torch.tensor([len(s) for s in seqs])
    x = pad_sequence(seqs, batch_first=True, padding_value={{0}})
    return x, torch.tensor(labels), lengths

loader = DataLoader({{ds}}, batch_size={{32}}, collate_fn=collate)
```

### Cut a time series into windows
verb: transform
search: sliding window, forecasting, sequence
```
def windows(series, length, horizon=1):
    X = [series[i:i + length] for i in range(len(series) - length - horizon + 1)]
    y = [series[i + length + horizon - 1] for i in range(len(X))]
    return torch.stack(X), torch.stack(y)

X, y = windows({{series}}, length={{24}})
```
Split by time, not at random, and scale with training statistics only.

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
arg: kernel_size = the side of the window that slides over the image, in pixels
arg: padding = pixels added around the edge; `1` with a kernel of 3 keeps the size

### Choose the loss function
verb: define
search: loss, criterion, CrossEntropyLoss, BCEWithLogitsLoss, MSELoss
```
nn.CrossEntropyLoss()        # classes: logits (N, C), long labels (N,)
nn.BCEWithLogitsLoss()       # binary or multi-label: float labels
nn.MSELoss()                 # regression
```
`CrossEntropyLoss` wants logits: no softmax in the last layer.

### Give rare classes more weight
verb: configure
search: class imbalance, unbalanced, weight, WeightedRandomSampler, pos_weight
```
counts = torch.bincount({{labels}})
nn.CrossEntropyLoss(weight=(len({{labels}}) / (len(counts) * counts)).to(device))
```
For a binary problem: `nn.BCEWithLogitsLoss(pos_weight=negatives / positives)`.

### Start from a pretrained model
verb: load
search: torchvision, resnet, pretrained, fine-tuning
```
from torchvision import models
m = models.resnet18(weights="DEFAULT")
m.fc = nn.Linear(m.fc.in_features, {{n_classes}})
```

### Build a U-Net for segmentation
verb: define
search: segmentation_models_pytorch, smp, Unet, DiceLoss, pretrained encoder
```
# pip install segmentation-models-pytorch
import segmentation_models_pytorch as smp
model = smp.Unet(encoder_name={{"resnet34"}}, encoder_weights="imagenet",
                 in_channels=3, classes={{1}})
dice = smp.losses.DiceLoss(mode="binary")
bce = nn.BCEWithLogitsLoss()
logits = model({{x}})
loss = dice(logits, {{y}}) + bce(logits, {{y}})        # y: (B, 1, H, W), float
```
Height and width must be multiples of 32.

### Freeze part of the model
verb: configure
search: requires_grad, freeze
```
for p in {{model.backbone}}.parameters():
    p.requires_grad = False
```

### Use a pretrained network to extract features
verb: compute
search: embedding, feature extractor, Identity, backbone, resnet
```
{{m}}.fc = nn.Identity()         # removes the last layer of a ResNet
{{m}}.eval()
with torch.no_grad():
    features = {{m}}({{images}})      # (N, 512) for resnet18
```
Good input for a scikit-learn classifier when there are few images.

### Count the parameters
verb: count
search: numel, parameters
```
sum(p.numel() for p in {{model}}.parameters() if p.requires_grad)
```

### Add dropout and normalisation
verb: define
search: Dropout, BatchNorm, LayerNorm, regularisation
```
nn.Sequential(
    nn.Linear({{in_f}}, {{128}}),
    nn.BatchNorm1d({{128}}),      # LayerNorm for sequences
    nn.ReLU(),
    nn.Dropout({{0.3}}),
    nn.Linear({{128}}, {{n_classes}}),
)
```
`model.train()` and `model.eval()` switch both on and off.

### Define a residual block
verb: define
search: ResNet, skip connection
```
class Residual(nn.Module):
    def __init__(self, ch):
        super().__init__()
        self.body = nn.Sequential(
            nn.Conv2d(ch, ch, 3, padding=1), nn.BatchNorm2d(ch), nn.ReLU(),
            nn.Conv2d(ch, ch, 3, padding=1), nn.BatchNorm2d(ch))

    def forward(self, x):
        return torch.relu(x + self.body(x))
```

### Initialise weights and add your own parameter
verb: configure
search: init, xavier, kaiming, nn.Parameter, apply
```
def init_weights(m):
    if isinstance(m, nn.Linear):
        nn.init.xavier_uniform_(m.weight)     # or kaiming_normal_ for ReLU
        nn.init.zeros_(m.bias)
{{model}}.apply(init_weights)
# in __init__:  self.scale = nn.Parameter(torch.ones({{1}}))   gets trained too
```

### Check layer output shapes
verb: inspect
search: torchinfo, torchsummary, summary, parameters
```
from torchinfo import summary          # pip install torchinfo
summary({{model}}, input_size=({{1}}, {{3}}, {{224}}, {{224}}))
```
`input_size` includes the batch.

## Sequences and text

### Turn token ids into vectors
verb: define
search: Embedding, padding_idx, vocabulary, pretrained embeddings
```
emb = nn.Embedding({{vocab_size}}, {{128}}, padding_idx={{0}})
vectors = emb({{ids}})                       # (B, T) to (B, T, 128)
nn.Embedding.from_pretrained({{weights}}, freeze=True)
```
arg: padding_idx = the id used for padding; its vector stays at zero and is not trained
arg: freeze = `True` keeps the ready-made vectors fixed during training

### Run an LSTM or GRU
verb: define
search: LSTM, GRU, RNN, hidden state, bidirectional
```
class SeqClassifier(nn.Module):
    def __init__(self, vocab, dim, hidden, n_classes):
        super().__init__()
        self.emb = nn.Embedding(vocab, dim, padding_idx=0)
        self.rnn = nn.LSTM(dim, hidden, num_layers=1, batch_first=True)
        self.head = nn.Linear(hidden, n_classes)

    def forward(self, x):                       # (B, T)
        out, (h, c) = self.rnn(self.emb(x))     # out: (B, T, hidden)
        return self.head(h[-1])                 # last state of the top layer
```
arg: hidden = how many numbers the network remembers at each step
arg: num_layers = how many LSTMs are stacked on top of each other
arg: batch_first = `True` means the input is `(batch, time, features)`
`nn.GRU` returns `out, h`. With padding use `pack_padded_sequence` so `h` is the real last step.

### Use attention
verb: define
search: MultiheadAttention, self-attention, scaled dot product
```
import torch.nn.functional as F
att = nn.MultiheadAttention({{128}}, num_heads={{4}}, batch_first=True)
out, weights = att(x, x, x, key_padding_mask={{ids}} == 0)      # 0 = padding

F.scaled_dot_product_attention({{q}}, {{k}}, {{v}}, is_causal=True)
```
arg: num_heads = how many attentions run in parallel; it must divide 128 exactly
arg: batch_first = `True` means the input is `(batch, time, features)`
arg: key_padding_mask = `True` marks the padding positions to ignore
arg: is_causal = `True` lets each position see only itself and the ones before

### Encode sequences with a Transformer
verb: define
search: TransformerEncoder, positional encoding
```
layer = nn.TransformerEncoderLayer(d_model={{128}}, nhead={{4}}, dim_feedforward=512,
                                   dropout=0.1, batch_first=True)
encoder = nn.TransformerEncoder(layer, num_layers={{2}})
pos = nn.Embedding({{max_len}}, {{128}})
h = emb(ids) + pos(torch.arange(ids.size(1), device=ids.device))
out = encoder(h, src_key_padding_mask=ids == 0)
```
arg: d_model = the length of the vector of each token
arg: nhead = how many attentions run in parallel; it must divide `d_model` exactly
arg: dim_feedforward = the width of the layer inside each block, often 4 times `d_model`
arg: dropout = the share of values switched off at random in training, against overfitting

### Hide future tokens
verb: define
search: causal mask, tril, GPT, language model
```
T = {{x}}.size(1)
mask = torch.tril(torch.ones(T, T, dtype=torch.bool, device={{x}}.device))
scores = {{scores}}.masked_fill(~mask, float("-inf"))
weights = scores.softmax(dim=-1)
```
Next-token loss: `F.cross_entropy(logits[:, :-1].flatten(0, 1), ids[:, 1:].flatten())`.

### Generate text one token at a time
verb: run
search: sampling, temperature, top-k, multinomial, autoregressive
```
@torch.no_grad()
def generate(model, ids, n_new, temperature=1.0, k=50):
    model.eval()
    for _ in range(n_new):
        logits = model(ids)[:, -1, :] / temperature
        top, _ = logits.topk(min(k, logits.size(-1)))
        logits[logits < top[:, [-1]]] = float("-inf")
        nxt = torch.multinomial(logits.softmax(-1), 1)
        ids = torch.cat([ids, nxt], dim=1)
    return ids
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
arg: lr = the size of each step; too large diverges, too small is slow
arg: weight_decay = how much to pull the weights towards zero, against overfitting
arg: T_max = how many `scheduler.step()` calls it takes to reach the lowest `lr`

### Clip the gradient norm
verb: train
search: clip_grad_norm_, exploding gradients
```
loss.backward()
torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm={{1.0}})
optimizer.step()
```

### Train in mixed precision
verb: train
search: amp, autocast, bfloat16, GradScaler, float16, faster, memory
```
optimizer.zero_grad()
with torch.autocast("cuda", dtype=torch.bfloat16):
    loss = criterion(model(x), y)
loss.backward()
optimizer.step()
```
Faster, and about half the memory. GPUs older than 2020 have no `bfloat16`: use `float16` with `torch.amp.GradScaler`.

### Train with a larger batch than fits in memory
verb: train
search: gradient accumulation, out of memory, effective batch
```
for i, (x, y) in enumerate({{loader}}):
    loss = criterion(model(x.to(device)), y.to(device)) / {{4}}
    loss.backward()                  # gradients add up
    if (i + 1) % {{4}} == 0:
        optimizer.step()
        optimizer.zero_grad()
```
Four batches of 8 give the gradient of one batch of 32.

### Make training faster
verb: configure
search: torch.compile, speed, matmul precision, num_workers
```
torch.set_float32_matmul_precision("high")
{{model}} = torch.compile({{model}})      # the first batches are slow
```
If the GPU usage in `nvidia-smi` keeps dropping, the data is the bottleneck: raise `num_workers`.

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

### Score a segmentation mask
verb: evaluate
search: Dice, IoU, Jaccard, segmentation
```
pred = torch.sigmoid({{logits}}) > 0.5
true = {{y}} > 0.5
inter = (pred & true).sum().item()
dice = 2 * inter / (pred.sum().item() + true.sum().item() + 1e-8)
iou = inter / ((pred | true).sum().item() + 1e-8)
```

## Generative models

### Write the sampling step and loss of a VAE
verb: train
search: variational autoencoder, reparameterization, KL divergence, ELBO
```
import torch.nn.functional as F
mu, logvar = {{encoder}}(x).chunk(2, dim=1)
z = mu + torch.randn_like(mu) * torch.exp(0.5 * logvar)
x_hat = {{decoder}}(z)                       # sigmoid output, x in [0, 1]
recon = F.binary_cross_entropy(x_hat, x, reduction="sum")
kl = -0.5 * torch.sum(1 + logvar - mu.pow(2) - logvar.exp())
loss = (recon + kl) / x.size(0)
```
New samples: `decoder(torch.randn(n, latent_dim))`.

### Write one training step of a GAN
verb: train
search: generator, discriminator, adversarial, DCGAN
```
bce = nn.BCEWithLogitsLoss()
z = torch.randn(real.size(0), {{latent}}, device=real.device)
fake = {{G}}(z)

opt_D.zero_grad()
d_real, d_fake = {{D}}(real), {{D}}(fake.detach())
loss_D = bce(d_real, torch.ones_like(d_real)) + bce(d_fake, torch.zeros_like(d_fake))
loss_D.backward(); opt_D.step()

opt_G.zero_grad()
out = {{D}}(fake)
loss_G = bce(out, torch.ones_like(out))
loss_G.backward(); opt_G.step()
```

### Upsample with transposed convolutions
verb: define
search: ConvTranspose2d, decoder, Unflatten, Upsample
```
nn.Sequential(
    nn.Linear({{latent}}, 128 * 7 * 7), nn.ReLU(),
    nn.Unflatten(1, (128, 7, 7)),
    nn.ConvTranspose2d(128, 64, 4, stride=2, padding=1), nn.ReLU(),   # 14 x 14
    nn.ConvTranspose2d(64, 1, 4, stride=2, padding=1), nn.Sigmoid(),  # 28 x 28
)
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
