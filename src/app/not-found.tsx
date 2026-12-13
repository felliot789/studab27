import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
export default function NotFound() {
  return <main className="recovery-page"><BrandLogo /><h1>Page not found</h1><p>The requested page does not exist. Check the link or return to the tracker.</p><Link className="button primary" href="/scholarships">Find a scholarship</Link><Link className="text-button" href="/">Back to Today</Link></main>;
}
