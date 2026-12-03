import axios from "axios";
import type { Attempt, CorrectAnswers, Quiz, Responses } from "./types";

const api = axios.create({ withCredentials: true });
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const QUIZZES_API = `${HTTP_SERVER}/api/quizzes`;

// Quiz list and CRUD (faculty for writes)
export const findQuizzesForCourse = async (courseId: string) =>
  (await api.get<Quiz[]>(`${COURSES_API}/${courseId}/quizzes`)).data;
export const createQuiz = async (courseId: string, quiz: Partial<Quiz> = {}) =>
  (await api.post<Quiz>(`${COURSES_API}/${courseId}/quizzes`, quiz)).data;
export const findQuizById = async (quizId: string) => (await api.get<Quiz>(`${QUIZZES_API}/${quizId}`)).data;
export const updateQuiz = async (quiz: Partial<Quiz> & { _id: string }) =>
  (await api.put<Quiz>(`${QUIZZES_API}/${quiz._id}`, quiz)).data;
export const setPublished = async (quizId: string, published: boolean) =>
  (await api.put<Quiz>(`${QUIZZES_API}/${quizId}/publish`, { published })).data;
export const deleteQuiz = async (quizId: string) => (await api.delete(`${QUIZZES_API}/${quizId}`)).data;
export const copyQuiz = async (quizId: string, course: string) =>
  (await api.post<Quiz>(`${QUIZZES_API}/${quizId}/copy`, { course })).data;

// Faculty preview: graded by the server, never stored
export const previewQuiz = async (quizId: string, responses: Responses) =>
  (
    await api.post<{ answers: Attempt["answers"]; score: number; totalPoints: number; correctAnswers: CorrectAnswers }>(
      `${QUIZZES_API}/${quizId}/preview`,
      { responses },
    )
  ).data;

// Students
export const checkAccessCode = async (quizId: string, accessCode: string) =>
  (await api.post<{ ok: boolean }>(`${QUIZZES_API}/${quizId}/access`, { accessCode })).data;
export const submitAttempt = async (
  quizId: string,
  body: { responses: Responses; accessCode?: string; startedAt?: string },
) =>
  (await api.post<{ attempt: Attempt; attemptsUsed: number; attemptsAllowed: number }>(
    `${QUIZZES_API}/${quizId}/attempts`,
    body,
  )).data;
export const findLatestAttempt = async (quizId: string) =>
  (
    await api.get<{
      attempt: Attempt | null;
      quiz: Quiz;
      attemptsUsed: number;
      attemptsAllowed: number;
      correctAnswers: CorrectAnswers | null;
    }>(`${QUIZZES_API}/${quizId}/attempts/latest`)
  ).data;
