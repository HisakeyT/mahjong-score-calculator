import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "/mahjong-score-calculator/",
  plugins: [react()],
});
