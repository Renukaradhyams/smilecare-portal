import { createRoot } from "react-dom/client";
import "./index.css";
import { ThemeProvider } from "./components/ThemeProvider";
import { loadClinic } from "./lib/clinic";

loadClinic()
  .then(() => import("./App.tsx"))
  .then(({ default: App }) => {
    createRoot(document.getElementById("root")!).render(
      <ThemeProvider>
        <App />
      </ThemeProvider>
    );
  });
