import './style.css';
import { Router } from './router';
import { initPages } from './pages';

document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM loaded, initializing app...');
  const app = document.getElementById('app');
  
  if (app) {
    // Initialize router
    const router = new Router(app);
    
    // Initialize pages
    initPages(router);
    
    // Handle initial route
    router.navigateToCurrentRoute();
  } else {
    console.error('App container not found!');
  }
});
