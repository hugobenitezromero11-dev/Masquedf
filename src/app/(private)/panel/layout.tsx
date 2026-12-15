import { PanelNav } from "@/components/panel-nav";
import { ReminderWatcher } from "@/components/reminder-watcher";
import { requireSubscriber } from "@/lib/auth/guards";

export default async function PanelLayout({ children }: LayoutProps<"/panel">) {
  // Primera barrera; cada página y cada acción vuelven a comprobarlo.
  await requireSubscriber();
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6 lg:flex-row lg:py-10">
      <aside className="no-print shrink-0 space-y-4 lg:w-60">
        <PanelNav />
        <ReminderWatcher />
      </aside>
      <main id="contenido" className="min-w-0 flex-1">
        {children}
      </main>
    </div>
  );
}
