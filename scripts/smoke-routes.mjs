/* Renders the real router app at each dashboard/public route to a string.
   Verifies templates compile and setup() runs. Run: node smoke-routes.mjs */
import { createServer } from "vite";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { createRouter, createMemoryHistory } from "vue-router";

const server = await createServer({
  root: projectRoot,
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
  optimizeDeps: { noDiscovery: true, include: [] },
});

/* Minimal browser shims so createWebHistory/document.title work under Node. */
const store = new Map();
globalThis.document = {
  title: "",
  documentElement: { style: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false } },
  body: { classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, style: {}, appendChild() {} },
  addEventListener() {}, removeEventListener() {},
  querySelector: () => null, querySelectorAll: () => [], createElement: () => ({ style: {}, setAttribute() {}, appendChild() {} }),
  head: { appendChild() {} },
};
globalThis.window = {
  location: { href: "http://localhost/", pathname: "/", search: "", hash: "", origin: "http://localhost", assign() {}, replace() {} },
  history: { state: {}, replaceState(_a, _b, url) { this.state = {}; globalThis.window.location.pathname = String(url || "/").split("?")[0]; }, pushState(_a, _b, url) { this.state = {}; globalThis.window.location.pathname = String(url || "/").split("?")[0]; }, scrollRestoration: "auto" },
  addEventListener() {}, removeEventListener() {}, scrollTo() {}, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
  localStorage: { _s: store, getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k), clear: () => store.clear() },
  document: globalThis.document,
};
globalThis.localStorage = globalThis.window.localStorage;
// navigator exists natively in Node 22

const mod = await server.ssrLoadModule("/src/router/index.js");
console.log("router module keys:", Object.keys(mod));
const routes = mod.default?.options?.routes ?? mod.default;
const App = (await server.ssrLoadModule("/src/App.vue")).default;

const paths = [
  "/", "/about", "/services", "/services/income-tax", "/projects", "/projects/rmg-vat-rebate",
  "/blog", "/post/tax-return-deadline-2026", "/contact", "/team",
  "/dashboard/login", "/dashboard/reset",
  "/dashboard", "/dashboard/analytics", "/dashboard/content", "/dashboard/content/services",
  "/dashboard/media", "/dashboard/leads", "/dashboard/comments", "/dashboard/reports",
  "/dashboard/settings", "/dashboard/team", "/dashboard/audit",
];

let fails = 0;
for (const path of paths) {
  const errors = [];
  try {
    const router = createRouter({ history: createMemoryHistory(), routes });
    router.push(path);
    await router.isReady();
    const app = createSSRApp({ render: () => h(App) });
    app.use(router);
    app.config.warnHandler = (msg) => { if (!msg.includes("injection")) errors.push("warn: " + msg.slice(0, 90)); };
    app.config.errorHandler = (err) => errors.push("err: " + String(err.message).slice(0, 120));
    const html = await renderToString(app);
    const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    // Dashboard screens render live data; signed-out renders the shell/skeleton,
    // so only public pages are held to a text-volume floor.
    const isAdminShell = path.startsWith("/dashboard") && path !== "/dashboard/login";
    if (!isAdminShell && text.length < 400) errors.push("very little text: " + text.slice(0, 80));
    if (path === "/services/income-tax" && !text.includes("Income Tax")) errors.push("service title missing");
    if (path === "/post/tax-return-deadline-2026" && text.length < 900) errors.push("post body looks empty");
    const status = errors.length ? "⚠" : "✓";
    if (errors.length) fails++;
    console.log(status, path.padEnd(34), String(html.length).padStart(6), "chars", errors.length ? "\n    " + errors.slice(0, 3).join("\n    ") : "");
  } catch (e) {
    fails++;
    console.log("✗", path.padEnd(34), "→", String(e.message).split("\n")[0].slice(0, 160));
  }
}
await server.close();
console.log(fails ? `\n${fails} problem route(s)` : "\nAll routes rendered cleanly.");
process.exit(fails ? 1 : 0);
