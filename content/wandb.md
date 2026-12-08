# Weights & Biases

## Set up

### Install and log in
verb: configure
search: pip, API key, offline
```
pip install wandb
wandb login
wandb offline          # record without sending
wandb sync wandb/offline-run-*
```

## Track a run

### Start a run with its configuration
verb: run
search: init, project, config, finish
```
import wandb
run = wandb.init(project={{"my-project"}}, name={{"baseline"}},
                 config={"lr": {{1e-3}}, "batch_size": {{64}}, "epochs": {{10}}})
cfg = wandb.config
...
wandb.finish()
```

### Log metrics
verb: save
search: log, step, summary
```
for epoch in range(cfg.epochs):
    wandb.log({"train/loss": {{train_loss}}, "val/loss": {{val_loss}}, "epoch": epoch})
wandb.run.summary["best_val"] = {{best}}
```

### Log images, tables and gradients
verb: save
search: Image, Table, watch, histogram
```
wandb.log({"examples": [wandb.Image(img, caption=str(lbl)) for img, lbl in {{samples}}]})
wandb.log({"preds": wandb.Table(dataframe={{df}})})
wandb.watch({{model}}, log="all", log_freq=100)      # gradients and weights
```

### Version a model file
verb: save
search: Artifact, log_artifact
```
art = wandb.Artifact({{"model"}}, type="model")
art.add_file({{"model.pt"}})
wandb.log_artifact(art)
```

## Tune

### Search hyperparameters with a sweep
verb: train
search: sweep, agent, bayes, grid, random
```
sweep_cfg = {
    "method": "bayes",                       # grid, random
    "metric": {"name": "val/loss", "goal": "minimize"},
    "parameters": {
        "lr": {"min": 1e-5, "max": 1e-2, "distribution": "log_uniform_values"},
        "batch_size": {"values": [32, 64, 128]},
    },
}
def train():
    with wandb.init():
        cfg = wandb.config
        ...

sweep_id = wandb.sweep(sweep_cfg, project={{"my-project"}})
wandb.agent(sweep_id, function=train, count={{20}})
```
