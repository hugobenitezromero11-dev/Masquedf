import { BRAND } from "@/lib/brand";
import { ButtonLink, Card } from "./ui";

export function ComingSoon() {
  return (
    <Card>
      <h1 className="text-xl font-bold">Muy pronto disponible</h1>
      <p className="mt-2 text-sm text-slate-600">
        Estamos ultimando {BRAND.name}. Escríbenos y te avisaremos en cuanto se
        abran los registros.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <ButtonLink href="/contacto">Contactar</ButtonLink>
        <ButtonLink href="/" variant="secondary">Volver al inicio</ButtonLink>
      </div>
    </Card>
  );
}
