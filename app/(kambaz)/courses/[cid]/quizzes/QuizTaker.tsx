"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Question, Quiz, Responses } from "./types";
import RichTextView from "./RichTextView";

const shuffle = <T,>(items: T[]) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.max(0, seconds % 60)).padStart(2, "0")}`;

const isAnswered = (value: Responses[string] | undefined) => value !== undefined && value !== "";

/**
 * Takes a quiz the way a student sees it. Used by the student Take Quiz screen and by the faculty
 * preview. Honors one question at a time, locking questions after answering, shuffled answers,
 * and the time limit (the quiz submits itself when time runs out).
 */
export default function QuizTaker({
  quiz,
  preview,
  onSubmit,
}: {
  quiz: Quiz;
  preview: boolean;
  onSubmit: (responses: Responses, startedAt: string) => Promise<void>;
}) {
  // The server already shuffles answers for students; the faculty preview shuffles here.
  const questions = useMemo<Question[]>(
    () =>
      preview && quiz.shuffleAnswers
        ? quiz.questions.map((q) => ({ ...q, choices: shuffle(q.choices) }))
        : quiz.questions,
    [quiz, preview],
  );
  const [responses, setResponses] = useState<Responses>({});
  const [index, setIndex] = useState(0);
  const [locked, setLocked] = useState<string[]>([]);
  const [startedAt] = useState(() => new Date().toISOString());
  const [secondsLeft, setSecondsLeft] = useState(quiz.timeLimit > 0 ? quiz.timeLimit * 60 : 0);
  const [submitting, setSubmitting] = useState(false);
  const latest = useRef(responses);
  const submitted = useRef(false);

  // Keep the newest answers where the timer can read them when it submits the quiz itself.
  useEffect(() => {
    latest.current = responses;
  }, [responses]);

  const oneAtATime = quiz.oneQuestionAtATime;
  const lockAfterAnswering = oneAtATime && quiz.lockQuestionsAfterAnswering;

  const submit = useCallback(
    async (auto = false) => {
      if (submitted.current) return;
      const unanswered = questions.filter((q) => !isAnswered(latest.current[q._id])).length;
      if (!auto && unanswered > 0 && !window.confirm(`You have ${unanswered} unanswered question(s). Submit anyway?`)) {
        return;
      }
      submitted.current = true;
      setSubmitting(true);
      try {
        await onSubmit(latest.current, startedAt);
      } catch {
        submitted.current = false;
        setSubmitting(false);
      }
    },
    [questions, onSubmit, startedAt],
  );

  // Countdown; when it reaches zero the quiz submits itself.
  useEffect(() => {
    if (quiz.timeLimit <= 0) return;
    const timer = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [quiz.timeLimit]);
  useEffect(() => {
    if (quiz.timeLimit > 0 && secondsLeft === 0) submit(true);
  }, [secondsLeft, quiz.timeLimit, submit]);

  const answer = (questionId: string, value: string | boolean) => setResponses({ ...responses, [questionId]: value });

  const goTo = (next: number) => {
    if (lockAfterAnswering) {
      const current = questions[index];
      if (current && isAnswered(responses[current._id]) && !locked.includes(current._id)) {
        setLocked([...locked, current._id]);
      }
    }
    setIndex(next);
  };

  const renderQuestion = (q: Question, number: number) => {
    const isLocked = locked.includes(q._id);
    const name = `wd-take-${q._id}`;
    return (
      <fieldset key={q._id} className="wd-take-question m-0 rounded border border-neutral-300 bg-white p-0" disabled={isLocked || submitting}>
        <legend className="sr-only">
          Question {number}, {q.points} points
        </legend>
        <div className="flex items-center justify-between border-b border-neutral-200 bg-neutral-50 px-3 py-2">
          <span className="font-semibold">Question {number}</span>
          <span className="text-sm text-neutral-700">
            {q.points} pts{isLocked ? " | Locked" : ""}
          </span>
        </div>
        <div className="px-3 py-3">
          <RichTextView html={q.question} className="mb-3 text-neutral-900" />
          {q.type === "MULTIPLE_CHOICE" &&
            q.choices.map((choice) => (
              <label key={choice._id} className="mb-2 flex items-start gap-2 border-t border-neutral-100 pt-2 text-sm">
                <input
                  type="radio"
                  name={name}
                  checked={responses[q._id] === choice._id}
                  onChange={() => answer(q._id, choice._id)}
                  className="mt-0.5"
                />
                <span className="whitespace-pre-line">{choice.text}</span>
              </label>
            ))}
          {q.type === "TRUE_FALSE" &&
            [true, false].map((value) => (
              <label key={String(value)} className="mb-2 flex items-center gap-2 border-t border-neutral-100 pt-2 text-sm">
                <input type="radio" name={name} checked={responses[q._id] === value} onChange={() => answer(q._id, value)} />
                {value ? "True" : "False"}
              </label>
            ))}
          {q.type === "FILL_IN_BLANK" && (
            <label className="block text-sm">
              <span className="sr-only">Your answer</span>
              <input
                value={String(responses[q._id] ?? "")}
                onChange={(e) => answer(q._id, e.target.value)}
                placeholder="Type your answer"
                className="w-full max-w-sm rounded border border-neutral-500 px-2 py-1.5"
              />
            </label>
          )}
        </div>
      </fieldset>
    );
  };

  if (questions.length === 0) {
    return <p className="text-neutral-800">This quiz has no questions yet.</p>;
  }

  const current = questions[index];
  const answeredCount = questions.filter((q) => isAnswered(responses[q._id])).length;

  return (
    <div id="wd-quiz-taker" className="flex flex-col gap-4 lg:flex-row">
      <div className="min-w-0 flex-1">
        <p className="m-0 mb-1 text-sm text-neutral-700">Started: {new Date(startedAt).toLocaleString()}</p>
        <h3 className="mb-2 text-lg font-semibold">Quiz Instructions</h3>
        {quiz.description ? (
          <RichTextView html={quiz.description} className="mb-4" />
        ) : (
          <p className="mb-4 text-sm text-neutral-700">No instructions.</p>
        )}

        {oneAtATime ? (
          <>
            {renderQuestion(current, index + 1)}
            <div className="mt-3 flex justify-between">
              <button
                type="button"
                onClick={() => goTo(index - 1)}
                disabled={index === 0 || lockAfterAnswering || submitting}
                className="rounded border border-neutral-400 bg-white px-3 py-1.5 text-sm disabled:opacity-40"
              >
                Previous
              </button>
              {index < questions.length - 1 && (
                <button
                  type="button"
                  onClick={() => goTo(index + 1)}
                  disabled={submitting}
                  className="rounded border border-neutral-400 bg-white px-3 py-1.5 text-sm"
                >
                  Next
                </button>
              )}
            </div>
            {lockAfterAnswering && (
              <p className="mt-2 text-sm text-neutral-700">
                Answers lock when you move to the next question, so you cannot go back.
              </p>
            )}
          </>
        ) : (
          <div className="space-y-3">{questions.map((q, i) => renderQuestion(q, i + 1))}</div>
        )}

        <div className="mt-4 flex items-center justify-end gap-3 rounded border border-neutral-300 p-3">
          <span className="text-sm text-neutral-700">
            {answeredCount} of {questions.length} answered
          </span>
          <button
            type="button"
            id="wd-quiz-submit"
            onClick={() => submit(false)}
            disabled={submitting}
            className="rounded border-0 bg-red-700 px-4 py-1.5 text-sm font-semibold text-white disabled:bg-neutral-400"
          >
            {submitting ? "Submitting…" : "Submit Quiz"}
          </button>
        </div>
      </div>

      <aside className="w-full shrink-0 lg:w-56" aria-label="Quiz progress">
        {quiz.timeLimit > 0 && (
          <div className="mb-3 rounded border border-neutral-300 p-3">
            <p className="m-0 text-sm text-neutral-700">Time remaining</p>
            <p role="timer" className={`m-0 text-2xl font-semibold ${secondsLeft <= 60 ? "text-red-700" : ""}`}>
              {clock(secondsLeft)}
            </p>
            <p aria-live="polite" className="sr-only">
              {secondsLeft === 60 ? "One minute left" : secondsLeft === 300 ? "Five minutes left" : ""}
            </p>
          </div>
        )}
        <p className="mb-1 text-sm font-semibold">Questions</p>
        <ol className="m-0 list-none space-y-1 p-0">
          {questions.map((q, i) => {
            const isLocked = locked.includes(q._id);
            return (
              <li key={q._id}>
                <button
                  type="button"
                  onClick={() => oneAtATime && goTo(i)}
                  disabled={!oneAtATime || isLocked || (lockAfterAnswering && i < index) || submitting}
                  aria-current={oneAtATime && i === index ? "step" : undefined}
                  className={`w-full rounded border-0 px-2 py-1 text-left text-sm ${
                    oneAtATime && i === index ? "bg-neutral-200 font-semibold" : "bg-transparent"
                  } disabled:cursor-default`}
                >
                  {isAnswered(responses[q._id]) ? "Answered" : "Not answered"}: Question {i + 1}
                </button>
              </li>
            );
          })}
        </ol>
      </aside>
    </div>
  );
}
