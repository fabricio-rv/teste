import { PendingBusinessView } from "./view";
import { usePendingBusinessQueries } from "./viewmodel";

export default function PendingBusinessPageQueries() {
  const methods = usePendingBusinessQueries();
  return <PendingBusinessView {...methods} />;
}
