
export interface PaymentParams {
  user: string;
  amount: number;
}

export interface DonationRequest {
  id: string;
  recipient: string;
  amount: number;
  timestamp: number;
  url: string;
}
