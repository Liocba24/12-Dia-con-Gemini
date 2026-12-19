interface CopoConfig {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
  soloDesktop?: boolean;
}

const COPOS: CopoConfig[] = [
  { id: 1, left: "3%", size: 5, duration: "13s", delay: "-2s", opacity: 0.6 },
  { id: 2, left: "7%", size: 4, duration: "17s", delay: "-9s", opacity: 0.45, soloDesktop: true },
  { id: 3, left: "11%", size: 6, duration: "12s", delay: "-5s", opacity: 0.55 },
  { id: 4, left: "15%", size: 3, duration: "19s", delay: "-13s", opacity: 0.4, soloDesktop: true },
  { id: 5, left: "19%", size: 5, duration: "14s", delay: "-4s", opacity: 0.5 },
  { id: 6, left: "23%", size: 4, duration: "16s", delay: "-11s", opacity: 0.45, soloDesktop: true },
  { id: 7, left: "27%", size: 6, duration: "13s", delay: "-7s", opacity: 0.55 },
  { id: 8, left: "31%", size: 4, duration: "18s", delay: "-1s", opacity: 0.4, soloDesktop: true },
  { id: 9, left: "35%", size: 5, duration: "15s", delay: "-8s", opacity: 0.55 },
  { id: 10, left: "39%", size: 3, duration: "20s", delay: "-14s", opacity: 0.4, soloDesktop: true },
  { id: 11, left: "43%", size: 6, duration: "12s", delay: "-3s", opacity: 0.6 },
  { id: 12, left: "47%", size: 4, duration: "16s", delay: "-10s", opacity: 0.45, soloDesktop: true },
  { id: 13, left: "51%", size: 5, duration: "14s", delay: "-6s", opacity: 0.55 },
  { id: 14, left: "55%", size: 3, duration: "19s", delay: "-16s", opacity: 0.4, soloDesktop: true },
  { id: 15, left: "59%", size: 5, duration: "15s", delay: "-12s", opacity: 0.5 },
  { id: 16, left: "63%", size: 4, duration: "17s", delay: "-15s", opacity: 0.45, soloDesktop: true },
  { id: 17, left: "67%", size: 6, duration: "13s", delay: "-4s", opacity: 0.55 },
  { id: 18, left: "71%", size: 4, duration: "18s", delay: "-9s", opacity: 0.4, soloDesktop: true },
  { id: 19, left: "75%", size: 5, duration: "14s", delay: "-2s", opacity: 0.55 },
  { id: 20, left: "79%", size: 3, duration: "20s", delay: "-11s", opacity: 0.4, soloDesktop: true },
  { id: 21, left: "83%", size: 6, duration: "12s", delay: "-7s", opacity: 0.6 },
  { id: 22, left: "87%", size: 4, duration: "16s", delay: "-13s", opacity: 0.45, soloDesktop: true },
  { id: 23, left: "91%", size: 5, duration: "15s", delay: "-5s", opacity: 0.55 },
  { id: 24, left: "95%", size: 4, duration: "17s", delay: "-8s", opacity: 0.45, soloDesktop: true },
  { id: 25, left: "9%", size: 7, duration: "11s", delay: "-6s", opacity: 0.5 },
  { id: 26, left: "29%", size: 3, duration: "18s", delay: "-15s", opacity: 0.35, soloDesktop: true },
  { id: 27, left: "49%", size: 7, duration: "11s", delay: "-1s", opacity: 0.5 },
  { id: 28, left: "69%", size: 3, duration: "19s", delay: "-17s", opacity: 0.35, soloDesktop: true },
  { id: 29, left: "89%", size: 6, duration: "13s", delay: "-10s", opacity: 0.55 },
  { id: 30, left: "14%", size: 4, duration: "16s", delay: "-3s", opacity: 0.45, soloDesktop: true },
  { id: 31, left: "54%", size: 4, duration: "15s", delay: "-14s", opacity: 0.45 },
  { id: 32, left: "77%", size: 4, duration: "17s", delay: "-12s", opacity: 0.45, soloDesktop: true },
];

/**
 * Capa decorativa de nieve sutil detrás del contenido.
 * Usa únicamente transformaciones CSS (translate3d) y reduce la cantidad
 * de partículas en pantallas pequeñas para cuidar el rendimiento móvil.
 */
export function NieveSutil() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {COPOS.map((copo) => (
        <span
          key={copo.id}
          className={`copo-nieve ${copo.soloDesktop ? "hidden sm:block" : "block"}`}
          style={{
            left: copo.left,
            width: `${copo.size}px`,
            height: `${copo.size}px`,
            opacity: copo.opacity,
            animationDuration: copo.duration,
            animationDelay: copo.delay,
          }}
        />
      ))}
    </div>
  );
}
