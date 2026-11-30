import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./utils/string-extensions"; 
import "./index.css";
import "./css/table.css"
import "react-loading-skeleton/dist/skeleton.css";
import TallerMecanicoApp from "./App.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <TallerMecanicoApp />
  </StrictMode>,
);
