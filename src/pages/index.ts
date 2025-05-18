import { Router } from '../router';
import { createCreateDonationPage } from './createDonation';
import { createHomePage } from './home';
import { createPaymentPage } from './payment';
import { createSendPage } from './send';


export function initPages(router: Router): void {
  // Register routes
  router.registerRoute({
    path: '/',
    title: 'Home',
    render: () => createHomePage(router)
  });
  
  router.registerRoute({
    path: '/create',
    title: 'Create Donation',
    render: () => createCreateDonationPage(router)
  });
  
  router.registerRoute({
    path: '/pay',
    title: 'Make Payment',
    render: (params) => createPaymentPage(router, params)
  });
  
  router.registerRoute({
    path: '/send',
    title: 'Send Ecash',
    render: () => createSendPage(router)
  });
}
