# librosa

## Load and look

### Load an audio file and listen to it
verb: load
search: install, librosa.load, sample rate, duration, Audio, wav, mp3
```
# pip install librosa
import librosa
y, sr = librosa.load({{"sound.wav"}}, sr=None)       # sr=None keeps the original rate
len(y) / sr                                           # duration in seconds
from IPython.display import Audio
Audio(y, rate=sr)                                     # a player in the notebook
```
Without `sr=None` librosa resamples to 22 050 Hz.

### Draw a spectrogram
verb: plot
search: mel, stft, specshow, power_to_db
```
import numpy as np
import librosa.display
S = librosa.feature.melspectrogram(y={{y}}, sr={{sr}})
librosa.display.specshow(librosa.power_to_db(S, ref=np.max), sr={{sr}},
                         x_axis="time", y_axis="mel")
```

## Features

### Turn a clip into a vector of features
verb: compute
search: mfcc, features, classifier
```
mfcc = librosa.feature.mfcc(y={{y}}, sr={{sr}}, n_mfcc={{13}})       # (13, frames)
features = np.concatenate([mfcc.mean(axis=1), mfcc.std(axis=1)])  # 26 numbers per clip
```
Mean and spread over time give every clip the same length, whatever its duration.

## Change and save

### Augment audio
verb: transform
search: noise, pitch, time stretch, shift
```
noisy = {{y}} + 0.005 * np.random.randn(len({{y}}))
faster = librosa.effects.time_stretch({{y}}, rate={{1.2}})
higher = librosa.effects.pitch_shift({{y}}, sr={{sr}}, n_steps={{2}})
shifted = np.roll({{y}}, int(0.1 * {{sr}}))
```

### Resample and save
verb: save
search: resample, soundfile, write, wav
```
import soundfile as sf
y16 = librosa.resample({{y}}, orig_sr={{sr}}, target_sr={{16000}})
sf.write({{"out.wav"}}, y16, {{16000}})
```
`soundfile` comes with librosa.
