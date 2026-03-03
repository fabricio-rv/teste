import { AxiosAdapter } from "@/infra/http/axios";
import { type ListarLeadsParams, ListarUsuariosLeadsRepository } from "@/repository/http/leads";

export function useUsuariosLeadsService() {
  const leadsRepository = new ListarUsuariosLeadsRepository(new AxiosAdapter());

  async function listarUsuariosLeads(props: ListarLeadsParams) {
    try {
      const response = await leadsRepository.listarUsuariosLeads(props);

      if (!response.sucesso) {
        throw new Error(response.mensagem || "Erro ao listar usuários leads");
      }

      return response.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao listar usuários leads";

      throw new Error(message);
    }
  }

  return { listarUsuariosLeads };
}
