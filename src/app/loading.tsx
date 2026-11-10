import { AppShell, PageTopbar } from "@/components/app-shell";
import { PageFrame, PageSkeleton } from "@/components/ui";

export default function Loading() {
  return <AppShell current="dashboard"><PageTopbar eyebrow="Cargando" /><PageFrame><PageSkeleton /></PageFrame></AppShell>;
}
