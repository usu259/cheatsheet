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

### Build a diagonal or band matrix
verb: create
search: diag, tridiagonal, finite differences
```
np.diag([1, 2, 3])                       # matrix from a diagonal
np.diag({{A}})                           # diagonal of a matrix
n = {{5}}
D = (np.diag(-2 * np.ones(n)) + np.diag(np.ones(n - 1), 1)
     + np.diag(np.ones(n - 1), -1))      # 1, -2, 1
```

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
arg: keepdims = `True` leaves the summed axis with length 1, so the shapes still match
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

### Take a block of chosen rows and columns
verb: select
search: ix_, submatrix, isin
```
{{a}}[np.ix_([0, 2], [1, 3])]              # rows 0,2 x columns 1,3
{{a}}[np.isin({{a}}, [{{1}}, {{2}}])]      # values in a list
np.delete({{a}}, [0, 1], axis=0)           # copy without those rows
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
arg: axis = `0` goes down the rows, `1` goes across the columns; without it you get one number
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
arg: return_counts = `True` also returns how many times each value appears
arg: minlength = the smallest length of the result, so classes that never appear get a 0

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

### Apply mathematical functions to every element
verb: compute
search: exp, log, sqrt, abs, round, radians, floor
```
np.exp({{a}}), np.log({{a}}), np.log2({{a}}), np.sqrt({{a}}), np.abs({{a}})
np.sin({{a}}), np.cos(np.radians({{degrees}}))
np.round({{a}}, 2), np.floor({{a}}), np.ceil({{a}})
np.maximum({{a}}, {{b}})          # element by element
```

### Integrate and interpolate sampled data
verb: compute
search: trapezoid, trapz, area under curve, interp
```
area = np.trapezoid({{y}}, {{x}})       # NumPy < 2: np.trapz
y_new = np.interp({{x_new}}, {{x}}, {{y}})    # x must be increasing
```

### Fit and evaluate a polynomial
verb: compute
search: polyfit, polyval, roots, least squares
```
coef = np.polyfit({{x}}, {{y}}, deg={{2}})     # highest power first
y_hat = np.polyval(coef, {{x}})
np.roots(coef)
```

### Smooth a signal or shift it
verb: transform
search: convolve, moving average, roll, periodic
```
w = {{5}}
np.convolve({{a}}, np.ones(w) / w, mode="same")     # moving average
np.roll({{a}}, 1)          # circular shift, e.g. periodic boundary
```

### Measure how variables move together
verb: compute
search: corrcoef, cov, correlation, average, weighted
```
np.corrcoef({{x}}, {{y}})[0, 1]
np.cov({{X}}, rowvar=False)                 # columns are variables
np.average({{a}}, weights={{w}})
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

### Find eigenvalues and eigenvectors of any matrix
verb: compute
search: eig, eigvals, spectral radius, dominant, Leslie
```
vals, vecs = np.linalg.eig({{A}})        # vecs[:, i] goes with vals[i]
i = np.argmax(np.abs(vals))
growth = vals[i].real                    # dominant eigenvalue
v = vecs[:, i].real
v = v / v.sum()                          # stable proportions
```

### Raise a matrix to a power
verb: compute
search: matrix_power, long term, iterate
```
np.linalg.matrix_power({{A}}, {{50}}) @ {{x0}}      # state after 50 steps
```

### Rank, condition number and triangular parts
verb: inspect
search: matrix_rank, cond, trace, triu, tril, outer, identity
```
np.linalg.matrix_rank({{A}})
np.linalg.cond({{A}})          # large = ill-conditioned
np.trace({{A}})
np.triu({{A}}, k=1), np.tril({{A}})
np.outer({{v}}, {{w}})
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
arg: seed = the number in `default_rng`; the same seed gives the same random numbers
arg: size = how many numbers, or the shape: `100` or `(3, 2)`

### Shuffle and sample at random
verb: select
search: permutation, shuffle, choice, sample
```
idx = rng.permutation(len({{a}}))
rng.shuffle({{a}})                              # in place
rng.choice({{a}}, size={{10}}, replace=False)
```
arg: size = how many items to draw
arg: replace = `False` draws each item once at most; `True` can repeat it

### Draw from other distributions
verb: create
search: binomial, poisson, exponential, multivariate_normal, uniform
```
rng = np.random.default_rng({{0}})
rng.uniform({{-1}}, {{1}}, size={{100}})
rng.binomial({{n}}, {{p}}, size={{100}})
rng.poisson({{lam}}, size={{100}})
rng.exponential(scale={{1 / lam}}, size={{100}})
rng.multivariate_normal({{mean}}, {{cov}}, size={{100}})
```

### Use the older np.random functions
verb: create
search: rand, randn, randint, seed, RandomState
```
np.random.seed({{0}})
np.random.rand({{3}}, {{2}})           # uniform [0, 1)
np.random.randn({{3}}, {{2}})          # standard normal
np.random.randint({{0}}, {{10}}, size={{5}})
np.random.choice({{a}}, size={{5}}, p={{probs}})
```
Common in course code; for new code prefer `default_rng`.

## Simulate

### Iterate a discrete model step by step
verb: run
search: recurrence, difference equation, population, dynamics, history
```
x = np.zeros(({{T}} + 1, len({{x0}})))
x[0] = {{x0}}
for t in range({{T}}):
    x[t + 1] = {{A}} @ x[t]
```

### Simulate a Markov chain
verb: run
search: markov, transition matrix, states
```
rng = np.random.default_rng({{0}})
P = np.array({{[[0.9, 0.1], [0.5, 0.5]]}})     # rows sum to 1
s = [0]
for _ in range({{1000}}):
    s.append(rng.choice(len(P), p=P[s[-1]]))
```

### Find the long-run distribution of a Markov chain
verb: compute
search: stationary distribution, steady state, equilibrium
```
vals, vecs = np.linalg.eig({{P}}.T)      # P with rows summing to 1
pi = vecs[:, np.argmin(np.abs(vals - 1))].real
pi = pi / pi.sum()
```

### Simulate events arriving at random times
verb: run
search: poisson process, exponential waiting time, queue
```
rng = np.random.default_rng({{0}})
rate, T = {{2.0}}, {{10.0}}
n = rng.poisson(rate * T)
times = np.sort(rng.uniform(0, T, size=n))
waits = np.diff(times)                # about exponential(1 / rate)
```

### Estimate a quantity by random sampling
verb: compute
search: monte carlo, integral, random search, bootstrap
```
rng = np.random.default_rng({{0}})
x = rng.uniform({{a}}, {{b}}, size={{100_000}})
integral = ({{b}} - {{a}}) * np.mean({{f}}(x))

boot = [rng.choice({{data}}, size=len({{data}})).mean() for _ in range(2000)]
np.percentile(boot, [2.5, 97.5])      # bootstrap interval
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
arg: axis = in `concatenate`, the axis that gets longer; in `stack`, the position of the new one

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
arg: delimiter = the character between two values
arg: skiprows = how many lines to skip at the top, such as the header
arg: names = `True` takes the column names from the first line
arg: fmt = how to write each number: `"%.4f"` is 4 decimals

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
