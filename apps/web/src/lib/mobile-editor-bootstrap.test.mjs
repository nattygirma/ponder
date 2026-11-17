import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const viteConfig = readFileSync(new URL("../../vite.config.ts", import.meta.url), "utf8");

describe("standalone mobile editor bootstrap", () => {
  test("does not load desktop syntax highlighting on the mobile editor critical path", () => {
    expect(viteConfig).toContain(
      'test: /node_modules[\\\\/](?:lowlight|highlight\\.js)[\\\\/]/'
    );
    expect(viteConfig).not.toContain(
      "lowlight|highlight\\.js|@tiptap[\\\\/]extension-code-block-lowlight"
    );
  });
});
