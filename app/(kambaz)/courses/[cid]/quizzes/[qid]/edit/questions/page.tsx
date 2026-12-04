"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FaPencilAlt, FaPlus, FaTrash } from "react-icons/fa";
import * as client from "../../../client";
import type { Question, Quiz } from "../../../types";
import { QUESTION_TYPE_LABELS, newQuestion } from "../../../types";
import { quizPaths } from "../../../paths";
import QuizEditorTabs from "../../../QuizEditorTabs";
import QuestionEditor from "../../../QuestionEditor";
import RichTextView from "../../../RichTextView";
import { useQuizzesStore } from "../../../../../../store/quizzesStore";
import { useRole } from "../../../../../../account/useRole";

function answerSummary(q: Question) {
  if (q.type === "MULTIPLE_CHOICE") {
    const correct = q.choices.find((c) => c.correct);
    return `${q.choices.length} answers, correct: ${correct?.text || "not set"}`;
  }
  if (q.type === "TRUE_FALSE") return `Correct: ${q.answerIsTrue ? "True" : "False"}`;
  return `Accepted: ${(q.blanks ?? []).join(", ") || "not set"}${q.caseSensitive ? " (exact capitalization)" : ""}`;
}

export default function QuizQuestionsEditor() {
  const { cid, qid } = useParams();
  const courseId = String(cid);
  const quizId = String(qid);
  const router = useRouter();
  const { isFaculty } = useRole();
  const upsertQuiz = useQuizzesStore((state) => state.upsertQuiz);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [editing, setEditing] = useState<string[]>([]);
  const [unsaved, setUnsaved] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    client
      .findQuizById(quizId)
      .then((loaded) => {
        setQuiz(loaded);
        setQuestions(loaded.questions ?? []);
      })
      .catch(() => setError("This quiz could not be found."));
  }, [quizId]);

  if (!isFaculty) {
    return (
      <p>
        Only faculty can edit quizzes.{" "}
        <Link href={quizPaths.list(courseId)} className="text-red-700 underline">
          Back to quizzes
        </Link>
      </p>
    );
  }
  if (error) return <p className="text-red-800">{error}</p>;
  if (!quiz) return <p role="status">Loading the questions…</p>;

  const totalPoints = questions.reduce((sum, q) => sum + (Number(q.points) || 0), 0);

  const addQuestion = () => {
    const question = newQuestion("MULTIPLE_CHOICE");
    question.title = `Question ${questions.length + 1}`;
    setQuestions([...questions, question]);
    setEditing([...editing, question._id]);
    setUnsaved([...unsaved, question._id]);
    setStatus("");
  };
  const updateQuestion = (updated: Question) => {
    setQuestions(questions.map((q) => (q._id === updated._id ? updated : q)));
    setEditing(editing.filter((id) => id !== updated._id));
    setUnsaved(unsaved.filter((id) => id !== updated._id));
    setStatus("Question updated. Click Save to keep your changes.");
  };
  const cancelQuestion = (id: string) => {
    // A brand new question that was never updated disappears; others just leave edit mode.
    if (unsaved.includes(id)) setQuestions(questions.filter((q) => q._id !== id));
    setEditing(editing.filter((e) => e !== id));
    setUnsaved(unsaved.filter((e) => e !== id));
  };
  const deleteQuestion = (q: Question, index: number) => {
    if (!window.confirm(`Delete question ${index + 1}${q.title ? `, ${q.title}` : ""}?`)) return;
    setQuestions(questions.filter((item) => item._id !== q._id));
    setStatus("Question deleted. Click Save to keep your changes.");
  };

  const save = async () => {
    if (editing.length > 0) {
      window.alert("Click Update Question or Cancel on every open question before saving.");
      return;
    }
    setSaving(true);
    try {
      const saved = await client.updateQuiz({ _id: quizId, questions });
      upsertQuiz(saved);
      router.push(quizPaths.details(courseId, quizId));
    } catch {
      setSaving(false);
      window.alert("The questions could not be saved. Check that you are still signed in as faculty.");
    }
  };

  return (
    <div id="wd-quiz-questions-editor" className="max-w-3xl">
      <QuizEditorTabs
        courseId={courseId}
        quizId={quizId}
        active="questions"
        points={totalPoints}
        published={quiz.published}
      />

      {questions.length === 0 && (
        <p className="text-sm text-neutral-700">This quiz has no questions yet. Click New Question to add one.</p>
      )}

      <ol id="wd-question-list" className="m-0 list-none space-y-3 p-0">
        {questions.map((q, index) => (
          <li key={q._id}>
            {editing.includes(q._id) ? (
              <QuestionEditor
                question={q}
                number={index + 1}
                onUpdate={updateQuestion}
                onCancel={() => cancelQuestion(q._id)}
              />
            ) : (
              <div className="wd-question rounded border border-neutral-300 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50 px-3 py-2">
                  <h3 className="m-0 text-base font-semibold">
                    Question {index + 1}: {q.title}
                  </h3>
                  <span className="flex items-center gap-2 text-sm text-neutral-700">
                    {QUESTION_TYPE_LABELS[q.type as Question["type"]]} | {q.points} pts
                    <button
                      type="button"
                      aria-label={`Edit question ${index + 1}`}
                      onClick={() => setEditing([...editing, q._id])}
                      className="wd-edit-question inline-flex h-8 w-8 items-center justify-center rounded border-0 bg-transparent text-neutral-800 hover:bg-neutral-200"
                    >
                      <FaPencilAlt aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete question ${index + 1}`}
                      onClick={() => deleteQuestion(q, index)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded border-0 bg-transparent text-red-700 hover:bg-red-50"
                    >
                      <FaTrash aria-hidden="true" />
                    </button>
                  </span>
                </div>
                <div className="px-3 py-2">
                  <RichTextView html={q.question} className="mb-1 text-neutral-900" />
                  <p className="m-0 text-sm text-neutral-700">{answerSummary(q)}</p>
                </div>
              </div>
            )}
          </li>
        ))}
      </ol>

      <div className="my-4 flex justify-center">
        <button
          type="button"
          id="wd-new-question"
          onClick={addQuestion}
          className="inline-flex items-center gap-1 rounded border border-neutral-400 bg-neutral-100 px-4 py-2 text-sm text-neutral-900 hover:bg-neutral-200"
        >
          <FaPlus aria-hidden="true" /> New Question
        </button>
      </div>

      <p role="status" className="m-0 mb-2 min-h-5 text-sm text-neutral-700">
        {status}
      </p>
      <hr />
      <div className="mt-3 flex gap-2">
        <Link
          id="wd-questions-cancel"
          href={quizPaths.list(courseId)}
          className="rounded border border-neutral-400 bg-neutral-100 px-4 py-1.5 text-sm text-neutral-900 no-underline"
        >
          Cancel
        </Link>
        <button
          type="button"
          id="wd-questions-save"
          disabled={saving}
          onClick={save}
          className="rounded border-0 bg-red-700 px-4 py-1.5 text-sm font-semibold text-white disabled:bg-neutral-400"
        >
          Save
        </button>
      </div>
    </div>
  );
}
