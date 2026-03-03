import { FinanceSubscriptionPaymentsView } from "./view";
import { useFinanceSubscriptionPayments } from "./viewmodel";

export function FinanceSubscriptionPaymentsPage() {
  const methods = useFinanceSubscriptionPayments();

  return <FinanceSubscriptionPaymentsView {...methods} />;
}
