import { LeadsDadosView } from "./view";
import { useLeadsDados } from "./viewmodel";

export function LeadsDadosPage() {
  const methods = useLeadsDados();

  return <LeadsDadosView {...methods} />;
}
