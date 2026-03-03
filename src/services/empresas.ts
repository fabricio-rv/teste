import { AxiosAdapter } from "@/infra/http/axios";
import { EmpresaRepository, type ListarEmpresasParams } from "@/repository/http/empresa";

export function useEmpresaService() {
  const authRepository = new EmpresaRepository(new AxiosAdapter());

  async function listarEmpresas(props: ListarEmpresasParams) {
    try {
      const response = await authRepository.listarEmpresas(props);

      if (!response.sucesso) {
        throw new Error(response.mensagem || "Erro ao listar empresas");
      }

      return response.data;
    } catch (err) {
      const message =
        // err instanceof Error
        //   ? err.message
        //   : 'Erro ao listar empresas';
        err instanceof Error ? err.message : "Erro ao listar empresas";

      throw new Error(message);
    }
  }

  return { listarEmpresas };
}
