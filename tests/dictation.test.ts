import { describe, expect, it } from "vitest";
import { addDictation, applyCommands, autoCapitalize, joinTranscript, textStats } from "@/lib/tools/dictation";

describe("dictado", () => {
  it("convierte órdenes de voz en puntuación", () => {
    expect(applyCommands("hola coma qué tal punto")).toBe("hola, qué tal.");
    expect(applyCommands("abrir interrogación vienes mañana cerrar interrogación")).toBe("¿vienes mañana?");
    expect(applyCommands("fin punto y aparte siguiente")).toBe("fin.\n\nsiguiente");
    expect(applyCommands("lista dos puntos pan punto y coma leche")).toBe("lista: pan; leche");
    expect(applyCommands("bueno puntos suspensivos vale")).toBe("bueno... vale");
    // «puntual» o «comando» no son órdenes.
    expect(applyCommands("llegó puntual al comando")).toBe("llegó puntual al comando");
    // En inglés no se aplican.
    expect(applyCommands("hello punto", "en-US")).toBe("hello punto");
  });
  it("pone mayúsculas al empezar frase", () => {
    expect(autoCapitalize("hola. qué tal? ¿vienes? «sí»")).toBe("Hola. Qué tal? ¿Vienes? «Sí»");
    expect(autoCapitalize("vale, «sí»")).toBe("Vale, «sí»");
    expect(autoCapitalize("uno.\n\ndos")).toBe("Uno.\n\nDos");
  });
  it("une fragmentos con los espacios justos", () => {
    expect(joinTranscript("Hola", "qué tal")).toBe("Hola qué tal");
    expect(joinTranscript("Hola", ", qué tal")).toBe("Hola, qué tal");
    expect(joinTranscript("Fin.\n\n", "siguiente")).toBe("Fin.\n\nsiguiente");
    expect(addDictation("", "buenos días coma te escribo punto gracias")).toBe("Buenos días, te escribo. Gracias");
    expect(addDictation("Primera frase.", "segunda frase punto")).toBe("Primera frase. Segunda frase.");
  });
  it("cuenta palabras y minutos", () => {
    expect(textStats("")).toEqual({ words: 0, chars: 0, minutes: 0 });
    expect(textStats("uno dos  tres").words).toBe(3);
    expect(textStats(Array(300).fill("a").join(" ")).minutes).toBe(2);
  });
});
