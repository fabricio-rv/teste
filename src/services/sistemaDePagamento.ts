import { AxiosAdapter } from "@/infra/http/axios";
import { FiscalRepository, type ListarNotasParams } from "@/repository/http/fiscal";

export function useFiscalService() {
  const fiscalRepository = new FiscalRepository(new AxiosAdapter());

  async function listarNotasFiscais(params: ListarNotasParams) {
    try {
      const response = await fiscalRepository.listarNotasFiscais(params);
      if (!response.sucesso) throw new Error(response.mensagem);

      return response;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao listar notas fiscais";

      throw new Error(`Erro ao listar notas fiscais: ${message}`);
    }
  }

  return { listarNotasFiscais };
}
