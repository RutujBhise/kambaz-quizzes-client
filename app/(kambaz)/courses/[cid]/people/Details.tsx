"use client";

import { useEffect, useState } from "react";
import { FaCheck, FaPencilAlt, FaUserCircle } from "react-icons/fa";
import { IoCloseSharp } from "react-icons/io5";
import * as client from "../../../account/client";

type Person = {
  _id: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  role?: string;
  loginId?: string;
  section?: string;
  totalActivity?: string;
};

const ROLES = ["STUDENT", "TA", "FACULTY", "ADMIN"];

export default function PeopleDetails({
  uid,
  onClose,
}: {
  uid: string | null;
  onClose: () => void;
}) {
  const [user, setUser] = useState<Person | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("STUDENT");
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    if (!uid) return;
    const fetchUser = async () => {
      const found: Person = await client.findUserById(uid);
      setUser(found);
      setName(`${found?.firstName ?? ""} ${found?.lastName ?? ""}`.trim());
      setEmail(found?.email ?? "");
      setRole(found?.role ?? "STUDENT");
    };
    fetchUser();
  }, [uid]);

  if (!uid || !user) return null;

  const saveUser = async () => {
    const [firstName, ...rest] = name.trim().split(" ");
    const updatedUser = { ...user, firstName, lastName: rest.join(" "), email, role };
    await client.updateUser(updatedUser);
    setUser(updatedUser);
    setEditing(false);
    onClose();
  };
  const deleteUser = async () => {
    await client.deleteUser(uid);
    onClose();
  };

  const field = "w-full rounded border border-neutral-300 px-2 py-1 text-sm";
  return (
    <div
      className="wd-people-details fixed top-0 end-0 bottom-0 z-20 w-full max-w-sm overflow-y-auto bg-white p-4 shadow-lg"
      role="dialog"
      aria-label="Person details"
    >
      <button
        type="button"
        onClick={onClose}
        className="wd-close-details absolute top-2 end-2"
        aria-label="Close details"
      >
        <IoCloseSharp className="text-3xl" />
      </button>
      <div className="mt-2 text-center">
        <FaUserCircle className="mx-auto text-6xl text-neutral-500" />
      </div>
      <hr className="my-2" />
      <div className="mb-2 flex items-center gap-2">
        {editing ? (
          <input
            className={`wd-edit-name ${field}`}
            aria-label="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") saveUser();
            }}
          />
        ) : (
          <button
            type="button"
            className="wd-name text-lg text-red-700"
            onClick={() => setEditing(true)}
          >
            {user.firstName} {user.lastName}
          </button>
        )}
        {editing ? (
          <button type="button" onClick={saveUser} aria-label="Save name" className="wd-save">
            <FaCheck className="text-green-600" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setEditing(true)}
            aria-label="Edit name"
            className="wd-edit"
          >
            <FaPencilAlt className="text-blue-600" />
          </button>
        )}
      </div>
      <label htmlFor="wd-person-email" className="block text-sm font-semibold">
        Email
      </label>
      <input
        id="wd-person-email"
        type="email"
        className={`mb-2 ${field}`}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <label htmlFor="wd-person-role" className="block text-sm font-semibold">
        Role
      </label>
      <select
        id="wd-person-role"
        className={`mb-3 ${field}`}
        value={role}
        onChange={(e) => setRole(e.target.value)}
      >
        {ROLES.map((r) => (
          <option key={r} value={r}>
            {r}
          </option>
        ))}
      </select>
      <b>Roles:</b> <span className="wd-roles">{user.role}</span>
      <br />
      <b>Login ID:</b> <span className="wd-login-id">{user.loginId}</span>
      <br />
      <b>Section:</b> <span className="wd-section">{user.section}</span>
      <br />
      <b>Total Activity:</b> <span className="wd-total-activity">{user.totalActivity}</span>
      <div className="mt-4 flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="wd-cancel rounded bg-neutral-200 px-3 py-1 text-sm"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={saveUser}
          className="wd-save-user rounded bg-blue-600 px-3 py-1 text-sm text-white"
        >
          Save
        </button>
        <button
          type="button"
          onClick={deleteUser}
          className="wd-delete rounded bg-red-600 px-3 py-1 text-sm text-white"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
