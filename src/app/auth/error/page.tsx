import { SiteHeader } from "@/components/site-header";
import { Alert, ButtonLink } from "@/components/ui";

export default function AuthErrorPage() {
  return (
    <>
      <SiteHeader />
      <main id="contenido" className="mx-auto w-full max-w-md flex-1 px-4 py-12">
        <Alert kind="error" title="El enlace no es válido o ha caducado">
          Vuelve a solicitarlo o inicia sesión de nuevo.
        </Alert>
        <div className="mt-6 flex gap-3">
          <ButtonLink href="/login">Entrar</ButtonLink>
          <ButtonLink href="/recuperar" variant="secondary">Recuperar contraseña</ButtonLink>
        </div>
      </main>
    </>
  );
}
