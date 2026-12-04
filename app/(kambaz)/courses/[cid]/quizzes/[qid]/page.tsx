"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FaPencilAlt } from "react-icons/fa";
import * as client from "../client";
import type { Quiz } from "../types";
import { ASSIGNMENT_GROUP_LABELS, QUIZ_TYPE_LABELS, SHOW_CORRECT_LABELS } from "../types";
import { availabilityLabel, availabilityOf, formatDate } from "../dates";
import { quizPaths } from "../paths";
import RichTextView from "../RichTextView";
import { useRole } from "../../../../account/useRole";

const yesNo = (value: boolean) => (value ? "Yes" : "No");

export default function QuizDetails() {
  const { cid, qid } = useParams();
  const courseId = String(cid);
  const quizId = String(qid);
  const { isFaculty } = useRole();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    client
      .findQuizById(quizId)
      .then(setQuiz)
      .catch(() => setError("This quiz could not be found, or it is not published yet."));
  }, [quizId]);

  if (error) return <p className="text-red-800">{error}</p>;
  if (!quiz) return <p role="status">Loading the quiz…</p>;

  if (isFaculty) {
    const rows: [string, string][] = [
      ["Quiz Type", QUIZ_TYPE_LABELS[quiz.quizType as Quiz["quizType"]]],
      ["Points", String(quiz.points)],
      ["Assignment Group", ASSIGNMENT_GROUP_LABELS[quiz.assignmentGroup as Quiz["assignmentGroup"]]],
      ["Shuffle Answers", yesNo(quiz.shuffleAnswers)],
      ["Time Limit", quiz.timeLimit > 0 ? `${quiz.timeLimit} Minutes` : "No time limit"],
      ["Multiple Attempts", yesNo(quiz.multipleAttempts)],
      ["How Many Attempts", String(quiz.multipleAttempts ? quiz.howManyAttempts : 1)],
      ["Show Correct Answers", SHOW_CORRECT_LABELS[quiz.showCorrectAnswers as Quiz["showCorrectAnswers"]]],
      ["Access Code", quiz.accessCode ? quiz.accessCode : "None"],
      ["One Question at a Time", yesNo(quiz.oneQuestionAtATime)],
      ["Webcam Required", yesNo(quiz.webcamRequired)],
      ["Lock Questions After Answering", yesNo(quiz.lockQuestionsAfterAnswering)],
    ];
    return (
      <div id="wd-quiz-details" className="max-w-3xl">
        <div className="mb-3 flex justify-center gap-2">
          <Link
            id="wd-quiz-preview"
            href={quizPaths.preview(courseId, quizId)}
            className="rounded border border-neutral-400 bg-neutral-100 px-4 py-1.5 text-sm text-neutral-900 no-underline hover:bg-neutral-200"
          >
            Preview
          </Link>
          <Link
            id="wd-quiz-edit"
            href={quizPaths.editor(courseId, quizId)}
            className="inline-flex items-center gap-1 rounded border border-neutral-400 bg-neutral-100 px-4 py-1.5 text-sm text-neutral-900 no-underline hover:bg-neutral-200"
          >
            <FaPencilAlt aria-hidden="true" /> Edit
          </Link>
        </div>
        <hr />
        <h2 className="mb-3 text-2xl font-semibold">{quiz.title}</h2>
        <p className="m-0 mb-3 text-sm text-neutral-700">
          {quiz.published ? "Published, students can see this quiz." : "Not published, students cannot see this quiz yet."}
        </p>
        <dl id="wd-quiz-summary" className="mb-6 grid grid-cols-[minmax(0,14rem)_1fr] gap-x-4 gap-y-1">
          {rows.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-right font-semibold text-neutral-900">{label}</dt>
              <dd className="m-0 text-neutral-800">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-neutral-400">
                <th className="p-2">Due</th>
                <th className="p-2">For</th>
                <th className="p-2">Available from</th>
                <th className="p-2">Until</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="p-2">{formatDate(quiz.dueDate)}</td>
                <td className="p-2">Everyone</td>
                <td className="p-2">{formatDate(quiz.availableDate)}</td>
                <td className="p-2">{formatDate(quiz.untilDate)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  const used = quiz.attemptsUsed ?? 0;
  const allowed = quiz.attemptsAllowed ?? 1;
  const window = quiz.availability ?? availabilityOf(quiz);
  const canStart = window === "AVAILABLE" && used < allowed;
  const reason =
    window === "CLOSED"
      ? "This quiz is closed."
      : window === "NOT_AVAILABLE"
        ? `This quiz opens ${formatDate(quiz.availableDate)}.`
        : used >= allowed
          ? "You have used all of your attempts."
          : "";

  return (
    <div id="wd-quiz-details" className="max-w-3xl">
      <h2 className="mb-2 text-2xl font-semibold">{quiz.title}</h2>
      <p className="m-0 mb-3 text-sm font-semibold text-neutral-800">{availabilityLabel(quiz)}</p>
      <dl className="mb-4 grid grid-cols-2 gap-3 rounded border border-neutral-300 bg-neutral-50 p-4 sm:grid-cols-4">
        <div>
          <dt className="text-sm text-neutral-700">Due</dt>
          <dd className="m-0">{formatDate(quiz.dueDate)}</dd>
        </div>
        <div>
          <dt className="text-sm text-neutral-700">Points</dt>
          <dd className="m-0">{quiz.points}</dd>
        </div>
        <div>
          <dt className="text-sm text-neutral-700">Questions</dt>
          <dd className="m-0">{quiz.questionCount}</dd>
        </div>
        <div>
          <dt className="text-sm text-neutral-700">Time limit</dt>
          <dd className="m-0">{quiz.timeLimit > 0 ? `${quiz.timeLimit} minutes` : "None"}</dd>
        </div>
        <div>
          <dt className="text-sm text-neutral-700">Attempts</dt>
          <dd className="m-0">
            {used} of {allowed} used
          </dd>
        </div>
        <div>
          <dt className="text-sm text-neutral-700">Last score</dt>
          <dd className="m-0">{quiz.lastScore === null || quiz.lastScore === undefined ? "Not taken yet" : `${quiz.lastScore} / ${quiz.points}`}</dd>
        </div>
      </dl>
      {quiz.description && (
        <div className="mb-4">
          <h3 className="mb-1 text-lg font-semibold">Instructions</h3>
          <RichTextView html={quiz.description} />
        </div>
      )}
      {quiz.requiresAccessCode && (
        <p className="mb-3 rounded bg-neutral-100 px-3 py-2 text-sm text-neutral-800">
          You will need an access code from your instructor to start this quiz.
        </p>
      )}
      {quiz.webcamRequired && (
        <p className="mb-3 rounded bg-neutral-100 px-3 py-2 text-sm text-neutral-800">This quiz requires a webcam.</p>
      )}
      {reason && <p className="mb-3 text-sm text-neutral-800">{reason}</p>}
      <div className="flex flex-wrap gap-2">
        {canStart && (
          <Link
            id="wd-quiz-start"
            href={quizPaths.take(courseId, quizId)}
            className="rounded bg-red-700 px-4 py-2 text-sm font-semibold text-white no-underline hover:bg-red-800"
          >
            {used > 0 ? "Take the quiz again" : "Start Quiz"}
          </Link>
        )}
        {used > 0 && (
          <Link
            id="wd-quiz-view-results"
            href={quizPaths.results(courseId, quizId)}
            className="rounded border border-neutral-400 bg-white px-4 py-2 text-sm text-neutral-900 no-underline"
          >
            View your last attempt
          </Link>
        )}
      </div>
    </div>
  );
}
