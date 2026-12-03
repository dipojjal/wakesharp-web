import type { en } from '../en';
export const home = {
  "title": "Alarma fuerte para sueño profundo | WakeSharp",
  "hero": {
    "kicker": "El despertador para quienes tienen el sueño pesado",
    "heading": {
      "pre": "Despertador ",
      "accent": "con misiones",
      "post": "que se asegura de que te despiertes"
    },
    "lede": "Cuando suena tu alarma, WakeSharp te da una misión que completar: busca un objeto y escanéalo, haz sentadillas o flexiones contadas por la cámara de tu iPhone, camina un poco o resuelve unos problemas de matemáticas. Si la pospones, vuelve a sonar en menos de un minuto, hasta que completes la misión.",
    "phoneAlt": "Tu próxima alarma y el resumen de la mañana"
  },
  "mission": {
    "alt": "Las misiones disponibles",
    "heading": {
      "pre": "Misiones que ",
      "accent": "te sacan de la cama",
      "post": ""
    },
    "lede": "Elige una de estas misiones o pon hasta cuatro en secuencia. Esta es la selección de iPhone 2.30; Google Play tiene la versión 2.9, así que Sentadillas y Flexiones por ahora son solo para iPhone. Las misiones de cámara, movimiento y voz necesitan los permisos y el hardware correspondientes.",
    "missions": [
      {
        "name": "Problemas de matemáticas",
        "kind": "Mente",
        "body": "Rondas rápidas de cálculo que hay que acertar.",
        "id": "math_sprint"
      },
      {
        "name": "Parejas de Memoria",
        "kind": "Mente",
        "body": "Voltea las cartas y encuentra cada pareja.",
        "id": "memory_match"
      },
      {
        "name": "Recordar Secuencia",
        "kind": "Mente",
        "body": "Repite un patrón de toques que crece cada ronda.",
        "id": "sequence_recall"
      },
      {
        "name": "Choque de Colores",
        "kind": "Mente",
        "body": "Toca el color de la tinta, no la palabra.",
        "id": "colour_clash"
      },
      {
        "name": "Escríbelo",
        "kind": "Mente",
        "body": "Escribe una frase palabra por palabra, sin autocorrección.",
        "id": "type_quote"
      },
      {
        "name": "Prueba con Foto",
        "kind": "Cámara",
        "body": "Vuelve a tomar la foto del lugar que elegiste la noche anterior.",
        "id": "photo_proof"
      },
      {
        "name": "Escanear un Objeto",
        "kind": "Cámara",
        "body": "Levántate y apunta la cámara a un objeto de tu lista.",
        "id": "object_scan"
      },
      {
        "name": "Tráelo",
        "kind": "Cámara",
        "body": "Busca algo azul, o algo de lo que bebas.",
        "id": "fetch"
      },
      {
        "name": "Control facial",
        "kind": "Cámara",
        "body": "Abre los ojos ante la cámara y sigue la indicación.",
        "id": "face_check"
      },
      {
        "name": "Corta la fruta",
        "kind": "Cámara",
        "body": "Corta la fruta en el aire con el dedo.",
        "id": "fruit_slash"
      },
      {
        "name": "Camínalo",
        "kind": "Movimiento",
        "body": "Da pasos de verdad, contados por tu teléfono.",
        "id": "walk_steps"
      },
      {
        "name": "Primera Luz",
        "kind": "Movimiento",
        "body": "Ve a una ventana y sostén el teléfono a la luz.",
        "id": "first_light"
      },
      {
        "name": "Sentadillas",
        "kind": "Movimiento · iPhone",
        "body": "Haz sentadillas con seguimiento de cámara en el propio dispositivo.",
        "id": "squats"
      },
      {
        "name": "Flexiones",
        "kind": "Movimiento · iPhone",
        "body": "Haz flexiones sobre el teléfono, en el suelo, contadas por la cámara.",
        "id": "push_ups"
      },
      {
        "name": "Nombra Cinco",
        "kind": "Voz",
        "body": "Nombra en voz alta cinco cosas de una categoría.",
        "id": "name_five"
      },
      {
        "name": "Sorpréndeme",
        "kind": "Cualquiera",
        "body": "Una misión distinta cada mañana.",
        "id": "surprise"
      }
    ],
    "note": "Las misiones forman parte de la alarma que creas, así que el trato se cierra la noche anterior, no se negocia a las 6 de la mañana."
  },
  "smart": {
    "alt": "El editor de alarma de calendario, configurado para sonar 90 minutos antes de la primera reunión",
    "heading": {
      "pre": "Te despierta antes de tu ",
      "accent": "primera reunión",
      "post": ""
    },
    "lede": "«Suena 90 minutos antes de mi primera reunión». WakeSharp lee tu calendario en tu propio dispositivo, lo vuelve a comprobar durante la noche y mueve la alarma cuando la reunión se mueve. Solo lectura, opcional y nunca se transmite.",
    "shifts": "Tampoco todas las semanas son semanas. Las rotaciones de turnos se ocupan de los patrones que no son semanales -dos días, dos noches, cuatro libres- con un calendario de vista previa y una forma de saltarte una fecha concreta sin borrar nada. Los perfiles cambian un conjunto entero de alarmas de golpe: trabajo, vacaciones o guardia. Búsqueda, orden y una vista Hoy mantienen la lista a raya cuando hay muchas.",
    "labels": "Ponle nombre a aquello para lo que te levantas -entrenar, el trayecto al trabajo, el desayuno- y la etiqueta se escribe sola."
  },
  "together": {
    "heading": {
      "pre": "Trae a ",
      "accent": "alguien contigo",
      "post": ""
    },
    "lede": "Crea una alarma de grupo y comparte su enlace de invitación. La alarma de todos suena a la misma hora, cada uno en su teléfono, y el grupo puede ver quién ya se ha levantado.",
    "cards": [
      {
        "title": "Alarma de grupo",
        "body": "Crea una alarma de grupo desde el botón de más y envía el enlace de invitación. Se activa cuando se une el primer amigo, y cada mañana muestra quién ya se ha levantado, quién ha pospuesto y quién sigue dormido. Necesita una cuenta de WakeSharp, para que tus amigos vean que te has levantado. Por ahora solo en iPhone: la versión 2.9 de Google Play no la tiene."
      }
    ],
    "note": "La invitación es un enlace. El teléfono que lo abre se une al grupo y luego configura la alarma con un toque."
  },
  "platforms": {
    "heading": {
      "pre": "La misma app. ",
      "accent": "Los dos teléfonos.",
      "post": ""
    },
    "lede": "WakeSharp también está en Google Play, donde la versión actual es la 2.9. Su canal de audio, sus permisos y sus ajustes de batería difieren de los del iPhone, y no incluye las funciones más recientes del iPhone que se mencionan en esta página. Estas imágenes muestran iPhone y Apple Watch, no Android ni Wear OS. Consulta en la app instalada las misiones y los controles disponibles en tu plataforma. WakeSharp necesita {ios} en iPhone, o {android} en Android. Las apps de reloj necesitan watchOS 26 o Wear OS 3.",
    "watch": "En iPhone, tocar «Ya estoy despierto» en el Apple Watch retrasa la alarma del teléfono un minuto. Completa la misión en el iPhone para detener las repeticiones. El reloj debe estar cargado, conectado y configurado.",
    "account": "No necesitas una cuenta de WakeSharp, salvo para las alarmas de grupo. Iniciar sesión con Apple o Google es opcional y permite guardar alarmas, historial, preferencias y pequeñas miniaturas de fotos objetivo. La comparación de fotos y el calendario se procesan en el dispositivo. Los eventos no salen de él. Consulta la política de privacidad."
  },
  "reliable": {
    "heading": {
      "pre": "Sabrás que va a sonar, ",
      "accent": "la noche anterior",
      "post": ""
    },
    "lede": "La mayoría de las apps de alarma descubren que fallaron en el mismo momento que tú. WakeSharp comprueba lo que de verdad detiene una alarma -permisos, volumen de alarma, ajustes de notificaciones, superposición en la pantalla de bloqueo, restricciones de batería- y empieza por un veredicto, no por una promesa.",
    "items": [
      {
        "title": "Un veredicto, no una lista de comprobación",
        "body": "Una sola línea arriba del todo: sonará, puede que no suene o no puede sonar."
      },
      {
        "title": "Honesta sobre lo que no puede ver",
        "body": "Cuando el teléfono no nos lo dice, lo reconoce; nunca una marca verde."
      },
      {
        "title": "Arreglos de un toque donde existen",
        "body": "E instrucciones claras donde no."
      },
      {
        "title": "«No sonó» tiene respuesta",
        "body": "La causa demostrable, o la admisión de que no pudimos saberlo."
      }
    ],
    "note": "Está en Ajustes, y el recordatorio de antes de dormir incluye el peor hallazgo para que lo veas cuando todavía hay tiempo de arreglarlo."
  },
  "pricing": {
    "heading": {
      "pre": "Un plan, ",
      "accent": "todo incluido",
      "post": ""
    },
    "lede": "WakeSharp Ilimitado es la app entera: todas las misiones para despertar, las alarmas de grupo, las alarmas de calendario, las rotaciones de turnos y los perfiles, tu historial completo de Agudeza, y todas las escenas de Lark y todos los fondos. WakeSharp no muestra anuncios.",
    "unlimited": {
      "name": "WakeSharp Ilimitado",
      "perYear": "/año",
      "perMonth": "/mes",
      "yearly": "Anual",
      "monthlyPlan": "Mensual",
      "trialBadge": "{trialDays} días de prueba gratis",
      "trial": "**Gratis durante {trialDays} días**, y después {annual} al año",
      "trialCancel": "Cancela al menos 24 horas antes de que termine la prueba y no se te cobrará nada.",
      "monthly": "Se cobra cada mes, sin prueba gratis",
      "included": "Los dos planes incluyen todo WakeSharp Ilimitado:",
      "features": [
        "Todas las misiones para despertar, y hasta cuatro seguidas si quieres",
        "Tu historial completo de Agudeza, con insignias y logros",
        "Alarmas de calendario que pueden moverse cuando se mueve tu primera reunión",
        "Rotaciones de turnos, perfiles y todas las alarmas que necesites",
        "La comprobación de fiabilidad y todos los tonos de alarma",
        "Todas las escenas de Lark, los fondos de alarma y las celebraciones",
        "Alarmas de grupo en iPhone, y la app de reloj para las dos muñecas",
        "Sin anuncios"
      ]
    },
    "billing": "Los planes anual y mensual los cobra Apple o Google y se renuevan hasta que los canceles; puedes cancelarlos en cualquier momento desde tu cuenta de la tienda, y ten en cuenta que borrar la app no cancela una suscripción. La prueba gratis es para nuevos suscriptores que cumplan los requisitos. Consulta los [Términos](terms).",
    "usdNote": "Los precios se muestran en dólares estadounidenses; App Store y Google Play muestran el precio para tu país."
  },
  "faq": {
    "heading": {
      "pre": "Preguntas, ",
      "accent": "con respuesta",
      "post": ""
    },
    "items": [
      {
        "q": "¿De verdad suena en Silencio, Concentración o No molestar?",
        "a": "El comportamiento depende de la plataforma, y depende de los permisos. En iPhone, WakeSharp usa AlarmKit de Apple, que permite sonar a través del modo Silencio y de Concentración una vez que has concedido el acceso a alarmas; si lo rechazas o lo revocas, WakeSharp no puede programar absolutamente nada. En Android usa el canal dedicado a las alarmas, que suena a través del modo silencio, y a través de No molestar cuando este permite las alarmas -Silencio total bloquea todos los sonidos, incluidas las alarmas-, y muestra una alerta a pantalla completa sobre la pantalla de bloqueo, siempre que estén concedidos los permisos de alarmas exactas, notificaciones y pantalla de bloqueo. Lo que ninguna app puede hacer es sonar en un teléfono apagado o sin batería, así que para cualquier cosa que de verdad no puedas perderte, pon una segunda alarma en otro dispositivo."
      },
      {
        "q": "¿Cómo compruebo que mi alarma va a sonar de verdad?",
        "a": "Abre Ajustes → Fiabilidad de la alarma. WakeSharp lee las condiciones de tu teléfono que pueden detener una alarma -permisos, volumen de alarma, ajustes de notificaciones, superposición en la pantalla de bloqueo, restricciones de batería- y empieza por un veredicto claro en lugar de una promesa. Cuando la plataforma no nos dice algo, lo reconoce en vez de mostrar una marca verde, porque una lista que convierte en silencio las incógnitas en aprobados es peor que ninguna lista. Si alguna vez una alarma falla, la app puede decirte después la causa demostrable, o admitir que no pudo averiguarla."
      },
      {
        "q": "¿Tengo que hacer cuentas a las 6 de la mañana?",
        "a": "Elige una de estas misiones o pon hasta cuatro en secuencia. Esta es la selección de iPhone 2.30; Google Play tiene la versión 2.9, así que Sentadillas y Flexiones por ahora son solo para iPhone. Las misiones de cámara, movimiento y voz necesitan los permisos y el hardware correspondientes."
      },
      {
        "q": "¿Puedo hacer trampa y saltarme la misión?",
        "a": "En iPhone, si la detienes o la pospones, vuelve a sonar en menos de 30 segundos, hasta que completes la misión. La versión 2.9 de Google Play vuelve a sonar un minuto después, durante una hora como máximo. Los controles del teléfono siguen funcionando. Una habitación a oscuras o un permiso rechazado tampoco cambian la misión por otra más fácil: la app te avisa, o te vuelve a pedir el permiso."
      },
      {
        "q": "¿Qué hace la cámara?",
        "a": "Elige un objeto, como una botella, una taza o un lavabo. Cuando suene la alarma, apunta la cámara hacia él. La confirmación verde indica que WakeSharp lo ha reconocido. El reconocimiento se realiza en tu teléfono. No necesitas una cuenta de WakeSharp, salvo para las alarmas de grupo. Iniciar sesión con Apple o Google es opcional y permite guardar alarmas, historial, preferencias y pequeñas miniaturas de fotos objetivo. La comparación de fotos y el calendario se procesan en el dispositivo. Los eventos no salen de él. Consulta la política de privacidad."
      },
      {
        "q": "¿WakeSharp registra mi sueño?",
        "a": "No. No hay ningún tipo de seguimiento del sueño: ni micrófono escuchando por la noche, ni fases del sueño, ni puntuación de tu noche, ni opinión sobre cuándo te dormiste. El podómetro se lee durante la misión de caminar y en ningún otro momento. WakeSharp mide lo lúcido que estás una vez que te has levantado, y nada antes de eso. Las únicas cosas con forma de sueño que tiene son una hora de acostarte que planificas tú y sonidos opcionales para relajarte antes de dormir."
      },
      {
        "q": "¿Qué lee exactamente de mi calendario?",
        "a": "Tus próximos eventos, en solo lectura, enteramente en tu dispositivo, con un único fin: calcular a qué hora despertarte. No se transmite nada a ningún sitio. Es opcional, y todas las demás funciones funcionan si lo rechazas."
      },
      {
        "q": "¿Necesito una cuenta?",
        "a": "No necesitas una cuenta de WakeSharp, salvo para las alarmas de grupo. Iniciar sesión con Apple o Google es opcional y permite guardar alarmas, historial, preferencias y pequeñas miniaturas de fotos objetivo. La comparación de fotos y el calendario se procesan en el dispositivo. Los eventos no salen de él. Consulta la política de privacidad."
      },
      {
        "q": "¿Qué pasa si mi reloj está sin batería?",
        "a": "En iPhone, tocar «Ya estoy despierto» en el Apple Watch retrasa la alarma del teléfono un minuto. Completa la misión en el iPhone para detener las repeticiones. El reloj debe estar cargado, conectado y configurado."
      },
      {
        "q": "¿Cuánto cuesta WakeSharp?",
        "a": "Hay un solo plan, WakeSharp Ilimitado, y lo incluye todo. Los nuevos suscriptores pueden empezar con {trialDays} días de prueba gratis del plan anual, y después {annual} al año, o elegir el plan mensual a {monthly} al mes, que no tiene prueba. Los precios están en dólares estadounidenses; App Store y Google Play muestran el precio para tu país. WakeSharp no muestra anuncios."
      },
      {
        "q": "Compré Lifetime (de por vida). ¿Lo conservo?",
        "a": "Sí. Lifetime fue un pago único y sigue siendo tuyo: nada se renueva y no hay nada que cancelar. Restaurar compras lo recupera en un teléfono nuevo, con la misma cuenta de Apple o Google."
      },
      {
        "q": "¿Cómo cancelo?",
        "a": "A través de App Store o Google Play, en cualquier momento, incluso durante la prueba gratis. Borrar la app no cancela una suscripción."
      },
      {
        "q": "¿Me rastrea?",
        "a": "WakeSharp no muestra anuncios, pero sí compra anuncios en otros sitios, y mide qué anuncio o enlace te trajo a la app y si eso terminó en una prueba o en una suscripción. En iPhone te lo pregunta primero: si te niegas, tu identificador de publicidad nunca se lee y las redes publicitarias solo ven resultados agregados de las campañas. En Android funciona como describe la política de privacidad. Las analíticas del producto se pueden desactivar en Ajustes, y las etiquetas de tus alarmas y los detalles de tu calendario nunca se envían. La política de privacidad enumera exactamente qué sale de tu dispositivo."
      }
    ]
  },
  "fromBlog": {
    "heading": {
      "pre": "Del ",
      "accent": "blog",
      "post": ""
    },
    "more": "Ver todos los artículos"
  },
  "cta": {
    "heading": {
      "pre": "Mañana empieza ",
      "accent": "esta noche",
      "post": ""
    },
    "lede": "Pon una alarma. Descubre cómo se siente de verdad una mañana lúcida."
  }
} satisfies typeof en.home;
