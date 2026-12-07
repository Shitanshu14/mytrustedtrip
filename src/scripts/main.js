// Entry point. Each module is small and independent; a failure in motion never hides content.
import { initUI, initPlaces, initTabs, initLazyVideo } from "./ui.js";
import { initTools } from "./tools.js";
import { initForms } from "./forms.js";
import { initMotion } from "./motion.js";

const run = () => {
  try { initUI(); initPlaces(); initTabs(); initLazyVideo(); initTools(); initForms(); } catch (e) { console.error("[ui]", e); }
  try { initMotion(); } catch (e) { console.error("[motion]", e); document.documentElement.classList.add("reduced"); }
};
document.readyState === "loading" ? addEventListener("DOMContentLoaded", run) : run();
