"use client";

import { useEffect, useRef, useState } from "react";
import * as coursesClient from "../../client";

type CourseOption = { _id: string; name: string };

export default function CopyQuizDialog({
  quizTitle,
  currentCourseId,
  onCopy,
  onClose,
}: {
  quizTitle: string;
  currentCourseId: string;
  onCopy: (courseId: string, courseName: string) => Promise<void>;
  onClose: () => void;
}) {
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [target, setTarget] = useState("");
  const [busy, setBusy] = useState(false);
  const selectRef = useRef<HTMLSelectElement>(null);

  useEffect(() => {
    coursesClient
      .findMyCourses()
      .then((mine: CourseOption[]) => {
        const others = mine.filter((c) => c._id !== currentCourseId);
        setCourses(others);
        setTarget(others[0]?._id ?? "");
      })
      .catch(() => setCourses([]));
    selectRef.current?.focus();
  }, [currentCourseId]);

  const copy = async () => {
    const course = courses.find((c) => c._id === target);
    if (!course) return;
    setBusy(true);
    await onCopy(course._id, course.name);
    setBusy(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onKeyDown={(e) => e.key === "Escape" && onClose()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="wd-copy-quiz-title"
        className="w-full max-w-md rounded-lg bg-white p-4 shadow-lg"
      >
        <h3 id="wd-copy-quiz-title" className="m-0 mb-3 text-lg font-semibold">
          Copy &ldquo;{quizTitle}&rdquo;
        </h3>
        {courses.length === 0 ? (
          <p className="text-sm text-neutral-700">You have no other courses to copy this quiz into.</p>
        ) : (
          <label className="block text-sm">
            Copy to course
            <select
              ref={selectRef}
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              className="mt-1 block w-full rounded border border-neutral-500 px-2 py-1"
            >
              {courses.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded border border-neutral-400 bg-white px-3 py-1.5 text-sm">
            Cancel
          </button>
          <button
            type="button"
            onClick={copy}
            disabled={busy || courses.length === 0}
            className="rounded border-0 bg-red-700 px-3 py-1.5 text-sm font-semibold text-white disabled:bg-neutral-400"
          >
            Copy
          </button>
        </div>
      </div>
    </div>
  );
}
