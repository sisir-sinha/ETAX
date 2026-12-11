/* ---------------------------------------------------------------------------
   Editor schemas. Each collection maps to the fields the dashboard renders —
   add a field here and the editor, list and search pick it up automatically.
   Field types: text | textarea | number | icon | image | select | list | pairs
                | objects
--------------------------------------------------------------------------- */

const F = (key, label, type = "text", extra = {}) => ({ key, label, type, ...extra });

export const schemas = {
  services: {
    label: "Services",
    singular: "Service",
    icon: "fa-solid fa-briefcase",
    description: "Practice areas shown on the home page, the services grid and every service detail page.",
    slugFrom: "title",
    titleFrom: "title",
    fields: [
      F("title", "Title", "text", { full: true, placeholder: "Income Tax Planning & Returns" }),
      F("slug", "URL slug", "text", {
        hint: "Used in /service/<slug>. Leave as-is unless you are renaming the URL.",
      }),
      F("icon", "Icon", "icon"),
      F("img", "Cover image", "image", { full: true }),
      F("price", "Starting price", "text", { placeholder: "৳3,000" }),
      F("short", "Short description", "textarea", { full: true, rows: 3 }),
      F("deliverables", "What we do", "list", { hint: "One bullet per row." }),
      F("bars", "Performance bars", "pairs", { labels: ["Label", "Percent (0-100)"] }),
      F("faq", "FAQ", "pairs", { labels: ["Question", "Answer"] }),
    ],
  },

  projects: {
    label: "Case studies",
    singular: "Case study",
    icon: "fa-solid fa-chart-line",
    description: "Client engagements with results, gallery and a category used by the filter bar.",
    slugFrom: "title",
    titleFrom: "title",
    fields: [
      F("title", "Title", "text", { full: true }),
      F("slug", "URL slug", "text", { hint: "Used in /project/<slug>." }),
      F("cat", "Category", "select", { options: ["Tax", "VAT", "Audit", "Advisory"] }),
      F("img", "Cover image", "image", { full: true }),
      F("client", "Client", "text"),
      F("sector", "Sector", "text"),
      F("date", "Completed", "text", { placeholder: "March 2026" }),
      F("place", "Location", "text"),
      F("excerpt", "Summary", "textarea", { full: true, rows: 3 }),
      F("result", "Result tiles", "pairs", { labels: ["Metric", "Value"] }),
      F("gallery", "Gallery images", "list", { hint: "One image URL/path per row (/images/…)." }),
    ],
  },

  posts: {
    label: "Articles",
    singular: "Article",
    icon: "fa-regular fa-newspaper",
    description: "News and guides. Body paragraphs, author and category drive the blog and article pages.",
    slugFrom: "title",
    titleFrom: "title",
    fields: [
      F("title", "Title", "text", { full: true }),
      F("slug", "URL slug", "text", { hint: "Used in /post/<slug>." }),
      F("cat", "Category", "select", {
        options: ["Income Tax", "VAT", "Audit", "Company Law", "Advisory"],
      }),
      F("img", "Cover image", "image", { full: true }),
      F("date", "Publish date", "text", { placeholder: "12 October 2026" }),
      F("author", "Author", "text"),
      F("read", "Reading time", "text", { placeholder: "5 min read" }),
      F("excerpt", "Excerpt", "textarea", { full: true, rows: 3 }),
      F("body", "Body", "list", { hint: "One paragraph per row." }),
    ],
  },

  team: {
    label: "Team",
    singular: "Team member",
    icon: "fa-solid fa-user-tie",
    description: "People shown on the team grid and leadership blocks.",
    slugFrom: "name",
    titleFrom: "name",
    fields: [
      F("name", "Full name", "text", { full: true }),
      F("role", "Role", "text"),
      F("img", "Photo", "image", { full: true }),
      F("bio", "Short bio", "textarea", { full: true, rows: 4 }),
    ],
  },

  testimonials: {
    label: "Testimonials",
    singular: "Testimonial",
    icon: "fa-solid fa-quote-left",
    description: "Client quotes used in the testimonial slider and case-study pages.",
    slugFrom: "name",
    titleFrom: "name",
    fields: [
      F("name", "Client name", "text", { full: true }),
      F("role", "Role / company", "text"),
      F("img", "Avatar", "image", { full: true }),
      F("text", "Quote", "textarea", { full: true, rows: 4 }),
    ],
  },

  heroSlides: {
    label: "Hero slides",
    singular: "Hero slide",
    icon: "fa-solid fa-images",
    description: "Home-page slider. `highlight` is the word rendered in orange.",
    slugFrom: "title",
    titleFrom: "title",
    fields: [
      F("eyebrow", "Eyebrow", "text"),
      F("title", "Headline", "text", { full: true }),
      F("highlight", "Highlighted word", "text", { hint: "Must appear inside the headline." }),
      F("img", "Background image", "image", { full: true }),
      F("person", "Cut-out person image", "image", { full: true }),
      F("text", "Supporting text", "textarea", { full: true, rows: 3 }),
    ],
  },

  features: {
    label: "Feature cards",
    singular: "Feature",
    icon: "fa-solid fa-gem",
    description: "The four small cards that overlap the hero.",
    slugFrom: "title",
    titleFrom: "title",
    fields: [
      F("icon", "Icon", "icon"),
      F("title", "Title", "text"),
      F("text", "Text", "textarea", { full: true, rows: 3 }),
    ],
  },

  steps: {
    label: "Process steps",
    singular: "Step",
    icon: "fa-solid fa-list-check",
    description: "“How we work” cards.",
    slugFrom: "title",
    titleFrom: "title",
    fields: [
      F("no", "Number", "text", { placeholder: "01" }),
      F("title", "Title", "text"),
      F("img", "Image", "image", { full: true }),
      F("text", "Text", "textarea", { full: true, rows: 3 }),
    ],
  },

  offices: {
    label: "Offices",
    singular: "Office",
    icon: "fa-solid fa-location-dot",
    description: "Contact-page office cards.",
    slugFrom: "title",
    titleFrom: "title",
    fields: [
      F("icon", "Icon", "icon"),
      F("title", "Office name", "text"),
      F("address", "Address", "text", { full: true }),
      F("phone", "Phone", "text"),
      F("email", "E-mail", "text"),
    ],
  },

  stats: {
    label: "Statistics",
    singular: "Statistic",
    icon: "fa-solid fa-chart-simple",
    description: "Counter band numbers: value, suffix and label.",
    slugFrom: "label",
    titleFrom: "label",
    fields: [
      F("icon", "Icon", "icon"),
      F("value", "Value", "number"),
      F("suffix", "Suffix", "text", { placeholder: "+" }),
      F("label", "Label", "text", { full: true }),
    ],
  },

  partners: {
    label: "Partner logos",
    singular: "Partner",
    icon: "fa-solid fa-handshake",
    description: "Logos in the partners marquee.",
    slugFrom: "name",
    titleFrom: "name",
    fields: [F("name", "Name", "text"), F("src", "Logo", "image", { full: true })],
  },
};

export const settingsSchema = [
  {
    group: "Business identity",
    fields: [
      F("name", "Site name", "text"),
      F("phone", "Hotline", "text"),
      F("email", "Contact e-mail", "text"),
      F("address", "Head-office address", "text", { full: true }),
    ],
  },
  {
    group: "Branding",
    fields: [
      F("primaryColor", "Primary colour", "text", { placeholder: "#f26522" }),
      F("navyColor", "Navy colour", "text", { placeholder: "#00387a" }),
      F("logoText", "Logo text", "text", { placeholder: "ETAX" }),
    ],
  },
  {
    group: "Social links",
    fields: [
      F("facebook", "Facebook URL", "text", { full: true }),
      F("linkedin", "LinkedIn URL", "text", { full: true }),
      F("twitter", "X / Twitter URL", "text", { full: true }),
      F("youtube", "YouTube URL", "text", { full: true }),
    ],
  },
  {
    group: "Contact form",
    fields: [
      F("successMessage", "Success message", "textarea", { full: true, rows: 2 }),
      F("hourNote", "Opening hours", "text", { full: true, placeholder: "Sat – Thu: 9.00 am – 6.00 pm" }),
    ],
  },
];

/** Blank item for a collection (used by “New”). */
export function blankItem(collection) {
  const schema = schemas[collection];
  const item = {};
  for (const f of schema.fields) {
    if (f.type === "pairs") item[f.key] = [];
    else if (f.type === "list" || f.type === "objects") item[f.key] = [];
    else if (f.type === "number") item[f.key] = 0;
    else item[f.key] = "";
  }
  return item;
}
