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

### Install and import
verb: configure
search: pip, version, keras 3, tf_keras
```
# pip install tensorflow tensorflow-probability tf-keras
import tensorflow as tf
import keras                   # Keras 3, for normal models
import tf_keras                # Keras 2, needed by TensorFlow Probability layers
import tensorflow_probability as tfp
print(tf.__version__, keras.__version__)
```
Do not mix `keras` and `tf_keras` layers in the same model.

### Multiply, convert and one-hot encode
verb: compute
search: matmul, cast, one_hot, argmax, linalg
```
{{a}} @ {{b}}                        # tf.matmul
tf.cast({{x}}, tf.float32)
tf.one_hot({{labels}}, depth={{10}})
tf.argmax({{probs}}, axis=1)
```

### Load a built-in dataset
verb: load
search: mnist, cifar10, load_data, to_categorical
```
(x_train, y_train), (x_test, y_test) = keras.datasets.{{mnist}}.load_data()
x_train = x_train.astype("float32") / 255.0
x_train = x_train[..., None]                  # add the channel for grey images
y_train = keras.utils.to_categorical(y_train, {{10}})
```

### Load images from folders
verb: load
search: image_dataset_from_directory
```
ds = keras.utils.image_dataset_from_directory(
    {{"images"}}, label_mode=None, image_size=({{64}}, {{64}}), batch_size={{32}})
ds = ds.map(lambda x: x / 255.0)
```
With one folder per class use `label_mode="int"`.

### Pad token sequences to the same length
verb: transform
search: pad_sequences, text, TextVectorization
```
x = keras.utils.pad_sequences({{sequences}}, maxlen={{100}}, padding="post")
vec = keras.layers.TextVectorization(max_tokens={{10000}}, output_sequence_length={{100}})
vec.adapt({{texts}})
vec({{texts}})
```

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

### Define a convolutional network
verb: define
search: Conv2D, MaxPooling2D, CNN
```
from keras import layers
model = keras.Sequential([
    keras.Input(shape=({{28}}, {{28}}, {{1}})),
    layers.Conv2D(32, 3, padding="same", activation="relu"),
    layers.MaxPooling2D(),
    layers.Conv2D(64, 3, padding="same", activation="relu"),
    layers.MaxPooling2D(),
    layers.Flatten(),
    layers.Dropout(0.3),
    layers.Dense({{10}}, activation="softmax"),
])
```

### Define a text or sequence model
verb: define
search: Embedding, LSTM, GRU, Bidirectional, Conv1D
```
model = keras.Sequential([
    keras.Input(shape=(None,)),
    layers.Embedding({{vocab_size}}, {{64}}, mask_zero=True),
    layers.Bidirectional(layers.GRU({{64}})),    # or layers.LSTM(64)
    layers.Dense(1, activation="sigmoid"),
])
```

### Write your own layer
verb: define
search: add_weight, build, call, custom layer
```
class {{MyDense}}(keras.layers.Layer):
    def __init__(self, units):
        super().__init__()
        self.units = units

    def build(self, input_shape):
        self.w = self.add_weight(shape=(input_shape[-1], self.units),
                                 initializer="glorot_uniform")
        self.b = self.add_weight(shape=(self.units,), initializer="zeros")

    def call(self, x):
        return keras.ops.matmul(x, self.w) + self.b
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

### Compute gradients yourself
verb: compute
search: GradientTape, gradient, watch
```
x = tf.Variable({{2.0}})
with tf.GradientTape() as tape:
    y = {{x ** 2}}
grad = tape.gradient(y, x)
```
For a plain tensor call `tape.watch(x)` inside the block.

### Customise what fit does at each step
verb: train
search: train_step, VAE, GAN, custom training, Mean
```
class {{MyModel}}(keras.Model):
    def __init__(self, net):
        super().__init__()
        self.net = net
        self.loss_tracker = keras.metrics.Mean(name="loss")

    def train_step(self, data):            # TensorFlow backend
        x, y = data
        with tf.GradientTape() as tape:
            loss = keras.ops.mean((self.net(x, training=True) - y) ** 2)
        grads = tape.gradient(loss, self.net.trainable_weights)
        self.optimizer.apply_gradients(zip(grads, self.net.trainable_weights))
        self.loss_tracker.update_state(loss)
        return {"loss": self.loss_tracker.result()}
```
Then `model.compile(optimizer="adam")` and `model.fit(ds)` as usual.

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

### Pick the right distribution
verb: create
search: Normal, Bernoulli, Categorical, Binomial, Poisson
```
tfd = tfp.distributions
tfd.Normal(loc={{0.0}}, scale={{1.0}})
tfd.Bernoulli(probs={{0.3}})
tfd.Binomial(total_count={{10.0}}, probs={{0.3}})
tfd.Categorical(probs={{[0.2, 0.8]}})
tfd.Multinomial(total_count={{10.0}}, probs={{[0.2, 0.8]}})
tfd.Poisson(rate={{3.0}})
```

### Query a distribution
verb: compute
search: sample, prob, log_prob, mean, variance, cdf
```
d.sample({{1000}})
d.prob({{x}}), d.log_prob({{x}})
d.mean(), d.stddev(), d.variance()
d.cdf({{x}})            # not available for every distribution
```

### Fit parameters by maximum likelihood
verb: train
search: MLE, negative log-likelihood, TransformedVariable
```
mu = tf.Variable(0.0)
rho = tf.Variable(0.0)                       # scale = softplus(rho) > 0
opt = tf.keras.optimizers.Adam({{0.05}})
for step in range({{500}}):
    with tf.GradientTape() as tape:
        d = tfd.Normal(mu, tf.math.softplus(rho))
        nll = -tf.reduce_mean(d.log_prob({{data}}))
    grads = tape.gradient(nll, [mu, rho])
    opt.apply_gradients(zip(grads, [mu, rho]))
```

### Train a network that outputs a distribution
verb: train
search: DistributionLambda, negative log likelihood, aleatoric
```
def nll(y_true, dist):
    return -dist.log_prob(y_true)

model = tf_keras.Sequential([
    tf_keras.layers.Dense(32, activation="relu", input_shape=({{1}},)),
    tf_keras.layers.Dense(2),
    tfp.layers.DistributionLambda(
        lambda t: tfd.Normal(t[..., :1], 1e-3 + tf.math.softplus(t[..., 1:]))),
])
model.compile(optimizer=tf_keras.optimizers.Adam({{0.01}}), loss=nll)
```

### Put uncertainty on the weights
verb: define
search: Bayesian neural network, DenseFlipout, Convolution2DFlipout, epistemic
```
n = len({{x_train}})
kl = lambda q, p, _: tfd.kl_divergence(q, p) / n
model = tf_keras.Sequential([
    tfp.layers.DenseFlipout(64, activation="relu", kernel_divergence_fn=kl),
    tfp.layers.DenseFlipout({{10}}, activation="softmax", kernel_divergence_fn=kl),
])
preds = np.stack([model(x_test) for _ in range(50)])     # weights resampled each call
preds.mean(axis=0), preds.std(axis=0)
```
For images: `tfp.layers.Convolution2DFlipout(8, 3, padding="same", activation="relu")`.

### Measure how far two distributions are
verb: compute
search: KL divergence, entropy, cross-entropy
```
p = tfd.Normal(0.0, 1.0)
q = tfd.Normal({{1.0}}, {{2.0}})
tfd.kl_divergence(p, q)      # KL(p || q), not symmetric
p.entropy(), p.cross_entropy(q)
```
