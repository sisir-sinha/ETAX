import { createApp } from "vue";
import App from "./App.vue";
import router, { hydrateSite } from "./router";
import { initAuth } from "./stores/auth";

import "aos/dist/aos.css";
import "swiper/css";
import "./assets/css/style.css";
import "./assets/css/app.css";
import "./assets/css/dashboard.css";

// Kick off auth restore + content hydration in parallel with the first render.
initAuth();
hydrateSite(); // memoised loadSiteContent()

createApp(App).use(router).mount("#app");
