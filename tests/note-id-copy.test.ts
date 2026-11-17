import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const readSource = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

const webEditorSource = readSource("../apps/web/src/components/EditorPane.tsx");
const webMemoListSource = readSource("../apps/web/src/components/MemoListPane.tsx");
const webCopyNoticeSource = readSource("../apps/web/src/components/ClipboardCopyNotice.tsx");
const iosDetailSource = readSource("../apps/ios/Ponder/Features/Workspace/MemoDetailView.swift");

describe("copy current note ID", () => {
  test("copies the raw memo ID from the desktop and web note menu", () => {
    expect(webEditorSource).toContain("copyTextToClipboard(memo.id)");
    expect(webEditorSource).toContain('"editor.copyNoteId"');
  });

  test("copies the raw memo ID from the iOS client", () => {
    expect(iosDetailSource).toContain("UIPasteboard.general.string = memo.id");
    expect(iosDetailSource).toContain('env.preferences.t("Copy note ID", en: "Copy note ID"');
  });

  test("renders copy feedback at the page root so panes cannot clip it", () => {
    expect(webMemoListSource).toContain("<ClipboardCopyNotice");
    expect(webEditorSource).toContain("<ClipboardCopyNotice");
    expect(webCopyNoticeSource).toContain("createPortal(");
    expect(webCopyNoticeSource).toContain("document.body");
    expect(webCopyNoticeSource).toContain('status === "copied" ? "bg-slate-900 text-slate-50" : "bg-rose-600 text-rose-50"');
    expect(webCopyNoticeSource).not.toContain("bg-emerald-");
    expect(webCopyNoticeSource).not.toContain("text-white");
  });

  test("does not present temporary local IDs as agent-readable IDs", () => {
    expect(webEditorSource).toContain("disabled={isLocalMemoId(memo.id)}");
    expect(iosDetailSource).toContain('id.hasPrefix("local:") || id.hasPrefix("local_")');
  });
});
