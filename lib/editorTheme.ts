import { EditorView } from "@codemirror/view";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";

export const editorTheme = [
  EditorView.theme({
    "&": { height: "100%", fontSize: "15px", backgroundColor: "var(--bg)", color: "var(--fg)" },
    ".cm-content": { caretColor: "var(--fg)" },
    ".cm-cursor": { borderLeftColor: "var(--fg)" },
    ".cm-gutters": { backgroundColor: "var(--panel)", color: "var(--muted)", border: "none" },
    ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "color-mix(in srgb, var(--fg) 6%, transparent)" },
    "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground": { background: "var(--sel)" },
    ".cm-panels, .cm-tooltip": { backgroundColor: "var(--panel)", color: "var(--fg)" },
  }),
  syntaxHighlighting(HighlightStyle.define([
    { tag: [t.keyword, t.tagName], color: "var(--kw)" },
    { tag: [t.string, t.attributeValue], color: "var(--str)" },
    { tag: [t.number, t.bool, t.null], color: "var(--num)" },
    { tag: t.comment, color: "var(--com)", fontStyle: "italic" },
    { tag: [t.function(t.variableName), t.typeName, t.propertyName, t.attributeName], color: "var(--fn)" },
  ])),
];
