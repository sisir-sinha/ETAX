import { reactive } from "vue";

/* Dashboard-wide transient UI: toasts + confirmation dialogs. */
export const toasts = reactive([]);
let seq = 0;

export function notify(message, kind = "ok", timeout = 4200) {
  const id = ++seq;
  toasts.push({ id, message, kind });
  if (timeout) setTimeout(() => dismiss(id), timeout);
  return id;
}
export const notifyError = (e) => notify(e?.message || String(e), "error", 6000);
export const dismiss = (id) => {
  const i = toasts.findIndex((t) => t.id === id);
  if (i > -1) toasts.splice(i, 1);
};

/* Promise-based confirm() replacement (native confirm is blocked in iframes) */
export const confirmState = reactive({ open: false, title: "", body: "", danger: false, label: "Confirm" });
let resolver = null;

export function confirmDialog({ title, body, danger = false, label = "Confirm" }) {
  Object.assign(confirmState, { open: true, title, body, danger, label });
  return new Promise((resolve) => (resolver = resolve));
}
export function resolveConfirm(value) {
  confirmState.open = false;
  resolver?.(value);
  resolver = null;
}
