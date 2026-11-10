/**
 * Explains the manual collection contract without persisting a personal profile.
 * Technical query parameters are passed explicitly to the CLI and never trigger a run.
 */
export function SettingsForm() {
  return <div className="space-y-4">
    <section className="surface-card p-5">
      <h2 className="text-[15px] font-semibold">Consulta manual</h2>
      <p className="mt-2 text-[12px] leading-5 text-[var(--ink-muted)]">Radar Laboral no guarda CV ni perfiles personales. Cada recopilación recibe criterios técnicos explícitos y se ejecuta sólo cuando la iniciás.</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl bg-[var(--surface-soft)] p-4"><p className="text-[11px] font-bold text-[var(--foreground)]">Consulta</p><code className="mt-2 block overflow-x-auto text-[11px] text-[var(--signal-dark)]">--query &quot;Backend .NET&quot;</code><p className="mt-2 text-[11px] text-[var(--ink-muted)]">Texto que los conectores admiten como filtro puntual.</p></div>
        <div className="rounded-xl bg-[var(--surface-soft)] p-4"><p className="text-[11px] font-bold text-[var(--foreground)]">Límite</p><code className="mt-2 block overflow-x-auto text-[11px] text-[var(--signal-dark)]">--limit 25</code><p className="mt-2 text-[11px] text-[var(--ink-muted)]">Cantidad máxima solicitada por fuente en esa ejecución.</p></div>
      </div>
    </section>
    <section className="surface-card p-5" id="fuentes">
      <h2 className="text-[15px] font-semibold">Ejecutar desde el proyecto</h2>
      <p className="mt-2 text-[12px] leading-5 text-[var(--ink-muted)]">La pantalla no inicia búsquedas ni programa tareas. Con Supabase local configurado, la CLI guarda directamente las ofertas validadas y registra el historial técnico.</p>
      <code className="mt-4 block overflow-x-auto rounded-xl bg-[#193936] px-4 py-3 text-[11px] text-[#d9f0e9]">npm run collect -- --query &quot;Backend .NET&quot; --limit 25</code>
      <p className="mt-3 text-[11px] leading-5 text-[var(--ink-muted)]">Sin Supabase, la salida sólo informa el resultado y no afirma persistencia. El modo demo permanece separado del catálogo real.</p>
    </section>
  </div>;
}
