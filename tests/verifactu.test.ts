import { describe, expect, it } from "vitest";
import {
  buildRecord,
  cadenaHuella,
  fechaHoraHuso,
  huella,
  nifValido,
  parseRespuesta,
  problemaVerifactu,
  qrUrl,
  soapEnvelope,
  type VfRecord,
} from "@/lib/verifactu/core";
import { qrMatrix } from "@/lib/verifactu/qr";
import { defaultsForNew } from "@/lib/tools/invoice-defaults";
import type { InvoiceRow } from "@/lib/tools/invoice";

const inv = (extra: Partial<InvoiceRow> = {}): InvoiceRow =>
  ({
    id: "i1", user_id: "u", kind: "factura", number: "F-2026-0001", issue_date: "2026-12-17", due_date: "", status: "pendiente", created_at: "2026-12-17",
    issuer: { name: "Ana López", tax_id: "12345678Z", address: "", email: "a@example.com" },
    client: { name: "Cliente SL", tax_id: "B12345674", address: "", email: "" },
    lines: [{ description: "Diseño web", quantity: 1, unit_price_cents: 100000 }],
    vat_rate: 21, irpf_rate: 15, notes: "", subtotal_cents: 100000, vat_cents: 21000, irpf_cents: 15000, total_cents: 106000, rectifica: null, ...extra,
  }) as InvoiceRow;

type HashInput = Parameters<typeof cadenaHuella>[0];

describe("VERI*FACTU: huella (ejemplos oficiales de la AEAT)", () => {
  const alta1: HashInput = {
    tipo: "alta", nif_emisor: "89890001K", num_serie: "12345678/G33", fecha_expedicion: "2024-01-01", tipo_factura: "F1",
    cuota_total_cents: 1235, importe_total_cents: 12345, huella_anterior: "", fecha_hora_gen: "2024-01-01T19:20:30+01:00",
  };
  it("primer registro de alta", async () => {
    expect(cadenaHuella(alta1)).toBe(
      "IDEmisorFactura=89890001K&NumSerieFactura=12345678/G33&FechaExpedicionFactura=01-01-2024&TipoFactura=F1&CuotaTotal=12.35&ImporteTotal=123.45&Huella=&FechaHoraHusoGenRegistro=2024-01-01T19:20:30+01:00",
    );
    expect(await huella(alta1)).toBe("3C464DAF61ACB827C65FDA19F352A4E3BDC2C640E9E9FC4CC058073F38F12F60");
  });
  it("alta encadenada y anulación", async () => {
    const alta2: HashInput = { ...alta1, num_serie: "12345679/G34", huella_anterior: "3C464DAF61ACB827C65FDA19F352A4E3BDC2C640E9E9FC4CC058073F38F12F60", fecha_hora_gen: "2024-01-01T19:20:35+01:00" };
    expect(await huella(alta2)).toBe("F7B94CFD8924EDFF273501B01EE5153E4CE8F259766F88CF6ACB8935802A2B97");
    const anul: HashInput = { ...alta2, tipo: "anulacion", tipo_factura: null, huella_anterior: "F7B94CFD8924EDFF273501B01EE5153E4CE8F259766F88CF6ACB8935802A2B97", fecha_hora_gen: "2024-01-01T19:20:40+01:00" };
    expect(await huella(anul)).toBe("177547C0D57AC74748561D054A9CEC14B4C4EA23D1BEFD6F2E69E3A388F90C68");
  });
});

describe("VERI*FACTU: validaciones", () => {
  it("NIF, NIE y CIF", () => {
    expect(nifValido("12345678Z")).toBe(true);
    expect(nifValido("12345678A")).toBe(false);
    expect(nifValido("X1234567L")).toBe(true);
    expect(nifValido("B12345674")).toBe(true);
    expect(nifValido("B12345675")).toBe(false);
  });
  it("problemas al emitir", () => {
    expect(problemaVerifactu(inv())).toBeNull();
    expect(problemaVerifactu(inv({ kind: "presupuesto", issuer: { ...inv().issuer, tax_id: "" } }))).toBeNull();
    expect(problemaVerifactu(inv({ issuer: { ...inv().issuer, tax_id: "123" } }))).toMatch(/NIF de emisor/);
    expect(problemaVerifactu(inv({ client: { name: "Pepe", tax_id: "", address: "", email: "" } }))).toMatch(/400/);
    expect(problemaVerifactu(inv({ client: { name: "Pepe", tax_id: "", address: "", email: "" }, subtotal_cents: 10000, vat_cents: 2100 }))).toBeNull();
    expect(problemaVerifactu(inv({ client: { name: "X", tax_id: "B00000001", address: "", email: "" } }))).toMatch(/cliente no es válido/);
  });
  it("fecha y hora con huso de Madrid (invierno y verano)", () => {
    expect(fechaHoraHuso(new Date("2026-12-17T10:00:00Z"))).toBe("2026-12-17T11:00:00+01:00");
    expect(fechaHoraHuso(new Date("2026-07-01T10:00:00Z"))).toBe("2026-07-01T12:00:00+02:00");
  });
});

describe("VERI*FACTU: registros, QR y XML", () => {
  it("encadena registros y elige el tipo de factura", async () => {
    const now = new Date("2026-12-17T10:00:00Z");
    const r1 = await buildRecord("alta", inv(), null, now);
    expect(r1).toMatchObject({ tipo_factura: "F1", cuota_total_cents: 21000, importe_total_cents: 121000, huella_anterior: "", anterior: null });
    expect(r1.huella).toMatch(/^[0-9A-F]{64}$/);
    const simp = await buildRecord("alta", inv({ number: "F-2", client: { name: "Pepe", tax_id: "", address: "", email: "" } }), r1, now);
    expect(simp.tipo_factura).toBe("F2");
    expect(simp.huella_anterior).toBe(r1.huella);
    expect(simp.anterior).toEqual({ num_serie: "F-2026-0001", fecha_expedicion: "2026-12-17" });
    const rect = await buildRecord("alta", inv({ number: "R-1", rectifica: { number: "F-2026-0001", issue_date: "2026-12-17" } }), simp, now);
    expect(rect.tipo_factura).toBe("R1");
    const anul = await buildRecord("anulacion", inv(), rect, now);
    expect(anul).toMatchObject({ tipo_factura: null, importe_total_cents: 0, factura: null });
  });

  it("URL del QR y matriz", async () => {
    const r = await buildRecord("alta", inv({ number: "F 1/A" }), null, new Date());
    const url = qrUrl(r, "produccion");
    expect(url).toBe("https://www2.agenciatributaria.gob.es/wlpl/TIKE-CONT/ValidarQR?nif=12345678Z&numserie=F%201%2FA&fecha=17-12-2026&importe=1210.00");
    const m = qrMatrix(url);
    expect(m.length).toBeGreaterThanOrEqual(21);
    expect(m[0][0]).toBe(true);
  });

  it("sobre SOAP con alta, rectificativa y anulación", async () => {
    const now = new Date("2026-12-17T10:00:00Z");
    const a = await buildRecord("alta", inv({ lines: [{ description: "A & <B>", quantity: 1, unit_price_cents: 100000 }] }), null, now);
    const r = await buildRecord("alta", inv({ number: "R-1", rectifica: { number: "F-2026-0001", issue_date: "2026-12-17" }, subtotal_cents: -100000, vat_cents: -21000 }), a, now);
    const n = await buildRecord("anulacion", inv(), r, now);
    const s = { nombre_productor: "P", nif_productor: "12345678Z", nombre_sistema: "Masquedf", id_sistema: "MQ", version: "1.0", numero_instalacion: "u" };
    const xml = soapEnvelope({ nombre: "Ana López", nif: "12345678Z" }, [a, r, n] as VfRecord[], s);
    expect(xml).toContain("<sf:PrimerRegistro>S</sf:PrimerRegistro>");
    expect(xml).toContain("A &amp; &lt;B&gt;");
    expect(xml).toContain("<sf:TipoRectificativa>I</sf:TipoRectificativa>");
    expect(xml).toContain("<sf:ImporteTotal>-1210.00</sf:ImporteTotal>");
    expect(xml).toContain("<sf:RegistroAnulacion>");
    expect(xml).toContain(`<sf:Huella>${r.huella}</sf:Huella>`);
    expect(xml.match(/<sum:RegistroFactura>/g)).toHaveLength(3);
  });

  it("lee la respuesta de la AEAT", () => {
    const xml = `<env:Envelope><env:Body><tikR:RespuestaRegFactuSistemaFacturacion><tikR:CSV>A-ABC123</tikR:CSV><tikR:TiempoEsperaEnvio>60</tikR:TiempoEsperaEnvio><tikR:EstadoEnvio>ParcialmenteCorrecto</tikR:EstadoEnvio>
      <tikR:RespuestaLinea><tikR:IDFactura><tik:NumSerieFactura>F-1</tik:NumSerieFactura></tikR:IDFactura><tikR:EstadoRegistro>Correcto</tikR:EstadoRegistro></tikR:RespuestaLinea>
      <tikR:RespuestaLinea><tikR:IDFactura><tik:NumSerieFactura>F-2</tik:NumSerieFactura></tikR:IDFactura><tikR:EstadoRegistro>Incorrecto</tikR:EstadoRegistro><tikR:CodigoErrorRegistro>1100</tikR:CodigoErrorRegistro><tikR:DescripcionErrorRegistro>Valor &amp; erróneo</tikR:DescripcionErrorRegistro></tikR:RespuestaLinea>
      </tikR:RespuestaRegFactuSistemaFacturacion></env:Body></env:Envelope>`;
    const r = parseRespuesta(xml);
    expect(r).toMatchObject({ estado_envio: "ParcialmenteCorrecto", csv: "A-ABC123", espera_segundos: 60, fault: null });
    expect(r.lineas).toEqual([
      { num_serie: "F-1", estado: "Correcto", codigo: undefined, descripcion: undefined },
      { num_serie: "F-2", estado: "Incorrecto", codigo: "1100", descripcion: "Valor & erróneo" },
    ]);
    expect(parseRespuesta("<faultstring>Certificado no válido</faultstring>").fault).toBe("Certificado no válido");
  });
});

describe("factura rectificativa", () => {
  it("copia los datos, niega las líneas y apunta a la original", () => {
    const d = defaultsForNew({ kind: "factura", number: "R-2026-0001", today: "2026-12-20", fallbackEmail: "", rectifies: inv() });
    expect(d.rectifica).toEqual({ number: "F-2026-0001", issue_date: "2026-12-17" });
    expect(d.lines[0]).toMatchObject({ description: "Anula: Diseño web", unit_price: "-1000,00" });
    expect(d.notes).toMatch(/^Rectifica la factura F-2026-0001 del 17\/12\/2026/);
    expect(d.client.tax_id).toBe("B12345674");
  });
});
