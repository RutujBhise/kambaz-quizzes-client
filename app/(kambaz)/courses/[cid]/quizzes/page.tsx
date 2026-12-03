"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FaBan, FaCheckCircle, FaPlus, FaSearch } from "react-icons/fa";
import { IoRocketOutline } from "react-icons/io5";
import * as client from "./client";
import type { Quiz } from "./types";
import { availabilityLabel, formatDate } from "./dates";
import { quizPaths } from "./paths";
import QuizContextMenu, { type SortKey } from "./QuizContextMenu";
import CopyQuizDialog from "./CopyQuizDialog";
import { useQuizzesStore } from "../../../store/quizzesStore";
import { useRole } from "../../../account/useRole";

const SORT_LABELS: Record<SortKey, string> = {
  name: "name",
  dueDate: "due date",
  availableDate: "available date",
};

function compare(a: Quiz, b: Quiz, key: SortKey) {
  if (key === "name") return a.title.localeCompare(b.title, undefined, { numeric: true });
  const left = a[key] ? new Date(a[key] as string).getTime() : Infinity;
  const right = b[key] ? new Date(b[key] as string).getTime() : Infinity;
  return left - right;
}

export default function QuizList() {
  const { cid } = useParams();
  const courseId = String(cid);
  const router = useRouter();
  const { currentUser, isFaculty } = useRole();
  const quizzes = useQuizzesStore((state) => state.quizzes);
  const setQuizzes = useQuizzesStore((state) => state.setQuizzes);
  const upsertQuiz = useQuizzesStore((state) => state.upsertQuiz);
  const removeQuiz = useQuizzesStore((state) => state.removeQuiz);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortKey | null>(null);
  const [copying, setCopying] = useState<Quiz | null>(null);
  const [status, setStatus] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setQuizzes(await client.findQuizzesForCourse(courseId));
    } catch {
      setQuizzes([]);
      setError("Sign in to see this course's quizzes.");
    } finally {
      setLoading(false);
    }
  }, [courseId, setQuizzes]);

  useEffect(() => {
    load();
  }, [load, currentUser]);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = quizzes.filter((q) => q.course === courseId && q.title.toLowerCase().includes(term));
    return sortBy ? [...list].sort((a, b) => compare(a, b, sortBy)) : list;
  }, [quizzes, courseId, search, sortBy]);

  const failed = (action: string) => setStatus(`Could not ${action}. Check that you are signed in as faculty.`);

  const addQuiz = async () => {
    try {
      const quiz = await client.createQuiz(courseId);
      upsertQuiz(quiz);
      router.push(quizPaths.editor(courseId, quiz._id));
    } catch {
      failed("create the quiz");
    }
  };
  const togglePublish = async (quiz: Quiz) => {
    try {
      upsertQuiz(await client.setPublished(quiz._id, !quiz.published));
      setStatus(`${quiz.title} is now ${quiz.published ? "unpublished" : "published"}.`);
    } catch {
      failed(quiz.published ? "unpublish the quiz" : "publish the quiz");
    }
  };
  const deleteQuiz = async (quiz: Quiz) => {
    if (!window.confirm(`Delete "${quiz.title}"? This also removes every student attempt.`)) return;
    try {
      await client.deleteQuiz(quiz._id);
      removeQuiz(quiz._id);
      setStatus(`${quiz.title} was deleted.`);
    } catch {
      failed("delete the quiz");
    }
  };
  const copyQuiz = async (targetCourseId: string, targetName: string) => {
    if (!copying) return;
    try {
      await client.copyQuiz(copying._id, targetCourseId);
      setStatus(`Copied ${copying.title} to ${targetName}. It starts unpublished there.`);
    } catch {
      failed("copy the quiz");
    }
    setCopying(null);
  };

  return (
    <div id="wd-quizzes">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="relative">
          <FaSearch aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-500" />
          <input
            id="wd-search-quiz"
            aria-label="Search for Quiz"
            placeholder="Search for Quiz"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded border border-neutral-400 py-1.5 pr-3 pl-9 text-sm"
          />
        </div>
        {isFaculty && (
          <button
            type="button"
            id="wd-add-quiz"
            onClick={addQuiz}
            className="inline-flex items-center gap-1 rounded border-0 bg-red-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-800"
          >
            <FaPlus aria-hidden="true" /> Quiz
          </button>
        )}
      </div>

      <p role="status" className="m-0 mb-2 min-h-5 text-sm text-neutral-700">
        {status}
      </p>

      <h3
        id="wd-quizzes-title"
        className="m-0 flex items-center justify-between rounded-t border border-neutral-300 bg-neutral-100 p-3 text-lg font-semibold"
      >
        <span>Assignment Quizzes</span>
        {sortBy && <span className="text-sm font-normal text-neutral-700">Sorted by {SORT_LABELS[sortBy as SortKey]}</span>}
      </h3>

      {loading ? (
        <p className="border border-t-0 border-neutral-300 p-4 text-sm text-neutral-700">Loading quizzes…</p>
      ) : error ? (
        <p className="border border-t-0 border-neutral-300 p-4 text-sm text-red-800">{error}</p>
      ) : visible.length === 0 ? (
        <p id="wd-quizzes-empty" className="border border-t-0 border-neutral-300 p-4 text-sm text-neutral-800">
          {search
            ? "No quizzes match your search."
            : isFaculty
              ? "No quizzes yet. Click + Quiz to create the first one."
              : "No quizzes are available in this course yet."}
        </p>
      ) : (
        <ul id="wd-quiz-list" className="m-0 list-none border border-t-0 border-neutral-300 p-0">
          {visible.map((quiz) => (
            <li
              key={quiz._id}
              className="wd-quiz-list-item flex items-start gap-3 border-b border-neutral-200 border-l-[3px] border-l-green-600 bg-white p-3 last:border-b-0"
            >
              <IoRocketOutline aria-hidden="true" className="mt-1 shrink-0 text-xl text-green-700" />
              <div className="min-w-0 flex-1">
                <Link
                  href={quizPaths.details(courseId, quiz._id)}
                  className="wd-quiz-title font-semibold text-neutral-900 no-underline hover:underline"
                >
                  {quiz.title}
                </Link>
                <div className="wd-quiz-details mt-1 text-sm text-neutral-700">
                  <b>{availabilityLabel(quiz)}</b>
                  {" | "}Due {formatDate(quiz.dueDate)}
                  {" | "}
                  {quiz.points} pts
                  {" | "}
                  {quiz.questionCount} {quiz.questionCount === 1 ? "Question" : "Questions"}
                  {!isFaculty && (
                    <>
                      {" | "}Score:{" "}
                      {quiz.lastScore === null || quiz.lastScore === undefined
                        ? "Not taken yet"
                        : `${quiz.lastScore}/${quiz.points}`}
                    </>
                  )}
                </div>
              </div>
              {isFaculty && (
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => togglePublish(quiz)}
                    aria-label={quiz.published ? `Unpublish ${quiz.title}` : `Publish ${quiz.title}`}
                    title={quiz.published ? "Published, click to unpublish" : "Unpublished, click to publish"}
                    className="wd-quiz-publish-toggle inline-flex h-9 w-9 items-center justify-center rounded border-0 bg-transparent hover:bg-neutral-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                  >
                    {quiz.published ? (
                      <FaCheckCircle aria-hidden="true" className="text-xl text-green-700" />
                    ) : (
                      <FaBan aria-hidden="true" className="text-xl text-neutral-500" />
                    )}
                  </button>
                  <QuizContextMenu
                    title={quiz.title}
                    published={quiz.published}
                    onEdit={() => router.push(quizPaths.details(courseId, quiz._id))}
                    onDelete={() => deleteQuiz(quiz)}
                    onTogglePublish={() => togglePublish(quiz)}
                    onSort={setSortBy}
                    onCopy={() => setCopying(quiz)}
                  />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {copying && (
        <CopyQuizDialog
          quizTitle={copying.title}
          currentCourseId={courseId}
          onCopy={copyQuiz}
          onClose={() => setCopying(null)}
        />
      )}
    </div>
  );
}
