declare global {
  interface Window {
    PaystackPop: {
      setup: (options: PaystackOptions) => {
        openIframe: () => void;
      };
    };
  }
}

export interface PaystackOptions {
  key: string;
  email: string;
  amount: number;
  currency?: string;
  ref: string;
  onSuccess: (transaction: any) => void;
  onCancel: () => void;
}

export const initializePaystack = (options: PaystackOptions) => {
  const handler = window.PaystackPop.setup(options);
  return handler;
};

export const generatePaymentReference = () => {
  return `ECP_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};
