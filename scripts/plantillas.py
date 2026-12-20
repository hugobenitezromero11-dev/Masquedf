"""Genera las plantillas Excel gratuitas de public/plantillas.

Uso: python3 scripts/plantillas.py
Cada plantilla lleva una hoja «Cómo usar», filas de ejemplo y fórmulas.
"""

from pathlib import Path

from openpyxl import Workbook
from openpyxl.formatting.rule import CellIsRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

OUT = Path(__file__).resolve().parent.parent / "public" / "plantillas"
BRAND = "4F46E5"
LIGHT = "EEF2FF"
EUR = '#,##0.00 "€"'
PCT = '0%'
DATE = "DD/MM/YYYY"
ROWS = 200
SITE = "https://masquedf.es"

head_font = Font(bold=True, color="FFFFFF")
head_fill = PatternFill("solid", fgColor=BRAND)
light_fill = PatternFill("solid", fgColor=LIGHT)
input_fill = PatternFill("solid", fgColor="FFFBEB")
thin = Side(style="thin", color="CBD5E1")
box = Border(top=thin, bottom=thin, left=thin, right=thin)
title_font = Font(bold=True, size=16, color="1E1B4B")
bold = Font(bold=True)


def how_to(wb: Workbook, title: str, lines: list[str]) -> None:
    ws = wb.active
    ws.title = "Cómo usar"
    ws["A1"] = title
    ws["A1"].font = title_font
    ws.column_dimensions["A"].width = 110
    for i, line in enumerate(lines, start=3):
        ws.cell(row=i, column=1, value=line).alignment = Alignment(wrap_text=True, vertical="top")
    end = len(lines) + 4
    ws.cell(row=end, column=1, value="Las celdas amarillas son para rellenar; las blancas se calculan solas. Las filas de ejemplo puedes borrarlas.")
    ws.cell(row=end + 2, column=1, value="Plantilla gratuita de Masquedf. ¿Prefieres que se haga solo? Facturas, gastos e impuestos desde el móvil:")
    c = ws.cell(row=end + 3, column=1, value=SITE)
    c.hyperlink = SITE
    c.font = Font(color=BRAND, underline="single", bold=True)
    ws.cell(row=end + 5, column=1, value="Cálculos orientativos. Revisa tus impuestos con tu gestoría.").font = Font(italic=True, color="64748B")


def header(ws, row: int, names: list[str], widths: list[int]) -> None:
    for i, (n, w) in enumerate(zip(names, widths), start=1):
        c = ws.cell(row=row, column=i, value=n)
        c.font = head_font
        c.fill = head_fill
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        c.border = box
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.row_dimensions[row].height = 32
    ws.freeze_panes = ws.cell(row=row + 1, column=1)


def fmt(ws, col: str, first: int, last: int, number_format: str | None = None, fill=None) -> None:
    for r in range(first, last + 1):
        c = ws[f"{col}{r}"]
        if number_format:
            c.number_format = number_format
        if fill:
            c.fill = fill
        c.border = box


def iva_validation(ws, rng: str) -> None:
    dv = DataValidation(type="list", formula1='"0.21,0.1,0.04,0"', allow_blank=True)
    dv.error = "Elige 21 %, 10 %, 4 % o 0 %."
    ws.add_data_validation(dv)
    dv.add(rng)


# ── 1. Libro de ingresos y gastos con resumen del 303 y el 130 ─────────────
def libro() -> Workbook:
    wb = Workbook()
    how_to(wb, "Libro de ingresos y gastos del autónomo", [
        "1. En «Ingresos» apunta cada factura que emites: fecha, número, cliente, base (sin IVA), % de IVA y % de retención de IRPF.",
        "2. En «Gastos» apunta cada factura o ticket de gasto del negocio y marca si es deducible.",
        "3. En «Resumen» verás por trimestre el IVA a pagar (modelo 303) y una estimación del pago fraccionado del IRPF (modelo 130).",
        "El trimestre se calcula solo a partir de la fecha. El 130 se calcula como el 20 % del rendimiento acumulado del año, menos las retenciones y los pagos de trimestres anteriores.",
        "Si más del 70 % de tus ingresos llevan retención, normalmente no tienes que presentar el 130.",
    ])

    ing = wb.create_sheet("Ingresos")
    header(ing, 1, ["Fecha", "Nº factura", "Cliente", "NIF cliente", "Base", "% IVA", "IVA", "% IRPF", "Retención", "Total a cobrar", "Trimestre"],
           [12, 12, 28, 14, 13, 8, 12, 8, 12, 15, 10])
    ejemplos = [("2027-01-15", "2027-001", "Cliente ejemplo S.L.", "B12345678", 1000, 0.21, 0.15),
                ("2027-02-03", "2027-002", "Ana Pérez (particular)", "12345678Z", 300, 0.21, 0)]
    from datetime import date
    for i, (d, n, cl, nif, base, iva, irpf) in enumerate(ejemplos, start=2):
        ing[f"A{i}"] = date.fromisoformat(d)
        ing[f"B{i}"], ing[f"C{i}"], ing[f"D{i}"], ing[f"E{i}"], ing[f"F{i}"], ing[f"H{i}"] = n, cl, nif, base, iva, irpf
    last = ROWS + 1
    for r in range(2, last + 1):
        ing[f"G{r}"] = f'=IF(E{r}="","",ROUND(E{r}*F{r},2))'
        ing[f"I{r}"] = f'=IF(E{r}="","",ROUND(E{r}*H{r},2))'
        ing[f"J{r}"] = f'=IF(E{r}="","",E{r}+G{r}-I{r})'
        ing[f"K{r}"] = f'=IF(A{r}="","",ROUNDUP(MONTH(A{r})/3,0))'
    fmt(ing, "A", 2, last, DATE, input_fill)
    for col in "BCD":
        fmt(ing, col, 2, last, None, input_fill)
    fmt(ing, "E", 2, last, EUR, input_fill)
    fmt(ing, "F", 2, last, PCT, input_fill)
    fmt(ing, "H", 2, last, PCT, input_fill)
    for col in "GIJ":
        fmt(ing, col, 2, last, EUR)
    fmt(ing, "K", 2, last)
    iva_validation(ing, f"F2:F{last}")
    dv = DataValidation(type="list", formula1='"0.15,0.07,0.19,0"', allow_blank=True)
    ing.add_data_validation(dv)
    dv.add(f"H2:H{last}")

    gas = wb.create_sheet("Gastos")
    header(gas, 1, ["Fecha", "Proveedor", "NIF proveedor", "Concepto", "Base", "% IVA", "IVA", "¿Deducible?", "Total", "Trimestre"],
           [12, 26, 14, 28, 13, 8, 12, 11, 13, 10])
    for i, (d, pv, nif, con, base, iva, ded) in enumerate([
        ("2027-01-10", "Proveedor de internet", "A87654321", "Fibra y móvil enero", 50, 0.21, "Sí"),
        ("2027-02-20", "Gestoría ejemplo", "B11111111", "Cuota trimestral", 120, 0.21, "Sí"),
    ], start=2):
        gas[f"A{i}"] = date.fromisoformat(d)
        gas[f"B{i}"], gas[f"C{i}"], gas[f"D{i}"], gas[f"E{i}"], gas[f"F{i}"], gas[f"H{i}"] = pv, nif, con, base, iva, ded
    for r in range(2, last + 1):
        gas[f"G{r}"] = f'=IF(E{r}="","",ROUND(E{r}*F{r},2))'
        gas[f"I{r}"] = f'=IF(E{r}="","",E{r}+G{r})'
        gas[f"J{r}"] = f'=IF(A{r}="","",ROUNDUP(MONTH(A{r})/3,0))'
    fmt(gas, "A", 2, last, DATE, input_fill)
    for col in "BCDH":
        fmt(gas, col, 2, last, None, input_fill)
    fmt(gas, "E", 2, last, EUR, input_fill)
    fmt(gas, "F", 2, last, PCT, input_fill)
    for col in "GI":
        fmt(gas, col, 2, last, EUR)
    fmt(gas, "J", 2, last)
    iva_validation(gas, f"F2:F{last}")
    dv = DataValidation(type="list", formula1='"Sí,No"', allow_blank=True)
    gas.add_data_validation(dv)
    dv.add(f"H2:H{last}")

    res = wb.create_sheet("Resumen")
    res["A1"] = "Resumen trimestral"
    res["A1"].font = title_font
    labels = [
        ("Ingresos (base)", lambda q: f"=SUMIFS(Ingresos!E:E,Ingresos!K:K,{q})"),
        ("IVA repercutido", lambda q: f"=SUMIFS(Ingresos!G:G,Ingresos!K:K,{q})"),
        ("Retenciones que te han hecho", lambda q: f"=SUMIFS(Ingresos!I:I,Ingresos!K:K,{q})"),
        ("Gastos deducibles (base)", lambda q: f'=SUMIFS(Gastos!E:E,Gastos!J:J,{q},Gastos!H:H,"Sí")'),
        ("IVA soportado deducible", lambda q: f'=SUMIFS(Gastos!G:G,Gastos!J:J,{q},Gastos!H:H,"Sí")'),
        ("IVA a pagar (modelo 303)", None),
        ("Rendimiento del trimestre", None),
        ("Rendimiento acumulado del año", None),
        ("Retenciones acumuladas", None),
        ("Pago fraccionado (modelo 130)", None),
    ]
    header_row = 3
    for i, n in enumerate(["Concepto", "1T", "2T", "3T", "4T", "Año"], start=1):
        c = res.cell(row=header_row, column=i, value=n)
        c.font, c.fill, c.border = head_font, head_fill, box
        c.alignment = Alignment(horizontal="center")
    res.column_dimensions["A"].width = 34
    for col in "BCDEF":
        res.column_dimensions[col].width = 14
    for i, (label, f) in enumerate(labels):
        r = header_row + 1 + i
        res.cell(row=r, column=1, value=label).border = box
        for q in range(1, 5):
            col = get_column_letter(q + 1)
            prev = get_column_letter(q)
            if f:
                formula = f(q)
            elif label.startswith("IVA a pagar"):
                formula = f"={col}5-{col}8"
            elif label.startswith("Rendimiento del"):
                formula = f"={col}4-{col}7"
            elif label.startswith("Rendimiento acumulado"):
                formula = f"={col}10" if q == 1 else f"={prev}11+{col}10"
            elif label.startswith("Retenciones acumuladas"):
                formula = f"={col}6" if q == 1 else f"={prev}12+{col}6"
            else:
                pagos_previos = "0" if q == 1 else "+".join(f"{get_column_letter(k + 1)}13" for k in range(1, q))
                formula = f"=MAX(0,ROUND({col}11*0.2-{col}12-({pagos_previos}),2))"
            c = res[f"{col}{r}"]
            c.value = formula
            c.number_format = EUR
            c.border = box
        tot = res[f"F{r}"]
        if label in ("Rendimiento acumulado del año", "Retenciones acumuladas"):
            tot.value = f"=E{r}"
        else:
            tot.value = f"=SUM(B{r}:E{r})"
        tot.number_format = EUR
        tot.font = bold
        tot.border = box
        if "modelo" in label:
            for q in range(1, 6):
                res.cell(row=r, column=q).fill = light_fill
            res.cell(row=r, column=1).font = bold
    res["A16"] = "El 303 sale negativo cuando Hacienda te debe IVA: se compensa en los trimestres siguientes o se pide en el 4T."
    res["A17"] = "Plantilla orientativa: en el 130 no se incluyen otras deducciones (por ejemplo, la del artículo 110.3.c)."
    for a in ("A16", "A17"):
        res[a].font = Font(italic=True, color="64748B")
    return wb


# ── 2. Factura ─────────────────────────────────────────────────────────────
def factura() -> Workbook:
    wb = Workbook()
    how_to(wb, "Plantilla de factura para autónomos", [
        "1. Rellena tus datos y los del cliente (las celdas amarillas).",
        "2. Pon el número de factura (correlativo: no puede haber saltos) y la fecha.",
        "3. Añade las líneas: concepto, cantidad y precio sin IVA. El importe, el IVA, la retención y el total se calculan solos.",
        "4. Si tu cliente es una empresa o un autónomo y tú eres profesional, normalmente tienes que aplicar la retención de IRPF (15 %, o 7 % los tres primeros años).",
        "5. Guarda o imprime la factura en PDF para enviarla.",
        "Importante: cuando sea obligatorio Verifactu, las facturas hechas con un programa de facturación tendrán que cumplirlo. Lee nuestra guía en masquedf.es/guias/verifactu-autonomos.",
    ])
    ws = wb.create_sheet("Factura")
    ws.sheet_view.showGridLines = False
    widths = {"A": 4, "B": 40, "C": 11, "D": 14, "E": 16}
    for k, v in widths.items():
        ws.column_dimensions[k].width = v
    ws["B2"] = "FACTURA"
    ws["B2"].font = Font(bold=True, size=22, color=BRAND)
    ws["D2"], ws["D3"] = "Nº factura", "Fecha"
    ws["E2"], ws["E3"] = "2027-001", __import__("datetime").date(2027, 1, 15)
    ws["E3"].number_format = DATE
    for c in ("E2", "E3"):
        ws[c].fill = input_fill
    ws["B5"], ws["D5"] = "Datos del emisor", "Datos del cliente"
    ws["B5"].font = ws["D5"].font = bold
    emisor = ["Nombre y apellidos", "NIF", "Dirección", "Código postal y ciudad", "Email / teléfono"]
    cliente = ["Nombre o razón social", "NIF / CIF", "Dirección", "Código postal y ciudad"]
    for i, t in enumerate(emisor, start=6):
        ws[f"B{i}"] = t
        ws[f"B{i}"].fill = input_fill
        ws[f"B{i}"].font = Font(color="64748B")
    for i, t in enumerate(cliente, start=6):
        ws.merge_cells(f"D{i}:E{i}")
        ws[f"D{i}"] = t
        ws[f"D{i}"].fill = input_fill
        ws[f"D{i}"].font = Font(color="64748B")
    hr = 13
    for i, n in enumerate(["Concepto", "Cantidad", "Precio", "Importe"], start=2):
        c = ws.cell(row=hr, column=i, value=n)
        c.font, c.fill, c.border = head_font, head_fill, box
    first, last = hr + 1, hr + 10
    ws[f"B{first}"], ws[f"C{first}"], ws[f"D{first}"] = "Servicio de ejemplo", 1, 500
    for r in range(first, last + 1):
        for col in "BCD":
            ws[f"{col}{r}"].fill = input_fill
            ws[f"{col}{r}"].border = box
        ws[f"D{r}"].number_format = EUR
        ws[f"E{r}"] = f'=IF(OR(C{r}="",D{r}=""),"",ROUND(C{r}*D{r},2))'
        ws[f"E{r}"].number_format = EUR
        ws[f"E{r}"].border = box
    t = last + 2
    rows = [
        ("Base imponible", f"=SUM(E{first}:E{last})", None),
        ("% IVA", 0.21, PCT),
        ("IVA", f"=ROUND(E{t}*E{t + 1},2)", None),
        ("% retención IRPF", 0.15, PCT),
        ("Retención IRPF", f"=-ROUND(E{t}*E{t + 3},2)", None),
        ("TOTAL", f"=E{t}+E{t + 2}+E{t + 4}", None),
    ]
    for i, (label, val, nf) in enumerate(rows):
        r = t + i
        ws[f"D{r}"] = label
        ws[f"E{r}"] = val
        ws[f"E{r}"].number_format = nf or EUR
        ws[f"E{r}"].border = box
        if nf:
            ws[f"E{r}"].fill = input_fill
    iva_validation(ws, f"E{t + 1}")
    ws[f"D{t + 5}"].font = ws[f"E{t + 5}"].font = Font(bold=True, size=13, color=BRAND)
    ws[f"B{t + 8}"] = "Forma de pago: transferencia a la cuenta ES00 0000 0000 0000 0000 0000"
    ws[f"B{t + 8}"].fill = input_fill
    ws[f"B{t + 10}"] = "Hecha con la plantilla gratuita de masquedf.es"
    ws[f"B{t + 10}"].font = Font(italic=True, color="94A3B8", size=9)
    ws.print_area = f"A1:E{t + 10}"
    ws.page_setup.fitToWidth = 1
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    return wb


# ── 3. Presupuesto ─────────────────────────────────────────────────────────
def presupuesto() -> Workbook:
    wb = factura()
    ws = wb["Factura"]
    ws.title = "Presupuesto"
    ws["B2"] = "PRESUPUESTO"
    ws["D2"], ws["E2"] = "Nº presupuesto", "P-2027-001"
    r = ws.max_row
    ws[f"B{r - 2}"] = "Validez: 30 días desde la fecha. Para aceptarlo, firma y devuelve este presupuesto."
    ws[f"B{r + 2}"] = "Firma y fecha de aceptación del cliente:"
    ws[f"B{r + 2}"].font = bold
    wb["Cómo usar"]["A1"] = "Plantilla de presupuesto para autónomos"
    wb["Cómo usar"]["A4"] = "2. Pon el número de presupuesto y la fecha. El presupuesto no es una factura: cuando el cliente lo acepte y hagas el trabajo, emite la factura."
    wb["Cómo usar"]["A8"] = "Consejo: indica siempre la validez del presupuesto y qué incluye, para evitar malentendidos."
    return wb


# ── 4. Margen y precio de venta ────────────────────────────────────────────
def margen() -> Workbook:
    wb = Workbook()
    how_to(wb, "Calculadora de margen y precio de venta", [
        "1. En «Precio de venta», escribe el coste de cada producto o servicio y el margen que quieres ganar: te dice a qué precio venderlo.",
        "2. En «Mi margen», escribe el coste y el precio al que ya vendes: te dice tu margen real y el recargo.",
        "Recuerda: el margen se calcula sobre el precio de venta y el recargo sobre el coste. Un recargo del 50 % solo es un margen del 33 %.",
        "Todo sin IVA. Si tu precio lleva IVA, divide entre 1,21 (o 1,10 / 1,04) antes de ponerlo.",
    ])
    ws = wb.create_sheet("Precio de venta")
    header(ws, 1, ["Producto o servicio", "Coste", "Margen que quiero", "Precio de venta", "Ganancia", "Recargo equivalente", "Precio con IVA 21 %"],
           [30, 13, 12, 15, 13, 13, 15])
    for i, (n, c, m) in enumerate([("Producto ejemplo", 60, 0.4), ("Servicio ejemplo", 200, 0.3)], start=2):
        ws[f"A{i}"], ws[f"B{i}"], ws[f"C{i}"] = n, c, m
    last = ROWS + 1
    for r in range(2, last + 1):
        ws[f"D{r}"] = f'=IF(OR(B{r}="",C{r}="",C{r}>=1),"",ROUND(B{r}/(1-C{r}),2))'
        ws[f"E{r}"] = f'=IF(D{r}="","",D{r}-B{r})'
        ws[f"F{r}"] = f'=IF(OR(D{r}="",B{r}=0),"",E{r}/B{r})'
        ws[f"G{r}"] = f'=IF(D{r}="","",ROUND(D{r}*1.21,2))'
    fmt(ws, "A", 2, last, None, input_fill)
    fmt(ws, "B", 2, last, EUR, input_fill)
    fmt(ws, "C", 2, last, PCT, input_fill)
    for col in "DEG":
        fmt(ws, col, 2, last, EUR)
    fmt(ws, "F", 2, last, "0.0%")

    ws2 = wb.create_sheet("Mi margen")
    header(ws2, 1, ["Producto o servicio", "Coste", "Precio de venta", "Ganancia", "Margen", "Recargo"], [30, 13, 15, 13, 11, 11])
    ws2["A2"], ws2["B2"], ws2["C2"] = "Producto ejemplo", 60, 84
    for r in range(2, last + 1):
        ws2[f"D{r}"] = f'=IF(OR(B{r}="",C{r}=""),"",C{r}-B{r})'
        ws2[f"E{r}"] = f'=IF(OR(D{r}="",C{r}=0),"",D{r}/C{r})'
        ws2[f"F{r}"] = f'=IF(OR(D{r}="",B{r}=0),"",D{r}/B{r})'
    fmt(ws2, "A", 2, last, None, input_fill)
    fmt(ws2, "B", 2, last, EUR, input_fill)
    fmt(ws2, "C", 2, last, EUR, input_fill)
    fmt(ws2, "D", 2, last, EUR)
    fmt(ws2, "E", 2, last, "0.0%")
    fmt(ws2, "F", 2, last, "0.0%")
    red = PatternFill("solid", fgColor="FEE2E2")
    ws2.conditional_formatting.add(f"E2:E{last}", CellIsRule(operator="lessThan", formula=["0.15"], fill=red))
    return wb


# ── 5. Control de horas por proyecto ───────────────────────────────────────
def horas() -> Workbook:
    wb = Workbook()
    how_to(wb, "Control de horas por proyecto", [
        "1. En «Proyectos» apunta cada proyecto o cliente con su precio por hora (o lo presupuestado).",
        "2. En «Horas» apunta cada día lo que has trabajado y en qué proyecto (elígelo de la lista).",
        "3. En «Proyectos» verás las horas totales, lo que deberías facturar y si te has pasado de las horas previstas.",
    ])
    pr = wb.create_sheet("Proyectos")
    header(pr, 1, ["Proyecto", "Cliente", "€ por hora", "Horas previstas", "Horas trabajadas", "A facturar", "Desviación de horas"],
           [28, 24, 12, 14, 15, 14, 16])
    pr["A2"], pr["B2"], pr["C2"], pr["D2"] = "Web tienda online", "Cliente ejemplo", 35, 40
    pr["A3"], pr["B3"], pr["C3"], pr["D3"] = "Mantenimiento mensual", "Otro cliente", 30, 10
    last = 61
    for r in range(2, last + 1):
        pr[f"E{r}"] = f'=IF(A{r}="","",SUMIFS(Horas!D:D,Horas!B:B,A{r}))'
        pr[f"F{r}"] = f'=IF(OR(A{r}="",C{r}=""),"",ROUND(E{r}*C{r},2))'
        pr[f"G{r}"] = f'=IF(OR(A{r}="",D{r}=""),"",E{r}-D{r})'
    for col in "AB":
        fmt(pr, col, 2, last, None, input_fill)
    fmt(pr, "C", 2, last, EUR, input_fill)
    fmt(pr, "D", 2, last, "0.0", input_fill)
    fmt(pr, "E", 2, last, "0.0")
    fmt(pr, "F", 2, last, EUR)
    fmt(pr, "G", 2, last, "+0.0;-0.0;0")
    pr.conditional_formatting.add(f"G2:G{last}", CellIsRule(operator="greaterThan", formula=["0"], fill=PatternFill("solid", fgColor="FEE2E2")))

    h = wb.create_sheet("Horas")
    header(h, 1, ["Fecha", "Proyecto", "Tarea", "Horas"], [12, 28, 40, 10])
    from datetime import date
    h["A2"], h["B2"], h["C2"], h["D2"] = date(2027, 1, 11), "Web tienda online", "Diseño de la portada", 3.5
    h["A3"], h["B3"], h["C3"], h["D3"] = date(2027, 1, 12), "Mantenimiento mensual", "Copias de seguridad", 1
    hl = ROWS * 2 + 1
    fmt(h, "A", 2, hl, DATE, input_fill)
    fmt(h, "B", 2, hl, None, input_fill)
    fmt(h, "C", 2, hl, None, input_fill)
    fmt(h, "D", 2, hl, "0.0", input_fill)
    dv = DataValidation(type="list", formula1=f"=Proyectos!$A$2:$A${last}", allow_blank=True)
    h.add_data_validation(dv)
    dv.add(f"B2:B{hl}")
    return wb


# ── 6. Hucha de impuestos ──────────────────────────────────────────────────
def hucha() -> Workbook:
    wb = Workbook()
    how_to(wb, "Hucha de impuestos del autónomo", [
        "Cada vez que cobres, aparta el IVA (no es tuyo) y un porcentaje para el IRPF. Así el trimestre y la Renta no te pillan sin dinero.",
        "1. En «Cobros» apunta lo que cobras: base, % de IVA y % de retención que te han aplicado.",
        "2. Ajusta en la celda amarilla de arriba el % que quieres apartar para el IRPF (un 20 % es la referencia del modelo 130).",
        "3. La plantilla te dice cuánto apartar de cada cobro y cuánto llevas ahorrado para Hacienda.",
    ])
    ws = wb.create_sheet("Cobros")
    ws["A1"], ws["B1"] = "% a apartar para IRPF", 0.2
    ws["B1"].number_format = PCT
    ws["B1"].fill = input_fill
    ws["A1"].font = bold
    ws["D1"], ws["E1"] = "Total a apartar", f"=SUM(H4:H{ROWS + 3})"
    ws["D1"].font = bold
    ws["E1"].number_format = EUR
    ws["E1"].font = Font(bold=True, size=13, color=BRAND)
    header(ws, 3, ["Fecha", "Concepto / cliente", "Base", "% IVA", "% retención", "IVA (apartar)", "IRPF (apartar)", "Total a apartar", "Lo que es tuyo"],
           [12, 28, 13, 8, 11, 13, 13, 14, 14])
    from datetime import date
    ws["A4"], ws["B4"], ws["C4"], ws["D4"], ws["E4"] = date(2027, 1, 20), "Factura 2027-001", 1000, 0.21, 0.15
    ws["A5"], ws["B5"], ws["C5"], ws["D5"], ws["E5"] = date(2027, 2, 5), "Venta a particular", 300, 0.21, 0
    last = ROWS + 3
    for r in range(4, last + 1):
        ws[f"F{r}"] = f'=IF(C{r}="","",ROUND(C{r}*D{r},2))'
        ws[f"G{r}"] = f'=IF(C{r}="","",MAX(0,ROUND(C{r}*($B$1-E{r}),2)))'
        ws[f"H{r}"] = f'=IF(C{r}="","",F{r}+G{r})'
        ws[f"I{r}"] = f'=IF(C{r}="","",C{r}-C{r}*E{r}-G{r})'
    fmt(ws, "A", 4, last, DATE, input_fill)
    fmt(ws, "B", 4, last, None, input_fill)
    fmt(ws, "C", 4, last, EUR, input_fill)
    fmt(ws, "D", 4, last, PCT, input_fill)
    fmt(ws, "E", 4, last, PCT, input_fill)
    for col in "FGHI":
        fmt(ws, col, 4, last, EUR)
    iva_validation(ws, f"D4:D{last}")
    return wb


TEMPLATES = {
    "libro-ingresos-gastos-autonomo.xlsx": libro,
    "plantilla-factura-autonomo.xlsx": factura,
    "plantilla-presupuesto-autonomo.xlsx": presupuesto,
    "calculadora-margen-precio-venta.xlsx": margen,
    "control-horas-proyectos.xlsx": horas,
    "hucha-impuestos-autonomo.xlsx": hucha,
}

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for name, build in TEMPLATES.items():
        wb = build()
        wb.properties.creator = "Masquedf"
        wb.properties.title = name.removesuffix(".xlsx").replace("-", " ")
        wb.active = 1 if len(wb.sheetnames) > 1 else 0
        wb.save(OUT / name)
        print("ok", name)
