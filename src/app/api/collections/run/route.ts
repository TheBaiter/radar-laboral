/** Retired entry point: stale clients cannot trigger collection or persistence. */
export function POST() {
  return Response.json({ error: "La recopilación interna se retiró. Usá el CLI para importar ofertas." }, { status: 410 });
}
