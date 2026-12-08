# Python

## Variables and types

### Convert a value to another type
verb: transform
search: int, float, str, cast
```
int({{"42"}})
float({{"3.5"}})
str({{42}})
bool({{0}})          # False
list({{"abc"}})      # ['a', 'b', 'c']
```

### Check the type of a value
verb: inspect
search: type, isinstance
```
type({{x}})
isinstance({{x}}, (int, float))
```

### Assign several variables at once
verb: create
search: unpacking, swap
```
a, b = 1, 2
a, b = b, a               # swap
first, *rest = {{xs}}
```

### Pick a value based on a condition, in one line
verb: check
search: ternary, if else, None
```
y = {{a}} if {{cond}} else {{b}}
y = {{x}} if {{x}} is not None else {{default}}
```

### Round and divide
verb: compute
search: round, integer division, modulo, power
```
round({{x}}, 2)
7 // 2     # 3, integer division
7 % 2      # 1, remainder
2 ** 10    # power
```

## Text

### Put values into a string
verb: create
search: f-string, format, decimals
```
f"{name} has {n} points"
f"{x:.2f}"      # 2 decimals
f"{n:05d}"      # leading zeros
f"{x:>10}"      # right-aligned
f"{x=}"         # prints name and value
```

### Split and join a string
verb: transform
search: split, join, splitlines
```
{{s}}.split({{","}})          # string to list
{{", "}}.join({{words}})     # list to string
{{s}}.splitlines()
```
`join` only takes strings: `", ".join(str(x) for x in xs)`.

### Clean up and change a string
verb: clean
search: strip, lower, upper, replace
```
{{s}}.strip()                 # removes whitespace at both ends
{{s}}.lower()
{{s}}.upper()
{{s}}.replace({{"a"}}, {{"b"}})
{{s}}.removeprefix({{"pre_"}})
{{s}}.removesuffix({{".txt"}})
```

### Check what a string contains
verb: check
search: in, startswith, endswith
```
{{"abc"}} in {{s}}
{{s}}.startswith({{"pre"}})
{{s}}.endswith(({{".tif"}}, {{".tiff"}}))
```

### Find and replace with a regular expression
verb: find
search: re, regex, search, findall, sub
```
import re
m = re.search(r{{"(\d{4})-(\d{2})"}}, {{s}})
if m:
    year, month = m.groups()
re.findall(r"\d+", {{s}})         # all matches
re.sub(r"\s+", " ", {{s}})        # replaces
```

## Lists and tuples

### Build a list by transforming or filtering another
verb: transform
search: list comprehension, map, filter
```
[{{f(x)}} for x in {{xs}}]
[x for x in {{xs}} if {{x > 0}}]
```

### Take elements and slices
verb: select
search: slice, index, last
```
{{xs}}[0]                # first
{{xs}}[-1]               # last
{{xs}}[1:4]              # second to fourth
{{xs}}[::2]              # every other one
{{xs}}[::-1]             # reversed
```

### Add and remove elements
verb: transform
search: append, extend, insert, pop, remove
```
{{xs}}.append({{x}})
{{xs}}.extend({{others}})
{{xs}}.insert(0, {{x}})
{{xs}}.pop()            # removes and returns the last one
{{xs}}.remove({{x}})        # removes the first match
```

### Sort a list
verb: sort
search: sorted, sort, key, reverse
```
sorted({{xs}}, key=lambda x: {{x.field}}, reverse=True)
{{xs}}.sort()
```
`sorted` builds a new list; `.sort()` changes the existing one and returns None.

### Loop with the index, or over several lists together
verb: loop
search: enumerate, zip, for
```
for i, x in enumerate({{xs}}):
    ...
for a, b in zip({{xs}}, {{ys}}):
    ...
```

### Summarise a list
verb: aggregate
search: len, sum, min, max, any, all
```
len({{xs}})
sum({{xs}})
min({{xs}}), max({{xs}})
max({{xs}}, key=len)       # the longest
any(x > 0 for x in {{xs}})
all(x > 0 for x in {{xs}})
```

### Flatten a list of lists
verb: transform
search: flatten, chain
```
[x for sub in {{lists}} for x in sub]
```

## Dictionaries and sets

### Read a value that might be missing
verb: select
search: get, setdefault, KeyError
```
{{d}}.get({{"key"}}, {{default}})
{{d}}.setdefault({{"key"}}, []).append({{x}})
```

### Loop over keys and values
verb: loop
search: items, keys, values
```
for k, v in {{d}}.items():
    ...
```

### Build a dictionary from lists or from another dictionary
verb: create
search: dict, zip, dict comprehension
```
dict(zip({{keys}}, {{values}}))
{k: {{f(v)}} for k, v in {{d}}.items()}
```

### Merge two dictionaries
verb: combine
search: update, merge
```
c = {{a}} | {{b}}        # on equal keys, b wins
{{a}}.update({{b}})
```

### Count occurrences
verb: count
search: Counter, most_common, frequencies
```
from collections import Counter
Counter({{xs}}).most_common({{5}})
```

### Group elements by key
verb: aggregate
search: defaultdict, groupby
```
from collections import defaultdict
groups = defaultdict(list)
for x in {{xs}}:
    groups[{{x.kind}}].append(x)
```

### Find what two collections share or not
verb: filter
search: set, intersection, difference, unique
```
set({{a}}) & set({{b}})     # in both
set({{a}}) - set({{b}})     # only in a
set({{a}}) | set({{b}})     # in at least one
```

## Conditions and loops

### Choose between several cases
verb: check
search: if, elif, else, match
```
if {{x}} < 0:
    ...
elif {{x}} == 0:
    ...
else:
    ...
```

### Repeat a number of times
verb: loop
search: range, for, while, break, continue
```
for i in range({{n}}):
    ...
for i in range({{start}}, {{stop}}, {{step}}):
    ...
while {{cond}}:
    ...
```
`break` leaves the loop, `continue` skips to the next round.

### Show a progress bar
verb: loop
search: tqdm, progress
```
from tqdm import tqdm
for x in tqdm({{xs}}, desc={{"Processing"}}):
    ...
```

## Functions

### Define a function with optional arguments
verb: define
search: def, default, args, kwargs
```
def {{f}}(a, b=0, *args, **kwargs):
    """What it does."""
    return a + b
```
Never use a mutable default (`[]`, `{}`): use `None` and create it inside the function.

### Declare the argument types
verb: define
search: type hints, annotations
```
from pathlib import Path

def {{load}}(path: str | Path, n: int = 10) -> list[float]:
    ...
```

### Return several values
verb: define
search: return, tuple
```
def {{stat}}(xs):
    return min(xs), max(xs)

lo, hi = {{stat}}({{xs}})
```

### Write a one-line function
verb: define
search: lambda, anonymous
```
{{square}} = lambda x: x ** 2
```

### Time a piece of code
verb: evaluate
search: time, perf_counter
```
import time
t0 = time.perf_counter()
...
print(f"{time.perf_counter() - t0:.2f} s")
```

## Classes

### Define a class
verb: define
search: class, __init__, self, __repr__
```
class {{Point}}:
    def __init__(self, x, y):
        self.x, self.y = x, y

    def __repr__(self):
        return f"Point({self.x}, {self.y})"
```

### Define a class that only holds data
verb: define
search: dataclass, config
```
from dataclasses import dataclass, field

@dataclass
class {{Config}}:
    lr: float = 1e-3
    layers: list[int] = field(default_factory=list)
```

### Extend an existing class
verb: define
search: inheritance, super, subclass
```
class {{Child}}({{Base}}):
    def __init__(self, x, extra):
        super().__init__(x)
        self.extra = extra
```

## Files and paths

### Build and take apart a path
verb: create
search: pathlib, Path, file name, extension
```
from pathlib import Path
p = Path({{"data"}}) / {{"raw"}} / {{"a.csv"}}
p.name          # a.csv
p.stem          # a
p.suffix        # .csv
p.parent        # data/raw
p.with_suffix({{".parquet"}})
```

### Check whether a path exists and create a folder
verb: check
search: exists, mkdir, is_file
```
{{p}}.exists()
{{p}}.is_file()
{{p}}.is_dir()
{{p}}.mkdir(parents=True, exist_ok=True)
```

### List the files in a folder
verb: find
search: glob, rglob, listdir
```
sorted(Path({{"data"}}).glob({{"*.tif"}}))
Path({{"data"}}).rglob({{"*.csv"}})       # subfolders too
```

### Read and write a text file
verb: load
search: open, read, write, with
```
text = Path({{p}}).read_text(encoding="utf-8")

with open({{p}}, encoding="utf-8") as f:
    for line in f:
        ...

with open({{p}}, "w", encoding="utf-8") as f:
    f.write({{"line\n"}})
```
`"a"` instead of `"w"` appends at the end instead of overwriting.

### Read and write JSON and YAML
verb: load
search: json, yaml, config, safe_load
```
import json, yaml
d = json.loads(Path({{"a.json"}}).read_text())
Path({{"a.json"}}).write_text(json.dumps(d, indent=2))

with open({{"config.yaml"}}) as f:
    cfg = yaml.safe_load(f)
```

### Copy, move and delete files
verb: manage
search: shutil, copy, move, rmtree, unlink
```
import shutil
shutil.copy({{src}}, {{dst}})
shutil.move({{src}}, {{dst}})
shutil.rmtree({{folder}})            # deletes everything inside
Path({{p}}).unlink(missing_ok=True)    # deletes one file
```

## Errors

### Handle an error without stopping the program
verb: check
search: try, except, finally, exception
```
try:
    ...
except ({{ValueError}}, {{KeyError}}) as e:
    print(f"skipped: {e}")
else:
    ...        # only if there were no errors
finally:
    ...        # always
```

### Raise an error or check an assumption
verb: check
search: raise, assert
```
raise ValueError(f"invalid value: {x}")
assert {{x.shape == (n, 3)}}, {{x.shape}}
```

## Scripts and environments

### Read command-line arguments
verb: configure
search: argparse, arguments, options
```
import argparse
from pathlib import Path

p = argparse.ArgumentParser()
p.add_argument({{"input"}}, type=Path)
p.add_argument({{"--epochs"}}, type=int, default={{10}})
p.add_argument({{"--debug"}}, action="store_true")
args = p.parse_args()
```

### Run code only when the file is launched directly
verb: run
search: __main__, main
```
def main():
    ...

if __name__ == "__main__":
    main()
```

### Run an external command
verb: run
search: subprocess, run, shell
```
import subprocess
r = subprocess.run([{{"ls"}}, {{"-l"}}], capture_output=True, text=True, check=True)
print(r.stdout)
```

### Read an environment variable
verb: configure
search: os.environ, env
```
import os
os.environ.get({{"CUDA_VISIBLE_DEVICES"}}, {{"0"}})
```

### Write log messages
verb: configure
search: logging, info, debug
```
import logging
logging.basicConfig(level=logging.INFO,
                    format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger(__name__)
log.info("done %d files", {{n}})
```

### Create and use a virtual environment
verb: configure
search: venv, pip, requirements, install
```
python -m venv .venv
source .venv/bin/activate          # Linux
.venv\Scripts\Activate.ps1         # Windows
pip install -r requirements.txt
pip freeze > requirements.txt
```

## Handy standard library

### Combine sequences
verb: loop
search: itertools, product, combinations, chain
```
from itertools import product, combinations, chain
product({{lrs}}, {{batch_sizes}})        # every pair
combinations({{xs}}, 2)              # pairs without repetition
chain.from_iterable({{lists}})       # one after the other
```

### Work with dates and durations
verb: transform
search: datetime, strptime, strftime, timedelta
```
from datetime import datetime, timedelta
now = datetime.now()
d = datetime.strptime({{"2026-12-08"}}, {{"%Y-%m-%d"}})
d.strftime({{"%d/%m/%Y"}})
d + timedelta(days={{7}})
```

### Pick at random, reproducibly
verb: select
search: random, seed, choice, sample, shuffle
```
import random
random.seed({{0}})
random.choice({{xs}})
random.sample({{xs}}, {{3}})
random.shuffle({{xs}})        # shuffles in place
```

### Save and reload a Python object
verb: save
search: pickle, dump, load
```
import pickle
with open({{"obj.pkl"}}, "wb") as f:
    pickle.dump({{obj}}, f)
with open({{"obj.pkl"}}, "rb") as f:
    {{obj}} = pickle.load(f)
```
Only open pickle files you trust: loading them can run code.
