# SQL (MySQL)

## Connect and look around

### Open a connection from the terminal
verb: run
search: mysql client, login, source, script
```
mysql -u {{root}} -p {{database}}
mysql -u {{root}} -p < {{script.sql}}
mysqldump -u {{root}} -p {{database}} > {{backup.sql}}
```
Inside the client: `SOURCE file.sql;` runs a script, `\q` quits.

### See databases, tables and columns
verb: inspect
search: SHOW, DESCRIBE, USE, schema
```
SHOW DATABASES;
USE {{employees}};
SHOW TABLES;
DESCRIBE {{salaries}};
SHOW CREATE TABLE {{salaries}};
```

## Query

### Take columns and rows
verb: select
search: SELECT, FROM, WHERE, alias, DISTINCT
```
SELECT {{first_name}}, {{salary}} * 12 AS yearly
FROM {{table}}
WHERE {{salary}} > {{50000}} AND {{city}} = {{'Zurich'}};

SELECT DISTINCT {{city}} FROM {{table}};
```

### Filter with patterns, lists, ranges and NULL
verb: filter
search: LIKE, IN, BETWEEN, IS NULL, REGEXP
```
WHERE {{name}} LIKE {{'Jo%'}}          -- % any text, _ one character
WHERE {{dept}} IN ('d001', 'd002')
WHERE {{hired}} BETWEEN '1990-01-01' AND '1990-12-31'
WHERE {{end_date}} IS NULL             -- never "= NULL"
WHERE {{name}} REGEXP '^[AB]'
```

### Sort and take only some rows
verb: sort
search: ORDER BY, LIMIT, OFFSET, top
```
SELECT *
FROM {{table}}
ORDER BY {{salary}} DESC, {{last_name}}
LIMIT {{10}} OFFSET {{20}};
```

## Aggregate

### Count and summarise
verb: aggregate
search: COUNT, SUM, AVG, MIN, MAX
```
SELECT COUNT(*) AS n, COUNT(DISTINCT {{city}}) AS cities,
       SUM({{amount}}), AVG({{amount}}), MIN({{amount}}), MAX({{amount}})
FROM {{table}};
```

### Summarise per group and filter the groups
verb: aggregate
search: GROUP BY, HAVING, GROUP_CONCAT, ROLLUP
```
SELECT {{dept}}, COUNT(*) AS n, AVG({{salary}}) AS mean
FROM {{table}}
WHERE {{active}} = 1                 -- filters rows, before grouping
GROUP BY {{dept}}
HAVING COUNT(*) > {{10}}             -- filters groups, after
ORDER BY mean DESC;
-- GROUP_CONCAT(name SEPARATOR ', ')    GROUP BY dept WITH ROLLUP
```

## Join

### Join tables on a key
verb: combine
search: INNER JOIN, ON, USING, many-to-many
```
SELECT e.{{first_name}}, d.{{dept_name}}
FROM {{employees}} AS e
INNER JOIN {{dept_emp}} AS de ON de.{{emp_no}} = e.{{emp_no}}
INNER JOIN {{departments}} AS d USING ({{dept_no}});
```

### Keep rows without a match
verb: combine
search: LEFT JOIN, RIGHT JOIN, anti-join, outer
```
SELECT c.*, o.{{id}} AS order_id
FROM {{customers}} c
LEFT JOIN {{orders}} o ON o.customer_id = c.id;

-- customers with no order at all
SELECT c.* FROM {{customers}} c
LEFT JOIN {{orders}} o ON o.customer_id = c.id
WHERE o.id IS NULL;
```
A condition on `o` in `WHERE` turns the left join into an inner one: put it in `ON`.

### Join a table with itself
verb: combine
search: self join, hierarchy, manager
```
SELECT e.{{name}} AS employee, m.{{name}} AS manager
FROM {{staff}} e
LEFT JOIN {{staff}} m ON e.{{manager_id}} = m.id;
```

### Stack the results of two queries
verb: combine
search: UNION, UNION ALL, INTERSECT, EXCEPT
```
SELECT {{name}} FROM {{a}}
UNION                      -- UNION ALL keeps duplicates
SELECT {{name}} FROM {{b}};
-- INTERSECT and EXCEPT: MySQL 8.0.31 or newer
```

## Subqueries and CTEs

### Compare with the result of another query
verb: filter
search: subquery, IN, ALL, ANY, scalar
```
SELECT * FROM {{table}}
WHERE {{salary}} > (SELECT AVG({{salary}}) FROM {{table}});

SELECT * FROM {{customers}}
WHERE id IN (SELECT customer_id FROM {{orders}});

SELECT * FROM {{products}}
WHERE price >= ALL (SELECT price FROM {{products}});
```

### Check whether related rows exist
verb: check
search: EXISTS, NOT EXISTS, correlated
```
SELECT * FROM {{customers}} c
WHERE NOT EXISTS (
    SELECT 1 FROM {{orders}} o
    WHERE o.customer_id = c.id
);
```
`NOT IN` returns nothing if the subquery contains a NULL; `NOT EXISTS` does not.

### Name intermediate results
verb: create
search: WITH, CTE, derived table, recursive
```
WITH {{totals}} AS (
    SELECT customer_id, SUM(amount) AS total
    FROM {{orders}}
    GROUP BY customer_id
)
SELECT * FROM {{totals}} WHERE total > {{100}};

WITH RECURSIVE n AS (SELECT 1 AS i UNION ALL SELECT i + 1 FROM n WHERE i < {{10}})
SELECT * FROM n;
```

### Rank and run totals with window functions
verb: compute
search: OVER, PARTITION BY, ROW_NUMBER, RANK, LAG, running total
```
SELECT {{dept}}, {{name}}, {{salary}},
       RANK()       OVER (PARTITION BY {{dept}} ORDER BY {{salary}} DESC) AS rnk,
       AVG(salary)  OVER (PARTITION BY dept) AS dept_avg,
       SUM(salary)  OVER (ORDER BY name) AS running,
       LAG(salary)  OVER (ORDER BY salary) AS previous
FROM {{table}};
```
Filter on a window result from a CTE: it is not allowed in `WHERE`.

## Values

### Choose a value by condition
verb: transform
search: CASE, IF, COALESCE, IFNULL, NULLIF
```
SELECT CASE WHEN {{x}} < 0 THEN 'neg'
            WHEN {{x}} = 0 THEN 'zero'
            ELSE 'pos' END AS sign,
       COALESCE({{nickname}}, {{name}}) AS shown,
       IFNULL({{bonus}}, 0),
       {{total}} / NULLIF({{n}}, 0)
FROM {{table}};
```

### Work with text and dates
verb: transform
search: CONCAT, SUBSTRING, UPPER, YEAR, DATEDIFF, DATE_FORMAT, NOW
```
CONCAT({{first}}, ' ', {{last}}), SUBSTRING(name, 1, 3), UPPER(name), LENGTH(name), TRIM(name)
CURDATE(), NOW(), YEAR({{d}}), MONTH(d)
DATEDIFF({{end}}, {{start}})                  -- days
TIMESTAMPDIFF(YEAR, {{birth_date}}, CURDATE())
DATE_FORMAT(d, '%d.%m.%Y'), DATE_ADD(d, INTERVAL 7 DAY)
ROUND({{x}}, 2), CAST({{x}} AS DECIMAL(10, 2))
```

## Define tables

### Create a database and tables with keys
verb: create
search: CREATE TABLE, PRIMARY KEY, FOREIGN KEY, AUTO_INCREMENT, constraints
```
CREATE DATABASE IF NOT EXISTS {{shop}};
USE {{shop}};
CREATE TABLE {{category}} (
    id    INT AUTO_INCREMENT PRIMARY KEY,
    name  VARCHAR(50) NOT NULL UNIQUE
);
CREATE TABLE {{product}} (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    name         VARCHAR(100) NOT NULL,
    price        DECIMAL(10, 2) CHECK (price >= 0),
    added        DATE DEFAULT (CURDATE()),
    category_id  INT,
    FOREIGN KEY (category_id) REFERENCES {{category}}(id)
        ON DELETE SET NULL ON UPDATE CASCADE
);
```

### Link two tables many-to-many
verb: create
search: junction table, composite key, normalisation
```
CREATE TABLE {{student_course}} (
    student_id INT NOT NULL,
    course_id  INT NOT NULL,
    grade      DECIMAL(2, 1),
    PRIMARY KEY (student_id, course_id),
    FOREIGN KEY (student_id) REFERENCES {{student}}(id),
    FOREIGN KEY (course_id)  REFERENCES {{course}}(id)
);
```
Normal forms: one value per cell; every column depends on the whole key and nothing but the key.

### Change or drop a table
verb: manage
search: ALTER TABLE, ADD, MODIFY, RENAME, DROP, TRUNCATE
```
ALTER TABLE {{t}} ADD COLUMN {{email}} VARCHAR(100);
ALTER TABLE {{t}} MODIFY COLUMN {{email}} VARCHAR(200) NOT NULL;
ALTER TABLE {{t}} RENAME COLUMN {{email}} TO {{mail}};
ALTER TABLE {{t}} DROP COLUMN {{mail}};
TRUNCATE TABLE {{t}};              -- empties it
DROP TABLE IF EXISTS {{t}};        -- removes it
```
`NOT NULL` fails if some rows already hold NULL: fill them first.

## Change data

### Insert rows
verb: create
search: INSERT INTO, multiple rows, upsert, ON DUPLICATE KEY
```
INSERT INTO {{category}} (name) VALUES ({{'books'}}), ({{'games'}});
INSERT INTO {{archive}} SELECT * FROM {{orders}} WHERE {{done}} = 1;
INSERT INTO {{stock}} (id, qty) VALUES (1, 5)
ON DUPLICATE KEY UPDATE qty = qty + 5;
```

### Update and delete rows
verb: manage
search: UPDATE, SET, DELETE
```
UPDATE {{product}} SET price = price * 1.1 WHERE category_id = {{2}};
DELETE FROM {{product}} WHERE id = {{7}};
```
Without `WHERE` every row is changed: run the same condition as a `SELECT` first.

### Import and export CSV
verb: load
search: LOAD DATA INFILE, INTO OUTFILE
```
LOAD DATA LOCAL INFILE '{{data.csv}}'
INTO TABLE {{t}}
FIELDS TERMINATED BY ',' ENCLOSED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 LINES;
```
Needs `local_infile` enabled on server and client; on Windows files may end lines with `\r\n`.

## Views, procedures and triggers

### Save a query as a view
verb: create
search: CREATE VIEW
```
CREATE OR REPLACE VIEW {{rich}} AS
SELECT {{emp_no}}, {{salary}} FROM {{salaries}} WHERE salary > {{100000}};
SELECT * FROM {{rich}};
DROP VIEW {{rich}};
```

### Write a stored procedure
verb: define
search: PROCEDURE, DELIMITER, IN, OUT, CALL, DECLARE, IF
```
DELIMITER //
CREATE PROCEDURE {{raise_salary}}(IN p_emp INT, IN p_pct DECIMAL(5,2), OUT p_new INT)
BEGIN
    DECLARE cur INT;
    SELECT salary INTO cur FROM {{salaries}}
    WHERE emp_no = p_emp ORDER BY from_date DESC LIMIT 1;
    IF cur IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'unknown employee';
    END IF;
    SET p_new = cur * (1 + p_pct / 100);
END //
DELIMITER ;

CALL {{raise_salary}}(10001, 5, @new);
SELECT @new;
```

### Write a stored function
verb: define
search: FUNCTION, RETURNS, DETERMINISTIC
```
DELIMITER //
CREATE FUNCTION {{full_name}}(first VARCHAR(50), last VARCHAR(50))
RETURNS VARCHAR(101) DETERMINISTIC
RETURN CONCAT(first, ' ', last) //
DELIMITER ;
SELECT {{full_name}}(first_name, last_name) FROM {{employees}};
```

### React to changes with a trigger
verb: define
search: TRIGGER, AFTER UPDATE, BEFORE INSERT, OLD, NEW, log
```
CREATE TRIGGER {{log_salary}}
AFTER UPDATE ON {{salaries}}
FOR EACH ROW
INSERT INTO {{salary_log}} (emp_no, old_salary, new_salary, changed_at)
VALUES (OLD.emp_no, OLD.salary, NEW.salary, NOW());
-- BEFORE INSERT triggers can change values: SET NEW.name = TRIM(NEW.name)
```

## Transactions and users

### Make several changes all or nothing
verb: save
search: START TRANSACTION, COMMIT, ROLLBACK, SAVEPOINT, isolation, lock
```
START TRANSACTION;
UPDATE {{account}} SET balance = balance - 100 WHERE id = 1;
UPDATE {{account}} SET balance = balance + 100 WHERE id = 2;
COMMIT;                    -- or ROLLBACK;
SELECT * FROM account WHERE id = 1 FOR UPDATE;        -- lock until commit
SET SESSION TRANSACTION ISOLATION LEVEL REPEATABLE READ;
```

### Create users and give rights
verb: configure
search: CREATE USER, GRANT, REVOKE, privileges
```
CREATE USER '{{ana}}'@'localhost' IDENTIFIED BY '{{password}}';
GRANT SELECT, INSERT ON {{shop}}.* TO '{{ana}}'@'localhost';
REVOKE INSERT ON {{shop}}.* FROM '{{ana}}'@'localhost';
SHOW GRANTS FOR '{{ana}}'@'localhost';
```

## Performance

### Speed up a query with an index
verb: evaluate
search: CREATE INDEX, EXPLAIN, ANALYZE, composite
```
EXPLAIN SELECT * FROM {{t}} WHERE {{col}} = {{1}};      -- "type: ALL" = full scan
EXPLAIN ANALYZE SELECT * FROM {{t}} WHERE {{col}} = 1;  -- runs it and times it
CREATE INDEX {{idx_col}} ON {{t}} ({{col}}, {{other}});
SHOW INDEX FROM {{t}};
DROP INDEX {{idx_col}} ON {{t}};
```
A composite index is used from its leftmost column.

### Split a large table into partitions
verb: configure
search: PARTITION BY RANGE, HASH
```
CREATE TABLE {{events}} (
    id INT NOT NULL,
    created DATE NOT NULL
)
PARTITION BY RANGE (YEAR(created)) (
    PARTITION p2024 VALUES LESS THAN (2025),
    PARTITION p2025 VALUES LESS THAN (2026),
    PARTITION pmax  VALUES LESS THAN MAXVALUE
);
```

## From Python

### Connect and run queries safely
verb: run
search: mysql.connector, cursor, parameters, commit, SQL injection
```
import mysql.connector                  # pip install mysql-connector-python
conn = mysql.connector.connect(host="localhost", user={{"root"}},
                               password={{password}}, database={{"shop"}})
cur = conn.cursor()
cur.execute("SELECT * FROM product WHERE price > %s", ({{10}},))
rows = cur.fetchall()
cur.executemany("INSERT INTO category (name) VALUES (%s)", [("a",), ("b",)])
conn.commit()
cur.close(); conn.close()
```
Always pass values as parameters, never with f-strings.

### Read a query into pandas
verb: load
search: read_sql, sqlalchemy, to_sql
```
import pandas as pd
from sqlalchemy import create_engine          # pip install sqlalchemy
engine = create_engine("mysql+mysqlconnector://{{user}}:{{password}}@localhost/{{shop}}")
df = pd.read_sql({{"SELECT * FROM product"}}, engine)
df.to_sql({{"product_copy"}}, engine, index=False, if_exists="replace")
```
