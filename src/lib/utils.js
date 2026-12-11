export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v || "");
export const isPhone = (v) => /^[+()\-.\s\d]{10,17}$/.test((v || "").trim());
export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
export const bdt = (n) => "৳" + Math.round(n).toLocaleString("en-US");

/* Alternating entrance pattern used across the site:
   left column -> from left, centre -> from below, right column -> from right. */
export const columnAos = (i, cols = 3) =>
  cols === 4
    ? ["fade-right", "fade-up", "fade-up", "fade-left"][i % 4]
    : ["fade-right", "fade-up", "fade-left"][i % 3];
