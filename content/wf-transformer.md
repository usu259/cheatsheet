# Transformer (text)

## 1. Set up

### Import and set the constants
verb: configure
search: bert, text classification, fine-tuning, hugging face, sentiment, workflow
```
# pip install transformers accelerate
import pandas as pd
from sklearn.metrics import classification_report, f1_score
from sklearn.model_selection import train_test_split
from transformers import (AutoModelForSequenceClassification, AutoTokenizer,
                          DataCollatorWithPadding, Trainer, TrainingArguments, pipeline)

MODEL = {{"distilbert-base-uncased"}}
```
Texts in several languages, Italian included: `"distilbert-base-multilingual-cased"`.

## 2. Data

### Load texts and labels and split them
verb: load
search: read_csv, train_test_split, label ids
```
df = pd.read_csv({{"texts.csv"}})[[{{"text"}}, {{"label"}}]]
df.columns = ["text", "name"]
names = sorted(df["name"].unique())
df["label"] = df["name"].map(names.index)

train_df, rest = train_test_split(df, test_size=0.3, stratify=df["label"], random_state=0)
val_df, test_df = train_test_split(rest, test_size=0.5, stratify=rest["label"], random_state=0)
```

### Turn the texts into tokens
verb: transform
search: tokenizer, truncation, input_ids
```
tok = AutoTokenizer.from_pretrained(MODEL)

def prepare(part):
    ids = tok(part["text"].tolist(), truncation=True, max_length={{256}})["input_ids"]
    return [{"input_ids": i, "label": y} for i, y in zip(ids, part["label"])]

train_ds, val_ds, test_ds = prepare(train_df), prepare(val_df), prepare(test_df)
```

## 3. Model

### Load the pretrained model with a new head
verb: load
search: AutoModelForSequenceClassification, id2label
```
model = AutoModelForSequenceClassification.from_pretrained(
    MODEL, num_labels=len(names),
    id2label=dict(enumerate(names)), label2id={n: i for i, n in enumerate(names)})
```
The warning about newly initialised weights is expected: that is the head you are about to train.

## 4. Train

### Fine-tune and keep the best epoch
verb: train
search: Trainer, TrainingArguments, compute_metrics
```
def metrics(p):
    return {"f1": f1_score(p.label_ids, p.predictions.argmax(-1), average="macro")}

args = TrainingArguments(
    {{"out"}}, num_train_epochs={{3}}, learning_rate={{2e-5}}, weight_decay=0.01,
    per_device_train_batch_size={{16}}, per_device_eval_batch_size=64,
    eval_strategy="epoch", save_strategy="epoch",
    load_best_model_at_end=True, metric_for_best_model="f1", report_to="none", seed=0)
trainer = Trainer(model, args, train_dataset=train_ds, eval_dataset=val_ds,
                  processing_class=tok, data_collator=DataCollatorWithPadding(tok),
                  compute_metrics=metrics)
trainer.train()
```
Out of memory: halve the batch size and set `gradient_accumulation_steps=2`.

## 5. Evaluate

### Measure it on the test set
verb: evaluate
search: classification_report, predict
```
out = trainer.predict(test_ds)
print(classification_report(out.label_ids, out.predictions.argmax(-1), target_names=names))
```
Compare with TF-IDF and logistic regression: on short texts it can come close, in seconds.

## 6. Use

### Save the model and classify new texts
verb: save
search: save_model, pipeline, inference
```
trainer.save_model({{"my-model"}})        # model and tokenizer
clf = pipeline("text-classification", {{"my-model"}})
print(clf([{{"What a great day"}}]))
```
