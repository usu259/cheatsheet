# Multivariate analysis in R

## Explore

### Standardise the variables
verb: transform
search: scale, center, covariance
```
Z <- scale({{X}})                  # mean 0, sd 1 per column
cov({{X}}); colMeans({{X}})
mahalanobis({{X}}, colMeans(X), cov(X))      # squared distances, outliers
```

### See correlations between many variables
verb: plot
search: cor, corrplot, pairs, ggpairs, ellipse
```
R <- cor({{X}}, use = "complete.obs")
corrplot::corrplot(R, method = "circle", order = "hclust")
pairs(X, col = {{group}})
GGally::ggpairs({{df}})
```

### Draw many variables at once
verb: plot
search: parcoord, parallel coordinates, plot3d, rgl, stars
```
MASS::parcoord({{X}}, col = as.integer(factor({{group}})))
rgl::plot3d(X[, 1:3], col = as.integer(factor(group)))
stars(head(X, 20))
```

## Reduce dimensions

### Run a principal component analysis
verb: transform
search: prcomp, PCA, explained variance, scree
```
p <- prcomp({{X}}, center = TRUE, scale. = TRUE)
summary(p)                      # proportion of variance
screeplot(p, type = "lines")
head(p$x)                       # scores
p$rotation                      # loadings
```

### Interpret the components
verb: plot
search: biplot, loadings, autoplot, ggfortify
```
biplot({{p}})
library(ggfortify)
autoplot(p, data = {{df}}, colour = {{"group"}}, loadings = TRUE, loadings.label = TRUE)
```

### Place objects from their distances
verb: transform
search: cmdscale, MDS, multidimensional scaling, isoMDS, vegan
```
d <- dist({{X}}, method = "euclidean")
mds <- cmdscale(d, k = 2, eig = TRUE)
plot(mds$points); text(mds$points, labels = rownames(X))
MASS::isoMDS(d)                      # non-metric
vegan::metaMDS({{abundance}}, distance = "bray")
```

### Embed nonlinear structure
verb: transform
search: Rtsne, t-SNE, perplexity
```
ts <- Rtsne::Rtsne(unique({{X}}), perplexity = {{30}})
plot(ts$Y)
```

## Cluster

### Compute distances
verb: compute
search: dist, manhattan, binary, daisy, gower
```
dist({{X}}, method = "manhattan")      # euclidean, maximum, binary
as.dist(1 - cor(t(X)))                 # correlation distance
cluster::daisy({{df}}, metric = "gower")    # mixed types
```

### Build a hierarchical clustering
verb: train
search: hclust, dendrogram, ward, linkage, cutree
```
hc <- hclust(dist(scale({{X}})), method = "ward.D2")   # single, complete, average
plot(hc, hang = -1)
rect.hclust(hc, k = {{4}}, border = "red")
groups <- cutree(hc, k = 4)
```

### Cluster with k-means
verb: train
search: kmeans, nstart, centers, fuzzy, cmeans
```
set.seed(1)
km <- kmeans(scale({{X}}), centers = {{4}}, nstart = 25)
km$cluster; km$centers; km$tot.withinss
fc <- e1071::cmeans(scale(X), centers = 4, m = 2)      # fuzzy
fc$membership
```

### Choose the number of clusters
verb: evaluate
search: elbow, silhouette, dunn, clValid
```
wss <- sapply(1:10, function(k) kmeans(Z, k, nstart = 25)$tot.withinss)
plot(1:10, wss, type = "b")                       # elbow
d <- dist(Z)
clValid::dunn(d, {{groups}})                      # larger is better
summary(cluster::silhouette(groups, d))$avg.width
```

### Compare clusters with known classes
verb: evaluate
search: confusion table, rand index
```
table({{truth}}, {{km$cluster}})
fossil::rand.index(as.integer(factor(truth)), km$cluster)
```

## Classify

### Separate known groups with discriminant analysis
verb: train
search: lda, qda, MASS, predict, posterior
```
m <- MASS::lda({{g}} ~ ., data = {{train}})
pr <- predict(m, newdata = {{test}})
table(test$g, pr$class)
head(pr$posterior)
plot(m)
MASS::qda(g ~ ., data = train)             # different covariances
MASS::lda(g ~ ., data = df, CV = TRUE)     # leave-one-out
```

## Test

### Compare groups on several responses
verb: evaluate
search: MANOVA, Wilks, Pillai, Hotelling
```
m <- manova(cbind({{y1}}, {{y2}}) ~ {{g}}, data = {{df}})
summary(m, test = "Pillai")
summary.aov(m)                     # one ANOVA per response
```

### Find hidden factors
verb: transform
search: factanal, factor analysis, varimax
```
fa <- factanal({{X}}, factors = {{2}}, rotation = "varimax", scores = "regression")
print(fa$loadings, cutoff = 0.3)
fa$uniquenesses
```
