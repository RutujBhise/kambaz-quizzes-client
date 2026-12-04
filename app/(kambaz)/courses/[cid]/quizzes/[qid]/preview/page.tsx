"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FaPencilAlt } from "react-icons/fa";
import * as client from "../../client";
import type { AnswerResult, CorrectAnswers, Quiz, Responses } from "../../types";
import { quizPaths } from "../../paths";
import QuizTaker from "../../QuizTaker";
import AnswerReview from "../../AnswerReview";
import { useRole } from "../../../../../account/useRole";

type PreviewResult = { answers: AnswerResult[]; score: number; totalPoints: number; correctAnswers: CorrectAnswers };

export default function QuizPreview() {
  const { cid, qid } = useParams();
  const courseId = String(cid);
  const quizId = String(qid);
  const { isFaculty } = useRole();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [result, setResult] = useState<PreviewResult | null>(null);
  const [round, setRound] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    client
      .findQuizById(quizId)
      .then(setQuiz)
      .catch(() => setError("This quiz could not be found."));
  }, [quizId]);

  if (!isFaculty) {
    return (
      <p>
        Only faculty can preview quizzes.{" "}
        <Link href={quizPaths.details(courseId, quizId)} className="text-red-700 underline">
          Back to the quiz
        </Link>
      </p>
    );
  }
  if (error) return <p className="text-red-800">{error}</p>;
  if (!quiz) return <p role="status">Loading the preview…</p>;

  // Preview answers are graded by the server with the real rules but never stored.
  const grade = async (responses: Responses) => {
    setResult(await client.previewQuiz(quizId, responses));
  };

  const editLink = (
    <Link
      id="wd-preview-edit-quiz"
      href={quizPaths.questions(courseId, quizId)}
      className="inline-flex items-center gap-2 rounded border border-neutral-400 bg-neutral-100 px-4 py-2 text-sm text-neutral-900 no-underline hover:bg-neutral-200"
    >
      <FaPencilAlt aria-hidden="true" /> Edit Quiz
    </Link>
  );

  return (
    <div id="wd-quiz-preview" className="max-w-5xl">
      <h2 className="mb-2 text-2xl font-semibold">{quiz.title}</h2>
      <p className="mb-4 rounded bg-red-50 px-3 py-2 text-sm text-red-800">
        This is a preview of the quiz as students see it. Your answers are graded but not saved.
      </p>

      {result ? (
        <>
          <div className="mb-4 rounded border border-neutral-300 bg-neutral-50 p-4">
            <p className="m-0 text-sm text-neutral-700">Preview score</p>
            <p id="wd-preview-score" className="m-0 text-2xl font-semibold">
              {result.score} / {result.totalPoints}
            </p>
          </div>
          <AnswerReview questions={quiz.questions} answers={result.answers} correctAnswers={result.correctAnswers} />
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setResult(null);
                setRound(round + 1);
              }}
              className="rounded border-0 bg-red-700 px-4 py-2 text-sm font-semibold text-white"
            >
              Preview again
            </button>
            {editLink}
          </div>
        </>
      ) : (
        <>
          <QuizTaker key={round} quiz={quiz} preview onSubmit={grade} />
          <div className="mt-6 border-t border-neutral-300 pt-3">{editLink}</div>
        </>
      )}
    </div>
  );
}
