import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./themes.css";
import "./unbait.css";
import App from "./App.tsx";

// Old Chaukas addresses: browsers with a saved offline copy skip the server
// redirect, so move them to the new address here.
if (/^chaukas-(scam-checker|sigma)\.vercel\.app$/.test(location.hostname)) {
  location.replace("https://unbait-app.vercel.app" + location.pathname + location.search + location.hash);
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Offline support: register the service worker where the browser allows it.
if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {
      /* Some embedded browsers block service workers; the app works without one. */
    });
  });
}
