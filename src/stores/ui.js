import { reactive } from "vue";

/* Tiny global UI store: modals, drawer, search overlay and toast.
   Kept outside a state library on purpose — the app only needs this. */
export const ui = reactive({
  drawerOpen: false,
  searchOpen: false,
  quoteOpen: false,
  quoteService: "",
  videoOpen: false,
  teamMember: null,
  toast: { msg: "", ok: true, visible: false },
});

let toastTimer;
export function showToast(msg, ok = true) {
  ui.toast.msg = msg;
  ui.toast.ok = ok;
  ui.toast.visible = true;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (ui.toast.visible = false), 3600);
}

export function openQuote(service = "") {
  ui.quoteService = service;
  ui.quoteOpen = true;
  ui.drawerOpen = false;
  lockScroll(true);
}
export const closeQuote = () => {
  ui.quoteOpen = false;
  lockScroll(false);
};

export const openVideo = () => {
  ui.videoOpen = true;
  lockScroll(true);
};
export const closeVideo = () => {
  ui.videoOpen = false;
  lockScroll(false);
};

export const openTeam = (member) => {
  ui.teamMember = member;
  lockScroll(true);
};
export const closeTeam = () => {
  ui.teamMember = null;
  lockScroll(false);
};

export const toggleDrawer = (open) => {
  ui.drawerOpen = open;
  lockScroll(open);
};
export const toggleSearch = (open) => {
  ui.searchOpen = open;
  lockScroll(open);
};

/* Only touch body overflow when no other overlay is still open. */
function lockScroll(on) {
  if (typeof document === "undefined") return;
  const anyOpen =
    ui.quoteOpen || ui.videoOpen || ui.teamMember || ui.drawerOpen || ui.searchOpen;
  document.body.style.overflow = on || anyOpen ? "hidden" : "";
}
