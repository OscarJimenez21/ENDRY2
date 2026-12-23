# Papelería de Tecnology Glass

Los archivos para imprimir están en `imprimir/`.

| Archivo | Medida final | Papel recomendado |
| --- | --- | --- |
| `tarjeta-presentacion.pdf` | 9 × 5 cm, dos caras | Propalcote de 300 g, laminado mate |
| `sticker-redondo-5cm.pdf` y `sticker-redondo-7cm.pdf` | 5 y 7 cm | Vinilo adhesivo laminado |
| `sticker-cuadrado-5cm.pdf` | 5 × 5 cm, esquinas redondeadas | Vinilo adhesivo laminado |
| `sello-garantia-2cm.pdf` | 2 cm | Vinilo destructible, para que se rompa al retirarlo |
| `pliego-carta-*.pdf` | Hoja carta | Papel adhesivo, para imprimir y recortar |

Para la imprenta: los PDF incluyen sangrado (3 mm en la tarjeta, 2 mm en los stickers y 1,5 mm en el sello). La línea magenta marca el corte y no se imprime. Los pliegos se imprimen al 100 %.

La tarjeta dice "Borrador" mientras falten datos. Para terminarla: llena `datos.json`, deja `pendiente` como `[]` y ejecuta `python3 marca/generar.py`.
