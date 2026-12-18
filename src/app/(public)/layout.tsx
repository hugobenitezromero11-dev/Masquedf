import { SiteHeader } from "@/components/site-header";
import { StickyTrialCta } from "@/components/landing/sticky-trial-cta";
import { WhatsAppButton } from "@/components/whatsapp-button";

export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader />
      <main id="contenido" className="flex-1 overflow-x-clip">
        {children}
      </main>
      <StickyTrialCta />
      <WhatsAppButton />
    </>
  );
}
