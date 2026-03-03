import { PendingBusinessDetailsView } from "./view";
import { usePendingBusinessDetails } from "./viewmodel";

export function PendingBusinessDetailsPage() {
  const methods = usePendingBusinessDetails();

  return <PendingBusinessDetailsView {...methods} />;
}
