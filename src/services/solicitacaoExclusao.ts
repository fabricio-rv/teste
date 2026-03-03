import { AxiosAdapter } from "@/infra/http/axios";
import {
  type ListarSolicitacaoExclusaoParams,
  SolicitacaoExclusaoRepository,
} from "@/repository/http/solicitacaoExclusao";

export function useSolicitacaoExclusaoService() {
  const authRepository = new SolicitacaoExclusaoRepository(new AxiosAdapter());

  async function listarSolicitacaoExclusao(props: ListarSolicitacaoExclusaoParams) {
    try {
      const response = await authRepository.listarSolicitacaoExclusao(props);
      if (!response.sucesso) throw new Error(response.mensagem);
      return response.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao listar Solicitação de Exclusão";

      throw new Error(`Erro ao listar Solicitação de Exclusão: ${message}`);
    }
  }

  return { listarSolicitacaoExclusao };
}
