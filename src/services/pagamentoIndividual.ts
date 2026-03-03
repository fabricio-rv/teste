import { AxiosAdapter } from "@/infra/http/axios";
import { PagamentoIndividualRepository } from "@/repository/http/pagamentosIndividuais";

export function usePagamentoIndividualService() {
  const pagamentoIndividualRepository = new PagamentoIndividualRepository(new AxiosAdapter());

  async function listarPagamentoIndividual(cnpj: string) {
    try {
      const response = await pagamentoIndividualRepository.listarPagamentoIndividual(cnpj);

      if (!response.sucesso) {
        throw new Error(response.mensagem || "Erro ao listar logs");
      }

      return response.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao listar logs de documentos";

      throw new Error(message);
    }
  }

  return { listarPagamentoIndividual };
}
