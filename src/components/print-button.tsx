"use client";

import { Button } from "./ui";

export function PrintButton({ children = "Imprimir / Guardar PDF" }: { children?: React.ReactNode }) {
  return (
    <Button type="button" onClick={() => window.print()}>
      {children}
    </Button>
  );
}
