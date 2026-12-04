"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import * as client from "../../client";
import type { Quiz, Responses } from "../../types";
import { formatDate } from "../../dates";
import { quizPaths } from "../../paths";
import QuizTaker from "../../QuizTaker";
import { useRole } from "../../../../../account/useRole";

type HttpError = { response?: { data?: { message?: string } } };

export default function TakeQuiz() {
  const { cid, qid } = useParams();
  const courseId = String(cid);
  const quizId = String(qid);
  const router = useRouter();
  const { isFaculty } = useRole();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [error, setError] = useState("");
  const [code, setCode] = useState("");
  const [codeOk, setCodeOk] = useState(false);
  const [codeError, setCodeError] = useState("");
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    client
      .findQuizById(quizId)
      .then(setQuiz)
      .catch(() => setError("This quiz could not be found, or it is not published yet."));
  }, [quizId]);

  if (isFaculty) {
    return (
      <p>
        Faculty try quizzes with Preview, so no attempt is recorded.{" "}
        <Link href={quizPaths.preview(courseId, quizId)} className="text-red-700 underline">
          Open the preview
        </Link>
      </p>
    );
  }
  if (error) return <p className="text-red-800">{error}</p>;
  if (!quiz) return <p role="status">Loading the quiz…</p>;

  const back = (
    <Link href={quizPaths.details(courseId, quizId)} className="text-red-700 underline">
      Back to the quiz
    </Link>
  );
  if (quiz.availability === "CLOSED") return <p>This quiz is closed. {back}</p>;
  if (quiz.availability === "NOT_AVAILABLE") {
    return (
      <p>
        This quiz opens {formatDate(quiz.availableDate)}. {back}
      </p>
    );
  }
  if ((quiz.attemptsUsed ?? 0) >= (quiz.attemptsAllowed ?? 1)) {
    return (
      <p>
        You have used all of your attempts.{" "}
        <Link href={quizPaths.results(courseId, quizId)} className="text-red-700 underline">
          See your last attempt
        </Link>
      </p>
    );
  }

  if (quiz.requiresAccessCode && !codeOk) {
    const check = async () => {
      try {
        const { ok } = await client.checkAccessCode(quizId, code);
        if (ok) setCodeOk(true);
      } catch {
        setCodeError("That access code is not right. Ask your instructor for the code.");
      }
    };
    return (
      <div id="wd-quiz-access-code" className="max-w-sm">
        <h2 className="mb-2 text-xl font-semibold">{quiz.title}</h2>
        <label htmlFor="wd-access-code-input" className="mb-1 block text-sm font-medium">
          This quiz needs an access code
        </label>
        <input
          id="wd-access-code-input"
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            setCodeError("");
          }}
          onKeyDown={(e) => e.key === "Enter" && check()}
          className="mb-2 w-full rounded border border-neutral-500 px-2 py-1.5"
        />
        {codeError && (
          <p role="alert" className="mb-2 text-sm text-red-800">
            {codeError}
          </p>
        )}
        <button
          type="button"
          onClick={check}
          className="rounded border-0 bg-red-700 px-4 py-1.5 text-sm font-semibold text-white"
        >
          Continue
        </button>
      </div>
    );
  }

  const submit = async (responses: Responses, startedAt: string) => {
    try {
      await client.submitAttempt(quizId, { responses, accessCode: code, startedAt });
      router.push(quizPaths.results(courseId, quizId));
    } catch (e) {
      setSubmitError((e as HttpError).response?.data?.message ?? "Your answers could not be submitted.");
      throw e;
    }
  };

  return (
    <div id="wd-take-quiz" className="max-w-5xl">
      <h2 className="mb-2 text-2xl font-semibold">{quiz.title}</h2>
      {quiz.webcamRequired && (
        <p className="mb-3 rounded bg-neutral-100 px-3 py-2 text-sm">This quiz requires a webcam. Keep it on while you work.</p>
      )}
      {submitError && (
        <p role="alert" className="mb-3 rounded bg-red-100 px-3 py-2 text-sm text-red-800">
          {submitError}
        </p>
      )}
      <QuizTaker quiz={quiz} preview={false} onSubmit={submit} />
    </div>
  );
}
