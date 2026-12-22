import { Children, cloneElement, isValidElement, type CSSProperties, type ReactElement, type ReactNode } from "react";
import { TitleInView } from "./title-in-view";

/**
 * Títulos con relieve 3D cuyas letras entran una a una girando.
 *
 * - Todo el movimiento es CSS (globals.css, «Títulos 3D»): no depende de que cargue JavaScript.
 * - El texto sigue entero en el HTML (las palabras no se cortan) y `aria-label` evita que
 *   los lectores de pantalla lo deletreen.
 * - Un <span className="t3d-hl"> dentro del texto sale en color.
 */

const MAX_TOTAL_MS = 900;

function plain(node: ReactNode): string {
  return Children.toArray(node)
    .map((n) => (typeof n === "string" || typeof n === "number" ? String(n) : isValidElement<{ children?: ReactNode; "aria-hidden"?: unknown }>(n) && !n.props["aria-hidden"] ? plain(n.props.children) : ""))
    .join("");
}

/** Parte el texto en palabras (que no se rompen) y letras numeradas, conservando las etiquetas de dentro. */
function split(node: ReactNode, count: { n: number }): ReactNode {
  return Children.map(Children.toArray(node), (child) => {
    if (typeof child === "string" || typeof child === "number") {
      return String(child)
        .split(/(\s+)/)
        .map((word, w) =>
          word === "" ? null : /^\s+$/.test(word) ? (
            " "
          ) : (
            <span key={w} className="t3d-w">
              {Array.from(word).map((ch, i) => (
                <i key={i} style={{ "--i": count.n++ } as CSSProperties}>
                  {ch}
                </i>
              ))}
            </span>
          ),
        );
    }
    if (!isValidElement(child)) return child;
    const el = child as ReactElement<{ children?: ReactNode; "aria-hidden"?: unknown }>;
    if (el.props["aria-hidden"] || el.props.children === undefined) return el;
    return cloneElement(el, undefined, split(el.props.children, count));
  });
}

export function Title3D({
  as: Tag = "h2",
  children,
  className = "",
  id,
  tone = "light",
  now,
  flat = false,
}: {
  as?: "h1" | "h2" | "h3" | "p";
  children: ReactNode;
  className?: string;
  id?: string;
  /** Color del fondo sobre el que va el título. */
  tone?: "light" | "dark";
  /** Entra nada más cargar (por defecto, solo los h1). El resto espera a verse en pantalla. */
  now?: boolean;
  /** Sin relieve: solo la entrada letra a letra (antetítulos y textos pequeños). */
  flat?: boolean;
}) {
  const count = { n: 0 };
  const letters = split(children, count);
  const step = Math.min(26, MAX_TOTAL_MS / Math.max(1, count.n));
  const text = plain(children).replace(/\s+/g, " ").trim();
  // `aria-label` solo vale en encabezados: en un párrafo, el texto entero va oculto a la vista.
  const heading = Tag !== "p";
  const content = heading ? letters : (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{letters}</span>
    </>
  );
  const props = {
    id,
    "aria-label": heading ? text : undefined,
    className: `${flat ? "t3d-flat" : "t3d"} ${tone === "dark" ? "t3d-dark" : ""} ${className}`,
    style: { "--step": `${step.toFixed(1)}ms` } as CSSProperties,
  };
  if (now ?? Tag === "h1") {
    return (
      <Tag {...props} className={`${props.className} t3d-go`}>
        {content}
      </Tag>
    );
  }
  return (
    <TitleInView as={Tag} {...props}>
      {content}
    </TitleInView>
  );
}
