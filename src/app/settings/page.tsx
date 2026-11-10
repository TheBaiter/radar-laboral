import { AppShell, PageTopbar } from "@/components/app-shell";
import { SettingsForm } from "@/components/settings-form";
import { PageFrame, PageHeader } from "@/components/ui";

export default function SettingsPage() {
  return <AppShell current="settings">
    <PageTopbar eyebrow="Configuración" />
    <PageFrame>
      <PageHeader eyebrow="Parámetros de recopilación" title="Consultas manuales y transparentes." description="Definí query y límite en cada ejecución; la pantalla no guarda perfiles ni inicia búsquedas por su cuenta." />
      <SettingsForm />
    </PageFrame>
  </AppShell>;
}
