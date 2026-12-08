# TensorFlow

## Tensors and data

### Create a tensor and go back to NumPy
verb: create
search: constant, convert_to_tensor, numpy
```
import tensorflow as tf
{{t}} = tf.constant([[1., 2.], [3., 4.]])
{{t}} = tf.convert_to_tensor({{a}}, dtype=tf.float32)
{{t}}.numpy()
```

### Change the shape
verb: transform
search: reshape, transpose, expand_dims, squeeze
```
tf.reshape({{t}}, ({{b}}, -1))
tf.transpose({{t}}, perm=[0, 2, 1])
tf.expand_dims({{t}}, axis=0)
tf.squeeze({{t}})
```

### Summarise along an axis
verb: aggregate
search: reduce_mean, reduce_sum, argmax
```
tf.reduce_mean({{t}}, axis=0)
tf.reduce_sum({{t}}, axis=1, keepdims=True)
tf.argmax({{t}}, axis=1)
```

### Build a data pipeline
verb: load
search: tf.data, Dataset, batch, shuffle, prefetch
```
ds = tf.data.Dataset.from_tensor_slices(({{X}}, {{y}}))
ds = ds.shuffle({{10_000}}).batch({{32}}).prefetch(tf.data.AUTOTUNE)
```
Shuffle before batching, and only on the training set.

### Apply a function to each example
verb: transform
search: map, AUTOTUNE, preprocessing
```
ds = ds.map({{func}}, num_parallel_calls=tf.data.AUTOTUNE)
```

### Check the GPU and avoid taking all its memory
verb: configure
search: list_physical_devices, memory growth
```
gpus = tf.config.list_physical_devices("GPU")
for g in gpus:
    tf.config.experimental.set_memory_growth(g, True)
```
Do this at the start, before creating tensors or models.

## Define a model

### Define a model as a stack of layers
verb: define
search: Sequential, Dense, Dropout, keras
```
from tensorflow import keras
from tensorflow.keras import layers

model = keras.Sequential([
    keras.Input(shape=({{d}},)),
    layers.Dense({{64}}, activation="relu"),
    layers.Dropout({{0.2}}),
    layers.Dense({{n_classes}}),
])
```

### Define a model with several branches or inputs
verb: define
search: functional API, Model, Conv2D
```
inputs = keras.Input(shape=({{32}}, {{32}}, {{3}}))
x = layers.Conv2D({{32}}, 3, padding="same", activation="relu")(inputs)
x = layers.GlobalAveragePooling2D()(x)
outputs = layers.Dense({{10}})(x)
model = keras.Model(inputs, outputs)
```

### Define a model as a class
verb: define
search: subclass, call, training
```
class {{Net}}(keras.Model):
    def __init__(self):
        super().__init__()
        self.d1 = layers.Dense({{64}}, activation="relu")
        self.d2 = layers.Dense({{1}})

    def call(self, x, training=False):
        return self.d2(self.d1(x))
```

### See layers, shapes and parameter count
verb: inspect
search: summary, count_params
```
model.summary()
model.count_params()
```

## Train

### Compile and train
verb: train
search: compile, fit, optimizer, loss, metrics
```
model.compile(
    optimizer=keras.optimizers.Adam({{1e-3}}),
    loss=keras.losses.SparseCategoricalCrossentropy(from_logits=True),
    metrics=["accuracy"],
)
history = model.fit({{X}}, {{y}}, validation_data=({{Xv}}, {{yv}}),
                    epochs={{20}}, batch_size={{32}})
```
`from_logits=True` if the last layer has no softmax. For regression: `loss="mse"`.

### Stop in time and keep the best model
verb: train
search: callbacks, EarlyStopping, ModelCheckpoint, ReduceLROnPlateau
```
cb = [
    keras.callbacks.EarlyStopping(monitor="val_loss", patience={{5}},
                                  restore_best_weights=True),
    keras.callbacks.ModelCheckpoint({{"best.keras"}}, save_best_only=True),
    keras.callbacks.ReduceLROnPlateau(factor=0.5, patience={{3}}),
]
model.fit(..., callbacks=cb)
```

### Plot the training curves
verb: plot
search: history, loss, val_loss
```
plt.plot(history.history["loss"], label="train")
plt.plot(history.history["val_loss"], label="val")
plt.legend()
```

### Write a training step by hand
verb: train
search: GradientTape, apply_gradients, tf.function, custom loop
```
@tf.function
def train_step(x, y):
    with tf.GradientTape() as tape:
        loss = loss_fn(y, model(x, training=True))
    grads = tape.gradient(loss, model.trainable_variables)
    optimizer.apply_gradients(zip(grads, model.trainable_variables))
    return loss
```

## Evaluate

### Compute the metrics on the test set
verb: evaluate
search: evaluate, test
```
loss, acc = model.evaluate({{Xt}}, {{yt}}, verbose=0)
```

### Get the predictions
verb: evaluate
search: predict, argmax, softmax
```
logits = model.predict({{Xt}}, batch_size={{256}})
pred = logits.argmax(axis=1)
prob = tf.nn.softmax(logits, axis=1).numpy()
```

## Save and load

### Save and reload a model
verb: save
search: save, load_model, keras, weights
```
model.save({{"model.keras"}})
model = keras.models.load_model({{"model.keras"}})

model.save_weights({{"weights.weights.h5"}})
model.load_weights({{"weights.weights.h5"}})
```

## Probabilistic models

### Create a distribution and use it
verb: create
search: tensorflow_probability, tfp, distributions, log_prob, sample
```
import tensorflow_probability as tfp
tfd = tfp.distributions

d = tfd.Normal(loc={{0.}}, scale={{1.}})
d.sample({{5}})
d.log_prob({{x}})
d.mean(), d.stddev()
```

### Make the network return a distribution
verb: define
search: DistributionLambda, tf_keras, uncertainty, NLL
```
import tf_keras

model = tf_keras.Sequential([
    tf_keras.layers.Dense({{64}}, activation="relu"),
    tf_keras.layers.Dense(2),
    tfp.layers.DistributionLambda(lambda t: tfd.Normal(
        loc=t[..., :1],
        scale=1e-3 + tf.math.softplus(t[..., 1:]))),
])
nll = lambda y, dist: -dist.log_prob(y)
model.compile(optimizer="adam", loss=nll)
```
TFP layers work with Keras 2, that is, with the `tf_keras` package.

### Predict mean and uncertainty
verb: evaluate
search: stddev, interval, probabilistic prediction
```
dist = model({{Xt}})
mean = dist.mean().numpy()
std = dist.stddev().numpy()
```
