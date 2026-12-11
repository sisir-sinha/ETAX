/* Render-to-string smoke test for the dashboard UI.
   Catches template/script errors without a browser. Run: node smoke.mjs */
import { createServer } from "vite";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const server = await createServer({
  root: projectRoot,
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
  optimizeDeps: { noDiscovery: true, include: [] },
});

import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";

const RouterLinkStub = {
  props: ["to"],
  setup(_, { slots }) {
    return () => h("a", { href: "#" }, slots.default ? slots.default() : []);
  },
};

const cases = [
  ["LoginView", "/src/views/admin/LoginView.vue"],
  ["ResetPasswordView", "/src/views/admin/ResetPasswordView.vue"],
  ["FieldRenderer text", "/src/components/admin/FieldRenderer.vue", { field: { key: "t", label: "Title", type: "text" }, modelValue: "Hi" }],
  ["FieldRenderer list", "/src/components/admin/FieldRenderer.vue", { field: { key: "l", label: "List", type: "list" }, modelValue: ["a", "b"] }],
  ["FieldRenderer image", "/src/components/admin/FieldRenderer.vue", { field: { key: "i", label: "Img", type: "image" }, modelValue: "/images/a.jpg" }],
  ["FieldRenderer pairs", "/src/components/admin/FieldRenderer.vue", { field: { key: "p", label: "Pairs", type: "pairs" }, modelValue: [["a", "1"]] }],
  ["FieldRenderer objects", "/src/components/admin/FieldRenderer.vue", { field: { key: "o", label: "Obj", type: "objects", itemFields: [{ key: "a", label: "A" }] }, modelValue: [{ a: "x" }] }],
  ["BarChart grouped", "/src/components/admin/BarChart.vue", { data: [{ label: "01-01", values: [3, 1] }, { label: "01-02", values: [5, 2] }], labels: ["Views", "Leads"] }],
  ["BarChart line", "/src/components/admin/BarChart.vue", { data: [{ label: "01-01", values: [3] }], labels: ["Views"], mode: "line" }],
  ["DonutChart", "/src/components/admin/DonutChart.vue", { items: [{ label: "quote", value: 4 }, { label: "contact", value: 2 }] }],
  ["IconPicker", "/src/components/admin/IconPicker.vue", { modelValue: "fa-solid fa-gem" }],
  ["Toasts", "/src/components/admin/Toasts.vue"],
  ["ConfirmDialog", "/src/components/admin/ConfirmDialog.vue"],
];

let fails = 0;
for (const [name, path, props] of cases) {
  try {
    const mod = await server.ssrLoadModule(path);
    const app = createSSRApp({ render: () => h(mod.default, props || {}) });
    app.component("RouterLink", RouterLinkStub);
    app.component("router-link", RouterLinkStub);
    const html = await renderToString(app);
    if (!html.trim()) throw new Error("empty output");
    console.log("✓", name.padEnd(22), String(html.length).padStart(6), "chars");
  } catch (e) {
    fails++;
    console.log("✗", name.padEnd(22), "→", String(e.message).split("\n")[0].slice(0, 150));
  }
}
await server.close();
console.log(fails ? `\n${fails} failure(s)` : "\nAll components rendered.");
process.exit(fails ? 1 : 0);
