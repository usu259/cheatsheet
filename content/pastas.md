# pastas

## Load and prepare

### Install pastas and load heads and stresses
verb: load
search: install, import, read_csv, oseries, prec, evap, series, pandas
```
# pip install pastas
import pandas as pd
import pastas as ps

head = pd.read_csv({{"head.csv"}}, index_col=0, parse_dates=True).squeeze()   # m above datum
prec = pd.read_csv({{"rain.csv"}}, index_col=0, parse_dates=True).squeeze()   # m/day
evap = pd.read_csv({{"evap.csv"}}, index_col=0, parse_dates=True).squeeze()   # m/day
```
Every series must be a `pd.Series` with a `DatetimeIndex`. Give rain and evaporation in m/day, not mm/day, or the gain parameters will be off by a factor 1000.

### Check that a series is valid for pastas
verb: check
search: validate_oseries, validate_stress, duplicates, nan, index, monotonic
```
from pastas.timeseries import validate_oseries, validate_stress
validate_oseries({{head}})    # observed heads: irregular steps are fine
validate_stress({{prec}})     # stresses: need a regular frequency
head = head[~head.index.duplicated()].dropna().sort_index()
```
Raises an error naming the problem (duplicate dates, NaN, unsorted index, no frequency).

### Resample a stress to daily values
verb: transform
search: time_weighted_resample, resample, daily, frequency, hourly
```
prec_d = {{prec}}.resample("D").sum()                     # hourly rain → daily totals
evap_d = {{evap}}.resample("D").mean().interpolate()
```
Pastas simulates at `freq="D"` by default; stresses at another step are resampled with the `settings` of the stress model.

## Build a model

### Create a model from observed heads
verb: create
search: Model, oseries, constant, name, freq
```
ml = ps.Model({{head}}, name={{"well_1"}})
```
A constant (base level `constant_d`) is added by default.

### Add rain and evaporation as recharge
verb: create
search: RechargeModel, Exponential, Gamma, Linear, FlexModel, recharge, net recharge
```
rm = ps.RechargeModel(ml, {{prec}}, {{evap}}, rfunc=ps.Exponential(),
                      recharge=ps.rch.Linear(), name="rch")
```
The most common first model. `ps.rch.Linear()` gives R = P − f·E; `ps.rch.FlexModel()` adds a soil reservoir for non-linear recharge.

### Add any stress with its own response
verb: create
search: StressModel, rfunc, settings, up, river, pumping, Gamma, Hantush
```
ps.StressModel(ml, {{river}}, rfunc=ps.Gamma(), name={{"river"}}, settings="waterlevel")
ps.StressModel(ml, {{pumping}}, rfunc=ps.Hantush(), name={{"well"}}, up=False, settings="well")
```
`up=False` forces a negative response (pumping lowers the head). Ready-made `settings`: `"prec"`, `"evap"`, `"well"`, `"waterlevel"`.

### Use pastas 1.x syntax
verb: create
search: add_stressmodel, old, version, deprecated, upgrade
```
# pastas 1.x: build the stress model, then add it
sm = ps.StressModel({{prec}}, rfunc=ps.Gamma(), name="prec", settings="prec")
ml.add_stressmodel(sm)
ml.add_noisemodel(ps.ArNoiseModel())
```
In pastas 2.x the model is the first argument and the stress model adds itself; `add_stressmodel` is deprecated. Check with `ps.__version__`.

### Choose a response function
verb: define
search: rfunc, Exponential, Gamma, Hantush, Polder, FourParam, DoubleExponential, Kraijenhoff, One, response
```
ps.Exponential()       # 2 parameters (A, a): fast, simple
ps.Gamma()             # 3 parameters (A, n, a): delayed peak, the usual default
ps.Hantush()           # pumping wells, leaky aquifers
ps.Polder()            # rivers and surface-water levels
ps.DoubleExponential() # fast + slow component
ps.FourParam()         # flexible, more parameters
```
Start simple (Exponential), move to Gamma if the fit or the residual autocorrelation calls for it.

### Add several wells with one response
verb: create
search: WellModel, HantushWellModel, distances, wells, pumping
```
ps.WellModel(ml, [{{q1}}, {{q2}}, {{q3}}], name="wells",
             distances=[{{50.0}}, {{120.0}}, {{300.0}}])
```
One Hantush response scaled by distance: fewer parameters than one StressModel per well.

### Add a step, a trend or a change in the system
verb: create
search: StepModel, LinearTrend, ChangeModel, tstart, tend, shift, jump, drift
```
ps.StepModel(ml, {{"2010-01-01"}}, name="step")             # sudden jump in level
ps.LinearTrend(ml, {{"2000-01-01"}}, {{"2020-12-31"}}, name="trend")
ps.ChangeModel(ml, {{prec}}, ps.Exponential(), ps.Exponential(),
               tchange={{"2010-01-01"}}, name="change")      # response changes at a date
```

### Add a threshold (drainage) response
verb: create
search: TarsoModel, threshold, drainage, dmin, dmax, non-linear
```
ml = ps.Model({{head}}, constant=False)        # Tarso has its own base levels
ps.TarsoModel(ml, {{prec}}, {{evap}}, oseries={{head}}, name="tarso")
```
Two drainage levels: the head responds faster when it rises above the threshold. Use it instead of a RechargeModel, not together.

### Add a noise model
verb: create
search: ArNoiseModel, ArmaNoiseModel, noise, autocorrelation, residuals
```
ps.ArNoiseModel(ml)       # AR(1) noise on the residuals
# ml.del_noisemodel()     # remove it again
```
Needed for correct standard errors when residuals are autocorrelated. Common practice: solve first without, then add it and solve again with `initial=False`.

## Calibrate

### Solve the model
verb: train
search: solve, calibrate, fit, tmin, tmax, warmup, report
```
ml.solve()                                              # prints the fit report
ml.solve(tmin={{"2005"}}, tmax={{"2015"}}, report=False)  # calibration period
```
`warmup` (days, default 3650) lets the stresses build up before `tmin`.

### Solve in two steps with a noise model
verb: train
search: noise, initial, two-step, ArNoiseModel
```
ml.solve(report=False)                   # first without noise
ps.ArNoiseModel(ml)
ml.solve(initial=False)                  # start from the previous optimum
```

### Fix or bound a parameter
verb: configure
search: set_parameter, initial, vary, pmin, pmax, fixed, bounds
```
ml.set_parameter({{"rch_f"}}, initial={{-1.0}}, vary=False)    # fix
ml.set_parameter({{"rch_A"}}, pmin={{0}}, pmax={{2000}})        # bound
ml.parameters                                              # initial, pmin, pmax, vary, optimal, stderr
```
Names are `<stressmodel name>_<parameter>`, e.g. `rch_A`, `rch_a`, `constant_d`.

### Use another solver
verb: configure
search: LeastSquares, Lmfit, Emcee, solver, mcmc, uncertainty
```
ps.solver.LeastSquares(ml)                           # the default (scipy)
ml.solve()

ps.solver.Emcee(ml, nwalkers={{20}}, nsteps={{2000}})    # MCMC: needs pip install emcee
ml.solve(initial=False)
```
In pastas 2.x the solver takes the model and attaches itself; in 1.x pass it as `ml.solve(solver=ps.LeastSquares())`.

## Evaluate

### Read the fit statistics
verb: evaluate
search: rsq, evp, rmse, aic, bic, kge, nse, stats, summary, fit_report
```
print(ml.fit_report())
ml.stats.rsq()          # R²
ml.stats.evp()          # explained variance percentage
ml.stats.rmse()
ml.stats.aic()          # compare models: lower is better
ml.stats.summary()      # all of them in one table
```

### Check the residuals
verb: check
search: diagnostics, autocorrelation, normality, ljung box, durbin watson, runs test
```
ml.stats.diagnostics()      # table with tests and p-values
ml.plots.diagnostics()      # residuals, histogram, ACF, probability plot
```
"Reject H0" on autocorrelation means the noise model or the stresses are not capturing everything; the standard errors are then unreliable.

### Look at the parameters and their uncertainty
verb: inspect
search: parameters, optimal, stderr, correlation, pcov, covariance
```
import numpy as np
ml.parameters[["optimal", "stderr"]]
pcov = ml.solver.pcov                      # covariance of the parameters
sd = np.sqrt(np.diag(pcov))
pcor = pcov / np.outer(sd, sd)             # correlation between parameters
```
Correlations close to ±1 mean the parameters cannot be told apart: simplify the model.

### Compare several models
verb: evaluate
search: CompareModels, compare, aic, best model
```
cm = ps.CompareModels([{{ml1}}, {{ml2}}])
cm.plot()
cm.get_metrics(metric_selection=["rsq", "aic", "bic"])
```

## Simulate and decompose

### Simulate heads and get residuals
verb: compute
search: simulate, residuals, noise, observations, prediction
```
sim = ml.simulate()                         # at the model frequency
sim = ml.simulate(tmin={{"1990"}}, tmax={{"2025"}})  # outside the calibration period
res = ml.residuals()
noise = ml.noise()                          # only with a noise model
obs = ml.observations()
```
Simulating outside the calibration period needs stresses that cover that period.

### Get the contribution of each stress
verb: compute
search: get_contribution, get_contributions, decomposition, effect
```
c = ml.get_contribution({{"rch"}})       # head change due to recharge
cs = ml.get_contributions()            # list, one per stress model
```

### Get the step and block response
verb: compute
search: get_step_response, get_block_response, response time, t95, gain, get_response_tmax
```
step = ml.get_step_response({{"rch"}})     # tends to the gain
block = ml.get_block_response({{"rch"}})
ml.get_response_tmax({{"rch"}}, cutoff=0.95)   # days to reach 95 % of the response
```

## Plot

### Plot observed and simulated heads
verb: plot
search: plot, simulation, observed, fit
```
ax = ml.plot()
```

### Plot the full results
verb: plot
search: results, step response, parameters, contributions
```
ml.plots.results()               # fit, residuals, contributions, responses, parameters
ml.plots.results(tmin={{"2005"}}, tmax={{"2015"}})
```
The figure most often used in reports.

### Plot the decomposition into contributions
verb: plot
search: decomposition, stacked_results, contributions
```
ml.plots.decomposition()
ml.plots.stacked_results()
```

### Plot stresses and responses
verb: plot
search: stresses, step_response, block_response
```
ml.plots.stresses()
ml.plots.step_response()
ml.plots.block_response()
```

## Groundwater statistics

### Compute the standardized groundwater index
verb: compute
search: sgi, drought, index, standardized
```
sgi = ps.stats.sgi({{head}})
```
Normalised per calendar month: negative values are drier than usual.

### Compute GHG, GLG and GVG
verb: aggregate
search: ghg, glg, gvg, dutch, average highest, lowest, spring
```
ps.stats.dutch.ghg({{head}})   # mean highest groundwater level
ps.stats.dutch.glg({{head}})   # mean lowest
ps.stats.dutch.gvg({{head}})   # spring level
```
Dutch statistics based on the 14th and 28th of each month; use the simulated series (`ml.simulate()`) to fill gaps.

### Compute groundwater signatures
verb: compute
search: signatures, recession, rise rate, seasonality, variability, classify wells
```
from pastas.stats import signatures as sig
sig.cv_period_mean({{head}})        # how much the yearly means vary
sig.rise_rate({{head}})             # how fast the head rises
sig.recession_constant({{head}})    # how fast it falls back
sig.date_max({{head}})              # when in the year it is highest
```
About 35 hydrological signatures for classifying wells, one function each. Most assume a daily series.

## Save and load

### Save and load a model
verb: save
search: to_file, io.load, pas, json, to_dict
```
ml.to_file({{"model.pas"}})          # JSON with series and parameters
ml = ps.io.load({{"model.pas"}})
d = ml.to_dict()
```
`pastastore` (separate package) manages many models and series in a database.

### Copy a model to try a variant
verb: create
search: copy, variant, duplicate
```
ml2 = ml.copy(name={{"well_1_gamma"}})
```
