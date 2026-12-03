"use client";

import { FaCheck, FaTimes } from "react-icons/fa";
import RichTextView from "./RichTextView";
import type { AnswerResult, CorrectAnswers, Question } from "./types";

function answerText(question: Question, response: AnswerResult["response"]) {
  if (response === null || response === undefined || response === "") return "No answer";
  if (question.type === "MULTIPLE_CHOICE") {
    return question.choices.find((c) => c._id === response)?.text || "No answer";
  }
  if (question.type === "TRUE_FALSE") return response === true || response === "true" ? "True" : "False";
  return String(response);
}

function correctText(question: Question, correct: CorrectAnswers[string] | undefined) {
  if (correct === undefined || correct === null) return null;
  if (question.type === "MULTIPLE_CHOICE") {
    return question.choices.find((c) => c._id === correct)?.text ?? null;
  }
  if (question.type === "TRUE_FALSE") return correct ? "True" : "False";
  return Array.isArray(correct) ? correct.filter(Boolean).join(", ") : String(correct);
}

/**
 * Graded answers, one card per question: green with a check when correct, red with a cross when not.
 * Correct answers appear only when correctAnswers is passed (the quiz settings decide that).
 * Used by the student results screen and by the faculty preview.
 */
export default function AnswerReview({
  questions,
  answers,
  correctAnswers,
}: {
  questions: Question[];
  answers: AnswerResult[];
  correctAnswers: CorrectAnswers | null;
}) {
  return (
    <ol id="wd-answer-review" className="m-0 list-none space-y-3 p-0">
      {questions.map((question, index) => {
        const answer = answers.find((a) => a.question === question._id);
        const correct = Boolean(answer?.correct);
        const reveal = correctAnswers ? correctText(question, correctAnswers[question._id]) : null;
        return (
          <li
            key={question._id}
            className={`wd-answer rounded border border-l-4 bg-white p-3 ${
              correct ? "border-neutral-300 border-l-green-600" : "border-neutral-300 border-l-red-600"
            }`}
          >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h4 className="m-0 text-base font-semibold text-neutral-900">
                Question {index + 1}
                {question.title ? `: ${question.title}` : ""}
              </h4>
              <span className="flex items-center gap-2 text-sm">
                <span className="text-neutral-700">
                  {answer?.pointsAwarded ?? 0} / {question.points} pts
                </span>
                {correct ? (
                  <span className="wd-answer-correct inline-flex items-center gap-1 rounded bg-green-100 px-2 py-0.5 font-medium text-green-800">
                    <FaCheck aria-hidden="true" /> Correct
                  </span>
                ) : (
                  <span className="wd-answer-incorrect inline-flex items-center gap-1 rounded bg-red-100 px-2 py-0.5 font-medium text-red-800">
                    <FaTimes aria-hidden="true" /> {answer?.answered ? "Incorrect" : "Not answered"}
                  </span>
                )}
              </span>
            </div>
            <RichTextView html={question.question} className="mb-2 text-neutral-900" />
            <p className="m-0 text-sm">
              <span className="font-medium">Your answer:</span> {answerText(question, answer?.response ?? null)}
            </p>
            {reveal !== null && !correct && (
              <p className="m-0 mt-1 text-sm text-green-800">
                <span className="font-medium">
                  {question.type === "FILL_IN_BLANK" ? "Accepted answers:" : "Correct answer:"}
                </span>{" "}
                {reveal}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
