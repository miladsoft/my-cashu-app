
export type Route = {
  path: string;
  title: string;
  render: (params?: URLSearchParams) => HTMLElement;
};

export class Router {
  private routes: Map<string, Route>;
  private container: HTMLElement;
  
  constructor(container: HTMLElement) {
    this.routes = new Map();
    this.container = container;
    
    // Handle navigation with popstate event (browser back/forward buttons)
    window.addEventListener('popstate', () => {
      this.navigateToCurrentRoute();
    });
  }
  
  public registerRoute(route: Route): void {
    this.routes.set(route.path, route);
  }
  
  public navigateTo(path: string, params?: Record<string, string>): void {
    const url = new URL(window.location.origin);
    url.pathname = path;
    
    // Add query parameters if provided
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.set(key, value);
      });
    }
    
    // Update browser history and navigate
    window.history.pushState({}, '', url.toString());
    this.navigateToCurrentRoute();
  }
  
  public navigateToCurrentRoute(): void {
    const path = window.location.pathname || '/';
    const route = this.routes.get(path) || this.routes.get('/');
    
    if (route) {
      // Update document title
      document.title = `${route.title} | Cashu Wallet`;
      
      // Clear container and append new content
      this.container.innerHTML = '';
      
      // Get URL search params
      const params = new URLSearchParams(window.location.search);
      
      // Render the route
      const content = route.render(params);
      this.container.appendChild(content);
    }
  }
  
  public getRouteLinks(): HTMLElement {
    const nav = document.createElement('nav');
    
    // Add only the main routes to navigation
    ['/', '/create'].forEach(path => {
      const route = this.routes.get(path);
      if (route) {
        const link = document.createElement('a');
        link.textContent = route.title;
        link.addEventListener('click', (e) => {
          e.preventDefault();
          this.navigateTo(path);
        });
        nav.appendChild(link);
      }
    });
    
    return nav;
  }
}
