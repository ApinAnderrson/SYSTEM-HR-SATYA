import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [
        laravel({
            input: 'resources/js/app.jsx',
            refresh: true,
        }),
        react(),
    ],
    server: {
        host: '0.0.0.0', // Tells Vite to listen on all local IPs
        hmr: {
            host: '192.176.111.204', // Replace with your exact current Wi-Fi IP
        },
    },
});
