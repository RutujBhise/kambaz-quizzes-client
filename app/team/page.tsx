import "../(kambaz)/kambaz.css";
import Link from "next/link";
import { REPOS, TEAM } from "./team";

export default function TeamPage() {
  return (
    <main id="wd-team" className="mx-auto max-w-2xl p-6 font-sans">
      <h1 className="mb-4 text-3xl font-bold">Kambaz Quizzes Team</h1>
      <h2 className="mb-2 text-xl font-semibold">Members</h2>
      <ul className="mb-6 list-disc pl-6">
        {TEAM.map((member) => (
          <li key={member.name}>
            {member.name}, {member.section}
          </li>
        ))}
      </ul>
      <h2 className="mb-2 text-xl font-semibold">Repositories</h2>
      <ul className="mb-6 list-disc pl-6">
        <li>
          Front end:{" "}
          <a id="wd-team-client-repo" href={REPOS.client} className="text-red-700 underline">
            {REPOS.client}
          </a>
        </li>
        <li>
          Server:{" "}
          <a id="wd-team-server-repo" href={REPOS.server} className="text-red-700 underline">
            {REPOS.server}
          </a>
        </li>
      </ul>
      <h2 className="mb-2 text-xl font-semibold">Documentation</h2>
      <ul className="mb-6 list-disc pl-6">
        <li>
          <a id="wd-team-guide" href="https://github.com/RutujBhise/kambaz-quizzes-client/blob/main/docs/DESIGN_AND_USER_GUIDE.md" className="text-red-700 underline">
            Design and user guide
          </a>
          : goals, architecture, design decisions, a user guide for faculty and students, and who built what
        </li>
      </ul>
      <Link href="/" className="text-red-700 underline">
        Back to the landing page
      </Link>
    </main>
  );
}
