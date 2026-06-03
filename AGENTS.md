# IDBQL Agent Guide

IDBQL is a small educational SQL-like query engine backed by IndexedDB.

The project has two parts:

```txt
lib/          reusable TypeScript query engine
playground/   browser playground that visualizes internals
```

IDBQL is not intended to replace SQLite, PGlite, AlaSQL, Dexie, or any
production database. The goal is explainability.

The pipeline should be visible:

```txt
SQL text
-> tokens
-> AST
-> logical plan
-> physical plan
-> storage operations
-> result rows
```

## Core Principle

Prefer explainability over completeness.

When a feature makes IDBQL more SQL-complete but harder to understand, choose
the simpler explainable version.

## Implementation Order

Follow this order unless explicitly instructed otherwise:

```txt
1. Project setup
2. Lexer
3. Parser for SELECT
4. WHERE expression parser
5. AST types
6. Catalog
7. Memory storage
8. Logical plan builder
9. Physical plan builder
10. SELECT executor
11. CREATE TABLE
12. INSERT INTO
13. EXPLAIN
14. EXPLAIN ANALYZE
15. CREATE INDEX
16. Manual index storage
17. Index-aware physical planner
18. IndexedDB storage
19. Playground
20. Docs and launch polish
```

Do not start with IndexedDB. Do not build the playground before the core engine
can parse, plan, and execute simple queries.

## Language Scope

IDBQL v0.1 supports a small SQL-like subset.

Core MVP statements:

```sql
CREATE TABLE
INSERT INTO
SELECT
CREATE INDEX
EXPLAIN
EXPLAIN ANALYZE
```

Optional after MVP:

```sql
UPDATE
DELETE
DROP TABLE
DROP INDEX
```

Every new language feature must update the lexer, parser, AST, planner or
executor when relevant, tests, and language spec.

## Parser Rules

Use a handwritten recursive descent parser. Do not introduce a parser generator
unless explicitly requested.

Preferred parser helper style:

```ts
match(...)
consume(...)
check(...)
advance()
peek()
previous()
isAtEnd()
```

Parser errors should be specific and beginner-friendly.

## Tokenizer Rules

The tokenizer should track location information. Keywords are case-insensitive.
Identifiers are case-sensitive in v0.1. String literals use single quotes only.

Supported operators:

```txt
=
!=
>
<
>=
<=
```

Supported punctuation:

```txt
,
*
(
)
;
```

Single-line comments using `--` are supported. Block comments are not supported
in v0.1.

## Testing Strategy

Use Vitest. For parser, planner, executor, and storage changes, always include
tests.

## Definition of Done

A feature is not done until it includes syntax support if language changes, AST
types if language changes, planner and executor behavior if relevant, tests,
useful error handling, and documentation update if user-facing.
