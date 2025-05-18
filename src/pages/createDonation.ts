import { Router } from '../router';
import { UserStorage } from '../services/CashuWallet';
import QRCode from 'qrcode';

// Make the export more explicit
export function createCreateDonationPage(router: Router): HTMLElement {
  const container = document.createElement('div');
  container.className = 'container';
  
  // Add navigation
  container.appendChild(router.getRouteLinks());
  
  const title = document.createElement('h1');
  title.textContent = 'Create Donation Request';
  container.appendChild(title);
  
  // Check if user is registered
  const pubkey = UserStorage.getUser();
  
  if (!pubkey) {
    // Redirect to home if not registered
    router.navigateTo('/');
    return container;
  }
  
  const card = document.createElement('div');
  card.className = 'card';
  
  const cardTitle = document.createElement('h3');
  cardTitle.textContent = 'Create your donation request';
  card.appendChild(cardTitle);
  
  const form = document.createElement('form');
  form.id = 'donation-form';
  
  // Amount input
  const amountLabel = document.createElement('label');
  amountLabel.textContent = 'Amount (in sats):';
  amountLabel.setAttribute('for', 'amount');
  form.appendChild(amountLabel);
  
  const amountInput = document.createElement('input');
  amountInput.type = 'number';
  amountInput.id = 'amount';
  amountInput.min = '1';
  amountInput.step = '1';
  amountInput.required = true;
  form.appendChild(amountInput);
  
  // Submit button
  const submitButton = document.createElement('button');
  submitButton.type = 'submit';
  submitButton.textContent = 'Generate Donation Link';
  form.appendChild(submitButton);
  
  // Result container (initially hidden)
  const resultContainer = document.createElement('div');
  resultContainer.style.display = 'none';
  resultContainer.className = 'result-container';
  
  const linkTitle = document.createElement('h3');
  linkTitle.textContent = 'Donation Link';
  resultContainer.appendChild(linkTitle);
  
  const linkDisplay = document.createElement('div');
  linkDisplay.className = 'link-display';
  resultContainer.appendChild(linkDisplay);
  
  const qrCodeTitle = document.createElement('h3');
  qrCodeTitle.textContent = 'QR Code';
  resultContainer.appendChild(qrCodeTitle);
  
  const qrCodeContainer = document.createElement('div');
  qrCodeContainer.className = 'qr-code';
  resultContainer.appendChild(qrCodeContainer);
  
  // Handle form submission
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const amount = amountInput.value.trim();
    
    if (amount && parseInt(amount) > 0) {
      // Generate payment link
      const paymentUrl = generatePaymentUrl(pubkey, amount);
      linkDisplay.textContent = paymentUrl;
      
      // Generate QR code
      try {
        qrCodeContainer.innerHTML = '';
        const canvas = document.createElement('canvas');
        await QRCode.toCanvas(canvas, paymentUrl, {
          width: 200,
          margin: 2,
          color: {
            dark: '#000',
            light: '#FFF'
          }
        });
        qrCodeContainer.appendChild(canvas);
        
        // Show result container
        resultContainer.style.display = 'block';
      } catch (err) {
        console.error('Error generating QR code:', err);
      }
    }
  });
  
  // Add form and result container to card
  card.appendChild(form);
  card.appendChild(resultContainer);
  
  // Add card to main container
  container.appendChild(card);
  
  return container;
}

function generatePaymentUrl(pubkey: string, amount: string): string {
  const currentUrl = window.location.origin;
  return `${currentUrl}/pay?user=${encodeURIComponent(pubkey)}&amount=${encodeURIComponent(amount)}`;
}
