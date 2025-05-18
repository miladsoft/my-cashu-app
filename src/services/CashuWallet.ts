import { CashuMint, CashuWallet as LibCashuWallet, getDecodedToken, getEncodedTokenV4 } from '@cashu/cashu-ts';

// Default mint URL for testnet
const DEFAULT_MINT_URL = 'https://mint.cubabitcoin.org';

export interface PaymentRecord {
  id: string;
  timestamp: number;
  amount: number;
  token: string;
  sender?: string;
}

export class CashuWallet {
  private wallet: any; 
  private mintUrl: string;
  private static instance: CashuWallet;
  private static readonly PROOFS_STORAGE_KEY = 'cashu_wallet_proofs';
  
  private constructor(mintUrl: string) {
    this.mintUrl = mintUrl;
    const mint = new CashuMint(mintUrl);
    this.wallet = new LibCashuWallet(mint);
    
    // Load previously stored proofs
    this.loadProofsFromStorage();
  }
  
  public static getInstance(mintUrl: string = DEFAULT_MINT_URL): CashuWallet {
    if (!CashuWallet.instance) {
      CashuWallet.instance = new CashuWallet(mintUrl);
    }
    return CashuWallet.instance;
  }
  
  public getMintUrl(): string {
    return this.mintUrl;
  }
  
  /**
   * Tests the connection to the mint server
   * @returns Promise resolving to true if the mint is reachable
   */
  public async checkMintConnection(): Promise<boolean> {
    try {
      // Just fetch the mint info which is a lightweight operation
      await this.wallet.getMintInfo();
      return true;
    } catch (error) {
      console.error("Error connecting to mint:", error);
      return false;
    }
  }
  
  /**
   * Saves wallet proofs to localStorage
   */
  private saveProofsToStorage(): void {
    try {
      if (this.wallet && this.wallet.proofs) {
        localStorage.setItem(CashuWallet.PROOFS_STORAGE_KEY, JSON.stringify(this.wallet.proofs));
      }
    } catch (error) {
      console.error('Error saving proofs to storage:', error);
    }
  }
  
  /**
   * Loads proofs from localStorage
   */
  private loadProofsFromStorage(): void {
    try {
      const storedProofs = localStorage.getItem(CashuWallet.PROOFS_STORAGE_KEY);
      if (storedProofs && this.wallet) {
        this.wallet.proofs = JSON.parse(storedProofs);
        console.log('Loaded proofs from storage:', this.wallet.proofs);
      }
    } catch (error) {
      console.error('Error loading proofs from storage:', error);
    }
  }
  
  public async receive(token: string): Promise<{
    success: boolean;
    amount?: number;
    error?: string;
    decodedToken?: ReturnType<typeof getDecodedToken>;
  }> {
    try {
      // First check if the mint is reachable
      const mintIsReachable = await this.checkMintConnection();
      if (!mintIsReachable) {
        return {
          success: false,
          error: `Cannot connect to the mint at ${this.mintUrl}. Please check your internet connection or try again later.`
        };
      }
      
      // Attempt to load mint if needed
      try {
        await this.wallet.loadMint();
      } catch (error) {
        console.warn("Could not load mint keysets, proceeding anyway:", error);
      }
      
      // Decode token to get information
      let decoded;
      try {
        decoded = getDecodedToken(token);
      } catch (error) {
        console.error("Error decoding token:", error);
        return { 
          success: false,
          error: 'Unable to decode token. Please check if the token format is valid.'
        };
      }
      
      // Handle different token formats
      if (!decoded) {
        return { 
          success: false,
          error: 'Invalid token format'
        };
      }
      
      console.log("Decoded token:", decoded); // Log the decoded token for debugging
      
      // Different ways tokens can be structured
      let amount = 0;
      
      // Handle newer token format with 'token' property
      if (decoded.token && Array.isArray(decoded.token)) {
        amount = decoded.token.reduce((total: number, t: any) => {
          return total + (t.proofs?.reduce((sum: number, proof: any) => sum + proof.amount, 0) || 0);
        }, 0);
      } 
      // Handle older format with direct proofs
      else if (decoded.proofs && Array.isArray(decoded.proofs)) {
        amount = decoded.proofs.reduce((sum: number, proof: any) => sum + (proof.amount || 0), 0);
      }
      // Handle format where token may be under different structure
      else if (decoded.spendable && Array.isArray(decoded.spendable)) {
        amount = decoded.spendable.reduce((total: number, t: any) => {
          const proofs = t.proofs || [];
          return total + proofs.reduce((sum: number, proof: any) => sum + (proof.amount || 0), 0);
        }, 0);
      }
      
      if (amount <= 0) {
        return {
          success: false,
          error: 'No valid proofs found in token'
        };
      }
      
      // Attempt to receive token
      try {
        // Get the initial proofs first for debugging
        console.log("Initial proofs before receive:", this.wallet.proofs || []);
        
        // Use the receive method which should return received proofs
        const receivedProofs = await this.wallet.receive(token);
        console.log("Received proofs from mint:", receivedProofs);
        
        // Manually add the received proofs to our existing proofs if needed
        if (Array.isArray(receivedProofs) && receivedProofs.length > 0) {
          if (!this.wallet.proofs) {
            this.wallet.proofs = [];
          }
          this.wallet.proofs = [...this.wallet.proofs, ...receivedProofs];
          console.log("Updated proofs after adding received proofs:", this.wallet.proofs);
        }
        
        // Save to storage
        this.saveProofsToStorage();
        
        return {
          success: true,
          amount,
          decodedToken: decoded
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.error("Error receiving token from mint:", error);
        return {
          success: false,
          error: `Error claiming token from mint: ${errorMessage}`
        };
      }
    } catch (error) {
      console.error("Unexpected error in receive method:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'An unknown error occurred'
      };
    }
  }
  
  /**
   * Gets the wallet balance with forced reload from storage
   * @returns Promise resolving to the wallet balance in sats
   */
  public async getBalance(): Promise<number> {
    try {
      // First load the mint if needed
      await this.wallet.loadMint();
      
      // Force reload from storage
      this.loadProofsFromStorage();
      
      // Access proofs through the wallet.proofs property
      const proofs = this.wallet.proofs || [];
      
      console.log("Current proofs for balance calculation:", proofs);
      
      // Calculate total balance
      const balance = proofs.reduce((total: number, proof: any) => {
        return total + (proof.amount || 0);
      }, 0);
      
      return balance;
    } catch (error) {
      console.error("Error getting balance:", error);
      return 0;
    }
  }
  
  /**
   * Creates a token to send ecash to someone else
   * @param amount Amount in sats to send
   * @returns Promise resolving to the token string or error message
   */
  public async sendToken(amount: number): Promise<{
    success: boolean;
    token?: string;
    error?: string;
  }> {
    try {
      // First load the mint
      await this.wallet.loadMint();
      
      // Load the latest proofs from storage
      this.loadProofsFromStorage();
      
      // Get available proofs from wallet.proofs property
      const proofs = this.wallet.proofs || [];
      
      // Calculate available balance
      const availableBalance = proofs.reduce((total: number, proof: any) => {
        return total + (proof.amount || 0);
      }, 0);
      
      // Check if sufficient funds
      if (availableBalance < amount) {
        return {
          success: false,
          error: `Insufficient funds: You have ${availableBalance} sats but tried to send ${amount} sats`
        };
      }
      
      // Send the amount specified to get the proofs to send
      const { send, keep } = await this.wallet.send(amount, proofs);
      
      // Update the wallet with the kept proofs and save to storage
      this.wallet.proofs = keep;
      this.saveProofsToStorage();
      
      // Encode the proofs into a transferable token
      const token = getEncodedTokenV4({ 
        mint: this.mintUrl, 
        proofs: send 
      });
      
      return {
        success: true,
        token
      };
    } catch (error) {
      console.error("Error sending token:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'An unknown error occurred'
      };
    }
  }
  
  /**
   * Creates a Cashu token for sending ecash
   * @param amount Amount in satoshis to include in the token
   * @returns A promise resolving to the encoded token string or an error message
   */
  public async createToken(amount: number): Promise<{
    success: boolean;
    token?: string;
    error?: string;
  }> {
    try {
      // First check if we need to load the mint's keysets
      try {
        await this.wallet.loadMint();
      } catch (error) {
        console.warn('Could not load mint keysets, proceeding anyway:', error);
      }
      
      // Get available proofs from the wallet.proofs property
      const proofs = this.wallet.proofs || [];
      
      // Send the amount specified, which will perform coin selection from available proofs
      const { send } = await this.wallet.send(amount, proofs);
      
      // Encode the proofs into a transferable token
      const token = getEncodedTokenV4({ 
        mint: this.mintUrl, 
        proofs: send 
      });
      
      return {
        success: true,
        token
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'An unknown error occurred'
      };
    }
  }
}

// Storage service for payments
export class PaymentStorage {
  private static readonly STORAGE_KEY = 'cashu_payments';
  
  public static savePayment(payment: PaymentRecord): void {
    const payments = this.getPayments();
    payments.push(payment);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(payments));
  }
  
  public static getPayments(): PaymentRecord[] {
    try {
      const storedPayments = localStorage.getItem(this.STORAGE_KEY);
      return storedPayments ? JSON.parse(storedPayments) : [];
    } catch (error) {
      console.error('Error reading payments from storage:', error);
      return [];
    }
  }
}

// User storage service
export class UserStorage {
  private static readonly STORAGE_KEY = 'cashu_user';
  
  public static saveUser(pubkey: string): void {
    localStorage.setItem(this.STORAGE_KEY, pubkey);
  }
  
  public static getUser(): string | null {
    return localStorage.getItem(this.STORAGE_KEY);
  }
}
