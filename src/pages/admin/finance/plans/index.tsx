import { PlansView } from "./view";
import { usePlans } from "./viewmodel";

export function PlansPage() {
  const methods = usePlans();

  return <PlansView {...methods} />;
}
