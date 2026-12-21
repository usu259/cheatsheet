# CNN in Keras

## 1. Set up

### Import and set the constants
verb: configure
search: keras, tensorflow, cnn, image classification, workflow
```
import keras
import matplotlib.pyplot as plt
import numpy as np
from keras import layers
from sklearn.metrics import classification_report

DATA = {{"data"}}        # data/train/cat/001.jpg, data/val/..., data/test/...
SIZE = {{64}}
BATCH = {{32}}
EPOCHS = {{30}}

keras.utils.set_random_seed(0)
```

## 2. Data

### Load the images
verb: load
search: image_dataset_from_directory
```
def load(split):
    return keras.utils.image_dataset_from_directory(
        f"{DATA}/{split}", image_size=(SIZE, SIZE), batch_size=BATCH, shuffle=split == "train")

train_ds, val_ds, test_ds = load("train"), load("val"), load("test")
classes = train_ds.class_names
```

## 3. Model

### Define and compile the network
verb: define
search: Sequential, Conv2D, RandomFlip, Rescaling, compile
```
model = keras.Sequential([
    keras.Input((SIZE, SIZE, 3)),
    layers.RandomFlip("horizontal"),       # active in training only
    layers.Rescaling(1 / 255),
    layers.Conv2D(32, 3, padding="same", activation="relu"), layers.MaxPooling2D(),
    layers.Conv2D(64, 3, padding="same", activation="relu"), layers.MaxPooling2D(),
    layers.Conv2D(128, 3, padding="same", activation="relu"), layers.GlobalAveragePooling2D(),
    layers.Dropout({{0.3}}),
    layers.Dense(len(classes), activation="softmax"),
])
model.compile("adam", "sparse_categorical_crossentropy", metrics=["accuracy"])
model.summary()
```

## 4. Train

### Train and stop in time
verb: train
search: fit, EarlyStopping, restore_best_weights
```
stop = keras.callbacks.EarlyStopping(patience={{5}}, restore_best_weights=True)
history = model.fit(train_ds, validation_data=val_ds, epochs=EPOCHS, callbacks=[stop])

plt.plot(history.history["loss"], label="train")
plt.plot(history.history["val_loss"], label="validation")
plt.legend()
plt.show()
```

## 5. Evaluate

### Measure it on the test set
verb: evaluate
search: predict, classification_report
```
y_true = np.concatenate([y for _, y in test_ds])
y_pred = model.predict(test_ds).argmax(1)
print(classification_report(y_true, y_pred, target_names=classes))
```

## 6. Use

### Save the model and classify a new image
verb: save
search: load_model, load_img, inference
```
model.save({{"cnn.keras"}})
model = keras.models.load_model({{"cnn.keras"}})

img = keras.utils.img_to_array(keras.utils.load_img({{"new.jpg"}}, target_size=(SIZE, SIZE)))
probs = model.predict(img[None])[0]
print(classes[probs.argmax()], probs.max())
```
