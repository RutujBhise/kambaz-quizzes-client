"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAccountContext } from "../AccountContext";
import * as client from "../client";

const field = "mb-2 w-full rounded border border-neutral-300 px-3 py-2";

type HttpError = { response?: { data?: { message?: string } } };

export default function Signup() {
  const [user, setUser] = useState({ username: "", password: "", role: "STUDENT" });
  const [error, setError] = useState("");
  const { setCurrentUser } = useAccountContext();
  const router = useRouter();

  const signup = async () => {
    if (!user.username || !user.password) {
      setError("Enter a username and a password.");
      return;
    }
    try {
      const current = await client.signup({
        ...user,
        firstName: "",
        lastName: "",
        email: "",
        loginId: "",
        section: "",
        totalActivity: "",
      } as { username: string; password: string });
      setCurrentUser(current);
      router.push("/account/profile");
    } catch (e) {
      setError((e as HttpError).response?.data?.message ?? "Unable to sign up.");
    }
  };

  return (
    <div id="wd-signup-screen" className="max-w-sm">
      <h1 className="mb-3 text-2xl font-semibold">Sign up</h1>
      {error && (
        <p id="wd-signup-error" role="alert" className="mb-2 rounded bg-red-100 px-3 py-2 text-red-800">
          {error}
        </p>
      )}
      <label htmlFor="wd-username" className="mb-1 block text-sm font-medium">
        Username
      </label>
      <input
        id="wd-username"
        placeholder="username"
        className={`wd-username ${field}`}
        value={user.username}
        onChange={(e) => setUser({ ...user, username: e.target.value })}
      />
      <label htmlFor="wd-password" className="mb-1 block text-sm font-medium">
        Password
      </label>
      <input
        id="wd-password"
        placeholder="password"
        type="password"
        className={`wd-password ${field}`}
        value={user.password}
        onChange={(e) => setUser({ ...user, password: e.target.value })}
      />
      <label htmlFor="wd-signup-role" className="mb-1 block text-sm font-medium">
        I am signing up as
      </label>
      <select
        id="wd-signup-role"
        className={field}
        value={user.role}
        onChange={(e) => setUser({ ...user, role: e.target.value })}
      >
        <option value="STUDENT">Student</option>
        <option value="FACULTY">Faculty</option>
      </select>
      <button
        type="button"
        onClick={signup}
        id="wd-signup-btn"
        className="mb-2 block w-full rounded border-0 bg-blue-600 px-3 py-2 text-center text-white"
      >
        Sign up
      </button>
      <Link href="/account/signin" id="wd-signin-link">
        Sign in
      </Link>
    </div>
  );
}
