"use client";

import { useCallback, useEffect, useState } from "react";
import CourseCard from "./CourseCard";
import * as client from "../courses/client";
import { emptyCourse, useCoursesStore, type Course } from "../store/coursesStore";
import { useAccountContext } from "../account/AccountContext";

const field = "mb-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-2";

export default function Dashboard() {
  const courses = useCoursesStore((state) => state.courses);
  const setCourses = useCoursesStore((state) => state.setCourses);
  const [course, setCourse] = useState<Course>(emptyCourse);
  const [enrolledIds, setEnrolledIds] = useState<string[]>([]);
  const [onlyMine, setOnlyMine] = useState(false);
  const { currentUser } = useAccountContext();

  // Every course comes from the server; enrolledIds marks the ones the signed-in user is in.
  const reload = useCallback(async () => {
    try {
      setCourses(await client.fetchAllCourses());
    } catch {
      setCourses([]);
    }
    if (!currentUser) {
      setEnrolledIds([]);
      return;
    }
    try {
      const mine: Course[] = await client.findMyCourses();
      setEnrolledIds(mine.map((item) => item._id));
    } catch {
      setEnrolledIds([]);
    }
  }, [currentUser, setCourses]);

  useEffect(() => {
    reload();
  }, [reload]);

  const onAddCourse = async () => {
    await client.createCourse(course);
    await reload();
  };
  const onUpdateCourse = async () => {
    await client.updateCourse(course);
    await reload();
  };
  const onDeleteCourse = async (courseId: string) => {
    await client.deleteCourse(courseId);
    await reload();
  };

  const visibleCourses =
    currentUser && onlyMine ? courses.filter((c) => enrolledIds.includes(c._id)) : courses;

  return (
    <div id="wd-dashboard">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 id="wd-dashboard-title">Dashboard</h1>
        {currentUser && (
          <button
            type="button"
            id="wd-enrollments-toggle"
            className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
            onClick={() => setOnlyMine(!onlyMine)}
          >
            {onlyMine ? "All Courses" : "My Courses"}
          </button>
        )}
      </div>
      <hr />
      <h5 className="flex flex-wrap items-center gap-2">
        New Course
        <button
          type="button"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
          id="wd-add-new-course-click"
          onClick={onAddCourse}
        >
          Add
        </button>
        <button
          type="button"
          className="rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium"
          id="wd-update-course-click"
          onClick={onUpdateCourse}
        >
          Update
        </button>
      </h5>
      <input
        className={`mt-2 ${field}`}
        value={course.name}
        onChange={(e) => setCourse({ ...course, name: e.target.value })}
        id="wd-course-name"
      />
      <textarea
        className={field}
        rows={3}
        value={course.description}
        onChange={(e) => setCourse({ ...course, description: e.target.value })}
        id="wd-course-description"
      />
      <input
        className={field}
        value={course.number}
        onChange={(e) => setCourse({ ...course, number: e.target.value })}
        id="wd-course-number"
        placeholder="Course number"
      />
      <input
        type="date"
        className={`mb-3 ${field}`}
        value={course.startDate}
        onChange={(e) => setCourse({ ...course, startDate: e.target.value })}
        id="wd-course-start-date"
      />
      <hr />
      <h2 id="wd-dashboard-published">Published Courses ({visibleCourses.length})</h2>
      <hr />
      <div
        id="wd-dashboard-courses"
        className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      >
        {visibleCourses.map((c) => (
          <CourseCard
            key={c._id}
            course={c}
            enrolledIds={enrolledIds}
            onChange={reload}
            onEdit={() => setCourse(c)}
            onDelete={() => onDeleteCourse(c._id)}
          />
        ))}
      </div>
    </div>
  );
}
