/* Simulador de perfil inversionista · Prototipo DataLab para Skandia (dic-2026)
   - Perfiles con los nombres que ya usa skandia.co/inversiones: Prudente, Observador y Arriesgado.
   - Portafolios, plazos, montos mínimos y tipo de activo tomados del catálogo de la landing (3-dic-2026).
   - Las tasas de los escenarios son SUPUESTOS DE EJEMPLO para el prototipo: Skandia las define con Cumplimiento. */
window.SK_DATOS = {
  version: "2026-12-03",

  preguntas: [
    {
      id: "objetivo",
      corta: "Tu meta",
      titulo: "¿Para qué quieres invertir?",
      ayuda: "Elige la que más se parezca a tu meta principal.",
      opciones: [
        { v: "respaldo", t: "Tener un respaldo para imprevistos", icono: "escudo", foto: "assets/img/meta-respaldo.webp" },
        { v: "meta", t: "Cumplir una meta: vivienda, estudio o viaje", icono: "bandera", foto: "assets/img/meta-meta.webp" },
        { v: "retiro", t: "Planear mi retiro", icono: "sol", foto: "assets/img/meta-retiro.webp" },
        { v: "patrimonio", t: "Hacer crecer mi patrimonio", icono: "grafica", foto: "assets/img/meta-patrimonio.webp" }
      ]
    },
    {
      id: "monto",
      corta: "Monto para empezar",
      titulo: "¿Con cuánto te gustaría empezar?",
      ayuda: "Un valor aproximado es suficiente. Puedes empezar desde $10.000.",
      opciones: [
        { v: "m1", t: "Menos de $1 millón", base: 500000, aporte: 100000 },
        { v: "m2", t: "Entre $1 y $10 millones", base: 5000000, aporte: 200000 },
        { v: "m3", t: "Entre $10 y $50 millones", base: 20000000, aporte: 500000 },
        { v: "m4", t: "Más de $50 millones", base: 80000000, aporte: 1000000 }
      ]
    },
    {
      id: "horizonte",
      corta: "Plazo",
      titulo: "¿En cuánto tiempo podrías necesitar este dinero?",
      ayuda: "Piensa en cuándo lo usarías para tu meta.",
      opciones: [
        { v: 1, t: "En menos de 1 año", anios: 1 },
        { v: 2, t: "Entre 1 y 3 años", anios: 3 },
        { v: 3, t: "Entre 3 y 5 años", anios: 5 },
        { v: 4, t: "En más de 5 años", anios: 10 }
      ]
    },
    {
      id: "situacion",
      corta: "Lugar en tus finanzas",
      titulo: "¿Qué lugar ocupa este dinero en tus finanzas?",
      ayuda: "Así sabemos cuánto margen tienes ante una baja.",
      opciones: [
        { v: 1, t: "Es mi ahorro principal y podría necesitarlo para mis gastos" },
        { v: 2, t: "Tengo otros ahorros: una pérdida no afectaría mis gastos" },
        { v: 3, t: "No lo necesito para mis gastos ni para imprevistos" }
      ]
    },
    {
      id: "reaccion",
      corta: "Si tu inversión baja",
      titulo: "Si tus {monto} bajaran a {baja} en un mes, ¿qué harías?",
      ayuda: "Las inversiones suben y bajan. No hay respuestas correctas.",
      visual: "caida",
      opciones: [
        { v: 1, t: "Retiraría mi dinero para no perder más" },
        { v: 2, t: "Esperaría a que se recupere" },
        { v: 3, t: "Aprovecharía para invertir más" }
      ]
    },
    {
      id: "experiencia",
      corta: "Experiencia",
      titulo: "¿Cuál de estas inversiones has tenido?",
      ayuda: "Elige la de mayor riesgo que hayas tenido.",
      opciones: [
        { v: 1, t: "Solo cuentas de ahorro o CDT" },
        { v: 2, t: "Fondos de inversión o pensión voluntaria" },
        { v: 3, t: "Acciones, ETF o divisas" }
      ]
    }
  ],

  perfiles: {
    prudente: {
      nombre: "Prudente",
      lema: "Priorizas cuidar tu dinero",
      descripcion: "Prefieres inversiones estables, aunque crezcan más despacio, y tener tu dinero disponible pronto.",
      rasgos: [["Inversiones", "Renta fija y liquidez"], ["Plazo típico", "Hasta 3 años"], ["Variaciones", "Bajas"]],
      paginaIdeas: "https://www.skandia.co/web/inversiones/perfil-conservador",
      foto: "perfil-prudente"
    },
    observador: {
      nombre: "Observador",
      lema: "Buscas crecer con equilibrio",
      descripcion: "Quieres que tu dinero crezca y aceptas algunas subidas y bajadas en el camino, sin afectar tus gastos.",
      rasgos: [["Inversiones", "Renta fija y algo de acciones"], ["Plazo típico", "3 a 5 años"], ["Variaciones", "Moderadas"]],
      paginaIdeas: "https://www.skandia.co/web/inversiones/perfil-moderado",
      foto: "perfil-observador"
    },
    arriesgado: {
      nombre: "Arriesgado",
      lema: "Buscas el mayor crecimiento",
      descripcion: "Inviertes recursos que no necesitas para tus gastos y toleras subidas y bajadas fuertes, pensando en el largo plazo.",
      rasgos: [["Inversiones", "Acciones y alternativas"], ["Plazo típico", "Más de 5 años"], ["Variaciones", "Altas"]],
      paginaIdeas: "https://www.skandia.co/web/inversiones/perfil-arriesgado",
      foto: "perfil-arriesgado"
    }
  },

  /* Tasas efectivas anuales de ejemplo, antes de comisiones e impuestos. No son rentabilidades
     prometidas ni históricas: el rango más ancho en el perfil Arriesgado muestra que hay más variación. */
  escenarios: {
    prudente: { desfavorable: 0.05, medio: 0.075, favorable: 0.09 },
    observador: { desfavorable: 0.02, medio: 0.08, favorable: 0.115 },
    arriesgado: { desfavorable: -0.02, medio: 0.095, favorable: 0.15 }
  },

  catalogo: "https://www.skandia.co/inversiones#/tu-portafolio",

  portafolios: {
    "especial-vista": {
      nombre: "Especial Vista", tipo: "Pensión voluntaria", perfil: "prudente",
      plazo: "Menos de 1 año", h: [1], activo: "Renta fija", liquidez: true, minimo: 10000,
      desc: "Renta fija de corto plazo (menos de 180 días), en pesos.",
      motivo: "Renta fija de muy corto plazo: pocas variaciones.",
      url: "https://www.skandia.co/inversiones#/tu-portafolio"
    },
    "liquidez-colombia": {
      nombre: "Strategist Liquidez Colombia", tipo: "Pensión voluntaria", perfil: "prudente",
      plazo: "Menos de 1 año", h: [1], activo: "Renta fija", liquidez: true, minimo: 10000,
      desc: "Crecimiento estable en pesos, con títulos de renta fija en Colombia.",
      motivo: "Pensado para crecer de forma estable en pesos.",
      url: "https://www.skandia.co/web/inversiones/portafolio-strategist-liquidez-colombia"
    },
    "cat-6": {
      nombre: "C.A.T. 6 meses", tipo: "Pensión voluntaria", perfil: "prudente",
      plazo: "Plazo fijo de 6 meses", h: [1], activo: "Renta fija", liquidez: false, minimo: 10000,
      desc: "Busca una rentabilidad objetivo con un plazo fijo de 6 meses.",
      motivo: "Si puedes dejar el dinero 6 meses, tiene una rentabilidad objetivo.",
      url: "https://www.skandia.co/web/inversiones/portafolio-skandia-cat"
    },
    "cat-12": {
      nombre: "C.A.T. 12 meses", tipo: "Pensión voluntaria", perfil: "prudente",
      plazo: "Plazo fijo de 12 meses", h: [1, 2], activo: "Renta fija", liquidez: false, minimo: 10000,
      desc: "Busca una rentabilidad objetivo con un plazo fijo de 12 meses.",
      motivo: "Si puedes dejar el dinero un año, tiene una rentabilidad objetivo.",
      url: "https://www.skandia.co/web/inversiones/portafolio-skandia-cat"
    },
    "strategist-conservador": {
      nombre: "Strategist Conservador", tipo: "Pensión voluntaria", perfil: "prudente",
      plazo: "1 a 3 años", h: [2], activo: "Renta fija", liquidez: true, minimo: 10000,
      desc: "Crecimiento estable en pesos, con un nivel de volatilidad bajo a medio.",
      motivo: "Estable, con variaciones bajas a medias.",
      url: "https://www.skandia.co/web/inversiones/portafolio-strategist"
    },
    "skandia-pro": {
      nombre: "Skandia PRO", tipo: "Pensión voluntaria", perfil: "prudente",
      plazo: "1 a 3 años", h: [2], activo: "Renta fija", liquidez: true, minimo: 10000,
      desc: "Renta fija de deuda pública y corporativa, con gestión activa.",
      motivo: "Renta fija gestionada de forma activa por expertos.",
      url: "https://www.skandia.co/web/inversiones/portafolio-especial-de-inversion-skandia-rentabilidad-objetivo-pro"
    },
    "strategist-moderado": {
      nombre: "Strategist Moderado", tipo: "Pensión voluntaria", perfil: "observador",
      plazo: "3 a 5 años", h: [3], activo: "Acciones y bonos", liquidez: true, minimo: 10000,
      desc: "Acciones y bonos en pesos, con posibilidad de invertir a nivel global.",
      motivo: "Combina acciones y bonos para crecer con equilibrio.",
      url: "https://www.skandia.co/web/inversiones/portafolio-strategist"
    },
    "bonos-colombia-plus": {
      nombre: "Bonos Colombia Plus", tipo: "Pensión voluntaria", perfil: "observador",
      plazo: "3 a 5 años", h: [3], activo: "Renta fija", liquidez: true, minimo: 10000,
      desc: "Deuda pública y corporativa de Colombia, con gestión activa.",
      motivo: "Renta fija colombiana para un plazo medio.",
      url: "https://www.skandia.co/web/inversiones/portafolio-skandia-bonos-plus"
    },
    "comprar-para-arrendar": {
      nombre: "Comprar para Arrendar", tipo: "Fondo de inversión colectiva", perfil: "observador",
      plazo: "Más de 5 años", h: [4], activo: "Inmuebles", liquidez: false, minimo: 1000000,
      desc: "Invierte en inmuebles que generan cánones de arrendamiento.",
      motivo: "Diversifica en inmuebles, si no necesitas el dinero pronto.",
      url: "https://www.skandia.co/inversiones#/tu-portafolio"
    },
    "especial-reit": {
      nombre: "Especial REIT", tipo: "Pensión voluntaria", perfil: "observador",
      plazo: "Más de 5 años", h: [4], activo: "Inversiones alternativas", liquidez: true, minimo: 10000,
      desc: "Crecimiento en pesos con los títulos de un patrimonio autónomo.",
      motivo: "Suma inversiones alternativas desde montos bajos.",
      url: "https://www.skandia.co/inversiones#/tu-portafolio"
    },
    "sostenible": {
      nombre: "Strategist Sostenible Mayor Riesgo", tipo: "Pensión voluntaria", perfil: "arriesgado",
      plazo: "Más de 5 años", h: [4], activo: "Varios activos, global", liquidez: true, minimo: 10000,
      desc: "Renta fija, renta variable e inversiones alternativas a nivel global.",
      motivo: "Diversifica a nivel global en varios tipos de activo.",
      url: "https://www.skandia.co/inversiones#/tu-portafolio"
    },
    "acciones-usa": {
      nombre: "Acciones USA", tipo: "Pensión voluntaria", perfil: "arriesgado",
      plazo: "Más de 5 años", h: [4], activo: "Renta variable", liquidez: true, minimo: 10000,
      desc: "Acciones de empresas con operaciones en Estados Unidos, a largo plazo.",
      motivo: "Acciones de EE. UU. para crecer a largo plazo.",
      url: "https://www.skandia.co/web/inversiones/portafolio-skandia-acciones-global"
    },
    "nuevas-tecnologia": {
      nombre: "Acciones Nuevas Tecnología", tipo: "Pensión voluntaria", perfil: "arriesgado",
      plazo: "Más de 5 años", h: [4], activo: "Renta variable", liquidez: true, minimo: 10000,
      desc: "Empresas del sector tecnológico, con crecimiento dinámico en pesos.",
      motivo: "Apuesta temática por empresas de tecnología.",
      url: "https://www.skandia.co/web/inversiones/portafolio-skandia-acciones-global"
    },
    "acciones-colombia": {
      nombre: "Strategist Acciones Colombia", tipo: "Pensión voluntaria", perfil: "arriesgado",
      plazo: "Más de 5 años", h: [4], activo: "Renta variable", liquidez: true, minimo: 10000,
      desc: "Acciones de empresas listadas en la Bolsa de Valores de Colombia.",
      motivo: "Acciones colombianas para el largo plazo.",
      url: "https://www.skandia.co/web/inversiones/portafolio-strategist"
    },
    "oportuno": {
      nombre: "Skandia Oportuno", tipo: "Pensión voluntaria", perfil: "arriesgado",
      plazo: "Más de 5 años", h: [4], activo: "Renta fija", liquidez: true, minimo: 10000,
      desc: "Crecimiento a largo plazo en pesos, con los títulos que permite su reglamento.",
      motivo: "Pensado para crecer en pesos a largo plazo.",
      url: "https://www.skandia.co/web/inversiones/portafolio-especial-de-inversion-skandia-oportuno"
    }
  },

  /* El mismo simulador cambia el titular según el anuncio (parámetro ?m= o utm_content). */
  variantes: {
    base: { kicker: "Simulador de inversión", titulo: "Descubre tu perfil de inversionista en <em>1 minuto</em>", bajada: "Responde 6 preguntas y recibe 3 portafolios para ti y una proyección de tu ahorro.", anuncio: "Búsqueda: «cómo invertir»" },
    enero: { kicker: "Año nuevo, plan nuevo", titulo: "Este año, empieza tu <em>plan de inversión</em>", bajada: "Descubre tu perfil en 1 minuto y recibe 3 portafolios para empezar.", anuncio: "Plan táctico de enero" },
    retiro: { kicker: "Pensión voluntaria", titulo: "La vida que quieres empieza con <em>un plan</em>", bajada: "Descubre tu perfil en 1 minuto y mira cuánto podrías construir para tu retiro.", anuncio: "Búsqueda: «pensión voluntaria»" },
    prima: { kicker: "Prima de mitad y fin de año", titulo: "Tu prima puede ser <em>el comienzo de tu plan</em>", bajada: "Descubre tu perfil en 1 minuto y elige entre 3 portafolios desde $10.000.", anuncio: "Meta: momento de prima" },
    cdt: { kicker: "Si ya ahorras en un CDT", titulo: "Conoce qué tipo de <em>inversionista</em> eres", bajada: "Responde 6 preguntas y compara 3 portafolios según tu perfil y tu plazo.", anuncio: "Meta: ahorradores en CDT" },
    experto: { kicker: "Venta asistida", titulo: "Tu estrategia de inversión, con <em>un experto financiero</em>", bajada: "Primero descubre tu perfil en 1 minuto; luego un experto la arma contigo.", anuncio: "Búsqueda: «asesor financiero»" },
    enlinea: { kicker: "Autogestión", titulo: "Empieza a invertir en línea, <em>a tu ritmo</em>", bajada: "Descubre tu perfil en 1 minuto y elige entre 3 portafolios desde $10.000.", anuncio: "YouTube y Meta: autogestión" }
  },

  app: {
    ios: "https://apps.apple.com/co/app/skandia-colombia-app/id1022989235",
    android: "https://play.google.com/store/apps/details?id=com.oldmutual.mobileapp"
  },

  lecturas: [
    { t: "Ideas de inversión para tu perfil", d: "Portafolios y análisis de Skandia", url: "{ideas}", icono: "grafica" },
    { t: "Informe INVEST-ED", d: "Lectura de mercados para decidir mejor", url: "https://www.skandia.co/web/inversiones/informe-invest-ed", icono: "libro" },
    { t: "Blog de inversiones", d: "Conceptos claros para empezar", url: "https://www.skandia.co/web/inversiones/blog", icono: "bandera" }
  ]
};
