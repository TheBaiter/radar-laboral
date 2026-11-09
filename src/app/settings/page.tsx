import { AppShell, PageTopbar } from "@/components/app-shell";
import { SettingsForm } from "@/components/settings-form";
import { PageFrame, PageHeader } from "@/components/ui";

export default function SettingsPage() {
  return <AppShell current="settings">
    <PageTopbar eyebrow="Configuración" />
    <PageFrame>
      <PageHeader eyebrow="Tu perfil de búsqueda" title="Decidí qué merece tu atención." description="Estos criterios alimentarán la puntuación de coincidencia y los próximos conectores." />
      <SettingsForm />
    </PageFrame>
  </AppShell>;
}
