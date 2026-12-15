import { SiteHeader } from "@/components/site-header";
import { ComingSoon } from "@/components/coming-soon";
import { signupsOpen } from "@/lib/env";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader />
      <main id="contenido" className="flex flex-1 items-start justify-center px-4 py-12">
        <div className="w-full max-w-md">{signupsOpen() ? children : <ComingSoon />}</div>
      </main>
    </>
  );
}
