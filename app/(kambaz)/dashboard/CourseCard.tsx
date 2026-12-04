import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import type { Course } from "../store/coursesStore";

const button = "inline-flex items-center justify-center rounded border-0 px-3 py-1.5 text-sm font-medium";

export default function CourseCard({
  course,
  canOpen,
  canEdit,
  enrolled,
  onEdit,
  onDelete,
  onEnroll,
  onUnenroll,
}: {
  course: Course;
  canOpen: boolean;
  canEdit: boolean;
  enrolled: boolean | null;
  onEdit: () => void;
  onDelete: () => void;
  onEnroll: () => void;
  onUnenroll: () => void;
}) {
  const body: ReactNode = (
    <>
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
          {canOpen && <span className={`${button} bg-blue-600 text-white`}>Go</span>}
          {canEdit && (
            <>
              <button
                type="button"
                id="wd-edit-course-click"
                className={`${button} bg-yellow-400`}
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
                className={`${button} bg-red-600 text-white`}
                onClick={(event) => {
                  event.preventDefault();
                  onDelete();
                }}
              >
                Delete
              </button>
            </>
          )}
          {enrolled !== null && (
            <button
              type="button"
              id="wd-enrollment-click"
              className={`${button} text-white ${enrolled ? "bg-red-600" : "bg-green-700"}`}
              onClick={(event) => {
                event.preventDefault();
                if (enrolled) onUnenroll();
                else onEnroll();
              }}
            >
              {enrolled ? "Unenroll" : "Enroll"}
            </button>
          )}
        </div>
      </div>
    </>
  );

  return (
    <div className="wd-dashboard-course w-[300px] max-w-full overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm">
      {canOpen ? (
        <Link href={`/courses/${course._id}/home`} className="wd-dashboard-course-link block text-neutral-900 no-underline">
          {body}
        </Link>
      ) : (
        <div className="text-neutral-900">{body}</div>
      )}
    </div>
  );
}
