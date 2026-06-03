# IDBQL Language Specification v0.1

IDBQL is a compact SQL-like language for an educational query engine. The goal
is not SQL compatibility; the goal is to make each query stage inspectable.

## Lexical Structure

Whitespace is ignored except for position tracking. Keywords are
case-insensitive. Identifiers are case-sensitive.

Single-line comments begin with `--`. Block comments are not supported.

Reserved keywords:

```txt
SELECT FROM WHERE AND OR ORDER BY ASC DESC LIMIT
CREATE TABLE PRIMARY KEY INSERT INTO VALUES INDEX ON
EXPLAIN ANALYZE UPDATE SET DELETE DROP
TRUE FALSE NULL TEXT NUMBER BOOLEAN
```

Identifiers match:

```ebnf
identifier = letter , { letter | digit | "_" } ;
```

Supported literals are single-quoted strings, numbers, booleans, and `NULL`.

Supported comparison operators:

```txt
= != > < >= <=
```

Supported punctuation:

```txt
, * ( ) ;
```

## MVP Statements

The first implementation path is:

```sql
CREATE TABLE
INSERT INTO
SELECT
CREATE INDEX
EXPLAIN
EXPLAIN ANALYZE
```

The first parser milestone is basic `SELECT`:

```sql
SELECT * FROM tasks;
SELECT id, title FROM tasks;
```
