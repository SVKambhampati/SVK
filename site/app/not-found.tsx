import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found · Shreyas Kambhampati" };

export default function NotFound() {
  return (
    <main className="not-found">
      <p className="eyebrow">404</p>
      <h1 className="serif">This page isn’t here.</h1>
      <p className="body">The link may be mistyped, or the page has moved.</p>
      <Link href="/" className="link">Back to the homepage →</Link>
    </main>
  );
}
