import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base를 상대 경로로 두어 GitHub Pages(하위 경로)와 Firebase Hosting(루트) 어디에 올려도 동작한다.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
