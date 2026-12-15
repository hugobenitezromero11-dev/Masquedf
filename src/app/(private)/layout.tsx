import { SiteHeader } from "@/components/site-header";

export default function PrivateLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader />
      <div className="flex-1">{children}</div>
    </>
  );
}
