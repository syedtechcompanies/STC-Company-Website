import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: "/",
  server: { port: 5174 },
  build: {
    // Vendor code changes rarely, so browsers keep it cached when only the admin code changes.
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (id.includes("@firebase/auth") || id.includes("/firebase/auth")) return "firebase-auth";
          if (id.includes("@firebase/firestore") || id.includes("/firebase/firestore")) return "firebase-firestore";
          if (id.includes("firebase")) return "firebase-core";
          if (id.includes("react-router") || id.includes("react-dom") || id.includes("/react/") || id.includes("scheduler")) return "react";
          return undefined;
        },
      },
    },
  },
});
