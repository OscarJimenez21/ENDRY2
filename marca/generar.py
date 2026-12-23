#!/usr/bin/env python3
"""
Genera la papelería de Tecnology Glass lista para imprimir.

Uso:  python3 marca/generar.py
Lee   marca/datos.json y los logos de marca/recursos/
Crea  marca/imprimir/  (PDF para imprenta con sangrado y PNG a 300 dpi)

Necesita: Python 3 con 'segno' (pip install segno) y Node con Playwright
para convertir a PDF/PNG (marca/render.js).
"""
import base64, json, math, os, subprocess, sys
from pathlib import Path

import segno

BASE = Path(__file__).resolve().parent
OUT = BASE / "imprimir"
SRC = OUT / "fuentes"
DATOS = json.loads((BASE / "datos.json").read_text(encoding="utf-8"))

NAVY, BLUE, INK, MUTED = "#07142e", "#0b4fd8", "#0d1a33", "#51607a"
CUT = "#ff00ff"  # línea de corte (no se imprime: la imprenta la usa para troquelar)


def data_uri(path):
    return "data:image/jpeg;base64," + base64.b64encode(Path(path).read_bytes()).decode()


LOGO_SQ = data_uri(BASE / "recursos" / "logo-cuadrado.jpg")
LOGO_CI = data_uri(BASE / "recursos" / "logo-circulo.jpg")
# El logo circular ocupa casi toda la imagen (borde blanco de ~1,4 %).
CI_RATIO = 0.972


def esc(t):
    return str(t).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")


def svg(w, h, body, defs=""):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
            f'width="{w}mm" height="{h}mm" viewBox="0 0 {w} {h}">'
            f'<defs>{defs}</defs>{body}</svg>')


def circle_logo(cx, cy, r, clip_id):
    """Logo circular recortado en círculo, ajustado para que su disco tenga radio r."""
    size = 2 * r / CI_RATIO
    x, y = cx - size / 2, cy - size / 2
    defs = f'<clipPath id="{clip_id}"><circle cx="{cx}" cy="{cy}" r="{r}"/></clipPath>'
    body = f'<image href="{LOGO_CI}" x="{x:.3f}" y="{y:.3f}" width="{size:.3f}" height="{size:.3f}" clip-path="url(#{clip_id})" preserveAspectRatio="xMidYMid slice"/>'
    return defs, body


def circuits(w, h, color="rgba(95,208,255,.16)", sw=0.22):
    """Trazos de circuito finos en las esquinas, como en la página web."""
    p = [
        f"M0 {h*.22:.2f} H{w*.09:.2f} L{w*.13:.2f} {h*.32:.2f} H{w*.22:.2f}",
        f"M0 {h*.78:.2f} H{w*.12:.2f} L{w*.16:.2f} {h*.68:.2f} H{w*.24:.2f}",
        f"M{w:.2f} {h*.20:.2f} H{w*.88:.2f} L{w*.84:.2f} {h*.30:.2f} H{w*.76:.2f}",
        f"M{w:.2f} {h*.80:.2f} H{w*.91:.2f} L{w*.87:.2f} {h*.70:.2f} H{w*.78:.2f}",
    ]
    ends = [(w*.22, h*.32), (w*.24, h*.68), (w*.76, h*.30), (w*.78, h*.70)]
    lines = "".join(f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{sw}"/>' for d in p)
    dots = "".join(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{sw*3.2:.2f}" fill="none" stroke="{color}" stroke-width="{sw}"/>' for x, y in ends)
    return lines + dots


# Íconos de línea 24×24 (los mismos de la página)
ICON = {
    "chat": '<path d="M20.5 12a8.5 8.5 0 0 1-12.3 7.6L3.5 21l1.4-4.5A8.5 8.5 0 1 1 20.5 12z"/>',
    "pin": '<path d="M12 21.5s-7-6.1-7-11.7a7 7 0 0 1 14 0c0 5.6-7 11.7-7 11.7z"/><circle cx="12" cy="9.8" r="2.5"/>',
    "globe": '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.8 3.9 5.8 3.9 9s-1.3 6.2-3.9 9c-2.6-2.8-3.9-5.8-3.9-9S9.4 5.8 12 3z"/>',
    "instagram": '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6"/>',
    "facebook": '<path d="M14.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8.9v3h2.6V21"/>',
}


def icon(name, x, y, size, color):
    k = size / 24
    return (f'<g transform="translate({x:.3f} {y:.3f}) scale({k:.4f})" fill="none" stroke="{color}" '
            f'stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">{ICON[name]}</g>')


def qr_path(url, x, y, size):
    q = segno.make(url, error="m")
    m = list(q.matrix)
    n = len(m)
    k = size / n
    d = "".join(f"M{x + c*k:.3f} {y + r*k:.3f}h{k:.3f}v{k:.3f}h-{k:.3f}z"
                for r, row in enumerate(m) for c, v in enumerate(row) if v)
    return f'<path d="{d}" fill="{INK}"/>'


def borrador(w, h):
    if not DATOS.get("pendiente"):
        return ""
    x, y = B + 21, h - B - 6.6
    return (f'<g><rect x="{x}" y="{y}" width="35" height="5" rx="1" fill="#d92d20"/>'
            f'<text x="{x+17.5}" y="{y+3.4}" text-anchor="middle" font-family="Archivo" font-weight="700" '
            f'font-size="2.2" fill="#fff">Borrador: faltan datos</text></g>')


# ---------------------------------------------------------------- tarjetas
B = 3            # sangrado en mm
CW, CH = 90, 50  # tamaño final de la tarjeta (estándar en Colombia)
W, H = CW + 2*B, CH + 2*B


def tarjeta_frente():
    d, logo = circle_logo(W/2, H/2, 17, "cl")
    glow = '<radialGradient id="glow" cx="50%" cy="50%" r="55%"><stop offset="0" stop-color="#1e7bff" stop-opacity=".28"/><stop offset="1" stop-color="#1e7bff" stop-opacity="0"/></radialGradient>'
    ring = f'<circle cx="{W/2}" cy="{H/2}" r="18.1" fill="none" stroke="#c9d2e0" stroke-opacity=".55" stroke-width=".25"/>'
    body = (f'<rect width="{W}" height="{H}" fill="{NAVY}"/>'
            f'<rect width="{W}" height="{H}" fill="url(#glow)"/>'
            + circuits(W, H) + ring + logo)
    return svg(W, H, body, d + glow)


def tarjeta_reverso():
    x0, y0 = B + 5, B + 5.5          # margen de seguridad interno
    panel_x = B + 58                   # inicio del panel azul de la derecha
    parts = [f'<rect width="{W}" height="{H}" fill="#ffffff"/>',
             f'<rect x="{panel_x}" y="0" width="{W-panel_x}" height="{H}" fill="{NAVY}"/>',
             circuits(W - panel_x, H, "rgba(95,208,255,.14)", .2).replace('<path', f'<path transform="translate({panel_x} 0)"').replace('<circle', f'<circle transform="translate({panel_x} 0)"')]
    parts.append(f'<text x="{x0}" y="{y0+3.2}" font-family="Archivo" font-stretch="125%" font-style="italic" font-weight="800" font-size="4.5" fill="{INK}">{esc(DATOS["empresa"])}</text>')
    parts.append(f'<text x="{x0}" y="{y0+7.6}" font-family="Archivo" font-weight="500" font-size="2.25" fill="{MUTED}">{esc(DATOS["eslogan"])}</text>')
    y = y0 + 13
    if DATOS.get("nombre"):
        parts.append(f'<text x="{x0}" y="{y}" font-family="Archivo" font-weight="800" font-size="3" fill="{INK}">{esc(DATOS["nombre"])}</text>')
        if DATOS.get("cargo"):
            parts.append(f'<text x="{x0}" y="{y+3.4}" font-family="Archivo" font-size="2.2" fill="{MUTED}">{esc(DATOS["cargo"])}</text>')
        y += 7
    parts.append(f'<line x1="{x0}" y1="{y-1.6}" x2="{panel_x-5}" y2="{y-1.6}" stroke="#e2e8f2" stroke-width=".25"/>')
    rows = [("chat", DATOS.get("whatsapp")),
            ("pin", ", ".join(v for v in [DATOS.get("direccion"), DATOS.get("ciudad")] if v)),
            ("instagram", DATOS.get("instagram")),
            ("facebook", DATOS.get("facebook")),
            ("globe", DATOS.get("web"))]
    rows = [r for r in rows if r[1]]
    step = min(4.6, (B + CH - 7.5 - y) / max(len(rows), 1))
    for name, val in rows:
        parts.append(icon(name, x0, y, 3.1, BLUE))
        parts.append(f'<text x="{x0+4.6}" y="{y+2.3}" font-family="Archivo" font-weight="500" font-size="2.3" fill="{INK}">{esc(val)}</text>')
        y += step
    if DATOS.get("nit"):
        parts.append(f'<text x="{x0}" y="{B+CH-3.6}" font-family="Archivo" font-size="1.85" fill="{MUTED}">{esc(DATOS["nit"])}</text>')
    # QR sobre una ficha blanca
    qs = 19                                   # QR con margen blanco de ~4 módulos
    qx = panel_x + (W - B - panel_x - qs) / 2
    qy = B + 8.5
    parts.append(f'<rect x="{qx-3}" y="{qy-3}" width="{qs+6}" height="{qs+6}" rx="2.2" fill="#ffffff"/>')
    parts.append(qr_path(DATOS["qr_url"], qx, qy, qs))
    parts.append(f'<text x="{qx+qs/2}" y="{qy+qs+7.6}" text-anchor="middle" font-family="Archivo" font-weight="700" font-size="2.4" fill="#ffffff">Escanea y cotiza</text>')
    parts.append(f'<text x="{qx+qs/2}" y="{qy+qs+10.6}" text-anchor="middle" font-family="Archivo" font-size="1.8" fill="#a3b2cf">Precios y citas en línea</text>')
    parts.append(borrador(W, H))
    return svg(W, H, "".join(parts))


# ---------------------------------------------------------------- stickers
def cut_circle(cx, cy, r):
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{CUT}" stroke-width=".15"/>'


def sticker_redondo_5(print_mode=True):
    r, b = 25, 2
    s = 2 * (r + b)
    c = s / 2
    d, logo = circle_logo(c, c, 22.8, "c5")   # deja 2 mm libres hasta el corte
    ring = f'<circle cx="{c}" cy="{c}" r="{r-1.3}" fill="none" stroke="#c9d1dc" stroke-width=".35"/>'
    body = f'<rect width="{s}" height="{s}" fill="{NAVY}"/>' + logo + ring
    if print_mode:
        return svg(s, s, body + cut_circle(c, c, r), d), s
    clip = f'<clipPath id="k5"><circle cx="{c}" cy="{c}" r="{r}"/></clipPath>'
    return svg(s, s, f'<g clip-path="url(#k5)">{body}</g>', d + clip), s


def ring_text_defs(cx, cy, r, pid, top=True):
    # Arco completo empezando arriba (sentido horario) para texto continuo
    return (f'<path id="{pid}" d="M {cx} {cy-r} A {r} {r} 0 1 1 {cx-0.001} {cy-r}" fill="none"/>')


def sticker_redondo_7(print_mode=True):
    r, b = 35, 2
    s = 2 * (r + b)
    c = s / 2
    d, logo = circle_logo(c, c, 21.5, "c7")
    tt, tb = 28.0, 30.6   # radios del texto de arriba (por fuera) y de abajo (por dentro de la línea base)
    defs = d + \
        f'<path id="t7" d="M {c-tt} {c} A {tt} {tt} 0 0 1 {c+tt} {c}" fill="none"/>' + \
        f'<path id="b7" d="M {c-tb} {c} A {tb} {tb} 0 0 0 {c+tb} {c}" fill="none"/>' + \
        '<radialGradient id="g7" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#123a86"/><stop offset="1" stop-color="#050d24"/></radialGradient>' + \
        '<linearGradient id="silver" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#b9c4d6"/></linearGradient>'
    txt = 'font-family="Archivo" font-stretch="125%" font-style="italic" font-weight="800" font-size="3.5" fill="url(#silver)" letter-spacing=".45"'
    body = (f'<rect width="{s}" height="{s}" fill="{NAVY}"/>'
            f'<circle cx="{c}" cy="{c}" r="{r+b}" fill="url(#g7)"/>'
            f'<circle cx="{c}" cy="{c}" r="{r-1.4}" fill="none" stroke="#c9d2e0" stroke-opacity=".6" stroke-width=".3"/>'
            f'<circle cx="{c}" cy="{c}" r="23.2" fill="none" stroke="#c9d2e0" stroke-opacity=".6" stroke-width=".3"/>'
            f'<text {txt}><textPath href="#t7" startOffset="50%" text-anchor="middle">Celulares, tablets y accesorios</textPath></text>'
            f'<text {txt}><textPath href="#b7" startOffset="50%" text-anchor="middle">Servicio técnico</textPath></text>'
            f'<circle cx="{c-29.3}" cy="{c+1.2}" r=".75" fill="#c9d2e0"/><circle cx="{c+29.3}" cy="{c+1.2}" r=".75" fill="#c9d2e0"/>'
            + logo)
    if print_mode:
        return svg(s, s, body + cut_circle(c, c, r), defs), s
    clip = f'<clipPath id="k7"><circle cx="{c}" cy="{c}" r="{r}"/></clipPath>'
    return svg(s, s, f'<g clip-path="url(#k7)">{body}</g>', defs + clip), s


def sticker_cuadrado_5(print_mode=True):
    a, b, rad = 50, 2, 4
    s = a + 2 * b
    img = f'<image href="{LOGO_SQ}" x="0" y="0" width="{s}" height="{s}" preserveAspectRatio="xMidYMid slice"/>'
    if print_mode:
        cut = f'<rect x="{b}" y="{b}" width="{a}" height="{a}" rx="{rad}" fill="none" stroke="{CUT}" stroke-width=".15"/>'
        return svg(s, s, f'<rect width="{s}" height="{s}" fill="{NAVY}"/>' + img + cut), s
    clip = f'<clipPath id="kq"><rect x="{b}" y="{b}" width="{a}" height="{a}" rx="{rad}"/></clipPath>'
    return svg(s, s, f'<g clip-path="url(#kq)">{img}</g>', clip), s


def sello_garantia(print_mode=True):
    r, b = 10, 1.5
    s = 2 * (r + b)
    c = s / 2
    tr_top, tr_bot = 8.05, 8.95
    defs = (f'<path id="st" d="M {c-tr_top} {c} A {tr_top} {tr_top} 0 0 1 {c+tr_top} {c}" fill="none"/>'
            f'<path id="sb" d="M {c-tr_bot} {c} A {tr_bot} {tr_bot} 0 0 0 {c+tr_bot} {c}" fill="none"/>')
    body = (f'<rect width="{s}" height="{s}" fill="{BLUE}"/>'
            f'<circle cx="{c}" cy="{c}" r="{r+b}" fill="{BLUE}"/>'
            f'<circle cx="{c}" cy="{c}" r="6.3" fill="#ffffff"/>'
            f'<circle cx="{c}" cy="{c}" r="5.6" fill="none" stroke="{BLUE}" stroke-width=".18"/>'
            f'<text font-family="Archivo" font-weight="800" font-size="1.9" fill="#ffffff">'
            f'<textPath href="#st" startOffset="50%" text-anchor="middle">Sello de garantía</textPath></text>'
            f'<text font-family="Archivo" font-weight="800" font-size="1.9" fill="#ffffff">'
            f'<textPath href="#sb" startOffset="50%" text-anchor="middle">No retirar</textPath></text>'
            f'<circle cx="{c-8.5}" cy="{c}" r=".35" fill="#ffffff"/><circle cx="{c+8.5}" cy="{c}" r=".35" fill="#ffffff"/>'
            f'<text x="{c}" y="{c+1.35}" text-anchor="middle" font-family="Archivo" font-stretch="125%" font-style="italic" font-weight="800" font-size="4" fill="{NAVY}">TG</text>'
            f'<text x="{c}" y="{c+3.4}" text-anchor="middle" font-family="Archivo" font-weight="700" font-size=".95" fill="{BLUE}">Tecnology Glass</text>')
    if print_mode:
        return svg(s, s, body + cut_circle(c, c, r), defs), s
    clip = f'<clipPath id="ks"><circle cx="{c}" cy="{c}" r="{r}"/></clipPath>'
    return svg(s, s, f'<g clip-path="url(#ks)">{body}</g>', defs + clip), s


# ---------------------------------------------------------------- pliegos carta
LW, LH = 215.9, 279.4  # carta


def pliego(fn, cols, rows, paso, titulo):
    item_svg, s = fn(False)
    inner = item_svg.split(">", 1)[1].rsplit("</svg>", 1)[0]   # contenido sin la etiqueta <svg>
    gw, gh = (cols - 1) * paso + s, (rows - 1) * paso + s
    ox, oy = (LW - gw) / 2, (LH - gh) / 2 + 3
    items = []
    for r_ in range(rows):
        for c_ in range(cols):
            x, y = ox + c_ * paso, oy + r_ * paso
            # Cada copia en su propio <svg> anidado para que los id no choquen
            items.append(f'<svg x="{x:.2f}" y="{y:.2f}" width="{s}" height="{s}" viewBox="0 0 {s} {s}">{inner}</svg>')
    head = (f'<text x="{LW/2}" y="9" text-anchor="middle" font-family="Archivo" font-size="3" fill="#8a96ad">'
            f'{esc(titulo)}. Imprimir al 100 % (sin "ajustar a la página") en papel adhesivo tamaño carta</text>')
    return svg(LW, LH, f'<rect width="{LW}" height="{LH}" fill="#ffffff"/>' + head + "".join(items))


# ---------------------------------------------------------------- salida
def main():
    SRC.mkdir(parents=True, exist_ok=True)
    trabajos = []   # (nombre, ancho_mm, alto_mm, [svgs])

    trabajos.append(("tarjeta-presentacion", W, H, [tarjeta_frente(), tarjeta_reverso()]))
    for nombre, fn in [("sticker-redondo-5cm", sticker_redondo_5), ("sticker-redondo-7cm", sticker_redondo_7),
                       ("sticker-cuadrado-5cm", sticker_cuadrado_5), ("sello-garantia-2cm", sello_garantia)]:
        sv, s = fn(True)
        trabajos.append((nombre, s, s, [sv]))
    trabajos.append(("pliego-carta-redondos-5cm", LW, LH, [pliego(sticker_redondo_5, 3, 4, 62, "12 stickers redondos de 5 cm")]))
    trabajos.append(("pliego-carta-redondos-7cm", LW, LH, [pliego(sticker_redondo_7, 2, 3, 82, "6 stickers redondos de 7 cm")]))
    trabajos.append(("pliego-carta-cuadrados-5cm", LW, LH, [pliego(sticker_cuadrado_5, 3, 4, 62, "12 stickers cuadrados de 5 cm")]))
    trabajos.append(("pliego-carta-sellos-garantia", LW, LH, [pliego(sello_garantia, 8, 10, 25, "80 sellos de garantía de 2 cm")]))

    # Vistas previas (PNG con fondo transparente, recortadas a la forma final)
    previas = [("vista-sticker-redondo-5cm", *sticker_redondo_5(False)), ("vista-sticker-redondo-7cm", *sticker_redondo_7(False)),
               ("vista-sticker-cuadrado-5cm", *sticker_cuadrado_5(False)), ("vista-sello-garantia-2cm", *sello_garantia(False))]

    manifest = {"pdf": [], "png": []}
    for nombre, w, h, svgs in trabajos:
        paths = []
        for i, sv in enumerate(svgs, 1):
            p = SRC / (f"{nombre}-{i}.svg" if len(svgs) > 1 else f"{nombre}.svg")
            p.write_text(sv, encoding="utf-8")
            paths.append(str(p))
        manifest["pdf"].append({"out": str(OUT / f"{nombre}.pdf"), "w": w, "h": h, "svgs": paths})
    # PNG de las tarjetas, ya recortadas al tamaño final (sin sangrado)
    for i, lado in enumerate(["cara-a-frente", "cara-b-reverso"], 1):
        manifest["png"].append({"out": str(OUT / f"tarjeta-{lado}.png"), "svg": str(SRC / f"tarjeta-presentacion-{i}.svg"),
                                "w": W, "h": H, "crop": [B, B, CW, CH]})
    for nombre, sv, s in previas:
        p = SRC / f"{nombre}.svg"
        p.write_text(sv, encoding="utf-8")
        manifest["png"].append({"out": str(OUT / f"{nombre}.png"), "svg": str(p), "w": s, "h": s, "transparent": True})
    (SRC / "manifest.json").write_text(json.dumps(manifest, indent=1), encoding="utf-8")

    r = subprocess.run(["node", str(BASE / "render.js"), str(SRC / "manifest.json")])
    if r.returncode:
        sys.exit("No se pudieron generar los PDF/PNG (revisa que Node y Playwright estén instalados).")
    print("Listo. Archivos en", OUT)


if __name__ == "__main__":
    main()
