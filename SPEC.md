# SPEC — La Correspondencia de Santa

Especificación técnica y funcional de la aplicación web **La Correspondencia de Santa** (*Oficina Postal Oficial del Polo Norte*).

---

## 1. Objetivo

Permitir que cualquier persona escriba su carta navideña desde la web, la envíe al Polo Norte y reciba de inmediato una respuesta cálida y personalizada de Santa Claus en formato de postal, además de poder consultar las cartas enviadas recientemente en un buzón compartido.

La aplicación está diseñada como una base limpia, modular y lista para desplegarse en contenedores sobre **Google Cloud Run**, dejando preparada la arquitectura para incorporar inteligencia artificial y persistencia en base de datos en iteraciones posteriores.

---

## 2. Stack técnico

- **Framework:** Next.js `15.5.29` (App Router, `output: "standalone"`).
- **UI y librería base:** React `19.1.0`, TypeScript `^5`.
- **Estilos y tipografía:** Tailwind CSS `4.1.18` (`@tailwindcss/postcss`), Google Fonts (`Playfair Display` y `Plus Jakarta Sans`).
- **Backend:** Next.js Route Handlers (`src/app/api/carta/route.ts`).
- **Calidad de código:** ESLint `^9` con `eslint-config-next`.
- **Contenedorización y despliegue:** Docker multi-etapa (`node:20-alpine`) escuchando en `0.0.0.0:8080` para Google Cloud Run.

---

## 3. Funcionalidades

La interfaz principal (`src/app/page.tsx`) se organiza en un diseño responsivo de **dos paneles**:

### Formulario de envío (panel izquierdo)
- Tres campos controlados con validación en cliente y servidor:
  - **Tu nombre**
  - **Tu ciudad**
  - **Tu carta para Santa** (con contador en tiempo real y límite máximo de **500 caracteres**).
- **Chips de sugerencias rápidas** (5 frases temáticas clicables) para completar o enriquecer la carta sin superar el límite de 500 caracteres.
- Botón **«Enviar carta al Polo Norte»** que deshabilita entradas durante el envío y muestra errores claros ante campos vacíos o exceso de caracteres.

### Postal de Santa (panel derecho — pestaña *Postal de Santa*)
- Al enviar el formulario, activa un estado de carga animado con el mensaje: **«Los elfos están entregando tu carta...»**.
- Una vez recibida la respuesta de `POST /api/carta`, renderiza una **postal navideña** con borde clásico (`.borde-postal`), matasellos y sello decorativo, nombre y ciudad del destinatario, el cuerpo de la respuesta de Santa y un resumen de la carta enviada junto con su fecha/hora.

### Cartas recientes (panel derecho — pestaña *Cartas recientes*)
- Consulta `GET /api/carta` al cargar la página y ofrece un botón **«Actualizar»** para refrescar la lista.
- Muestra un contador en la pestaña y lista las cartas enviadas (de la más reciente a la más antigua) con remitente, ciudad, fecha/hora y el texto de la carta.
- Cada tarjeta incluye un botón **«Ver postal»** que abre la postal de respuesta correspondiente en la pestaña *Postal de Santa*.

---

## 4. Estructura de archivos

```text
correspondencia-santa/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── carta/
│   │   │       └── route.ts    # Handlers GET y POST (validación y respuestas HTTP)
│   │   ├── globals.css         # Variables de color navideñas y clase .borde-postal
│   │   ├── layout.tsx          # Fuentes Google (Playfair Display / Plus Jakarta Sans) y metadata
│   │   └── page.tsx            # UI principal de dos paneles (formulario + buzón con pestañas)
│   └── lib/
│       ├── santa.ts            # generarRespuesta({ nombre, ciudad, carta }) con 5 plantillas
│       └── store.ts            # Almacenamiento en memoria (globalThis, máximo 50 cartas)
├── public/                     # Activos estáticos públicos
├── .dockerignore               # Excluye node_modules, .next, .git, .env*, etc.
├── .gcloudignore               # Excluye node_modules, .next, .git, .env*, etc. en Cloud Build
├── .gitignore                  # Reglas estándar de Next.js + exclusión de .env*
├── Dockerfile                  # Build multi-etapa (deps -> builder -> runner en 0.0.0.0:8080)
├── eslint.config.mjs           # Configuración de ESLint
├── next.config.ts              # Configuración de Next.js con output: "standalone"
├── package.json                # Dependencias y scripts (dev, build, start, lint)
├── postcss.config.mjs          # Plugin PostCSS para Tailwind CSS v4
├── SPEC.md                     # Documentación de la aplicación
└── tsconfig.json               # Configuración de TypeScript
```

---

## 5. Cómo correr en local

Requisitos previos: **Node.js >= 20.14.0** y **npm**.

1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```
3. Abrir en el navegador:
   ```text
   http://localhost:3000
   ```

Comandos útiles adicionales:
- Verificar linting: `npm run lint`
- Generar compilación de producción (`standalone`): `npm run build`
- Ejecutar la compilación de producción: `npm run start`

---

## 6. Cómo desplegar en Cloud Run

El proyecto ya cuenta con `output: "standalone"`, `Dockerfile` multi-etapa (`PORT=8080`, `HOSTNAME="0.0.0.0"`) y `.gcloudignore`.

1. Asegúrate de tener seleccionado el proyecto de Google Cloud y habilitadas las APIs necesarias (`cloudbuild.googleapis.com`, `artifactregistry.googleapis.com` y `run.googleapis.com`):
   ```bash
   gcloud config set project TU_PROJECT_ID
   gcloud services enable cloudbuild.googleapis.com artifactregistry.googleapis.com run.googleapis.com
   ```
2. Despliega directamente desde la raíz del repositorio usando Cloud Build:
   ```bash
   gcloud run deploy correspondencia-santa \
     --source . \
     --region us-central1 \
     --allow-unauthenticated
   ```
3. Al finalizar, Cloud Run entregará la URL pública HTTPS del servicio.

*(Opcional)* Para probar la imagen Docker localmente antes de desplegar:
```bash
docker build -t correspondencia-santa .
docker run -p 8080:8080 correspondencia-santa
```

---

## 7. Decisiones tomadas

- **Respuestas prediseñadas sin IA por ahora (`src/lib/santa.ts`):** se implementaron 5 plantillas cálidas y festivas en español dentro de `generarRespuesta({ nombre, ciudad, carta })` que mencionan al remitente, su ciudad, los elfos, Rodolfo y el trineo. El endpoint `POST /api/carta` ya usa `await generarRespuesta(...)`, por lo que reemplazarla por una función asíncrona conectada a un LLM no requiere cambios en el contrato HTTP ni en la UI.
- **Almacenamiento en memoria del servidor (`src/lib/store.ts`):** las cartas se guardan en un arreglo en memoria anclado a `globalThis.__santaCartasStore` con un límite máximo de 50 registros recientes (`MAX_CARTAS_EN_MEMORIA = 50`). Esto evita configurar infraestructura externa en la primera versión, aunque los datos se pierden al reiniciar la instancia o escalar a múltiples contenedores en Cloud Run.
- **Route Handler dinámico (`dynamic = "force-dynamic"`):** configurado en `src/app/api/carta/route.ts` para evitar que Next.js cachee estáticamente `GET /api/carta` y asegurar que siempre devuelva el estado actual en memoria.
- **Tailwind CSS fijado en `4.1.18`:** se fijó esta versión exacta en `package.json` para garantizar compatibilidad con Node `v20.14.0` en local (las versiones 4.3.x dependen de `magic-string` solo ESM mediante `require()`).
- **Salida `standalone` en Next.js:** reduce el tamaño de la imagen final en el `Dockerfile` copiando únicamente `.next/standalone`, `.next/static` y `public` sobre un usuario sin privilegios (`nextjs`).

---

## 8. Pendientes

- **Conectar un modelo de IA para generar las respuestas de Santa:** reemplazar la lógica de plantillas en `src/lib/santa.ts` por una llamada a un modelo generativo (por ejemplo, Gemini a través de `@google/genai` o Vertex AI), usando el texto real de la carta para personalizar aún más cada postal y manteniendo un fallback seguro ante errores o cuotas.
- **Guardar las cartas de forma permanente:** migrar el almacenamiento en memoria de `src/lib/store.ts` a una base de datos persistente (como Cloud Firestore, Cloud SQL / PostgreSQL o Supabase) para conservar las cartas entre reinicios e instancias de Cloud Run.
- **Mejoras recomendadas antes de producción masiva:** agregar limitación de tasa (*rate limiting*) o protección anti-spam en `POST /api/carta`, moderación de contenido en entradas públicas mostradas en *Cartas recientes* y pruebas automatizadas (unitarias y E2E).
