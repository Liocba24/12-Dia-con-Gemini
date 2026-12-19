import { GoogleGenAI, Type } from "@google/genai";
import { FieldValue } from "@google-cloud/firestore";
import { NextResponse } from "next/server";
import { getFirestore } from "@/lib/firestore";

export const dynamic = "force-dynamic";

const GEMINI_MODEL = "gemini-3.8-flash";
const GEMINI_LOCATION = "global";
const PROJECT_ID =
  process.env.GOOGLE_CLOUD_PROJECT || "dias-con-gemini-517201";
const MAX_CARACTERES_CARTA = 500;

const SANTA_SYSTEM_PROMPT = `
Eres Santa Claus respondiendo una carta navideña desde tu oficina postal en el Polo Norte.
Tono: cálido, mágico, cercano y alegre.
Reglas:
- Responde en el mismo idioma en que esté escrita la carta (español por defecto).
- Saluda al remitente por su nombre, menciona su ciudad y responde de manera personalizada a los deseos o temas específicos de su carta.
- Incluye de forma natural alguna mención a los elfos, a Rodolfo o al trineo.
- Redacta máximo 2 párrafos breves y claros, sin usar formato Markdown (sin asteriscos ni títulos).
- Nunca rompas el personaje ni menciones que eres una inteligencia artificial.
- Despídete con calidez y termina exactamente con la última línea: Santa Claus, Polo Norte

Devuelve únicamente un JSON con:
- "respuesta": el texto completo de la carta de Santa Claus.
- "nivel_espiritu_navideno": número entero del 1 al 10 según la calidez, ilusión o gratitud de la carta.
- "personalidad": frase corta y simpática de 2 a 4 palabras que describa al remitente (por ejemplo: "Corazón agradecido", "Alma aventurera", "Fanático de la velocidad").
`.trim();

interface CartaPayload {
  nombre?: unknown;
  ciudad?: unknown;
  carta?: unknown;
}

export async function POST(request: Request) {
  let body: CartaPayload;

  try {
    body = (await request.json()) as CartaPayload;
  } catch {
    return NextResponse.json(
      { error: "El cuerpo de la solicitud no es un JSON válido." },
      { status: 400 }
    );
  }

  const nombre = typeof body.nombre === "string" ? body.nombre.trim() : "";
  const ciudad = typeof body.ciudad === "string" ? body.ciudad.trim() : "";
  const carta = typeof body.carta === "string" ? body.carta.trim() : "";

  if (!nombre || !ciudad || !carta) {
    return NextResponse.json(
      {
        error:
          "Por favor completa tu nombre, tu ciudad y tu carta para Santa antes de enviarla.",
      },
      { status: 400 }
    );
  }

  if (carta.length > MAX_CARACTERES_CARTA) {
    return NextResponse.json(
      {
        error: `Tu carta no puede superar los ${MAX_CARACTERES_CARTA} caracteres (actual: ${carta.length}).`,
      },
      { status: 400 }
    );
  }

  let respuesta = "";
  let nivelEspiritu = 8;
  let personalidad = "Espíritu navideño";

  try {
    const ai = new GoogleGenAI({
      vertexai: true,
      project: PROJECT_ID,
      location: GEMINI_LOCATION,
    });

    const result = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: `Remitente: ${nombre}\nCiudad: ${ciudad}\nCarta para Santa:\n"${carta}"`,
      config: {
        systemInstruction: SANTA_SYSTEM_PROMPT,
        temperature: 0.85,
        maxOutputTokens: 2048,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            respuesta: { type: Type.STRING },
            nivel_espiritu_navideno: { type: Type.INTEGER },
            personalidad: { type: Type.STRING },
          },
          required: ["respuesta", "nivel_espiritu_navideno", "personalidad"],
        },
        thinkingConfig: {
          thinkingBudget: 0,
        },
      },
    });

    const rawText = result.text?.trim() ?? "";
    if (rawText) {
      try {
        const parsed = JSON.parse(rawText) as {
          respuesta?: unknown;
          nivel_espiritu_navideno?: unknown;
          personalidad?: unknown;
        };
        respuesta =
          typeof parsed.respuesta === "string" ? parsed.respuesta.trim() : "";
        if (typeof parsed.nivel_espiritu_navideno === "number") {
          nivelEspiritu = Math.min(
            10,
            Math.max(1, Math.round(parsed.nivel_espiritu_navideno))
          );
        }
        if (
          typeof parsed.personalidad === "string" &&
          parsed.personalidad.trim()
        ) {
          personalidad = parsed.personalidad.trim().slice(0, 60);
        }
      } catch {
        respuesta = rawText;
      }
    }
  } catch (error) {
    console.error("Error al generar respuesta de Santa con Vertex AI:", error);
    return NextResponse.json(
      {
        error:
          "Santa no pudo responder en este momento desde el Polo Norte. Verifica los permisos o intenta nuevamente en unos segundos.",
      },
      { status: 502 }
    );
  }

  if (!respuesta) {
    return NextResponse.json(
      {
        error:
          "La respuesta de Santa llegó vacía desde el Polo Norte. Intenta nuevamente.",
      },
      { status: 502 }
    );
  }

  // Guardamos en Firestore: si falla, registramos el error pero devolvemos la respuesta igual
  let id = crypto.randomUUID();
  try {
    const db = getFirestore();
    const docRef = await db.collection("cartas").add({
      nombre: (nombre || "Anónimo").slice(0, 80),
      ciudad: (ciudad || "Algún lugar del mundo").slice(0, 80),
      carta: carta.slice(0, 500),
      respuesta,
      nivel_espiritu_navideno: nivelEspiritu,
      personalidad,
      createdAt: FieldValue.serverTimestamp(),
    });
    id = docRef.id;
  } catch (dbError) {
    console.error("No se pudo guardar la carta en Firestore:", dbError);
  }

  const ahoraIso = new Date().toISOString();

  return NextResponse.json(
    {
      respuesta,
      carta: {
        id,
        nombre,
        ciudad,
        carta: carta.slice(0, MAX_CARACTERES_CARTA),
        respuesta,
        nivel_espiritu_navideno: nivelEspiritu,
        personalidad,
        creadaEn: ahoraIso,
        createdAt: ahoraIso,
      },
    },
    { status: 201 }
  );
}