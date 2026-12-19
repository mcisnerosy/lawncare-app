import type { Translations } from "./es";

// Typed against the Spanish file, so a missing translation fails the build.
export const en: Translations = {
  app: { adminPanel: "Admin panel", skipToContent: "Skip to content", loading: "Loading data" },
  nav: {
    main: "Main", dashboard: "Dashboard", clients: "Clients", properties: "Properties",
    jobs: "Jobs", payments: "Payments", new: "New", logout: "Sign out", password: "Password",
  },
  login: {
    title: "Sign in", username: "Username", password: "Password", submit: "Sign in",
    expired: "Your session ended. Sign in again to continue.",
  },
  password: {
    title: "Change password", current: "Current password", new: "New password (at least 12 characters)",
    confirm: "Repeat the new password", changed: "Password changed. Your other sessions were signed out.",
  },
  dashboard: {
    activeJobs: "Active jobs", overdue: "Overdue payments", nothingOverdue: "Nothing overdue.",
    thisWeek: "Jobs today and this week", nothingThisWeek: "Nothing scheduled this week.",
  },
  clients: {
    new: "New client", edit: "Client details", delete: "Delete client", back: "Back to clients",
    empty: "No clients yet.", sections: "Client sections",
  },
  properties: {
    new: "New property", delete: "Delete property", back: "Back to properties",
    empty: "No properties yet.", jobs: "Jobs at this property",
  },
  jobs: {
    new: "New job", edit: "Edit job", delete: "Delete job", empty: "No jobs to show.",
    show: "Show", all: "All", generateTitle: "Generate upcoming visits",
    generateHelp: "Adds the next open dates. Dates that already have a visit at this property are skipped.",
    count: "Number of visits (1 to 52)",
  },
  payments: {
    new: "Record payment", edit: "Edit payment", delete: "Delete payment", empty: "No payments yet.",
    unpaid: "Unpaid",
  },
  fields: {
    name: "Name", firstName: "First name", lastName: "Last name", phoneNumber: "Phone", email: "Email",
    client: "Client", address: "Address", street: "Street address", city: "City", state: "State (2 letters)",
    zipCode: "ZIP code", accessNotes: "Access notes", property: "Property", date: "Date",
    status: "Status", recurrence: "Recurrence", notes: "Notes", job: "Job", amount: "Amount",
    method: "Method", paidOn: "Payment date", actions: "Actions",
    optional: "{{label}} (optional)", choose: "Choose an option",
  },
  actions: {
    save: "Save", cancel: "Cancel", delete: "Delete", edit: "Edit", view: "View",
    complete: "Complete", generate: "Generate", registerPayment: "Record payment", retry: "Try again",
  },
  status: { Scheduled: "Scheduled", Completed: "Completed", Cancelled: "Cancelled" },
  recurrence: { None: "Does not repeat", Weekly: "Every week", Biweekly: "Every two weeks" },
  method: { Cash: "Cash", Venmo: "Venmo", Check: "Check", Zelle: "Zelle", DirectDeposit: "Direct deposit" },
  confirm: {
    question: "Delete {{name}}? This can't be undone.",
    alsoDeletes: "This also deletes: {{items}}.",
  },
  notice: {
    saved: "Changes saved.", deleted: "Record deleted.", completed: "Job completed.",
    generated_one: "{{count}} visit created.", generated_other: "{{count}} visits created.",
  },
  errors: {
    required: "Fill in this field.", email: "Enter a valid email, for example ana@mail.com.",
    phone: "Enter a valid phone number, for example 574-555-0123.", state: "Use 2 letters, for example IN.",
    zipCode: "Use 5 digits, for example 46556.", amount: "Enter an amount between 0.01 and 100,000.",
    count: "Enter a number between 1 and 52.", invalid: "Check this value.",
    credentials: "Incorrect username or password.", tooManyTries: "Too many tries. Wait one minute.",
    currentPassword: "The current password is incorrect.", newPassword: "Use at least 12 characters.",
    confirmPassword: "The passwords don't match.", generic: "Something went wrong. Please try again.",
    load: "The data couldn't be loaded.", notFound: "This record wasn't found.",
  },
};
