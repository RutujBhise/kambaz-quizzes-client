"use client";

import { useEffect, useState } from "react";
import { FaPlus } from "react-icons/fa";
import PeopleTable from "../../courses/[cid]/people/Table";
import * as client from "../client";

export default function Users() {
  const [users, setUsers] = useState<{ _id: string }[]>([]);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");

  const fetchUsers = async () => {
    const all = await client.findAllUsers();
    setUsers(all);
  };
  useEffect(() => {
    const load = async () => setUsers(await client.findAllUsers());
    load();
  }, []);

  const filterUsersByRole = async (selected: string) => {
    setRole(selected);
    if (selected) {
      setUsers(await client.findUsersByRole(selected));
    } else {
      fetchUsers();
    }
  };
  const filterUsersByName = async (typed: string) => {
    setName(typed);
    if (typed) {
      setUsers(await client.findUsersByPartialName(typed));
    } else {
      fetchUsers();
    }
  };
  const createUser = async () => {
    const user = await client.createUser({
      firstName: "New",
      lastName: `User ${users.length + 1}`,
      username: `newuser${Date.now()}`,
      password: "password123",
      email: `email${users.length + 1}@neu.edu`,
      section: "S101",
      role: "STUDENT",
    });
    setUsers([...users, user]);
  };

  return (
    <div id="wd-users">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xl font-semibold">Users</h3>
        <button
          type="button"
          onClick={createUser}
          className="wd-add-people inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1.5 text-sm text-white"
        >
          <FaPlus /> Users
        </button>
      </div>
      <div className="mb-2 flex flex-wrap gap-2">
        <input
          className="wd-filter-by-name w-1/4 min-w-[10rem] rounded border border-neutral-300 px-2 py-1"
          placeholder="Search people"
          aria-label="Search people"
          value={name}
          onChange={(e) => filterUsersByName(e.target.value)}
        />
        <select
          value={role}
          aria-label="Filter by role"
          onChange={(e) => filterUsersByRole(e.target.value)}
          className="wd-select-role w-1/4 min-w-[10rem] rounded border border-neutral-300 px-2 py-1"
        >
          <option value="">All Roles</option>
          <option value="STUDENT">Students</option>
          <option value="TA">Assistants</option>
          <option value="FACULTY">Faculty</option>
          <option value="ADMIN">Administrators</option>
        </select>
      </div>
      <PeopleTable users={users} fetchUsers={fetchUsers} />
    </div>
  );
}
