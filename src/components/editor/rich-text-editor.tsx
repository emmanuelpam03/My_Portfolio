"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import { useState } from "react";

export function RichTextEditor({
  name,
  defaultValue = "",
}: {
  name: string;
  defaultValue?: string;
}) {
  const [html, setHtml] = useState(defaultValue);
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Link.configure({ openOnClick: false, HTMLAttributes: { rel: "noopener noreferrer" } }),
    ],
    content: defaultValue,
    onUpdate: ({ editor }) => setHtml(editor.getHTML()),
    editorProps: {
      attributes: {
        class: "min-h-[220px] px-3 py-3 text-sm leading-6 text-primary outline-none",
      },
    },
  });

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-surface">
      <input type="hidden" name={name} value={html} readOnly />
      <div className="flex gap-1 border-b border-border p-2">
        <button type="button" onClick={() => editor?.chain().focus().toggleBold().run()} className="rounded px-2 py-1 text-xs font-bold hover:bg-[var(--surface-hover)]">B</button>
        <button type="button" onClick={() => editor?.chain().focus().toggleItalic().run()} className="rounded px-2 py-1 text-xs italic hover:bg-[var(--surface-hover)]">I</button>
        <button type="button" onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()} className="rounded px-2 py-1 text-xs hover:bg-[var(--surface-hover)]">H2</button>
        <button type="button" onClick={() => editor?.chain().focus().toggleBulletList().run()} className="rounded px-2 py-1 text-xs hover:bg-[var(--surface-hover)]">List</button>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
