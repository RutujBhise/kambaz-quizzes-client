"use client";

import { useEffect, useId } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  FaBold,
  FaHeading,
  FaItalic,
  FaListOl,
  FaListUl,
  FaRedo,
  FaStrikethrough,
  FaUndo,
} from "react-icons/fa";

/** A small WYSIWYG editor that reads and writes HTML. Used for quiz descriptions and question text. */
export default function RichTextEditor({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (html: string) => void;
}) {
  const labelId = useId();
  const editor = useEditor({
    extensions: [StarterKit],
    content: value || "",
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    editorProps: {
      attributes: {
        id,
        role: "textbox",
        "aria-multiline": "true",
        "aria-labelledby": labelId,
        class: "wd-rich-text min-h-32 px-3 py-2 text-neutral-900 focus:outline-none",
      },
    },
    onUpdate: ({ editor: current }) => onChange(current.isEmpty ? "" : current.getHTML()),
  });

  // Load new content when the parent replaces the value (for example after fetching a quiz).
  useEffect(() => {
    if (!editor) return;
    const current = editor.isEmpty ? "" : editor.getHTML();
    if ((value || "") !== current) editor.commands.setContent(value || "");
  }, [editor, value]);

  const tools = [
    { label: "Bold", icon: FaBold, active: editor?.isActive("bold"), run: () => editor?.chain().focus().toggleBold().run() },
    { label: "Italic", icon: FaItalic, active: editor?.isActive("italic"), run: () => editor?.chain().focus().toggleItalic().run() },
    { label: "Strikethrough", icon: FaStrikethrough, active: editor?.isActive("strike"), run: () => editor?.chain().focus().toggleStrike().run() },
    { label: "Heading", icon: FaHeading, active: editor?.isActive("heading", { level: 3 }), run: () => editor?.chain().focus().toggleHeading({ level: 3 }).run() },
    { label: "Bulleted list", icon: FaListUl, active: editor?.isActive("bulletList"), run: () => editor?.chain().focus().toggleBulletList().run() },
    { label: "Numbered list", icon: FaListOl, active: editor?.isActive("orderedList"), run: () => editor?.chain().focus().toggleOrderedList().run() },
  ];

  return (
    <div className="rounded border border-neutral-400 bg-white focus-within:ring-2 focus-within:ring-blue-700">
      <p id={labelId} className="sr-only">
        {label}
      </p>
      <div
        role="toolbar"
        aria-label={`${label} formatting`}
        className="flex flex-wrap gap-1 border-b border-neutral-300 bg-neutral-50 px-2 py-1"
      >
        {tools.map(({ label: name, icon: Icon, active, run }) => (
          <button
            key={name}
            type="button"
            aria-label={name}
            title={name}
            aria-pressed={Boolean(active)}
            onClick={run}
            className={`inline-flex h-8 w-8 items-center justify-center rounded border-0 text-sm ${
              active ? "bg-neutral-800 text-white" : "bg-transparent text-neutral-800 hover:bg-neutral-200"
            }`}
          >
            <Icon aria-hidden="true" />
          </button>
        ))}
        <span className="mx-1 w-px bg-neutral-300" aria-hidden="true" />
        <button
          type="button"
          aria-label="Undo"
          title="Undo"
          onClick={() => editor?.chain().focus().undo().run()}
          className="inline-flex h-8 w-8 items-center justify-center rounded border-0 bg-transparent text-sm text-neutral-800 hover:bg-neutral-200"
        >
          <FaUndo aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Redo"
          title="Redo"
          onClick={() => editor?.chain().focus().redo().run()}
          className="inline-flex h-8 w-8 items-center justify-center rounded border-0 bg-transparent text-sm text-neutral-800 hover:bg-neutral-200"
        >
          <FaRedo aria-hidden="true" />
        </button>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
