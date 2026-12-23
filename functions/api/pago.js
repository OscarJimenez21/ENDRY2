// Prepara un pago con Wompi (Web Checkout). Corre en el servidor (Cloudflare Pages).
// El total se calcula aquí con datos/productos.mjs: el navegador no puede cambiarlo.
//
// Variables que deben existir en Cloudflare, nunca en este repositorio:
//   WOMPI_PUBLICA     llave pública (pub_test_... o pub_prod_...)
//   WOMPI_INTEGRIDAD  secreto de integridad
import { tienda } from "../../datos/tienda.mjs";
import { productos } from "../../datos/productos.mjs";

const responder = (datos, status = 200) => new Response(JSON.stringify(datos), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

export const calcular = (pedido, catalogo = productos, envios = tienda.envios) => {
  if (!Array.isArray(pedido?.productos) || !pedido.productos.length || pedido.productos.length > 50) throw new Error("El carrito está vacío.");
  let total = 0;
  for (const { id, n } of pedido.productos) {
    const p = catalogo.find((x) => x.id === id && x.disponible);
    if (!p) throw new Error("Un producto del carrito ya no está disponible. Vuelve a la tienda para revisarlo.");
    if (!Number.isInteger(n) || n < 1 || n > 10) throw new Error("La cantidad de cada producto debe estar entre 1 y 10.");
    total += p.precio * n;
  }
  if (pedido.entrega === "envio") {
    if (!envios.activos || !Number.isInteger(envios.costo)) throw new Error("El envío se confirma por WhatsApp antes de pagar.");
    total += envios.costo;
  }
  return total;
};

export const firmar = async (referencia, centavos, moneda, secreto) => {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${referencia}${centavos}${moneda}${secreto}`));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
};

const corto = (t, n) => String(t ?? "").trim().slice(0, n);

export async function onRequestPost({ request, env }) {
  if (!tienda.pagoEnLinea || !tienda.preciosConfirmados || !env.WOMPI_PUBLICA || !env.WOMPI_INTEGRIDAD) return responder({ error: "El pago en línea todavía no está activo. Acuerda el pago por WhatsApp." }, 503);
  let pedido, total;
  try { pedido = await request.json(); } catch { return responder({ error: "No pudimos leer el pedido." }, 400); }
  try { total = calcular(pedido); } catch (e) { return responder({ error: e.message }, 400); }

  const referencia = `TG-${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 8)}`.toUpperCase();
  const centavos = total * 100;
  const campos = {
    "public-key": env.WOMPI_PUBLICA,
    currency: "COP",
    "amount-in-cents": centavos,
    reference: referencia,
    "signature:integrity": await firmar(referencia, centavos, "COP", env.WOMPI_INTEGRIDAD),
    "redirect-url": new URL("/pago.html", request.url).href,
    "customer-data:email": corto(pedido.correo, 120),
    "customer-data:full-name": corto(pedido.nombre, 120),
    "customer-data:phone-number": corto(pedido.celular, 15),
    "customer-data:phone-number-prefix": "+57",
  };
  return responder({ destino: "https://checkout.wompi.co/p/", referencia, campos });
}
