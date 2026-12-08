# R

## Set up

### Install and load packages
verb: configure
search: install.packages, library, require, namespace
```
install.packages(c({{"dplyr"}}, {{"ggplot2"}}))
library({{dplyr}})
{{dplyr}}::filter(df, x > 0)       # use one function without loading
```

### Set the working folder
verb: configure
search: setwd, getwd, rstudioapi, file.path, list.files
```
getwd()
setwd(dirname(rstudioapi::getActiveDocumentContext()$path))   # folder of this script
file.path({{"data"}}, {{"a.csv"}})
list.files({{"data"}}, pattern = "\\.csv$", recursive = TRUE, full.names = TRUE)
```

### Get help
verb: find
search: help, example, args, str
```
?{{mean}}
??{{"linear model"}}
args({{lm}})
example({{boxplot}})
str({{obj}})              # what is inside
```

## Vectors

### Create vectors and sequences
verb: create
search: c, seq, rep, seq_along
```
x <- c(3, 1, 4)
1:10
seq(0, 1, by = {{0.25}})
seq(0, 1, length.out = 5)
rep(c("a", "b"), times = 3)     # a b a b a b
rep(c("a", "b"), each = 3)      # a a a b b b
```

### Take elements of a vector
verb: select
search: indexing, which, head, negative index
```
{{x}}[1]                  # first: R counts from 1
{{x}}[-1]                 # all but the first
{{x}}[c(1, 3)]
{{x}}[{{x}} > 2]
which({{x}} > 2)          # positions
which.max({{x}}); which.min({{x}})
head({{x}}, 3); tail({{x}}, 3)
```

### Summarise a vector
verb: aggregate
search: mean, median, sd, quantile, range, table
```
length({{x}}); sum({{x}}); mean({{x}}); median({{x}})
sd({{x}}); var({{x}}); range({{x}})
quantile({{x}}, c(0.25, 0.75))
table({{x}}); prop.table(table({{x}}))
mean({{x}}, na.rm = TRUE)        # ignore missing values
```

### Sort, rank and compare
verb: sort
search: sort, order, rank, rev, unique, %in%
```
sort({{x}}, decreasing = TRUE)
{{x}}[order({{x}})]
rank({{x}}); rev({{x}}); unique({{x}}); duplicated({{x}})
{{x}} %in% c({{1}}, {{2}})
cumsum({{x}}); diff({{x}})
```

### Deal with missing values
verb: clean
search: NA, is.na, na.omit, ifelse, NaN, Inf
```
sum(is.na({{x}}))
{{x}}[!is.na({{x}})]
{{x}}[is.na({{x}})] <- {{0}}
na.omit({{df}})
{{x}}[is.nan({{x}}) | is.infinite({{x}})] <- NA
ifelse({{x}} > 0, "pos", "neg")
```

## Data frames and lists

### Create and inspect a data frame
verb: inspect
search: data.frame, str, summary, head, dim, names
```
df <- data.frame(id = 1:3, g = c("a", "b", "a"), y = c(2.1, 3.4, 5.0))
str(df); summary(df); head(df)
dim(df); nrow(df); ncol(df); names(df)
```

### Take rows and columns
verb: select
search: dollar, brackets, subset
```
{{df}}$y
{{df}}[["y"]]
{{df}}[1:5, c("id", "y")]
{{df}}[{{df}}$y > {{3}}, ]          # note the comma
subset({{df}}, y > 3 & g == "a", select = c(id, y))
```

### Add, rename and combine
verb: combine
search: cbind, rbind, merge, colnames, rownames
```
{{df}}$z <- {{df}}$y * 2
names({{df}})[names({{df}}) == "z"] <- "double"
rbind({{df1}}, {{df2}})            # same columns
cbind({{df1}}, {{df2}})            # same number of rows
merge({{df1}}, {{df2}}, by = {{"id"}}, all.x = TRUE)    # left join
```

### Work with lists and matrices
verb: create
search: list, matrix, apply, t, dim
```
l <- list(a = 1, b = "text"); l$a; l[["b"]]
m <- matrix(1:6, nrow = 2, byrow = TRUE)
m[1, ]; t(m); dim(m)
m %*% t(m)              # matrix product; * is element by element
colMeans(m); rowSums(m); solve({{A}}, {{b}}); eigen({{A}}); diag(3)
as.matrix({{df}}); as.data.frame(m)
```

## Types, factors and text

### Convert types
verb: transform
search: as.numeric, as.character, as.factor, class
```
class({{x}})
as.numeric({{x}}); as.character({{x}}); as.integer({{x}}); as.logical({{x}})
as.numeric(as.character({{f}}))     # factor of numbers to numbers
```

### Control the levels of a factor
verb: transform
search: factor, levels, relevel, reorder, droplevels
```
f <- factor({{x}}, levels = c({{"low"}}, {{"mid"}}, {{"high"}}))
levels(f)
f <- relevel(factor({{x}}), ref = {{"control"}})
f <- reorder({{group}}, {{value}}, FUN = median)
droplevels(f)
```

### Build and cut strings
verb: transform
search: paste, paste0, sprintf, sub, gsub, grepl, substr
```
paste("a", "b"); paste0({{"file_"}}, 1:3, ".csv")
sprintf("%.2f %s", {{x}}, {{"m"}})
sub("\\.csv$", "", {{name}})          # first match; gsub for all
grepl("^ab", {{x}}); substr({{x}}, 1, 3)
strsplit({{x}}, ",")[[1]]; toupper({{x}}); basename({{path}}); dirname({{path}})
```

## Control flow and functions

### Repeat and choose
verb: loop
search: for, while, if, else, seq_along, next, break
```
for (i in seq_along({{x}})) {
  if (is.na({{x}}[i])) next
  else if ({{x}}[i] > 10) break
}
while ({{cond}}) {
  ...
}
```

### Write a function
verb: define
search: function, default, return, stop, source
```
{{f}} <- function(x, digits = 2) {
  if (!is.numeric(x)) stop("x must be numeric")
  round(mean(x), digits)       # last value is returned
}
source({{"functions.R"}})       # load functions from a file
```

### Apply a function to many things
verb: loop
search: lapply, sapply, apply, tapply, do.call, Map
```
lapply({{list}}, {{f}})              # returns a list
sapply({{list}}, {{f}})              # simplifies to a vector
apply({{m}}, 2, max)                 # 1 = rows, 2 = columns
tapply({{df}}$y, {{df}}$g, mean)     # per group
do.call(rbind, lapply({{files}}, read.csv))
sapply({{x}}, function(v) v^2)
```

## Read and write

### Read a delimited text file
verb: load
search: read.csv, read.delim, read_delim, read_csv, sep, dec
```
df <- read.csv({{"data.csv"}}, stringsAsFactors = TRUE)
df <- read.delim({{"data.txt"}}, sep = {{";"}}, dec = {{"."}}, header = TRUE)
library(readr)
df <- read_delim({{"data.csv"}}, delim = ",")
```

### Read Excel and large files
verb: load
search: readxl, read_excel, data.table, fread, fwrite
```
readxl::read_excel({{"data.xlsx"}}, sheet = 1)
library(data.table)
dt <- fread({{"big.csv"}}, select = c({{"a"}}, {{"b"}}))
fwrite(dt, {{"out.csv"}})
```

### Save results
verb: save
search: write.csv, saveRDS, readRDS, save, sink
```
write.csv({{df}}, {{"out.csv"}}, row.names = FALSE)
saveRDS({{obj}}, {{"obj.rds"}})
obj <- readRDS({{"obj.rds"}})
save({{a}}, {{b}}, file = "both.RData"); load("both.RData")
```

## Base plots

### Draw points and lines
verb: plot
search: plot, lines, points, abline, legend, curve
```
plot({{x}}, {{y}}, type = "p", pch = 19, xlab = "x", ylab = "y", main = {{"Title"}})
lines({{x}}, {{y2}}, col = "red", lwd = 2)
points({{x}}, {{y3}}, col = "blue")
abline(h = 0, v = 1, lty = 2); abline(lm({{y}} ~ {{x}}))
legend("topleft", legend = c("a", "b"), col = c("red", "blue"), lty = 1)
curve(sin(x), from = 0, to = 2 * pi)
```

### Draw distributions and several panels
verb: plot
search: hist, boxplot, barplot, par mfrow, pairs, pdf, png
```
par(mfrow = c(1, 3))
hist({{x}}, breaks = 30)
boxplot({{y}} ~ {{g}}, data = {{df}})
barplot(table({{g}}))
par(mfrow = c(1, 1))
pairs({{df}})
png({{"plot.png"}}, width = 1600, height = 1000, res = 200); plot(1:10); dev.off()
```

## Random and speed

### Generate random data reproducibly
verb: create
search: set.seed, rnorm, runif, rbinom, rpois, sample
```
set.seed({{1}})
rnorm({{100}}, mean = 0, sd = 1)
runif(10, 0, 1); rexp(10, rate = 2); rpois(10, 3); rbinom(10, size = 5, prob = 0.3)
sample({{x}}, size = 5, replace = TRUE)
dnorm(0); pnorm(1.96); qnorm(0.975)      # density, probability, quantile
expand.grid(a = 1:2, b = c("x", "y"))    # every combination
```

### Run work on several cores
verb: configure
search: parallel, doParallel, makePSOCKcluster, foreach
```
library(doParallel)
cl <- makePSOCKcluster(parallel::detectCores() - 1)
registerDoParallel(cl)
res <- foreach(i = 1:{{100}}) %dopar% {{f}}(i)
stopCluster(cl); registerDoSEQ()
```

### Report in R Markdown or Quarto
verb: save
search: knitr, chunk, render, qmd, kable
```
#| echo: false          # chunk option: hide the code
#| warning: false
#| fig-width: 8
knitr::kable({{df}}, digits = 2)
rmarkdown::render({{"report.Rmd"}})
quarto::quarto_render({{"report.qmd"}})
```
