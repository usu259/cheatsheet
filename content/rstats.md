# Statistics in R

## Describe and check

### Describe the data per group
verb: inspect
search: descriptive, table1, aggregate, xtabs
```
aggregate({{y}} ~ {{g}}, data = {{df}}, FUN = function(v) c(mean = mean(v), sd = sd(v), n = length(v)))
table1::table1(~ {{y}} + {{x}} | {{g}}, data = {{df}})
xtabs(~ {{a}} + {{b}}, data = {{df}})
```

### Check normality
verb: check
search: qqnorm, shapiro.test, histogram, residuals
```
qqnorm({{x}}); qqline({{x}})
hist({{x}})
shapiro.test({{x}})
tapply({{df}}$y, {{df}}$g, shapiro.test)
```
Check the residuals of a model, not the raw response.

### Check equal variances
verb: check
search: leveneTest, bartlett, car, heteroscedasticity
```
car::leveneTest({{y}} ~ {{g}}, data = {{df}})
bartlett.test({{y}} ~ {{g}}, data = {{df}})
```

## Compare groups

### Compare two groups
verb: evaluate
search: t.test, Welch, paired, wilcox.test, Mann-Whitney
```
t.test({{y}} ~ {{g}}, data = {{df}})                  # Welch by default
t.test({{before}}, {{after}}, paired = TRUE)
wilcox.test({{y}} ~ {{g}}, data = {{df}})             # rank based
t.test({{x}}, mu = {{0}})                             # one sample
```

### Compare several groups
verb: evaluate
search: aov, ANOVA, oneway.test, kruskal.test, TukeyHSD
```
m <- aov({{y}} ~ {{g}}, data = {{df}})
summary(m)
TukeyHSD(m)                                      # which pairs differ
oneway.test(y ~ g, data = df)                    # unequal variances
kruskal.test(y ~ g, data = df)                   # not normal
```

### Analyse two factors and their interaction
verb: evaluate
search: two-way ANOVA, Anova type II, interaction.plot
```
m <- lm({{y}} ~ {{a}} * {{b}}, data = {{df}})
car::Anova(m, type = 2)
with({{df}}, interaction.plot(a, b, y))
```
`anova(m)` is sequential (type I): the order of terms matters in unbalanced data.

### Correct for multiple testing
verb: transform
search: p.adjust, Bonferroni, Holm, Benjamini-Hochberg, FDR, pairwise
```
p.adjust({{pvals}}, method = "holm")       # family-wise error
p.adjust({{pvals}}, method = "BH")         # false discovery rate
pairwise.t.test({{df}}$y, {{df}}$g, p.adjust.method = "holm")
```

### Test counts and proportions
verb: evaluate
search: chisq.test, fisher.test, prop.test, binom.test
```
tab <- table({{df}}$a, {{df}}$b)
chisq.test(tab)
fisher.test(tab)                 # small counts
prop.test(x = c({{15}}, {{25}}), n = c(100, 100))
binom.test({{15}}, {{100}}, p = 0.5)
```

## Linear models

### Fit and read a linear model
verb: train
search: lm, summary, coef, confint, formula
```
m <- lm({{y}} ~ {{x1}} + {{x2}}, data = {{df}})
summary(m)
coef(m); confint(m)
# y ~ a:b interaction only, a*b = a + b + a:b, y ~ . all, I(x^2), log(y)
```

### Check the model assumptions
verb: check
search: diagnostics, residuals, fitted, vif, leverage
```
par(mfrow = c(2, 2)); plot({{m}}); par(mfrow = c(1, 1))
plot(fitted(m), resid(m)); abline(h = 0)
car::vif(m)                  # collinearity, > 5 is a warning
car::ncvTest(m)              # non-constant variance
```

### Get confidence and prediction intervals
verb: compute
search: predict, interval, newdata
```
new <- data.frame({{x1}} = {{c(1, 2)}}, {{x2}} = {{c(0, 0)}})
predict({{m}}, newdata = new, interval = "confidence")    # for the mean
predict(m, newdata = new, interval = "prediction")        # for a new observation
```

### Compare models and select variables
verb: evaluate
search: anova, AIC, step, MuMIn, dredge, R squared
```
anova({{m_small}}, {{m_big}})
AIC(m_small, m_big); BIC(m_small, m_big)
step(m_big, direction = "backward")
options(na.action = "na.fail"); MuMIn::dredge(m_big)
```

### Compare groups after a model
verb: evaluate
search: emmeans, estimated marginal means, contrasts, pairs
```
library(emmeans)
em <- emmeans({{m}}, specs = ~ {{g}})
em
pairs(em, adjust = "tukey")
contrast(em, "trt.vs.ctrl", ref = 1)
plot(em)
```

## Other models

### Model a yes/no or count response
verb: train
search: glm, logistic regression, poisson, odds ratio
```
m <- glm({{y01}} ~ {{x}}, family = binomial, data = {{df}})
exp(coef(m))                                    # odds ratios
predict(m, newdata = {{new}}, type = "response")
glm({{count}} ~ {{x}}, family = poisson, data = {{df}})
car::Anova(m)
```

### Add random effects (mixed model)
verb: train
search: lmer, lme4, lmerTest, random intercept, random slope, nlme
```
library(lmerTest)                 # lmer with p-values
m <- lmer({{y}} ~ {{x}} + (1 | {{site}}), data = {{df}})
lmer(y ~ x + (x | site), data = df)        # random slope too
summary(m)
ranef(m); fixef(m); VarCorr(m)
anova(m)
nlme::lme(y ~ x, random = ~ 1 | site, data = df)
```

### Check a mixed model
verb: check
search: residuals, random effects, qqnorm, fitted
```
plot(fitted({{m}}), resid({{m}})); abline(h = 0)
qqnorm(resid(m)); qqline(resid(m))
qqnorm(ranef(m)${{site}}[, "(Intercept)"])
lme4::isSingular(m)           # random part too complex for the data
```

### Allow unequal variances or skewed responses
verb: train
search: gls, varIdent, weights, transformation, log, boxcox, robust, rfit
```
nlme::gls({{y}} ~ {{g}}, weights = nlme::varIdent(form = ~ 1 | {{g}}), data = {{df}})
lm(log(y) ~ g, data = df)
MASS::boxcox(y ~ g, data = df)         # suggests a power transform
Rfit::rfit(y ~ g, data = df)           # rank-based regression
```

## Simulate

### Check a method by simulation
verb: run
search: type I error, power, replicate, mvrnorm, non-normal
```
set.seed(1)
p <- replicate({{5000}}, t.test(rnorm({{20}}), rnorm(20, mean = {{0}}))$p.value)
mean(p < 0.05)             # type I error if the true difference is 0, else power

MASS::mvrnorm({{100}}, mu = c(0, 0), Sigma = matrix(c(1, .5, .5, 1), 2))
mnonr::unonr(100, mu = c(0, 0), Sigma = diag(2), skewness = c(1, 1), kurtosis = c(4, 4))
```

### Find the sample size you need
verb: compute
search: power.t.test, power analysis
```
power.t.test(delta = {{0.5}}, sd = {{1}}, power = 0.8, sig.level = 0.05)
power.anova.test(groups = 4, between.var = {{1}}, within.var = {{3}}, power = 0.8)
```
