"use client";

import { create } from "zustand";
import type { Quiz } from "../courses/[cid]/quizzes/types";

type QuizzesStore = {
  quizzes: Quiz[];
  setQuizzes: (quizzes: Quiz[]) => void;
  upsertQuiz: (quiz: Quiz) => void;
  removeQuiz: (quizId: string) => void;
};

export const useQuizzesStore = create<QuizzesStore>((set) => ({
  quizzes: [],
  setQuizzes: (quizzes) => set({ quizzes }),
  upsertQuiz: (quiz) =>
    set((state) => ({
      quizzes: state.quizzes.some((q) => q._id === quiz._id)
        ? state.quizzes.map((q) => (q._id === quiz._id ? quiz : q))
        : [...state.quizzes, quiz],
    })),
  removeQuiz: (quizId) => set((state) => ({ quizzes: state.quizzes.filter((q) => q._id !== quizId) })),
}));
