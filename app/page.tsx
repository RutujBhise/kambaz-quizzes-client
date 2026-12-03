import "./(kambaz)/kambaz.css";
import Link from "next/link";

export default function Landing() {
  return (
    <main id="wd-landing" className="mx-auto max-w-2xl p-6 font-sans">
      <h1 className="mb-2 text-4xl font-bold text-red-700">Kambaz Quizzes</h1>
      <p className="mb-6 text-lg text-neutral-800">
        Our final project for CS 5610 Web Development: Kambaz, our learning management system, extended
        with quizzes that faculty build and students take.
      </p>
      <ul className="space-y-3 text-lg">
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
    </main>
  );
}
