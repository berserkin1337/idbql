import { describe, expect, it } from "vitest";

import { LexerError, tokenize } from "../lib/lexer/lexer";

function withoutEof(source: string) {
    return tokenize(source).filter((token) => token.type !== "EOF");
}

describe("tokenize", () => {
    it("tokenizes keywords case-insensitively while preserving lexemes", () => {
        expect(withoutEof("select FROM Where").map((token) => token.type)).toEqual([
            "KEYWORD",
            "KEYWORD",
            "KEYWORD",
        ]);
        expect(withoutEof("select FROM Where").map((token) => token.lexeme)).toEqual([
            "select",
            "FROM",
            "Where",
        ]);
    });

    it("tokenizes case-sensitive identifiers", () => {
        expect(withoutEof("tasks Tasks user1 created_at")).toMatchObject([
            { type: "IDENTIFIER", lexeme: "tasks" },
            { type: "IDENTIFIER", lexeme: "Tasks" },
            { type: "IDENTIFIER", lexeme: "user1" },
            { type: "IDENTIFIER", lexeme: "created_at" },
        ]);
    });

    it("tokenizes string, number, boolean, and null literals", () => {
        expect(withoutEof("'todo' 42 3.14 TRUE false NULL")).toMatchObject([
            { type: "STRING", lexeme: "'todo'", literal: "todo" },
            { type: "NUMBER", lexeme: "42", literal: 42 },
            { type: "NUMBER", lexeme: "3.14", literal: 3.14 },
            { type: "BOOLEAN", lexeme: "TRUE", literal: true },
            { type: "BOOLEAN", lexeme: "false", literal: false },
            { type: "NULL", lexeme: "NULL", literal: null },
        ]);
    });

    it("tokenizes comparison operators and punctuation", () => {
        expect(withoutEof("= != > < >= <= , * ( ) ;")).toMatchObject([
            { type: "OPERATOR", lexeme: "=" },
            { type: "OPERATOR", lexeme: "!=" },
            { type: "OPERATOR", lexeme: ">" },
            { type: "OPERATOR", lexeme: "<" },
            { type: "OPERATOR", lexeme: ">=" },
            { type: "OPERATOR", lexeme: "<=" },
            { type: "COMMA", lexeme: "," },
            { type: "STAR", lexeme: "*" },
            { type: "LEFT_PAREN", lexeme: "(" },
            { type: "RIGHT_PAREN", lexeme: ")" },
            { type: "SEMICOLON", lexeme: ";" },
        ]);
    });

    it("skips whitespace and single-line comments", () => {
        expect(withoutEof("SELECT -- ignore this\n* FROM tasks;")).toMatchObject([
            { type: "KEYWORD", lexeme: "SELECT", position: { line: 1, column: 1 } },
            { type: "STAR", lexeme: "*", position: { line: 2, column: 1 } },
            { type: "KEYWORD", lexeme: "FROM", position: { line: 2, column: 3 } },
            { type: "IDENTIFIER", lexeme: "tasks", position: { line: 2, column: 8 } },
            { type: "SEMICOLON", lexeme: ";", position: { line: 2, column: 13 } },
        ]);
    });

    it("tracks EOF position", () => {
        expect(tokenize("SELECT\n  *").at(-1)).toMatchObject({
            type: "EOF",
            position: { index: 10, line: 2, column: 4 },
        });
    });

    it("reports unsupported characters with positions", () => {
        expect(() => tokenize("SELECT / FROM tasks")).toThrow(LexerError);
        expect(() => tokenize("SELECT / FROM tasks")).toThrow(
            "Unexpected character '/' at line 1, column 8.",
        );
    });

    it("reports unterminated strings with positions", () => {
        expect(() => tokenize("SELECT 'todo")).toThrow(LexerError);
        expect(() => tokenize("SELECT 'todo")).toThrow(
            "Unterminated string literal at line 1, column 8.",
        );
    });
});
