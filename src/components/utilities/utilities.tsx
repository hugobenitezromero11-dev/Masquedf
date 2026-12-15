"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useState } from "react";
import { AudioTool } from "./audio-tool";
import { ImageTool } from "./image-tool";
import { PasswordTool } from "./password-tool";
import { QrTool } from "./qr-tool";
import { SplitTool } from "./split-tool";
import { UTILITY_TABS, type UtilityTab } from "./tabs";

const PANELS: Record<UtilityTab, () => React.ReactNode> = {
  qr: () => <QrTool />,
  imagenes: () => <ImageTool />,
  audio: () => <AudioTool />,
  claves: () => <PasswordTool />,
  gastos: () => <SplitTool />,
};

export function Utilities({ initial }: { initial: UtilityTab }) {
  const [tab, setTab] = useState<UtilityTab>(initial);
  const select = (t: UtilityTab) => {
    setTab(t);
    window.history.replaceState(null, "", `?h=${t}`);
  };
  return (
    <div className="space-y-6">
      <LayoutGroup id="util">
        <div role="tablist" aria-label="Utilidades" className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
          {UTILITY_TABS.map((t, i) => {
            const on = tab === t.id;
            return (
              <motion.button
                key={t.id}
                role="tab"
                id={`tab-${t.id}`}
                aria-selected={on}
                aria-controls={`panel-${t.id}`}
                type="button"
                onClick={() => select(t.id)}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.4 }}
                className={`relative flex items-center gap-3 overflow-hidden rounded-2xl border p-3 text-left transition-shadow ${on ? "border-transparent text-white shadow-lg" : "border-slate-200 bg-white hover:shadow-md"}`}
              >
                {on && <motion.span layoutId="util-active" className={`absolute inset-0 bg-gradient-to-br ${t.color}`} transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                <span className={`relative grid h-10 w-10 shrink-0 place-items-center rounded-xl text-lg ${on ? "bg-white/20" : `bg-gradient-to-br ${t.color} text-white`}`} aria-hidden="true">{t.emoji}</span>
                <span className="relative min-w-0">
                  <span className="block text-sm font-bold leading-tight">{t.label}</span>
                  <span className={`mt-0.5 block text-xs leading-snug ${on ? "text-white/85" : "text-slate-500"}`}>{t.text}</span>
                </span>
              </motion.button>
            );
          })}
        </div>
      </LayoutGroup>
      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          role="tabpanel"
          id={`panel-${tab}`}
          aria-labelledby={`tab-${tab}`}
          initial={{ opacity: 0, y: 14, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
          transition={{ duration: 0.3 }}
        >
          {PANELS[tab]()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
