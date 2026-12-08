# MongoDB

## Connect and look around

### Open the shell and choose a database
verb: run
search: mongosh, use, show collections
```
mongosh "mongodb://localhost:27017"
show dbs
use {{movierating}}
show collections
db.{{movies}}.countDocuments()
db.{{movies}}.findOne()
```

## Insert

### Add documents
verb: create
search: insertOne, insertMany, ISODate, _id
```
db.{{movies}}.insertOne({
  title: {{"Inception"}}, releaseYear: 2010,
  genres: ["Sci-Fi"],
  ratings: [{ user: "Ann", rating: 5, ratedAt: ISODate("2025-03-21") }]
})
db.{{movies}}.insertMany([{ title: "A" }, { title: "B" }])
```

## Find

### Find documents that match
verb: find
search: find, findOne, equality, nested, array
```
db.{{movies}}.find({ title: {{"Inception"}} })
db.{{movies}}.find({ genres: "Sci-Fi" })              // array contains
db.{{movies}}.find({ "ratings.user": {{"Ann"}} })     // field inside an array
```

### Use comparison and logic operators
verb: filter
search: $gt, $lt, $in, $or, $and, $exists, regex
```
db.{{movies}}.find({ releaseYear: { $gt: 2000, $lte: 2020 } })
db.movies.find({ genres: { $in: ["Drama", "Crime"] } })
db.movies.find({ $or: [{ releaseYear: 1999 }, { title: /^The/ }] })
db.movies.find({ ratings: { $exists: true, $not: { $size: 0 } } })
```

### Match one array element on several conditions
verb: filter
search: $elemMatch, $all
```
db.{{movies}}.find({ ratings: { $elemMatch: { user: "Ann", rating: { $gte: 4 } } } })
db.movies.find({ genres: { $all: ["Action", "Sci-Fi"] } })
```

### Choose fields, sort and limit
verb: sort
search: projection, sort, limit, skip, distinct
```
db.{{movies}}.find({}, { _id: 0, title: 1, releaseYear: 1 })
             .sort({ releaseYear: -1 })
             .skip(0).limit({{5}})
db.movies.distinct("genres")
```

## Change

### Update documents
verb: manage
search: updateOne, updateMany, $set, $inc, $unset, upsert
```
db.{{movies}}.updateOne({ title: "A" }, { $set: { releaseYear: 2001 } })
db.movies.updateMany({}, { $inc: { views: 1 } })
db.movies.updateMany({}, { $unset: { views: "" } })
db.movies.updateOne({ title: "C" }, { $set: { releaseYear: 2000 } }, { upsert: true })
```

### Add to and remove from an array
verb: manage
search: $push, $addToSet, $pull, positional
```
db.{{movies}}.updateOne({ title: {{"The Matrix"}} },
  { $push: { ratings: { user: "Tim", rating: 4 } } })
db.movies.updateOne({ title: "A" }, { $addToSet: { genres: "Drama" } })
db.movies.updateOne({ title: "A" }, { $pull: { genres: "Drama" } })
db.movies.updateOne({ "ratings.user": "Tim" }, { $set: { "ratings.$.rating": 5 } })
```

### Delete documents and collections
verb: manage
search: deleteOne, deleteMany, drop
```
db.{{movies}}.deleteOne({ title: "A" })
db.movies.deleteMany({ releaseYear: { $lt: 1950 } })
db.movies.drop()
```

## Aggregate

### Group and summarise
verb: aggregate
search: aggregate, $match, $group, $sum, $avg, $sort, pipeline
```
db.{{orders}}.aggregate([
  { $match: { status: "paid" } },
  { $group: { _id: "$customer", total: { $sum: "$amount" }, n: { $sum: 1 },
              mean: { $avg: "$amount" } } },
  { $sort: { total: -1 } },
  { $limit: 5 }
])
```

### Summarise the elements of arrays
verb: aggregate
search: $unwind, $project, average rating
```
db.{{movies}}.aggregate([
  { $unwind: "$ratings" },
  { $group: { _id: "$title", avg: { $avg: "$ratings.rating" }, n: { $sum: 1 } } },
  { $project: { _id: 0, title: "$_id", avg: { $round: ["$avg", 2] }, n: 1 } }
])
```

### Join another collection
verb: combine
search: $lookup, reference
```
db.{{orders}}.aggregate([
  { $lookup: { from: "{{customers}}", localField: "customerId",
               foreignField: "_id", as: "customer" } },
  { $unwind: "$customer" }
])
```

## Indexes and files

### Speed up queries with an index
verb: evaluate
search: createIndex, explain, unique, compound
```
db.{{movies}}.createIndex({ title: 1 }, { unique: true })
db.movies.createIndex({ genres: 1, releaseYear: -1 })
db.movies.getIndexes()
db.movies.find({ title: "A" }).explain("executionStats")      // IXSCAN, not COLLSCAN
```

### Import and export JSON or CSV
verb: load
search: mongoimport, mongoexport, load script
```
mongoimport --db={{movierating}} --collection=movies --file={{movies.json}} --jsonArray
mongoimport --db=shop --collection=items --type=csv --headerline --file={{items.csv}}
mongoexport --db=movierating --collection=movies --out={{movies.json}}
mongosh movierating {{storedb.js}}      # run a script of commands
```

## From Python

### Connect and query with pymongo
verb: run
search: pymongo, MongoClient, cursor
```
from pymongo import MongoClient                 # pip install pymongo
client = MongoClient("mongodb://localhost:27017")
col = client[{{"movierating"}}][{{"movies"}}]
col.insert_one({"title": "A"})
for doc in col.find({"releaseYear": {"$gt": 2000}}, {"_id": 0}).sort("title", 1).limit(5):
    print(doc)
col.update_one({"title": "A"}, {"$set": {"releaseYear": 2001}})
list(col.aggregate([{"$group": {"_id": "$releaseYear", "n": {"$sum": 1}}}]))
client.close()
```
