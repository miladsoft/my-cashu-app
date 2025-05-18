import { Router } from '../router';
import { CashuWallet, PaymentStorage } from '../services/CashuWallet';
import { v4 as uuidv4 } from 'uuid';

// Add explicit export keyword
export function createPaymentPage(router: Router, params?: URLSearchParams): HTMLElement {
  const container = document.createElement('div');
  container.className = 'container';
  
  // Add navigation
  container.appendChild(router.getRouteLinks());
  
  const title = document.createElement('h1');
  title.textContent = 'Make a Donation';
  container.appendChild(title);
  
  // Check URL parameters
  if (!params) {
    showError(container, 'Missing payment parameters');
    return container;
  }
  
  const recipient = params.get('user');
  const amountStr = params.get('amount');
  
  if (!recipient || !amountStr) {
    showError(container, 'Invalid payment request: missing recipient or amount');
    return container;
  }
  
  const amount = parseInt(amountStr);
  
  if (isNaN(amount) || amount <= 0) {
    showError(container, 'Invalid payment amount');
    return container;
  }
  
  // Create payment card
  const card = document.createElement('div');
  card.className = 'card';
  
  const paymentInfo = document.createElement('div');
  paymentInfo.innerHTML = `
    <h3>Payment Information</h3>
    <p><strong>Amount:</strong> ${amount} sats</p>
    <p><strong>Recipient:</strong> ${recipient}</p>
  `;
  card.appendChild(paymentInfo);
  
  // Form for token submission
  const form = document.createElement('form');
  
  const tokenLabel = document.createElement('label');
  tokenLabel.textContent = 'Paste your Cashu token:';
  tokenLabel.setAttribute('for', 'token');
  form.appendChild(tokenLabel);
  
  const tokenTextarea = document.createElement('textarea');
  tokenTextarea.id = 'token';
  tokenTextarea.rows = 5;
  tokenTextarea.required = true;
  tokenTextarea.style.width = '100%';
  form.appendChild(tokenTextarea);
  
  const submitButton = document.createElement('button');
  submitButton.type = 'submit';
  submitButton.textContent = 'Make Payment';
  form.appendChild(submitButton);
  
  // Result container (initially hidden)
  const resultContainer = document.createElement('div');
  resultContainer.style.display = 'none';
  
  // Form submission handler
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const token = tokenTextarea.value.trim();
    
    if (!token) {
      showError(resultContainer, 'Please enter a valid token');
      resultContainer.style.display = 'block';
      return;
    }
    
    // Disable form during processing
    submitButton.disabled = true;
    submitButton.textContent = 'Processing...';
    
    try {
      // Initialize wallet and process token
      const wallet = CashuWallet.getInstance();
      const result = await wallet.receive(token);
      
      resultContainer.innerHTML = '';
      
      if (result.success) {
        // Success
        const receivedAmount = result.amount || 0;
        
        // Create success message
        const successMsg = document.createElement('div');
        successMsg.className = 'success';
        successMsg.innerHTML = `
          <h3>Payment Successful!</h3>
          <p>Successfully received ${receivedAmount} sats</p>
        `;
        resultContainer.appendChild(successMsg);        // Save payment record
        const payment = {
          id: uuidv4(),
          timestamp: Date.now(),
          amount: receivedAmount,
          token: token,
          sender: 'anonymous'
        };
        PaymentStorage.savePayment(payment);
        
        // Disable form after successful payment
        tokenTextarea.disabled = true;
        submitButton.style.display = 'none';
        
        // Show token details if available
        if (result.decodedToken) {
          const detailsTitle = document.createElement('h3');
          detailsTitle.textContent = 'Token Details';
          resultContainer.appendChild(detailsTitle);
          
          const detailsContainer = document.createElement('div');
          detailsContainer.className = 'token-details';
          detailsContainer.textContent = JSON.stringify(result.decodedToken, null, 2);
          resultContainer.appendChild(detailsContainer);
        }
        
        // Add return to home button
        const homeButton = document.createElement('button');
        homeButton.textContent = 'Return to Home';
        homeButton.addEventListener('click', () => {
          router.navigateTo('/');
        });
        resultContainer.appendChild(homeButton);
      } else {
        // Error
        showError(resultContainer, `Payment failed: ${result.error || 'Unknown error'}`);
        submitButton.disabled = false;
        submitButton.textContent = 'Try Again';
      }
      
      resultContainer.style.display = 'block';
    } catch (error) {
      console.error('Error processing payment:', error);
      showError(resultContainer, `An unexpected error occurred: ${error instanceof Error ? error.message : 'Unknown error'}`);
      submitButton.disabled = false;
      submitButton.textContent = 'Try Again';
      resultContainer.style.display = 'block';
    }
  });
  
  card.appendChild(form);
  card.appendChild(resultContainer);
  container.appendChild(card);
  
  return container;
}

function showError(container: HTMLElement, message: string): void {
  const errorDiv = document.createElement('div');
  errorDiv.className = 'error';
  errorDiv.textContent = message;
  container.appendChild(errorDiv);
}
