import { SolicitacaoExclusaoView } from "./view";
import { useSolicitacaoExclusao } from "./viewmodel";

export default function SolicitacaoExclusaoPage() {
  const methods = useSolicitacaoExclusao();
  return <SolicitacaoExclusaoView {...methods} />;
}
