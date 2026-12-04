"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import PeopleTable from "../Table";
import * as client from "../../../client";
import { emptyUser, type User } from "../../../../account/AccountContext";
import { useRole } from "../../../../account/useRole";

const field = "rounded border border-neutral-300 px-2 py-1 text-sm";

export default function CoursePeople() {
  const { cid } = useParams();
  const courseId = String(cid);
  const [users, setUsers] = useState<User[]>([]);
  const [person, setPerson] = useState<User>(emptyUser);
  const { isFaculty } = useRole();

  const fetchUsers = useCallback(async () => {
    try {
      setUsers(await client.findUsersForCourse(courseId));
    } catch {
      setUsers([]);
    }
  }, [courseId]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const addPerson = async () => {
    if (!person.firstName.trim() || !person.lastName.trim()) return;
    const created = await client.createUser({
      ...person,
      _id: undefined,
      username: `${person.firstName}.${person.lastName}.${Date.now()}`.toLowerCase(),
      password: "password123",
      loginId: person.loginId || "NEW",
      section: person.section || "S101",
    });
    await client.enrollIntoCourse(created._id, courseId);
    setPerson(emptyUser);
    await fetchUsers();
  };

  const removePerson = async (userId: string) => {
    await client.unenrollFromCourse(userId, courseId);
    await fetchUsers();
  };

  return (
    <div id="wd-course-people">
      {isFaculty && (
        <div id="wd-add-person" className="mb-3 flex flex-wrap items-center gap-2">
          <input
            id="wd-person-first-name"
            className={field}
            placeholder="First name"
            aria-label="First name"
            value={person.firstName}
            onChange={(e) => setPerson({ ...person, firstName: e.target.value })}
          />
          <input
            id="wd-person-last-name"
            className={field}
            placeholder="Last name"
            aria-label="Last name"
            value={person.lastName}
            onChange={(e) => setPerson({ ...person, lastName: e.target.value })}
          />
          <select
            id="wd-new-person-role"
            className={field}
            aria-label="Role"
            value={person.role}
            onChange={(e) => setPerson({ ...person, role: e.target.value })}
          >
            <option value="STUDENT">STUDENT</option>
            <option value="TA">TA</option>
            <option value="FACULTY">FACULTY</option>
          </select>
          <button
            type="button"
            id="wd-add-person-click"
            className="rounded bg-green-600 px-3 py-1.5 text-sm font-medium text-white"
            onClick={addPerson}
          >
            Add Person
          </button>
        </div>
      )}
      <PeopleTable
        users={users}
        fetchUsers={fetchUsers}
        onRemove={isFaculty ? removePerson : undefined}
        canOpenDetails={isFaculty}
      />
    </div>
  );
}
