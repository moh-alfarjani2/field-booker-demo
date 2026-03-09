import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { setupMockApi } from "./lib/mockApi";

// Initialize mock API for frontend-only demo
setupMockApi();

// Global Protection Walls: Catch any uncaught errors or rejections
window.addEventListener('error', (event) => {
    console.error('[Global Guard] Uncaught error:', event.error);
    // Optionally reset critical state if it blocks user interaction
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('[Global Guard] Unhandled promise rejection:', event.reason);
});

createRoot(document.getElementById("root")!).render(<App />);
