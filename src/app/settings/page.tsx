import { AppShell, PageTopbar } from "@/components/app-shell";
import { SettingsForm } from "@/components/settings-form";
import { PageFrame, PageHeader } from "@/components/ui";

export default function SettingsPage() {
  return <AppShell current="settings">
    <PageTopbar eyebrow="Configuración" />
    <PageFrame>
      <PageHeader eyebrow="Parámetros de recopilación" title="Consultas manuales y transparentes." description="Guardá criterios técnicos en este navegador y ejecutá una búsqueda sólo con una acción explícita." />
      <SettingsForm />
    </PageFrame>
  </AppShell>;
}
