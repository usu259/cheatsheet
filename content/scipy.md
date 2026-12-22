# SciPy

## Optimise

### Find the minimum of a function of one variable
verb: find
search: minimize_scalar, bounded, 1D
```
from scipy import optimize
res = optimize.minimize_scalar({{f}}, bounds=({{-3}}, {{3}}), method="bounded")
res.x, res.fun
```
To maximise, minimise `-f`.

### Find the minimum of a function of several variables
verb: find
search: minimize, BFGS, Nelder-Mead, jac, result
```
def f(x):
    return {{(x[0] - 1) ** 2 + (x[1] + 2) ** 2}}

res = optimize.minimize(f, x0=[0.0, 0.0], method="BFGS")
res.x, res.fun, res.success, res.nit, res.message
```
`Nelder-Mead` needs no derivatives. It finds a local minimum: try several `x0`.

### Keep the variables inside bounds
verb: configure
search: bounds, L-BFGS-B
```
res = optimize.minimize(f, x0, method="L-BFGS-B", bounds=[({{0}}, None), ({{-1}}, {{1}})])
```

### Fit your own curve to data
verb: train
search: curve_fit, nonlinear regression, p0, covariance
```
def model(x, a, b):
    return {{a * np.exp(-b * x)}}

params, cov = optimize.curve_fit(model, {{x}}, {{y}}, p0=[1.0, 0.1])
errors = np.sqrt(np.diag(cov))
y_hat = model({{x}}, *params)
```
arg: p0 = the starting guess, one per parameter; a bad one can make the fit fail
arg: bounds = the lowest and highest values allowed: `([0, 0], [10, 1])`

### Minimise a sum of squared residuals
verb: train
search: least_squares, robust loss, lstsq
```
def residuals(p, x, y):
    return {{p[0] * x + p[1]}} - y

res = optimize.least_squares(residuals, x0=[1, 0], args=({{x}}, {{y}}), loss="soft_l1")
res.x
```

### Solve an equation or a system
verb: find
search: root, root_scalar, brentq, fsolve, zero
```
optimize.brentq({{f}}, {{a}}, {{b}})                   # f(a), f(b) of opposite sign
sol = optimize.root(lambda v: [v[0] + v[1] - 3, v[0] - v[1] - 1], x0=[0, 0])
sol.x
```

## Constraints and linear programming

### Minimise with equality and inequality constraints
verb: find
search: constraints, trust-constr, SLSQP, Lagrange
```
cons = [{"type": "eq",   "fun": lambda x: {{x[0] + x[1] - 1}}},    # = 0
        {"type": "ineq", "fun": lambda x: {{x[0]}}}]              # >= 0
res = optimize.minimize(f, x0=[0.5, 0.5], constraints=cons, method="SLSQP")
```
`method="trust-constr"` also reports the multipliers in `res.v`.

### Solve a linear programme
verb: find
search: linprog, LP, simplex, highs, shadow price
```
# minimise c @ x   with A_ub @ x <= b_ub, A_eq @ x == b_eq
res = optimize.linprog(c={{[-3, -5]}},
                       A_ub={{[[1, 0], [0, 2], [3, 2]]}}, b_ub={{[4, 12, 18]}},
                       bounds=[(0, None)] * 2, method="highs")
res.x, res.fun
res.ineqlin.marginals          # shadow prices
```
To maximise, flip the sign of `c`; turn `>=` rows into `<=` the same way.

### Require integer solutions
verb: find
search: milp, integer programming, knapsack, assignment
```
from scipy.optimize import milp, LinearConstraint, Bounds
res = milp(c=-np.array({{values}}),
           constraints=LinearConstraint({{weights}}, ub={{capacity}}),
           integrality=np.ones(len({{values}})),
           bounds=Bounds(0, 1))
res.x
```
`optimize.linear_sum_assignment(cost)` solves one-to-one assignment.

## Global and heuristic search

### Search the whole space for the global minimum
verb: find
search: dual_annealing, differential_evolution, basinhopping, global optimisation
```
bounds = [({{-10}}, {{10}})] * {{2}}
optimize.dual_annealing({{f}}, bounds, seed=0)
optimize.differential_evolution({{f}}, bounds, seed=0)
optimize.basinhopping({{f}}, x0={{x0}}, niter=100)
```

### Write simulated annealing by hand
verb: find
search: temperature, cooling, metropolis, heuristic
```
rng = np.random.default_rng(0)
x = best = {{x0}}
T = {{100.0}}
for _ in range({{100_000}}):
    trial = x + rng.uniform(-{{0.15}}, {{0.15}})
    delta = {{f}}(trial) - {{f}}(x)
    if delta <= 0 or rng.random() < np.exp(-delta / T):
        x = trial
    if {{f}}(x) < {{f}}(best):
        best = x
    T *= {{0.9999}}
```

### Write a genetic algorithm by hand
verb: find
search: GA, selection, crossover, mutation, elitism
```
rng = np.random.default_rng(0)
pop = rng.uniform({{-10}}, {{10}}, size=({{100}}, {{dim}}))
for gen in range({{200}}):
    fit = np.array([{{f}}(p) for p in pop])
    parents = pop[np.argsort(fit)][:len(pop) // 2]          # keep the best half
    a, b = (parents[rng.integers(len(parents), size=len(pop) - len(parents))]
            for _ in range(2))
    mask = rng.random(a.shape) < 0.5
    kids = np.where(mask, a, b) + rng.normal(0, {{0.1}}, a.shape)
    pop = np.vstack([parents, kids])
best = min(pop, key={{f}})
```

### Use the geneticalgorithm package
verb: run
search: GA, variable_boundaries
```
from geneticalgorithm import geneticalgorithm as ga     # pip install geneticalgorithm
model = ga(function={{f}}, dimension={{1}}, variable_type="real",
           variable_boundaries=np.array([[-10, 10]]))
model.run()
model.output_dict["variable"], model.output_dict["function"]
```
`f` receives an array: return a single number such as `x[0] ** 2`.

## Gradients and Newton

### Descend along the gradient
verb: find
search: gradient descent, learning rate, 1D, 2D
```
x = np.array({{[2.0, 2.0]}})
for i in range({{1000}}):
    g = {{grad}}(x)
    if np.linalg.norm(g) < 1e-6:
        break
    x = x - {{0.01}} * g
```

### Use Newton's method
verb: find
search: Newton-Raphson, Hessian, second derivative
```
x = np.array({{[2.0, 2.0]}})
for i in range({{50}}):
    g, H = {{grad}}(x), {{hess}}(x)
    step = np.linalg.solve(H, g)
    x = x - step
    if np.linalg.norm(step) < 1e-8:
        break
```
It can converge to a maximum or saddle: check the eigenvalues of `H`.

### Get derivatives numerically
verb: compute
search: numdifftools, Gradient, Hessian, Jacobian, approx_fprime
```
import numdifftools as nd                 # pip install numdifftools
nd.Derivative({{f1}})({{x}})
nd.Gradient({{f}})({{x}})
nd.Hessian({{f}})({{x}})
nd.Jacobian({{F}})({{x}})                 # F returns a vector

optimize.approx_fprime({{x}}, {{f}}, 1e-6)    # SciPy only
```

### Tell what kind of stationary point it is
verb: check
search: eigenvalues, Hessian, minimum, maximum, saddle
```
w = np.linalg.eigvalsh({{H}})
if np.all(w > 0): kind = "minimum"
elif np.all(w < 0): kind = "maximum"
elif np.any(w > 0) and np.any(w < 0): kind = "saddle"
else: kind = "undecided"
```

## Differential equations

### Integrate a system of ODEs
verb: run
search: solve_ivp, RK45, ode, initial value problem
```
from scipy.integrate import solve_ivp
def rhs(t, y, a, b):
    prey, pred = y
    return [a * prey - 0.02 * prey * pred, 0.01 * prey * pred - b * pred]

sol = solve_ivp(rhs, t_span=(0, {{100}}), y0=[{{40}}, {{9}}], args=({{1.0}}, {{0.5}}),
                t_eval=np.linspace(0, {{100}}, 500), rtol=1e-6)
sol.t, sol.y            # sol.y has one row per variable
```
arg: t_span = the start and end time
arg: y0 = the starting value of each variable
arg: args = the extra parameters of `rhs`, after `t` and `y`
arg: t_eval = the times at which you want the result
arg: rtol = the relative error allowed; smaller is more precise but slower
For stiff problems use `method="Radau"` or `"BDF"`.

### Step an ODE forward with explicit Euler
verb: run
search: Euler, time step, Heun, Runge-Kutta
```
t = np.arange(0, {{T}} + {{dt}}, {{dt}})
y = np.zeros((len(t), len({{y0}})))
y[0] = {{y0}}
for n in range(len(t) - 1):
    y[n + 1] = y[n] + {{dt}} * np.array({{f}}(t[n], y[n]))
```
Too large a `dt` makes the solution blow up.

### Stop the integration when something happens
verb: configure
search: events, terminal, threshold, spike
```
def hit(t, y):
    return y[0] - {{threshold}}
hit.terminal, hit.direction = True, -1
sol = solve_ivp({{rhs}}, (0, 100), {{y0}}, events=hit)
sol.t_events[0]
```

## Finite differences (PDEs)

### Solve 1-D diffusion explicitly
verb: run
search: heat equation, FTCS, stability
```
L, N, T, D = {{1.0}}, {{50}}, {{0.1}}, {{1.0}}
dx = L / N
dt = 0.4 * dx**2 / D                 # stable if D dt / dx² <= 0.5
x = np.linspace(0, L, N + 1)
u = {{np.sin(np.pi * x)}}
F = D * dt / dx**2
for n in range(int(T / dt)):
    u[1:-1] += F * (u[2:] - 2 * u[1:-1] + u[:-2])
    u[0] = u[-1] = 0                 # Dirichlet boundaries
```

### Solve convection-diffusion implicitly (Crank-Nicolson)
verb: run
search: implicit scheme, sparse, tridiagonal, spsolve, backward Euler
```
from scipy import sparse
from scipy.sparse.linalg import spsolve
D, v, dx, dt = {{0.1}}, {{0.5}}, {{0.1}}, {{0.05}}
x = np.arange(0, {{10}} + dx, dx)
n, u = len(x), np.exp(-(x - 3) ** 2)
r, c = D * dt / (2 * dx**2), v * dt / (4 * dx)
off = np.ones(n - 1)
A = sparse.diags([-(r + c) * off, (1 + 2*r) * np.ones(n), -(r - c) * off], [-1, 0, 1], format="lil")
B = sparse.diags([(r + c) * off, (1 - 2*r) * np.ones(n), (r - c) * off], [-1, 0, 1], format="lil")
for M in (A, B):                      # fixed values at both ends
    M[0, :], M[-1, :] = 0, 0
    M[0, 0] = M[-1, -1] = 1
A, B = A.tocsr(), B.tocsr()
for step in range({{100}}):
    u = spsolve(A, B @ u)
```
Fully implicit: use `2*r`, `2*c` in `A` and take `B` as the identity.

### Use periodic boundaries
verb: run
search: roll, upwind, advection, Courant
```
C = {{v}} * {{dt}} / {{dx}}            # stable for 0 <= C <= 1
for n in range({{steps}}):
    u = u - C * (u - np.roll(u, 1))    # upwind, v > 0
```

### Check the stability of a scheme
verb: check
search: spectral radius, amplification matrix, von Neumann
```
G = np.linalg.solve({{A}}, {{B}})        # u_next = G @ u
np.max(np.abs(np.linalg.eigvals(G)))     # must be <= 1
```

## Sparse matrices

### Build a sparse matrix
verb: create
search: csr_matrix, diags, coo, eye
```
from scipy import sparse
S = sparse.csr_matrix({{A}})
D = sparse.diags([1, -2, 1], [-1, 0, 1], shape=({{n}}, {{n}}), format="csr")
M = sparse.coo_matrix(({{vals}}, ({{rows}}, {{cols}})), shape=({{n}}, {{m}})).tocsr()
S.nnz, S.toarray()
```

### Solve and find eigenvalues of sparse systems
verb: compute
search: spsolve, eigs, splu
```
from scipy.sparse.linalg import spsolve, splu, eigs
x = spsolve({{S}}, {{b}})
lu = splu({{S}}.tocsc()); x = lu.solve({{b}})     # reuse for many right-hand sides
vals, vecs = eigs({{S}}, k={{1}}, which="LM")
```

### Compute a matrix exponential
verb: compute
search: expm, linear ODE, continuous Markov chain
```
from scipy.linalg import expm
x_t = expm({{A}} * {{t}}) @ {{x0}}          # solves dx/dt = A x
```

## Statistics

### Use a probability distribution
verb: compute
search: pdf, cdf, ppf, rvs, norm, binom, poisson, expon
```
from scipy import stats
d = stats.norm(loc={{0}}, scale={{1}})
d.pdf({{x}}), d.cdf({{x}}), d.ppf(0.975), d.rvs(size=100, random_state=0)
stats.binom(n={{10}}, p={{0.3}}).pmf({{3}})
stats.poisson({{4}}).pmf(2), stats.expon(scale={{1/2}}).sf(1)
```

### Test whether two groups differ
verb: evaluate
search: t-test, ttest_ind, mannwhitneyu, paired, wilcoxon
```
stats.ttest_ind({{a}}, {{b}}, equal_var=False)       # Welch
stats.ttest_rel({{before}}, {{after}})               # paired
stats.mannwhitneyu({{a}}, {{b}})                     # no normality
stats.wilcoxon({{before}}, {{after}})
```

### Compare several groups or counts
verb: evaluate
search: anova, kruskal, chi-square, shapiro, levene
```
stats.f_oneway({{a}}, {{b}}, {{c}})
stats.kruskal({{a}}, {{b}}, {{c}})
stats.chi2_contingency({{table}})
stats.shapiro({{x}})            # normality
stats.levene({{a}}, {{b}})      # equal variances
```

### Measure association
verb: compute
search: pearsonr, spearmanr, linregress, zscore
```
stats.pearsonr({{x}}, {{y}})
stats.spearmanr({{x}}, {{y}})
r = stats.linregress({{x}}, {{y}}); r.slope, r.intercept, r.rvalue**2
stats.zscore({{x}})
```

### Estimate parameters by maximum likelihood
verb: train
search: MLE, logpdf, fit, negative log-likelihood
```
mu, sigma = stats.norm.fit({{data}})            # ready-made

def nll(p):
    mu, log_s = p
    return -stats.norm.logpdf({{data}}, mu, np.exp(log_s)).sum()
res = optimize.minimize(nll, x0=[0, 0])
res.x[0], np.exp(res.x[1])
```

## Integrate and interpolate

### Integrate a function
verb: compute
search: quad, dblquad, cumulative_trapezoid
```
from scipy.integrate import quad, dblquad, cumulative_trapezoid
val, err = quad({{f}}, {{0}}, np.inf)
dblquad(lambda y, x: {{x * y}}, 0, 1, 0, 2)          # note the order (y, x)
cumulative_trapezoid({{y}}, {{x}}, initial=0)
```

### Fill in values between data points
verb: transform
search: interp1d, CubicSpline, griddata
```
from scipy.interpolate import interp1d, CubicSpline, griddata
f = interp1d({{x}}, {{y}}, kind="linear", fill_value="extrapolate")
cs = CubicSpline({{x}}, {{y}}); cs({{x_new}}), cs({{x_new}}, 1)     # value, derivative
griddata({{points}}, {{values}}, ({{xx}}, {{yy}}), method="cubic")
```

## Distances, signals and images

### Compute distances between points or curves
verb: compute
search: euclidean, cdist, pdist, hausdorff
```
from scipy.spatial import distance
distance.euclidean({{a}}, {{b}})
distance.cdist({{A}}, {{B}})                    # all pairs
distance.squareform(distance.pdist({{X}}))
distance.directed_hausdorff({{u}}, {{v}})[0]    # max of both directions = Hausdorff
```

### Find the frequencies in a signal
verb: compute
search: fft, spectrum, rfft, filter
```
freqs = np.fft.rfftfreq(len({{sig}}), d={{1 / fs}})
power = np.abs(np.fft.rfft({{sig}}))
freqs[np.argmax(power[1:]) + 1]          # dominant frequency
```

### Filter an image or a mask
verb: clean
search: ndimage, gaussian_filter, median, binary_dilation, label
```
from scipy import ndimage
ndimage.gaussian_filter({{img}}, sigma={{1}})
ndimage.median_filter({{img}}, size={{3}})
ndimage.binary_dilation({{mask}}, iterations=1)
labels, n = ndimage.label({{mask}})
```
