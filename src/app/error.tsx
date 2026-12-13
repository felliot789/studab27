"use client";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main className="recovery-page"><BrandLogo /><h1>Workspace unavailable</h1><p>The workspace couldn’t load. Existing vault files have been preserved. Try again, or return to Today.</p><button className="button primary" onClick={reset}>Try again</button><Link className="text-button" href="/">Back to Today</Link></main>;
}
