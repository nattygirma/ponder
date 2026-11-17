import { FONT_IDS, FONT_CATALOG } from "@ponder/shared/font-catalog";
import { afterEach, describe, expect, test } from "bun:test";
import {
  EDITOR_BODY_FONT_CUSTOM_STORAGE_KEY,
  EDITOR_BODY_FONT_STORAGE_KEY,
  applyEditorBodyFontPreference,
  getFontChoicePreviewStack,
  readEditorBodyFontPreference,
  resolveEditorBodyFontStack,
  sanitizeEditorBodyFontFamily,
  writeEditorBodyFontPreference,
} from "./editor-body-font.ts";

const installLocalStorage = () => {
  const values = new Map();
  globalThis.window = {
    localStorage: {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, String(value)),
    },
  };
  return values;
};

describe("editor body font preference", () => {
  afterEach(() => {
    delete globalThis.window;
    delete globalThis.document;
  });

  test("all catalog fonts survive saving and restoring while legacy choices remain readable", () => {
    const values = installLocalStorage();
    for (const id of FONT_IDS) {
      writeEditorBodyFontPreference({ choice: id, customFamily: "" });
      expect(readEditorBodyFontPreference().choice).toBe(id);
      expect(resolveEditorBodyFontStack({ choice: id, customFamily: "" })).toContain(FONT_CATALOG[id].family);
    }
    for (const id of ["system", "source-serif", "custom"]) {
      values.set(EDITOR_BODY_FONT_STORAGE_KEY, id);
      expect(readEditorBodyFontPreference().choice).toBe(id);
    }
    // Choices for the removed Chinese fonts fall back to the system face.
    for (const id of ["wenkai", "wenkai-screen", "zhuque", "source-han-serif", "neo-zhi-song", "source-han-sans"]) {
      values.set(EDITOR_BODY_FONT_STORAGE_KEY, id);
      expect(readEditorBodyFontPreference().choice).toBe("system");
    }
  });

  test("defaults to the system face and ignores unknown choices", () => {
    const values = installLocalStorage();
    expect(readEditorBodyFontPreference()).toEqual({ choice: "system", customFamily: "" });

    values.set(EDITOR_BODY_FONT_STORAGE_KEY, "comic-sans");
    expect(readEditorBodyFontPreference().choice).toBe("system");
  });

  test("persists a bundled face and a custom family", () => {
    const values = installLocalStorage();
    writeEditorBodyFontPreference({ choice: "dmserif", customFamily: "Georgia" });
    expect(values.get(EDITOR_BODY_FONT_STORAGE_KEY)).toBe("dmserif");
    expect(values.get(EDITOR_BODY_FONT_CUSTOM_STORAGE_KEY)).toBe("Georgia");
    expect(readEditorBodyFontPreference()).toEqual({ choice: "dmserif", customFamily: "Georgia" });
  });

  test("falls back when local storage is unavailable", () => {
    globalThis.window = {
      localStorage: {
        getItem: () => {
          throw new Error("blocked");
        },
        setItem: () => {
          throw new Error("blocked");
        },
      },
    };
    expect(readEditorBodyFontPreference()).toEqual({ choice: "system", customFamily: "" });
    expect(() => writeEditorBodyFontPreference({ choice: "source-serif", customFamily: "" })).not.toThrow();
  });

  test("keeps installed font names and rejects style injection", () => {
    expect(sanitizeEditorBodyFontFamily("  LXGW WenKai  ")).toBe("LXGW WenKai");
    expect(sanitizeEditorBodyFontFamily('"Source Han Serif SC", Songti SC')).toBe('"Source Han Serif SC", Songti SC');
    expect(sanitizeEditorBodyFontFamily("霞鹜文楷")).toBe("霞鹜文楷");
    expect(sanitizeEditorBodyFontFamily("")).toBe("");
    expect(sanitizeEditorBodyFontFamily("WenKai; color: red")).toBe("");
    expect(sanitizeEditorBodyFontFamily("url(https://evil.example/font.woff2)")).toBe("");
    expect(sanitizeEditorBodyFontFamily("a".repeat(201))).toBe("");
  });

  test("resolves bundled stacks and appends a system fallback to custom names", () => {
    expect(resolveEditorBodyFontStack({ choice: "system", customFamily: "" })).toBeNull();
    expect(resolveEditorBodyFontStack({ choice: "inter", customFamily: "" })).toContain("Ponder Share Inter");
    expect(resolveEditorBodyFontStack({ choice: "source-serif", customFamily: "" })).toContain("Source Serif 4");
    expect(resolveEditorBodyFontStack({ choice: "custom", customFamily: "Avenir Next" })).toContain("Avenir Next");
    expect(resolveEditorBodyFontStack({ choice: "custom", customFamily: "Avenir Next" })).toContain("Ponder Offline Sans");
    expect(resolveEditorBodyFontStack({ choice: "custom", customFamily: "bad; family" })).toBeNull();
  });

  test("publishes the resolved stack on the document and clears it for the system face", () => {
    installLocalStorage();
    const style = new Map();
    const dataset = {};
    globalThis.document = {
      documentElement: {
        dataset,
        style: {
          setProperty: (key, value) => style.set(key, value),
          removeProperty: (key) => style.delete(key),
        },
      },
    };

    applyEditorBodyFontPreference({ choice: "source-serif", customFamily: "" });
    expect(dataset.editorBodyFont).toBe("source-serif");
    expect(style.get("--editor-body-font-family")).toContain("Source Serif 4");

    applyEditorBodyFontPreference({ choice: "system", customFamily: "" });
    expect(dataset.editorBodyFont).toBeUndefined();
    expect(style.has("--editor-body-font-family")).toBe(false);
  });

  test("only known monospace fonts follow the body choice into code, and switching restores the fallback", () => {
    const style = new Map();
    const dataset = {};
    globalThis.document = {
      documentElement: { dataset, style: {
        setProperty: (key, value) => style.set(key, value),
        removeProperty: key => style.delete(key),
      } },
    };
    for (const id of ["jetbrains"]) {
      applyEditorBodyFontPreference({ choice: id, customFamily: "" });
      expect(dataset.editorCodeFont).toBe(id);
      expect(style.get("--editor-code-font-family")).toContain(FONT_CATALOG[id].family);
      expect(style.get("--editor-code-font-family")).toEndWith("monospace");
      for (const next of ["inter", "source-serif", "anton", "custom", "system"]) {
        applyEditorBodyFontPreference({ choice: next, customFamily: "Arial" });
        expect(dataset.editorCodeFont).toBeUndefined();
        expect(style.has("--editor-code-font-family")).toBe(false);
      }
    }
  });

  test("returns font preview stacks for bundled choices", () => {
    expect(getFontChoicePreviewStack("system")).toBeUndefined();
    expect(getFontChoicePreviewStack("custom")).toBeUndefined();
    expect(getFontChoicePreviewStack("source-serif")).toContain("Source Serif 4");
    expect(getFontChoicePreviewStack("inter")).toContain("Ponder Share Inter");
  });
});
