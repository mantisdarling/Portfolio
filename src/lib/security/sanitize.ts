import "server-only";
import { brandSanitizedString, type SanitizedString } from "./types";

export const MAX_BODY_BYTES = 8192;
export const MAX_JSON_DEPTH = 4;

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const ANSI_ESCAPE_RE = /\u001b\[[0-9;]*[a-zA-Z]/g;
const ZERO_WIDTH_AND_BIDI_RE = /[\u200B-\u200D\uFEFF\u202A-\u202E\u2066-\u2069]/g;
const HTML_TAG_RE = /<[^>]*>/g;
const CRLF_AND_NULL_RE = /[\r\n\0]+/g;

export class RequestSecurityError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/**
 * Normalizes via Unicode NFKC and strips zero-width/bidi overrides, null bytes,
 * ANSI escape sequences, CRLF characters, and HTML/XML tags.
 */
export function sanitizeText(input: string): SanitizedString {
  const normalized = input.normalize("NFKC");
  const stripped = normalized
    .replace(ZERO_WIDTH_AND_BIDI_RE, "")
    .replace(ANSI_ESCAPE_RE, "")
    .replace(CRLF_AND_NULL_RE, " ")
    .replace(HTML_TAG_RE, "")
    .trim();
  return brandSanitizedString(stripped);
}

/**
 * Reads an incoming request stream with a hard byte cutoff (default 8KB)
 * and enforces application/json Content-Type.
 */
export async function readBoundedJsonBody(
  request: Request,
  maxBytes = MAX_BODY_BYTES,
): Promise<unknown> {
  const contentType = request.headers.get("content-type") ?? "";
  const mediaType = contentType.split(";")[0]?.trim().toLowerCase();
  if (mediaType !== "application/json") {
    throw new RequestSecurityError(415, "Unsupported Media Type");
  }

  let rawText: string;

  if (request.body) {
    const reader = request.body.getReader();
    const decoder = new TextDecoder("utf-8", { fatal: true });
    const chunks: string[] = [];
    let totalBytes = 0;

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        totalBytes += value.byteLength;
        if (totalBytes > maxBytes) {
          await reader.cancel().catch(() => {});
          throw new RequestSecurityError(413, "Payload Too Large");
        }
        chunks.push(decoder.decode(value, { stream: true }));
      }
      chunks.push(decoder.decode());
      rawText = chunks.join("");
    } catch (error) {
      if (error instanceof RequestSecurityError) throw error;
      throw new RequestSecurityError(400, "Malformed UTF-8 payload");
    }
  } else {
    rawText = await request.text();
    if (Buffer.byteLength(rawText, "utf8") > maxBytes) {
      throw new RequestSecurityError(413, "Payload Too Large");
    }
  }

  return safeJsonParse(rawText, MAX_JSON_DEPTH);
}

/**
 * Prototype-safe, depth-capped, duplicate-key-rejecting recursive-descent JSON parser.
 * All parsed objects use null prototypes (Object.create(null)).
 */
export function safeJsonParse(
  rawText: string,
  maxDepth = MAX_JSON_DEPTH,
): unknown {
  let pos = 0;
  const len = rawText.length;

  const skipWs = () => {
    while (pos < len) {
      const ch = rawText.charCodeAt(pos);
      if (ch === 32 || ch === 9 || ch === 10 || ch === 13) pos++;
      else break;
    }
  };

  const parseValue = (depth: number): unknown => {
    skipWs();
    if (pos >= len) {
      throw new RequestSecurityError(400, "Unexpected end of JSON");
    }

    const ch = rawText[pos];
    if (ch === "{") return parseObject(depth);
    if (ch === "[") return parseArray(depth);
    if (ch === '"') return parseString();
    if (ch === "t") return parseLiteral("true", true);
    if (ch === "f") return parseLiteral("false", false);
    if (ch === "n") return parseLiteral("null", null);
    if (ch === "-" || (ch !== undefined && ch >= "0" && ch <= "9")) {
      return parseNumber();
    }
    throw new RequestSecurityError(400, "Invalid JSON token");
  };

  const parseLiteral = <T,>(lit: string, val: T): T => {
    if (rawText.startsWith(lit, pos)) {
      pos += lit.length;
      return val;
    }
    throw new RequestSecurityError(400, "Invalid JSON literal");
  };

  const parseString = (): string => {
    const start = pos;
    pos++; // skip opening quote
    while (pos < len) {
      const ch = rawText.charCodeAt(pos);
      if (ch === 34) {
        pos++;
        try {
          return JSON.parse(rawText.slice(start, pos)) as string;
        } catch {
          throw new RequestSecurityError(400, "Invalid JSON string escape");
        }
      }
      if (ch === 92) {
        pos += 2;
        continue;
      }
      if (ch < 32) {
        throw new RequestSecurityError(400, "Unescaped control char in JSON");
      }
      pos++;
    }
    throw new RequestSecurityError(400, "Unterminated JSON string");
  };

  const parseNumber = (): number => {
    const start = pos;
    if (rawText[pos] === "-") pos++;
    while (pos < len && rawText[pos]! >= "0" && rawText[pos]! <= "9") pos++;
    if (rawText[pos] === ".") {
      pos++;
      while (pos < len && rawText[pos]! >= "0" && rawText[pos]! <= "9") pos++;
    }
    if (rawText[pos] === "e" || rawText[pos] === "E") {
      pos++;
      if (rawText[pos] === "+" || rawText[pos] === "-") pos++;
      while (pos < len && rawText[pos]! >= "0" && rawText[pos]! <= "9") pos++;
    }
    const num = Number(rawText.slice(start, pos));
    if (!Number.isFinite(num)) {
      throw new RequestSecurityError(400, "Invalid JSON number");
    }
    return num;
  };

  const parseArray = (depth: number): unknown[] => {
    if (depth > maxDepth) {
      throw new RequestSecurityError(400, "JSON nesting depth exceeded");
    }
    pos++; // '['
    skipWs();
    const arr: unknown[] = [];
    if (rawText[pos] === "]") {
      pos++;
      return arr;
    }
    while (pos < len) {
      arr.push(parseValue(depth + 1));
      skipWs();
      if (rawText[pos] === ",") {
        pos++;
        continue;
      }
      if (rawText[pos] === "]") {
        pos++;
        return arr;
      }
      throw new RequestSecurityError(400, "Expected ',' or ']' in array");
    }
    throw new RequestSecurityError(400, "Unterminated JSON array");
  };

  const parseObject = (depth: number): Record<string, unknown> => {
    if (depth > maxDepth) {
      throw new RequestSecurityError(400, "JSON nesting depth exceeded");
    }
    pos++; // '{'
    skipWs();
    const obj = Object.create(null) as Record<string, unknown>;
    const seenKeys = new Set<string>();
    if (rawText[pos] === "}") {
      pos++;
      return obj;
    }
    while (pos < len) {
      skipWs();
      if (rawText[pos] !== '"') {
        throw new RequestSecurityError(400, "Expected JSON object key");
      }
      const key = parseString();
      if (FORBIDDEN_KEYS.has(key)) {
        throw new RequestSecurityError(400, "Forbidden object key");
      }
      if (seenKeys.has(key)) {
        throw new RequestSecurityError(400, "Duplicate JSON key");
      }
      seenKeys.add(key);

      skipWs();
      if (rawText[pos] !== ":") {
        throw new RequestSecurityError(400, "Expected ':' after JSON key");
      }
      pos++;
      obj[key] = parseValue(depth + 1);
      skipWs();
      if (rawText[pos] === ",") {
        pos++;
        continue;
      }
      if (rawText[pos] === "}") {
        pos++;
        return obj;
      }
      throw new RequestSecurityError(400, "Expected ',' or '}' in object");
    }
    throw new RequestSecurityError(400, "Unterminated JSON object");
  };

  const result = parseValue(1);
  skipWs();
  if (pos !== len) {
    throw new RequestSecurityError(400, "Trailing characters in JSON");
  }
  return result;
}
