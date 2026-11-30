import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const WEB = process.cwd();
const readJson = (rel: string): Record<string, string> =>
  JSON.parse(readFileSync(join(WEB, rel), "utf8")) as Record<string, string>;

const arabicScript = /[\u0600-\u06ff]/u;
const tokenPattern = /(\{\{[^}]+\}\}|<[^>]+>|\{[a-zA-Z_][a-zA-Z0-9_]*\}|%[sd])/g;
const tokens = (value: string) => value.match(tokenPattern) ?? [];

describe("Arabic Tools settings completeness", () => {
  it("translates every static Tools-section key into Arabic", () => {
    const src = readFileSync(
      join(WEB, "features/settings/sections/ToolsSettingsSection.tsx"),
      "utf8",
    );
    const keys = [...new Set(
      [...src.matchAll(/\bt\(\s*"((?:[^"\\]|\\.)*)"/g)].map((m) =>
        m[1].replace(/\\"/g, '"'),
      ),
    )];
    expect(keys.length).toBeGreaterThanOrEqual(24);
    const en = readJson("locales/en/app.json");
    const ar = readJson("locales/ar/app.json");
    for (const key of keys) {
      expect(en[key], `missing en key: ${key}`).toBeTypeOf("string");
      expect(ar[key], `missing ar key: ${key}`).toBeTypeOf("string");
      expect(arabicScript.test(ar[key]), `untranslated ar value: ${key}`).toBe(true);
      expect(tokens(ar[key])).toEqual(tokens(en[key]));
    }
  });

  it("routes every dynamic tool string through the tools namespace", () => {
    const src = readFileSync(
      join(WEB, "features/settings/sections/ToolsSettingsSection.tsx"),
      "utf8",
    );
    expect(src).toContain('t(text, { ns: "tools", defaultValue: text })');
    expect(src).toContain("translate(tool.description)");
    expect(src).toContain("translate(p.description)");
    expect(src).not.toMatch(/\{hints\.short_description \|\| tool\.description\}/);
    expect(src).not.toMatch(/— \{p\.description\}/);
  });

  it("has an Arabic translation for every dynamic tool string", () => {
    const en = readJson("locales/en/tools.json");
    const ar = readJson("locales/ar/tools.json");
    const keys = Object.keys(en);
    expect(keys.length).toBeGreaterThan(500);
    const missing = keys.filter((key) => !ar[key] || !arabicScript.test(ar[key]));
    expect(missing, `untranslated tools strings: ${missing.slice(0, 10).join(" | ")}`).toEqual([]);
    const drift = keys.filter(
      (key) => JSON.stringify(tokens(ar[key])) !== JSON.stringify(tokens(key)),
    );
    expect(drift, `placeholder drift: ${drift.slice(0, 10).join(" | ")}`).toEqual([]);
  });
});
