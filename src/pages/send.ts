import { Router } from '../router';
import { CashuWallet } from '../services/CashuWallet';

export function createSendPage(router: Router): HTMLElement {
  const container = document.createElement('div');
  container.className = 'container';
  
  // Add navigation
  container.appendChild(router.getRouteLinks());
  
  const title = document.createElement('h1');
  title.textContent = 'Send Cashu Ecash';
  container.appendChild(title);
  
  // Create card for balance display
  const balanceCard = document.createElement('div');
  balanceCard.className = 'card';
  
  const balanceTitle = document.createElement('h3');
  balanceTitle.textContent = 'Your Balance';
  balanceCard.appendChild(balanceTitle);
  
  const balanceDisplay = document.createElement('p');
  balanceDisplay.id = 'balance';
  balanceDisplay.textContent = 'Loading...';
  balanceDisplay.style.fontSize = '2rem';
  balanceCard.appendChild(balanceDisplay);
  
  container.appendChild(balanceCard);
  
  // Create card for sending form
  const sendCard = document.createElement('div');
  sendCard.className = 'card';
  
  const sendTitle = document.createElement('h3');
  sendTitle.textContent = 'Send Ecash';
  sendCard.appendChild(sendTitle);
  
  const form = document.createElement('form');
  form.id = 'send-form';
  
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
  submitButton.textContent = 'Generate Token';
  form.appendChild(submitButton);
  
  sendCard.appendChild(form);
  container.appendChild(sendCard);
  
  // Result container (initially hidden)
  const resultContainer = document.createElement('div');
  resultContainer.style.display = 'none';
  resultContainer.className = 'card';
  
  const resultTitle = document.createElement('h3');
  resultTitle.textContent = 'Your Cashu Token';
  resultContainer.appendChild(resultTitle);
  
  const tokenDisplay = document.createElement('div');
  tokenDisplay.className = 'token-details';
  resultContainer.appendChild(tokenDisplay);
  
  const copyButton = document.createElement('button');
  copyButton.textContent = 'Copy to Clipboard';
  copyButton.addEventListener('click', () => {
    const token = tokenDisplay.textContent;
    if (token) {
      navigator.clipboard.writeText(token)
        .then(() => {
          const originalText = copyButton.textContent;
          copyButton.textContent = 'Copied!';
          setTimeout(() => {
            copyButton.textContent = originalText;
          }, 2000);
        })
        .catch(err => {
          console.error('Failed to copy: ', err);
        });
    }
  });
  resultContainer.appendChild(copyButton);
  
  container.appendChild(resultContainer);
  
  // Load wallet balance on page load
  loadBalance();
  
  // Form submission handler
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const amount = parseInt(amountInput.value);
    if (!amount || amount <= 0) {
      alert('Please enter a valid amount');
      return;
    }
    
    submitButton.disabled = true;
    submitButton.textContent = 'Generating...';
    
    try {
      const wallet = CashuWallet.getInstance();
      const result = await wallet.sendToken(amount);
      
      if (result.success && result.token) {
        tokenDisplay.textContent = result.token;
        resultContainer.style.display = 'block';
        
        // Reload balance after sending
        loadBalance();
      } else {
        alert(`Error: ${result.error || 'Failed to generate token'}`);
      }
    } catch (error) {
      console.error('Error sending token:', error);
      alert(`An unexpected error occurred: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = 'Generate Token';
    }
  });
  
  async function loadBalance() {
    try {
      const wallet = CashuWallet.getInstance();
      const balance = await wallet.getBalance();
      balanceDisplay.textContent = `${balance} sats`;
    } catch (error) {
      console.error('Error loading balance:', error);
      balanceDisplay.textContent = 'Error loading balance';
    }
  }
  
  return container;
}
