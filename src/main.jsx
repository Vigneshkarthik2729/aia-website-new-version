import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./index.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
const queryClient = new QueryClient();
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <HelmetProvider>
          <App />
        </HelmetProvider>
      </QueryClientProvider>
    </BrowserRouter>
  </React.StrictMode>,
);

// Handle back/forward cache (bfcache) restoration
window.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    // Page was restored from bfcache
    // Reinitialize any necessary state or connections if needed
    console.log('Page restored from bfcache');
  }
});

window.addEventListener('pagehide', (event) => {
  if (event.persisted) {
    // Page will be stored in bfcache
    // Clean up any resources that shouldn't persist
    console.log('Page will be cached');
  }
});
