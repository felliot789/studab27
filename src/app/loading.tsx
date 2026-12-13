import { BrandLogo } from "@/components/brand-logo";

export default function Loading() { return <main className="loading-shell" aria-busy="true"><BrandLogo alt="" /><div className="skeleton" /><div className="skeleton" /><p>Loading…</p></main>; }
