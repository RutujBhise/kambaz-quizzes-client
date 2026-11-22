import Link from "next/link";
import Image from "next/image";
import type { Course } from "../store/coursesStore";

export default function CourseCard({
  course,
  onEdit,
  onDelete,
  signedIn,
  enrolled,
  onEnroll,
  onUnenroll,
}: {
  course: Course;
  onEdit: () => void;
  onDelete: () => void;
  signedIn: boolean;
  enrolled: boolean;
  onEnroll: () => void;
  onUnenroll: () => void;
}) {
  return (
    <div className="wd-dashboard-course w-[300px] max-w-full overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm">
      <Link
        href={`/courses/${course._id}/home`}
        className="wd-dashboard-course-link block text-neutral-900 no-underline"
      >
        <Image
          src={course.image || "/images/reactjs.jpg"}
          width={300}
          height={160}
          alt={course.name}
          className="h-40 w-full object-cover"
        />
        <div className="p-4">
          <h5 className="wd-dashboard-course-title m-0 mb-2 truncate text-lg font-semibold whitespace-nowrap">
            {course.name}
          </h5>
          <p className="wd-dashboard-course-description m-0 mb-3 h-[100px] overflow-hidden text-sm text-neutral-600">
            {course.description}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="inline-flex items-center justify-center rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
            >
              Go
            </button>
            <button
              type="button"
              id="wd-edit-course-click"
              className="inline-flex items-center justify-center rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium"
              onClick={(event) => {
                event.preventDefault();
                onEdit();
              }}
            >
              Edit
            </button>
            <button
              type="button"
              id="wd-delete-course-click"
              className="inline-flex items-center justify-center rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
              onClick={(event) => {
                event.preventDefault();
                onDelete();
              }}
            >
              Delete
            </button>
            {signedIn &&
              (enrolled ? (
                <button
                  type="button"
                  className="wd-unenroll-course-click inline-flex items-center justify-center rounded bg-red-700 px-3 py-1.5 text-sm font-medium text-white"
                  onClick={(event) => {
                    event.preventDefault();
                    onUnenroll();
                  }}
                >
                  Unenroll
                </button>
              ) : (
                <button
                  type="button"
                  className="wd-enroll-course-click inline-flex items-center justify-center rounded bg-green-600 px-3 py-1.5 text-sm font-medium text-white"
                  onClick={(event) => {
                    event.preventDefault();
                    onEnroll();
                  }}
                >
                  Enroll
                </button>
              ))}
          </div>
        </div>
      </Link>
    </div>
  );
}
