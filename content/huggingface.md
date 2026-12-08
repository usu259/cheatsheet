# Hugging Face

## Set up

### Install and log in
verb: configure
search: pip, transformers, datasets, evaluate, peft, trl, token
```
pip install transformers datasets evaluate accelerate peft trl
hf auth login              # older versions: huggingface-cli login
```

### Download a single file or a whole repository
verb: load
search: hf_hub_download, snapshot_download, HfApi
```
from huggingface_hub import hf_hub_download, snapshot_download
path = hf_hub_download(repo_id={{"bert-base-uncased"}}, filename={{"config.json"}})
folder = snapshot_download(repo_id={{"bert-base-uncased"}})
```

## Use a model

### Use a ready-made pipeline
verb: run
search: pipeline, sentiment, text generation, summarization, fill-mask
```
from transformers import pipeline
clf = pipeline({{"sentiment-analysis"}}, device_map="auto")
clf({{["I love it", "Awful"]}})
gen = pipeline("text-generation", model={{"gpt2"}})
gen({{"Once upon a time"}}, max_new_tokens=40)
```

### Turn text into token ids
verb: transform
search: AutoTokenizer, padding, truncation, decode
```
from transformers import AutoTokenizer
tok = AutoTokenizer.from_pretrained({{"distilbert-base-uncased"}})
enc = tok({{texts}}, padding=True, truncation=True, max_length={{128}}, return_tensors="pt")
enc["input_ids"], enc["attention_mask"]
tok.decode(enc["input_ids"][0], skip_special_tokens=True)
```

### Run a classifier by hand
verb: run
search: AutoModelForSequenceClassification, logits, softmax
```
import torch
from transformers import AutoModelForSequenceClassification
name = {{"distilbert-base-uncased-finetuned-sst-2-english"}}
model = AutoModelForSequenceClassification.from_pretrained(name).eval()
with torch.no_grad():
    logits = model(**tok({{texts}}, padding=True, return_tensors="pt")).logits
probs = logits.softmax(-1)
[model.config.id2label[i.item()] for i in probs.argmax(-1)]
```

### Generate text with a language model
verb: run
search: AutoModelForCausalLM, generate, temperature, top_p, TextStreamer
```
from transformers import AutoModelForCausalLM, AutoTokenizer, TextStreamer
tok = AutoTokenizer.from_pretrained({{"gpt2"}})
model = AutoModelForCausalLM.from_pretrained({{"gpt2"}}, device_map="auto")
inputs = tok({{"The cell is"}}, return_tensors="pt").to(model.device)
out = model.generate(**inputs, max_new_tokens=60, do_sample=True, temperature=0.8,
                     top_p=0.9, pad_token_id=tok.eos_token_id,
                     streamer=TextStreamer(tok))
tok.decode(out[0], skip_special_tokens=True)
```

## Datasets

### Load a dataset
verb: load
search: load_dataset, split, csv, streaming
```
from datasets import load_dataset
ds = load_dataset({{"imdb"}})                           # DatasetDict of splits
ds["train"][0]
load_dataset("csv", data_files={"train": {{"train.csv"}}})
load_dataset({{"imdb"}}, split="train[:10%]")
```

### Build a dataset from your own data
verb: create
search: Dataset.from_dict, from_pandas, train_test_split, DatasetDict
```
from datasets import Dataset, DatasetDict
data = Dataset.from_dict({"text": {{texts}}, "label": {{labels}}})
Dataset.from_pandas({{df}})
split = data.train_test_split(test_size=0.2, seed=0)
dd = DatasetDict({"train": split["train"], "valid": split["test"]})
```

### Tokenise a whole dataset
verb: transform
search: map, batched, remove_columns, DataCollatorWithPadding
```
def prep(batch):
    return tok(batch["text"], truncation=True, max_length={{256}})

tokenised = {{ds}}.map(prep, batched=True, remove_columns=["text"])
from transformers import DataCollatorWithPadding
collator = DataCollatorWithPadding(tok)        # pads each batch
```

## Fine-tune

### Fine-tune a classifier with Trainer
verb: train
search: Trainer, TrainingArguments, fine-tuning
```
from transformers import (AutoModelForSequenceClassification, Trainer,
                          TrainingArguments, set_seed)
set_seed(0)
model = AutoModelForSequenceClassification.from_pretrained({{"distilbert-base-uncased"}},
                                                           num_labels={{2}})
args = TrainingArguments(output_dir={{"out"}}, learning_rate=2e-5,
                         per_device_train_batch_size=16, num_train_epochs={{2}},
                         weight_decay=0.01, eval_strategy="epoch",
                         save_strategy="epoch", load_best_model_at_end=True,
                         report_to="none")
trainer = Trainer(model=model, args=args, processing_class=tok, data_collator=collator,
                  train_dataset=tokenised["train"], eval_dataset=tokenised["test"],
                  compute_metrics=compute_metrics)
trainer.train()
trainer.evaluate()
```
Before `transformers` 4.46 use `tokenizer=tok` and `evaluation_strategy`.

### Compute metrics during training
verb: evaluate
search: evaluate, accuracy, f1, compute_metrics
```
import evaluate, numpy as np
acc = evaluate.load("accuracy")
def compute_metrics(eval_pred):
    logits, labels = eval_pred
    return acc.compute(predictions=np.argmax(logits, axis=-1), references=labels)
```

### Fine-tune only small adapters (LoRA)
verb: configure
search: peft, LoraConfig, get_peft_model, parameter efficient
```
from peft import LoraConfig, get_peft_model
cfg = LoraConfig(r={{16}}, lora_alpha=16, lora_dropout=0.05, task_type="CAUSAL_LM",
                 target_modules={{["q_proj", "v_proj"]}})
model = get_peft_model(model, cfg)
model.print_trainable_parameters()
```
Module names differ per model (`print(model)`); GPT-2 uses `["c_attn"]`.

### Train on instructions or plain text (SFT)
verb: train
search: SFTTrainer, SFTConfig, trl, supervised fine-tuning
```
from trl import SFTTrainer, SFTConfig
args = SFTConfig(output_dir={{"outputs"}}, per_device_train_batch_size=2,
                 gradient_accumulation_steps=4, num_train_epochs={{2}},
                 learning_rate=2e-4, logging_steps=10, dataset_text_field="text",
                 max_length={{1024}})
trainer = SFTTrainer(model=model, processing_class=tok, train_dataset={{data}}, args=args)
trainer.train()
```
End each training example with `tok.eos_token` so the model learns to stop.

### Load a 4-bit model for fine-tuning on a small GPU
verb: load
search: unsloth, quantization, bitsandbytes
```
from unsloth import FastLanguageModel          # pip install unsloth
model, tok = FastLanguageModel.from_pretrained(
    model_name={{"unsloth/gemma-2b-bnb-4bit"}}, max_seq_length=1024, load_in_4bit=True)
model = FastLanguageModel.get_peft_model(model, r=16, lora_alpha=16,
    target_modules=["q_proj", "k_proj", "v_proj", "o_proj"])
FastLanguageModel.for_inference(model)          # before generate()
```

## Save

### Save and reload a model
verb: save
search: save_pretrained, from_pretrained, push_to_hub
```
model.save_pretrained({{"my-model"}})
tok.save_pretrained({{"my-model"}})
model = AutoModelForSequenceClassification.from_pretrained({{"my-model"}})
model.push_to_hub({{"user/my-model"}})
```
