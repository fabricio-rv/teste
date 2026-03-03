import { AxiosAdapter } from "@/infra/http/axios";
import { type ListarLogsParams, LogsRepository } from "@/repository/http/logs";

export function useLogsService() {
  const logsRepository = new LogsRepository(new AxiosAdapter());

  async function listarLogs(props: ListarLogsParams) {
    try {
      const response = await logsRepository.listarLogs(props);

      if (!response.sucesso) {
        throw new Error(response.mensagem || "Erro ao listar logs");
      }

      return response.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao listar logs";

      throw new Error(message);
    }
  }

  return { listarLogs };
}
