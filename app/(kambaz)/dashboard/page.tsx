"use client";

import { useEffect, useState } from "react";
import CourseCard from "./CourseCard";
import * as client from "../courses/client";
import { emptyCourse, useCoursesStore, type Course } from "../store/coursesStore";
import { useEnrollmentsStore } from "../store/enrollmentsStore";
import { useAccountContext } from "../account/AccountContext";

const field = "mb-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-2";

export default function Dashboard() {
  const { currentUser } = useAccountContext();
  const courses = useCoursesStore((state) => state.courses);
  const setCourses = useCoursesStore((state) => state.setCourses);
  const addCourse = useCoursesStore((state) => state.addCourse);
  const updateCourse = useCoursesStore((state) => state.updateCourse);
  const deleteCourse = useCoursesStore((state) => state.deleteCourse);
  const enrollments = useEnrollmentsStore((state) => state.enrollments);
  const setEnrollments = useEnrollmentsStore((state) => state.setEnrollments);
  const addEnrollment = useEnrollmentsStore((state) => state.addEnrollment);
  const removeEnrollment = useEnrollmentsStore((state) => state.removeEnrollment);
  const [course, setCourse] = useState<Course>(emptyCourse);
  const [showAllCourses, setShowAllCourses] = useState(false);

  // Signed in: my courses (or all of them with the Enrollments toggle). Signed out: all courses.
  useEffect(() => {
    const load = async () => {
      try {
        if (currentUser && !showAllCourses) {
          setCourses(await client.findMyCourses());
        } else {
          setCourses(await client.fetchAllCourses());
        }
        setEnrollments(currentUser ? await client.findMyEnrollments() : []);
      } catch {
        setCourses([]);
      }
    };
    load();
  }, [currentUser, showAllCourses, setCourses, setEnrollments]);

  const isEnrolled = (courseId: string) =>
    !!currentUser &&
    enrollments.some(
      (enrollment) => enrollment.user === currentUser._id && enrollment.course === courseId,
    );

  const onAddCourse = async () => {
    const newCourse = currentUser
      ? await client.createCourse(course)
      : await client.createCourseWithoutEnrollment(course);
    addCourse(newCourse);
    if (currentUser) {
      setEnrollments(await client.findMyEnrollments());
    }
  };
  const onUpdateCourse = async () => {
    const saved = await client.updateCourse(course);
    if (saved) updateCourse(saved);
  };
  const onDeleteCourse = async (courseId: string) => {
    await client.deleteCourse(courseId);
    deleteCourse(courseId);
  };
  const onEnroll = async (courseId: string) => {
    if (!currentUser) return;
    addEnrollment(await client.enrollIntoCourse("current", courseId));
  };
  const onUnenroll = async (courseId: string) => {
    if (!currentUser) return;
    await client.unenrollFromCourse("current", courseId);
    removeEnrollment(currentUser._id, courseId);
    if (!showAllCourses) {
      deleteCourse(courseId);
    }
  };

  return (
    <div id="wd-dashboard">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 id="wd-dashboard-title">Dashboard</h1>
        <button
          type="button"
          id="wd-enrollments-toggle"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
          onClick={() => setShowAllCourses(!showAllCourses)}
        >
          {showAllCourses ? "My Courses" : "Enrollments"}
        </button>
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
      <h2 id="wd-dashboard-published">Published Courses ({courses.length})</h2>
      <hr />
      <div
        id="wd-dashboard-courses"
        className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      >
        {courses.map((c) => (
          <CourseCard
            key={c._id}
            course={c}
            onEdit={() => setCourse(c)}
            onDelete={() => onDeleteCourse(c._id)}
            signedIn={!!currentUser}
            enrolled={isEnrolled(c._id)}
            onEnroll={() => onEnroll(c._id)}
            onUnenroll={() => onUnenroll(c._id)}
          />
        ))}
      </div>
    </div>
  );
}
