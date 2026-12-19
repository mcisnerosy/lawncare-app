export const es = {
  app: { adminPanel: "Panel de administración", skipToContent: "Saltar al contenido", loading: "Cargando datos" },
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
    optional: "{{label}} (opcional)", choose: "Elige una opción",
  },
  actions: {
    save: "Guardar", cancel: "Cancelar", delete: "Eliminar", edit: "Editar", view: "Ver",
    complete: "Completar", generate: "Generar", registerPayment: "Registrar pago", retry: "Reintentar",
  },
  status: { Scheduled: "Programado", Completed: "Completado", Cancelled: "Cancelado" },
  recurrence: { None: "No se repite", Weekly: "Cada semana", Biweekly: "Cada dos semanas" },
  method: { Cash: "Efectivo", Venmo: "Venmo", Check: "Cheque", Zelle: "Zelle", DirectDeposit: "Depósito directo" },
  confirm: {
    question: "¿Eliminar {{name}}? Esta acción no se puede deshacer.",
    alsoDeletes: "También se eliminará: {{items}}.",
  },
  notice: {
    saved: "Cambios guardados.", deleted: "Registro eliminado.", completed: "Trabajo completado.",
    generated_one: "Se creó {{count}} visita.", generated_other: "Se crearon {{count}} visitas.",
  },
  errors: {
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
