/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: сайт живёт по адресу https://<логин>.github.io/zherles/
// Если репозиторий переименуют — поменять здесь тоже.
export default defineConfig({
  base: '/zherles/',
  plugins: [react()],
  test: {
    include: ['tests/**/*.test.js'],
    environment: 'node',
  },
})
