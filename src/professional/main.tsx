import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { CertificationManager } from "./Certifications";
import { PortfolioAdmin } from "./PortfolioAdmin";

const redirectPath = window.sessionStorage.getItem("portfolio:github-pages-route");
if (redirectPath) {
  window.sessionStorage.removeItem("portfolio:github-pages-route");
  window.history.replaceState(null, "", redirectPath);
}

const normalizedPath = window.location.pathname.replace(/\/+$/, "") || "/";
const RootComponent =
  normalizedPath === "/admin/certifications"
    ? CertificationManager
    : normalizedPath === "/admin/portfolio"
      ? PortfolioAdmin
      : App;

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element was not found.");
}

createRoot(rootElement).render(
  <StrictMode>
    <RootComponent />
  </StrictMode>
);
