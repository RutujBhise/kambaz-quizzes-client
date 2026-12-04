"use client";

import { useState } from "react";
import { FaPlus, FaTrash } from "react-icons/fa";
import type { Choice, Question, QuestionType } from "./types";
import { QUESTION_TYPE_LABELS } from "./types";
import RichTextEditor from "./RichTextEditor";

const field = "rounded border border-neutral-500 bg-white px-2 py-1.5 text-neutral-900";
const newChoice = (correct = false): Choice => ({ _id: crypto.randomUUID(), text: "", correct });

/** Problems that stop a question from being saved, or an empty list when it is ready. */
export function questionProblems(q: Question): string[] {
  const problems: string[] = [];
  if (!q.title.trim()) problems.push("Give the question a title.");
  if (!(q.points >= 0)) problems.push("Points must be 0 or more.");
  if (q.type === "MULTIPLE_CHOICE") {
    if (q.choices.length < 2) problems.push("Add at least two answers.");
    if (q.choices.some((c) => !c.text.trim())) problems.push("Fill in or remove every empty answer.");
    if (q.choices.filter((c) => c.correct).length !== 1) problems.push("Mark exactly one answer as correct.");
  }
  if (q.type === "FILL_IN_BLANK" && !(q.blanks ?? []).some((b) => b.trim())) {
    problems.push("Add at least one possible correct answer.");
  }
  return problems;
}

/** Converts a question to a new type, keeping its title, points, and question text. */
function changeType(q: Question, type: QuestionType): Question {
  if (type === q.type) return q;
  return {
    ...q,
    type,
    choices: type === "MULTIPLE_CHOICE" ? (q.choices.length ? q.choices : [newChoice(true), newChoice()]) : q.choices,
    answerIsTrue: q.answerIsTrue ?? true,
    blanks: type === "FILL_IN_BLANK" ? (q.blanks?.length ? q.blanks : [""]) : q.blanks,
  };
}

/** Editing form for one question. Changes stay local until Update Question is clicked. */
export default function QuestionEditor({
  question,
  number,
  onUpdate,
  onCancel,
}: {
  question: Question;
  number: number;
  onUpdate: (question: Question) => void;
  onCancel: () => void;
}) {
  const [q, setQ] = useState<Question>(question);
  const [problems, setProblems] = useState<string[]>([]);
  const prefix = `wd-question-${question._id}`;

  const update = () => {
    const found = questionProblems(q);
    setProblems(found);
    if (found.length === 0) {
      onUpdate({
        ...q,
        title: q.title.trim(),
        blanks: (q.blanks ?? []).map((b) => b.trim()).filter(Boolean),
      });
    }
  };

  const setChoice = (id: string, changes: Partial<Choice>) =>
    setQ({ ...q, choices: q.choices.map((c) => (c._id === id ? { ...c, ...changes } : c)) });
  const markCorrect = (id: string) => setQ({ ...q, choices: q.choices.map((c) => ({ ...c, correct: c._id === id })) });
  const removeChoice = (id: string) => {
    const remaining = q.choices.filter((c) => c._id !== id);
    if (remaining.length && !remaining.some((c) => c.correct)) remaining[0] = { ...remaining[0], correct: true };
    setQ({ ...q, choices: remaining });
  };
  const blanks = q.blanks ?? [];

  return (
    <div className="wd-question-editor rounded border border-neutral-400 bg-white p-4" aria-label={`Editing question ${number}`}>
      <div className="mb-3 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor={`${prefix}-title`} className="mb-1 block text-sm font-medium">
            Question title
          </label>
          <input
            id={`${prefix}-title`}
            value={q.title}
            onChange={(e) => setQ({ ...q, title: e.target.value })}
            className={field}
          />
        </div>
        <div>
          <label htmlFor={`${prefix}-type`} className="mb-1 block text-sm font-medium">
            Question type
          </label>
          <select
            id={`${prefix}-type`}
            value={q.type}
            onChange={(e) => setQ(changeType(q, e.target.value as QuestionType))}
            className={field}
          >
            {Object.entries(QUESTION_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className="ms-auto">
          <label htmlFor={`${prefix}-points`} className="mb-1 block text-sm font-medium">
            pts
          </label>
          <input
            id={`${prefix}-points`}
            type="number"
            min={0}
            value={q.points}
            onChange={(e) => setQ({ ...q, points: Number(e.target.value) })}
            className={`w-20 ${field}`}
          />
        </div>
      </div>

      <p className="m-0 mb-2 text-sm text-neutral-700">
        {q.type === "MULTIPLE_CHOICE" && "Enter the question and its possible answers, then select the one correct answer."}
        {q.type === "TRUE_FALSE" && "Enter the question, then select whether True or False is the correct answer."}
        {q.type === "FILL_IN_BLANK" &&
          "Enter the question, then list every possible correct answer. Students type their answer in a small box."}
      </p>
      <p className="m-0 mb-1 text-sm font-semibold">Question:</p>
      <div className="mb-4">
        <RichTextEditor
          id={`${prefix}-text`}
          label={`Question ${number} text`}
          value={q.question}
          onChange={(html) => setQ({ ...q, question: html })}
        />
      </div>

      <p className="m-0 mb-2 text-sm font-semibold">Answers:</p>
      {q.type === "MULTIPLE_CHOICE" && (
        <fieldset className="m-0 border-0 p-0">
          <legend className="sr-only">Possible answers. Select the correct one.</legend>
          <ul className="m-0 list-none space-y-2 p-0">
            {q.choices.map((choice, index) => (
              <li key={choice._id} className="flex items-start gap-2">
                <input
                  type="radio"
                  id={`${prefix}-correct-${choice._id}`}
                  name={`${prefix}-correct`}
                  checked={Boolean(choice.correct)}
                  onChange={() => markCorrect(choice._id)}
                  className="mt-2"
                />
                <label
                  htmlFor={`${prefix}-correct-${choice._id}`}
                  className={`mt-1 w-32 shrink-0 text-sm ${choice.correct ? "font-semibold text-green-800" : "text-neutral-800"}`}
                >
                  {choice.correct ? "Correct Answer" : "Possible Answer"}
                </label>
                <textarea
                  aria-label={`Answer ${index + 1}`}
                  rows={2}
                  value={choice.text}
                  onChange={(e) => setChoice(choice._id, { text: e.target.value })}
                  className={`min-w-0 flex-1 ${field}`}
                />
                <button
                  type="button"
                  aria-label={`Remove answer ${index + 1}`}
                  onClick={() => removeChoice(choice._id)}
                  className="mt-1 rounded border-0 bg-transparent p-2 text-red-700 hover:bg-red-50"
                >
                  <FaTrash aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setQ({ ...q, choices: [...q.choices, newChoice()] })}
            className="mt-2 inline-flex items-center gap-1 rounded border-0 bg-transparent px-2 py-1 text-sm text-red-700 hover:bg-red-50"
          >
            <FaPlus aria-hidden="true" /> Add Another Answer
          </button>
        </fieldset>
      )}

      {q.type === "TRUE_FALSE" && (
        <fieldset className="m-0 border-0 p-0">
          <legend className="sr-only">Correct answer</legend>
          {[true, false].map((value) => (
            <label key={String(value)} className="mb-1 flex items-center gap-2 text-sm">
              <input
                type="radio"
                name={`${prefix}-tf`}
                checked={q.answerIsTrue === value}
                onChange={() => setQ({ ...q, answerIsTrue: value })}
              />
              <span className={q.answerIsTrue === value ? "font-semibold text-green-800" : ""}>
                {value ? "True" : "False"}
              </span>
            </label>
          ))}
        </fieldset>
      )}

      {q.type === "FILL_IN_BLANK" && (
        <div>
          <ul className="m-0 list-none space-y-2 p-0">
            {blanks.map((blank, index) => (
              <li key={index} className="flex items-center gap-2">
                <label htmlFor={`${prefix}-blank-${index}`} className="w-32 shrink-0 text-sm">
                  Possible Answer
                </label>
                <input
                  id={`${prefix}-blank-${index}`}
                  value={blank}
                  onChange={(e) => setQ({ ...q, blanks: blanks.map((b, i) => (i === index ? e.target.value : b)) })}
                  className={`min-w-0 flex-1 ${field}`}
                />
                <button
                  type="button"
                  aria-label={`Remove possible answer ${index + 1}`}
                  onClick={() => setQ({ ...q, blanks: blanks.filter((_, i) => i !== index) })}
                  className="rounded border-0 bg-transparent p-2 text-red-700 hover:bg-red-50"
                >
                  <FaTrash aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setQ({ ...q, blanks: [...blanks, ""] })}
            className="mt-2 inline-flex items-center gap-1 rounded border-0 bg-transparent px-2 py-1 text-sm text-red-700 hover:bg-red-50"
          >
            <FaPlus aria-hidden="true" /> Add Another Answer
          </button>
          <label className="mt-2 flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(q.caseSensitive)}
              onChange={(e) => setQ({ ...q, caseSensitive: e.target.checked })}
            />
            Match capitalization exactly (off means answers are case insensitive)
          </label>
        </div>
      )}

      {problems.length > 0 && (
        <ul role="alert" className="mt-3 mb-0 list-disc rounded bg-red-50 py-2 pr-3 pl-8 text-sm text-red-800">
          {problems.map((problem) => (
            <li key={problem}>{problem}</li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded border border-neutral-400 bg-neutral-100 px-3 py-1.5 text-sm"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={update}
          className="wd-update-question rounded border-0 bg-red-700 px-3 py-1.5 text-sm font-semibold text-white"
        >
          Update Question
        </button>
      </div>
    </div>
  );
}
