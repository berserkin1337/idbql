export type TokenType =
    | "KEYWORD"
    | "IDENTIFIER"
    | "STRING"
    | "NUMBER"
    | "BOOLEAN"
    | "NULL"
    | "OPERATOR"
    | "COMMA"
    | "STAR"
    | "LEFT_PAREN"
    | "RIGHT_PAREN"
    | "SEMICOLON"
    | "EOF";

export type LiteralValue = string | number | boolean | null;

export type Position = {
    index: number;
    line: number;
    column: number;
};

export type Token = {
    type: TokenType;
    lexeme: string;
    literal: LiteralValue;
    position: Position;
};

export type OperatorLexeme = "=" | "!=" | ">" | "<" | ">=" | "<=";
