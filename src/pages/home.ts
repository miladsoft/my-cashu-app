import { Router } from '../router';
import { UserStorage, PaymentStorage } from '../services/CashuWallet';
import type { PaymentRecord } from '../services/CashuWallet';

export function createHomePage(router: Router): HTMLElement {
  const container = document.createElement('div');
  container.className = 'container';
  
  // Add navigation
  container.appendChild(router.getRouteLinks());
  
  const title = document.createElement('h1');
  title.textContent = 'Cashu Wallet';
  container.appendChild(title);
  
  const subtitle = document.createElement('p');
  subtitle.textContent = 'Receive ecash Wallet with Cashu';
  container.appendChild(subtitle);
  
  // Check if user is registered
  const pubkey = UserStorage.getUser();
  
  if (pubkey) {
    // User is registered, show their pubkey and payment history
    const userInfoCard = document.createElement('div');
    userInfoCard.className = 'card';
    
    const userTitle = document.createElement('h3');
    userTitle.textContent = 'Your Nostr Public Key';
    userInfoCard.appendChild(userTitle);
    
    const pubkeyDisplay = document.createElement('p');
    pubkeyDisplay.textContent = pubkey;
    pubkeyDisplay.style.wordBreak = 'break-all';
    userInfoCard.appendChild(pubkeyDisplay);
    
    const buttonsContainer = document.createElement('div');
    buttonsContainer.style.display = 'flex';
    buttonsContainer.style.gap = '1rem';
    buttonsContainer.style.marginTop = '1rem';
    
    const createDonationBtn = document.createElement('button');
    createDonationBtn.textContent = 'Create Donation Request';
    createDonationBtn.addEventListener('click', () => {
      router.navigateTo('/create');
    });
    buttonsContainer.appendChild(createDonationBtn);
    
    const sendBtn = document.createElement('button');
    sendBtn.textContent = 'Send Ecash';
    sendBtn.addEventListener('click', () => {
      router.navigateTo('/send');
    });
    buttonsContainer.appendChild(sendBtn);
    
    userInfoCard.appendChild(buttonsContainer);
    
    container.appendChild(userInfoCard);
    
    // Show payment history
    const historyCard = createPaymentHistoryCard();
    container.appendChild(historyCard);
  } else {
    // User is not registered, show registration form
    container.appendChild(createRegistrationForm(router));
  }
  
  return container;
}

function createRegistrationForm(router: Router): HTMLElement {
  const formCard = document.createElement('div');
  formCard.className = 'card';
  
  const formTitle = document.createElement('h3');
  formTitle.textContent = 'Register your Nostr Public Key';
  formCard.appendChild(formTitle);
  
  const form = document.createElement('form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const input = form.querySelector('input') as HTMLInputElement;
    const pubkey = input.value.trim();
    
    // Basic validation: check if it starts with npub and has sufficient length
    if (pubkey.startsWith('npub') && pubkey.length > 10) {
      UserStorage.saveUser(pubkey);
      router.navigateToCurrentRoute(); // Refresh the page
    } else {
      const errorMsg = document.createElement('p');
      errorMsg.className = 'error';
      errorMsg.textContent = 'Invalid Nostr public key format. It should start with "npub".';
      form.appendChild(errorMsg);
    }
  });
  
  const inputField = document.createElement('input');
  inputField.type = 'text';
  inputField.placeholder = 'Your npub... key';
  inputField.required = true;
  form.appendChild(inputField);
  
  const submitButton = document.createElement('button');
  submitButton.type = 'submit';
  submitButton.textContent = 'Register';
  form.appendChild(submitButton);
  
  formCard.appendChild(form);
  return formCard;
}

function createPaymentHistoryCard(): HTMLElement {
  const historyCard = document.createElement('div');
  historyCard.className = 'card';
  
  const historyTitle = document.createElement('h3');
  historyTitle.textContent = 'Payment History';
  historyCard.appendChild(historyTitle);
  
  const payments = PaymentStorage.getPayments();
  
  if (payments.length === 0) {
    const emptyMsg = document.createElement('p');
    emptyMsg.textContent = 'No payments received yet.';
    historyCard.appendChild(emptyMsg);
  } else {
    const historyList = document.createElement('div');
    
    // Sort payments by timestamp (newest first)
    payments
      .sort((a, b) => b.timestamp - a.timestamp)
      .forEach((payment) => {
        const item = createHistoryItem(payment);
        historyList.appendChild(item);
      });
    
    historyCard.appendChild(historyList);
  }
  
  return historyCard;
}

function createHistoryItem(payment: PaymentRecord): HTMLElement {
  const item = document.createElement('div');
  item.className = 'history-item';
  
  const date = new Date(payment.timestamp);
  const dateStr = date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  
  const leftSide = document.createElement('div');
  leftSide.textContent = `${payment.amount} sats`;
  
  const rightSide = document.createElement('div');
  rightSide.textContent = dateStr;
  
  item.appendChild(leftSide);
  item.appendChild(rightSide);
  
  // Add details onclick
  item.addEventListener('click', () => {
    // Toggle: if details exist, remove them, otherwise add them
    const nextSibling = item.nextElementSibling;
    if (nextSibling?.classList.contains('token-details')) {
      nextSibling.remove();
    } else {
      const details = document.createElement('div');
      details.className = 'token-details';
      details.textContent = payment.token;
      
      // Insert after item
      item.parentNode?.insertBefore(details, item.nextSibling);
    }
  });
  
  // Make it look clickable
  item.style.cursor = 'pointer';
  
  return item;
}
