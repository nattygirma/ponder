import { expect, test } from "bun:test";
import { FONT_CATALOG, FONT_IDS, NOTE_BODY_FONT_MENU_GROUPS, findCatalogFont, shouldLoadFontPreview } from "./font-catalog";
import { NOTE_IMAGE_REMOTE_FONTS } from "./note-image-remote-fonts";
import { NOTE_IMAGE_FONT_FAMILIES } from "./note-image-card";
import { NoteBodyFontUpdateSchema } from "./schemas";
import { parsePublishedNoteBodyFont } from "./sharing";
import { POSTER_FONTS } from "./poster-fonts";
import { createPosterDocument, parsePosterDocument, serializePosterDocument } from "./poster";

test("all catalog fonts are available to sharing, body settings and posters without duplicate poster families", () => {
  expect(FONT_IDS).toHaveLength(6);
  expect(POSTER_FONTS.map(font => font.family)).toEqual(FONT_IDS.map(id => FONT_CATALOG[id].posterFamily));
  expect(NOTE_IMAGE_REMOTE_FONTS).toBe(FONT_CATALOG);
  expect(new Set(POSTER_FONTS.map(font => font.family)).size).toBe(POSTER_FONTS.length);
  for (const id of FONT_IDS) {
    const font = FONT_CATALOG[id];
    expect(NOTE_IMAGE_FONT_FAMILIES[id]).toContain(font.family);
    expect(NoteBodyFontUpdateSchema.parse({ bodyFont: id }).bodyFont).toBe(id);
    expect(parsePublishedNoteBodyFont(id)).toBe(id);
    expect(POSTER_FONTS.filter(entry => entry.family === font.posterFamily)).toHaveLength(1);
    expect(findCatalogFont(font.posterFamily)).toBe(id);
    expect(findCatalogFont(font.family)).toBe(id);
    const document = createPosterDocument("Font catalog");
    const text = document.elements.find(element => element.type === "text");
    text.fontFamily = font.posterFamily;
    expect(parsePosterDocument(serializePosterDocument(document))).toEqual(document);
  }
  expect(NoteBodyFontUpdateSchema.safeParse({ bodyFont: "unknown-font" }).success).toBe(false);
});

test("the note body menu lists every catalog font once, all of them Latin", () => {
  const { latin } = NOTE_BODY_FONT_MENU_GROUPS;
  expect([...latin]).toEqual(["inter", "spacegrotesk", "dmserif", "anton", "bebas", "jetbrains"]);
  expect(new Set(latin)).toEqual(new Set(FONT_IDS));
  expect(FONT_IDS[0]).toBe("inter");
});

test("every catalog font previews without waiting for selection", () => {
  for (const id of FONT_IDS) expect(shouldLoadFontPreview(id, false)).toBe(true);
  expect(shouldLoadFontPreview(undefined, false)).toBe(true);
});

test("poster downloads reuse pinned assets and retain their integrity and license metadata", async () => {
  const { readFile } = await import("node:fs/promises");
  const { createHash } = await import("node:crypto");
  const { remoteFontCssUrl, remoteFontUrls } = await import("./font-catalog");
  const { POSTER_FONT_NOTICES } = await import("./poster-font-notices");
  const { resolveNoteImagePreferences } = await import("./note-image-preferences");
  for (const id of FONT_IDS) {
    expect(resolveNoteImagePreferences({ fontStyle: id }).fontStyle).toBe(id);
    const font = FONT_CATALOG[id];
    if (!font.path.startsWith("gh/")) continue;
    // Only Inter is bundled (as the offline sans); the others load from the pinned CDN copy.
    if (id === "inter") {
      const bytes = await readFile(new URL("./note-image-assets/inter/inter.woff2", import.meta.url));
      expect(bytes.byteLength).toBe(font.bytes);
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(font.sha256);
    }
    const urls = remoteFontUrls(remoteFontCssUrl(id));
    expect(urls).toHaveLength(2);
    expect(urls[1]).toStartWith("https://raw.githubusercontent.com/tianma-if/edgeever/");
    expect(urls[1]).toContain("/0da78f6ce8a4643b2dfb7afe9f7a5101472c4ffb/");
    expect(POSTER_FONT_NOTICES[id]).toContain("Copyright");
  }
  expect(() => remoteFontUrls("https://cdn.jsdelivr.net/gh/untrusted/repo@main/font.ttf")).toThrow();
});
