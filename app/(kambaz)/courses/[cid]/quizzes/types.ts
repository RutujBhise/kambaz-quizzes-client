export type QuestionType = "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_IN_BLANK";
export type QuizType = "GRADED_QUIZ" | "PRACTICE_QUIZ" | "GRADED_SURVEY" | "UNGRADED_SURVEY";
export type AssignmentGroup = "QUIZZES" | "EXAMS" | "ASSIGNMENTS" | "PROJECT";
export type ShowCorrectAnswers = "IMMEDIATELY" | "AFTER_DUE_DATE" | "NEVER";
export type Availability = "AVAILABLE" | "CLOSED" | "NOT_AVAILABLE";

export type Choice = { _id: string; text: string; correct?: boolean };

export type Question = {
  _id: string;
  type: QuestionType;
  title: string;
  points: number;
  question: string; // HTML from the rich text editor
  choices: Choice[]; // multiple choice only
  answerIsTrue?: boolean; // true / false only (faculty view)
  blanks?: string[]; // fill in the blank only (faculty view)
  caseSensitive?: boolean;
};

export type Quiz = {
  _id: string;
  course: string;
  title: string;
  description: string;
  quizType: QuizType;
  assignmentGroup: AssignmentGroup;
  shuffleAnswers: boolean;
  timeLimit: number; // minutes, 0 = no limit
  multipleAttempts: boolean;
  howManyAttempts: number;
  showCorrectAnswers: ShowCorrectAnswers;
  accessCode?: string; // faculty only
  requiresAccessCode?: boolean; // student view
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestionsAfterAnswering: boolean;
  dueDate?: string | null; // ISO strings from the server
  availableDate?: string | null;
  untilDate?: string | null;
  published: boolean;
  questions: Question[];
  points: number; // sum of question points, computed by the server
  questionCount: number;
  // student-only fields
  lastScore?: number | null;
  attemptsUsed?: number;
  attemptsAllowed?: number;
  availability?: Availability;
};

export type AnswerResult = {
  question: string;
  response: string | boolean | null;
  answered: boolean;
  correct: boolean;
  pointsAwarded: number;
};

export type Attempt = {
  _id: string;
  quiz: string;
  user: string;
  attempt: number;
  answers: AnswerResult[];
  score: number;
  totalPoints: number;
  startedAt: string;
  submittedAt: string;
};

/** Correct answer per question id: a choice id, true/false, or the accepted blanks. */
export type CorrectAnswers = Record<string, string | boolean | string[] | null>;

export type Responses = Record<string, string | boolean>;

export const QUIZ_TYPE_LABELS: Record<QuizType, string> = {
  GRADED_QUIZ: "Graded Quiz",
  PRACTICE_QUIZ: "Practice Quiz",
  GRADED_SURVEY: "Graded Survey",
  UNGRADED_SURVEY: "Ungraded Survey",
};
export const ASSIGNMENT_GROUP_LABELS: Record<AssignmentGroup, string> = {
  QUIZZES: "Quizzes",
  EXAMS: "Exams",
  ASSIGNMENTS: "Assignments",
  PROJECT: "Project",
};
export const SHOW_CORRECT_LABELS: Record<ShowCorrectAnswers, string> = {
  IMMEDIATELY: "Immediately after submitting",
  AFTER_DUE_DATE: "After the due date",
  NEVER: "Never",
};
export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  MULTIPLE_CHOICE: "Multiple Choice",
  TRUE_FALSE: "True/False",
  FILL_IN_BLANK: "Fill in the Blank",
};

export function newQuestion(type: QuestionType = "MULTIPLE_CHOICE"): Question {
  return {
    _id: crypto.randomUUID(),
    type,
    title: "New Question",
    points: 1,
    question: "",
    choices:
      type === "MULTIPLE_CHOICE"
        ? [
            { _id: crypto.randomUUID(), text: "", correct: true },
            { _id: crypto.randomUUID(), text: "", correct: false },
          ]
        : [],
    answerIsTrue: true,
    blanks: type === "FILL_IN_BLANK" ? [""] : [],
    caseSensitive: false,
  };
}
