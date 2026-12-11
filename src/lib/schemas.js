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
    label: "Latest News",
    singular: "News card",
    icon: "fa-regular fa-newspaper",
    description: "Add, edit, publish, draft, or reorder the news cards shown on the homepage and blog.",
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
      F("ctaText", "Primary button label", "text"),
      F("secondaryText", "Secondary button label", "text"),
      F("secondaryPath", "Secondary button path", "text"),
    ],
  },

  homeIntro: {
    label: "What do we do?",
    singular: "Homepage intro",
    icon: "fa-solid fa-bullseye",
    description: "Edit the homepage What do we do? section text, images, checklist and button. Keep one published configuration active.",
    slugFrom: "title",
    titleFrom: "title",
    fields: [
      F("title", "Heading (also used as the record title)", "text", { full: true }),
      F("slug", "Record key", "text", { hint: "Keep the existing key for this homepage section." }),
      F("whatDoEyebrow", "Eyebrow", "text"),
      F("whatDoMotto", "Highlighted motto", "text", { full: true }),
      F("whatDoText", "Description", "textarea", { full: true, rows: 5 }),
      F("whatDoPoints", "Checklist items", "list", { hint: "One item per line." }),
      F("whatDoImage", "Main image", "image", { full: true }),
      F("whatDoImageSecondary", "Secondary image", "image", { full: true }),
      F("whatDoExperience", "Experience badge number", "text"),
      F("whatDoExperienceLabel", "Experience badge label", "text"),
      F("whatDoButton", "Button label", "text"),
      F("whatDoButtonPath", "Button path", "text"),
    ],
  },

  taxCalculator: {
    label: "Income tax calculator",
    singular: "Calculator setup",
    icon: "fa-solid fa-calculator",
    description: "Control taxpayer categories, tax-free thresholds, tax slabs, year-specific investment rebate, minimum tax, surcharge schedule and calculator disclaimer. Verify all figures against current NBR rules before publishing.",
    slugFrom: "title",
    titleFrom: "title",
    fields: [
      F("title", "Record title", "text", { full: true }),
      F("slug", "Record key", "text", { hint: "Keep the existing key for the homepage calculator." }),
      F("taxCategories", "Taxpayer categories and tax-free thresholds", "objects", {
        itemFields: [F("label", "Category", "text"), F("exemption", "Tax-free threshold (BDT)", "number")],
        hint: "Categories are displayed in the visitor's calculator selector.",
      }),
      F("taxBrackets", "Progressive tax slabs", "objects", {
        itemFields: [F("label", "Slab label", "text"), F("limit", "Slab amount (BDT; 0 = remaining balance)", "number"), F("rate", "Tax rate (%)", "number")],
        hint: "Slabs are applied in order above the selected tax-free threshold.",
      }),
      F("taxRebateInvestmentRate", "Investment rebate rate — 2027–28 (%)", "number", { min: 0 }),
      F("taxRebateIncomeRate", "Income-based rebate cap (%)", "number", { min: 0 }),
      F("taxRebateCap", "Maximum rebate — 2027–28 (BDT)", "number", { min: 0 }),
      F("taxRebateInvestmentRate2026", "Investment rebate rate — 2026–27 (%)", "number", { min: 0 }),
      F("taxRebateCap2026", "Maximum rebate — 2026–27 (BDT)", "number", { min: 0 }),
      F("taxMinimumDhaka", "Minimum tax — Dhaka / Chattogram (BDT)", "number", { min: 0 }),
      F("taxMinimumOtherCity", "Minimum tax — other city corporations (BDT)", "number", { min: 0 }),
      F("taxMinimumOutsideCity", "Minimum tax — outside city corporations (BDT)", "number", { min: 0 }),
      F("taxMinimumNewTaxpayer", "Minimum tax — first-time filer (BDT)", "number", { min: 0 }),
      F("taxSurchargeBrackets", "Net-asset surcharge thresholds and rates", "objects", {
        itemFields: [F("threshold", "Net assets threshold (BDT)", "number"), F("rate", "Surcharge rate (%)", "number")],
        hint: "Add thresholds from lowest to highest. Surcharge uses the highest threshold crossed.",
      }),
      F("taxSurchargeTriggerRate", "Surcharge rate for vehicle / property triggers (%)", "number", { min: 0 }),
      F("taxCalculatorNote", "Disclaimer shown with result", "textarea", { full: true, rows: 3 }),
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
    label: "Trusted clients",
    singular: "Client card",
    icon: "fa-solid fa-handshake",
    description: "Manage the photo, client name, role and short description shown under Trusted by growing companies in Bangladesh.",
    slugFrom: "name",
    titleFrom: "name",
    fields: [
      F("name", "Client name", "text"),
      F("role", "Role / organization (optional)", "text", { full: true }),
      F("image", "Client image", "image", { full: true }),
      F("description", "Short description", "textarea", { full: true, rows: 3 }),
    ],
  },
};

export const settingsSchema = [
  {
    group: "Homepage section visibility",
    fields: [
      F("homeSections", "Show or hide home-page sections", "objects", {
        itemFields: [
          F("key", "Section key", "text", { hint: "Keep this key unchanged." }),
          F("label", "Section name", "text"),
          F("enabled", "Visible", "checkbox"),
        ],
        hint: "Use the toggle to show or hide sections on the home page.",
      }),
    ],
  },
  {
    group: "Main menu",
    fields: [
      F("menuItems", "Navigation links", "objects", {
        itemFields: [
          F("key", "Key", "text", { hint: "Use 'services' to retain the services dropdown; other values are custom links." }),
          F("label", "Menu label", "text"),
          F("path", "Path or URL", "text", { hint: "For example /about or https://example.com" }),
          F("enabled", "Visible", "checkbox"),
        ],
        hint: "Add, remove, reorder or hide menu links. Use a full https:// URL for external links.",
      }),
      F("locationText", "Header location", "text", { full: true }),
      F("hourNote", "Opening hours", "text", { full: true }),
      F("heroShowControls", "Show hero carousel arrows", "checkbox"),
    ],
  },
  {
    group: "Homepage — hero carousel",
    fields: [
      F("heroAutoplay", "Auto-advance slides", "checkbox"),
      F("heroInterval", "Slide interval (seconds)", "number", { min: 2, max: 60 }),
    ],
  },
  {
    group: "Homepage — section headings",
    fields: [
      F("servicesEyebrow", "Services eyebrow", "text"),
      F("servicesTitle", "Services heading", "text"),
      F("servicesText", "Services description", "textarea", { full: true, rows: 3 }),
      F("testimonialsTitle", "Testimonials heading", "text"),
      F("testimonialsText", "Testimonials description", "textarea", { full: true, rows: 3 }),
      F("newsEyebrow", "News eyebrow", "text"),
      F("newsTitle", "News heading", "text"),
      F("newsText", "News description", "textarea", { full: true, rows: 3 }),
      F("newsCount", "News cards on home", "number", { min: 1, max: 12 }),
      F("trustedTitle", "Trusted companies heading", "text", { full: true }),
    ],
  },
  {
    group: "Business identity & contact",
    fields: [
      F("name", "Site name", "text"),
      F("phone", "Hotline", "text"),
      F("email", "Contact e-mail", "text"),
      F("address", "Head-office address", "text", { full: true }),
      F("successMessage", "Contact form success message", "textarea", { full: true, rows: 2 }),
    ],
  },
  {
    group: "Branding & social links",
    fields: [
      F("primaryColor", "Primary colour", "text", { placeholder: "#f26522" }),
      F("navyColor", "Navy colour", "text", { placeholder: "#00387a" }),
      F("logoText", "Logo text", "text", { placeholder: "ETAX" }),
      F("facebook", "Facebook URL", "text", { full: true }),
      F("linkedin", "LinkedIn URL", "text", { full: true }),
      F("twitter", "X / Twitter URL", "text", { full: true }),
      F("youtube", "YouTube URL", "text", { full: true }),
    ],
  },
  {
    group: "Footer",
    fields: [
      F("footerVisible", "Show footer", "checkbox"),
      F("footerAbout", "About text", "textarea", { full: true, rows: 4 }),
      F("footerServicesTitle", "Services column heading", "text"),
      F("footerCompanyTitle", "Company column heading", "text"),
      F("footerSubscribeTitle", "Newsletter heading", "text"),
      F("footerSubscribeText", "Newsletter description", "textarea", { full: true, rows: 2 }),
      F("footerAddress", "Footer address", "text", { full: true }),
      F("footerCompanyLinks", "Company links", "objects", {
        itemFields: [F("label", "Link label", "text"), F("path", "Path or URL", "text"), F("enabled", "Visible", "checkbox")],
      }),
      F("footerLegalLinks", "Legal links", "objects", {
        itemFields: [F("label", "Link label", "text"), F("path", "Path or URL", "text"), F("enabled", "Visible", "checkbox")],
      }),
      F("footerCopyright", "Copyright text", "text", { full: true }),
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
