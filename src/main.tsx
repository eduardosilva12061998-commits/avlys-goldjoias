import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app/App";
import { initObservability } from "./observability";
import "./styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("Elemento #root não encontrado");

void initObservability();

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
