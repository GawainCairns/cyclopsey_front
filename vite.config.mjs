import { defineConfig, loadEnv } from "vite"
import tailwindcss from "@tailwindcss/vite"

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "")
  const backendTarget = env.VITE_BACKEND_URL ?? "http://localhost:3030"

  return {
    plugins: [tailwindcss()],
    server: {
      proxy: {
        "/cyclopsey": {
          target: backendTarget,
          changeOrigin: true,
          secure: false,
        },
      },
    },
  }
})