import { NextResponse } from "next/server";
import { getFirestore } from "@/lib/firestore";

// Evita que Next.js cachee la respuesta durante el build
export const dynamic = "force-dynamic";

export async function GET() {
    try {
        const db = getFirestore();
        const snapshot = await db
            .collection("cartas")
            .orderBy("createdAt", "desc")
            .limit(20)
            .get();

        const cartas = snapshot.docs.map((doc) => {
            const data = doc.data();
            const createdIso = data.createdAt?.toDate
                ? data.createdAt.toDate().toISOString()
                : null;
            return {
                id: doc.id,
                nombre: data.nombre || "Anónimo",
                ciudad: data.ciudad || "",
                carta: data.carta || "",
                respuesta: data.respuesta || "",
                nivel_espiritu_navideno:
                    typeof data.nivel_espiritu_navideno === "number"
                        ? data.nivel_espiritu_navideno
                        : null,
                personalidad:
                    typeof data.personalidad === "string"
                        ? data.personalidad
                        : null,
                creadaEn: createdIso,
                createdAt: createdIso,
            };
        });

        return NextResponse.json({ cartas }, { status: 200 });
    } catch (error) {
        console.error("Error leyendo cartas recientes:", error);
        return NextResponse.json(
            { error: "No pudimos abrir el buzón de cartas recientes." },
            { status: 500 }
        );
    }
}