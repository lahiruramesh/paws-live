import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            // Map react-native to react-native-web for cross-platform components
            'react-native': 'react-native-web',
        },
    },
    server: {
        port: 5173,
        proxy: {
            '/api': { target: 'http://localhost:3001', changeOrigin: true },
        },
    },
});
