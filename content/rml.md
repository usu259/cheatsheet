# Machine learning in R

## Prepare

### Split keeping the class proportions
verb: transform
search: caret, createDataPartition, train test
```
library(caret)
set.seed(1)
i <- createDataPartition({{df}}${{y}}, p = 0.8, list = FALSE)
train <- df[i, ]; test <- df[-i, ]
```

### Impute missing values
verb: clean
search: mice, missForest, medianImpute, preProcess
```
imp <- mice::mice({{df}}, m = 5, method = "pmm", seed = 1)
full <- mice::complete(imp, 1)
mice::md.pattern(df)
missForest::missForest(df)$ximp
pp <- caret::preProcess(train, method = c("medianImpute", "center", "scale"))
train <- predict(pp, train); test <- predict(pp, test)
```

## Train

### Set up cross-validation
verb: configure
search: trainControl, cv, repeatedcv, class probabilities, downsampling, multiClassSummary
```
ctrl <- trainControl(method = "cv", number = {{5}},
                     classProbs = TRUE,
                     sampling = "down")          # drop sampling if balanced
```
With `classProbs` the class levels must be valid names (`make.names()`). For F1 or ROC add `summaryFunction = multiClassSummary` (needs MLmetrics).

### Train any model with the same call
verb: train
search: train, method, tuneLength, tuneGrid, knn, nnet, svm
```
set.seed(1)
m <- train({{y}} ~ ., data = train, method = {{"rf"}},     # "knn", "nnet", "svmRadial", "glm"
           trControl = ctrl, preProcess = c("center", "scale"),
           metric = "Accuracy", tuneLength = 5)
m$bestTune
plot(m)
```

### Fit a random forest
verb: train
search: randomForest, ranger, ntree, mtry
```
library(randomForest)
rf <- randomForest({{y}} ~ ., data = train, ntree = 500, importance = TRUE)
rf                                   # includes the out-of-bag error
ranger::ranger(y ~ ., data = train, num.trees = 500, importance = "impurity")
```
`y` must be a factor for classification.

### Fit gradient boosting
verb: train
search: xgboost, xgb.DMatrix
```
library(xgboost)
X <- model.matrix({{y}} ~ . - 1, train)
d <- xgb.DMatrix(X, label = as.integer(train$y) - 1)
m <- xgb.train(params = list(objective = "multi:softprob",
                             num_class = nlevels(train$y), max_depth = 6, eta = 0.1),
               data = d, nrounds = 200)
```

## Evaluate

### Predict and build the confusion matrix
verb: evaluate
search: predict, confusionMatrix, F1, sensitivity, specificity
```
pred <- predict({{m}}, newdata = test)
cm <- confusionMatrix(pred, test${{y}}, mode = "everything")
cm$table; cm$overall["Accuracy"]
cm$byClass
```

### Draw the ROC curve
verb: plot
search: pROC, roc, auc
```
prob <- predict({{m}}, newdata = test, type = "prob")
r <- pROC::roc(test${{y}}, prob[, 2])        # two classes
plot(r); pROC::auc(r)
pROC::multiclass.roc(test$y, prob)           # more than two
```

### See which variables matter
verb: inspect
search: varImp, importance, varImpPlot
```
plot(caret::varImp({{m}}))
randomForest::importance({{rf}})
randomForest::varImpPlot(rf)
```

### Compare models on the same folds
verb: evaluate
search: resamples, bwplot, dotplot
```
rs <- resamples(list(rf = {{m_rf}}, knn = {{m_knn}}))
summary(rs)
bwplot(rs); dotplot(rs)
```
Call `set.seed` with the same value before each `train`.
