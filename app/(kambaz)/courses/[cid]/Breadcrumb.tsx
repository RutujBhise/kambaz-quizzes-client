"use client";

import { usePathname } from "next/navigation";

const LABELS: Record<string, string> = {
  table: "People",
  edit: "Edit Quiz",
  questions: "Questions",
  preview: "Preview",
  take: "Take Quiz",
  results: "Results",
};

export default function Breadcrumb({
  course,
}: {
  course: { name: string } | undefined;
}) {
  const pathname = usePathname() ?? "";
  const parts = pathname.split("/").filter(Boolean);
  const section = parts[parts.length - 1] ?? "";
  // A quiz id (the segment right after "quizzes") reads as "Quiz" instead of a long id.
  const isQuizId = parts[parts.length - 2] === "quizzes" && section.length > 12;
  const label = isQuizId
    ? "Quiz"
    : LABELS[section] ?? section.charAt(0).toUpperCase() + section.slice(1);
  return (
    <span>
      {course?.name} &gt; {label}
    </span>
  );
}
