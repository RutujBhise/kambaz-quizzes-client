"use client";

import { useEffect, useState } from "react";
import DOMPurify from "dompurify";

/**
 * Shows HTML written in the rich text editor. It is sanitized in the browser first, so a quiz
 * description or question can never run scripts. Rendering waits for the browser on purpose:
 * sanitizing needs the DOM, and the server never sends unsanitized HTML.
 */
export default function RichTextView({ html, className = "" }: { html?: string; className?: string }) {
  const [clean, setClean] = useState("");
  useEffect(() => {
    setClean(DOMPurify.sanitize(html ?? ""));
  }, [html]);
  return <div className={`wd-rich-text ${className}`} dangerouslySetInnerHTML={{ __html: clean }} />;
}
