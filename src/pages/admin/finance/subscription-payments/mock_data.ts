import type { SubscriptionPayment } from "./types";

export async function getMockData(): Promise<SubscriptionPayment[]> {
  return await new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        {
          id: "pay_001",
          subscriptionId: "sub_001",
          userId: "user_123",
          planName: "Plano Profissional",
          amount: 4990,
          currency: "BRL",
          status: "paid",
          paymentMethod: "credit_card",
          paidAt: "2025-05-01T14:23:00Z",
          dueAt: "2025-05-01T23:59:59Z",
          invoiceUrl: "https://example.com/invoice/pay_001",
          transactionId: "txn_001",
          installment: 1,
          totalInstallments: 12,
          createdAt: "2025-04-30T12:00:00Z",
          updatedAt: "2025-05-01T14:23:01Z",
        },
        {
          id: "pay_002",
          subscriptionId: "sub_001",
          userId: "user_123",
          planName: "Plano Profissional",
          amount: 4990,
          currency: "BRL",
          status: "pending",
          paymentMethod: "boleto",
          paidAt: null,
          dueAt: "2025-06-01T23:59:59Z",
          invoiceUrl: "https://example.com/invoice/pay_002",
          transactionId: "txn_002",
          installment: 2,
          totalInstallments: 12,
          createdAt: "2025-05-30T12:00:00Z",
          updatedAt: "2025-05-30T12:00:00Z",
        },
        {
          id: "pay_003",
          subscriptionId: "sub_002",
          userId: "user_456",
          planName: "Plano Básico",
          amount: 1990,
          currency: "BRL",
          status: "paid",
          paymentMethod: "pix",
          paidAt: "2025-05-05T10:00:00Z",
          dueAt: "2025-05-05T23:59:59Z",
          invoiceUrl: "https://example.com/invoice/pay_003",
          transactionId: "txn_003",
          createdAt: "2025-05-04T09:00:00Z",
          updatedAt: "2025-05-05T10:00:00Z",
        },
      ]);
    }, 2000);
  });
}
