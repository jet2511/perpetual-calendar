import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/perpetual-calendar/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'Lịch Vạn Niên Việt Nam',
        short_name: 'Lịch Vạn Niên',
        description: 'Tra cứu Lịch Âm Dương chuẩn Việt Nam, Giờ Hoàng Đạo và Nhắc sự kiện Âm lịch',
        theme_color: '#9e2a2b',
        background_color: '#faf6ef',
        display: 'standalone',
        icons: [
          {
            src: 'icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
  test: {
    environment: 'node',
    globals: true,
  },
});
