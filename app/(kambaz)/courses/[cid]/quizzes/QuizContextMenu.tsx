"use client";

import { useEffect, useRef, useState } from "react";
import { FaEllipsisV } from "react-icons/fa";

export type SortKey = "name" | "dueDate" | "availableDate";

const item =
  "block w-full border-0 bg-transparent px-4 py-2 text-left text-sm text-neutral-900 hover:bg-neutral-100 focus-visible:bg-neutral-100 focus-visible:outline-none";

export default function QuizContextMenu({
  title,
  published,
  onEdit,
  onDelete,
  onTogglePublish,
  onSort,
  onCopy,
}: {
  title: string;
  published: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onTogglePublish: () => void;
  onSort: (key: SortKey) => void;
  onCopy: () => void;
}) {
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);

  // Close when clicking anywhere else or pressing Escape.
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const choose = (action: () => void) => {
    setOpen(false);
    action();
  };

  return (
    <div ref={wrapper} className="relative">
      <button
        type="button"
        aria-label={`Options for ${title}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="wd-quiz-context-menu inline-flex h-9 w-9 items-center justify-center rounded border-0 bg-transparent text-neutral-700 hover:bg-neutral-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
      >
        <FaEllipsisV aria-hidden="true" />
      </button>
      {open && (
        <div
          role="menu"
          aria-label={`Options for ${title}`}
          className="absolute right-0 z-20 mt-1 w-56 overflow-hidden rounded border border-neutral-300 bg-white py-1 shadow-lg"
        >
          <button type="button" role="menuitem" className={`wd-quiz-edit ${item}`} onClick={() => choose(onEdit)}>
            Edit
          </button>
          <button type="button" role="menuitem" className={`wd-quiz-delete ${item}`} onClick={() => choose(onDelete)}>
            Delete
          </button>
          <button
            type="button"
            role="menuitem"
            className={`wd-quiz-publish ${item}`}
            onClick={() => choose(onTogglePublish)}
          >
            {published ? "Unpublish" : "Publish"}
          </button>
          <div className="my-1 border-t border-neutral-200" role="separator" />
          <p className="m-0 px-4 py-1 text-xs font-semibold text-neutral-700">Sort quizzes by</p>
          <button type="button" role="menuitem" className={item} onClick={() => choose(() => onSort("name"))}>
            Name
          </button>
          <button type="button" role="menuitem" className={item} onClick={() => choose(() => onSort("dueDate"))}>
            Due date
          </button>
          <button
            type="button"
            role="menuitem"
            className={item}
            onClick={() => choose(() => onSort("availableDate"))}
          >
            Available date
          </button>
          <div className="my-1 border-t border-neutral-200" role="separator" />
          <button type="button" role="menuitem" className={`wd-quiz-copy ${item}`} onClick={() => choose(onCopy)}>
            Copy to another course
          </button>
        </div>
      )}
    </div>
  );
}
