/** Immutable original files shared by Web, desktop and native WebViews. No note text is sent. */
const SOURCE = "https://cdn.jsdelivr.net/gh/tianma-if/edgeever@cb13c0759256caed174b4063845c7948d90fc1bd/";
export const PINNED_FONT_RESOURCES: Record<string, { path: string; bytes: number; sha256: string }> = {
  "template/geist/GeistMono.ttf": {
    "path": "packages/shared/src/note-image-assets/geist/GeistMono.ttf",
    "bytes": 171948,
    "sha256": "d00e590b8eb3a59acc329b2d044fd143ae935090b7da33199ebee27cc7de8196"
  },
  "body/source-serif-4-regular.woff2": {
    "path": "apps/web/src/assets/fonts/editor-body/source-serif-4-regular.woff2",
    "bytes": 76260,
    "sha256": "6b053e98f0838afe81f3e784727be4583a7c13bb42f198dc5202ecffee0aaee0"
  }
};
export const pinnedFontUrl = (key: string) => {
  const entry = PINNED_FONT_RESOURCES[key];
  if (!entry) throw new Error("NOTE_IMAGE_FONT_UNAVAILABLE");
  return SOURCE + entry.path;
};
const resourcesByUrl = new Map(Object.values(PINNED_FONT_RESOURCES).map(entry => [SOURCE + entry.path, entry]));
export const pinnedFontIntegrity = (url: string) => resourcesByUrl.get(url);
export { OFFLINE_SANS_FAMILY, OFFLINE_MONO_FAMILY, OFFLINE_SANS_URL, OFFLINE_MONO_URL, LEGACY_BODY_FONTS } from "./font-defaults";
