import { DeletionRequestView } from "./view";
import { useDeletionRequest } from "./viewmodel";

export function DeletionRequestPage() {
  const methods = useDeletionRequest();

  return <DeletionRequestView {...methods} />;
}
