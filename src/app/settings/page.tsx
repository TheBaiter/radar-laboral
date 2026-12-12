import { connection } from "next/server";
import { AppShell, PageTopbar } from "@/components/app-shell";
import { ButtonLink, DataOriginNotice, PageFrame, PageHeader } from "@/components/ui";
import { getJobsWithOrigin } from "@/lib/jobs/repository";

export const instant = false;

export default async function SettingsPage() {
  await connection();
  const { origin } = await getJobsWithOrigin();
  return <AppShell current="settings">
    <PageTopbar eyebrow="Configuración" />
    <PageFrame>
      <DataOriginNotice origin={origin} />
      <PageHeader eyebrow="Catálogo local" title="Importar ofertas" description="El agente externo investiga y elige las ofertas. Radar valida el archivo y guarda los datos en este equipo." />
      <section className="surface-card space-y-4 p-6 text-[13px] leading-6">
        <h2 className="text-[17px] font-semibold">Desde la terminal del proyecto</h2>
        <p>Validá el lote antes de guardarlo. Reemplazá la ruta de ejemplo por la de tu archivo.</p>
        <pre className="rounded-xl bg-[#193936] p-4 text-[12px] text-[#d9f0e9]"><code>{`npm run --silent radar -- validate data/agent-staging/ofertas.json
npm run --silent radar -- save data/agent-staging/ofertas.json
npm run --silent radar -- stats`}</code></pre>
        <p>Las ofertas se actualizan al cambiar el archivo local. Las cerradas, vencidas o sin verificar durante 30 días se conservan en Históricas.</p>
        <ButtonLink href="/runs">Ver importaciones</ButtonLink>
      </section>
    </PageFrame>
  </AppShell>;
}
