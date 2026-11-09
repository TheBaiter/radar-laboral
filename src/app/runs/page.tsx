import { AppShell, PageTopbar } from "@/components/app-shell";
import { ButtonLink, DataOriginNotice, EmptyState, PageFrame, PageHeader } from "@/components/ui";
import { getJobsWithOrigin } from "@/lib/jobs/repository";

export default async function RunsPage() {
  const { origin } = await getJobsWithOrigin();
  return <AppShell current="runs">
    <PageTopbar eyebrow="Ejecuciones" />
    <PageFrame>
      <DataOriginNotice origin={origin} />
      <PageHeader eyebrow="Historial" title="Qué pasó en cada pasada." description="La recopilación local registrará duración, resultados y errores por proveedor cuando se ejecute con persistencia configurada." />
      <EmptyState title="Todavía no hay ejecuciones registradas" description="El historial se conectará a la tabla source_runs cuando Supabase esté configurado. La vista no inventa resultados de producción." action={<ButtonLink href="/settings#fuentes">Abrir configuración</ButtonLink>} />
    </PageFrame>
  </AppShell>;
}
