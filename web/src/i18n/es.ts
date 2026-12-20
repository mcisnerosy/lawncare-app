export const es = {
  app: { skipToContent: "Saltar al contenido", loading: "Cargando datos" },
  nav: {
    availability: "Disponibilidad",
    home: "Inicio", about: "Sobre nosotros", faq: "Preguntas frecuentes", portal: "Portal de clientes",
    main: "Principal", dashboard: "Panel", clients: "Clientes", properties: "Propiedades",
    jobs: "Trabajos", payments: "Pagos", new: "Nuevo", logout: "Cerrar sesión", password: "Contraseña",
  },
  home: {
    title: "Un jardín bien cuidado, sin complicaciones",
    intro: "Cuidamos tu césped y tu jardín con visitas regulares o cuando las necesites. Tú eliges el día y nosotros hacemos el trabajo.",
    hours: "Lunes a sábado, de 7 am a 9 pm", stepsTitle: "Cómo empezar",
    steps: {
      contact: { title: "Habla con nosotros", text: "Cuéntanos dónde está tu propiedad y qué necesita tu jardín." },
      invitation: { title: "Recibe tu invitación", text: "Te enviamos un enlace personal para crear tu cuenta en el portal." },
      visit: { title: "Elige tu día", text: "Pide una visita en el calendario y te la confirmamos." },
    },
  },
  about: {
    who: "Cisneros Landscaping se dedica al cuidado de césped y jardines. Hacemos visitas únicas, cada semana o cada dos semanas, según lo que necesite tu propiedad.",
    personal: "El dueño revisa cada solicitud antes de confirmarla. Así solo aceptamos las visitas que podemos hacer bien.",
    portal: "En el portal de clientes puedes ver tus próximas visitas, pedir una nueva y revisar tus pagos, en español o en inglés.",
  },
  faq: {
    join: {
      question: "¿Cómo me hago cliente?",
      answer: "Comunícate con nosotros. Registramos tu propiedad y te enviamos un enlace para crear tu cuenta en el portal.",
    },
    hours: {
      question: "¿Qué días y horarios trabajan?",
      answer: "De lunes a sábado: por la mañana (7 am a 12 pm), por la tarde (12 pm a 5 pm) o por la noche (5 pm a 9 pm). El calendario del portal muestra los días disponibles.",
    },
    time: {
      question: "¿Puedo elegir una hora exacta?",
      answer: "Eliges el día y la parte del día, no una hora exacta. El clima y el tamaño de cada jardín cambian cuánto dura cada trabajo.",
    },
    confirmed: {
      question: "¿Cómo sé que mi visita está confirmada?",
      answer: "Al enviar tu solicitud, el portal la muestra como Solicitada. Cuando la aceptamos, cambia a Programada.",
    },
    recurring: {
      question: "¿Ofrecen visitas regulares?",
      answer: "Sí. Podemos programar visitas cada semana o cada dos semanas.",
    },
    cancel: {
      question: "¿Cómo cancelo una visita?",
      answer: "Si todavía no la confirmamos, puedes cancelarla en el portal. Si ya está programada, comunícate con nosotros.",
    },
    pay: {
      question: "¿Cómo puedo pagar?",
      answer: "Aceptamos efectivo, cheque, Venmo, Zelle y depósito directo. El portal muestra los pagos que hemos registrado, pero no cobra en línea.",
    },
    password: {
      question: "¿Qué hago si olvidé mi contraseña?",
      answer: "Pídenos un enlace nuevo y podrás elegir otra contraseña.",
    },
  },
  login: {
    title: "Iniciar sesión", username: "Usuario", password: "Contraseña", submit: "Entrar",
    slogan: "Tu jardín, en buenas manos", forgot: "¿Olvidaste tu contraseña?",
    forgotHelp: "Pide un enlace nuevo a Cisneros Landscaping.",
    noAccount: "¿No tienes cuenta? Pide tu invitación a Cisneros Landscaping.",
    expired: "Tu sesión terminó. Vuelve a entrar para continuar.",
  },
  password: {
    show: "Mostrar contraseña",
    title: "Cambiar contraseña", current: "Contraseña actual", new: "Contraseña nueva (mínimo 12 caracteres)",
    confirm: "Repite la contraseña nueva", changed: "Contraseña cambiada. Se cerraron tus otras sesiones.",
  },
  dashboard: {
    activeJobs: "Trabajos activos", overdue: "Pagos vencidos", nothingOverdue: "No hay pagos vencidos.",
    thisWeek: "Trabajos de hoy y esta semana", nothingThisWeek: "No hay trabajos programados esta semana.",
    requests: "Solicitudes por responder",
  },
  clients: {
    new: "Nuevo cliente", edit: "Datos del cliente", delete: "Eliminar cliente", back: "Volver a clientes",
    empty: "Todavía no hay clientes.", sections: "Secciones del cliente",
  },
  properties: {
    new: "Nueva propiedad", delete: "Eliminar propiedad", back: "Volver a propiedades",
    empty: "Todavía no hay propiedades.", jobs: "Trabajos en esta propiedad",
  },
  jobs: {
    new: "Nuevo trabajo", edit: "Editar trabajo", delete: "Eliminar trabajo", empty: "No hay trabajos para mostrar.",
    show: "Mostrar", all: "Todos", generateTitle: "Generar próximas visitas",
    generateHelp: "Se agregan las siguientes fechas libres. Las fechas que ya tienen una visita en esta propiedad se omiten.",
    count: "Cantidad de visitas (1 a 52)",
  },
  payments: {
    new: "Registrar pago", edit: "Editar pago", delete: "Eliminar pago", empty: "Todavía no hay pagos.",
    unpaid: "Sin pagar",
  },
  fields: {
    name: "Nombre", firstName: "Nombre", lastName: "Apellido", phoneNumber: "Teléfono", email: "Correo electrónico",
    client: "Cliente", address: "Dirección", street: "Calle y número", city: "Ciudad", state: "Estado (2 letras)",
    zipCode: "Código postal", accessNotes: "Notas de acceso", property: "Propiedad", date: "Fecha",
    status: "Estado", recurrence: "Recurrencia", notes: "Notas", job: "Trabajo", amount: "Monto",
    method: "Método", paidOn: "Fecha de pago", actions: "Acciones",
    period: "Horario",
    optional: "{{label}} (opcional)", choose: "Elige una opción",
  },
  actions: {
    save: "Guardar", cancel: "Cancelar", delete: "Eliminar", edit: "Editar", view: "Ver",
    complete: "Completar", generate: "Generar", registerPayment: "Registrar pago", retry: "Reintentar",
    approve: "Aprobar", decline: "Rechazar",
  },
  status: {
    Requested: "Solicitado", Scheduled: "Programado", Completed: "Completado", Cancelled: "Cancelado", Declined: "Rechazado",
  },
  period: { Morning: "por la mañana", Afternoon: "por la tarde", Evening: "por la noche" },
  periodOption: {
    Morning: "Mañana (7 am a 12 pm)",
    Afternoon: "Tarde (12 pm a 5 pm)",
    Evening: "Noche (5 pm a 9 pm)",
  },
  visitStatus: {
    Requested: "Solicitada", Scheduled: "Programada", Completed: "Completada", Cancelled: "Cancelada", Declined: "Rechazada",
  },
  recurrence: { None: "No se repite", Weekly: "Cada semana", Biweekly: "Cada dos semanas" },
  method: { Cash: "Efectivo", Venmo: "Venmo", Check: "Cheque", Zelle: "Zelle", DirectDeposit: "Depósito directo" },
  confirm: {
    question: "¿Eliminar {{name}}? Esta acción no se puede deshacer.",
    alsoDeletes: "También se eliminará: {{items}}.",
  },
  notice: {
    saved: "Cambios guardados.", deleted: "Registro eliminado.", completed: "Trabajo completado.",
    generated_one: "Se creó {{count}} visita.", generated_other: "Se crearon {{count}} visitas.",
    approved: "Solicitud aprobada.", declined: "Solicitud rechazada.",
    jobChanged: "Este trabajo cambió mientras tanto. No se guardaron tus cambios.",
    answerFailed: "No se pudo responder. Es posible que el cliente la haya cancelado.",
  },
  portal: {
    title: "Hola, {{name}}", visits: "Mis visitas", request: "Solicitar visita", upcoming: "Próximas visitas",
    nothingUpcoming: "No tienes visitas próximas.", past: "Visitas anteriores", nothingPast: "Todavía no hay visitas anteriores.",
    noProperties: "Todavía no tienes una propiedad registrada. Comunícate con nosotros para agregarla.",
    requestHelp: "Elige un horario libre. Te lo reservamos hasta confirmar la visita.",
    noSlots: "No hay horarios libres en los próximos 30 días.",
    day: "Día", time: "Horario para el {{day}}", unavailable: "{{time}}, no disponible",
    chooseFirst: "Elige un día y un horario.", message: "Mensaje", send: "Enviar solicitud", sent: "Solicitud enviada.",
    cancel: "Cancelar solicitud", cancelled: "Solicitud cancelada.",
    cancelFailed: "No se pudo cancelar. Es posible que ya la hayan respondido.", visitDate: "Fecha de visita",
  },
  availability: {
    help: "Elige un día para abrir o cerrar sus horarios. Los clientes no pueden solicitar los horarios cerrados, pero tú puedes seguir programando trabajos.",
    allOpen: "Todo el día abierto", partlyClosed: "Una parte cerrada",
    bars: "Barras: mañana, tarde y noche. Una barra llena está abierta.", closedFor: "cerrado {{periods}}",
    open: "Abierto", closed: "Cerrado",
    openIt: "Abrir", closeIt: "Cerrar", openDay: "Abrir todo el día", closeDay: "Cerrar todo el día",
    jobs_one: "{{count}} trabajo", jobs_other: "{{count}} trabajos", conflicts: "Trabajos en horarios cerrados",
    conflictsHelp: "Cerrar un horario no cancela estos trabajos. Edítalos si quieres cambiar la fecha.",
  },
  calendar: { previous: "Mes anterior", next: "Mes siguiente" },
  booking: {
    PropertyNotFound: "No se encontró esa propiedad.", DateUnavailable: "Ese día u horario no está disponible.",
    PropertyAlreadyBooked: "Esta propiedad ya tiene una visita ese día.",
    TooManyRequests: "Ya tienes 3 solicitudes pendientes. Espera una respuesta o cancela una.",
    SlotFull: "Ese horario se acaba de llenar. Elige otro.",
  },
  invite: {
    title: "Acceso al portal", hasLogin: "Este cliente ya tiene acceso al portal.",
    noLogin: "Este cliente todavía no tiene acceso al portal.", create: "Crear enlace de invitación",
    reset: "Crear enlace para cambiar contraseña", link: "Enlace para el cliente",
    help: "Envíalo solo a este cliente. Funciona una vez y vence en 7 días. Un enlace nuevo reemplaza al anterior.",
    copy: "Copiar enlace", created: "Enlace creado.", copied: "Enlace copiado.",
    copyFailed: "No se pudo copiar. Selecciona el enlace y cópialo.",
  },
  invitation: {
    title: "Crea tu acceso", username: "Crea un nombre de usuario",
    newHelp: "Hola, {{name}}. Crea un usuario y una contraseña para ver tus visitas.",
    resetHelp: "Elige una contraseña nueva. Tu usuario es {{username}}.",
    invalid: "Este enlace no es válido, venció o ya se usó. Pide uno nuevo.",
  },
  errors: {
    username: "Ese usuario ya existe o no es válido. Usa letras sin acentos ni ñ, y números, sin espacios.",
    required: "Completa este campo.", email: "Escribe un correo válido, por ejemplo ana@correo.com.",
    phone: "Escribe un teléfono válido, por ejemplo 574-555-0123.", state: "Usa 2 letras, por ejemplo IN.",
    zipCode: "Usa 5 dígitos, por ejemplo 46556.", amount: "Escribe un monto entre 0.01 y 100,000.",
    count: "Escribe un número entre 1 y 52.", invalid: "Revisa este valor.",
    credentials: "Usuario o contraseña incorrectos.", tooManyTries: "Demasiados intentos. Espera un minuto.",
    currentPassword: "La contraseña actual no es correcta.", newPassword: "Usa al menos 12 caracteres.",
    confirmPassword: "Las contraseñas no coinciden.", generic: "No se pudo completar. Inténtalo de nuevo.",
    load: "No se pudieron cargar los datos.", notFound: "No se encontró este registro.",
  },
};

export type Translations = typeof es;
