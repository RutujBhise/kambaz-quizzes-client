"use client";

import Link from "next/link";
import { FaBan, FaCheckCircle } from "react-icons/fa";
import { quizPaths } from "./paths";

/** The Details and Questions tabs shared by both quiz editor screens. */
export default function QuizEditorTabs({
  courseId,
  quizId,
  active,
  points,
  published,
}: {
  courseId: string;
  quizId: string;
  active: "details" | "questions";
  points: number;
  published: boolean;
}) {
  const tab = (key: "details" | "questions", label: string, href: string) => (
    <Link
      href={href}
      aria-current={active === key ? "page" : undefined}
      className={`rounded-t border px-4 py-2 text-sm no-underline ${
        active === key
          ? "border-neutral-300 border-b-white bg-white font-semibold text-neutral-900"
          : "border-transparent text-red-700 hover:bg-neutral-100"
      }`}
    >
      {label}
    </Link>
  );
  return (
    <div className="mb-4">
      <div className="mb-2 flex items-center justify-end gap-4 text-sm text-neutral-800">
        <span id="wd-quiz-points">Points {points}</span>
        <span className="inline-flex items-center gap-1">
          {published ? (
            <>
              <FaCheckCircle aria-hidden="true" className="text-green-700" /> Published
            </>
          ) : (
            <>
              <FaBan aria-hidden="true" className="text-neutral-500" /> Not Published
            </>
          )}
        </span>
      </div>
      <nav aria-label="Quiz editor" className="-mb-px flex gap-1">
        {tab("details", "Details", quizPaths.editor(courseId, quizId))}
        {tab("questions", "Questions", quizPaths.questions(courseId, quizId))}
      </nav>
      <div className="border-t border-neutral-300" />
    </div>
  );
}
