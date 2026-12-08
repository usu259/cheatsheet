# NumPy

## Create

### Create an array from a list
verb: create
search: array, dtype
```
import numpy as np
{{a}} = np.array([[1, 2], [3, 4]], dtype=np.float32)
```

### Create an array filled with zeros, ones or a value
verb: create
search: zeros, ones, full, eye, zeros_like
```
np.zeros(({{3}}, {{4}}))
np.ones(({{3}}, {{4}}))
np.full(({{2}}, {{2}}), {{7.0}})
np.zeros_like({{a}})
np.eye({{3}})              # identity matrix
```

### Create a sequence of numbers
verb: create
search: arange, linspace, logspace
```
np.arange({{0}}, {{10}}, {{2}})      # fixed step, end excluded
np.linspace({{0}}, {{1}}, {{5}})     # 5 points, ends included
```

### Create a coordinate grid
verb: create
search: meshgrid
```
xx, yy = np.meshgrid({{x}}, {{y}})
```
The grids have shape `(len(y), len(x))`; with `indexing="ij"` it becomes `(len(x), len(y))`.

## Shape and dimensions

### See shape, type and memory
verb: inspect
search: shape, ndim, dtype, size, nbytes
```
{{a}}.shape
{{a}}.ndim              # number of dimensions
{{a}}.dtype
{{a}}.size              # number of elements
{{a}}.nbytes / 1e6      # MB
```

### Change the shape
verb: transform
search: reshape, ravel, flatten, transpose
```
{{a}}.reshape({{2}}, -1)        # -1 works out the missing dimension
{{a}}.ravel()               # a single dimension
{{a}}.T
{{a}}.transpose(2, 0, 1)    # from (H, W, C) to (C, H, W)
```

### Add or remove a dimension
verb: transform
search: newaxis, expand_dims, squeeze
```
{{a}}[None, ...]            # in front
{{a}}[:, None]              # in second position
np.expand_dims({{a}}, axis={{0}})
{{a}}.squeeze()             # drops the dimensions of length 1
```

### Change the type of the values
verb: transform
search: astype, float32, uint8
```
{{a}}.astype(np.float32)
({{a}} * 255).astype(np.uint8)
```

### Make arrays of different shapes fit together
verb: compute
search: broadcasting, keepdims
```
{{a}} - {{a}}.mean(axis=0)                  # (n, d) - (d,)
{{a}} / {{a}}.sum(axis=1, keepdims=True)    # (n, d) / (n, 1)
```
Shapes line up from the right; a dimension of length 1 stretches.

## Select and filter

### Take rows, columns and slices
verb: select
search: slicing, index, ellipsis
```
{{a}}[0]             # first row
{{a}}[:, 1]          # second column
{{a}}[1:3, ::2]
{{a}}[..., -1]       # last element along the last axis
```
A slice is a view: changing it changes the original. Use `.copy()` to detach it.

### Keep the elements that meet a condition
verb: filter
search: mask, boolean mask
```
{{a}}[{{a}} > {{0}}]
{{a}}[({{a}} > {{0}}) & ({{a}} < {{10}})]
```

### Replace the values that meet a condition
verb: clean
search: where, clip
```
{{a}}[{{a}} < {{0}}] = {{0}}
np.where({{a}} > {{0}}, {{a}}, {{0}})     # if true, otherwise
np.clip({{a}}, {{0}}, {{1}})
```

### Find where a condition is true
verb: find
search: argwhere, nonzero, indices
```
np.argwhere({{a}} > {{0}})        # one row of coordinates per element
rows, columns = np.nonzero({{a}} > {{0}})
np.flatnonzero({{a}} > {{0}})
```

### Take elements with a list of indices
verb: select
search: fancy indexing, take_along_axis
```
{{a}}[[0, 2, 5]]
{{a}}[{{rows}}, {{columns}}]                   # (row, column) pairs
np.take_along_axis({{a}}, {{idx}}, axis=1)
```

### Deal with missing values
verb: clean
search: nan, isnan, nanmean, nan_to_num
```
np.isnan({{a}}).sum()
np.nanmean({{a}}, axis=0)
np.nan_to_num({{a}}, nan={{0.0}})
{{a}}[~np.isnan({{a}})]
```

## Compute

### Summarise along an axis
verb: aggregate
search: sum, mean, std, min, max, axis
```
{{a}}.sum(axis=0)      # one value per column
{{a}}.mean(axis=1)     # one value per row
{{a}}.std()
{{a}}.min(), {{a}}.max()
```
`axis` names the dimension that disappears.

### Find the position of the minimum or maximum
verb: find
search: argmax, argmin, unravel_index
```
{{a}}.argmax()
{{a}}.argmax(axis=1)
np.unravel_index({{a}}.argmax(), {{a}}.shape)    # coordinates
```

### Count values
verb: count
search: unique, count_nonzero, bincount
```
values, n = np.unique({{a}}, return_counts=True)
np.count_nonzero({{a}} > {{0}})
np.bincount({{labels}}, minlength={{k}})
```

### Compute percentiles and histograms
verb: compute
search: percentile, quantile, histogram, median
```
np.percentile({{a}}, [5, 50, 95])
counts, edges = np.histogram({{a}}, bins={{20}})
```

### Compute cumulative sums and differences
verb: compute
search: cumsum, diff, gradient
```
np.cumsum({{a}}, axis=0)
np.diff({{a}})
```

### Compare two arrays with a tolerance
verb: check
search: allclose, isclose, array_equal
```
np.allclose({{a}}, {{b}}, atol=1e-6)
np.array_equal({{a}}, {{b}})
```

## Linear algebra

### Multiply matrices and vectors
verb: compute
search: matmul, dot, product
```
{{a}} @ {{b}}           # matrix product
{{a}} * {{b}}           # element by element
np.dot({{v}}, {{w}})    # dot product
```

### Solve a linear system
verb: compute
search: solve, inv, lstsq, least squares
```
x = np.linalg.solve({{A}}, {{b}})
x = np.linalg.lstsq({{A}}, {{b}}, rcond=None)[0]    # least squares
np.linalg.inv({{A}})
```
For `A x = b` prefer `solve` to `inv`: it is more stable and faster.

### Compute norms, eigenvalues and SVD
verb: compute
search: norm, det, eigh, svd
```
np.linalg.norm({{a}}, axis=1)
np.linalg.det({{A}})
w, V = np.linalg.eigh({{S}})          # symmetric matrix
U, s, Vt = np.linalg.svd({{a}}, full_matrices=False)
```

### Write sums and products with indices
verb: compute
search: einsum
```
np.einsum("ij,jk->ik", {{a}}, {{b}})       # matrix product
np.einsum("bij,bjk->bik", {{a}}, {{b}})    # the same, per batch
np.einsum("ii", {{a}})                 # trace
```

## Random numbers

### Generate reproducible random numbers
verb: create
search: random, default_rng, seed, normal
```
rng = np.random.default_rng({{0}})
rng.random(({{3}}, {{2}}))               # uniform in [0, 1)
rng.normal({{0}}, {{1}}, size={{100}})
rng.integers({{0}}, {{10}}, size={{5}})      # end excluded
```

### Shuffle and sample at random
verb: select
search: permutation, shuffle, choice, sample
```
idx = rng.permutation(len({{a}}))
rng.shuffle({{a}})                              # in place
rng.choice({{a}}, size={{10}}, replace=False)
```

## Reorder and combine

### Sort an array
verb: sort
search: sort, argsort, argpartition, top k
```
np.sort({{a}}, axis=-1)
idx = np.argsort({{a}})[::-1]            # indices, largest first
np.argpartition({{a}}, -{{k}})[-{{k}}:]      # the k largest, unsorted
```

### Join arrays
verb: combine
search: concatenate, stack, hstack, vstack
```
np.concatenate([{{a}}, {{b}}], axis=0)    # along an axis that already exists
np.stack([{{a}}, {{b}}], axis=0)          # creates a new axis
```

### Split an array into parts
verb: transform
search: split, array_split
```
np.split({{a}}, {{3}}, axis=0)
np.array_split({{a}}, {{3}})      # parts of unequal length too
```

### Repeat an array
verb: create
search: tile, repeat
```
np.tile({{a}}, (2, 1))          # repeats the whole block
np.repeat({{a}}, 3, axis=0)     # repeats each row
```

## Save and load

### Save and reload arrays
verb: save
search: save, load, npy, npz, savez
```
np.save({{"a.npy"}}, {{a}})
{{a}} = np.load({{"a.npy"}})

np.savez_compressed({{"data.npz"}}, x={{x}}, y={{y}})
d = np.load({{"data.npz"}})
d.files        # saved names
d["x"]
```

### Read and write text files
verb: load
search: loadtxt, genfromtxt, savetxt, csv
```
np.loadtxt({{"data.csv"}}, delimiter=",", skiprows=1)
np.genfromtxt({{"data.csv"}}, delimiter=",", names=True)   # tolerates missing values
np.savetxt({{"out.csv"}}, {{a}}, delimiter=",", fmt="%.4f")
```

### Open a large file without loading it into memory
verb: load
search: mmap, memmap
```
{{a}} = np.load({{"big.npy"}}, mmap_mode="r")
```

### Print arrays with fewer digits
verb: configure
search: set_printoptions, precision
```
np.set_printoptions(precision=3, suppress=True)
```
