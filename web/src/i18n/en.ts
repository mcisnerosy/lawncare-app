import type { Translations } from "./es";

// Typed against the Spanish file, so a missing translation fails the build.
export const en: Translations = {
  app: { skipToContent: "Skip to content", loading: "Loading data" },
  nav: {
    availability: "Availability",
    home: "Home", about: "About", faq: "FAQ", portal: "Client portal",
    main: "Main", dashboard: "Dashboard", clients: "Clients", properties: "Properties",
    jobs: "Jobs", payments: "Payments", new: "New", logout: "Sign out", password: "Password",
  },
  home: {
    title: "A well-kept lawn, without the hassle",
    intro: "We take care of your lawn and garden with regular visits or whenever you need one. You pick the day and we do the work.",
    hours: "Monday to Saturday, 7 am to 9 pm", stepsTitle: "How to get started",
    steps: {
      contact: { title: "Talk to us", text: "Tell us where your property is and what your yard needs." },
      invitation: { title: "Get your invitation", text: "We send you a personal link to create your portal account." },
      visit: { title: "Pick your day", text: "Request a visit on the calendar and we confirm it." },
    },
  },
  about: {
    who: "Cisneros Landscaping takes care of lawns and gardens. We do one-time, weekly or every-two-weeks visits, depending on what your property needs.",
    personal: "The owner reviews every request before confirming it. That way we only accept visits we can do well.",
    portal: "In the client portal you can see your upcoming visits, request a new one and check your payments, in Spanish or English.",
  },
  faq: {
    join: {
      question: "How do I become a client?",
      answer: "Get in touch with us. We add your property and send you a link to create your portal account.",
    },
    hours: {
      question: "What days and hours do you work?",
      answer: "Monday to Saturday: morning (7 am to 12 pm), afternoon (12 pm to 5 pm) or evening (5 pm to 9 pm). The portal calendar shows which days are available.",
    },
    time: {
      question: "Can I choose an exact time?",
      answer: "You choose the day and the part of the day, not an exact time. The weather and the size of each yard change how long a job takes.",
    },
    confirmed: {
      question: "How do I know my visit is confirmed?",
      answer: "When you send a request, the portal shows it as Requested. Once we accept it, it changes to Scheduled.",
    },
    recurring: {
      question: "Do you offer regular visits?",
      answer: "Yes. We can schedule visits every week or every two weeks.",
    },
    cancel: {
      question: "How do I cancel a visit?",
      answer: "If we haven't confirmed it yet, you can cancel it in the portal. If it's already scheduled, get in touch with us.",
    },
    pay: {
      question: "How can I pay?",
      answer: "We accept cash, check, Venmo, Zelle and direct deposit. The portal shows the payments we have recorded, but it doesn't take payments online.",
    },
    password: {
      question: "What if I forgot my password?",
      answer: "Ask us for a new link and you can choose another one.",
    },
  },
  login: {
    title: "Sign in", username: "Username", password: "Password", submit: "Sign in",
    slogan: "Your lawn, in good hands", forgot: "Forgot your password?",
    forgotHelp: "Ask Cisneros Landscaping for a new link.",
    noAccount: "No account yet? Ask Cisneros Landscaping for an invitation.",
    expired: "Your session ended. Sign in again to continue.",
  },
  password: {
    show: "Show password",
    title: "Change password", current: "Current password", new: "New password (at least 12 characters)",
    confirm: "Repeat the new password", changed: "Password changed. Your other sessions were signed out.",
  },
  dashboard: {
    activeJobs: "Active jobs", overdue: "Overdue payments", nothingOverdue: "Nothing overdue.",
    thisWeek: "Jobs today and this week", nothingThisWeek: "Nothing scheduled this week.",
    requests: "Requests to answer",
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
    period: "Time of day",
    optional: "{{label}} (optional)", choose: "Choose an option",
  },
  actions: {
    save: "Save", cancel: "Cancel", delete: "Delete", edit: "Edit", view: "View",
    complete: "Complete", generate: "Generate", registerPayment: "Record payment", retry: "Try again",
    approve: "Approve", decline: "Decline",
  },
  status: {
    Requested: "Requested", Scheduled: "Scheduled", Completed: "Completed", Cancelled: "Cancelled", Declined: "Declined",
  },
  period: { Morning: "morning", Afternoon: "afternoon", Evening: "evening" },
  periodOption: {
    Morning: "Morning (7 am to 12 pm)",
    Afternoon: "Afternoon (12 pm to 5 pm)",
    Evening: "Evening (5 pm to 9 pm)",
  },
  visitStatus: {
    Requested: "Requested", Scheduled: "Scheduled", Completed: "Completed", Cancelled: "Cancelled", Declined: "Declined",
  },
  recurrence: { None: "Does not repeat", Weekly: "Every week", Biweekly: "Every two weeks" },
  method: { Cash: "Cash", Venmo: "Venmo", Check: "Check", Zelle: "Zelle", DirectDeposit: "Direct deposit" },
  confirm: {
    question: "Delete {{name}}? This can't be undone.",
    alsoDeletes: "This also deletes: {{items}}.",
  },
  notice: {
    saved: "Changes saved.", deleted: "Record deleted.", completed: "Job completed.",
    generated_one: "{{count}} visit created.", generated_other: "{{count}} visits created.",
    approved: "Request approved.", declined: "Request declined.",
    jobChanged: "This job changed in the meantime. Your changes were not saved.",
    answerFailed: "Couldn't answer. The client may have cancelled it.",
  },
  portal: {
    title: "Hello, {{name}}", visits: "My visits", request: "Request a visit", upcoming: "Upcoming visits",
    nothingUpcoming: "You have no upcoming visits.", past: "Past visits", nothingPast: "No past visits yet.",
    noProperties: "You don't have a property on file yet. Contact us to add it.",
    requestHelp: "Choose an open time. We hold it for you until the visit is confirmed.",
    noSlots: "There are no open times in the next 30 days.",
    day: "Day", time: "Time for {{day}}", unavailable: "{{time}}, not available",
    chooseFirst: "Choose a day and a time.", message: "Message", send: "Send request", sent: "Request sent.",
    cancel: "Cancel request", cancelled: "Request cancelled.",
    cancelFailed: "Couldn't cancel. It may have already been answered.", visitDate: "Visit date",
  },
  availability: {
    help: "Choose a day to open or close its times. Clients can't request closed times, but you can still schedule jobs.",
    allOpen: "Open all day", partlyClosed: "Partly closed",
    bars: "Bars: morning, afternoon and evening. A filled bar is open.", closedFor: "closed {{periods}}",
    open: "Open", closed: "Closed",
    openIt: "Open", closeIt: "Close", openDay: "Open the whole day", closeDay: "Close the whole day",
    jobs_one: "{{count}} job", jobs_other: "{{count}} jobs", conflicts: "Jobs at closed times",
    conflictsHelp: "Closing a time doesn't cancel these jobs. Edit them if you want to change the date.",
  },
  calendar: { previous: "Previous month", next: "Next month" },
  booking: {
    PropertyNotFound: "That property wasn't found.", DateUnavailable: "That day or time isn't available.",
    PropertyAlreadyBooked: "This property already has a visit that day.",
    TooManyRequests: "You already have 3 open requests. Wait for an answer or cancel one.",
    SlotFull: "That time just filled up. Choose another.",
  },
  invite: {
    title: "Portal access", hasLogin: "This client already has portal access.",
    noLogin: "This client doesn't have portal access yet.", create: "Create invitation link",
    reset: "Create password reset link", link: "Link for the client",
    help: "Send it only to this client. It works once and expires in 7 days. A new link replaces the old one.",
    copy: "Copy link", created: "Link created.", copied: "Link copied.",
    copyFailed: "Couldn't copy. Select the link and copy it.",
  },
  invitation: {
    title: "Create your login", username: "Create a username",
    newHelp: "Hello, {{name}}. Choose a username and password to see your visits.",
    resetHelp: "Choose a new password. Your username is {{username}}.",
    invalid: "This link isn't valid, has expired, or was already used. Ask for a new one.",
  },
  errors: {
    username: "That username is taken or not valid. Use unaccented letters and numbers, no spaces.",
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
