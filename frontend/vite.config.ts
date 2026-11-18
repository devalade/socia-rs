import { defineConfig } from "vite";

// One static bundle for the Rust server to embed. The app is server-rendered
// HTML; this module only upgrades the interactive parts (tabs, dialogs,
// collapsibles, toasts) and runs the few fetch flows (analyze, import, copy).
export default defineConfig({
  build: {
    outDir: "../static/assets",
    emptyOutDir: false,
    minify: true,
    target: "es2022",
    lib: {
      entry: "src/ui.ts",
      formats: ["es"],
      fileName: () => "ui.js",
    },
    rollupOptions: {
      output: {
        entryFileNames: "ui.js",
        assetFileNames: "ui[extname]",
        inlineDynamicImports: true,
      },
    },
  },
});
