# Kambaz Quizzes (client)

Kambaz is the learning management system we built through CS 5610 Web Development at Northeastern. For the final project we added a Quizzes section: faculty build quizzes with three question types, preview them, and publish them, and students take them and come back later to see their score and answers.

- **Live site:** https://kambaz-quizzes-client-kohl.vercel.app
- **Server repository:** https://github.com/RutujBhise/kambaz-quizzes-server
- **Design and user guide:** [docs/DESIGN_AND_USER_GUIDE.md](docs/DESIGN_AND_USER_GUIDE.md)

## Team

| Name | Section |
|---|---|
| Rutuj Rajesh Bhise | CS 5610-09 |
| Manas Suresh Salian | CS 5610-09 |
| Shriya Mandala | CS 5610-09 |

## What it does

- Sign up as faculty or as a student. Faculty see the courses they created; students see the courses they enrolled in and can browse all courses to enroll.
- Faculty edit course content. Students see the same pages read only.
- Faculty create, edit, preview, publish, sort, copy, and delete quizzes. Each quiz has the settings from the project document (quiz type, assignment group, shuffle answers, time limit, attempts, show correct answers, access code, one question at a time, webcam required, lock questions after answering, and the due, available, and until dates).
- Questions can be multiple choice, true or false, or fill in the blank, and every question uses a rich text editor.
- Students take published quizzes inside their availability window, and the server grades and stores every attempt. They can see their last attempt with each answer marked correct or incorrect, and retake the quiz while attempts remain.

## Demo accounts

| Role | Username | Password |
|---|---|---|
| Faculty | dr_okafor | launchpad42 |
| Student | cadet_mira | perigee9 |
| Student | cadet_tomas | apogee7 |

The course accounts from the book (for example nick_fury and iron_man) also work. The server runs on a free plan and sleeps when idle, so the first request can take up to a minute.

## Tech stack

Next.js (App Router) with React and TypeScript, Tailwind CSS, Zustand for client state, axios with session cookies, TipTap for rich text, and DOMPurify to sanitize rich text before it is shown. The API is a Node.js and Express server with MongoDB through Mongoose (see the server repository).

## Run it locally

1. Start the server first (see the server README), so the API runs on http://localhost:4000.
2. Create `.env.development` in this folder with one line: `NEXT_PUBLIC_HTTP_SERVER=http://localhost:4000`
3. Install and run:

```
npm install
npm run dev
```

4. Open http://localhost:3000.

## How it is deployed

The client runs on Vercel and the API on Render. In production the browser sends every API call to the Vercel site, and `next.config.ts` forwards `/api` to Render, so signing in works on phones and in Safari. The Vercel project has two settings:

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_HTTP_SERVER` | the site's own address, https://kambaz-quizzes-client-kohl.vercel.app |
| `API_PROXY_TARGET` | the Render server, https://kambaz-quizzes-server-qyld.onrender.com |

## Where the quiz code lives

| Path | What it holds |
|---|---|
| `app/(kambaz)/courses/[cid]/quizzes/page.tsx` | Quiz list, with publishing, sorting, copying, and deleting |
| `app/(kambaz)/courses/[cid]/quizzes/[qid]/page.tsx` | Quiz details for faculty and the start screen for students |
| `app/(kambaz)/courses/[cid]/quizzes/[qid]/edit/` | Details editor and questions editor |
| `app/(kambaz)/courses/[cid]/quizzes/[qid]/preview/` | Faculty preview |
| `app/(kambaz)/courses/[cid]/quizzes/[qid]/take/` | Taking a quiz |
| `app/(kambaz)/courses/[cid]/quizzes/[qid]/results/` | A student's last attempt |
| `app/(kambaz)/courses/[cid]/quizzes/client.ts`, `types.ts`, `dates.ts`, `paths.ts` | API calls, shared types, date rules, and screen addresses |
| `PROJECT_CHECKLIST.md` | Every requirement from the project document, used for testing |
