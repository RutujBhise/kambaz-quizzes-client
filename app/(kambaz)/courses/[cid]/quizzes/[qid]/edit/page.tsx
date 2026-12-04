"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import * as client from "../../client";
import type { AssignmentGroup, Quiz, QuizType, ShowCorrectAnswers } from "../../types";
import { ASSIGNMENT_GROUP_LABELS, QUIZ_TYPE_LABELS, SHOW_CORRECT_LABELS } from "../../types";
import { fromInputValue, toInputValue } from "../../dates";
import { quizPaths } from "../../paths";
import QuizEditorTabs from "../../QuizEditorTabs";
import RichTextEditor from "../../RichTextEditor";
import { useQuizzesStore } from "../../../../../store/quizzesStore";
import { useRole } from "../../../../../account/useRole";

type Draft = {
  title: string;
  description: string;
  quizType: QuizType;
  assignmentGroup: AssignmentGroup;
  shuffleAnswers: boolean;
  hasTimeLimit: boolean;
  timeLimit: number;
  multipleAttempts: boolean;
  howManyAttempts: number;
  showCorrectAnswers: ShowCorrectAnswers;
  accessCode: string;
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestionsAfterAnswering: boolean;
  dueDate: string;
  availableDate: string;
  untilDate: string;
};

const toDraft = (quiz: Quiz): Draft => ({
  title: quiz.title,
  description: quiz.description ?? "",
  quizType: quiz.quizType,
  assignmentGroup: quiz.assignmentGroup,
  shuffleAnswers: quiz.shuffleAnswers,
  hasTimeLimit: quiz.timeLimit > 0,
  timeLimit: quiz.timeLimit > 0 ? quiz.timeLimit : 20,
  multipleAttempts: quiz.multipleAttempts,
  howManyAttempts: quiz.howManyAttempts || 1,
  showCorrectAnswers: quiz.showCorrectAnswers,
  accessCode: quiz.accessCode ?? "",
  oneQuestionAtATime: quiz.oneQuestionAtATime,
  webcamRequired: quiz.webcamRequired,
  lockQuestionsAfterAnswering: quiz.lockQuestionsAfterAnswering,
  dueDate: toInputValue(quiz.dueDate),
  availableDate: toInputValue(quiz.availableDate),
  untilDate: toInputValue(quiz.untilDate),
});

const field = "rounded border border-neutral-500 bg-white px-2 py-1.5 text-neutral-900";
const labelCol = "text-right text-sm font-medium text-neutral-900 sm:pt-2";

export default function QuizDetailsEditor() {
  const { cid, qid } = useParams();
  const courseId = String(cid);
  const quizId = String(qid);
  const router = useRouter();
  const { isFaculty } = useRole();
  const upsertQuiz = useQuizzesStore((state) => state.upsertQuiz);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    client
      .findQuizById(quizId)
      .then((loaded) => {
        setQuiz(loaded);
        setDraft(toDraft(loaded));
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
  if (!quiz || !draft) return <p role="status">Loading the quiz…</p>;

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft({ ...draft, [key]: value });

  const save = async (publish: boolean) => {
    if (!draft.title.trim()) {
      window.alert("Give the quiz a title first.");
      return;
    }
    if (draft.availableDate && draft.untilDate && draft.untilDate < draft.availableDate) {
      window.alert("The Until date must be after the Available from date.");
      return;
    }
    setSaving(true);
    try {
      // Questions are saved on the Questions tab, so this only sends the quiz details.
      let saved = await client.updateQuiz({
        _id: quizId,
        title: draft.title.trim(),
        description: draft.description,
        quizType: draft.quizType,
        assignmentGroup: draft.assignmentGroup,
        shuffleAnswers: draft.shuffleAnswers,
        timeLimit: draft.hasTimeLimit ? Math.max(1, Number(draft.timeLimit) || 20) : 0,
        multipleAttempts: draft.multipleAttempts,
        howManyAttempts: draft.multipleAttempts ? Math.max(1, Number(draft.howManyAttempts) || 1) : 1,
        showCorrectAnswers: draft.showCorrectAnswers,
        accessCode: draft.accessCode.trim(),
        oneQuestionAtATime: draft.oneQuestionAtATime,
        webcamRequired: draft.webcamRequired,
        lockQuestionsAfterAnswering: draft.lockQuestionsAfterAnswering,
        dueDate: fromInputValue(draft.dueDate),
        availableDate: fromInputValue(draft.availableDate),
        untilDate: fromInputValue(draft.untilDate),
      });
      if (publish) saved = await client.setPublished(quizId, true);
      upsertQuiz(saved);
      router.push(publish ? quizPaths.list(courseId) : quizPaths.details(courseId, quizId));
    } catch {
      setSaving(false);
      window.alert("The quiz could not be saved. Check that you are still signed in as faculty.");
    }
  };

  const checkbox = (key: keyof Draft, label: string, id: string) => (
    <label htmlFor={id} className="flex items-center gap-2 text-sm text-neutral-900">
      <input
        id={id}
        type="checkbox"
        checked={Boolean(draft[key])}
        onChange={(e) => set(key, e.target.checked as never)}
      />
      {label}
    </label>
  );

  return (
    <div id="wd-quiz-editor" className="max-w-3xl">
      <QuizEditorTabs
        courseId={courseId}
        quizId={quizId}
        active="details"
        points={quiz.points}
        published={quiz.published}
      />

      <label htmlFor="wd-quiz-title" className="mb-1 block text-sm font-medium">
        Title
      </label>
      <input
        id="wd-quiz-title"
        value={draft.title}
        onChange={(e) => set("title", e.target.value)}
        className={`mb-4 w-full max-w-xl ${field}`}
      />

      <p className="mb-1 text-sm font-medium">Quiz Instructions</p>
      <div className="mb-6">
        <RichTextEditor
          id="wd-quiz-description"
          label="Quiz instructions"
          value={draft.description}
          onChange={(html) => set("description", html)}
        />
      </div>

      <div className="grid grid-cols-1 items-start gap-x-4 gap-y-3 sm:grid-cols-[12rem_1fr]">
        <label htmlFor="wd-quiz-type" className={labelCol}>
          Quiz Type
        </label>
        <select
          id="wd-quiz-type"
          value={draft.quizType}
          onChange={(e) => set("quizType", e.target.value as QuizType)}
          className={`max-w-xs ${field}`}
        >
          {Object.entries(QUIZ_TYPE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        <span className={labelCol}>Points</span>
        <p className="m-0 text-sm text-neutral-800 sm:pt-2">
          <span id="wd-quiz-points-total" className="font-semibold">
            {quiz.points}
          </span>{" "}
          (the sum of the question points, set on the Questions tab)
        </p>

        <label htmlFor="wd-quiz-group" className={labelCol}>
          Assignment Group
        </label>
        <select
          id="wd-quiz-group"
          value={draft.assignmentGroup}
          onChange={(e) => set("assignmentGroup", e.target.value as AssignmentGroup)}
          className={`max-w-xs ${field}`}
        >
          {Object.entries(ASSIGNMENT_GROUP_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        <span className={labelCol}>Options</span>
        <fieldset className="m-0 space-y-2 border-0 p-0">
          <legend className="sr-only">Options</legend>
          {checkbox("shuffleAnswers", "Shuffle Answers", "wd-quiz-shuffle")}
          <div className="flex flex-wrap items-center gap-2">
            {checkbox("hasTimeLimit", "Time Limit", "wd-quiz-has-time-limit")}
            <input
              id="wd-quiz-time-limit"
              type="number"
              min={1}
              aria-label="Time limit in minutes"
              disabled={!draft.hasTimeLimit}
              value={draft.timeLimit}
              onChange={(e) => set("timeLimit", Number(e.target.value))}
              className={`w-20 ${field} disabled:bg-neutral-100`}
            />
            <span className="text-sm">Minutes</span>
          </div>
          <div className="rounded border border-neutral-300 p-2">
            {checkbox("multipleAttempts", "Allow Multiple Attempts", "wd-quiz-multiple-attempts")}
            {draft.multipleAttempts && (
              <div className="mt-2 flex items-center gap-2">
                <label htmlFor="wd-quiz-attempts" className="text-sm">
                  How Many Attempts
                </label>
                <input
                  id="wd-quiz-attempts"
                  type="number"
                  min={1}
                  value={draft.howManyAttempts}
                  onChange={(e) => set("howManyAttempts", Number(e.target.value))}
                  className={`w-20 ${field}`}
                />
              </div>
            )}
          </div>
          {checkbox("oneQuestionAtATime", "One Question at a Time", "wd-quiz-one-at-a-time")}
          {checkbox("lockQuestionsAfterAnswering", "Lock Questions After Answering", "wd-quiz-lock")}
          {checkbox("webcamRequired", "Webcam Required", "wd-quiz-webcam")}
        </fieldset>

        <label htmlFor="wd-quiz-show-correct" className={labelCol}>
          Show Correct Answers
        </label>
        <select
          id="wd-quiz-show-correct"
          value={draft.showCorrectAnswers}
          onChange={(e) => set("showCorrectAnswers", e.target.value as ShowCorrectAnswers)}
          className={`max-w-xs ${field}`}
        >
          {Object.entries(SHOW_CORRECT_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        <label htmlFor="wd-quiz-access-code" className={labelCol}>
          Access Code
        </label>
        <input
          id="wd-quiz-access-code"
          value={draft.accessCode}
          placeholder="Leave blank for none"
          onChange={(e) => set("accessCode", e.target.value)}
          className={`max-w-xs ${field}`}
        />

        <span className={labelCol}>Assign</span>
        <div className="rounded border border-neutral-300 p-3">
          <p className="m-0 mb-2 text-sm font-semibold">Assign to</p>
          <p className="m-0 mb-3 inline-block rounded bg-neutral-100 px-2 py-1 text-sm">Everyone</p>
          <label htmlFor="wd-quiz-due" className="mb-1 block text-sm font-semibold">
            Due
          </label>
          <input
            id="wd-quiz-due"
            type="datetime-local"
            value={draft.dueDate}
            onChange={(e) => set("dueDate", e.target.value)}
            className={`mb-3 w-full ${field}`}
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="wd-quiz-available" className="mb-1 block text-sm font-semibold">
                Available from
              </label>
              <input
                id="wd-quiz-available"
                type="datetime-local"
                value={draft.availableDate}
                onChange={(e) => set("availableDate", e.target.value)}
                className={`w-full ${field}`}
              />
            </div>
            <div>
              <label htmlFor="wd-quiz-until" className="mb-1 block text-sm font-semibold">
                Until
              </label>
              <input
                id="wd-quiz-until"
                type="datetime-local"
                value={draft.untilDate}
                onChange={(e) => set("untilDate", e.target.value)}
                className={`w-full ${field}`}
              />
            </div>
          </div>
        </div>
      </div>

      <hr className="my-4" />
      <div className="flex flex-wrap justify-end gap-2">
        <Link
          id="wd-quiz-cancel"
          href={quizPaths.list(courseId)}
          className="rounded border border-neutral-400 bg-neutral-100 px-4 py-1.5 text-sm text-neutral-900 no-underline"
        >
          Cancel
        </Link>
        <button
          id="wd-quiz-save"
          type="button"
          disabled={saving}
          onClick={() => save(false)}
          className="rounded border-0 bg-red-700 px-4 py-1.5 text-sm font-semibold text-white disabled:bg-neutral-400"
        >
          Save
        </button>
        <button
          id="wd-quiz-save-publish"
          type="button"
          disabled={saving}
          onClick={() => save(true)}
          className="rounded border-0 bg-green-700 px-4 py-1.5 text-sm font-semibold text-white disabled:bg-neutral-400"
        >
          Save and Publish
        </button>
      </div>
    </div>
  );
}
