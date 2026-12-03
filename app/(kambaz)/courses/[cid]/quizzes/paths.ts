// Every quiz screen URL in one place, so all screens link to the same routes.
export const quizPaths = {
  list: (cid: string) => `/courses/${cid}/quizzes`,
  details: (cid: string, qid: string) => `/courses/${cid}/quizzes/${qid}`,
  editor: (cid: string, qid: string) => `/courses/${cid}/quizzes/${qid}/edit`,
  questions: (cid: string, qid: string) => `/courses/${cid}/quizzes/${qid}/edit/questions`,
  preview: (cid: string, qid: string) => `/courses/${cid}/quizzes/${qid}/preview`,
  take: (cid: string, qid: string) => `/courses/${cid}/quizzes/${qid}/take`,
  results: (cid: string, qid: string) => `/courses/${cid}/quizzes/${qid}/results`,
};
