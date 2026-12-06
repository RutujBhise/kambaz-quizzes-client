# Kambaz Quizzes: Design and User Guide

CS 5610 Web Development, Northeastern University, Fall 2026

**Team:** Rutuj Rajesh Bhise, Manas Suresh Salian, and Shriya Mandala (CS 5610-09)
**Live site:** https://kambaz-quizzes-client-kohl.vercel.app
**Repositories:** [client](https://github.com/RutujBhise/kambaz-quizzes-client) and [server](https://github.com/RutujBhise/kambaz-quizzes-server)

## 1. Goals

Over the semester we built Kambaz, a learning management system modeled on Canvas. Our final project adds a Quizzes section, and we set four goals for it.

1. **Faculty can build a real quiz.** That means three question types, every setting in the project document, a preview that grades like the real thing, and publishing control.
2. **Students cannot cheat through the browser.** A student's browser never receives the correct answers or the access code, and every rule (attempts, dates, access code) is checked on the server.
3. **Results are kept.** Each attempt is stored per student, so a student can leave and come back to see when they took a quiz, their score, and what they answered.
4. **Roles mean something everywhere.** Faculty edit; students take. That holds across the whole site, not only on the quiz pages.

## 2. Architecture

Kambaz is two applications that talk over HTTP.

| Layer | Technology | Hosted on |
|---|---|---|
| Client | Next.js (App Router), React, TypeScript, Tailwind CSS, Zustand | Vercel |
| API | Node.js, Express, express-session | Render |
| Database | MongoDB through Mongoose | MongoDB Atlas |

The browser loads pages from Vercel and sends every API call to that same site with axios. Vercel forwards anything under `/api` to the Express server on Render (a rewrite in `next.config.ts`), so to the browser the whole app is one site. That matters for signing in: the session cookie stays an ordinary same-site cookie, which phones, Safari, and private windows all accept. Our first deployment called Render directly from the browser, and sign in silently failed on phones because they block cookies shared between two sites; routing through Vercel fixed it. The API checks who is signed in from the session, applies the rules, and reads or writes MongoDB. When developing locally, the client calls the server on localhost:4000 directly.

Inside the client, each quiz screen is its own route under `courses/[cid]/quizzes`. Four shared files keep the screens consistent: `types.ts` describes a quiz, a question, and an attempt; `client.ts` holds every API call; `dates.ts` holds the availability rules and date conversions; and `paths.ts` holds every screen address, so links between screens never drift apart.

## 3. Data model

**Quiz.** One document per quiz, with its course, title, rich text description, every setting from the project document, its three dates, a published flag, and its questions.

**Question.** Questions are stored inside their quiz. Each has a title, points, rich text, and a type:

- *Multiple choice:* a list of choices, exactly one marked correct.
- *True or false:* which of the two is correct.
- *Fill in the blank:* a list of accepted answers, compared without regard to case unless the faculty member asks for exact capitalization.

**Attempt.** One document per submitted attempt: the quiz, the student, the attempt number, each answer with whether it was correct and the points it earned, the total score, and when it started and was submitted.

We embedded questions in the quiz because they are always read and saved together with it and never exist on their own, so one save replaces the whole question list at once. Attempts get their own collection because they grow with every student and every retake, and we look them up by student and quiz.

A quiz's points are never stored. The server adds up the question points each time it sends a quiz, so the total can never go out of date.

## 4. Design decisions

**Roles are checked on the screen and on the server.** A small `useRole` hook and a `FacultyOnly` wrapper hide editing controls from students on the Dashboard, Modules, Assignments, People, Home, and quiz pages, so students see the same pages read only. On the server, every quiz route that creates or changes a quiz checks the role too. The older course routes from the assignments rely on the screens alone, which section 7 lists as a next step.

**Taking a quiz is one component.** The same quiz taker runs the faculty preview and the student quiz, so faculty see exactly what students will see. It applies the quiz settings while the student works: one question at a time with Previous and Next, locking each question once the student moves on, the countdown timer that submits the quiz when time runs out, and a warning before submitting with unanswered questions. Answers stay in the browser until Submit, so a student never leaves a half-graded attempt behind.

**The server grades and protects every quiz.** Grading lives in one file on the server, and both student attempts and the faculty preview use it, so a preview score always matches a real one; the preview simply never saves. Before a quiz reaches a student, the server removes which answers are correct and the access code, and shuffles the choices when Shuffle Answers is on. Every submission is checked again: the quiz must be published and open, the access code must match, and the student must have attempts left.

**Quiz details and questions save separately.** The Details tab saves only the quiz settings and the Questions tab saves only the questions. If both tabs saved the whole quiz, editing details in one tab could quietly overwrite questions added in the other. The editor starts from the defaults in the project document (for example a 20 minute time limit and one question at a time), and Save and Save and Publish are separate buttons, so nobody publishes by accident.

**Questions are checked before they are kept.** The questions editor will not keep a question that cannot be graded: a multiple choice question needs at least two filled-in answers with exactly one marked correct, and a fill in the blank question needs at least one accepted answer. Edits stay local until Update Question, and Cancel throws them away, so a half-written question never reaches the quiz. Changing a question's type keeps its title, points, and text, and fill in the blank answers match without regard to case unless the faculty member asks for exact capitalization.

**The quiz list shows what the server enforces.** The list uses the same availability rule as the server, so what a student reads there (Available, Closed, or Not available until a date) matches what the server will accept. The project document says a quiz is Closed after the Available date; we read that as a typo for the Until date, because otherwise a quiz would close the moment it opened, and that matches Canvas. Unpublished quizzes never reach students at all, because the server leaves them out rather than the screen hiding them.

**Shared pieces instead of copies.** The rich text editor is used for quiz descriptions and every question. The quiz taker is shared by the preview and the student quiz, and the answer review, with green checks and red crosses, is shared by the preview results and the student results. Rich text is sanitized with DOMPurify in the browser before it is shown, so a quiz can never run a script.

**Dates are stored in UTC.** The date pickers in the browser work in local time, so the client converts to and from UTC at the edges. A quiz therefore opens and closes at the same moment for everyone.

**Accessibility and phones.** Every field has a label, the quiz menu works from the keyboard and closes with Escape, correct and incorrect answers show an icon and a word instead of color alone, and status messages are announced to screen readers. On phones, a bar across the top replaces the sidebar, and the menu button beside the course name opens the course menu.

**How we worked.** We kept the team project in its own two repositories, started from the latest assignment with its history. After the first setup, each screen got its own branch and pull request, so a teammate reviewed it before it reached the live site, and Vercel and Render redeploy on every merge.

## 5. User guide

### Getting in

Open the live site and choose **Sign in to Kambaz** or **Create an account**. When signing up, pick **Student** or **Faculty**. The landing page lists demo accounts:

| Role | Username | Password |
|---|---|---|
| Faculty | dr_okafor | launchpad42 |
| Student | cadet_mira | perigee9 |
| Student | cadet_tomas | apogee7 |

The server sleeps when idle, so the first sign in can take up to a minute. The site works on laptops and phones.

### For faculty

1. **Open a course.** The Dashboard shows the courses you teach. Create a new one with the form at the top.
2. **Create a quiz.** Open **Quizzes** and click **+ Quiz**. A quiz named Unnamed Quiz opens in the editor.
3. **Set the details.** On the **Details** tab, set the title, instructions, quiz type, assignment group, options, access code, and dates. **Save** opens the quiz summary, **Save and Publish** publishes it and returns to the list, and **Cancel** returns without saving.
4. **Add questions.** On the **Questions** tab, click **New Question**, choose a type, write the question, set its points, fill in the answers, and click **Update Question**. **Save** keeps the questions without publishing.
5. **Preview.** From the quiz summary, click **Preview** to take the quiz as a student would. You see your score and which answers were wrong, and nothing is saved. **Edit Quiz** takes you back to the questions.
6. **Publish.** In the quiz list, the gray symbol means unpublished and the green check means published. Click it to switch. Students only see published quizzes.
7. **Manage.** The menu with three dots on each quiz lets you edit, delete, publish or unpublish, sort the list by name, due date, or available date, or copy the quiz into another course.

### For students

1. **Enroll.** On the Dashboard, click **Browse all courses**, then **Enroll** on a course. It now appears under My Courses.
2. **Find a quiz.** Open the course, then **Quizzes**. Each quiz shows whether it is available, its due date, points, number of questions, and your last score.
3. **Take it.** Open the quiz and click **Start Quiz**. Enter the access code if the quiz has one. Depending on the settings you see one question at a time or all of them, a timer may count down, and questions may lock once you move on. **Submit Quiz** sends your answers. When time runs out, the quiz submits itself.
4. **See your results.** Your last attempt shows your score, when you submitted it, and every answer with a green check or a red cross. Correct answers appear when the quiz allows it. If you have attempts left, **Take the quiz again** is offered. Answers cannot be changed after you submit.

## 6. Who built what

Each of us owned one slice of the project from start to finish, reviewed the others' pull requests, and tested screens we did not build.

- **Rutuj Rajesh Bhise** built the server side of quizzes: the quiz and attempt API, grading on the server, and the rules that keep answers away from students. On the client he built the quiz list and the results screen with its answer review, and he deployed the project on Vercel, Render, and Atlas, including the change that made signing in work on phones.
- **Manas Suresh Salian** built everything that depends on who is signed in: choosing a role at sign up, the Dashboard for faculty and students with enrolling, and read-only course pages for students. He also built the quiz details screen, the details editor with every quiz setting, the rich text editor used across the quiz pages, and the menus that work on phones.
- **Shriya Mandala** built how quizzes are written and taken: the questions editor for multiple choice, true or false, and fill in the blank questions, with checks that stop a question from being kept until it can be graded. She also built the quiz taker behind both the faculty preview and the student quiz, with access codes, one question at a time, locking, and the timer that submits the quiz.

## 7. Limits and next steps

- **Webcam Required** is shown to students as a notice. The site does not turn a camera on.
- **The time limit** runs in the browser. The server records when an attempt started and when it was submitted, so a later version could reject late submissions.
- **Course routes from the assignments** (courses, modules, assignments, and people) hide editing from students on the screens but do not check the role on the server yet. Adding the same check the quiz routes use would close that gap.
- **The free server** sleeps when idle, which makes the first request slow.
- **Grading** is all or nothing per question. Partial credit and question banks would be natural next additions.
