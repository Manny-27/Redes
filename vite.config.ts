import tailwindcss from "@tailwindcss/vite";
export default {
  plugins: [tailwindcss()],
  server: { host: "127.0.0.1", port: 5188, strictPort: true },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (
            id.includes("node_modules/@xyflow") ||
            id.includes("node_modules/d3-")
          )
            return "topology";
          if (id.includes("node_modules/react-dom")) return "react-dom";
        },
      },
    },
  },
  esbuild: { jsx: "automatic" },
};
