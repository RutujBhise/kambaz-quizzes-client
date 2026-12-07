"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import CourseCard from "./CourseCard";
import * as client from "../courses/client";
import { emptyCourse, useCoursesStore, type Course } from "../store/coursesStore";
import { useRole } from "../account/useRole";

const field = "mb-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-2";

export default function Dashboard() {
  const courses = useCoursesStore((state) => state.courses);
  const setCourses = useCoursesStore((state) => state.setCourses);
  const [course, setCourse] = useState<Course>(emptyCourse);
  const [enrolledIds, setEnrolledIds] = useState<string[]>([]);
  const [browsing, setBrowsing] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [status, setStatus] = useState("");
  const formRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const { currentUser, isFaculty, isStudent } = useRole();

  // The form edits an existing course once Edit is clicked on its card; otherwise it adds a new one.
  const editing = course._id !== emptyCourse._id;

  // Every course, plus the ids of the ones this user created or is enrolled in. The two requests are
  // handled separately, so a failed "my courses" request never hides the list of all courses.
  const reload = useCallback(async () => {
    if (!currentUser) return;
    let problem = "";
    try {
      setCourses(await client.fetchAllCourses());
    } catch {
      setCourses([]);
      problem = "Courses could not be loaded. Check your connection and refresh the page.";
    }
    try {
      const mine: Course[] = await client.findMyCourses();
      setEnrolledIds(mine.map((item) => item._id));
    } catch {
      setEnrolledIds([]);
      problem = problem || "We could not confirm that you are signed in. Please sign out and sign in again.";
    }
    setLoadError(problem);
  }, [currentUser, setCourses]);

  useEffect(() => {
    reload();
  }, [reload]);

  if (!currentUser) {
    return (
      <div id="wd-dashboard">
        <h1 id="wd-dashboard-title">Dashboard</h1>
        <p>
          <Link href="/account/signin" className="text-red-700 underline">
            Sign in
          </Link>{" "}
          to see your courses.
        </p>
      </div>
    );
  }

  const startEditing = (selected: Course) => {
    setCourse(selected);
    setStatus(`Editing ${selected.name}. Change the fields, then click Update.`);
    // Bring the form into view and put the cursor in the name field, even when the page is scrolled down.
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      nameRef.current?.focus();
    });
  };
  const cancelEditing = () => {
    setCourse(emptyCourse);
    setStatus("");
  };
  const onAddCourse = async () => {
    try {
      await client.createCourse(course);
      setCourse(emptyCourse);
      await reload();
      setStatus(`${course.name} was added.`);
    } catch {
      setStatus("The course could not be added. Check that you are still signed in.");
    }
  };
  const onUpdateCourse = async () => {
    try {
      await client.updateCourse(course);
      setCourse(emptyCourse);
      await reload();
      setStatus(`${course.name} was updated.`);
    } catch {
      setStatus("The course could not be updated. Check that you are still signed in.");
    }
  };
  const onDeleteCourse = async (target: Course) => {
    if (!window.confirm(`Delete ${target.name}?`)) return;
    try {
      await client.deleteCourse(target._id);
      if (course._id === target._id) setCourse(emptyCourse);
      await reload();
      setStatus(`${target.name} was deleted.`);
    } catch {
      setStatus("The course could not be deleted. Check that you are still signed in.");
    }
  };
  const onEnroll = async (courseId: string) => {
    await client.enrollIntoCourse(currentUser._id, courseId);
    await reload();
  };
  const onUnenroll = async (courseId: string) => {
    await client.unenrollFromCourse(currentUser._id, courseId);
    await reload();
  };

  const showAll = isStudent && browsing;
  const visibleCourses = showAll ? courses : courses.filter((c) => enrolledIds.includes(c._id));

  return (
    <div id="wd-dashboard">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 id="wd-dashboard-title">Dashboard</h1>
        {isStudent && (
          <button
            type="button"
            id="wd-browse-courses"
            className="rounded border-0 bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
            onClick={() => setBrowsing(!browsing)}
          >
            {browsing ? "Back to my courses" : "Browse all courses"}
          </button>
        )}
      </div>
      <hr />

      {loadError && (
        <p id="wd-dashboard-error" role="alert" className="rounded bg-red-100 px-3 py-2 text-sm text-red-800">
          {loadError}
        </p>
      )}

      {isFaculty && (
        <>
          <div
            ref={formRef}
            id="wd-course-form"
            className={`scroll-mt-4 ${editing ? "rounded-lg border-2 border-yellow-400 bg-yellow-50 p-3" : ""}`}
          >
            <h5 className="flex flex-wrap items-center gap-2">
              {editing ? `Edit Course: ${course.name || "Untitled"}` : "New Course"}
              {editing ? (
                <>
                  <button
                    type="button"
                    className="rounded border-0 bg-yellow-400 px-3 py-1.5 text-sm font-medium"
                    id="wd-update-course-click"
                    onClick={onUpdateCourse}
                  >
                    Update
                  </button>
                  <button
                    type="button"
                    className="rounded border border-neutral-400 bg-white px-3 py-1.5 text-sm"
                    id="wd-cancel-course-edit"
                    onClick={cancelEditing}
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="rounded border-0 bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
                  id="wd-add-new-course-click"
                  onClick={onAddCourse}
                >
                  Add
                </button>
              )}
            </h5>
            <input
              ref={nameRef}
              aria-label="Course name"
              className={`mt-2 ${field}`}
              value={course.name}
              onChange={(e) => setCourse({ ...course, name: e.target.value })}
              id="wd-course-name"
            />
            <textarea
              aria-label="Course description"
              className={field}
              rows={3}
              value={course.description}
              onChange={(e) => setCourse({ ...course, description: e.target.value })}
              id="wd-course-description"
            />
            <input
              aria-label="Course number"
              className={field}
              value={course.number}
              onChange={(e) => setCourse({ ...course, number: e.target.value })}
              id="wd-course-number"
              placeholder="Course number"
            />
            <input
              aria-label="Start date"
              type="date"
              className={`mb-1 ${field}`}
              value={course.startDate}
              onChange={(e) => setCourse({ ...course, startDate: e.target.value })}
              id="wd-course-start-date"
            />
          </div>
          <p role="status" id="wd-course-status" className="m-0 my-2 min-h-5 text-sm text-neutral-800">
            {status}
          </p>
          <hr />
        </>
      )}

      <h2 id="wd-dashboard-published">
        {showAll ? "All Courses" : "My Courses"} ({visibleCourses.length})
      </h2>
      <hr />
      {visibleCourses.length === 0 && (
        <p id="wd-dashboard-empty" className="text-neutral-800">
          {isFaculty
            ? "You have not created any courses yet. Fill in the form above and click Add."
            : showAll
              ? "There are no courses yet."
              : "You are not enrolled in any courses yet. Click Browse all courses to find one."}
        </p>
      )}
      <div
        id="wd-dashboard-courses"
        className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      >
        {visibleCourses.map((c) => {
          const enrolled = enrolledIds.includes(c._id);
          return (
            <CourseCard
              key={c._id}
              course={c}
              canOpen={isFaculty || enrolled}
              canEdit={isFaculty}
              enrolled={isStudent ? enrolled : null}
              onEdit={() => startEditing(c)}
              onDelete={() => onDeleteCourse(c)}
              onEnroll={() => onEnroll(c._id)}
              onUnenroll={() => onUnenroll(c._id)}
            />
          );
        })}
      </div>
    </div>
  );
}
