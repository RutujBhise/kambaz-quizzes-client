"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import * as client from "../../../client";
import {
  emptyAssignment,
  useAssignmentsStore,
  type Assignment,
} from "../../../../store/assignmentsStore";
import { useRole } from "../../../../account/useRole";

const field = "w-full rounded border border-neutral-300 px-3 py-2";
const label = "mb-1 block font-medium";

export default function AssignmentEditor() {
  const { cid, aid } = useParams();
  const courseId = String(cid);
  const assignmentId = String(aid);
  const isNew = assignmentId === "new";
  const router = useRouter();
  const { isFaculty } = useRole();
  const addAssignment = useAssignmentsStore((state) => state.addAssignment);
  const updateAssignment = useAssignmentsStore((state) => state.updateAssignment);
  const cached = useAssignmentsStore((state) =>
    state.assignments.find((a) => a._id === assignmentId),
  );
  const [draft, setDraft] = useState<Assignment>(() => cached ?? emptyAssignment(courseId));
  const listUrl = `/courses/${courseId}/assignments`;

  // A refresh empties the cache, so read this assignment from the server.
  useEffect(() => {
    if (isNew || cached) return;
    client
      .findAssignmentsForCourse(courseId)
      .then((assignments: Assignment[]) => {
        const found = assignments.find((a) => a._id === assignmentId);
        if (found) setDraft(found);
      })
      .catch(() => undefined);
  }, [isNew, cached, courseId, assignmentId]);

  const save = async () => {
    if (isNew) {
      const created = await client.createAssignmentForCourse(courseId, {
        ...draft,
        _id: undefined,
        course: courseId,
      });
      addAssignment(created);
    } else {
      const updates = { ...draft, course: courseId };
      const saved = await client.updateAssignment(updates);
      updateAssignment(saved && saved._id ? saved : updates);
    }
    router.push(listUrl);
  };

  return (
    <div id="wd-assignments-editor" className="max-w-3xl">
      <fieldset disabled={!isFaculty} className="m-0 min-w-0 border-0 p-0">
      <div className="mb-4">
        <label htmlFor="wd-name" className={label}>
          Assignment Name
        </label>
        <input
          id="wd-name"
          value={draft.title}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          className={field}
        />
        <p id="wd-assignment-id" className="mt-1 text-sm text-neutral-600">
          Assignment id: {isNew ? "(new)" : assignmentId}
        </p>
      </div>

      <div className="mb-4">
        <label htmlFor="wd-description" className={label}>
          Description
        </label>
        <textarea
          id="wd-description"
          rows={8}
          value={draft.description}
          onChange={(e) => setDraft({ ...draft, description: e.target.value })}
          className={field}
        />
      </div>

      <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="wd-points" className={label}>
            Points
          </label>
          <input
            id="wd-points"
            type="number"
            value={draft.points}
            onChange={(e) => setDraft({ ...draft, points: parseInt(e.target.value) || 0 })}
            className={field}
          />
        </div>
        <div>
          <label htmlFor="wd-group" className={label}>
            Assignment Group
          </label>
          <select id="wd-group" defaultValue="ASSIGNMENTS" className={field}>
            <option value="ASSIGNMENTS">ASSIGNMENTS</option>
            <option value="QUIZZES">QUIZZES</option>
            <option value="EXAMS">EXAMS</option>
            <option value="PROJECT">PROJECT</option>
          </select>
        </div>
        <div>
          <label htmlFor="wd-display-grade-as" className={label}>
            Display Grade as
          </label>
          <select id="wd-display-grade-as" defaultValue="PERCENTAGE" className={field}>
            <option value="PERCENTAGE">Percentage</option>
            <option value="POINTS">Points</option>
          </select>
        </div>
        <div>
          <label htmlFor="wd-submission-type" className={label}>
            Submission Type
          </label>
          <select id="wd-submission-type" defaultValue="ONLINE" className={field}>
            <option value="ONLINE">Online</option>
            <option value="ON_PAPER">On Paper</option>
          </select>
        </div>
      </div>

      <fieldset className="mb-4 rounded border border-neutral-300 p-3">
        <legend className="px-1 font-medium">Online Entry Options</legend>
        <div className="flex items-center gap-2">
          <input type="checkbox" id="wd-text-entry" />
          <label htmlFor="wd-text-entry">Text Entry</label>
        </div>
        <div className="flex items-center gap-2">
          <input type="checkbox" id="wd-website-url" />
          <label htmlFor="wd-website-url">Website URL</label>
        </div>
        <div className="flex items-center gap-2">
          <input type="checkbox" id="wd-media-recordings" />
          <label htmlFor="wd-media-recordings">Media Recordings</label>
        </div>
        <div className="flex items-center gap-2">
          <input type="checkbox" id="wd-student-annotation" />
          <label htmlFor="wd-student-annotation">Student Annotation</label>
        </div>
        <div className="flex items-center gap-2">
          <input type="checkbox" id="wd-file-upload" />
          <label htmlFor="wd-file-upload">File Uploads</label>
        </div>
      </fieldset>

      <fieldset className="mb-4 rounded border border-neutral-300 p-3">
        <legend className="px-1 font-medium">Assign</legend>
        <div className="mb-3">
          <label htmlFor="wd-assign-to" className={label}>
            Assign to
          </label>
          <input id="wd-assign-to" defaultValue="Everyone" className={field} />
        </div>
        <div className="mb-3">
          <label htmlFor="wd-due-date" className={label}>
            Due
          </label>
          <input
            type="date"
            id="wd-due-date"
            value={draft.due}
            onChange={(e) => setDraft({ ...draft, due: e.target.value })}
            className={field}
          />
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="wd-available-from" className={label}>
              Available from
            </label>
            <input
              type="date"
              id="wd-available-from"
              value={draft.available}
              onChange={(e) => setDraft({ ...draft, available: e.target.value })}
              className={field}
            />
          </div>
          <div>
            <label htmlFor="wd-available-until" className={label}>
              Until
            </label>
            <input
              type="date"
              id="wd-available-until"
              value={draft.until ?? draft.due}
              onChange={(e) => setDraft({ ...draft, until: e.target.value })}
              className={field}
            />
          </div>
        </div>
      </fieldset>

      <div className="mb-4">
        <label htmlFor="wd-ai-editor-notes" className={label}>
          Sample notes
        </label>
        <textarea id="wd-ai-editor-notes" rows={3} className={field} />
      </div>

      </fieldset>
      <hr className="mb-4" />
      <div className="flex justify-end gap-2">
        <Link
          id="wd-cancel"
          href={listUrl}
          className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-neutral-900 no-underline"
        >
          {isFaculty ? "Cancel" : "Back to assignments"}
        </Link>
        {isFaculty && (
          <button
            type="button"
            id="wd-save"
            onClick={save}
            className="rounded bg-red-600 px-4 py-2 text-white"
          >
            Save
          </button>
        )}
      </div>
    </div>
  );
}
