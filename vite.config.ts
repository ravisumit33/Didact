import { defineConfig } from "vite";
// import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  esbuild: {
    // Tell esbuild what function to use for JSX
    jsxFactory: "Didact.createElement",
    jsxFragment: "Didact.Fragment",
  },
});
