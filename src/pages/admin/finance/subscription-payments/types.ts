export type SubscriptionPayment = {
  id: string;
  subscriptionId: string;
  userId: string;
  planName: string;
  amount: number;
  currency: string;
  status: "paid" | "pending" | "failed" | "refunded";
  paymentMethod: "credit_card" | "boleto" | "pix";
  paidAt: string | null;
  dueAt: string;
  invoiceUrl: string;
  transactionId: string;
  installment?: number;
  totalInstallments?: number;
  createdAt: string;
  updatedAt: string;
};
