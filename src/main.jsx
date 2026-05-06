import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./index.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,   // 5 min
      gcTime: 10 * 60 * 1000,      // 10 min
      retry: 1,
    },
  },
});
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

// Defer service worker registration until after page is interactive
// This prevents blocking LCP/FCP
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    // Delay registration by 3s to prioritize page interactivity
    setTimeout(() => {
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        for (let registration of registrations) {
          registration.unregister();
        }
      }).then(() => {
        // Import and register the service worker from vite-pwa
        import('virtual:pwa-register').then((module) => {
          if (module.registerSW) {
            module.registerSW();
          }
        }).catch(() => {
          // Silently fail if virtual module is not available
        });
      });
    }, 3000);
  });
}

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
