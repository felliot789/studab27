import Workspace from "@/components/workspace";
import { loadDashboard } from "@/lib/storage";
import { projectDashboard } from "@/lib/dashboard-view";
export const dynamic = "force-dynamic";
export const metadata = { title: "Today" };
export default async function Page({ searchParams }: {
  searchParams: Promise<{ view?: string | string[] }>;
}) {
  const view = (await searchParams).view === "tasks" ? "briefing" : "today";
  return <Workspace view={view} initial={projectDashboard(await loadDashboard(), view)} />;
}
