import { readFileSync } from "node:fs";
import { describe, expect, test } from "bun:test";

const read = (relativePath: string) => readFileSync(new URL(`../${relativePath}`, import.meta.url), "utf8");

describe("unmatched locale fallback", () => {
  test("the shared locale list includes Japanese, and iOS resolves Japanese to ja", () => {
    const sharedLocales = read("packages/shared/src/i18n/locales.ts");
    const iosPreferences = read("apps/ios/Ponder/Data/Preferences/PreferencesStore.swift");

    expect(sharedLocales).toContain('"ja"');
    expect(iosPreferences).toContain("if code.hasPrefix(\"ja\") { return .japanese }");
  });
});
