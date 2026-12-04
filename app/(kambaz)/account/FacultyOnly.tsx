"use client";

import type { ReactNode } from "react";
import { useRole } from "./useRole";

/** Renders its children only for faculty (and TAs and admins). Students see the fallback, if any. */
export default function FacultyOnly({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  const { isFaculty } = useRole();
  return <>{isFaculty ? children : fallback}</>;
}
