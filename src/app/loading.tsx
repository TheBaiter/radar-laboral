import { AppShell } from "@/components/app-shell";
import { PageFrame, PageSkeleton } from "@/components/ui";

export default function Loading() {
  return <AppShell><PageFrame className="feed"><PageSkeleton /></PageFrame></AppShell>;
}
