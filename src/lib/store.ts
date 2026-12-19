import { randomUUID } from "crypto";

export interface CartaRegistro {
  id: string;
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
  creadaEn: string;
}

const MAX_CARTAS_EN_MEMORIA = 50;

const globalForStore = globalThis as typeof globalThis & {
  __santaCartasStore?: CartaRegistro[];
  __santaTotalCartas?: number;
};

function getStore(): CartaRegistro[] {
  if (!globalForStore.__santaCartasStore) {
    globalForStore.__santaCartasStore = [];
  }
  return globalForStore.__santaCartasStore;
}

export function guardarCarta(
  entrada: Omit<CartaRegistro, "id" | "creadaEn">
): CartaRegistro {
  const store = getStore();
  const registro: CartaRegistro = {
    id: randomUUID(),
    nombre: entrada.nombre,
    ciudad: entrada.ciudad,
    carta: entrada.carta,
    respuesta: entrada.respuesta,
    creadaEn: new Date().toISOString(),
  };

  store.unshift(registro);
  if (store.length > MAX_CARTAS_EN_MEMORIA) {
    store.length = MAX_CARTAS_EN_MEMORIA;
  }

  globalForStore.__santaTotalCartas =
    (globalForStore.__santaTotalCartas ?? store.length - 1) + 1;

  return registro;
}

export function obtenerCartasRecientes(): CartaRegistro[] {
  return [...getStore()];
}

export function obtenerTotalCartas(): number {
  return globalForStore.__santaTotalCartas ?? getStore().length;
}
