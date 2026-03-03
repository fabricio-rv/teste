import { AxiosAdapter } from "@/infra/http/axios";
import { AuditWebRepository, type IRequestParamsListUsersWeb } from "@/repository/http/userWeb";

export function useUserWebService() {
  const auditRepository = new AuditWebRepository(new AxiosAdapter());
  async function list(params: IRequestParamsListUsersWeb) {
    try {
      const response = await auditRepository.list(params);
      if (!response.sucesso) throw new Error(response.mensagem);
      return response.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao listar usuários web";

      throw new Error(`Erro ao listar usuários web: ${message}`);
    }
  }

  return { list };
}
