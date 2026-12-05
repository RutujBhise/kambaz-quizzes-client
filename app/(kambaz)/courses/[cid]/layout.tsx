"use client";

import { ReactNode, useEffect, useState } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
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
  // The course menu starts open beside the page on wide screens and closed on phones.
  const [showCourseNav, setShowCourseNav] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const pathname = usePathname();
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

  // On phones, close the course menu after a link is tapped.
  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  if (!allowed) return null;

  return (
    <div id="wd-courses">
      <h2 className="text-2xl font-semibold text-red-600">
        <button
          type="button"
          onClick={() => {
            setShowCourseNav(!showCourseNav);
            setMobileNavOpen(!mobileNavOpen);
          }}
          aria-label="Show or hide the course menu"
          aria-controls="wd-course-menu"
          aria-expanded={mobileNavOpen}
          title="Show or hide the course menu"
          className="me-4 mb-1 inline-flex border-0 bg-transparent p-0 align-middle text-red-600"
        >
          <FaAlignJustify aria-hidden="true" className="text-xl" />
        </button>
        <Breadcrumb course={course} />
        <span className="ms-2 text-base text-neutral-500">({course?._id})</span>
      </h2>
      <hr className="my-3" />
      <div className="flex flex-col gap-4 md:flex-row">
        <div
          id="wd-course-menu"
          className={`${mobileNavOpen ? "block" : "hidden"} ${
            showCourseNav ? "md:block" : "md:hidden"
          } w-full shrink-0 md:w-[140px]`}
        >
          <CourseNavigation cid={courseId} />
        </div>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
