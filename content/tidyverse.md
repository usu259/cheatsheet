# dplyr and tidyr

## Set up

### Load and chain steps with pipes
verb: configure
search: tidyverse, install, pipe
```
# install.packages("tidyverse")
library(dplyr); library(tidyr); library(readr)
{{df}} |> filter(y > 0) |> head()        # %>% does the same
glimpse({{df}})
```

## Rows

### Keep the rows that meet a condition
verb: filter
search: filter, %in%, between, is.na
```
{{df}} |> filter({{y}} > 0, {{g}} == "a")        # comma means AND
{{df}} |> filter(g %in% c("a", "b") | is.na(y))
{{df}} |> filter(between(y, 1, 5))
```

### Sort, deduplicate and take some rows
verb: sort
search: arrange, desc, distinct, slice, slice_max
```
{{df}} |> arrange({{g}}, desc({{y}}))
{{df}} |> distinct({{id}}, .keep_all = TRUE)
{{df}} |> slice(1:5)
{{df}} |> slice_max({{y}}, n = 3, by = {{g}})
{{df}} |> slice_sample(n = 10)
```

## Columns

### Take, drop and rename columns
verb: select
search: select, starts_with, where, rename, pull, relocate
```
{{df}} |> select({{id}}, {{y}})
{{df}} |> select(-{{g}}, starts_with("x"), where(is.numeric))
{{df}} |> rename({{new}} = {{old}})
{{df}} |> pull({{y}})                  # as a plain vector
{{df}} |> relocate({{y}}, .before = 1)
```

### Create or change columns
verb: transform
search: mutate, if_else, case_when, across
```
{{df}} |> mutate(z = y * 2,
             flag = if_else(y > 0, "yes", "no"),
             class = case_when(y < 1 ~ "low",
                               y < 5 ~ "mid",
                               .default = "high"))
{{df}} |> mutate(across(where(is.numeric), \(v) as.numeric(scale(v))))
```

### Fill or drop missing values
verb: clean
search: replace_na, drop_na, fill, coalesce, na_if
```
{{df}} |> drop_na({{y}})
{{df}} |> mutate(y = replace_na(y, {{0}}))
{{df}} |> fill({{y}}, .direction = "down")
{{df}} |> mutate(y = na_if(y, {{-999}}))
coalesce({{a}}, {{b}})              # first non-missing
```

## Groups

### Summarise per group
verb: aggregate
search: group_by, summarise, n, reframe, .by
```
{{df}} |>
  group_by({{g}}) |>
  summarise(n = n(), mean = mean({{y}}, na.rm = TRUE), sd = sd(y),
            .groups = "drop")
{{df}} |> summarise(total = sum(y), .by = {{g}})
{{df}} |> count({{g}}, sort = TRUE)
```

### Compute within each group, keeping the rows
verb: transform
search: grouped mutate, row_number, first, last, rank, ungroup
```
{{df}} |>
  group_by({{id}}) |>
  mutate(rel = y - mean(y),
         i = row_number(),
         from_start = y - first(y),
         to_end = last(y) - y,
         r = min_rank(desc(y))) |>
  ungroup()
```

### Summarise many columns at once
verb: aggregate
search: across, list of functions, pivot
```
{{df}} |> group_by({{g}}) |>
  summarise(across(where(is.numeric), list(mean = mean, sd = sd), .names = "{.col}_{.fn}"))
```

### Pass a column name to your own function
verb: define
search: embrace, curly-curly, tidy evaluation
```
{{summ}} <- function(data, col) {
  data |> summarise(m = mean(\{{ col }}))
}
{{summ}}(df, y)
```
For a column name held as a string use `.data[[name]]`.

## Combine and reshape

### Join two tables
verb: combine
search: left_join, inner_join, full_join, semi_join, anti_join
```
{{a}} |> left_join({{b}}, by = {{"id"}})
{{a}} |> inner_join({{b}}, by = join_by(id == key))
{{a}} |> semi_join({{b}}, by = "id")     # rows of a with a match
{{a}} |> anti_join({{b}}, by = "id")     # rows of a without one
```

### Stack tables
verb: combine
search: bind_rows, bind_cols, .id, many files
```
bind_rows({{a}}, {{b}}, .id = "source")
bind_cols({{a}}, {{b}})                 # same row order assumed
files <- list.files({{"data"}}, full.names = TRUE)
files |> lapply(readr::read_csv) |> bind_rows()
```

### Switch between long and wide
verb: transform
search: pivot_longer, pivot_wider, melt, gather, spread
```
{{df}} |> pivot_longer(cols = -{{id}}, names_to = "variable", values_to = "value")
{{long}} |> pivot_wider(names_from = {{variable}}, values_from = {{value}})
```

### Split and unite columns
verb: transform
search: separate, unite
```
{{df}} |> separate_wider_delim({{code}}, delim = "_", names = c("a", "b"))
{{df}} |> unite("key", {{a}}, {{b}}, sep = "_")
```

## Dates and strings

### Parse dates and times
verb: transform
search: lubridate, ymd_hms, as.POSIXct, as.Date, timezone
```
library(lubridate)
ymd({{"2026-03-01"}}); dmy({{"01/03/2026"}})
t <- ymd_hms({{"2026-03-01 14:30:00"}}, tz = "UTC")
as.POSIXct({{x}}, format = "%Y/%m/%d %H:%M:%S", tz = "UTC")
year(t); month(t); day(t); hour(t); wday(t, label = TRUE)
```

### Compute with dates
verb: compute
search: difftime, floor_date, interval, round time
```
difftime({{t2}}, {{t1}}, units = "secs") |> as.numeric()
floor_date({{t}}, "10 minutes"); round_date(t, "hour")
{{t}} + days(1) + hours(2)
{{df}} |> filter(as.Date(time) >= as.Date("2026-01-01"))
```

### Work with text columns
verb: clean
search: stringr, str_detect, str_replace, str_extract
```
library(stringr)
str_detect({{x}}, {{"^ab"}})
str_replace_all({{x}}, " ", "_")
str_extract({{x}}, "\\d+")
str_trim({{x}}); str_to_lower({{x}}); str_c("a", "b", sep = "-")
```

## Sequences and big tables

### Compare with the previous or next row
verb: compute
search: lag, lead, shift, time difference
```
{{df}} |> group_by({{id}}) |>
  mutate(dt = as.numeric(difftime(lead(time), time, units = "secs")),
         change = y - lag(y))
```

### Smooth over a moving window
verb: transform
search: zoo, rollmean, rollapply, moving average
```
library(zoo)
{{df}} |> mutate(avg = rollmean(y, k = {{5}}, fill = NA, align = "center"),
             top = rollapply(y, width = 5, FUN = max, fill = NA))
```

### Work fast on millions of rows
verb: aggregate
search: data.table, :=, by, rbindlist, dtplyr
```
library(data.table)
dt <- as.data.table({{df}})
dt[y > 0, .(mean = mean(y), n = .N), by = g]     # rows, columns, groups
dt[, z := y * 2]                                  # add in place
rbindlist(lapply({{files}}, fread))

library(dtplyr)                                   # dplyr syntax, data.table speed
dt |> lazy_dt() |> filter(y > 0) |> as_tibble()
```
