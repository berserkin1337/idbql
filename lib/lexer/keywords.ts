export type Keyword =
  | "SELECT"
  | "FROM"
  | "WHERE"
  | "AND"
  | "OR"
  | "ORDER"
  | "BY"
  | "ASC"
  | "DESC"
  | "LIMIT"
  | "CREATE"
  | "TABLE"
  | "PRIMARY"
  | "KEY"
  | "INSERT"
  | "INTO"
  | "VALUES"
  | "INDEX"
  | "ON"
  | "EXPLAIN"
  | "ANALYZE"
  | "UPDATE"
  | "SET"
  | "DELETE"
  | "DROP"
  | "TRUE"
  | "FALSE"
  | "NULL"
  | "TEXT"
  | "NUMBER"
  | "BOOLEAN";

export const KEYWORDS: ReadonlySet<Keyword> = new Set<Keyword>([
  "SELECT", "FROM", "WHERE", "AND", "OR",
  "ORDER", "BY", "ASC", "DESC", "LIMIT",
  "CREATE", "TABLE", "PRIMARY", "KEY",
  "INSERT", "INTO", "VALUES",
  "INDEX", "ON",
  "EXPLAIN", "ANALYZE",
  "UPDATE", "SET", "DELETE", "DROP",
  "TRUE", "FALSE", "NULL",
  "TEXT", "NUMBER", "BOOLEAN",
]);

export function isKeyword(word: string): word is Keyword {
  return KEYWORDS.has(word.toUpperCase() as Keyword);
}
