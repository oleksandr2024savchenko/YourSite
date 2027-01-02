import { c, type Copy } from "./copy";

export const ui = {
  nav: {
    home: c("Home", "Home"),
    services: c("Leistungen", "Services"),
    pricing: c("Preise", "Pricing"),
    references: c("Referenzen", "Work"),
    about: c("Über uns", "About"),
    blog: c("Blog", "Blog"),
    contact: c("Kontakt", "Contact"),
    cta: c("Kostenloses Erstgespräch", "Free discovery call"),
    openMenu: c("Menü öffnen", "Open menu"),
    closeMenu: c("Menü schließen", "Close menu"),
    allServices: c("Alle Leistungen", "All services"),
  },
  services: {
    otherTitle: c("Unsere weiteren Leistungen", "Our other services"),
    packagesTitle: c("Unsere Website-Pakete", "Our website packages"),
    hubEyebrow: c("Der passende Einstieg", "The right starting point"),
    hubHint: c(
      "Sie wissen noch nicht, welches Paket passt? Starten Sie hier: Im kostenlosen Erstgespräch klären wir Ziel und Umfang und empfehlen das passende Paket – mit Fixpreis vor dem Start.",
      "Not sure which package fits? Start here: in a free first call we clarify goals and scope and recommend the right package – with a fixed price before we start.",
    ),
  },
  form: {
    name: c("Ihr Name", "Your name"),
    email: c("E-Mail", "Email"),
    company: c("Unternehmen", "Company"),
    website: c("Aktuelle Website (falls vorhanden)", "Current website (if any)"),
    projectType: c("Welche Website benötigen Sie?", "Which website do you need?"),
    projectTypePlaceholder: c("Bitte auswählen", "Please select"),
    projectOptions: [
      c("Website erstellen lassen", "Have a website built"),
      c("Business Website", "Business website"),
      c("Onepage Website", "One-page website"),
      c("Landing Page", "Landing page"),
      c("Website Relaunch", "Website relaunch"),
      c("Online-Shop", "Online shop"),
      c("Website Check", "Website check"),
      c("Support und Wartung", "Support and maintenance"),
      c("Ich bin mir noch nicht sicher", "I am not sure yet"),
    ],
    message: c("Ihr Anliegen", "Your message"),
    dsgvo: c(
      "Ich willige ein, dass Takt meine Angaben zur Bearbeitung der Anfrage verarbeitet. Details stehen in der",
      "I agree that Takt may process my details to handle this enquiry. Details are in the",
    ),
    dsgvoLink: c("Datenschutzerklärung", "privacy policy"),
    submit: c("Anfrage senden", "Send enquiry"),
    sending: c("Wird gesendet …", "Sending …"),
    successTitle: c("Danke, Ihre Anfrage ist unterwegs.", "Thank you, your enquiry is on its way."),
    successText: c(
      "Wir melden uns in der Regel innerhalb von 24 Stunden persönlich bei Ihnen.",
      "We usually get back to you personally within 24 hours.",
    ),
    error: c(
      "Senden hat nicht geklappt. Schreiben Sie uns direkt per E-Mail – das Formular hat die Nachricht nicht verloren, sie liegt noch in den Feldern.",
      "Sending did not work. Email us directly – the form has not lost your message, it is still in the fields.",
    ),
    another: c("Weitere Anfrage", "Another enquiry"),
  },
  check: {
    title: c("Ihre Website prüfen lassen", "Have your website checked"),
    url: c("Adresse Ihrer Website", "Your website address"),
    urlPlaceholder: c("ihre-firma.at", "your-company.com"),
    contact: c("E-Mail oder Telefon", "Email or phone"),
    submit: c("Kostenlosen Check anfordern", "Request the free check"),
    note: c("Kostenlos · unverbindlich · Antwort in der Regel in 24 Stunden", "Free · no obligation · usually a reply within 24 hours"),
    successTitle: c("Danke, wir sehen uns Ihre Website an.", "Thank you, we will look at your website."),
    successText: c(
      "Sie bekommen unsere Einschätzung in der Regel innerhalb von 24 Stunden.",
      "You will usually get our assessment within 24 hours.",
    ),
  },
  notFound: {
    eyebrow: c("Fehler 404", "Error 404"),
    title: c("Diese Seite gibt es nicht.", "This page does not exist."),
    text: c(
      "Vielleicht ist der Link veraltet oder die Adresse hat einen Tippfehler. Hier geht es weiter:",
      "The link may be outdated or the address may have a typo. Continue here:",
    ),
    home: c("Zur Startseite", "Back to home"),
    services: c("Leistungen", "Services"),
    prices: c("Preise", "Prices"),
    contact: c("Kontakt", "Contact"),
  },
  cases: {
    before: c("Vorher", "Before"),
    after: c("Nachher", "After"),
    toggleHint: c("Umschalten: alte Website vs. neuer Auftritt", "Switch: old website vs. new presence"),
    conceptBadge: c("Konzeptstudie", "Concept study"),
    problem: c("Ausgangslage", "Starting point"),
    solution: c("Lösung", "Solution"),
    result: c("Ergebnis", "Result"),
    metricsNote: c(
      "Zielwerte aus dem Konzept-Build, gemessen mit Google Lighthouse.",
      "Target values from the concept build, measured with Google Lighthouse.",
    ),
    serviceLink: c("Passende Leistung", "Matching service"),
    conceptNote: c(
      "Konzeptstudien für typische Wiener Branchen: So lösen wir die häufigsten Ausgangslagen. Echte Kundenprojekte zeigen wir hier, sobald die Freigabe der Auftraggeber vorliegt.",
      "Concept studies for typical Vienna industries: how we solve the most common briefs. Real client projects appear here once clients have approved them.",
    ),
  },
  sticky: {
    label: c("Unverbindliche Beratung", "No-obligation consult"),
    cta: c("Kostenloses Erstgespräch", "Free discovery call"),
  },
  breadcrumbs: {
    home: c("Home", "Home"),
    services: c("Leistungen", "Services"),
    references: c("Referenzen", "Work"),
    blog: c("Blog", "Blog"),
  },
  common: {
    included: c("Enthalten", "Included"),
    notIncluded: c("Nicht enthalten", "Not included"),
    fits: c("Passt, wenn", "Fits if"),
    notFits: c("Passt nicht, wenn", "Does not fit if"),
    diy: c("Baukasten / Template", "Builder / template"),
    pro: c("Takt", "Takt"),
    related: c("Passende Leistungen", "Related services"),
    readMore: c("Artikel lesen", "Read article"),
    viewService: c("Leistung ansehen", "View service"),
    fromPrice: c("Startpreis", "Starting price"),
    timeline: c("Zeitrahmen", "Timeline"),
    demoNote: c(
      "Beispielprojekte zur Illustration – keine erfundenen Kundenstimmen.",
      "Sample projects for illustration – not invented testimonials.",
    ),
    updated: c("Aktualisiert", "Updated"),
    author: c("Autor", "Author"),
    consultCta: c("Kostenloses Erstgespräch", "Free discovery call"),
    toolsExternal: c("Öffnet ein externes Tool", "Opens an external tool"),
    phone: c("Telefon", "Phone"),
    email: c("E-Mail", "Email"),
    whatsapp: c("WhatsApp", "WhatsApp"),
    hours: c("Erreichbarkeit", "Availability"),
    area: c("Tätig in", "Active in"),
    areaServed: c("Wien und Umgebung", "Vienna and surrounding area"),
    cityCountry: c("Wien, Österreich", "Vienna, Austria"),
    responseTime: c(
      "Antwort innerhalb von 24 Stunden",
      "Reply within 24 hours",
    ),
    map: c("Karte: Wien", "Map: Vienna"),
  },
};

export function tUi<T>(value: Copy | T, locale: "de" | "en"): T extends Copy ? string : T {
  if (value && typeof value === "object" && "de" in value && "en" in value) {
    return (value as Copy)[locale] as T extends Copy ? string : T;
  }
  return value as T extends Copy ? string : T;
}
