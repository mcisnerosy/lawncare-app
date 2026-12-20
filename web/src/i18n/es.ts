export const es = {
  app: { skipToContent: "Saltar al contenido", loading: "Cargando datos" },
  nav: {
    main: "Principal", dashboard: "Panel", clients: "Clientes", properties: "Propiedades",
    jobs: "Trabajos", payments: "Pagos", new: "Nuevo", logout: "Cerrar sesión", password: "Contraseña",
  },
  login: {
    title: "Iniciar sesión", username: "Usuario", password: "Contraseña", submit: "Entrar",
    expired: "Tu sesión terminó. Vuelve a entrar para continuar.",
  },
  password: {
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
  period: { Morning: "por la mañana", Afternoon: "por la tarde" },
  periodOption: { Morning: "Por la mañana", Afternoon: "Por la tarde" },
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
    day: "Día", time: "Horario para el {{day}}", full: "{{time}} (lleno)",
    chooseFirst: "Elige un día y un horario.", message: "Mensaje", send: "Enviar solicitud", sent: "Solicitud enviada.",
    cancel: "Cancelar solicitud", cancelled: "Solicitud cancelada.",
    cancelFailed: "No se pudo cancelar. Es posible que ya la hayan respondido.", visitDate: "Fecha de visita",
  },
  calendar: { previous: "Mes anterior", next: "Mes siguiente" },
  booking: {
    PropertyNotFound: "No se encontró esa propiedad.", DateUnavailable: "Esa fecha no está disponible.",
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
