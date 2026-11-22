"use client";

import { useState } from "react";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const button =
  "inline-block rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white no-underline";
const field = "rounded border border-neutral-300 px-2 py-1";
const row = "mb-2 flex flex-wrap items-center gap-2";

export default function WorkingWithRemoteObjects() {
  const [assignment, setAssignment] = useState({
    id: 1,
    title: "NodeJS Assignment",
    description: "Create a NodeJS server with ExpressJS",
    due: "2021-10-10",
    completed: false,
    score: 0,
  });
  const [courseModule, setCourseModule] = useState({
    id: "M5610",
    name: "Kambaz REST API",
    description: "Move the Kambaz data onto an Express server",
    course: "CS5610",
  });
  const ASSIGNMENT_API_URL = `${HTTP_SERVER}/lab5/assignment`;
  const MODULE_API_URL = `${HTTP_SERVER}/lab5/module`;

  return (
    <div id="wd-working-with-objects">
      <h3>Working With Objects</h3>

      <h4>Retrieving Objects</h4>
      <a id="wd-retrieve-assignments" className={button} href={ASSIGNMENT_API_URL}>
        Get Assignment
      </a>

      <h4>Retrieving Properties</h4>
      <a id="wd-retrieve-assignment-title" className={button} href={`${ASSIGNMENT_API_URL}/title`}>
        Get Title
      </a>

      <h4>Modifying Properties</h4>
      <div className={row}>
        <a
          id="wd-update-assignment-title"
          className={button}
          href={`${ASSIGNMENT_API_URL}/title/${assignment.title}`}
        >
          Update Title
        </a>
        <input
          id="wd-assignment-title"
          className={field}
          value={assignment.title}
          onChange={(e) => setAssignment({ ...assignment, title: e.target.value })}
        />
      </div>
      <div className={row}>
        <a
          id="wd-update-assignment-score"
          className={button}
          href={`${ASSIGNMENT_API_URL}/score/${assignment.score}`}
        >
          Update Score
        </a>
        <input
          id="wd-assignment-score"
          type="number"
          className={`w-24 ${field}`}
          value={assignment.score}
          onChange={(e) =>
            setAssignment({ ...assignment, score: parseInt(e.target.value) || 0 })
          }
        />
      </div>
      <div className={row}>
        <a
          id="wd-update-assignment-completed"
          className={button}
          href={`${ASSIGNMENT_API_URL}/completed/${assignment.completed}`}
        >
          Update Completed
        </a>
        <label className="flex items-center gap-1">
          <input
            id="wd-assignment-completed"
            type="checkbox"
            checked={assignment.completed}
            onChange={(e) => setAssignment({ ...assignment, completed: e.target.checked })}
          />
          Completed
        </label>
      </div>

      <h4>Module (On Your Own)</h4>
      <div className={row}>
        <a id="wd-retrieve-module" className={button} href={MODULE_API_URL}>
          Get Module
        </a>
        <a id="wd-retrieve-module-name" className={button} href={`${MODULE_API_URL}/name`}>
          Get Module Name
        </a>
      </div>
      <div className={row}>
        <a
          id="wd-update-module-name"
          className={button}
          href={`${MODULE_API_URL}/name/${courseModule.name}`}
        >
          Update Module Name
        </a>
        <input
          id="wd-module-name"
          className={field}
          value={courseModule.name}
          onChange={(e) => setCourseModule({ ...courseModule, name: e.target.value })}
        />
      </div>
      <div className={row}>
        <a
          id="wd-update-module-description"
          className={button}
          href={`${MODULE_API_URL}/description/${courseModule.description}`}
        >
          Update Module Description
        </a>
        <input
          id="wd-module-description"
          className={`w-80 ${field}`}
          value={courseModule.description}
          onChange={(e) => setCourseModule({ ...courseModule, description: e.target.value })}
        />
      </div>
      <hr />
    </div>
  );
}
