import { describe, it, expect } from "vitest";
import {
  neutralizeCsvFormula,
  detectDelimiter,
  smartCast,
  escapeCsvCell,
  parseCsvLine,
  splitCsvRows,
} from "../../script.js";

describe("security and conversion helpers", () => {
  it("neutralizes formula prefixes", () => {
    expect(neutralizeCsvFormula("=cmd")).toBe("'=cmd");
    expect(neutralizeCsvFormula("+sum")).toBe("'+sum");
    expect(neutralizeCsvFormula("-sum")).toBe("'-sum");
    expect(neutralizeCsvFormula("@calc")).toBe("'@calc");
    expect(neutralizeCsvFormula("safe")).toBe("safe");
  });

  it("escapes csv cells with quotes, delimiters and multiline", () => {
    expect(escapeCsvCell('Ana "Silva"')).toBe('"Ana ""Silva"""');
    expect(escapeCsvCell("A,B")).toBe('"A,B"');
    expect(escapeCsvCell("A;B", ";")).toBe('"A;B"');
    expect(escapeCsvCell("linha1\nlinha2")).toBe('"linha1\nlinha2"');
  });

  it("detects delimiters", () => {
    expect(detectDelimiter("a,b,c\n1,2,3")).toBe(",");
    expect(detectDelimiter("a;b;c\n1;2;3")).toBe(";");
    expect(detectDelimiter("a\tb\tc\n1\t2\t3")).toBe("\t");
  });

  it("parses csv lines with escaped quotes", () => {
    const values = parseCsvLine('"Ana ""S""",28,"Porto Alegre"', ",");
    expect(values).toEqual(['Ana "S"', "28", "Porto Alegre"]);
  });

  it("splits csv rows keeping multiline quoted fields", () => {
    const rows = splitCsvRows('nome,obs\n"Ana","linha 1\nlinha 2"\nBruno,"ok"');
    expect(rows).toHaveLength(3);
    expect(rows[1]).toContain("linha 1\nlinha 2");
  });

  it("casts primitive strings", () => {
    expect(smartCast("true")).toBe(true);
    expect(smartCast("false")).toBe(false);
    expect(smartCast("null")).toBe(null);
    expect(smartCast("42")).toBe(42);
    expect(smartCast("42.5")).toBe(42.5);
    expect(smartCast("abc")).toBe("abc");
    expect(smartCast("")).toBe("");
  });
});
