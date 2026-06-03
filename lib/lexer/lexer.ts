import { isKeyword } from "./keywords";
import type { LiteralValue, Position, Token, TokenType } from "./token";

export type Tokenize = (source: string) => Token[];

export class LexerError extends Error {
    readonly position: Position;

    constructor(message: string, position: Position) {
        const detail = message.endsWith(".") ? message.slice(0, -1) : message;
        super(`${detail} at line ${position.line}, column ${position.column}.`);
        this.name = "LexerError";
        this.position = position;
    }
}

class Lexer {
    private readonly tokens: Token[] = [];
    private start = 0;
    private current = 0;
    private line = 1;
    private column = 1;
    private tokenStartLine = 1;
    private tokenStartColumn = 1;

    constructor(private readonly source: string) {}

    tokenize(): Token[] {
        while (!this.isAtEnd()) {
            this.start = this.current;
            this.tokenStartLine = this.line;
            this.tokenStartColumn = this.column;
            this.scanToken();
        }

        this.tokens.push({
            type: "EOF",
            lexeme: "",
            literal: null,
            position: this.currentPosition(),
        });

        return this.tokens;
    }

    private scanToken(): void {
        const char = this.advance();

        switch (char) {
            case " ":
            case "\r":
            case "\t":
            case "\n":
                return;
            case ",":
                this.addToken("COMMA");
                return;
            case "*":
                this.addToken("STAR");
                return;
            case "(":
                this.addToken("LEFT_PAREN");
                return;
            case ")":
                this.addToken("RIGHT_PAREN");
                return;
            case ";":
                this.addToken("SEMICOLON");
                return;
            case "=":
                this.addToken("OPERATOR");
                return;
            case "!":
                if (this.match("=")) {
                    this.addToken("OPERATOR");
                    return;
                }
                throw this.error("Expected '=' after '!'.");
            case ">":
                this.match("=");
                this.addToken("OPERATOR");
                return;
            case "<":
                this.match("=");
                this.addToken("OPERATOR");
                return;
            case "-":
                if (this.match("-")) {
                    this.skipLineComment();
                    return;
                }
                throw this.error("Unexpected character '-'. Negative numbers are not supported in v0.1.");
            case "'":
                this.scanString();
                return;
            default:
                if (isDigit(char)) {
                    this.scanNumber();
                    return;
                }
                if (isAlpha(char)) {
                    this.scanIdentifierOrKeyword();
                    return;
                }
                throw this.error(`Unexpected character '${char}'.`);
        }
    }

    private scanString(): void {
        while (!this.isAtEnd() && this.peek() !== "'") {
            if (this.peek() === "\n") {
                throw this.error("Unterminated string literal.");
            }
            this.advance();
        }

        if (this.isAtEnd()) {
            throw this.error("Unterminated string literal.");
        }

        this.advance();
        this.addToken("STRING", this.source.slice(this.start + 1, this.current - 1));
    }

    private scanNumber(): void {
        while (isDigit(this.peek())) {
            this.advance();
        }

        if (this.peek() === "." && isDigit(this.peekNext())) {
            this.advance();
            while (isDigit(this.peek())) {
                this.advance();
            }
        }

        this.addToken("NUMBER", Number(this.currentLexeme()));
    }

    private scanIdentifierOrKeyword(): void {
        while (isAlphaNumeric(this.peek())) {
            this.advance();
        }

        const lexeme = this.currentLexeme();
        const upperLexeme = lexeme.toUpperCase();

        if (upperLexeme === "TRUE") {
            this.addToken("BOOLEAN", true);
            return;
        }
        if (upperLexeme === "FALSE") {
            this.addToken("BOOLEAN", false);
            return;
        }
        if (upperLexeme === "NULL") {
            this.addToken("NULL", null);
            return;
        }
        if (isKeyword(upperLexeme)) {
            this.addToken("KEYWORD");
            return;
        }

        this.addToken("IDENTIFIER");
    }

    private skipLineComment(): void {
        while (!this.isAtEnd() && this.peek() !== "\n") {
            this.advance();
        }
    }

    private addToken(type: TokenType, literal: LiteralValue = null): void {
        this.tokens.push({
            type,
            lexeme: this.currentLexeme(),
            literal,
            position: {
                index: this.start,
                line: this.tokenStartLine,
                column: this.tokenStartColumn,
            },
        });
    }

    private advance(): string {
        const char = this.source[this.current]!;
        this.current++;

        if (char === "\n") {
            this.line++;
            this.column = 1;
        } else {
            this.column++;
        }

        return char;
    }

    private match(expected: string): boolean {
        if (this.isAtEnd() || this.source[this.current] !== expected) {
            return false;
        }

        this.advance();
        return true;
    }

    private peek(): string {
        return this.source[this.current] ?? "\0";
    }

    private peekNext(): string {
        return this.source[this.current + 1] ?? "\0";
    }

    private currentLexeme(): string {
        return this.source.slice(this.start, this.current);
    }

    private isAtEnd(): boolean {
        return this.current >= this.source.length;
    }

    private currentPosition(): Position {
        return {
            index: this.current,
            line: this.line,
            column: this.column,
        };
    }

    private error(message: string): LexerError {
        return new LexerError(message, {
            index: this.start,
            line: this.tokenStartLine,
            column: this.tokenStartColumn,
        });
    }
}

function isDigit(char: string): boolean {
    return char >= "0" && char <= "9";
}

function isAlpha(char: string): boolean {
    return (char >= "a" && char <= "z") || (char >= "A" && char <= "Z");
}

function isAlphaNumeric(char: string): boolean {
    return isAlpha(char) || isDigit(char) || char === "_";
}

export const tokenize: Tokenize = (source: string) => new Lexer(source).tokenize();
