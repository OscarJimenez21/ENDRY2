// Consulta en Wompi el estado real de un pago.
export async function onRequestGet({ request, env }) {
  const responder = (datos, status = 200) => new Response(JSON.stringify(datos), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  const id = new URL(request.url).searchParams.get("id") || "";
  if (!/^[\w-]{5,80}$/.test(id)) return responder({ error: "Pago no válido." }, 400);
  const servidor = env.WOMPI_PUBLICA?.startsWith("pub_prod_") ? "production" : "sandbox";
  try {
    const r = await fetch(`https://${servidor}.wompi.co/v1/transactions/${id}`);
    if (!r.ok) return responder({ error: "Pago no encontrado." }, 404);
    const { data } = await r.json();
    return responder({ estado: data.status, referencia: data.reference, total: data.amount_in_cents / 100 });
  } catch {
    return responder({ error: "La pasarela no respondió." }, 502);
  }
}
