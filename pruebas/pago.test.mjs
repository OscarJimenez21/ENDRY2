// node --test pruebas/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { calcular, firmar, onRequestPost } from "../functions/api/pago.js";
import { onRequestGet } from "../functions/api/estado.js";

const catalogo = [{ id: "a", precio: 1000, disponible: true }, { id: "b", precio: 500, disponible: false }];
const envios = { activos: true, costo: 300 };

test("el total sale del catálogo, aunque el navegador mande otro precio", () => {
  assert.equal(calcular({ productos: [{ id: "a", n: 2, precio: 1 }] }, catalogo, envios), 2000);
  assert.equal(calcular({ productos: [{ id: "a", n: 1 }], entrega: "envio" }, catalogo, envios), 1300);
});
test("rechaza cantidades raras, productos agotados o inventados y envío sin costo", () => {
  for (const n of [0, -1, 1.5, 11, "2", null]) assert.throws(() => calcular({ productos: [{ id: "a", n }] }, catalogo, envios));
  for (const id of ["b", "x", undefined]) assert.throws(() => calcular({ productos: [{ id, n: 1 }] }, catalogo, envios));
  for (const p of [null, {}, { productos: [] }]) assert.throws(() => calcular(p, catalogo, envios));
  assert.throws(() => calcular({ productos: [{ id: "a", n: 1 }], entrega: "envio" }, catalogo, { activos: true, costo: null }));
});
test("la firma es SHA-256 de referencia, centavos, moneda y secreto", async () => {
  assert.equal(await firmar("TG-1", 200000, "COP", "secreto"), createHash("sha256").update("TG-1200000COPsecreto").digest("hex"));
});
test("no cobra mientras el pago en línea esté apagado o falten las llaves", async () => {
  const r = await onRequestPost({ request: new Request("https://x.co/api/pago", { method: "POST", body: "{}" }), env: {} });
  assert.equal(r.status, 503);
});
test("no consulta identificadores extraños", async () => {
  const r = await onRequestGet({ request: new Request("https://x.co/api/estado?id=../../x"), env: {} });
  assert.equal(r.status, 400);
});
