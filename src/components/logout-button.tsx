import { logoutAction } from "@/app/(auth)/actions";
import { SubmitButton } from "./submit-button";

export function LogoutButton() {
  return (
    <form action={logoutAction}>
      <SubmitButton variant="secondary" pendingText="Saliendo…">Salir</SubmitButton>
    </form>
  );
}
