"use client";

import { AiOutlineDashboard } from "react-icons/ai";
import { IoCalendarOutline } from "react-icons/io5";
import { LiaBookSolid } from "react-icons/lia";
import { FaInbox, FaRegCircleUser, FaFlask } from "react-icons/fa6";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { label: "Dashboard", path: "/dashboard", icon: AiOutlineDashboard },
  { label: "Courses", path: "/dashboard", icon: LiaBookSolid },
  { label: "Calendar", path: "/calendar", icon: IoCalendarOutline },
  { label: "Inbox", path: "/inbox", icon: FaInbox },
  { label: "Labs", path: "/labs", icon: FaFlask },
  { label: "History", path: "/history", icon: IoCalendarOutline },
] as const;

export default function KambazNavigation() {
  const pathname = usePathname() ?? "";
  const accountActive = pathname.includes("/account");

  const mobileItems = [
    { label: "Account", path: "/account", icon: FaRegCircleUser, active: accountActive },
    ...LINKS.map((link) => ({
      label: link.label,
      path: link.path,
      icon: link.icon,
      active: link.label === "Courses" ? pathname.includes("/courses") : pathname.includes(link.path),
    })),
  ];

  return (
    <>
    <nav
      id="wd-kambaz-navigation"
      className="fixed bottom-0 left-0 top-0 z-20 hidden w-[120px] bg-black md:block"
    >
      <a
        href="https://www.northeastern.edu/"
        id="wd-neu-link"
        target="_blank"
        rel="noreferrer"
        className="block bg-black py-3 text-center"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/NEU.png"
          width={75}
          height={75}
          alt="Northeastern University"
          className="mx-auto"
        />
      </a>
      <Link
        href="/account"
        id="wd-account-link"
        className={`block py-3 text-center text-sm no-underline ${
          accountActive ? "bg-white text-red-600" : "bg-black text-white"
        }`}
      >
        <FaRegCircleUser
          className={`inline-block text-3xl ${
            accountActive ? "text-red-600" : "text-white"
          }`}
        />{" "}
        <br />
        Account
      </Link>
      {LINKS.map((link) => {
        const active =
          link.label === "Courses"
            ? pathname.includes("/courses")
            : pathname.includes(link.path);
        const Icon = link.icon;
        return (
          <Link
            key={link.label}
            href={link.path}
            id={`wd-${link.label.toLowerCase()}-link`}
            className={`block py-3 text-center text-sm no-underline ${
              active ? "bg-white text-red-600" : "bg-black text-white"
            }`}
          >
            <Icon className="inline-block text-3xl text-red-500" /> <br />
            {link.label}
          </Link>
        );
      })}
    </nav>
    {/* On phones the sidebar is hidden, so the same links sit in a bar across the top. */}
    <nav
      id="wd-kambaz-mobile-navigation"
      aria-label="Kambaz"
      className="sticky top-0 z-30 flex overflow-x-auto bg-black md:hidden"
    >
      {mobileItems.map(({ label, path, icon: Icon, active }) => (
        <Link
          key={label}
          href={path}
          aria-current={active ? "page" : undefined}
          className={`flex min-w-[4.5rem] shrink-0 flex-col items-center gap-1 px-2 py-2 text-xs no-underline ${
            active ? "bg-white text-red-600" : "bg-black text-white"
          }`}
        >
          <Icon aria-hidden="true" className={`text-2xl ${label === "Account" && !active ? "text-white" : "text-red-500"}`} />
          {label}
        </Link>
      ))}
    </nav>
    </>
  );
}
