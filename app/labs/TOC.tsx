"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;

const LINKS = [
  { href: "/labs", id: "wd-home-link", label: "Home", match: (p: string) => p === "/labs" },
  { href: "/labs/lab1", id: "wd-lab1-link", label: "Lab 1", match: (p: string) => p.startsWith("/labs/lab1") },
  { href: "/labs/lab2", id: "wd-lab2-link", label: "Lab 2", match: (p: string) => p.startsWith("/labs/lab2") },
  { href: "/labs/lab3", id: "wd-lab3-link", label: "Lab 3", match: (p: string) => p.startsWith("/labs/lab3") },
  { href: "/labs/lab4", id: "wd-lab4-toc-link", label: "Lab 4", match: (p: string) => p.startsWith("/labs/lab4") },
  { href: "/labs/lab5", id: "wd-lab5-toc-link", label: "Lab 5", match: (p: string) => p.startsWith("/labs/lab5") },
  { href: "/labs/lab6", id: "wd-lab6-toc-link", label: "Lab 6", match: (p: string) => p.startsWith("/labs/lab6") },
  { href: "/", id: "wd-kambaz-link", label: "Kambaz", match: () => false },
  { href: "/book/ch1", id: "wd-toc-book-link", label: "Chapter 1", match: () => false },
  { href: "https://kambaz.dev/book/ch3", id: "wd-book-ch3-link", label: "Book Ch3", match: () => false },
] as const;

const activeStyle = {
  backgroundColor: "#2563eb",
  color: "white",
  borderRadius: "4px",
  padding: "2px 8px",
  textDecoration: "none",
};

export default function TOC() {
  const pathname = usePathname() ?? "";
  return (
    <ul>
      <li>Rutuj Bhise: from AI workflows to full-stack apps</li>
      {LINKS.map((link) => {
        const active = link.match(pathname);
        return (
          <li key={link.id}>
            <Link
              href={link.href}
              id={link.id}
              style={active ? activeStyle : undefined}
              aria-current={active ? "page" : undefined}
            >
              {link.label}
            </Link>
          </li>
        );
      })}
      <li>
        <a
          href="https://github.com/RutujBhise/webdev-server"
          id="wd-server-github"
          target="_blank"
          rel="noreferrer"
        >
          Server repo
        </a>
      </li>
      <li>
        <a href={HTTP_SERVER} id="wd-server-link" target="_blank" rel="noreferrer">
          Server
        </a>
      </li>
    </ul>
  );
}
