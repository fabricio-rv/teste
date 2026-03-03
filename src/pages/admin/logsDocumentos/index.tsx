import { LogsDocumentosView } from "./view";
import { useLogsDocumentos } from "./viewmodel";

export function LogsDocumentosPage() {
  const methods = useLogsDocumentos();

  return <LogsDocumentosView {...methods} />;
}
