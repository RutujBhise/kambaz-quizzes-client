"use client";

import { useEffect, useState } from "react";
import { FaPlus, FaTrash } from "react-icons/fa";
import * as client from "./client";
import type { Person } from "./client";

export default function Lab6Users() {
  const [users, setUsers] = useState<Person[]>([]);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");
  const [error, setError] = useState("");

  const load = async (filter: { role?: string; name?: string }) => {
    setError("");
    try {
      setUsers(await client.findUsers(filter));
    } catch {
      setError("The server or the database is not reachable.");
    }
  };
  useEffect(() => {
    client
      .findUsers()
      .then(setUsers)
      .catch(() => setError("The server or the database is not reachable."));
  }, []);

  const createUser = async () => {
    const user = await client.createUser({
      firstName: "New",
      lastName: `User ${users.length + 1}`,
      username: `lab6user${Date.now()}`,
      password: "password123",
      email: `lab6user${users.length + 1}@neu.edu`,
      role: "STUDENT",
    });
    setUsers([...users, user]);
  };
  const saveName = async (user: Person) => {
    const [firstName, ...rest] = draftName.trim().split(" ");
    const saved = await client.updateUser({ ...user, firstName, lastName: rest.join(" ") });
    setUsers(users.map((u) => (u._id === user._id ? saved : u)));
    setEditingId(null);
  };
  const deleteUser = async (user: Person) => {
    await client.deleteUser(user._id);
    setUsers(users.filter((u) => u._id !== user._id));
  };

  return (
    <div id="wd-lab6-users">
      <h3>Users</h3>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          id="wd-lab6-add-user"
          onClick={createUser}
          className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1.5 text-sm text-white"
        >
          <FaPlus /> Users
        </button>
        <input
          aria-label="Search people"
          placeholder="Search people"
          className="rounded border border-neutral-300 px-2 py-1"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            load({ name: e.target.value });
          }}
        />
        <select
          aria-label="Filter by role"
          className="rounded border border-neutral-300 px-2 py-1"
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            load({ role: e.target.value });
          }}
        >
          <option value="">All Roles</option>
          <option value="STUDENT">Students</option>
          <option value="TA">Assistants</option>
          <option value="FACULTY">Faculty</option>
          <option value="ADMIN">Administrators</option>
        </select>
      </div>
      {error && <p className="rounded bg-red-100 px-3 py-2 text-red-800">{error}</p>}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-300">
              <th className="p-2">Name</th>
              <th className="p-2">Role</th>
              <th className="p-2">Email</th>
              <th className="p-2"></th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id} className="odd:bg-neutral-50">
                <td className="p-2">
                  {editingId === user._id ? (
                    <input
                      aria-label="Full name"
                      className="rounded border border-neutral-300 px-2 py-0.5"
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveName(user);
                      }}
                    />
                  ) : (
                    <button
                      type="button"
                      className="text-red-700 hover:underline"
                      onClick={() => {
                        setEditingId(user._id);
                        setDraftName(`${user.firstName ?? ""} ${user.lastName ?? ""}`.trim());
                      }}
                    >
                      {user.firstName} {user.lastName}
                    </button>
                  )}
                </td>
                <td className="p-2">{user.role}</td>
                <td className="p-2">{user.email}</td>
                <td className="p-2">
                  <button
                    type="button"
                    onClick={() => deleteUser(user)}
                    aria-label={`Delete ${user.firstName} ${user.lastName}`}
                    className="text-red-600"
                  >
                    <FaTrash />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-neutral-600">
        Click a name to edit it, then press Enter to save.
      </p>
      <hr />
    </div>
  );
}
