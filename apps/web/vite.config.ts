import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Porta própria para não disputar a 5173 com outros projetos.
// strictPort: falha em vez de pular para outra porta em silêncio.
const PORTA = 5180

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: { port: PORTA, strictPort: true },
  preview: { port: 4180, strictPort: true },
})
