import { AxiosAdapter } from "@/infra/http/axios";
import { AuditRepository, type IRequestParamsListUsers } from "@/repository/http/user";

export function useuserService() {
  const auditRepository = new AuditRepository(new AxiosAdapter());
  async function list(params: IRequestParamsListUsers) {
    try {
      const response = await auditRepository.list(params);
      if (!response.sucesso) throw new Error(response.mensagem);

      return response.data.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao listar usuários";

      throw new Error(`Erro ao listar usuários: ${message}`);
    }
  }

  return { list };
}
