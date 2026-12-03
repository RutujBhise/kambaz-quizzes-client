"use client";

import { useAccountContext } from "./AccountContext";

const STAFF = ["FACULTY", "TA", "ADMIN"];

/** Faculty (and TAs/admins) manage content; everyone else is treated as a student. */
export function useRole() {
  const { currentUser } = useAccountContext();
  const role = currentUser?.role ?? "";
  const isFaculty = STAFF.includes(role);
  return { currentUser, role, isFaculty, isStudent: Boolean(currentUser) && !isFaculty };
}
