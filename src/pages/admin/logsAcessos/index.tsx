import { LogsView } from "./view";
import { useLogs } from "./viewmodel";

export function LogsPage() {
  const methods = useLogs();

  return <LogsView {...methods} />;
}
