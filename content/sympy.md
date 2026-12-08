# SymPy

## Set up

### Create symbols and expressions
verb: create
search: symbols, install, assumptions, rational
```
# pip install sympy
import sympy as sp
x, y, z = sp.symbols("x y z")
a = sp.symbols("a", positive=True)
expr = {{x**2 + 2*x*y + y**2}}
sp.Rational(1, 3)                # exact, unlike 1/3
```

### Simplify, expand and factor
verb: transform
search: simplify, expand, factor, collect
```
sp.simplify({{expr}})
sp.expand({{expr}})
sp.factor({{expr}})
sp.collect({{expr}}, x)
```

### Put numbers into an expression
verb: compute
search: subs, evalf, N
```
{{expr}}.subs(x, {{2}})
{{expr}}.subs({x: 1, y: 2}).evalf()
sp.N(sp.pi, 10)
```

### Turn an expression into a fast NumPy function
verb: create
search: lambdify, plot symbolic
```
f = sp.lambdify([x, y], {{expr}}, "numpy")
f({{xx}}, {{yy}})
```

## Calculus

### Differentiate
verb: compute
search: diff, derivative, partial
```
sp.diff({{expr}}, x)
sp.diff({{expr}}, x, 2)            # second derivative
sp.diff({{expr}}, x, y)            # mixed
```

### Integrate, take limits and expand in series
verb: compute
search: integrate, limit, series, Taylor
```
sp.integrate({{expr}}, x)
sp.integrate({{sp.exp(-x)}}, (x, 0, sp.oo))
sp.limit({{sp.sin(x)/x}}, x, 0)
sp.series({{sp.exp(x)}}, x, 0, 4).removeO()
```

## Equations

### Solve equations
verb: find
search: solve, Eq, nsolve, roots
```
sp.solve(sp.Eq({{x**2}}, {{4}}), x)
sp.solve([{{x + y - 3}}, {{x - y - 1}}], [x, y], dict=True)      # expressions = 0
sp.nsolve({{sp.cos(x) - x}}, x, 1)                                # numeric
```

### Solve a differential equation
verb: find
search: dsolve, ODE, Function, initial condition
```
t = sp.symbols("t")
u = sp.Function("u")
sp.dsolve(sp.Eq(u(t).diff(t), {{-2}} * u(t)), u(t), ics={u(0): {{1}}})
```

## Matrices and optimisation

### Work with symbolic matrices
verb: compute
search: Matrix, det, inv, eigenvals, eigenvects, eye
```
A = sp.Matrix({{[[1, 2], [3, 4]]}})
A.det(), A.inv(), A.T, A**3
A.eigenvals()               # {value: multiplicity}
A.eigenvects()
(A - sp.symbols("lam") * sp.eye(2)).det()
```

### Find and classify stationary points
verb: find
search: gradient, Hessian, jacobian, minimum, saddle
```
f = {{x**3 - 3*x + y**2}}
grad = [sp.diff(f, v) for v in (x, y)]
H = sp.hessian(f, (x, y))
for p in sp.solve(grad, [x, y], dict=True):
    print(p, H.subs(p).eigenvals())
```
All eigenvalues positive: minimum; all negative: maximum; mixed signs: saddle.

### Solve a constrained problem with Lagrange multipliers
verb: find
search: Lagrangian, constraint, KKT
```
lam = sp.symbols("lam")
f = {{x * y}}
g = {{x + y - 10}}                     # constraint g = 0
L = f - lam * g
sols = sp.solve([L.diff(v) for v in (x, y, lam)], [x, y, lam], dict=True)
[(s, f.subs(s)) for s in sols]
```

## Show

### Print formulas readably
verb: inspect
search: latex, pprint, display
```
sp.pprint({{expr}})
print(sp.latex({{expr}}))
sp.init_printing()          # rendered formulas in notebooks
```
