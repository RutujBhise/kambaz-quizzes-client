"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import * as client from "../../client";
import type { Attempt, CorrectAnswers, Quiz } from "../../types";
import { availabilityOf, formatDate } from "../../dates";
import { quizPaths } from "../../paths";
import AnswerReview from "../../AnswerReview";

type Latest = {
  attempt: Attempt | null;
  quiz: Quiz;
  attemptsUsed: number;
  attemptsAllowed: number;
  correctAnswers: CorrectAnswers | null;
};

export default function QuizResults() {
  const { cid, qid } = useParams();
  const courseId = String(cid);
  const quizId = String(qid);
  const [data, setData] = useState<Latest | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    client
      .findLatestAttempt(quizId)
      .then(setData)
      .catch(() => setError("Could not load your results. Sign in and try again."));
  }, [quizId]);

  if (error) return <p className="text-red-800">{error}</p>;
  if (!data) return <p role="status">Loading your results…</p>;

  const { attempt, quiz, attemptsUsed, attemptsAllowed, correctAnswers } = data;
  const attemptsLeft = Math.max(0, attemptsAllowed - attemptsUsed);
  const canRetake = attemptsLeft > 0 && availabilityOf(quiz) === "AVAILABLE";

  if (!attempt) {
    return (
      <div id="wd-quiz-results">
        <h2 className="text-xl font-semibold">{quiz.title}</h2>
        <p>You have not taken this quiz yet.</p>
        <Link href={quizPaths.details(courseId, quizId)} className="text-red-700 underline">
          Back to the quiz
        </Link>
      </div>
    );
  }

  const correctCount = attempt.answers.filter((a) => a.correct).length;
  const hiddenNote =
    correctAnswers !== null
      ? null
      : quiz.showCorrectAnswers === "AFTER_DUE_DATE"
        ? `Correct answers will be shown after the due date (${formatDate(quiz.dueDate)}).`
        : "Your instructor has chosen not to show the correct answers for this quiz.";

  return (
    <div id="wd-quiz-results" className="max-w-3xl">
      <h2 className="mb-1 text-xl font-semibold">{quiz.title}: Results</h2>
      <p className="m-0 mb-4 text-sm text-neutral-700">These are the answers from your last attempt. They can no longer be changed.</p>

      <dl className="mb-4 grid grid-cols-2 gap-3 rounded border border-neutral-300 bg-neutral-50 p-4 sm:grid-cols-4">
        <div>
          <dt className="text-sm text-neutral-700">Score</dt>
          <dd id="wd-quiz-score" className="m-0 text-xl font-semibold">
            {attempt.score} / {attempt.totalPoints}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-neutral-700">Correct</dt>
          <dd className="m-0 text-xl font-semibold">
            {correctCount} of {quiz.questions.length}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-neutral-700">Submitted</dt>
          <dd className="m-0 text-base">{formatDate(attempt.submittedAt)}</dd>
        </div>
        <div>
          <dt className="text-sm text-neutral-700">Attempt</dt>
          <dd className="m-0 text-base">
            {attempt.attempt} of {attemptsAllowed} ({attemptsLeft} left)
          </dd>
        </div>
      </dl>

      {hiddenNote && <p className="mb-3 rounded bg-neutral-100 px-3 py-2 text-sm text-neutral-800">{hiddenNote}</p>}

      <AnswerReview questions={quiz.questions} answers={attempt.answers} correctAnswers={correctAnswers} />

      <div className="mt-4 flex flex-wrap gap-2">
        {canRetake && (
          <Link
            id="wd-quiz-retake"
            href={quizPaths.take(courseId, quizId)}
            className="rounded bg-red-700 px-4 py-2 text-sm font-semibold text-white no-underline hover:bg-red-800"
          >
            Take the quiz again
          </Link>
        )}
        <Link
          href={quizPaths.list(courseId)}
          className="rounded border border-neutral-400 bg-white px-4 py-2 text-sm text-neutral-900 no-underline"
        >
          Back to quizzes
        </Link>
      </div>
    </div>
  );
}
