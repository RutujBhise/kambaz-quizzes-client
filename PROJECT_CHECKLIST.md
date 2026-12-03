# Kambaz Quizzes Requirements Checklist

Every requirement from the project document. Tick a box only after testing it on the deployed
site, and have a teammate test it too.

## Deliverables
- [ ] Landing page deployed (Vercel counts as "Netlify or equivalent"); its URL is what we submit
- [ ] Landing page links to a page with every member's full name and section
- [ ] That page links to the front end GitHub repository
- [ ] That page links to the server GitHub repository
- [ ] Server deployed on Render with MongoDB Atlas; client points to it

## Authentication and authorization
- [ ] Multiple simultaneous users can sign up, sign in, and edit their profile
- [ ] Sign up has a role choice (Faculty or Student)
- [ ] Faculty can create, edit, preview, and delete quizzes
- [ ] Students can only view the quiz list, take a quiz, and see their final grade (no edit controls anywhere)

## Courses per user
- [ ] Faculty Dashboard shows only courses they created
- [ ] Student Dashboard shows only courses they are enrolled in (empty at first)
- [ ] Students can open a list of all courses and enroll; enrolled courses then appear on the Dashboard
- [ ] Clicking a course opens its Home screen
- [ ] Faculty can edit course content; students cannot (Dashboard, Modules, Assignments, People)

## Quiz list screen
- [ ] Shows the quizzes of the current course; another course shows a different list
- [ ] Empty by default, with a message to click + Quiz
- [ ] + Quiz creates a quiz with a default name and opens the details editor
- [ ] Context menu (3 dots): Edit (to Quiz Details), Delete (stay on list), Publish / Unpublish
- [ ] Context menu: Sort by name, due date, or available date
- [ ] Context menu: Copy to another course (optional)
- [ ] New quizzes are unpublished (🚫) and hidden from students
- [ ] Clicking 🚫 publishes (✅) and clicking ✅ unpublishes
- [ ] Clicking the title opens Quiz Details
- [ ] Under each title: availability, due date, points, number of questions
- [ ] Availability: "Closed" after the until date, "Available" between available and until, "Not available until <date>" before
      (the document says "after Available Date" for Closed; we read it as the until date, which matches Canvas)
- [ ] Students also see their score from the last attempt

## Quiz details screen
- [ ] Faculty see the summary: Quiz Type, Points, Assignment Group, Shuffle Answers, Time Limit, Multiple Attempts,
      How Many Attempts, Show Correct Answers, Access Code, One Question at a Time, Webcam Required,
      Lock Questions After Answering, Due, Available, Until
- [ ] Preview button opens Quiz Preview; Edit button opens the editor
- [ ] Students see a Start Quiz button (plus attempts left and their last score)

## Quiz details editor
- [ ] Two tabs: Details (default) and Questions, each navigating to its screen
- [ ] Title, Description (rich text editor)
- [ ] Quiz Type (Graded Quiz default, Practice Quiz, Graded Survey, Ungraded Survey)
- [ ] Points shown as the sum of question points
- [ ] Assignment Group (Quizzes default, Exams, Assignments, Project)
- [ ] Shuffle Answers (Yes default), Time Limit (20 minutes default), Multiple Attempts (No default)
- [ ] How Many Attempts (1 default, editable when Multiple Attempts is Yes)
- [ ] Show Correct Answers, Access Code (blank default), One Question at a Time (Yes default)
- [ ] Webcam Required (No default), Lock Questions After Answering (No default)
- [ ] Due, Available from, Until dates
- [ ] Save saves and opens Quiz Details; Save and Publish saves, publishes, and opens the quiz list; Cancel opens the list without saving

## Quiz questions editor
- [ ] Lists the quiz's questions, empty at first
- [ ] New Question adds a multiple choice question at the bottom, shown in edit mode
- [ ] Edit button puts a question in edit mode; dropdown changes its type
- [ ] Points shows the sum of all question points
- [ ] Cancel discards edits; Save saves edits without publishing
- [ ] Multiple choice: title, points, question (rich text), choices you can add and remove, a radio marking the one correct choice
- [ ] True/false: title, points, question (rich text), true or false as the correct answer
- [ ] Fill in the blank: title, points, question (rich text), possible answers you can add and remove, matched case-insensitively

## Quiz preview
- [ ] Faculty take the quiz exactly as students see it
- [ ] After submitting, they see which questions were wrong and the score; answers are not stored
- [ ] No editing while previewing; an Edit Quiz button opens the questions editor

## Student attempts and scores
- [ ] Answers are stored per student; another student's answers are stored separately
- [ ] Students can come back and see when they took it, their score, and their answers from the last attempt
- [ ] Correct answers green / ✓, incorrect red / ✗
- [ ] Students cannot change answers after submitting
- [ ] They can retake only if Multiple Attempts is on, up to How Many Attempts; after that they cannot take it again
- [ ] Students only see the last attempt
- [ ] Quiz settings work while taking it: access code, one question at a time, lock after answering, shuffle answers, time limit
