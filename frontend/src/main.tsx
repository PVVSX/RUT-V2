import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { setupLocalApiMock } from "@/lib/localApi";

// Enable offline/local mock backend so the app works without the Node server.
setupLocalApiMock();

createRoot(document.getElementById("root")!).render(<App />);
