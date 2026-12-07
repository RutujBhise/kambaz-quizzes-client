import "./(kambaz)/kambaz.css";
import Link from "next/link";
import { REPOS, TEAM } from "./team/team";

const DEMO_ACCOUNTS = [
  { role: "Faculty", name: "Dr. Lyra Okafor", username: "dr_okafor", password: "launchpad42", courses: "Rocket Propulsion, Aerodynamics" },
  { role: "Student", name: "Mira Castellanos", username: "cadet_mira", password: "perigee9", courses: "Rocket Propulsion, Aerodynamics" },
  { role: "Student", name: "Tomas Ferreira", username: "cadet_tomas", password: "apogee7", courses: "Rocket Propulsion" },
];

const DEMO_QUIZZES = [
  { title: "Kestrel Launch Readiness Review", note: "one question at a time, 15 minutes, one attempt, answers shown right after submitting" },
  { title: "Nozzle Clinic: Field Notes", note: "access code KESTREL, three attempts, all questions on one page, 10 minutes" },
  { title: "Launch Commit Criteria (draft)", note: "unpublished, so only faculty can see it" },
];

export default function Landing() {
  return (
    <main id="wd-landing" className="mx-auto max-w-3xl p-6 font-sans">
      <h1 className="mb-2 text-4xl font-bold text-red-700">Kambaz Quizzes</h1>
      <p className="mb-6 text-lg text-neutral-800">
        Our final project for CS 5610 Web Development: Kambaz, our learning management system, extended
        with quizzes that faculty build and students take.
      </p>
      <section aria-labelledby="wd-landing-team-title" className="mb-6 rounded-lg border border-neutral-300 p-4">
        <h2 id="wd-landing-team-title" className="mb-2 text-xl font-semibold">
          Team
        </h2>
        <ul id="wd-landing-members" className="mb-3 list-disc pl-6">
          {TEAM.map((member) => (
            <li key={member.name}>
              {member.name}, {member.section}
            </li>
          ))}
        </ul>
        <p className="m-0">
          Front end repository:{" "}
          <a id="wd-landing-client-repo" href={REPOS.client} className="text-red-700 underline">
            {REPOS.client}
          </a>
        </p>
        <p className="m-0">
          Server repository:{" "}
          <a id="wd-landing-server-repo" href={REPOS.server} className="text-red-700 underline">
            {REPOS.server}
          </a>
        </p>
      </section>
      <ul className="mb-8 space-y-3 text-lg">
        <li>
          <Link id="wd-landing-team" href="/team" className="text-red-700 underline">
            Team members, sections, and GitHub repositories
          </Link>
        </li>
        <li>
          <Link id="wd-landing-signin" href="/account/signin" className="text-red-700 underline">
            Sign in to Kambaz
          </Link>
        </li>
        <li>
          <Link id="wd-landing-signup" href="/account/signup" className="text-red-700 underline">
            Create an account (faculty or student)
          </Link>
        </li>
      </ul>

      <section aria-labelledby="wd-demo-title" className="rounded-lg border border-neutral-300 p-4">
        <h2 id="wd-demo-title" className="mb-1 text-xl font-semibold">
          Try it: the Kestrel launch program
        </h2>
        <p className="mb-3 text-sm text-neutral-800">
          Dr. Okafor&rsquo;s cadets are preparing Kestrel, a small sounding rocket, and her quizzes in Rocket
          Propulsion follow their launch prep. Sign in as her to build and preview quizzes, or as a cadet to take them.
        </p>
        <div className="overflow-x-auto">
          <table id="wd-demo-accounts" className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-neutral-400">
                <th className="py-2 pr-3">Role</th>
                <th className="py-2 pr-3">Name</th>
                <th className="py-2 pr-3">Username</th>
                <th className="py-2 pr-3">Password</th>
                <th className="py-2">Courses</th>
              </tr>
            </thead>
            <tbody>
              {DEMO_ACCOUNTS.map((account) => (
                <tr key={account.username} className="border-b border-neutral-200">
                  <td className="py-2 pr-3">{account.role}</td>
                  <td className="py-2 pr-3">{account.name}</td>
                  <td className="py-2 pr-3 font-mono">{account.username}</td>
                  <td className="py-2 pr-3 font-mono">{account.password}</td>
                  <td className="py-2">{account.courses}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h3 className="mt-4 mb-1 text-base font-semibold">Quizzes in Rocket Propulsion</h3>
        <ul className="m-0 list-disc space-y-1 pl-6 text-sm text-neutral-800">
          {DEMO_QUIZZES.map((quiz) => (
            <li key={quiz.title}>
              <b>{quiz.title}</b>: {quiz.note}
            </li>
          ))}
        </ul>
        <p className="mt-2 mb-0 text-sm text-neutral-800">
          Aerodynamics has its own list, starting with <b>Glider Week: Lift and Drag</b>.
        </p>
        <p className="mt-3 mb-0 text-sm text-neutral-700">
          The server sleeps when nobody has used it for a while, so the first sign in can take up to a minute.
        </p>
      </section>
    </main>
  );
}
