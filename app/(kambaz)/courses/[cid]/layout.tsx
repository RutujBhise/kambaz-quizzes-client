"use client";

import { ReactNode, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FaAlignJustify } from "react-icons/fa6";
import CourseNavigation from "./Navigation";
import Breadcrumb from "./Breadcrumb";
import * as client from "../client";
import { useCoursesStore, type Course } from "../../store/coursesStore";
import { useAccountContext } from "../../account/AccountContext";

export default function CoursesLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const { cid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const cachedCourses = useCoursesStore((state) => state.courses);
  const [fetchedCourse, setFetchedCourse] = useState<Course | null>(null);
  const course =
    cachedCourses.find((c) => c._id === courseId) ??
    (fetchedCourse?._id === courseId ? fetchedCourse : undefined);
  const [showCourseNav, setShowCourseNav] = useState(true);
  const { currentUser } = useAccountContext();
  const router = useRouter();
  const [allowed, setAllowed] = useState(true);

  // A refresh empties the cache, so read the course from the server.
  useEffect(() => {
    if (cachedCourses.some((c) => c._id === courseId)) return;
    client
      .findCourseById(courseId)
      .then(setFetchedCourse)
      .catch(() => setFetchedCourse(null));
  }, [cachedCourses, courseId]);

  // Only users enrolled in this course may open it; signed-out visitors can still browse.
  useEffect(() => {
    if (!currentUser) {
      setAllowed(true);
      return;
    }
    client
      .findMyCourses()
      .then((myCourses: Course[]) => {
        const enrolled = myCourses.some((c) => c._id === courseId);
        setAllowed(enrolled);
        if (!enrolled) router.push("/dashboard");
      })
      .catch(() => setAllowed(true));
  }, [currentUser, courseId, router]);

  if (!allowed) return null;

  return (
    <div id="wd-courses">
      <h2 className="text-2xl font-semibold text-red-600">
        <FaAlignJustify
          className="me-4 mb-1 inline cursor-pointer text-xl"
          onClick={() => setShowCourseNav(!showCourseNav)}
          title="Toggle course navigation"
        />
        <Breadcrumb course={course} />
        <span className="ms-2 text-base text-neutral-500">({course?._id})</span>
      </h2>
      <hr className="my-3" />
      <div className="flex gap-4">
        {showCourseNav ? (
          <div className="hidden w-[140px] shrink-0 md:block">
            <CourseNavigation cid={courseId} />
          </div>
        ) : null}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
