"use client";

import { useState } from "react";
import { FaUserCircle } from "react-icons/fa";
import PeopleDetails from "./Details";

type Person = {
  _id: string;
  firstName?: string;
  lastName?: string;
  loginId?: string;
  section?: string;
  role?: string;
  lastActivity?: string;
  totalActivity?: string;
};

const shortDate = (value?: string) => (value ? String(value).slice(0, 10) : "");

export default function PeopleTable({
  users = [],
  fetchUsers,
  onRemove,
  canOpenDetails = true,
}: {
  users?: Person[];
  fetchUsers: () => void;
  onRemove?: (userId: string) => void;
  canOpenDetails?: boolean;
}) {
  const [showDetails, setShowDetails] = useState(false);
  const [showUserId, setShowUserId] = useState<string | null>(null);
  return (
    <div id="wd-people-table" className="overflow-x-auto">
      {showDetails && (
        <PeopleDetails
          uid={showUserId}
          onClose={() => {
            setShowDetails(false);
            fetchUsers();
          }}
        />
      )}
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-neutral-300">
            <th className="p-2">Name</th>
            <th className="p-2">Login ID</th>
            <th className="p-2">Section</th>
            <th className="p-2">Role</th>
            <th className="p-2">Last Activity</th>
            <th className="p-2">Total Activity</th>
            {onRemove && <th className="p-2"></th>}
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user._id} className="odd:bg-neutral-50">
              <td className="wd-full-name p-2 text-nowrap">
                {canOpenDetails ? (
                  <button
                    type="button"
                    className="inline-flex items-center text-left text-red-700 hover:underline"
                    onClick={() => {
                      setShowDetails(true);
                      setShowUserId(user._id);
                    }}
                  >
                    <FaUserCircle className="me-2 inline text-3xl text-neutral-500" />
                    <span className="wd-first-name">{user.firstName}</span>
                    &nbsp;
                    <span className="wd-last-name">{user.lastName}</span>
                  </button>
                ) : (
                  <span className="inline-flex items-center">
                    <FaUserCircle className="me-2 inline text-3xl text-neutral-500" />
                    <span className="wd-first-name">{user.firstName}</span>
                    &nbsp;
                    <span className="wd-last-name">{user.lastName}</span>
                  </span>
                )}
              </td>
              <td className="wd-login-id p-2">{user.loginId}</td>
              <td className="wd-section p-2">{user.section}</td>
              <td className="wd-role p-2">{user.role}</td>
              <td className="wd-last-activity p-2">{shortDate(user.lastActivity)}</td>
              <td className="wd-total-activity p-2">{user.totalActivity}</td>
              {onRemove && (
                <td className="p-2">
                  <button
                    type="button"
                    className="wd-remove-person rounded bg-red-600 px-2 py-0.5 text-xs text-white"
                    onClick={() => onRemove(user._id)}
                  >
                    Remove
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
