import type { Availability, Quiz } from "./types";

/** Same rule the server enforces when a student submits. */
export function availabilityOf(quiz: Pick<Quiz, "availableDate" | "untilDate">, now = new Date()): Availability {
  if (quiz.availableDate && now < new Date(quiz.availableDate)) return "NOT_AVAILABLE";
  if (quiz.untilDate && now > new Date(quiz.untilDate)) return "CLOSED";
  return "AVAILABLE";
}

export function availabilityLabel(quiz: Pick<Quiz, "availableDate" | "untilDate">, now = new Date()) {
  const state = availabilityOf(quiz, now);
  if (state === "CLOSED") return "Closed";
  if (state === "NOT_AVAILABLE") return `Not available until ${formatDate(quiz.availableDate)}`;
  return "Available";
}

export function formatDate(iso?: string | null) {
  if (!iso) return "Not set";
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** ISO string from the server -> value for <input type="datetime-local"> in the user's time zone. */
export function toInputValue(iso?: string | null) {
  if (!iso) return "";
  const date = new Date(iso);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

/** <input type="datetime-local"> value -> ISO string the server stores. */
export function fromInputValue(value: string) {
  return value ? new Date(value).toISOString() : null;
}
