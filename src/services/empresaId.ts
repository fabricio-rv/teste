import { AxiosAdapter } from "@/infra/http/axios";
import { EmpresaIdRepository } from "@/repository/http/empresaId";

export function useEmpresaIdService() {
  const empresaIdRepository = new EmpresaIdRepository(new AxiosAdapter());

  async function dadosEmpresa(id: number) {
    try {
      const response = await empresaIdRepository.obterEmpresaPorId(id);
      if (!response.sucesso) throw new Error(response.mensagem);
      return response.data;
    } catch (err) {
      const message =
        // err instanceof Error ? err.message : 'Erro ao trazer os dados da empresa';
        err instanceof Error ? err.message : "Erro ao trazer os dados da empresa";

      throw new Error(message);
    }
  }

  return { dadosEmpresa };
}
