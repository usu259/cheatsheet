# LSTM

## 1. Set up

### Import and set the constants
verb: configure
search: lstm, gru, rnn, time series, forecasting, sequence, pytorch, workflow
```
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import torch
import torch.nn as nn
from torch.utils.data import DataLoader, TensorDataset

COLUMNS = {{["load", "temperature"]}}      # the first one is the one to predict
WINDOW = {{48}}         # past steps the model sees
HORIZON = {{12}}        # future steps it predicts
BATCH = {{64}}
EPOCHS = {{100}}
PATIENCE = {{10}}
LR = {{1e-3}}

torch.manual_seed(0)
device = "cuda" if torch.cuda.is_available() else "cpu"
```

## 2. Data

### Load the series and split it by time
verb: load
search: read_csv, chronological split, scale, leakage
```
df = pd.read_csv({{"series.csv"}}, parse_dates=[{{"time"}}], index_col={{"time"}}).sort_index()
values = df[COLUMNS].interpolate().to_numpy("float32")

a, b = int(0.7 * len(values)), int(0.85 * len(values))      # train | validation | test
mean, std = values[:a].mean(0), values[:a].std(0)           # from the training part only
scaled = (values - mean) / std
```
Never split a time series at random: the model would see the future. The steps must be regular: if some are missing, `df.resample("1h").mean()` first.

### Cut the series into windows
verb: transform
search: sliding window, sequences, DataLoader, TensorDataset
```
def make_loader(part, shuffle=False):
    starts = range(len(part) - WINDOW - HORIZON + 1)
    X = np.stack([part[i:i + WINDOW] for i in starts])                             # (N, WINDOW, columns)
    y = np.stack([part[i + WINDOW:i + WINDOW + HORIZON, 0] for i in starts])       # (N, HORIZON)
    return DataLoader(TensorDataset(torch.tensor(X), torch.tensor(y)), BATCH, shuffle=shuffle)

train_dl = make_loader(scaled[:a], shuffle=True)
val_dl = make_loader(scaled[a - WINDOW:b])        # the first window looks back into the training part
test_dl = make_loader(scaled[b - WINDOW:])
```

## 3. Model

### Define the network
verb: define
search: nn.LSTM, hidden state, batch_first, Linear
```
class Forecaster(nn.Module):
    def __init__(self, hidden={{64}}):
        super().__init__()
        self.lstm = nn.LSTM(len(COLUMNS), hidden, batch_first=True)
        self.head = nn.Linear(hidden, HORIZON)

    def forward(self, x):                  # (B, WINDOW, columns)
        _, (h, _) = self.lstm(x)
        return self.head(h[-1])            # last hidden state to (B, HORIZON)

model = Forecaster().to(device)
criterion = nn.MSELoss()
optimizer = torch.optim.AdamW(model.parameters(), lr=LR)
```
To classify whole sequences: `nn.Linear(hidden, n_classes)` and `CrossEntropyLoss`.

## 4. Train

### Predict a whole loader
verb: run
search: eval, no_grad, predictions
```
def predict(loader):
    model.eval()
    with torch.no_grad():
        pred = torch.cat([model(x.to(device)).cpu() for x, _ in loader])
    return pred, torch.cat([y for _, y in loader])
```

### Train until validation stops improving
verb: train
search: training loop, early stopping, patience, clip_grad_norm_
```
history, best, wait = [], float("inf"), 0
for epoch in range(EPOCHS):
    model.train()
    train_loss = 0
    for x, y in train_dl:
        optimizer.zero_grad()
        loss = criterion(model(x.to(device)), y.to(device))
        loss.backward()
        nn.utils.clip_grad_norm_(model.parameters(), 1.0)      # LSTM gradients can explode
        optimizer.step()
        train_loss += loss.item() / len(train_dl)

    val_loss = criterion(*predict(val_dl)).item()
    history.append((train_loss, val_loss))
    print(f"{epoch + 1:3d}  train {train_loss:.3f}  val {val_loss:.3f}")
    if val_loss < best:
        best, wait = val_loss, 0
        torch.save(model.state_dict(), {{"lstm.pt"}})
    else:
        wait += 1
        if wait == PATIENCE:
            break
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

## 5. Evaluate

### Compare with a forecast that repeats the last value
verb: evaluate
search: MAE, baseline, naive forecast, persistence
```
model.load_state_dict(torch.load({{"lstm.pt"}}))
pred, true = predict(test_dl)
last = torch.cat([x[:, -1:, 0] for x, _ in test_dl])
print("MAE model:   ", (pred - true).abs().mean().item() * std[0])      # in the original units
print("MAE baseline:", (last - true).abs().mean().item() * std[0])
```
If the model does not beat the baseline it has learnt nothing. With a daily cycle, also compare with the value 24 hours before.

### Plot forecasts against the truth
verb: plot
search: actual, predicted, test
```
plt.plot(true[:300, 0] * std[0] + mean[0], label="true")
plt.plot(pred[:300, 0] * std[0] + mean[0], label="forecast, one step ahead")
plt.legend()
plt.show()
```

## 6. Use

### Forecast the steps after the end of the series
verb: run
search: inference, future, next steps
```
x = torch.tensor(scaled[-WINDOW:]).unsqueeze(0).to(device)
model.eval()
with torch.no_grad():
    future = model(x)[0].cpu().numpy() * std[0] + mean[0]
print(future)
```
