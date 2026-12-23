// Prepara los productos para la página y para el pago: cada versión se vende con su propio código y precio.
import { productos as lista } from "./productos.mjs";

const corto = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const productos = lista.map((p) => {
  const versiones = p.versiones.map(([nombre, precio, estado]) => ({ id: nombre ? `${p.id}.${corto(nombre)}` : p.id, nombre, precio, disponible: estado !== "agotada" }));
  const hay = versiones.filter((v) => v.disponible);
  return { ...p, versiones, disponible: hay.length > 0, precio: Math.min(...(hay.length ? hay : versiones).map((v) => v.precio)) };
});

export const vendibles = productos.flatMap((p) => p.versiones.map((v) => ({ ...v, producto: p })));
