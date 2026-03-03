import { AxiosAdapter } from "@/infra/http/axios";
import { FiscalRepository, type ListarNotasParams } from "@/repository/http/fiscal";

export function useFiscalService() {
  const fiscalRepository = new FiscalRepository(new AxiosAdapter());

  async function listarNotasFiscais(params: ListarNotasParams) {
    const response = await fiscalRepository.listarNotasFiscais(params);

    if (!response.sucesso) {
      throw new Error(response.mensagem || "Erro ao listar notas fiscais");
    }

    return response;
  }

  return { listarNotasFiscais };
}