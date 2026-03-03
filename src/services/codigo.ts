import { AxiosAdapter } from "@/infra/http/axios";
import { EmpresaCodeRepository } from "@/repository/http/codigo";

export function useEmpresaCodeervice() {
  const empresaCodeRepository = new EmpresaCodeRepository(new AxiosAdapter());

  async function codeEmpresa(codigoAcesso: string, empresaId: number) {
    try {
      const response = await empresaCodeRepository.codeEmpresa(codigoAcesso, empresaId);
      if (!response.sucesso) throw new Error(response.mensagem);
      return response.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao trazer os dados da empresa";

      throw new Error(message);
    }
  }

  return { codeEmpresa };
}
