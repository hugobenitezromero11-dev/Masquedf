"use client";

import { Alert, Button } from "@/components/ui";

export default function PanelError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="space-y-4">
      <Alert kind="error" title="Algo ha fallado">
        No hemos podido cargar esta sección. Comprueba tu conexión e inténtalo de nuevo.
      </Alert>
      <Button onClick={reset}>Reintentar</Button>
    </div>
  );
}
