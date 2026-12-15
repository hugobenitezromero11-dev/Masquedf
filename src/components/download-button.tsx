"use client";

import { buttonVariants, cx, type ButtonVariant } from "./ui";

export function downloadText(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Descarga un texto generado en el servidor o en el cliente como fichero. */
export function DownloadButton({
  filename,
  content,
  mime = "text/plain",
  children,
  variant = "secondary",
  className,
  title,
}: {
  filename: string;
  content: string;
  mime?: string;
  children: React.ReactNode;
  variant?: ButtonVariant;
  className?: string;
  title?: string;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={() => downloadText(filename, content, mime)}
      className={cx(buttonVariants[variant], className)}
    >
      {children}
    </button>
  );
}
