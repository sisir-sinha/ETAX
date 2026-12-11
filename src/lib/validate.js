/* ---------------------------------------------------------------------------
   Validation + sanitising helpers shared by the public site and the dashboard.
   Every frontend field is user input: validate on the way in, escape on the
   way out (Vue already escapes text interpolation — never use v-html on CMS
   content).
--------------------------------------------------------------------------- */

export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((v || "").trim());
export const isPhone = (v) => /^[+()\-.\s\d]{7,20}$/.test((v || "").trim());
export const isUrl = (v) => /^(https?:\/\/|\/|data:image\/)/i.test((v || "").trim());
export const slugify = (v) =>
  String(v || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

export const LIMITS = {
  name: 120,
  email: 160,
  phone: 30,
  short: 400,
  long: 20000,
  slug: 80,
  title: 200,
  url: 500,
};

/** Truncate and strip control characters — protects the DB from junk payloads. */
export function clean(v, max = 2000) {
  if (v === null || v === undefined) return "";
  return String(v)
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .trim()
    .slice(0, max);
}

/**
 * Validate a lead/form submission. Returns { ok, errors, value }.
 * `kind` decides which fields are mandatory.
 */
export function validateLead(kind, raw = {}) {
  const value = {
    name: clean(raw.name, LIMITS.name),
    email: clean(raw.email, LIMITS.email).toLowerCase(),
    phone: clean(raw.phone, LIMITS.phone),
    service: clean(raw.service, LIMITS.title),
    subject: clean(raw.subject, LIMITS.title),
    message: clean(raw.message, LIMITS.long),
  };
  const errors = {};

  if (kind !== "subscriber") {
    if (!value.name) errors.name = "Name is required";
    if (!value.phone) errors.phone = "Phone is required";
    else if (!isPhone(value.phone)) errors.phone = "Phone looks invalid";
  }
  if (kind === "contact" || kind === "subscriber" || value.email) {
    if (!value.email) errors.email = "E-mail is required";
    else if (!isEmail(value.email)) errors.email = "E-mail looks invalid";
  }
  if (kind === "contact" && !value.message) errors.message = "Message is required";
  if (kind === "quote" && !value.service) errors.service = "Choose a service";

  return { ok: Object.keys(errors).length === 0, errors, value };
}

/** Validate a public comment. */
export function validateComment({ name, email, body }) {
  const value = {
    name: clean(name, 120),
    email: clean(email, 160).toLowerCase(),
    body: clean(body, 4000),
  };
  const errors = {};
  if (!value.name) errors.name = "Name is required";
  if (value.email && !isEmail(value.email)) errors.email = "E-mail looks invalid";
  if (value.body.length < 3) errors.body = "Comment is too short";
  return { ok: Object.keys(errors).length === 0, errors, value };
}

/** Password policy for staff accounts. */
export function passwordIssues(pw) {
  const out = [];
  if (!pw || pw.length < 10) out.push("at least 10 characters");
  if (!/[A-Z]/.test(pw || "")) out.push("an uppercase letter");
  if (!/[a-z]/.test(pw || "")) out.push("a lowercase letter");
  if (!/\d/.test(pw || "")) out.push("a number");
  if (!/[^A-Za-z0-9]/.test(pw || "")) out.push("a symbol");
  return out;
}
