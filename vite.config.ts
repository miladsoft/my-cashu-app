import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc'; // Or whatever framework plugin you're using

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react() // Or your framework's plugin
  ],
  server: {
    hmr: {
      // Set to `true` to force the use of the client protocol 
      protocol: 'ws',
      host: 'localhost',
      // Remove the port specification from hmr config since it's already set at the server level
      path: '/ws-hmr'
    },
    // Open the browser automatically when starting the server
    open: true, 
    // Avoid port conflicts by trying the next available port if 5173 is in use
    port: 5173,
    // If you're behind a proxy, you might need to set this
    strictPort: false
  },
  // Add base config for correct path resolution
  base: '/'
});
