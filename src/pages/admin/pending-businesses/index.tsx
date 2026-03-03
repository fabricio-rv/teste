import { PendingBusinessView } from "./view";
import { usePendingBusiness } from "./viewmodel";

export default function PendingBusinessPage() {
  const methods = usePendingBusiness();
  return <PendingBusinessView {...methods} />;
}
