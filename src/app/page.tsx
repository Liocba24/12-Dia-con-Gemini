"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { NieveSutil } from "@/components/NieveSutil";

interface CartaItem {
  id: string;
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
  nivel_espiritu_navideno?: number | null;
  personalidad?: string | null;
  creadaEn?: string | null;
  createdAt?: string | null;
}

type PestanaBuzon = "postal" | "recientes";

const MAX_CARACTERES = 500;

const SUGERENCIAS_RAPIDAS = [
  {
    etiqueta: "Unión y salud",
    texto:
      "Este año deseo sobre todo salud, alegría y muchos momentos compartidos junto a mi familia y amigos.",
  },
  {
    etiqueta: "Agradecer el año",
    texto:
      "Quiero darte las gracias por todo lo bueno que aprendí este año y pedirte fuerzas para seguir dando lo mejor de mí.",
  },
  {
    etiqueta: "Paz para mi ciudad",
    texto:
      "Ojalá que esta Navidad traiga paz, solidaridad y sonrisas a cada rincón de mi ciudad.",
  },
  {
    etiqueta: "Quiero un perro",
    texto:
      "Este año me encantaría tener un perro compañero para cuidarlo, sacarlo a pasear y darle muchísimo cariño.",
  },
  {
    etiqueta: "Quiero aprender a programar",
    texto:
      "Quiero aprender a programar para crear mis propias páginas web, juegos y proyectos increíbles desde cero.",
  },
  {
    etiqueta: "Agradecer a Messi",
    texto:
      "También quiero agradecer a Messi por tantas alegrías, su humildad y por hacernos emocionar en cada partido.",
  },
  {
    etiqueta: "Una Pole Position para Colapinto",
    texto:
      "Quiero pedir una Pole Position para Franco Colapinto en la Fórmula 1 para festejarla con todo el corazón.",
  },
  {
    etiqueta: "Un Podio para Colapinto",
    texto:
      "También deseo ver a Franco Colapinto subirse a un podio en la Fórmula 1 en la próxima temporada.",
  },
  {
    etiqueta: "Primer trabajo en tecnología",
    texto:
      "Ojalá el próximo año consiga mi primer trabajo en tecnología y pueda seguir creciendo en cada desafío.",
  },
  {
    etiqueta: "Viajar en familia",
    texto:
      "Sueño con hacer un viaje inolvidable en familia el próximo año y conocer nuevos paisajes juntos.",
  },
  {
    etiqueta: "Nochebuena en familia",
    texto:
      "Deseo una Nochebuena llena de risas, abrazos y una mesa compartida con toda la gente que quiero.",
  },
];

function formatearFecha(iso?: string | null): string {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

function separarFirmaPostal(respuesta: string): {
  cuerpo: string;
  firma: string;
} {
  const firmaEsperada = "Santa Claus, Polo Norte";
  const texto = respuesta.trim();
  if (texto.endsWith(firmaEsperada)) {
    return {
      cuerpo: texto.slice(0, texto.length - firmaEsperada.length).trimEnd(),
      firma: firmaEsperada,
    };
  }
  return {
    cuerpo: texto,
    firma: firmaEsperada,
  };
}

export default function Home() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");

  const [pestanaActiva, setPestanaActiva] = useState<PestanaBuzon>("postal");
  const [enviando, setEnviando] = useState(false);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);
  const [errorFormulario, setErrorFormulario] = useState<string | null>(null);
  const [errorRecientes, setErrorRecientes] = useState<string | null>(null);

  const [postalActiva, setPostalActiva] = useState<CartaItem | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaItem[]>([]);
  const [totalRecibidas, setTotalRecibidas] = useState(0);

  const cargarCartasRecientes = useCallback(async () => {
    setCargandoRecientes(true);
    setErrorRecientes(null);
    try {
      const res = await fetch("/api/cartas", { cache: "no-store" });
      if (!res.ok) {
        throw new Error("No se pudieron cargar las cartas recientes.");
      }
      const data = (await res.json()) as {
        cartas?: CartaItem[];
        totalRecibidas?: number;
      };
      const lista = Array.isArray(data.cartas) ? data.cartas : [];
      setCartasRecientes(lista);
      setTotalRecibidas(
        typeof data.totalRecibidas === "number"
          ? data.totalRecibidas
          : lista.length
      );
    } catch {
      setErrorRecientes(
        "No pudimos consultar el buzón en este momento. Intenta actualizar."
      );
    } finally {
      setCargandoRecientes(false);
    }
  }, []);

  useEffect(() => {
    void cargarCartasRecientes();
  }, [cargarCartasRecientes]);

  const aplicarSugerencia = (textoSugerido: string) => {
    setErrorFormulario(null);
    setCarta((prev) => {
      const actual = prev.trim();
      if (!actual) {
        return textoSugerido.slice(0, MAX_CARACTERES);
      }
      if (actual.includes(textoSugerido)) {
        return prev;
      }
      const combinado = `${actual} ${textoSugerido}`;
      return combinado.slice(0, MAX_CARACTERES);
    });
  };

  const manejarEnvio = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorFormulario(null);

    const nombreLimpio = nombre.trim();
    const ciudadLimpia = ciudad.trim();
    const cartaLimpia = carta.trim();

    if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
      setErrorFormulario(
        "Completa tu nombre, tu ciudad y tu carta antes de enviarla al Polo Norte."
      );
      return;
    }

    if (cartaLimpia.length > MAX_CARACTERES) {
      setErrorFormulario(
        `Tu carta no puede superar los ${MAX_CARACTERES} caracteres.`
      );
      return;
    }

    setEnviando(true);
    setPestanaActiva("postal");

    try {
      const res = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombreLimpio,
          ciudad: ciudadLimpia,
          carta: cartaLimpia,
        }),
      });

      const data = (await res.json()) as {
        respuesta?: string;
        carta?: CartaItem;
        totalRecibidas?: number;
        error?: string;
      };

      const respuestaTexto =
        typeof data.respuesta === "string"
          ? data.respuesta
          : data.carta?.respuesta;

      if (!res.ok || !respuestaTexto) {
        setErrorFormulario(
          data.error ?? "Los renos tuvieron un contratiempo. Intenta de nuevo."
        );
        return;
      }

      const postalNueva: CartaItem = data.carta
        ? {
            ...data.carta,
            carta: data.carta.carta || cartaLimpia,
            creadaEn:
              data.carta.creadaEn ||
              data.carta.createdAt ||
              new Date().toISOString(),
          }
        : {
            id: crypto.randomUUID(),
            nombre: nombreLimpio,
            ciudad: ciudadLimpia,
            carta: cartaLimpia,
            respuesta: respuestaTexto,
            creadaEn: new Date().toISOString(),
          };

      setPostalActiva(postalNueva);
      setCartasRecientes((prev) => [
        postalNueva,
        ...prev.filter((item) => item.id !== postalNueva.id),
      ]);
      setTotalRecibidas((prev) =>
        typeof data.totalRecibidas === "number" ? data.totalRecibidas : prev + 1
      );
      setCarta("");
    } catch {
      setErrorFormulario(
        "No pudimos conectar con la oficina postal del Polo Norte. Intenta nuevamente."
      );
    } finally {
      setEnviando(false);
    }
  };

  const caracteresRestantes = MAX_CARACTERES - carta.length;

  return (
    <div className="relative min-h-screen px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      {/* Orbes difuminados de fondo para acentuar el efecto vidrio */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#38bdf8]/25 blur-3xl" />
        <div className="absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-[#7dd3fc]/20 blur-3xl" />
        <div className="absolute -bottom-28 left-1/3 h-80 w-80 rounded-full bg-white/15 blur-3xl" />
      </div>

      <NieveSutil />

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Encabezado festivo */}
        <header className="mb-8 text-center sm:mb-10">
          <div className="mb-3 inline-flex items-center gap-2.5 rounded-full border border-[#7dd3fc]/40 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wider text-white uppercase shadow-sm backdrop-blur-md">
            <span aria-hidden="true" className="text-[#7dd3fc]">
              ✦
            </span>
            <span>Oficina Postal Oficial del Polo Norte</span>
            <span aria-hidden="true" className="text-[#7dd3fc]">
              ✦
            </span>
          </div>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-white drop-shadow-sm sm:text-5xl">
            La Correspondencia de Santa
          </h1>
          <div
            aria-hidden="true"
            className="mx-auto mt-3 flex max-w-xs items-center justify-center gap-3"
          >
            <span className="h-px flex-1 bg-[#7dd3fc]/45" />
            <span className="text-xs font-bold text-[#7dd3fc]">❄</span>
            <span className="h-px flex-1 bg-[#7dd3fc]/45" />
          </div>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#d7ecff] sm:text-base">
            Escribe tus deseos navideños, envíalos por correo expreso de renos y
            recibe una postal personal de Santa Claus directo en tu buzón.
          </p>

          {/* Contador visible de cartas recibidas */}
          <div className="mt-5 flex justify-center">
            <div
              aria-live="polite"
              className="vidrio-polar inline-flex items-center gap-3 rounded-2xl border border-[#7dd3fc]/40 px-4 py-2 text-sm text-white"
            >
              <span
                aria-hidden="true"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#38bdf8]/20 text-base text-[#bae6fd]"
              >
                📬
              </span>
              <span className="font-medium text-[#d7ecff]">
                Cartas recibidas por Santa:
              </span>
              <span className="min-w-8 rounded-full bg-[#38bdf8] px-2.5 py-0.5 text-center text-sm font-bold text-[#071b34] tabular-nums">
                {totalRecibidas}
              </span>
            </div>
          </div>
        </header>

        {/* Diseño en dos paneles */}
        <main className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Panel izquierdo: Formulario */}
          <section
            aria-labelledby="titulo-formulario"
            className="vidrio-polar rounded-2xl border border-[#7dd3fc]/30 p-5 sm:p-7 lg:col-span-5"
          >
            <div className="mb-5 flex items-center justify-between border-b border-white/15 pb-4">
              <div>
                <h2
                  id="titulo-formulario"
                  className="font-serif text-xl font-bold text-white sm:text-2xl"
                >
                  Escribe tu carta
                </h2>
                <p className="mt-0.5 text-xs font-medium text-[#bae6fd] sm:text-sm">
                  Correo aéreo directo al taller navideño
                </p>
              </div>
              <span
                aria-hidden="true"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#7dd3fc]/50 bg-white/15 text-xl text-white backdrop-blur-sm"
              >
                ✉
              </span>
            </div>

            <form onSubmit={manejarEnvio} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="nombre"
                  className="mb-1.5 block text-sm font-semibold text-white"
                >
                  Tu nombre
                </label>
                <input
                  id="nombre"
                  name="nombre"
                  type="text"
                  autoComplete="given-name"
                  placeholder="Ej. Sofía"
                  value={nombre}
                  onChange={(e) => {
                    setNombre(e.target.value);
                    if (errorFormulario) setErrorFormulario(null);
                  }}
                  disabled={enviando}
                  className="w-full rounded-xl border border-[#7dd3fc]/45 bg-white/95 px-3.5 py-2.5 text-base text-[#0b1f3a] placeholder:text-[#4e6785] focus:border-[#38bdf8] focus:ring-2 focus:ring-[#7dd3fc]/45 focus:outline-none disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor="ciudad"
                  className="mb-1.5 block text-sm font-semibold text-white"
                >
                  Tu ciudad
                </label>
                <input
                  id="ciudad"
                  name="ciudad"
                  type="text"
                  autoComplete="address-level2"
                  placeholder="Ej. Buenos Aires"
                  value={ciudad}
                  onChange={(e) => {
                    setCiudad(e.target.value);
                    if (errorFormulario) setErrorFormulario(null);
                  }}
                  disabled={enviando}
                  className="w-full rounded-xl border border-[#7dd3fc]/45 bg-white/95 px-3.5 py-2.5 text-base text-[#0b1f3a] placeholder:text-[#4e6785] focus:border-[#38bdf8] focus:ring-2 focus:ring-[#7dd3fc]/45 focus:outline-none disabled:opacity-60"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-baseline justify-between gap-2">
                  <label
                    htmlFor="carta"
                    className="block text-sm font-semibold text-white"
                  >
                    Tu carta para Santa
                  </label>
                  <span
                    className={`text-xs font-semibold tabular-nums ${
                      caracteresRestantes <= 40
                        ? "text-[#fda4af]"
                        : "text-[#bae6fd]"
                    }`}
                  >
                    {carta.length} / {MAX_CARACTERES}
                  </span>
                </div>
                <textarea
                  id="carta"
                  name="carta"
                  rows={5}
                  maxLength={MAX_CARACTERES}
                  placeholder="Querido Santa, este año me gustaría contarte..."
                  value={carta}
                  onChange={(e) => {
                    setCarta(e.target.value);
                    if (errorFormulario) setErrorFormulario(null);
                  }}
                  disabled={enviando}
                  className="w-full resize-y rounded-xl border border-[#7dd3fc]/45 bg-white/95 px-3.5 py-2.5 text-base leading-relaxed text-[#0b1f3a] placeholder:text-[#4e6785] focus:border-[#38bdf8] focus:ring-2 focus:ring-[#7dd3fc]/45 focus:outline-none disabled:opacity-60"
                />
              </div>

              {/* Chips de sugerencias rápidas */}
              <div>
                <p className="mb-2 text-xs font-bold tracking-wide text-[#bae6fd] uppercase">
                  Sugerencias rápidas
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGERENCIAS_RAPIDAS.map((sugerencia) => (
                    <button
                      key={sugerencia.etiqueta}
                      type="button"
                      disabled={enviando}
                      onClick={() => aplicarSugerencia(sugerencia.texto)}
                      className="cursor-pointer rounded-full border border-[#7dd3fc]/45 bg-[#38bdf8]/15 px-3 py-1.5 text-xs font-semibold text-[#e0f2fe] transition hover:border-[#bae6fd] hover:bg-[#38bdf8] hover:text-[#071b34] focus:ring-2 focus:ring-[#7dd3fc]/45 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      + {sugerencia.etiqueta}
                    </button>
                  ))}
                </div>
              </div>

              {errorFormulario && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#fda4af]/50 bg-[#9f1239]/55 px-3.5 py-2.5 text-sm font-semibold text-[#fff1f2] backdrop-blur-sm"
                >
                  {errorFormulario}
                </div>
              )}

              <button
                type="submit"
                disabled={enviando}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#bae6fd]/60 bg-[#38bdf8] px-5 py-3.5 text-base font-bold text-[#071b34] shadow-md transition hover:bg-[#7dd3fc] focus:ring-4 focus:ring-[#7dd3fc]/40 focus:outline-none disabled:cursor-wait disabled:opacity-75"
              >
                <span>
                  {enviando
                    ? "Enviando al Polo Norte..."
                    : "Enviar carta al Polo Norte"}
                </span>
              </button>
            </form>
          </section>

          {/* Panel derecho: Buzón postal navideño */}
          <section
            aria-label="Buzón postal navideño"
            className="vidrio-polar rounded-2xl border border-[#7dd3fc]/30 p-5 sm:p-7 lg:col-span-7"
          >
            {/* Barra de pestañas */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
              <div
                role="tablist"
                aria-label="Vistas del buzón"
                className="inline-flex w-full rounded-xl border border-white/15 bg-[#07172b]/65 p-1 backdrop-blur-md sm:w-auto"
              >
                <button
                  role="tab"
                  type="button"
                  aria-selected={pestanaActiva === "postal"}
                  onClick={() => setPestanaActiva("postal")}
                  className={`flex-1 cursor-pointer rounded-lg px-4 py-2 text-sm font-semibold transition sm:flex-none ${
                    pestanaActiva === "postal"
                      ? "bg-white text-[#0b2545] shadow-xs"
                      : "text-[#cde6fd] hover:text-white"
                  }`}
                >
                  Postal de Santa
                </button>
                <button
                  role="tab"
                  type="button"
                  aria-selected={pestanaActiva === "recientes"}
                  onClick={() => setPestanaActiva("recientes")}
                  className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition sm:flex-none ${
                    pestanaActiva === "recientes"
                      ? "bg-[#38bdf8] text-[#071b34] shadow-xs"
                      : "text-[#cde6fd] hover:text-white"
                  }`}
                >
                  <span>Cartas recientes</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-bold tabular-nums ${
                      pestanaActiva === "recientes"
                        ? "bg-[#071b34] text-white"
                        : "bg-white/15 text-white"
                    }`}
                  >
                    {cartasRecientes.length}
                  </span>
                </button>
              </div>

              {pestanaActiva === "recientes" && (
                <button
                  type="button"
                  onClick={() => void cargarCartasRecientes()}
                  disabled={cargandoRecientes}
                  className="cursor-pointer rounded-lg border border-[#7dd3fc]/40 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 disabled:opacity-50"
                >
                  {cargandoRecientes ? "Actualizando..." : "Actualizar"}
                </button>
              )}
            </div>

            {/* Contenido de pestaña: Postal de Santa */}
            {pestanaActiva === "postal" && (
              <div role="tabpanel" aria-label="Postal de Santa">
                {enviando ? (
                  <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#7dd3fc]/45 bg-[#07172b]/45 p-8 text-center backdrop-blur-md">
                    <div
                      aria-hidden="true"
                      className="mb-4 flex h-14 w-14 animate-bounce items-center justify-center rounded-full border border-[#7dd3fc]/60 bg-[#38bdf8]/20 text-3xl shadow-sm"
                    >
                      🛷
                    </div>
                    <p className="font-serif text-xl font-bold text-white">
                      Los elfos están entregando tu carta...
                    </p>
                    <p className="mt-2 max-w-sm text-sm text-[#cde6fd]">
                      Están sellando tu sobre en el Polo Norte para que Santa
                      pueda responderte enseguida.
                    </p>
                  </div>
                ) : postalActiva ? (
                  (() => {
                    const { cuerpo, firma } = separarFirmaPostal(
                      postalActiva.respuesta
                    );
                    return (
                      <div className="drop-shadow-[0_18px_28px_rgba(2,10,24,0.55)]">
                        <article className="borde-sello-postal p-3.5 sm:p-4">
                          <div className="borde-aereo rounded-sm p-[3px]">
                            <div className="bg-[#f8fcff] p-4 sm:p-6">
                              {/* Cabecera de postal real: líneas de dirección y estampilla */}
                              <div className="mb-5 flex flex-wrap items-start justify-between gap-4 border-b border-[#0b2b52]/15 pb-4">
                                <div className="min-w-[190px] flex-1">
                                  <p className="text-[11px] font-bold tracking-[0.22em] text-[#0369a1] uppercase">
                                    Correo Aéreo · Postal Oficial
                                  </p>
                                  <div className="mt-2.5 space-y-1.5 border-l-2 border-[#38bdf8] pl-3">
                                    <p className="border-b border-dashed border-[#0b2b52]/20 pb-1 text-xs font-semibold tracking-wide text-[#4e6785] uppercase">
                                      Para:{" "}
                                      <span className="font-hand text-xl font-bold tracking-normal text-[#0b1f3a] normal-case">
                                        {postalActiva.nombre}
                                      </span>
                                    </p>
                                    <p className="border-b border-dashed border-[#0b2b52]/20 pb-1 text-xs font-semibold tracking-wide text-[#4e6785] uppercase">
                                      Destino:{" "}
                                      <span className="font-hand text-lg font-semibold tracking-normal text-[#0369a1] normal-case">
                                        {postalActiva.ciudad}
                                      </span>
                                    </p>
                                  </div>
                                </div>

                                {/* Matasellos + estampilla troquelada */}
                                <div className="flex items-center gap-1.5">
                                  <div className="hidden flex-col items-end sm:flex">
                                    <div className="flex h-16 w-16 -rotate-6 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#0b2b52]/55 bg-[#e0f2fe]/60 text-center text-[9px] leading-tight font-bold text-[#0b2b52] uppercase">
                                      <span>Oficina</span>
                                      <span>Polo Norte</span>
                                      <span className="text-[#0284c7]">
                                        ★ 25 Dic
                                      </span>
                                    </div>
                                    <span className="mt-1 text-[10px] font-bold tracking-widest text-[#0369a1]/60">
                                      ≈≈≈≈≈≈
                                    </span>
                                  </div>

                                  <div className="sello-estampilla flex h-20 w-16 shrink-0 flex-col items-center justify-center p-2 text-center shadow-sm">
                                    <span
                                      aria-hidden="true"
                                      className="text-2xl leading-none"
                                    >
                                      ❄️
                                    </span>
                                    <span className="mt-1 text-[8px] font-bold tracking-widest text-[#bae6fd] uppercase">
                                      Polo Norte
                                    </span>
                                    <span className="text-[8px] font-semibold text-white/90">
                                      ★ 1a Clase
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* Cuerpo del mensaje en tipografía manuscrita */}
                              <div className="space-y-4">
                                <p className="font-hand text-[22px] leading-[1.5] whitespace-pre-line text-[#0b1f3a] sm:text-[25px]">
                                  {cuerpo}
                                </p>

                                {/* Firma manuscrita destacada */}
                                <div className="flex justify-end pt-2">
                                  <div className="border-t border-[#0369a1]/25 pt-2 text-right">
                                    <p className="font-hand text-2xl font-bold text-[#0b2b52] sm:text-3xl">
                                      {firma}
                                    </p>
                                  </div>
                                </div>
                              </div>

                              {/* Pie de postal con extracto de la carta original */}
                              <div className="mt-6 rounded-lg border border-[#bae6fd] bg-[#f0f9ff] p-3.5">
                                <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#1e4b7a]">
                                  <span>Tu carta recibida</span>
                                  <span>
                                    {formatearFecha(
                                      postalActiva.creadaEn ||
                                        postalActiva.createdAt
                                    )}
                                  </span>
                                </div>
                                <p className="text-sm leading-relaxed text-[#0b1f3a] italic">
                                  &ldquo;{postalActiva.carta}&rdquo;
                                </p>
                              </div>
                            </div>
                          </div>
                        </article>
                      </div>
                    );
                  })()
                ) : (
                  <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#7dd3fc]/40 bg-[#07172b]/40 p-8 text-center backdrop-blur-md">
                    <div
                      aria-hidden="true"
                      className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#7dd3fc]/45 bg-white/15 text-2xl text-white"
                    >
                      📮
                    </div>
                    <h3 className="font-serif text-xl font-bold text-white">
                      Tu buzón está esperando noticias
                    </h3>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-[#d7ecff]">
                      Completa el formulario de la izquierda y presiona{" "}
                      <strong className="font-semibold text-[#7dd3fc]">
                        &ldquo;Enviar carta al Polo Norte&rdquo;
                      </strong>{" "}
                      para recibir la postal de respuesta de Santa Claus.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Contenido de pestaña: Cartas recientes */}
            {pestanaActiva === "recientes" && (
              <div role="tabpanel" aria-label="Cartas recientes">
                {errorRecientes && (
                  <div
                    role="alert"
                    className="mb-4 rounded-xl border border-[#fda4af]/50 bg-[#9f1239]/55 px-4 py-3 text-sm font-medium text-[#fff1f2]"
                  >
                    {errorRecientes}
                  </div>
                )}

                {cargandoRecientes && cartasRecientes.length === 0 ? (
                  <div className="flex min-h-[280px] items-center justify-center text-sm font-medium text-[#d7ecff]">
                    Revisando la correspondencia del taller...
                  </div>
                ) : cartasRecientes.length === 0 ? (
                  <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#7dd3fc]/40 bg-[#07172b]/40 p-8 text-center backdrop-blur-md">
                    <p className="font-serif text-lg font-bold text-white">
                      Aún no hay cartas en el buzón
                    </p>
                    <p className="mt-1.5 max-w-sm text-sm text-[#cde6fd]">
                      ¡Sé la primera persona en enviar su carta navideña al Polo
                      Norte!
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-3">
                    {cartasRecientes.map((item) => (
                      <li
                        key={item.id}
                        className="rounded-xl border border-[#7dd3fc]/25 bg-white/10 p-4 backdrop-blur-md transition hover:border-[#7dd3fc]/60 hover:bg-white/15"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <p className="font-serif text-base font-bold text-white">
                              {item.nombre}{" "}
                              <span className="font-sans text-xs font-semibold text-[#7dd3fc]">
                                · {item.ciudad}
                              </span>
                            </p>
                            <p className="text-xs font-medium text-[#bae6fd]">
                              {formatearFecha(item.creadaEn || item.createdAt)}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setPostalActiva(item);
                              setPestanaActiva("postal");
                            }}
                            className="cursor-pointer rounded-lg border border-white/40 bg-white px-3 py-1 text-xs font-bold text-[#0b2545] transition hover:bg-[#bae6fd]"
                          >
                            Ver postal
                          </button>
                        </div>

                        <p className="mt-2.5 text-sm leading-relaxed text-[#f0f9ff]">
                          &ldquo;{item.carta}&rdquo;
                        </p>

                        {(typeof item.nivel_espiritu_navideno === "number" ||
                          item.personalidad) && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {typeof item.nivel_espiritu_navideno ===
                              "number" && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-[#7dd3fc]/45 bg-[#38bdf8]/20 px-2.5 py-0.5 text-xs font-semibold text-[#e0f2fe]">
                                <span aria-hidden="true">✨</span>
                                <span>
                                  Espíritu navideño:{" "}
                                  {item.nivel_espiritu_navideno}/10
                                </span>
                              </span>
                            )}
                            {item.personalidad && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/15 px-2.5 py-0.5 text-xs font-semibold text-white">
                                <span aria-hidden="true">🎅</span>
                                <span>{item.personalidad}</span>
                              </span>
                            )}
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
