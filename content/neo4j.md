# Neo4j (Cypher)

## Create

### Create nodes and relationships
verb: create
search: CREATE, node, label, property, relationship
```
CREATE (a:User {name: {{'Ann'}}, occupation: 'chemist'})
CREATE (m:Movie {title: {{'Inception'}}, year: 2010})
CREATE (a)-[:RATED {rating: 5, date: date('2025-03-21')}]->(m)
```

### Create only if it does not exist
verb: create
search: MERGE, ON CREATE SET, ON MATCH SET
```
MERGE (u:User {name: $name})
  ON CREATE SET u.created = datetime()
  ON MATCH SET u.seen = datetime()

MATCH (u:User {name: $name}), (m:Movie {title: $title})
MERGE (u)-[r:RATED]->(m)
SET r.rating = $rating
```
`MERGE` matches the whole pattern: merge the nodes first, then the relationship.

## Query

### Find nodes and follow relationships
verb: find
search: MATCH, RETURN, WHERE, pattern, direction
```
MATCH (u:User)-[r:RATED]->(m:Movie)
WHERE u.name = {{'Ann'}} AND r.rating >= 4
RETURN m.title AS title, r.rating
ORDER BY r.rating DESC, title
LIMIT 10
```

### Find what is missing or optional
verb: filter
search: NOT EXISTS, OPTIONAL MATCH, STARTS WITH, IN
```
MATCH (u:User {name: 'Ann'}), (m:Movie)
WHERE NOT EXISTS { MATCH (u)-[:RATED]->(m) }
RETURN m.title

MATCH (m:Movie)
OPTIONAL MATCH (m)<-[r:RATED]-()
RETURN m.title, count(r) AS ratings
// WHERE m.title STARTS WITH 'The'    WHERE m.year IN [1999, 2010]
```

### Count and collect
verb: aggregate
search: count, avg, collect, WITH, grouping
```
MATCH (:User)-[r:RATED]->(m:Movie)
WITH m, count(r) AS n, avg(r.rating) AS mean
WHERE n >= {{3}}
RETURN m.title, n, round(mean, 2) AS mean
ORDER BY mean DESC

MATCH (u:User)-[:RATED]->(m) RETURN u.name, collect(m.title) AS movies
```
Grouping is implicit: every non-aggregated item in `RETURN` or `WITH` is a group key.

### Recommend through similar users
verb: find
search: collaborative filtering, two hops
```
MATCH (u:User {name: $name})-[r1:RATED]->(:Movie)<-[r2:RATED]-(other:User)
WHERE r1.rating >= 4 AND r2.rating >= 4
MATCH (other)-[r3:RATED]->(m:Movie)
WHERE r3.rating >= 4 AND NOT EXISTS { (u)-[:RATED]->(m) }
RETURN m.title AS title, count(*) AS score
ORDER BY score DESC
LIMIT 5
```

### Follow paths of any length
verb: find
search: variable length, shortestPath
```
MATCH (a:User {name: 'Ann'})-[:FRIEND*1..3]-(b:User)
RETURN DISTINCT b.name

MATCH p = shortestPath((a:User {name: 'Ann'})-[*..6]-(b:User {name: {{'Bob'}}}))
RETURN p, length(p)
```

## Change

### Update and delete
verb: manage
search: SET, REMOVE, DELETE, DETACH DELETE
```
MATCH (u:User {name: 'Ann'}) SET u.occupation = 'biologist', u:Admin
MATCH (u:User {name: 'Ann'}) REMOVE u.occupation, u:Admin
MATCH (:User {name: 'Ann'})-[r:RATED]->() DELETE r
MATCH (u:User {name: {{'Ann'}}}) DETACH DELETE u      // node and its relationships
MATCH (n) DETACH DELETE n                             // empties the database
```
Run these one at a time.

## Set up and load

### Add constraints and indexes
verb: configure
search: UNIQUE, INDEX, SHOW
```
CREATE CONSTRAINT user_name IF NOT EXISTS FOR (u:User) REQUIRE u.name IS UNIQUE;
CREATE INDEX movie_year IF NOT EXISTS FOR (m:Movie) ON (m.year);
SHOW CONSTRAINTS;
CALL db.schema.visualization();
```

### Import a CSV file
verb: load
search: LOAD CSV, import folder
```
LOAD CSV WITH HEADERS FROM 'file:///{{movies.csv}}' AS row
MERGE (m:Movie {title: row.title})
SET m.year = toInteger(row.year)
```
The file goes in the database's `import` folder.

## Graph data science

### Find similar nodes
verb: compute
search: gds, graph projection, nodeSimilarity, pageRank
```
CALL gds.graph.project('{{ratings}}', ['User', 'Movie'], {RATED: {properties: 'rating'}});

CALL gds.nodeSimilarity.stream('{{ratings}}')
YIELD node1, node2, similarity
RETURN gds.util.asNode(node1).name AS a, gds.util.asNode(node2).name AS b, similarity
ORDER BY similarity DESC;

CALL gds.pageRank.stream('{{ratings}}') YIELD nodeId, score
RETURN gds.util.asNode(nodeId) AS node, score ORDER BY score DESC LIMIT 5;

CALL gds.graph.drop('{{ratings}}');
```
Needs the Graph Data Science plugin.

## From Python

### Run Cypher with the driver
verb: run
search: neo4j, GraphDatabase, execute_query, records
```
from neo4j import GraphDatabase                   # pip install neo4j
driver = GraphDatabase.driver("bolt://localhost:7687", auth=("neo4j", {{password}}))
records, summary, keys = driver.execute_query(
    "MATCH (m:Movie) WHERE m.year > $year RETURN m.title AS title",
    year={{2000}}, database_={{"neo4j"}})
[r["title"] for r in records]
driver.close()
```
