export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

type PlantillaSanta = (input: CartaInput) => string;

const PLANTILLAS_SANTA: PlantillaSanta[] = [
  ({ nombre, ciudad }) =>
    `Querido/a ${nombre},

¡Jo, jo, jo! Acabo de recibir tu carta junto a la chimenea del Polo Norte y me llenó el corazón de alegría saber que nos escribes desde ${ciudad}. Gracias de todo corazón por tomarte el tiempo de enviarnos tus palabras y mantener viva la magia de la Navidad.

Aquí en el taller no paramos: los elfos están envolviendo paquetes con cintas doradas y revisando la lista de deseos con muchísimo cariño. Mientras tanto, Rodolfo practica sus giros luminosos en el cielo nevado para guiar nuestro trineo sin perderse ni un segundo rumbo a ${ciudad}.

Sigue compartiendo tu bondad con quienes te rodean. ¡Nos vemos muy pronto bajo las estrellas de Nochebuena!

Con mucho cariño,
Santa Claus, Polo Norte`,

  ({ nombre, ciudad }) =>
    `¡Hola, ${nombre}!

Qué emoción tan grande abrió el buzón postal esta mañana al encontrar un sobre llegado desde ${ciudad}. Muchas gracias por tu hermosa carta; cada línea que escribiste nos dio fuerzas extra para los preparativos de diciembre.

Esta semana los elfos estuvieron afinando los últimos juguetes de madera y preparando galletas de jengibre para el viaje. El trineo ya brilla como nuevo y Rodolfo está más que listo, con la nariz bien encendida, para iluminar la ruta hasta los techos de ${ciudad}.

Guarda un lugar especial para la ilusión en estas fiestas. Te envío un abrazo enorme desde la nieve.

Con afecto navideño,
Santa Claus, Polo Norte`,

  ({ nombre, ciudad }) =>
    `Estimado/a ${nombre},

¡Jo, jo, jo! Desde los talleres nevados del Polo Norte te agradezco muchísimo por la carta tan especial que enviaste desde ${ciudad}. Leer tus deseos junto a una taza de chocolate caliente es uno de los momentos más lindos de todo el año.

Te cuento un secreto: los elfos celebraron con cascabeles cuando llegó tu mensaje, y enseguida empezaron a revisar los mapas estelares para marcar ${ciudad} en la ruta principal del trineo. Rodolfo incluso asomó la cabeza por la ventana del establo, entusiasmado por despegar rumbo a tu hogar.

Nunca dejes de creer en la magia de los pequeños gestos. ¡Felices fiestas para ti y tu familia!

Sinceramente tuyo,
Santa Claus, Polo Norte`,

  ({ nombre, ciudad }) =>
    `Querido/a ${nombre} de ${ciudad},

¡Muchas gracias por hacernos llegar tu carta! El correo mágico atravesó nubes y montañas para depositar tu mensaje directamente sobre mi escritorio de roble en el Polo Norte.

Ahora mismo los elfos están cargando sacos llenos de sorpresas y revisando las correas del trineo para que todo salga perfecto. Rodolfo ya está calentando motores en la pista de hielo y me aseguró que reconocerá las luces de ${ciudad} desde lo alto del cielo nocturno.

Te deseo una Navidad cálida, rodeada de abrazos, risas y buenos momentos.

Con todo mi cariño,
Santa Claus, Polo Norte`,

  ({ nombre, ciudad }) =>
    `¡Querido/a ${nombre}!

Gracias por escribirnos con tanto cariño desde ${ciudad}. Tu carta llegó en el momento justo: estábamos revisando los últimos detalles del gran viaje y tus palabras nos recordaron por qué esta época del año es tan maravillosa.

Los elfos ya están ultimando la lista de entregas y ajustando las campanas del trineo para que suenen con alegría en toda ${ciudad}. Rodolfo, por su parte, descansa junto a los demás renos antes de iluminar la noche más esperada del año.

Espero que estas fiestas te regalen paz, esperanza y mucha felicidad.

Un gran abrazo polar,
Santa Claus, Polo Norte`,
];

/**
 * Genera una respuesta cálida y festiva de Santa Claus a partir de plantillas.
 * Está diseñada para poder reemplazarse fácilmente en el futuro por una llamada
 * asíncrona a un modelo de IA sin cambiar la firma pública de la API.
 */
export function generarRespuesta({
  nombre,
  ciudad,
  carta,
}: CartaInput): string {
  const semilla =
    nombre.length +
    ciudad.length +
    carta.length +
    Math.floor(Math.random() * PLANTILLAS_SANTA.length);
  const indice = semilla % PLANTILLAS_SANTA.length;
  return PLANTILLAS_SANTA[indice]({ nombre, ciudad, carta });
}
