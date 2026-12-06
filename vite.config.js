import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: [
      "fares-vocational-pricing-find.trycloudflare.com",
      ".trycloudflare.com" // Agar tum aur bhi tunnels use karte ho toh ye backup hai
    ]
  }
})