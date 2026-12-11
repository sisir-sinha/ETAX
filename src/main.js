import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";

import "aos/dist/aos.css";
import "./assets/css/style.css";
import "./assets/css/app.css";

createApp(App).use(router).mount("#app");
